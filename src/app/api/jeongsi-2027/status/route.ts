import { NextResponse } from 'next/server';
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  JEONGSI_TABLE,
} from '@/lib/jeongsi-2027/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            '서버에 Supabase 환경변수(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않았습니다.',
        },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name')?.trim() || '';
    const phoneLast4 = (searchParams.get('phoneLast4') || '').replace(
      /\D/g,
      ''
    );
    const campus = searchParams.get('campus')?.trim();

    if (!name || phoneLast4.length !== 4) {
      return NextResponse.json(
        { error: '학생 성명과 연락처 뒤 4자리를 정확히 입력해 주세요.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdminClient();
    let query = supabase
      .from(JEONGSI_TABLE)
      .select(
        'student_name, campus, status, created_at, teacher, consult_date, consult_method, consult_time, privacy_agreed, score_file_path'
      )
      .eq('student_name', name)
      .eq('phone_last4', phoneLast4)
      .order('created_at', { ascending: false })
      .limit(1);

    if (campus === 'gisuk' || campus === 'daechi') {
      query = query.eq('campus', campus);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: `조회 중 오류가 발생했습니다: ${error.message}` },
        { status: 500 }
      );
    }

    const row = data?.[0];
    if (!row) {
      return NextResponse.json({ found: false });
    }

    return NextResponse.json({
      found: true,
      name: row.student_name,
      campus: row.campus,
      status: row.status,
      scoreUploaded: Boolean(row.score_file_path),
      uploadedAt: row.created_at,
      surveyDone: true,
      privacyAgreed: Boolean(row.privacy_agreed),
      consultBooked: row.status !== 'cancelled',
      consultMethod: `${row.consult_method} (${row.teacher})`,
      consultSlot: `${row.consult_date} ${row.consult_time}`,
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : '알 수 없는 서버 오류가 발생했습니다.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
