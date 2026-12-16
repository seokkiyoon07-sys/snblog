import JSZip from 'jszip';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth/admin-auth';
import {
  getJeongsiBucket,
  getSupabaseAdminClient,
  isSupabaseConfigured,
  JEONGSI_TABLE,
  type JeongsiSubmissionRow,
} from '@/lib/jeongsi-2027/supabase';
import {
  buildJeongsiCsv,
  buildStudentSummaryText,
  sanitizeZipSegment,
} from '@/lib/jeongsi-2027/export';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const campus = searchParams.get('campus');
  const teacher = searchParams.get('teacher');
  const status = searchParams.get('status');
  const q = searchParams.get('q')?.trim();

  const supabase = getSupabaseAdminClient();
  let query = supabase
    .from(JEONGSI_TABLE)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);

  if (campus === 'gisuk' || campus === 'daechi') {
    query = query.eq('campus', campus);
  }
  if (teacher && teacher !== 'all') {
    query = query.eq('teacher', teacher);
  }
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  if (q) {
    query = query.or(
      `student_name.ilike.%${q}%,phone.ilike.%${q}%,teacher.ilike.%${q}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: `목록 조회 실패: ${error.message}` },
      { status: 500 }
    );
  }

  const rows = (data ?? []) as JeongsiSubmissionRow[];
  if (rows.length === 0) {
    return NextResponse.json(
      { error: '다운로드할 제출 내역이 없습니다.' },
      { status: 404 }
    );
  }

  const zip = new JSZip();
  const bucket = getJeongsiBucket();

  // 루트 전체 요약 CSV
  zip.file('전체_요약.csv', buildJeongsiCsv(rows));

  // 선생님별 그룹화
  const byTeacher = new Map<string, JeongsiSubmissionRow[]>();
  for (const row of rows) {
    const key = row.teacher?.trim() || '선생님_미지정';
    const list = byTeacher.get(key) ?? [];
    list.push(row);
    byTeacher.set(key, list);
  }

  // 선생님별 폴더 생성 + CSV + 개별 학생 폴더(신청내역.txt + 성적표 원본)
  for (const [teacherName, teacherRows] of byTeacher.entries()) {
    const safeTeacher = sanitizeZipSegment(teacherName, '선생님_미지정');
    const teacherFolder = zip.folder(safeTeacher);
    if (!teacherFolder) continue;

    teacherFolder.file(`${safeTeacher}_명단요약.csv`, buildJeongsiCsv(teacherRows));

    // 성적표 파일 다운로드는 5건씩 병렬 처리
    const CONCURRENCY = 5;
    for (let i = 0; i < teacherRows.length; i += CONCURRENCY) {
      const batch = teacherRows.slice(i, i + CONCURRENCY);
      await Promise.all(
        batch.map(async (row, offset) => {
          const seq = String(i + offset + 1).padStart(2, '0');
          const safeName = sanitizeZipSegment(row.student_name, '학생');
          const studentFolderName = `${seq}_${safeName}_${row.phone_last4 || '0000'}`;
          const studentFolder = teacherFolder.folder(studentFolderName);
          if (!studentFolder) return;

          studentFolder.file(
            `신청내역_${safeName}.txt`,
            buildStudentSummaryText(row)
          );

          if (row.score_file_path) {
            const { data: fileBlob, error: downloadError } =
              await supabase.storage.from(bucket).download(row.score_file_path);

            if (downloadError || !fileBlob) {
              studentFolder.file(
                `성적표_다운로드_오류.txt`,
                `원본 파일명: ${row.score_file_name}\r\n오류: ${downloadError?.message ?? '파일을 불러올 수 없습니다.'}`
              );
            } else {
              const safeOriginal = sanitizeZipSegment(
                row.score_file_name || '성적표',
                '성적표'
              );
              const buffer = Buffer.from(await fileBlob.arrayBuffer());
              studentFolder.file(`성적표_${safeName}_${safeOriginal}`, buffer);
            }
          }
        })
      );
    }
  }

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  const labelPart =
    teacher && teacher !== 'all'
      ? `-${sanitizeZipSegment(teacher, 'teacher')}`
      : '-선생님별전체';
  const utf8Filename = `SN정시2027${labelPart}-${dateStamp}.zip`;
  const asciiFallback = `sn-jeongsi-2027-${dateStamp}.zip`;

  return new NextResponse(new Uint8Array(zipBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(utf8Filename)}`,
      'Cache-Control': 'private, no-store',
    },
  });
}
