import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  getJeongsiBucket,
  getSupabaseAdminClient,
  isSupabaseConfigured,
  type CampusKey,
} from '@/lib/jeongsi-2027/supabase';

export const runtime = 'nodejs';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'pdf']);
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'application/pdf',
]);

function resolveExtension(fileName: string, mimeType: string): string {
  const ext = fileName
    .split('.')
    .pop()
    ?.toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (ext && ALLOWED_EXT.has(ext)) return ext;
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'image/heic' || mimeType === 'image/heif') return 'heic';
  return 'jpg';
}

function resolveMime(ext: string, rawMime: string): string {
  if (ALLOWED_MIME.has(rawMime)) return rawMime;
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'heic' || ext === 'heif') return 'image/heic';
  return 'image/jpeg';
}

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: '서버에 Supabase 환경변수가 설정되지 않았습니다.' },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      campus?: CampusKey;
      fileName?: string;
      contentType?: string;
      fileSize?: number;
    };

    if (body.campus !== 'gisuk' && body.campus !== 'daechi') {
      return NextResponse.json(
        { error: '유효하지 않은 지점입니다.' },
        { status: 400 }
      );
    }

    const fileName = body.fileName?.trim() || 'score.jpg';
    const rawMime = body.contentType?.trim() || '';
    const fileSize = Number(body.fileSize ?? 0);

    if (!Number.isFinite(fileSize) || fileSize <= 0) {
      return NextResponse.json(
        { error: '첨부된 파일이 비어 있습니다.' },
        { status: 400 }
      );
    }

    if (fileSize > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: '성적표 파일은 10MB 이하만 업로드할 수 있습니다.' },
        { status: 400 }
      );
    }

    const ext = resolveExtension(fileName, rawMime);
    const contentType = resolveMime(ext, rawMime);

    if (!ALLOWED_EXT.has(ext) && !ALLOWED_MIME.has(contentType)) {
      return NextResponse.json(
        { error: 'JPG, PNG, WEBP, HEIC 또는 PDF 파일만 업로드 가능합니다.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const bucket = getJeongsiBucket();
    const dateFolder = new Date().toISOString().slice(0, 10);
    const filePath = `${body.campus}/${dateFolder}/${crypto.randomUUID()}.${ext}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(filePath);

    if (error || !data?.signedUrl) {
      return NextResponse.json(
        { error: `업로드 URL 생성 실패: ${error?.message ?? 'unknown'}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      signedUrl: data.signedUrl,
      path: data.path ?? filePath,
      contentType,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '알 수 없는 서버 오류가 발생했습니다.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
