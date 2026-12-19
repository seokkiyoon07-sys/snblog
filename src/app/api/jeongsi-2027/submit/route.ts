import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  getJeongsiBucket,
  getSupabaseAdminClient,
  isSupabaseConfigured,
  JEONGSI_TABLE,
  type CampusKey,
  type JeongsiScores,
} from '@/lib/jeongsi-2027/supabase';

export const runtime = 'nodejs';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'application/pdf',
]);

interface SubmitPayload {
  campus: CampusKey;
  studentName: string;
  phone: string;
  scores: JeongsiScores;
  teacher: string;
  consultDate: string;
  consultMethod: '대면' | '비대면';
  consultTime: string;
  gaChoices: string[];
  naChoices: string[];
  daChoices: string[];
  tendency1: string;
  tendency2: string;
  crossApply: string;
  programName: string;
  programAccount?: string;
  memo?: string;
  privacyAgreed: boolean;
  // 직통 업로드(Signed Upload URL) 사용 시 전달되는 메타데이터
  scoreFilePath?: string;
  scoreFileName?: string;
  scoreFileMime?: string;
}

function getSafeExtension(fileName: string, mimeType: string): string {
  const fromName = fileName
    .split('.')
    .pop()
    ?.toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (
    fromName &&
    ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'pdf'].includes(fromName)
  ) {
    return fromName;
  }
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  return 'jpg';
}

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            '서버에 Supabase 환경변수(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 아직 설정되지 않았습니다.',
        },
        { status: 503 }
      );
    }

    const reqContentType = request.headers.get('content-type') || '';
    let payload: SubmitPayload;
    let scoreFile: File | null = null;

    if (reqContentType.includes('application/json')) {
      try {
        payload = (await request.json()) as SubmitPayload;
      } catch {
        return NextResponse.json(
          { error: '제출 JSON 형식이 올바르지 않습니다.' },
          { status: 400 }
        );
      }
    } else {
      const formData = await request.formData();
      const rawPayload = formData.get('payload');
      const fileField = formData.get('scoreFile');

      if (typeof rawPayload !== 'string') {
        return NextResponse.json(
          { error: '제출 데이터가 올바르지 않습니다.' },
          { status: 400 }
        );
      }

      try {
        payload = JSON.parse(rawPayload) as SubmitPayload;
      } catch {
        return NextResponse.json(
          { error: '제출 JSON 형식이 올바르지 않습니다.' },
          { status: 400 }
        );
      }

      if (fileField instanceof File && fileField.size > 0) {
        scoreFile = fileField;
      }
    }

    if (payload.campus !== 'gisuk' && payload.campus !== 'daechi') {
      return NextResponse.json(
        { error: '유효하지 않은 지점입니다.' },
        { status: 400 }
      );
    }

    const studentName = payload.studentName?.trim();
    const phone = payload.phone?.trim();
    const phoneDigits = (phone || '').replace(/\D/g, '');
    const phoneLast4 = phoneDigits.slice(-4);

    if (!studentName || phoneDigits.length < 8) {
      return NextResponse.json(
        { error: '성명과 올바른 연락처를 입력해 주세요.' },
        { status: 400 }
      );
    }

    if (!payload.privacyAgreed) {
      return NextResponse.json(
        { error: '개인정보 수집·이용·제공에 동의해 주세요.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    const bucket = getJeongsiBucket();

    let filePath = '';
    let fileName = '';
    let fileMime = 'application/octet-stream';
    let uploadedByThisRequest = false;

    if (payload.scoreFilePath && payload.scoreFileName) {
      const candidatePath = payload.scoreFilePath.trim();
      if (
        !candidatePath.startsWith(`${payload.campus}/`) ||
        candidatePath.includes('..')
      ) {
        return NextResponse.json(
          { error: '유효하지 않은 파일 경로입니다.' },
          { status: 400 }
        );
      }
      filePath = candidatePath;
      fileName = payload.scoreFileName.trim();
      fileMime = payload.scoreFileMime?.trim() || 'application/octet-stream';
    } else if (scoreFile) {
      if (scoreFile.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: '성적표 파일은 10MB 이하만 업로드할 수 있습니다.' },
          { status: 400 }
        );
      }

      const mime = scoreFile.type || 'application/octet-stream';
      const ext = getSafeExtension(scoreFile.name, mime);
      if (
        !ALLOWED_MIME.has(mime) &&
        !['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'pdf'].includes(ext)
      ) {
        return NextResponse.json(
          { error: 'JPG, PNG, WEBP, HEIC 또는 PDF 파일만 업로드 가능합니다.' },
          { status: 400 }
        );
      }

      const dateFolder = new Date().toISOString().slice(0, 10);
      filePath = `${payload.campus}/${dateFolder}/${crypto.randomUUID()}.${ext}`;
      fileName = scoreFile.name;
      fileMime = mime;

      const fileBuffer = Buffer.from(await scoreFile.arrayBuffer());
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, fileBuffer, {
          contentType: mime,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `성적표 파일 업로드 실패: ${uploadError.message}` },
          { status: 500 }
        );
      }
      uploadedByThisRequest = true;
    } else {
      return NextResponse.json(
        { error: '수능 성적표 파일을 첨부해 주세요.' },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const { data, error: insertError } = await supabase
      .from(JEONGSI_TABLE)
      .insert({
        campus: payload.campus,
        status: 'submitted',
        student_name: studentName,
        phone,
        phone_last4: phoneLast4,
        scores: payload.scores,
        teacher: payload.teacher?.trim() || '',
        consult_date: payload.consultDate?.trim() || '',
        consult_method: payload.consultMethod === '비대면' ? '비대면' : '대면',
        consult_time: payload.consultTime?.trim() || '',
        ga_choices: (payload.gaChoices ?? []).map(v => v.trim()).filter(Boolean),
        na_choices: (payload.naChoices ?? []).map(v => v.trim()).filter(Boolean),
        da_choices: (payload.daChoices ?? []).map(v => v.trim()).filter(Boolean),
        tendency1: payload.tendency1?.trim() || '',
        tendency2: payload.tendency2?.trim() || '',
        cross_apply: payload.crossApply?.trim() || '',
        program_name: payload.programName?.trim() || '',
        program_account: payload.programAccount?.trim() || null,
        memo: payload.memo?.trim() || null,
        score_file_path: filePath,
        score_file_name: fileName,
        score_file_mime: fileMime,
        privacy_agreed: true,
        privacy_agreed_at: nowIso,
      })
      .select('id, created_at, status, campus')
      .single();

    if (insertError) {
      if (uploadedByThisRequest || payload.scoreFilePath) {
        await supabase.storage.from(bucket).remove([filePath]);
      }
      return NextResponse.json(
        { error: `신청 내역 저장 실패: ${insertError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      id: data.id,
      createdAt: data.created_at,
      status: data.status,
      campus: data.campus,
      phoneLast4,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '알 수 없는 서버 오류가 발생했습니다.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
