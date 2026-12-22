import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth/admin-auth';
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  JEONGSI_TABLE,
  type JeongsiScores,
  type JeongsiStatus,
} from '@/lib/jeongsi-2027/supabase';

export const runtime = 'nodejs';

const VALID_STATUSES: Set<JeongsiStatus> = new Set([
  'submitted',
  'verified',
  'confirmed',
  'completed',
  'cancelled',
]);

export async function PATCH(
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
  const body = (await request.json()) as {
    status?: JeongsiStatus;
    teacher?: string;
    consultDate?: string;
    consultMethod?: '대면' | '비대면';
    consultTime?: string;
    scores?: JeongsiScores;
    adminNote?: string;
    purgeProgramAccount?: boolean;
  };

  const patch: Record<string, unknown> = {};

  if (body.status) {
    if (!VALID_STATUSES.has(body.status)) {
      return NextResponse.json(
        { error: '유효하지 않은 상태값입니다.' },
        { status: 400 }
      );
    }
    patch.status = body.status;
  }

  if (typeof body.teacher === 'string' && body.teacher.trim()) {
    patch.teacher = body.teacher.trim();
  }

  if (typeof body.consultDate === 'string' && body.consultDate.trim()) {
    patch.consult_date = body.consultDate.trim();
  }

  if (body.consultMethod === '대면' || body.consultMethod === '비대면') {
    patch.consult_method = body.consultMethod;
  }

  if (typeof body.consultTime === 'string' && body.consultTime.trim()) {
    patch.consult_time = body.consultTime.trim();
  }

  if (body.scores && typeof body.scores === 'object') {
    patch.scores = body.scores;
  }

  if (typeof body.adminNote === 'string') {
    patch.admin_note = body.adminNote.trim() || null;
  }

  if (body.purgeProgramAccount) {
    patch.program_account = null;
    patch.program_account_purged_at = new Date().toISOString();
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json(
      { error: '변경할 항목이 없습니다.' },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from(JEONGSI_TABLE)
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    return NextResponse.json(
      { error: `업데이트 실패: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, row: data });
}
