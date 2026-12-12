import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth/admin-auth';
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  JEONGSI_TABLE,
  type JeongsiSubmissionRow,
} from '@/lib/jeongsi-2027/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function csvEscape(value: string | number | null | undefined): string {
  const s = value == null ? '' : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function buildCsv(rows: JeongsiSubmissionRow[]): string {
  const headers = [
    '접수일시',
    '지점',
    '상태',
    '성명',
    '연락처',
    '담당선생님',
    '상담유형',
    '예약일',
    '희망시간',
    '한국사등급',
    '국어선택',
    '국어표점',
    '국어백분위',
    '국어등급',
    '수학선택',
    '수학표점',
    '수학백분위',
    '수학등급',
    '영어등급',
    '탐구1과목',
    '탐구1표점',
    '탐구1백분위',
    '탐구1등급',
    '탐구2과목',
    '탐구2표점',
    '탐구2백분위',
    '탐구2등급',
    '제2외국어',
    '제2외국어등급',
    '가군(1~3지망)',
    '나군(1~3지망)',
    '다군(1~3지망)',
    '지원성향1',
    '지원성향2',
    '교차지원',
    '정시프로그램',
    '프로그램계정',
    '문의요청사항',
    '성적표파일명',
    '관리자메모',
  ];

  const lines = [headers.map(csvEscape).join(',')];

  for (const r of rows) {
    const s = r.scores;
    const cols = [
      new Date(r.created_at).toLocaleString('ko-KR', {
        timeZone: 'Asia/Seoul',
      }),
      r.campus === 'gisuk' ? 'SN독학기숙학원' : 'SN고요의숲 대치점',
      r.status,
      r.student_name,
      r.phone,
      r.teacher,
      r.consult_method,
      r.consult_date,
      r.consult_time,
      s?.historyGrade ?? '',
      s?.korean?.subject ?? '',
      s?.korean?.std ?? '',
      s?.korean?.pct ?? '',
      s?.korean?.grade ?? '',
      s?.math?.subject ?? '',
      s?.math?.std ?? '',
      s?.math?.pct ?? '',
      s?.math?.grade ?? '',
      s?.englishGrade ?? '',
      s?.tamgu1?.subject ?? '',
      s?.tamgu1?.std ?? '',
      s?.tamgu1?.pct ?? '',
      s?.tamgu1?.grade ?? '',
      s?.tamgu2?.subject ?? '',
      s?.tamgu2?.std ?? '',
      s?.tamgu2?.pct ?? '',
      s?.tamgu2?.grade ?? '',
      s?.secondLang?.subject ?? '',
      s?.secondLang?.grade ?? '',
      (r.ga_choices ?? []).join(' / '),
      (r.na_choices ?? []).join(' / '),
      (r.da_choices ?? []).join(' / '),
      r.tendency1,
      r.tendency2,
      r.cross_apply,
      r.program_name,
      r.program_account ?? (r.program_account_purged_at ? '(폐기됨)' : ''),
      r.memo ?? '',
      r.score_file_name,
      r.admin_note ?? '',
    ];
    lines.push(cols.map(csvEscape).join(','));
  }

  return '\uFEFF' + lines.join('\r\n');
}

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
  const format = searchParams.get('format');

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

  if (format === 'csv') {
    const csv = buildCsv(rows);
    const filename = `sn-jeongsi-2027-${new Date().toISOString().slice(0, 10)}.csv`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  }

  return NextResponse.json({ rows });
}
