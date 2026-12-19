'use client';

import { useEffect, useState, type ReactNode } from 'react';

export type CampusKey = 'gisuk' | 'daechi';

interface ScholarshipRow {
  tier: string;
  criteria: string;
  benefit: string;
  note: string;
}

interface CampusConfig {
  key: CampusKey;
  brandName: string;
  shortName: string;
  otherCampusHref: string;
  otherCampusLabel: string;
  subtitle: string;
  consultLocation: string;
  consultMethod: string;
  consultDuration: string;
  consultNote: string;
  scholarshipSummary: string;
  scholarshipNotice: string;
  scholarshipEligibility: string[];
  scholarshipRows: ScholarshipRow[];
  scholarshipSchedule: { label: string; value: string }[];
  contactChannel: string;
  contactExtra: string;
}

interface StudentStatusRecord {
  name: string;
  campus: CampusKey;
  status?: string;
  scoreUploaded: boolean;
  uploadedAt?: string;
  surveyDone: boolean;
  consultBooked: boolean;
  consultMethod?: string;
  consultSlot?: string;
  privacyAgreed: boolean;
}

const STATUS_KO: Record<string, string> = {
  submitted: '접수 완료 (확인 대기)',
  verified: '성적표 확인 완료',
  confirmed: '상담 일정 확정',
  completed: '상담 완료',
  cancelled: '취소됨',
};

const CAMPUS_CONFIG: Record<CampusKey, CampusConfig> = {
  gisuk: {
    key: 'gisuk',
    brandName: 'SN독학기숙학원',
    shortName: '독학기숙학원',
    otherCampusHref: '/jeongsi/daechi',
    otherCampusLabel: 'SN고요의숲 대치점 안내 보기',
    subtitle:
      '수능 성적표 업로드·정시 상담 통합 신청, 제출 여부 확인 및 기숙학원 장학 안내',
    consultLocation: 'SN독학기숙학원 본원 방문 또는 전화 상담',
    consultMethod: '대면(본원 방문) / 비대면(전화 상담) 중 선택',
    consultDuration: '1시간 + 수시 연락 (원서접수 마감까지 지속 케어)',
    consultNote:
      '수능 직후 퇴소한 학생도 재원 이력이 확인되면 무료 정시 상담 대상에 포함됩니다.',
    scholarshipSummary:
      '서울대·의예과 Max 50만원, 연고대·치약한수 Max 35만원, 서성한 Max 20만원, 중경외시 Max 15만원 (후기·커뮤니티·유튜브 추가 장학 별도)',
    scholarshipNotice:
      '본원에서의 재수생활 후에 달성하신 성취를 축하하며 경의를 표합니다. 귀하의 대학교 입학을 진심으로 축하합니다. 하기 신청 서류를 본원으로 제출하여 주시면 확인 후 소정의 장학금을 지급하여 드립니다. (SN독학기숙학원 재원 이력이 있는 학생 전용 기준)',
    scholarshipEligibility: [
      'SN독학기숙학원 재원 이력이 있는 학생',
      '제세금 3.3% 제외 후 지급',
      '제출서류 요건 충족 및 후기 정성도에 따라 장학 지급액 결정 (후기 분량·구체성, SN 시스템 활용도 및 객관적 설명, 커뮤니티 후기 작성 여부 및 활동)',
      '리뷰 이벤트: 네이버지도에 평점 및 간단 후기 작성 시 1만원 추가 지급 (카카오톡으로 영수증 요청 시 영수증 인증용 발송)',
    ],
    scholarshipRows: [
      {
        tier: '서울대 · 의예과',
        criteria: '서울대학교 및 의예과 진학자',
        benefit: 'Max 50만원',
        note: '제세금 3.3% 제외',
      },
      {
        tier: '연고대\n치약한수',
        criteria: '연세대, 고려대, 치대, 약대, 한의예, 수의예 진학자',
        benefit: 'Max 35만원',
        note: '제세금 3.3% 제외',
      },
      {
        tier: '서성한',
        criteria: '서강대, 성균관대, 한양대 진학자',
        benefit: 'Max 20만원',
        note: '제세금 3.3% 제외',
      },
      {
        tier: '중경외시',
        criteria: '중앙대, 경희대, 한국외대, 서울시립대 진학자',
        benefit: 'Max 15만원',
        note: '제세금 3.3% 제외',
      },
    ],
    scholarshipSchedule: [
      { label: '서류 제출 마감', value: '2027년 2월 20일까지 제출 완료' },
      {
        label: '장학금 지급일',
        value: '2027년 2월 말일 지급 (제세금 3.3% 제외 후 계좌 입금)',
      },
      {
        label: '제출처 (이메일)',
        value: 'snacademy@naver.com (서류 이상 시 메일로 연락 예정)',
      },
    ],
    contactChannel: '카카오톡 채널 ‘SN독학기숙학원’',
    contactExtra:
      '전화 문의보다 카카오톡 채널로 학생 성명과 함께 남겨 주시면 빠르게 안내드립니다.',
  },
  daechi: {
    key: 'daechi',
    brandName: 'SN고요의숲 대치점',
    shortName: '고요의숲 대치점',
    otherCampusHref: '/jeongsi',
    otherCampusLabel: 'SN독학기숙학원 안내 보기',
    subtitle:
      '수능 성적표 업로드·정시 상담 통합 신청, 제출 여부 확인 및 대치점 장학 안내',
    consultLocation:
      'SN고요의숲 대치점(본원) 방문 또는 전화 상담 (서울 강남구 대치동 447 3·4층)',
    consultMethod: '대면(본원 방문) / 비대면(전화 상담) 중 선택',
    consultDuration: '1시간 + 수시 연락 (원서접수 마감까지 지속 케어)',
    consultNote:
      '대치점 재원생(수능 응시 고3·N수생)을 대상으로 무료 정시 상담을 진행합니다.',
    scholarshipSummary:
      'SN고요의숲 대치점 재원생 전용 장학 기준 적용 (세부 등급 및 지급액은 대치점 규정 확정 후 반영)',
    scholarshipNotice:
      '본 장학 기준은 SN고요의숲 대치점 재원생 전용 기준입니다. SN독학기숙학원과는 기준 및 지급 조건이 다르므로 지점을 확인해 주세요.',
    scholarshipEligibility: [
      '2027학년도 수능 성적표를 제출 기한 내에 정상 업로드한 대치점 재원생',
      '[확인 필요] 대치점 재원 기간 조건 (예: O개월 이상 연속 등록 및 수능까지 재원)',
      '[확인 필요] 최종 합격증 사본 및 합격 수기·인터뷰 참여 등 추가 요건',
    ],
    scholarshipRows: [
      {
        tier: '최우수 장학 (예시)',
        criteria: '[확정 필요] 예: 서울대 / 의·치·한·약·수 최종 합격',
        benefit: '[금액 입력]',
        note: '대치점 전용',
      },
      {
        tier: '우수 장학 (예시)',
        criteria: '[확정 필요] 예: 연세대·고려대 및 주요 상위권 대학 최종 합격',
        benefit: '[금액 입력]',
        note: '대치점 전용',
      },
      {
        tier: '성실·향상 장학 (예시)',
        criteria: '[확정 필요] 예: 대치점 장기 재원 및 성적 향상 기준',
        benefit: '[금액 입력]',
        note: '증빙 서류 확인',
      },
    ],
    scholarshipSchedule: [
      { label: '서류 제출 마감', value: '2027년 2월 중 ([일정 확정 필요])' },
      {
        label: '장학금 지급일',
        value: '심사 완료 후 계좌 지급 ([제세금 기준 기입])',
      },
      { label: '제출처', value: '[대치점 제출 이메일 또는 채널 기입]' },
    ],
    contactChannel: '카카오톡 채널 ‘SN고요의숲 대치점’',
    contactExtra:
      '상담 일정 변경 및 장학 관련 문의는 대치점 카카오톡 채널 또는 데스크로 연락해 주세요.',
  },
};

const CONSULT_DATES = [
  '2026. 12. 29.(화)',
  '2026. 12. 30.(수)',
  '2026. 12. 31.(목)',
  '2027. 01. 01.(금)',
  '2027. 01. 02.(토)',
  '2027. 01. 03.(일)',
  '기타',
];

const CONSULT_TIME_SLOTS = [
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
];

const GRADE_NUMS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

const SECOND_LANG_SUBJECTS = [
  '미응시',
  '독일어Ⅰ',
  '프랑스어Ⅰ',
  '스페인어Ⅰ',
  '중국어Ⅰ',
  '일본어Ⅰ',
  '러시아어Ⅰ',
  '아랍어Ⅰ',
  '베트남어Ⅰ',
  '한문Ⅰ',
];

const SOCIAL_TAMGU_SUBJECTS = [
  '생활과 윤리',
  '윤리와 사상',
  '한국지리',
  '세계지리',
  '동아시아사',
  '세계사',
  '경제',
  '정치와 법',
  '사회·문화',
];

const SCIENCE_TAMGU_SUBJECTS = [
  '물리학Ⅰ',
  '화학Ⅰ',
  '생명과학Ⅰ',
  '지구과학Ⅰ',
  '물리학Ⅱ',
  '화학Ⅱ',
  '생명과학Ⅱ',
  '지구과학Ⅱ',
];

const VOCATIONAL_TAMGU_SUBJECTS = [
  '성공적인 직업생활',
  '농업 기초 기술',
  '공업 일반',
  '상업 경제',
  '수산·해운 산업 기초',
  '인간 발달',
];

const TEACHERS_BY_CAMPUS: Record<CampusKey, string[]> = {
  gisuk: [
    '이상환t',
    '윤영탁t',
    '김기환t',
    '채종길t',
    '허태훈t',
    '강아름t',
    '이동현t',
  ],
  daechi: ['대치점 담당 원장 / 입시 컨설턴트 (배정)'],
};

const TIMELINE_DATA: { date: string; content: string; key?: boolean }[] = [
  { date: '2026. 12. 11.(금)', content: '2027학년도 수능 성적 통지일' },
  {
    date: '2026. 12. 13.(일) – 12. 18.(금)',
    content: '수능 성적표 업로드 · 개인정보 동의 · 무료 정시 상담 사전예약',
    key: true,
  },
  { date: '2026. 12. 18.(금)까지', content: '수시모집 최초 합격자 발표 마감' },
  {
    date: '2026. 12. 29.(화) – 2027. 1. 3.(일)',
    content: '무료 정시 상담 진행 (1시간 + 원서접수까지 수시 연락)',
    key: true,
  },
  {
    date: '2027. 1. 4.(월) – 7.(목)',
    content: '정시모집 원서접수 (기간 내 대학별 3일 이상)',
  },
  { date: '2027. 2. 5.(금)까지', content: '정시모집 최초 합격자 발표 마감' },
  {
    date: '2027. 2. 20.(토)까지',
    content: '장학금 신청 서류 제출 마감 (2월 말일 지급)',
  },
];

// ── SN 초록 계열 대기업 공식 안내 UI 컴포넌트 ─────────────────

function Section({
  no,
  title,
  id,
  children,
}: {
  no: string;
  title: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-12 sm:mt-14 scroll-mt-24" aria-labelledby={id}>
      <h2
        id={id}
        className="flex items-center gap-3 border-b-2 border-[#122918] pb-3 text-lg font-bold tracking-tight text-[#122918] sm:text-xl dark:border-[#4b8b69] dark:text-white"
      >
        <span className="inline-flex items-center justify-center rounded bg-[#122918] px-2 py-0.5 font-mono text-xs font-bold text-white tabular-nums dark:bg-[#244936] dark:text-emerald-100">
          {no}
        </span>
        {title}
      </h2>
      <div className="mt-5 space-y-5 text-[15px] leading-7 text-gray-800 sm:text-base dark:text-gray-200">
        {children}
      </div>
    </section>
  );
}

function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-8 flex items-center gap-2 text-base font-bold text-[#122918] dark:text-emerald-200">
      <span
        aria-hidden
        className="inline-block h-3.5 w-1 rounded-full bg-[#006552] dark:bg-emerald-400"
      />
      {children}
    </h3>
  );
}

function DashList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span
            aria-hidden
            className="mt-[0.7em] h-1.5 w-1.5 flex-none rounded-full bg-[#006552] dark:bg-emerald-400"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm leading-6 text-gray-600 dark:text-gray-400">
      ※ {children}
    </p>
  );
}

function Important({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#122918]/30 bg-white shadow-sm dark:border-[#2c4f3c] dark:bg-gray-900">
      <div className="flex items-center gap-3 bg-[#122918] px-4 py-2.5 text-white dark:bg-[#1a3d2a]">
        <span className="rounded bg-[#006552] px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
          안내
        </span>
        <span className="text-[15px] font-semibold">{title}</span>
      </div>
      <div className="space-y-3 bg-[#f7faf8] px-4 py-4 sm:px-5 dark:bg-[#192721]">
        {children}
      </div>
    </div>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-r-lg border-l-4 border-[#1a3d2a] bg-[#f4f8f5] px-4 py-4 sm:px-5 dark:border-emerald-500 dark:bg-[#192721]">
      {children}
    </div>
  );
}

function Table({
  head,
  rows,
  widths,
  label,
}: {
  head: string[];
  rows: ReactNode[][];
  widths?: (string | undefined)[];
  label: string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#d6e2da] dark:border-[#2c4f3c]">
      <table
        aria-label={label}
        className="w-full min-w-[500px] border-collapse text-sm sm:text-[15px]"
      >
        <thead>
          <tr className="border-b-2 border-[#122918] bg-[#f2f7f4] text-left dark:border-[#4b8b69] dark:bg-[#192721]">
            {head.map((h, i) => (
              <th
                key={h}
                style={widths?.[i] ? { width: widths[i] } : undefined}
                className="px-4 py-3 font-bold text-[#122918] dark:text-emerald-100"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e2ebe5] bg-white dark:divide-[#263f31] dark:bg-gray-900">
          {rows.map((row, ri) => (
            <tr
              key={ri}
              className="transition-colors hover:bg-[#f9fcfa] dark:hover:bg-[#15221b]"
            >
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className="px-4 py-3 align-top text-gray-800 dark:text-gray-200"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="배경 클릭으로 닫기"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-[#0a170f]/65 backdrop-blur-[2px]"
      />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#122918]/30 bg-white text-gray-900 shadow-2xl dark:border-[#355c47] dark:bg-gray-900 dark:text-gray-100">
        <div className="flex items-start justify-between gap-4 bg-[#122918] px-5 py-4 text-white sm:px-6 dark:bg-[#1a3d2a]">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-white">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs text-emerald-100/85">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="rounded-md border border-white/30 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            닫기 ✕
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}

// ── 메인 컴포넌트 ─────────────────────────────────────────

async function safeReadJson<T>(res: Response): Promise<T | null> {
  const text = await res.text().catch(() => '');
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function compressImageIfNeeded(file: File): Promise<File> {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isHeic =
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    /\.(heic|heif)$/i.test(file.name);
  if (isPdf || isHeic || file.size <= 1.5 * 1024 * 1024) {
    return file;
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('image_decode_failed'));
        el.src = objectUrl;
      });

      const maxDim = 2000;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const blob = await new Promise<Blob | null>(resolve =>
        canvas.toBlob(resolve, 'image/jpeg', 0.85)
      );
      if (!blob || blob.size >= file.size) return file;

      const baseName = file.name.replace(/\.[^.]+$/, '') || 'score';
      return new File([blob], `${baseName}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return file;
  }
}

export default function JeongsiNotice2027({ campus }: { campus: CampusKey }) {
  const cfg = CAMPUS_CONFIG[campus];

  // 모달 상태
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [scholarshipModalOpen, setScholarshipModalOpen] = useState(false);

  // 조회 상태 (실제 Supabase API 연동)
  const [queryName, setQueryName] = useState('');
  const [queryPhone, setQueryPhone] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<
    null | { found: false } | ({ found: true } & StudentStatusRecord)
  >(null);

  // 정시상담 + 성적표 업로드 + 개인정보 동의 통합 모달 폼 상태 (실제 구글폼 양식 반영)
  const teachers = TEACHERS_BY_CAMPUS[campus];
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formKoreanSubject, setFormKoreanSubject] = useState<
    '화법과 작문' | '언어와 매체'
  >('언어와 매체');
  const [formKoreanStd, setFormKoreanStd] = useState('');
  const [formKoreanPct, setFormKoreanPct] = useState('');
  const [formKoreanGrade, setFormKoreanGrade] = useState('1');
  const [formMathSubject, setFormMathSubject] = useState<
    '미적분' | '기하' | '확률과 통계'
  >('미적분');
  const [formMathStd, setFormMathStd] = useState('');
  const [formMathPct, setFormMathPct] = useState('');
  const [formMathGrade, setFormMathGrade] = useState('1');
  const [formEnglishGrade, setFormEnglishGrade] = useState('1');
  const [formHistoryGrade, setFormHistoryGrade] = useState('1');
  const [formTamgu1Subject, setFormTamgu1Subject] = useState('생명과학Ⅰ');
  const [formTamgu1Std, setFormTamgu1Std] = useState('');
  const [formTamgu1Pct, setFormTamgu1Pct] = useState('');
  const [formTamgu1Grade, setFormTamgu1Grade] = useState('1');
  const [formTamgu2Subject, setFormTamgu2Subject] = useState('지구과학Ⅰ');
  const [formTamgu2Std, setFormTamgu2Std] = useState('');
  const [formTamgu2Pct, setFormTamgu2Pct] = useState('');
  const [formTamgu2Grade, setFormTamgu2Grade] = useState('1');
  const [formSecondLangSubject, setFormSecondLangSubject] = useState('미응시');
  const [formSecondLangGrade, setFormSecondLangGrade] = useState('-');
  const [formTeacher, setFormTeacher] = useState(teachers[0]);
  const [formDate, setFormDate] = useState(CONSULT_DATES[0]);
  const [formDateEtc, setFormDateEtc] = useState('');
  const [formMethod, setFormMethod] = useState<'대면' | '비대면'>('대면');
  const [formTimeSlot, setFormTimeSlot] = useState(CONSULT_TIME_SLOTS[0]);
  const [formGaUniv, setFormGaUniv] = useState<[string, string, string]>([
    '',
    '',
    '',
  ]);
  const [formNaUniv, setFormNaUniv] = useState<[string, string, string]>([
    '',
    '',
    '',
  ]);
  const [formDaUniv, setFormDaUniv] = useState<[string, string, string]>([
    '',
    '',
    '',
  ]);
  const [formTendency1, setFormTendency1] = useState<
    '올해 반드시 합격' | '재도전을 고려한 지원'
  >('올해 반드시 합격');
  const [formTendency2, setFormTendency2] = useState<
    '대학 위주 지원' | '학과 위주 지원'
  >('대학 위주 지원');
  const [formCrossApply, setFormCrossApply] = useState<'예' | '아니오'>(
    '아니오'
  );
  const [formProgramName, setFormProgramName] = useState('');
  const [formProgramAccount, setFormProgramAccount] = useState('');
  const [formMemo, setFormMemo] = useState('');
  const [formScoreFile, setFormScoreFile] = useState<File | null>(null);
  const [formScoreFileName, setFormScoreFileName] = useState('');
  const [formPrivacyAgreed, setFormPrivacyAgreed] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSubmitError, setFormSubmitError] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupLoading(true);
    try {
      const params = new URLSearchParams({
        name: queryName.trim(),
        phoneLast4: queryPhone.trim(),
        campus,
      });
      const res = await fetch(`/api/jeongsi-2027/status?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as
        | { found: false; error?: string }
        | ({ found: true; error?: string } & StudentStatusRecord);

      if (!res.ok) {
        setLookupError(data.error || '조회 중 오류가 발생했습니다.');
        setLookupResult(null);
        return;
      }

      if (!data.found) {
        setLookupResult({ found: false });
      } else {
        setLookupResult({
          ...data,
          uploadedAt: data.uploadedAt
            ? new Date(data.uploadedAt).toLocaleString('ko-KR', {
                timeZone: 'Asia/Seoul',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              })
            : undefined,
        });
      }
    } catch {
      setLookupError('서버와 통신하지 못했습니다. 잠시 후 다시 시도해 주세요.');
      setLookupResult(null);
    } finally {
      setLookupLoading(false);
    }
  };

  const resetConsultForm = () => {
    setFormSubmitted(false);
    setFormSubmitError(null);
    setFormName('');
    setFormPhone('');
    setFormKoreanSubject('언어와 매체');
    setFormKoreanStd('');
    setFormKoreanPct('');
    setFormKoreanGrade('1');
    setFormMathSubject('미적분');
    setFormMathStd('');
    setFormMathPct('');
    setFormMathGrade('1');
    setFormEnglishGrade('1');
    setFormHistoryGrade('1');
    setFormTamgu1Subject('생명과학Ⅰ');
    setFormTamgu1Std('');
    setFormTamgu1Pct('');
    setFormTamgu1Grade('1');
    setFormTamgu2Subject('지구과학Ⅰ');
    setFormTamgu2Std('');
    setFormTamgu2Pct('');
    setFormTamgu2Grade('1');
    setFormSecondLangSubject('미응시');
    setFormSecondLangGrade('-');
    setFormTeacher(teachers[0]);
    setFormDate(CONSULT_DATES[0]);
    setFormDateEtc('');
    setFormMethod('대면');
    setFormTimeSlot(CONSULT_TIME_SLOTS[0]);
    setFormGaUniv(['', '', '']);
    setFormNaUniv(['', '', '']);
    setFormDaUniv(['', '', '']);
    setFormTendency1('올해 반드시 합격');
    setFormTendency2('대학 위주 지원');
    setFormCrossApply('아니오');
    setFormProgramName('');
    setFormProgramAccount('');
    setFormMemo('');
    setFormScoreFile(null);
    setFormScoreFileName('');
    setFormPrivacyAgreed(false);
  };

  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPrivacyAgreed) return;
    if (!formScoreFile) {
      setFormSubmitError('수능 성적표 파일을 첨부해 주세요.');
      return;
    }

    setFormSubmitting(true);
    setFormSubmitError(null);

    const resolvedDate =
      formDate === '기타' && formDateEtc.trim()
        ? `기타(${formDateEtc.trim()})`
        : formDate;

    const payload = {
      campus,
      studentName: formName.trim(),
      phone: formPhone.trim(),
      scores: {
        historyGrade: formHistoryGrade,
        korean: {
          subject: formKoreanSubject,
          std: formKoreanStd,
          pct: formKoreanPct,
          grade: formKoreanGrade,
        },
        math: {
          subject: formMathSubject,
          std: formMathStd,
          pct: formMathPct,
          grade: formMathGrade,
        },
        englishGrade: formEnglishGrade,
        tamgu1: {
          subject: formTamgu1Subject,
          std: formTamgu1Std,
          pct: formTamgu1Pct,
          grade: formTamgu1Grade,
        },
        tamgu2: {
          subject: formTamgu2Subject,
          std: formTamgu2Std,
          pct: formTamgu2Pct,
          grade: formTamgu2Grade,
        },
        secondLang: {
          subject: formSecondLangSubject,
          grade: formSecondLangGrade,
        },
      },
      teacher: formTeacher,
      consultDate: resolvedDate,
      consultMethod: formMethod,
      consultTime: formTimeSlot,
      gaChoices: formGaUniv,
      naChoices: formNaUniv,
      daChoices: formDaUniv,
      tendency1: formTendency1,
      tendency2: formTendency2,
      crossApply: formCrossApply,
      programName: formProgramName.trim(),
      programAccount: formProgramAccount.trim(),
      memo: formMemo.trim(),
      privacyAgreed: formPrivacyAgreed,
    };

    try {
      // 1) 고화질 스마트폰 사진은 2000px 이하 JPEG로 자동 압축 (PDF/HEIC는 원본 유지)
      const fileToUpload = await compressImageIfNeeded(formScoreFile);
      const effectiveMime =
        fileToUpload.type ||
        (fileToUpload.name.toLowerCase().endsWith('.pdf')
          ? 'application/pdf'
          : 'image/jpeg');

      let submitRes: Response;
      let directUploaded = false;

      // 2) Vercel 4.5MB 요청 제한 우회: Supabase Signed Upload URL로 직통 업로드 시도
      const signRes = await fetch('/api/jeongsi-2027/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campus,
          fileName: fileToUpload.name,
          contentType: effectiveMime,
          fileSize: fileToUpload.size,
        }),
      });
      const signData = await safeReadJson<{
        signedUrl?: string;
        path?: string;
        contentType?: string;
        error?: string;
      }>(signRes);

      if (signRes.ok && signData?.signedUrl && signData?.path) {
        const putRes = await fetch(signData.signedUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': signData.contentType || effectiveMime,
            'x-upsert': 'false',
          },
          body: fileToUpload,
        });

        if (putRes.ok) {
          directUploaded = true;
          submitRes = await fetch('/api/jeongsi-2027/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...payload,
              scoreFilePath: signData.path,
              scoreFileName: fileToUpload.name,
              scoreFileMime: signData.contentType || effectiveMime,
            }),
          });
        } else if (fileToUpload.size > 4 * 1024 * 1024) {
          setFormSubmitError(
            `성적표 파일 업로드에 실패했습니다 (HTTP ${putRes.status}). 파일 크기를 줄이거나 잠시 후 다시 시도해 주세요.`
          );
          return;
        } else {
          // 4MB 이하라면 서버 경유 업로드로 자동 폴백
          const fd = new FormData();
          fd.append('payload', JSON.stringify(payload));
          fd.append('scoreFile', fileToUpload);
          submitRes = await fetch('/api/jeongsi-2027/submit', {
            method: 'POST',
            body: fd,
          });
        }
      } else if (!signRes.ok && signData?.error) {
        setFormSubmitError(signData.error);
        return;
      } else {
        if (fileToUpload.size > 4 * 1024 * 1024) {
          setFormSubmitError(
            '파일 크기가 4MB를 초과하여 업로드에 실패했습니다. 성적표 화면 캡처(스크린샷) 등 작은 파일로 첨부해 주세요.'
          );
          return;
        }
        const fd = new FormData();
        fd.append('payload', JSON.stringify(payload));
        fd.append('scoreFile', fileToUpload);
        submitRes = await fetch('/api/jeongsi-2027/submit', {
          method: 'POST',
          body: fd,
        });
      }

      const data = await safeReadJson<{
        ok?: boolean;
        createdAt?: string;
        status?: string;
        phoneLast4?: string;
        error?: string;
      }>(submitRes);

      if (!submitRes.ok || !data?.ok) {
        if (submitRes.status === 413) {
          setFormSubmitError(
            '첨부 파일 용량이 너무 큽니다. 성적표 화면 캡처(스크린샷) 등 4MB 이하 파일로 다시 첨부해 주세요.'
          );
          return;
        }
        setFormSubmitError(
          data?.error ||
            `제출에 실패했습니다 (HTTP ${submitRes.status}${directUploaded ? '' : ' · 업로드'}). 잠시 후 다시 시도해 주세요.`
        );
        return;
      }

      const uploadedAt = data.createdAt
        ? new Date(data.createdAt).toLocaleString('ko-KR', {
            timeZone: 'Asia/Seoul',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : undefined;

      setQueryName(formName.trim());
      setQueryPhone(data.phoneLast4 ?? '');
      setLookupResult({
        found: true,
        name: formName.trim(),
        campus,
        status: data.status ?? 'submitted',
        scoreUploaded: true,
        uploadedAt,
        surveyDone: true,
        consultBooked: true,
        consultMethod: `${formMethod} (${formTeacher})`,
        consultSlot: `${resolvedDate} ${formTimeSlot}`,
        privacyAgreed: true,
      });
      setFormSubmitted(true);
    } catch (err) {
      const detail = err instanceof Error ? err.message : '';
      setFormSubmitError(
        detail
          ? `네트워크 연결이 불안정합니다 (${detail.slice(0, 60)}). Wi-Fi/LTE 상태를 확인 후 다시 시도해 주세요.`
          : '서버와 통신하지 못했습니다. 잠시 후 다시 시도해 주세요.'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8faf8] text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      {/* 대기업 공식 포털 스타일 SN 그린 헤더 배너 */}
      <header className="bg-gradient-to-br from-[#122918] via-[#173623] to-[#1a3d2a] text-white">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-emerald-300/30 bg-white/10 px-3 py-0.5 text-xs font-semibold tracking-wide text-emerald-100">
              2027학년도 정시 공식 안내
            </span>
            <span className="rounded-full bg-[#006552] px-3 py-0.5 text-xs font-semibold text-white">
              {cfg.brandName}
            </span>
          </div>
          <h1 className="mt-4 text-[26px] font-bold leading-tight tracking-tight text-white sm:text-[34px]">
            2027학년도 수능 성적표 제출 및 정시 상담·장학 안내
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            {cfg.subtitle}
          </p>

          <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/15 bg-white/15 text-xs sm:grid-cols-4 sm:text-sm">
            <div className="bg-[#122918]/80 px-3.5 py-3">
              <dt className="text-emerald-200/80">대상</dt>
              <dd className="mt-0.5 font-semibold text-white">
                {cfg.shortName} 재원생
              </dd>
            </div>
            <div className="bg-[#122918]/80 px-3.5 py-3">
              <dt className="text-emerald-200/80">사전 예약</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-white">
                12. 13.(일) – 12. 18.(금)
              </dd>
            </div>
            <div className="bg-[#122918]/80 px-3.5 py-3">
              <dt className="text-emerald-200/80">정시 상담</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-white">
                12. 29.(화) – 1. 3.(일)
              </dd>
            </div>
            <div className="bg-[#122918]/80 px-3.5 py-3">
              <dt className="text-emerald-200/80">상담 비용</dt>
              <dd className="mt-0.5 font-semibold text-emerald-300">
                무료 (재원생 혜택)
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6">
        {/* 상단 핵심 액션 카드 */}
        <div className="rounded-xl border border-[#cfe0d5] bg-white p-5 shadow-sm sm:p-6 dark:border-[#2c4f3c] dark:bg-gray-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold tracking-wider text-[#006552] uppercase dark:text-emerald-400">
              빠른 신청 · 확인
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              성적표 업로드 · 개인정보 동의 · 정시상담 예약 일괄 접수
            </p>
          </div>

          <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                setFormSubmitted(false);
                setConsultModalOpen(true);
              }}
              className="flex flex-col items-start justify-between rounded-lg bg-[#122918] px-4 py-4 text-left text-white shadow-sm transition hover:bg-[#1a3d2a] dark:bg-[#006552] dark:hover:bg-[#007a63]"
            >
              <span className="text-[15px] font-bold">
                정시상담 신청 · 성적표 업로드 →
              </span>
              <span className="mt-1 text-xs text-emerald-100/85">
                성적 입력 + 설문 + 개인정보 동의 한 번에
              </span>
            </button>

            <a
              href="#status-check"
              className="flex flex-col items-start justify-between rounded-lg border border-[#c8d9ce] bg-[#f7faf8] px-4 py-4 text-left text-[#122918] transition hover:border-[#122918] hover:bg-[#edf4ef] dark:border-[#2c4f3c] dark:bg-[#192721] dark:text-emerald-100 dark:hover:border-emerald-400"
            >
              <span className="text-[15px] font-bold">
                업로드·예약 여부 확인 ↓
              </span>
              <span className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                성명 + 연락처 뒤 4자리로 즉시 조회
              </span>
            </a>

            <button
              type="button"
              onClick={() => setScholarshipModalOpen(true)}
              className="flex flex-col items-start justify-between rounded-lg border border-[#c8d9ce] bg-[#f7faf8] px-4 py-4 text-left text-[#122918] transition hover:border-[#122918] hover:bg-[#edf4ef] dark:border-[#2c4f3c] dark:bg-[#192721] dark:text-emerald-100 dark:hover:border-emerald-400"
            >
              <span className="text-[15px] font-bold">
                장학 등급·지급 안내 보기 →
              </span>
              <span className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                {cfg.shortName} 전용 기준 · 제출서류 확인
              </span>
            </button>
          </div>
        </div>

        {/* 인사말 */}
        <div className="mt-7 space-y-3 rounded-xl border border-[#e2ebe5] bg-white px-5 py-5 text-[15px] leading-7 text-gray-800 sm:px-6 sm:text-base dark:border-[#263f31] dark:bg-gray-900 dark:text-gray-200">
          <p>
            수험생 여러분, 그리고 올 한 해 곁에서 응원해 주신 학부모님께 깊이
            감사드립니다.
          </p>
          <p>
            2027학년도 수능 성적표 통지에 따라{' '}
            <strong className="text-[#122918] dark:text-emerald-300">
              성적표 업로드·개인정보 동의·정시 상담 예약
            </strong>
            을 한 번에 접수하고 있습니다. 위 버튼을 눌러 신청을 완료하신 뒤,
            장학금 지급 기준도 함께 확인해 주시기 바랍니다.
          </p>
        </div>

        {/* 01. 수능 성적표 업로드 & 정시상담 통합 신청 + 여부 확인 */}
        <Section
          no="01"
          title="성적표 업로드 · 정시상담 신청 및 제출 여부 확인"
          id="status-check"
        >
          <Important title="성적표 업로드 · 개인정보 동의 · 정시상담 예약은 한 번에 진행됩니다">
            <p>
              <strong>[정시상담 신청 · 성적표 업로드]</strong> 모달에서{' '}
              <strong>
                ① 수능 성적표 파일 첨부 → ② 희망 상담 방식·일정 선택 → ③ 사전
                설문 입력 → ④ 개인정보 수집·이용 동의
              </strong>
              를 한 번에 완료할 수 있습니다.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setFormSubmitted(false);
                  setConsultModalOpen(true);
                }}
                className="rounded-md bg-[#122918] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1a3d2a] dark:bg-[#006552] dark:hover:bg-[#007a63]"
              >
                정시상담 신청 · 성적표 업로드 열기 →
              </button>
            </div>
          </Important>

          <SubHeading>성적표 업로드 및 상담 예약 여부 확인</SubHeading>
          <div className="rounded-xl border border-[#cfe0d5] bg-white p-5 shadow-sm dark:border-[#2c4f3c] dark:bg-gray-900">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              학생 성명과 연락처 뒷자리 4자리를 입력하면{' '}
              <strong className="text-[#122918] dark:text-emerald-300">
                성적표 업로드·개인정보 동의·상담 예약 현황
              </strong>
              을 확인할 수 있습니다.
            </p>
            <form
              onSubmit={handleLookup}
              className="mt-3 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="text"
                placeholder="학생 성명 (예: 김에스엔)"
                value={queryName}
                onChange={e => setQueryName(e.target.value)}
                className="flex-1 rounded-md border border-[#c8d9ce] bg-[#f9fcfa] px-3 py-2 text-sm text-gray-900 focus:border-[#122918] focus:bg-white focus:outline-none dark:border-[#2c4f3c] dark:bg-gray-800 dark:text-white"
                required
              />
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="연락처 뒤 4자리 (예: 1234)"
                value={queryPhone}
                onChange={e => setQueryPhone(e.target.value)}
                className="w-full rounded-md border border-[#c8d9ce] bg-[#f9fcfa] px-3 py-2 text-sm tabular-nums text-gray-900 focus:border-[#122918] focus:bg-white focus:outline-none sm:w-44 dark:border-[#2c4f3c] dark:bg-gray-800 dark:text-white"
                required
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="rounded-md bg-[#122918] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1a3d2a] disabled:opacity-50 dark:bg-[#006552] dark:hover:bg-[#007a63]"
              >
                {lookupLoading ? '조회 중...' : '여부 확인'}
              </button>
            </form>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              ※ 개인정보 보호를 위해 제출 여부와 예약 상태만 표시됩니다.
            </p>

            {lookupError && (
              <p className="mt-3 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
                {lookupError}
              </p>
            )}

            {lookupResult && (
              <div className="mt-4 border-t border-gray-300 pt-4 text-sm dark:border-gray-600">
                {!lookupResult.found ? (
                  <p className="text-gray-700 dark:text-gray-300">
                    일치하는 신청 기록을 찾지 못했습니다. 성명·연락처를 다시
                    확인하시거나 위 버튼으로 신청을 먼저 완료해 주세요.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {lookupResult.name} 학생 제출·예약 현황
                      </p>
                      {lookupResult.status && (
                        <span className="rounded-full bg-[#122918] px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-[#006552]">
                          {STATUS_KO[lookupResult.status] ??
                            lookupResult.status}
                        </span>
                      )}
                    </div>
                    <ul className="grid gap-2 sm:grid-cols-3">
                      <li className="border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900">
                        <span className="block text-xs text-gray-500">
                          성적표 업로드
                        </span>
                        <strong className="mt-0.5 block">
                          {lookupResult.scoreUploaded
                            ? `확인 완료 (${lookupResult.uploadedAt})`
                            : '미제출'}
                        </strong>
                      </li>
                      <li className="border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900">
                        <span className="block text-xs text-gray-500">
                          설문 · 개인정보 동의
                        </span>
                        <strong className="mt-0.5 block">
                          {lookupResult.surveyDone && lookupResult.privacyAgreed
                            ? '완료'
                            : '미완료'}
                        </strong>
                      </li>
                      <li className="border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900">
                        <span className="block text-xs text-gray-500">
                          정시 상담 예약
                        </span>
                        <strong className="mt-0.5 block">
                          {lookupResult.consultBooked
                            ? `${lookupResult.consultMethod ?? ''} · ${lookupResult.consultSlot ?? ''}`
                            : '미예약'}
                        </strong>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </Section>

        {/* 02. 정시 상담 상세 안내 */}
        <Section no="02" title="정시 상담 상세 안내" id="consult">
          <Panel>
            <p>
              <strong>
                {cfg.brandName}의 정시 상담은 별도 비용 없이 무료로 진행됩니다.
              </strong>
              <br />
              {cfg.consultNote}
            </p>
          </Panel>

          <SubHeading>상담 운영 개요</SubHeading>
          <Table
            label="정시 상담 상세 안내"
            head={['항목', '내용']}
            widths={['150px', undefined]}
            rows={[
              [<strong key="cost">상담 비용</strong>, '무료 (재원생 혜택)'],
              [
                <strong key="book">사전 예약 기간</strong>,
                <span key="bv" className="tabular-nums">
                  <strong>2026. 12. 13.(일) – 12. 18.(금)</strong> (선착순 마감)
                </span>,
              ],
              [
                <strong key="period">정시 상담 기간</strong>,
                <span key="pv" className="tabular-nums">
                  <strong>2026. 12. 29.(화) – 2027. 1. 3.(일)</strong>
                </span>,
              ],
              [<strong key="loc">상담 장소</strong>, cfg.consultLocation],
              [<strong key="method">진행 방식</strong>, cfg.consultMethod],
              [<strong key="dur">소요 시간</strong>, cfg.consultDuration],
              [
                <strong key="who">참석 대상</strong>,
                '학생 본인 또는 학부모 동반 참석 가능 (학부모 단독 참석 시 사전 기재)',
              ],
            ]}
          />

          <SubHeading>정시 상담에서 다루는 내용</SubHeading>
          <DashList
            items={[
              <>
                <strong>대학별 환산점수 정밀 분석</strong>: 국·수·영·탐
                반영비율, 탐구 변환표준점수, 가산점 및 영어 등급 감점 유불리
                진단
              </>,
              <>
                <strong>가·나·다군 지원 포트폴리오 설계</strong>:
                상향(소신)·적정·안정 조합 구성 및 학과별 합격선 검토
              </>,
              <>
                <strong>수시 이월 인원 및 원서접수 마감까지 수시 연락</strong>:
                최종 모집인원 확정치 및 경쟁률 추이를 반영해 최종 원서 제출까지
                지속 케어
              </>,
            ]}
          />

          <SubHeading>유의사항</SubHeading>
          <DashList
            items={[
              '성적표 원본(성명·수험번호·표준점수·백분위·등급 선명하게 확인 가능)을 신청 시 반드시 첨부해 주세요.',
              <>
                <strong>
                  수시모집 최초합·추가합격으로 정시 지원이 불필요해진 경우
                </strong>
                , 다른 학생이 상담 기회를 받을 수 있도록 즉시 예약을 취소해
                주세요.
              </>,
              '예약 일정 변경·취소는 상담 전일 18:00까지 가능합니다.',
            ]}
          />
        </Section>

        {/* 03. 장학 안내 (요약 + 모달 트리거) */}
        <Section no="03" title={`${cfg.brandName} 장학 안내`} id="scholarship">
          <div className="rounded-xl border border-[#cfe0d5] bg-gradient-to-r from-[#f4f8f5] to-white p-5 shadow-sm sm:p-6 dark:border-[#2c4f3c] dark:from-[#192721] dark:to-gray-900">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <p className="text-xs font-bold tracking-wider text-[#006552] dark:text-emerald-400">
                  {cfg.shortName} 전용 장학 규정
                </p>
                <p className="text-base font-bold text-[#122918] dark:text-white">
                  2027학년도 대학 진학 장학금 지급 안내
                </p>
                <p className="text-sm leading-6 text-gray-700 dark:text-gray-300">
                  {cfg.scholarshipSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScholarshipModalOpen(true)}
                className="shrink-0 rounded-md bg-[#122918] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1a3d2a] dark:bg-[#006552] dark:hover:bg-[#007a63]"
              >
                장학 등급·제출서류 보기 →
              </button>
            </div>
          </div>
          <Note>
            지점별(SN독학기숙학원 / SN고요의숲 대치점) 장학 등급 및 제출 서류가
            다르므로 반드시 소속 지점의 안내를 확인해 주세요.
          </Note>
        </Section>

        {/* 04. 전체 일정 요약 및 문의 안내 */}
        <Section
          no="04"
          title="2027학년도 정시 주요 일정 및 문의"
          id="schedule"
        >
          <Table
            label="2027학년도 정시 주요 일정"
            head={['일정', '내용']}
            widths={['250px', undefined]}
            rows={TIMELINE_DATA.map(item => [
              <span
                key="d"
                className={`tabular-nums ${item.key ? 'font-bold' : ''}`}
              >
                {item.date}
              </span>,
              <span key="c" className={item.key ? 'font-bold' : ''}>
                {item.content}
              </span>,
            ])}
          />

          <SubHeading>문의 안내</SubHeading>
          <DashList
            items={[
              <>
                관련 문의는 <strong>{cfg.contactChannel}</strong>으로 남겨
                주시기 바랍니다.
              </>,
              cfg.contactExtra,
            ]}
          />
        </Section>

        {/* 맺음말 */}
        <footer className="mt-14 border-t border-gray-300 pt-8 text-[15px] leading-7 text-gray-800 sm:text-base dark:border-gray-600 dark:text-gray-200">
          <p>
            마지막 원서접수 순간까지 학생 한 명 한 명이 최선의 선택을 할 수
            있도록 끝까지 함께하겠습니다.
          </p>
          <div className="mt-10 text-right">
            <p className="text-sm text-gray-500 tabular-nums dark:text-gray-400">
              2026년 12월 12일
            </p>
            <p className="mt-1 text-lg font-bold tracking-tight text-gray-900 dark:text-white">
              {cfg.brandName}
            </p>
          </div>
        </footer>
      </article>

      {/* ── 모달 1: 정시 배치상담 설문지 · 성적표 업로드 · 개인정보 동의 통합 모달 ── */}
      <Modal
        open={consultModalOpen}
        onClose={() => setConsultModalOpen(false)}
        title={`2027학년도 ${cfg.brandName} 정시 배치상담 설문지`}
        subtitle="수능 성적 입력, 희망 선생님·일정 선택, 지원 성향 설문, 성적표 업로드 및 개인정보 동의를 한 번에 접수합니다."
      >
        {formSubmitted ? (
          <div className="space-y-4 py-4">
            <div className="border border-gray-900 bg-gray-50 p-5 dark:border-gray-300 dark:bg-gray-800/60">
              <p className="text-xs font-bold tracking-wider text-gray-500">
                접수 완료 (미리보기)
              </p>
              <h4 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                {formName} 학생의 정시 배치상담 설문 및 성적표 업로드가
                완료되었습니다.
              </h4>
              <ul className="mt-3 space-y-1 text-sm text-gray-700 dark:text-gray-300">
                <li>· 지점: {cfg.brandName}</li>
                <li>· 희망 선생님: {formTeacher}</li>
                <li>
                  · 상담 유형·일정: {formMethod} ·{' '}
                  {formDate === '기타' && formDateEtc.trim()
                    ? `기타(${formDateEtc.trim()})`
                    : formDate}{' '}
                  {formTimeSlot}
                </li>
                <li>
                  · 가군 지원 예정:{' '}
                  {formGaUniv.filter(Boolean).join(' / ') || '(미기재)'}
                </li>
                <li>
                  · 나군 지원 예정:{' '}
                  {formNaUniv.filter(Boolean).join(' / ') || '(미기재)'}
                </li>
                <li>
                  · 다군 지원 예정:{' '}
                  {formDaUniv.filter(Boolean).join(' / ') || '(미기재)'}
                </li>
                <li>· 성적표 파일: {formScoreFileName || '(미첨부)'}</li>
                <li>· 개인정보 수집·이용 동의: 완료</li>
              </ul>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              ※ 희망 날짜와 시간을 선택해 주시면 담당 선생님께서 개별 연락을
              드립니다. (학원 사정에 따라 상담 일정 및 담당 교사는 변경될 수
              있습니다.)
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={resetConsultForm}
                className="border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-gray-900 dark:border-gray-600 dark:text-gray-200"
              >
                다른 학생 입력하기
              </button>
              <button
                type="button"
                onClick={() => setConsultModalOpen(false)}
                className="border border-gray-900 bg-gray-900 px-5 py-2 text-sm font-semibold text-white hover:bg-gray-800 dark:border-gray-100 dark:bg-gray-100 dark:text-gray-900"
              >
                확인
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConsultSubmit} className="space-y-7 text-sm">
            {/* 1. 기본 정보 */}
            <fieldset className="space-y-3">
              <legend className="w-full border-b border-gray-300 pb-1.5 text-sm font-bold text-gray-900 dark:border-gray-600 dark:text-white">
                1. 기본 정보
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-semibold">
                    성명 <span className="text-red-600">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="홍길동"
                    className="mt-1 w-full border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold">
                    연락처 (개별 연락 및 조회용){' '}
                    <span className="text-red-600">*</span>
                  </span>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    placeholder="010-1234-5678"
                    className="mt-1 w-full border border-gray-300 bg-white px-3 py-2 text-sm tabular-nums focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
                  />
                </label>
              </div>
            </fieldset>

            {/* 2. 수능 성적 입력 (한국교육과정평가원 수능 성적통지표 원본 양식) */}
            <fieldset className="space-y-3">
              <legend className="w-full border-b border-gray-300 pb-1.5 text-sm font-bold text-gray-900 dark:border-gray-600 dark:text-white">
                2. 2027학년도 수능 성적 입력 (수능 성적통지표 양식)
              </legend>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                수능 성적통지표 그대로{' '}
                <strong>선택과목 · 표준점수 · 백분위 · 등급</strong>을 입력해
                주세요. (제2외국어/한문 미응시 시 그대로 두시면 됩니다.)
              </p>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse border-2 border-[#122918] text-xs dark:border-[#4b8b69]">
                  <thead>
                    <tr className="bg-[#f2f7f4] text-center font-bold text-[#122918] dark:bg-[#192721] dark:text-emerald-100">
                      <th className="w-[74px] border border-[#9ab3a3] px-1.5 py-2.5 tracking-[0.2em] dark:border-[#355c47]">
                        영 역
                      </th>
                      <th className="w-[66px] border border-[#9ab3a3] px-1.5 py-2.5 dark:border-[#355c47]">
                        한국사
                      </th>
                      <th className="w-[104px] border border-[#9ab3a3] px-1.5 py-2.5 dark:border-[#355c47]">
                        국어
                      </th>
                      <th className="w-[104px] border border-[#9ab3a3] px-1.5 py-2.5 dark:border-[#355c47]">
                        수학
                      </th>
                      <th className="w-[66px] border border-[#9ab3a3] px-1.5 py-2.5 dark:border-[#355c47]">
                        영어
                      </th>
                      <th
                        colSpan={2}
                        className="border border-[#9ab3a3] px-1.5 py-2.5 dark:border-[#355c47]"
                      >
                        탐구
                      </th>
                      <th className="w-[92px] border border-[#9ab3a3] px-1.5 py-2 leading-tight dark:border-[#355c47]">
                        제2외국어
                        <br />
                        /한문
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900">
                    {/* 선택과목 */}
                    <tr>
                      <th className="border border-[#9ab3a3] bg-[#f7faf8] px-1.5 py-2 text-center font-semibold text-[#122918] dark:border-[#355c47] dark:bg-[#192721] dark:text-emerald-100">
                        선택과목
                      </th>
                      {/* 한국사 대각선 3행 병합 */}
                      <td
                        rowSpan={3}
                        className="relative border border-[#9ab3a3] bg-[#fafcfa] p-0 dark:border-[#355c47] dark:bg-gray-900/50"
                      >
                        <svg
                          aria-hidden
                          className="pointer-events-none absolute inset-0 h-full w-full"
                          preserveAspectRatio="none"
                        >
                          <line
                            x1="0"
                            y1="0"
                            x2="100%"
                            y2="100%"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-[#9ab3a3] dark:text-[#355c47]"
                          />
                        </svg>
                      </td>
                      {/* 국어 선택과목 */}
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="국어 선택과목"
                          value={formKoreanSubject}
                          onChange={e =>
                            setFormKoreanSubject(
                              e.target.value as '화법과 작문' | '언어와 매체'
                            )
                          }
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          <option value="언어와 매체">언어와 매체</option>
                          <option value="화법과 작문">화법과 작문</option>
                        </select>
                      </td>
                      {/* 수학 선택과목 */}
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="수학 선택과목"
                          value={formMathSubject}
                          onChange={e =>
                            setFormMathSubject(
                              e.target.value as
                                | '미적분'
                                | '기하'
                                | '확률과 통계'
                            )
                          }
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          <option value="미적분">미적분</option>
                          <option value="기하">기하</option>
                          <option value="확률과 통계">확률과 통계</option>
                        </select>
                      </td>
                      {/* 영어 대각선 3행 병합 */}
                      <td
                        rowSpan={3}
                        className="relative border border-[#9ab3a3] bg-[#fafcfa] p-0 dark:border-[#355c47] dark:bg-gray-900/50"
                      >
                        <svg
                          aria-hidden
                          className="pointer-events-none absolute inset-0 h-full w-full"
                          preserveAspectRatio="none"
                        >
                          <line
                            x1="0"
                            y1="0"
                            x2="100%"
                            y2="100%"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-[#9ab3a3] dark:text-[#355c47]"
                          />
                        </svg>
                      </td>
                      {/* 탐구 1 선택과목 */}
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="탐구 선택과목 1"
                          value={formTamgu1Subject}
                          onChange={e => setFormTamgu1Subject(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          <optgroup label="과학탐구">
                            {SCIENCE_TAMGU_SUBJECTS.map(s => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="사회탐구">
                            {SOCIAL_TAMGU_SUBJECTS.map(s => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="직업탐구">
                            {VOCATIONAL_TAMGU_SUBJECTS.map(s => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </td>
                      {/* 탐구 2 선택과목 */}
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="탐구 선택과목 2"
                          value={formTamgu2Subject}
                          onChange={e => setFormTamgu2Subject(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          <optgroup label="과학탐구">
                            {SCIENCE_TAMGU_SUBJECTS.map(s => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="사회탐구">
                            {SOCIAL_TAMGU_SUBJECTS.map(s => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="직업탐구">
                            {VOCATIONAL_TAMGU_SUBJECTS.map(s => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </td>
                      {/* 제2외국어/한문 선택과목 */}
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="제2외국어/한문 선택과목"
                          value={formSecondLangSubject}
                          onChange={e => {
                            const next = e.target.value;
                            setFormSecondLangSubject(next);
                            if (next === '미응시') setFormSecondLangGrade('-');
                          }}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          {SECOND_LANG_SUBJECTS.map(s => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>

                    {/* 표준점수 */}
                    <tr>
                      <th className="border border-[#9ab3a3] bg-[#f7faf8] px-1.5 py-2 text-center font-semibold text-[#122918] dark:border-[#355c47] dark:bg-[#192721] dark:text-emerald-100">
                        표준점수
                      </th>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={200}
                          required
                          aria-label="국어 표준점수"
                          value={formKoreanStd}
                          onChange={e => setFormKoreanStd(e.target.value)}
                          placeholder="147"
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        />
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={200}
                          required
                          aria-label="수학 표준점수"
                          value={formMathStd}
                          onChange={e => setFormMathStd(e.target.value)}
                          placeholder="145"
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        />
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          required
                          aria-label="탐구1 표준점수"
                          value={formTamgu1Std}
                          onChange={e => setFormTamgu1Std(e.target.value)}
                          placeholder="74"
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        />
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          required
                          aria-label="탐구2 표준점수"
                          value={formTamgu2Std}
                          onChange={e => setFormTamgu2Std(e.target.value)}
                          placeholder="72"
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        />
                      </td>
                      {/* 제2외국어 대각선 2행 병합 */}
                      <td
                        rowSpan={2}
                        className="relative border border-[#9ab3a3] bg-[#fafcfa] p-0 dark:border-[#355c47] dark:bg-gray-900/50"
                      >
                        <svg
                          aria-hidden
                          className="pointer-events-none absolute inset-0 h-full w-full"
                          preserveAspectRatio="none"
                        >
                          <line
                            x1="0"
                            y1="0"
                            x2="100%"
                            y2="100%"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-[#9ab3a3] dark:text-[#355c47]"
                          />
                        </svg>
                      </td>
                    </tr>

                    {/* 백분위 */}
                    <tr>
                      <th className="border border-[#9ab3a3] bg-[#f7faf8] px-1.5 py-2 text-center font-semibold tracking-[0.15em] text-[#122918] dark:border-[#355c47] dark:bg-[#192721] dark:text-emerald-100">
                        백 분 위
                      </th>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          required
                          aria-label="국어 백분위"
                          value={formKoreanPct}
                          onChange={e => setFormKoreanPct(e.target.value)}
                          placeholder="100"
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        />
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          required
                          aria-label="수학 백분위"
                          value={formMathPct}
                          onChange={e => setFormMathPct(e.target.value)}
                          placeholder="100"
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        />
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          required
                          aria-label="탐구1 백분위"
                          value={formTamgu1Pct}
                          onChange={e => setFormTamgu1Pct(e.target.value)}
                          placeholder="99"
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        />
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          required
                          aria-label="탐구2 백분위"
                          value={formTamgu2Pct}
                          onChange={e => setFormTamgu2Pct(e.target.value)}
                          placeholder="98"
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        />
                      </td>
                    </tr>

                    {/* 등급 */}
                    <tr>
                      <th className="border border-[#9ab3a3] bg-[#f7faf8] px-1.5 py-2 text-center font-semibold tracking-[0.2em] text-[#122918] dark:border-[#355c47] dark:bg-[#192721] dark:text-emerald-100">
                        등 급
                      </th>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="한국사 등급"
                          value={formHistoryGrade}
                          onChange={e => setFormHistoryGrade(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs font-semibold focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          {GRADE_NUMS.map(g => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="국어 등급"
                          value={formKoreanGrade}
                          onChange={e => setFormKoreanGrade(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs font-semibold focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          {GRADE_NUMS.map(g => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="수학 등급"
                          value={formMathGrade}
                          onChange={e => setFormMathGrade(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs font-semibold focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          {GRADE_NUMS.map(g => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="영어 등급"
                          value={formEnglishGrade}
                          onChange={e => setFormEnglishGrade(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs font-semibold focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          {GRADE_NUMS.map(g => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="탐구1 등급"
                          value={formTamgu1Grade}
                          onChange={e => setFormTamgu1Grade(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs font-semibold focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          {GRADE_NUMS.map(g => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="탐구2 등급"
                          value={formTamgu2Grade}
                          onChange={e => setFormTamgu2Grade(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs font-semibold focus:border-[#122918] focus:outline-none dark:border-[#355c47] dark:bg-gray-800"
                        >
                          {GRADE_NUMS.map(g => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="border border-[#9ab3a3] p-1 dark:border-[#355c47]">
                        <select
                          aria-label="제2외국어/한문 등급"
                          value={formSecondLangGrade}
                          disabled={formSecondLangSubject === '미응시'}
                          onChange={e => setFormSecondLangGrade(e.target.value)}
                          className="w-full rounded border border-[#c8d9ce] bg-white px-1 py-1.5 text-center tabular-nums text-xs font-semibold focus:border-[#122918] focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 dark:border-[#355c47] dark:bg-gray-800 dark:disabled:bg-gray-800/50"
                        >
                          <option value="-">-</option>
                          {GRADE_NUMS.map(g => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 수능 성적표 업로드 */}
              <div className="space-y-1.5 pt-1">
                <span className="block font-semibold">
                  수능 성적표 업로드 <span className="text-red-600">*</span>
                </span>
                <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-gray-400 bg-gray-50 px-4 py-4 text-center hover:border-gray-900 dark:border-gray-600 dark:bg-gray-800/60">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    required
                    className="sr-only"
                    onChange={e => {
                      const file = e.target.files?.[0] ?? null;
                      setFormScoreFile(file);
                      setFormScoreFileName(file ? file.name : '');
                    }}
                  />
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {formScoreFileName
                      ? `선택된 파일: ${formScoreFileName}`
                      : '클릭하여 수능 성적표 파일 선택 (JPG / PNG / PDF)'}
                  </span>
                  <span className="mt-0.5 text-xs text-gray-500">
                    {formScoreFileName
                      ? '다시 클릭하여 파일 변경'
                      : '성명·수험번호·표준점수·백분위·등급이 선명하게 보이도록 첨부'}
                  </span>
                </label>
              </div>
            </fieldset>

            {/* 3. 상담 선생님 및 일정 선택 */}
            <fieldset className="space-y-3">
              <legend className="w-full border-b border-gray-300 pb-1.5 text-sm font-bold text-gray-900 dark:border-gray-600 dark:text-white">
                3. 상담 선생님 및 예약 일정
              </legend>

              <div>
                <span className="block font-semibold">
                  상담을 원하는 선생님 <span className="text-red-600">*</span>
                </span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {teachers.map(t => (
                    <label
                      key={t}
                      className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                        formTeacher === t
                          ? 'border-[#122918] bg-[#122918] text-white dark:border-[#006552] dark:bg-[#006552]'
                          : 'border-[#c8d9ce] bg-white text-gray-700 hover:border-[#122918] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="teacher"
                        value={t}
                        checked={formTeacher === t}
                        onChange={() => setFormTeacher(t)}
                        className="sr-only"
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="font-semibold">
                    상담 예약일 <span className="text-red-600">*</span>
                  </span>
                  <select
                    value={formDate}
                    onChange={e => setFormDate(e.target.value)}
                    className="mt-1 w-full border border-gray-300 bg-white px-2.5 py-2 text-sm tabular-nums focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
                  >
                    {CONSULT_DATES.map(d => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <div>
                  <span className="block font-semibold">
                    상담 유형 <span className="text-red-600">*</span>
                  </span>
                  <div className="mt-1 grid grid-cols-2 gap-1.5">
                    {(['대면', '비대면'] as const).map(m => (
                      <label
                        key={m}
                        className={`flex cursor-pointer items-center justify-center rounded-md border py-2 text-xs font-semibold transition ${
                          formMethod === m
                            ? 'border-[#122918] bg-[#122918] text-white dark:border-[#006552] dark:bg-[#006552]'
                            : 'border-[#c8d9ce] bg-white text-gray-700 hover:border-[#122918] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="consultMethod"
                          value={m}
                          checked={formMethod === m}
                          onChange={() => setFormMethod(m)}
                          className="sr-only"
                        />
                        {m}
                      </label>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="font-semibold">
                    예약 희망 시간 (13:30~20:00){' '}
                    <span className="text-red-600">*</span>
                  </span>
                  <select
                    value={formTimeSlot}
                    onChange={e => setFormTimeSlot(e.target.value)}
                    className="mt-1 w-full border border-gray-300 bg-white px-2.5 py-2 text-sm tabular-nums focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
                  >
                    {CONSULT_TIME_SLOTS.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {formDate === '기타' && (
                <label className="block">
                  <span className="font-semibold">
                    기타 희망 날짜 입력 <span className="text-red-600">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={formDateEtc}
                    onChange={e => setFormDateEtc(e.target.value)}
                    placeholder="희망 날짜를 직접 입력해 주세요"
                    className="mt-1 w-full border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
                  />
                </label>
              )}

              <p className="text-xs text-gray-500 dark:text-gray-400">
                ※ 30분 단위로 신청 가능하며, 선생님들 일정에 따라 시간은 조정될
                수 있습니다. (기본 1시간 + 원서접수 마감까지 수시 연락)
              </p>
            </fieldset>

            {/* 4. 지원 대학 및 성향 · 정시 프로그램 */}
            <fieldset className="space-y-3">
              <legend className="w-full border-b border-gray-300 pb-1.5 text-sm font-bold text-gray-900 dark:border-gray-600 dark:text-white">
                4. 지원 예정 대학 · 지원 성향 · 정시 프로그램
              </legend>

              <div className="space-y-1.5">
                <span className="block font-semibold">
                  가·나·다군 지원 예정 대학 및 학과 (각 1~3지망){' '}
                  <span className="text-red-600">*</span>
                </span>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse border border-gray-400 text-xs sm:text-sm dark:border-gray-600">
                    <thead>
                      <tr className="bg-[#f2f7f4] text-center font-bold text-[#122918] dark:bg-[#192721] dark:text-emerald-100">
                        <th className="w-20 border border-gray-400 px-2 py-2 dark:border-gray-600">
                          지망
                        </th>
                        <th className="border border-gray-400 px-2 py-2 dark:border-gray-600">
                          가군
                        </th>
                        <th className="border border-gray-400 px-2 py-2 dark:border-gray-600">
                          나군
                        </th>
                        <th className="border border-gray-400 px-2 py-2 dark:border-gray-600">
                          다군
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[0, 1, 2].map(idx => (
                        <tr key={idx}>
                          <th className="border border-gray-400 bg-gray-50 px-2 py-2 font-semibold dark:border-gray-600 dark:bg-gray-800/60">
                            {idx + 1}지망
                            {idx === 0 && (
                              <span className="ml-0.5 text-red-600">*</span>
                            )}
                          </th>
                          <td className="border border-gray-400 p-1.5 dark:border-gray-600">
                            <input
                              type="text"
                              required={idx === 0}
                              aria-label={`가군 ${idx + 1}지망 대학 및 학과`}
                              value={formGaUniv[idx]}
                              onChange={e => {
                                const next: [string, string, string] = [
                                  ...formGaUniv,
                                ];
                                next[idx] = e.target.value;
                                setFormGaUniv(next);
                              }}
                              placeholder={
                                idx === 0 ? '예: ○○대 △△학과' : '선택 입력'
                              }
                              className="w-full border border-gray-300 bg-white px-2 py-1.5 text-xs sm:text-sm focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-900"
                            />
                          </td>
                          <td className="border border-gray-400 p-1.5 dark:border-gray-600">
                            <input
                              type="text"
                              required={idx === 0}
                              aria-label={`나군 ${idx + 1}지망 대학 및 학과`}
                              value={formNaUniv[idx]}
                              onChange={e => {
                                const next: [string, string, string] = [
                                  ...formNaUniv,
                                ];
                                next[idx] = e.target.value;
                                setFormNaUniv(next);
                              }}
                              placeholder={
                                idx === 0 ? '예: ○○대 △△학과' : '선택 입력'
                              }
                              className="w-full border border-gray-300 bg-white px-2 py-1.5 text-xs sm:text-sm focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-900"
                            />
                          </td>
                          <td className="border border-gray-400 p-1.5 dark:border-gray-600">
                            <input
                              type="text"
                              required={idx === 0}
                              aria-label={`다군 ${idx + 1}지망 대학 및 학과`}
                              value={formDaUniv[idx]}
                              onChange={e => {
                                const next: [string, string, string] = [
                                  ...formDaUniv,
                                ];
                                next[idx] = e.target.value;
                                setFormDaUniv(next);
                              }}
                              placeholder={
                                idx === 0 ? '예: ○○대 △△학과' : '선택 입력'
                              }
                              className="w-full border border-gray-300 bg-white px-2 py-1.5 text-xs sm:text-sm focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-900"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <span className="block font-semibold">
                    지원 성향 1 <span className="text-red-600">*</span>
                  </span>
                  <div className="mt-1 space-y-1.5">
                    {(
                      ['올해 반드시 합격', '재도전을 고려한 지원'] as const
                    ).map(opt => (
                      <label
                        key={opt}
                        className={`flex cursor-pointer items-center rounded-md border px-2.5 py-2 text-xs font-semibold transition ${
                          formTendency1 === opt
                            ? 'border-[#122918] bg-[#122918] text-white dark:border-[#006552] dark:bg-[#006552]'
                            : 'border-[#c8d9ce] bg-white text-gray-700 hover:border-[#122918] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="tendency1"
                          value={opt}
                          checked={formTendency1 === opt}
                          onChange={() => setFormTendency1(opt)}
                          className="sr-only"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block font-semibold">
                    지원 성향 2 <span className="text-red-600">*</span>
                  </span>
                  <div className="mt-1 space-y-1.5">
                    {(['대학 위주 지원', '학과 위주 지원'] as const).map(
                      opt => (
                        <label
                          key={opt}
                          className={`flex cursor-pointer items-center rounded-md border px-2.5 py-2 text-xs font-semibold transition ${
                            formTendency2 === opt
                              ? 'border-[#122918] bg-[#122918] text-white dark:border-[#006552] dark:bg-[#006552]'
                              : 'border-[#c8d9ce] bg-white text-gray-700 hover:border-[#122918] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                          }`}
                        >
                          <input
                            type="radio"
                            name="tendency2"
                            value={opt}
                            checked={formTendency2 === opt}
                            onChange={() => setFormTendency2(opt)}
                            className="sr-only"
                          />
                          {opt}
                        </label>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <span className="block font-semibold">
                    교차지원 희망 여부 <span className="text-red-600">*</span>
                  </span>
                  <div className="mt-1 space-y-1.5">
                    {(['예', '아니오'] as const).map(opt => (
                      <label
                        key={opt}
                        className={`flex cursor-pointer items-center rounded-md border px-2.5 py-2 text-xs font-semibold transition ${
                          formCrossApply === opt
                            ? 'border-[#122918] bg-[#122918] text-white dark:border-[#006552] dark:bg-[#006552]'
                            : 'border-[#c8d9ce] bg-white text-gray-700 hover:border-[#122918] dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="crossApply"
                          value={opt}
                          checked={formCrossApply === opt}
                          onChange={() => setFormCrossApply(opt)}
                          className="sr-only"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-semibold">
                    사용하는 정시 상담 프로그램 (진학사, 메가, 오르비 등){' '}
                    <span className="text-red-600">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={formProgramName}
                    onChange={e => setFormProgramName(e.target.value)}
                    placeholder="예: 진학사, 오르비"
                    className="mt-1 w-full border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold">
                    정시상담 프로그램 ID, PW (선택)
                  </span>
                  <input
                    type="text"
                    value={formProgramAccount}
                    onChange={e => setFormProgramAccount(e.target.value)}
                    placeholder="ID / 임시 비밀번호 기재"
                    className="mt-1 w-full border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
                  />
                </label>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                ※ 자세한 설명을 위해 학생들의 프로그램 접속 후 분석이
                필요합니다. 해당 자료는 설문 후 폐기되며, PW의 경우 자주
                사용하시지 않으시는 비번으로 설정하셔서 송부해 주시길
                부탁드립니다.
              </p>

              <label className="block">
                <span className="font-semibold">
                  상담 관련 문의 및 요청 사항 (선택)
                </span>
                <textarea
                  rows={2}
                  value={formMemo}
                  onChange={e => setFormMemo(e.target.value)}
                  placeholder="상담 시 중점적으로 문의하고 싶은 내용이나 고민 사항을 자유롭게 기재해 주세요"
                  className="mt-1 w-full border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-900 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
                />
              </label>
            </fieldset>

            {/* 5. 개인정보 수집·이용·제공 동의 */}
            <fieldset className="space-y-3">
              <legend className="w-full border-b border-gray-300 pb-1.5 text-sm font-bold text-gray-900 dark:border-gray-600 dark:text-white">
                5. 개인정보 수집·이용·제공 동의{' '}
                <span className="text-red-600">*</span>
              </legend>
              <div className="max-h-44 space-y-2 overflow-y-auto border border-gray-300 bg-gray-50 p-3.5 text-xs leading-5 text-gray-700 dark:border-gray-600 dark:bg-gray-800/60 dark:text-gray-300">
                <p>
                  <strong>{cfg.brandName}</strong>은 「개인정보보호법」에 따라
                  아래와 같이 개인정보를 수집·이용·제공합니다.
                </p>
                <p>
                  <strong>1) 목적:</strong> 2027학년도 정시 입시 상담 및 성적
                  분석, 양평군 교육청 및 이천세무서 실사 대비, 학원 홈페이지 내
                  합격자 명단 및 사진 게시 (학생명, 출신고등학교, 합격대학 및
                  학과, 정시/수시 구분 등 · 의치/SKY 합격자의 경우 반명함 사진
                  사용 등)
                </p>
                <p>
                  <strong>2) 수집항목 (필수):</strong> 성명, 생년월일, 연락처,
                  이메일 주소, 출신고등학교, 수능 성적표, 합격대학 및 학과,
                  정시/수시 구분, 사진 등 개인식별정보
                </p>
                <p>
                  <strong>3) 보유·이용기간:</strong> 동의일로부터{' '}
                  <strong>3년간 보관</strong>
                </p>
                <p>
                  <strong>4) 동의를 거부할 권리 및 불이익:</strong> 필수 정보
                  수집·이용에 대한 동의를 거부할 수 있으나, 양평군 교육청 실사,
                  장학금 비용 처리 시 이천세무서 실사, 정시 상담 진행 및 본원
                  마케팅 활용을 위해 필수적이므로 미동의 시 정시 상담 및 장학금
                  지급이 제한됩니다.
                </p>
              </div>
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={formPrivacyAgreed}
                  onChange={e => setFormPrivacyAgreed(e.target.checked)}
                  required
                  className="mt-1 h-4 w-4 accent-[#122918]"
                />
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  [필수] 위 개인정보 수집·이용·제공 내용을 모두 확인하였으며
                  이에 동의합니다.
                </span>
              </label>
            </fieldset>

            {formSubmitError && (
              <div className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
                {formSubmitError}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">
              <button
                type="button"
                disabled={formSubmitting}
                onClick={() => setConsultModalOpen(false)}
                className="border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-gray-900 disabled:opacity-50 dark:border-gray-600 dark:text-gray-200"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={!formPrivacyAgreed || formSubmitting}
                className="rounded-md bg-[#122918] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1a3d2a] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#006552] dark:hover:bg-[#007a63]"
              >
                {formSubmitting
                  ? '업로드 및 저장 중...'
                  : '설문 제출 · 성적표 업로드 완료'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* ── 모달 2: 장학 등급 및 지급 안내 모달 ── */}
      <Modal
        open={scholarshipModalOpen}
        onClose={() => setScholarshipModalOpen(false)}
        title={`${cfg.brandName} 장학금 지급 안내`}
        subtitle={`${cfg.shortName} 전용 장학 등급 · 제출서류 · 추가 장학 안내`}
      >
        <div className="space-y-6 text-sm leading-6 text-gray-800 dark:text-gray-200">
          <Panel>
            <p>{cfg.scholarshipNotice}</p>
          </Panel>

          <div>
            <h4 className="mb-2.5 text-base font-bold text-gray-900 dark:text-white">
              1. 장학 대상 및 지급액 ({cfg.shortName})
            </h4>
            <Table
              label={`${cfg.brandName} 장학 기준`}
              head={['구분', '선발 기준', '장학 혜택', '비고']}
              widths={['130px', undefined, '125px', '130px']}
              rows={cfg.scholarshipRows.map(r => [
                <strong key="t" className="whitespace-pre-line">
                  {r.tier}
                </strong>,
                r.criteria,
                <strong key="b" className="whitespace-nowrap">
                  {r.benefit}
                </strong>,
                <span key="n" className="whitespace-nowrap">
                  {r.note}
                </span>,
              ])}
            />
            <div className="mt-3">
              <DashList items={cfg.scholarshipEligibility} />
            </div>
          </div>

          <div>
            <h4 className="mb-2.5 text-base font-bold text-gray-900 dark:text-white">
              2. 신청 및 지급 일정
            </h4>
            <Table
              label="장학 신청 및 지급 절차"
              head={['단계', '일정 및 안내']}
              widths={['135px', undefined]}
              rows={cfg.scholarshipSchedule.map(s => [
                <strong key="l">{s.label}</strong>,
                s.value,
              ])}
            />
          </div>

          {campus === 'gisuk' ? (
            <>
              <div>
                <h4 className="mb-2.5 text-base font-bold text-gray-900 dark:text-white">
                  3. 제출서류 (2월 20일까지 제출 완료 · 2월 말일 지급)
                </h4>
                <Table
                  label="SN독학기숙학원 장학금 제출서류"
                  head={['구분', '서류명', '세부 안내']}
                  widths={['60px', '155px', undefined]}
                  rows={[
                    [
                      <strong key="r1">필수</strong>,
                      <strong key="n1">주민등록증 사본</strong>,
                      '세금 신고용으로 뒷자리까지 모두 촬영 (신고 후 파기)',
                    ],
                    [
                      <strong key="r2">필수</strong>,
                      <strong key="n2">
                        2026·2027학년도 수능 성적표 사본
                      </strong>,
                      '전년도 및 금년도 수능 성적표 사본 모두 제출',
                    ],
                    [
                      <strong key="r3">필수</strong>,
                      <strong key="n3">합격증 사본</strong>,
                      '최종 진학 대학 합격증 사본',
                    ],
                    [
                      <strong key="r4">필수</strong>,
                      <strong key="n4">홈페이지 후기</strong>,
                      '공백 제외 2,000자 이상 (메일 송부 후 학원 업로드 · 무성의/허위 시 재요청 가능)',
                    ],
                    [
                      <span key="r5" className="text-gray-500">
                        선택
                      </span>,
                      <strong key="n5">커뮤니티 후기 URL</strong>,
                      '수만휘/오르비 등 작성 후 URL 첨부 (학원명 언급이 힘들면 ‘양평 독학기숙에서 학습’ 언급 · SN 관련 글+답변 활동 시 추가 장학 Max 10만원 · 삭제 글 불인정)',
                    ],
                    [
                      <strong key="r6">필수</strong>,
                      <strong key="n6">개인정보 동의서</strong>,
                      '정시상담 신청 시 온라인 동의 또는 서명본 스캔 제출',
                    ],
                    [
                      <strong key="r7">필수</strong>,
                      <strong key="n7">통장 사본</strong>,
                      '장학금 수령 계좌 통장 사본',
                    ],
                  ]}
                />
                <div className="mt-3">
                  <Panel>
                    <p>
                      <strong>제출 서류 보낼 곳:</strong>{' '}
                      <a
                        href="mailto:snacademy@naver.com"
                        className="font-mono font-semibold underline underline-offset-4"
                      >
                        snacademy@naver.com
                      </a>{' '}
                      (서류 이상 시 메일로 연락 예정)
                    </p>
                  </Panel>
                </div>
              </div>

              <div>
                <h4 className="mb-2.5 text-base font-bold text-gray-900 dark:text-white">
                  4. 유튜브 촬영 신청 (추가 장학금 Max 50만원)
                </h4>
                <DashList
                  items={[
                    '후기 작성 서류 제출 시 함께 신청 (진학 학교·아이디어에 따라 Max 50만원 추가 지급)',
                    '촬영 컨셉·재밌는 이야기·주제 등 자유 아이디어 첨부, 선별 후 별도 연락 (핸드폰 번호 기재 필수)',
                    '인터뷰·학습 스토리·생활 관리 경험 등 SN독학기숙학원의 교육 방향을 자연스럽게 전달할 수 있는 콘텐츠 우선',
                  ]}
                />
              </div>
            </>
          ) : (
            <Note>
              대치점 장학금 세부 기준 및 제출 서류는 확정된 규정을 주시면
              동일하게 반영합니다.
            </Note>
          )}

          <div className="flex justify-end border-t border-gray-200 pt-4 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setScholarshipModalOpen(false)}
              className="rounded-md bg-[#122918] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1a3d2a] dark:bg-[#006552] dark:hover:bg-[#007a63]"
            >
              닫기
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
