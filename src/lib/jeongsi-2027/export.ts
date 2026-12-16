import type { JeongsiSubmissionRow } from '@/lib/jeongsi-2027/supabase';

const STATUS_KO: Record<string, string> = {
  submitted: '접수 완료',
  verified: '성적표 확인완료',
  confirmed: '상담 일정확정',
  completed: '상담 완료',
  cancelled: '취소',
};

function csvEscape(value: string | number | null | undefined): string {
  const s = value == null ? '' : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function sanitizeZipSegment(value: string, fallback = 'unknown'): string {
  const cleaned = value
    .trim()
    .replace(/[\\/:*?"<>|\r\n\t]+/g, '_')
    .replace(/\s+/g, ' ');
  return cleaned || fallback;
}

export function buildJeongsiCsv(rows: JeongsiSubmissionRow[]): string {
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
      new Date(r.created_at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
      r.campus === 'gisuk' ? 'SN독학기숙학원' : 'SN고요의숲 대치점',
      STATUS_KO[r.status] ?? r.status,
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

export function buildStudentSummaryText(r: JeongsiSubmissionRow): string {
  const s = r.scores;
  const campusName =
    r.campus === 'gisuk' ? 'SN독학기숙학원' : 'SN고요의숲 대치점';
  const createdAt = new Date(r.created_at).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
  });
  const formatChoices = (arr: string[] | null | undefined) => {
    const items = (arr ?? []).filter(Boolean);
    if (items.length === 0) return '미기재';
    return items.map((v, i) => `${i + 1}지망: ${v}`).join('  |  ');
  };

  const lines = [
    `============================================================`,
    `  2027학년도 ${campusName} 정시 배치상담 신청 내역서`,
    `============================================================`,
    ``,
    `[1. 기본 정보]`,
    `- 성명: ${r.student_name}`,
    `- 연락처: ${r.phone}`,
    `- 지점: ${campusName}`,
    `- 접수일시: ${createdAt}`,
    `- 진행상태: ${STATUS_KO[r.status] ?? r.status}`,
    `- 개인정보 동의: ${r.privacy_agreed ? '동의 완료' : '미동의'}`,
    ``,
    `[2. 상담 예약 정보]`,
    `- 담당 선생님: ${r.teacher}`,
    `- 상담 유형: ${r.consult_method}`,
    `- 희망 날짜: ${r.consult_date}`,
    `- 희망 시간: ${r.consult_time}`,
    ``,
    `[3. 2027학년도 수능 성적 입력 내역]`,
    `- 한국사: ${s?.historyGrade ?? '-'}등급`,
    `- 국어 (${s?.korean?.subject ?? '-'}): 표준점수 ${s?.korean?.std ?? '-'} / 백분위 ${s?.korean?.pct ?? '-'}% / ${s?.korean?.grade ?? '-'}등급`,
    `- 수학 (${s?.math?.subject ?? '-'}): 표준점수 ${s?.math?.std ?? '-'} / 백분위 ${s?.math?.pct ?? '-'}% / ${s?.math?.grade ?? '-'}등급`,
    `- 영어: ${s?.englishGrade ?? '-'}등급`,
    `- 탐구 1 (${s?.tamgu1?.subject ?? '-'}): 표준점수 ${s?.tamgu1?.std ?? '-'} / 백분위 ${s?.tamgu1?.pct ?? '-'}% / ${s?.tamgu1?.grade ?? '-'}등급`,
    `- 탐구 2 (${s?.tamgu2?.subject ?? '-'}): 표준점수 ${s?.tamgu2?.std ?? '-'} / 백분위 ${s?.tamgu2?.pct ?? '-'}% / ${s?.tamgu2?.grade ?? '-'}등급`,
    `- 제2외국어/한문 (${s?.secondLang?.subject ?? '미응시'}): ${s?.secondLang?.grade ?? '-'}`,
    ``,
    `[4. 가·나·다군 지원 예정 대학 및 학과]`,
    `- 가군: ${formatChoices(r.ga_choices)}`,
    `- 나군: ${formatChoices(r.na_choices)}`,
    `- 다군: ${formatChoices(r.da_choices)}`,
    ``,
    `[5. 지원 성향 및 정시 프로그램]`,
    `- 지원 성향 1: ${r.tendency1}`,
    `- 지원 성향 2: ${r.tendency2}`,
    `- 교차지원 희망: ${r.cross_apply}`,
    `- 정시 프로그램: ${r.program_name}`,
    `- 프로그램 ID/PW: ${
      r.program_account
        ? r.program_account
        : r.program_account_purged_at
          ? '(폐기 완료)'
          : '미기재'
    }`,
    ``,
    `[6. 학생 문의 및 요청 사항]`,
    r.memo?.trim() ? r.memo.trim() : '(없음)',
    ``,
    `[7. 첨부 성적표 및 관리자 메모]`,
    `- 원본 파일명: ${r.score_file_name}`,
    `- 관리자 메모: ${r.admin_note?.trim() || '(없음)'}`,
    ``,
  ];

  return lines.join('\r\n');
}
