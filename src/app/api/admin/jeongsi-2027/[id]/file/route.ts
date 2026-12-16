import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth/admin-auth';
import {
  getJeongsiBucket,
  getSupabaseAdminClient,
  isSupabaseConfigured,
  JEONGSI_TABLE,
} from '@/lib/jeongsi-2027/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: '관리자 로그인이 필요합니다.' },
      { status: 401 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase 환경변수가 설정되지 않았습니다.' },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const forceDownload = searchParams.get('download') === '1';

  const supabase = getSupabaseAdminClient();
  const { data: row, error: rowError } = await supabase
    .from(JEONGSI_TABLE)
    .select('score_file_path, score_file_name, score_file_mime')
    .eq('id', id)
    .single();

  if (rowError || !row?.score_file_path) {
    return NextResponse.json(
      { error: '성적표 파일 정보를 찾을 수 없습니다.' },
      { status: 404 }
    );
  }

  const { data: fileBlob, error: downloadError } = await supabase.storage
    .from(getJeongsiBucket())
    .download(row.score_file_path);

  if (downloadError || !fileBlob) {
    return NextResponse.json(
      {
        error: `성적표 파일을 불러오지 못했습니다: ${downloadError?.message ?? 'unknown'}`,
      },
      { status: 500 }
    );
  }

  const arrayBuffer = await fileBlob.arrayBuffer();
  const contentType =
    row.score_file_mime || fileBlob.type || 'application/octet-stream';
  const encodedFilename = encodeURIComponent(
    row.score_file_name || 'score-file'
  );

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `${forceDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${encodedFilename}`,
      'Cache-Control': 'private, no-store',
      'X-Frame-Options': 'SAMEORIGIN',
    },
  });
}
