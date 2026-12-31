// Site configuration
export const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.snacademy.co.kr';

// External URLs
export const EXTERNAL_URLS = {
  ACADEMY: 'https://www.snacademy.co.kr',
  ACADEMY_DAECHI: 'https://daechi.snacademy.kr',
  SNAR_GPT: 'https://snarGPT.ai',
  HISTORY_YOUTUBE: 'https://www.youtube.com/@SNHistory-lab',
  YOUTUBE_EMBED: (id: string) => `https://www.youtube.com/embed/${id}`,
  YOUTUBE_THUMBNAIL: (id: string) =>
    `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
  KAKAO_CHANNEL: 'http://pf.kakao.com/_exjtgj/chat',
} as const;

// CDN URLs
export const CDN_URLS = {
  KATEX_VERSION: '0.16.9',
  KATEX_CSS: `https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css`,
  KATEX_JS: `https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js`,
  KATEX_AUTO_RENDER: `https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js`,
} as const;

// Navigation menu items
// children 이 있으면 데스크톱에서는 펼침 메뉴, 모바일에서는 들여쓴 하위 항목으로 보인다.
// 묶음은 메뉴에서만 한다: 하위 페이지 주소(/problems, /nonsul)는 그대로 둔다 (검색 순위 유지)
export interface NavigationItem {
  name: string;
  href: string;
  children?: { name: string; href: string; description?: string }[];
}

export const NAVIGATION_MENU: readonly NavigationItem[] = [
  { name: '홈', href: '/' },
  { name: 'AI 스타트업', href: '/startup' },
  { name: '칼럼', href: '/columns' },
  { name: 'SN DataLAB', href: '/datalab' },
  {
    name: '문제',
    href: '/problems',
    children: [
      {
        name: '수능 문제 연구',
        href: '/problems',
        description: 'AI 출제 노트 · 모의고사·수능 해설 · 자료실',
      },
      {
        name: '개념서',
        href: '/problems/concepts',
        description: '수학 · 통합사회 · 통합과학 개념과 예제',
      },
      {
        name: '논술',
        href: '/nonsul',
        description: '대학별 논술 기출 · 해설 · SN 실전 모의',
      },
    ],
  },
  {
    name: 'SN Originals',
    href: '/originals',
    children: [
      {
        name: '고전문학',
        href: '/originals',
        description: '수능 필수 고전문학 AI 해설 시리즈',
      },
      {
        name: '독서 · 기출 읽을거리',
        href: '/originals/reading',
        description: '평가원 독서 기출 숏츠 · 카드뉴스 · 지문 해설',
      },
    ],
  },
  { name: 'SN History Lab', href: '/history' },
  { name: '공지사항', href: '/notice' },
];

// Academy info options for header
export const ACADEMY_INFO_OPTIONS = [
  {
    id: 'dokhak',
    name: '독학기숙',
    url: EXTERNAL_URLS.ACADEMY,
    color: '#29472b',
  },
  {
    id: 'daechi',
    name: '대치점',
    url: EXTERNAL_URLS.ACADEMY_DAECHI,
    color: '#1a365d',
  },
  {
    id: 'snargpt',
    name: 'SNarGPT',
    url: EXTERNAL_URLS.SNAR_GPT,
    color: '#7c3aed',
  },
] as const;

// Category configuration
export const CATEGORY_CONFIG = {
  'problem-download': {
    route: '/problems',
    emoji: '📄',
    label: '기출 해설',
  },
  columns: {
    route: '/columns',
    emoji: '📚',
    label: '칼럼',
  },
  'SN Originals': {
    route: '/originals',
    emoji: '🎥',
    label: 'SN Originals',
  },
  'SN History': {
    route: '/history',
    emoji: '🏛️',
    label: 'SN History Lab',
  },
  startup: {
    route: '/startup',
    emoji: '🤖',
    label: 'AI 스타트업',
  },
  notice: {
    route: '/notice',
    emoji: '📢',
    label: '공지사항',
  },
  problems: {
    route: '/problems',
    emoji: '📝',
    label: '수능 문제 연구',
  },
  'ai-problem': {
    route: '/problems',
    emoji: '🧪',
    label: 'AI 출제 노트',
  },
  'korean-exam-analysis': {
    route: '/originals/reading',
    emoji: '📖',
    label: '기출 읽을거리',
  },
  'integrated-social-problem': {
    route: '/problems',
    emoji: '🌏',
    label: '통합사회',
  },
  nonsul: {
    route: '/nonsul',
    emoji: '✍️',
    label: '논술',
  },
  datalab: {
    route: '/datalab',
    emoji: '📊',
    label: 'SN DataLAB',
  },
} as const;

// Startup subcategory configuration
export const STARTUP_SUBCATEGORY_CONFIG = {
  all: {
    label: '전체',
    description: '모든 AI 스타트업 글',
  },
  update: {
    label: '업데이트 노트',
    description: 'SNarGPT 버전별 변경사항 및 가이드',
  },
  'tech-blog': {
    label: '기술 블로그',
    description: 'AI 교육 인사이트 및 기술 칼럼',
  },
} as const;

export type StartupSubcategory = keyof typeof STARTUP_SUBCATEGORY_CONFIG;

// Problem subject configuration
export const PROBLEM_SUBJECT_CONFIG = {
  korean: {
    label: '국어',
    emoji: '📖',
    categories: ['korean-problem'] as string[],
    subcategories: {
      all: '전체',
      reading: '독서',
      literature: '문학',
      'language-media': '언어와매체',
      'speech-writing': '화법과작문',
      'column-korean': '칼럼',
    },
  },
  math: {
    label: '수학',
    emoji: '📐',
    categories: ['problem-download'] as string[],
    subcategories: {
      all: '전체',
      math1: '수학Ⅰ',
      math2: '수학Ⅱ',
      'probability-stats': '확률과통계',
      calculus: '미분과적분',
      geometry: '기하',
      'column-math': '칼럼',
    },
  },
  english: {
    label: '영어',
    emoji: '🔤',
    categories: ['english-problem'] as string[],
    subcategories: {
      all: '전체',
    },
  },
  'integrated-social': {
    label: '통합사회',
    emoji: '🌏',
    categories: ['integrated-social-problem'] as string[],
    subcategories: {
      all: '전체',
    },
  },
  'integrated-science': {
    label: '통합과학',
    emoji: '🔬',
    categories: ['integrated-science-problem'] as string[],
    subcategories: {
      all: '전체',
    },
  },
  social: {
    label: '사회탐구',
    emoji: '🌏',
    categories: ['social-problem'] as string[],
    subcategories: {
      all: '전체',
      'life-ethics': '생활과윤리',
      'ethics-thought': '윤리와사상',
      'korea-geo': '한국지리',
      'world-geo': '세계지리',
      'east-asia-history': '동아시아사',
      'world-history': '세계사',
      economics: '경제',
      'politics-law': '정치와법',
      'society-culture': '사회·문화',
    },
  },
  science: {
    label: '과학탐구',
    emoji: '🔬',
    categories: ['science-problem'] as string[],
    subcategories: {
      all: '전체',
      physics1: '물리학Ⅰ',
      physics2: '물리학Ⅱ',
      chemistry1: '화학Ⅰ',
      chemistry2: '화학Ⅱ',
      'life-science1': '생명과학Ⅰ',
      'life-science2': '생명과학Ⅱ',
      'earth-science1': '지구과학Ⅰ',
      'earth-science2': '지구과학Ⅱ',
    },
  },
} as const;

export type ProblemSubject = keyof typeof PROBLEM_SUBJECT_CONFIG;

// 수능 문제 연구(/problems) 콘텐츠 유형
export const PROBLEM_CONTENT_TYPE_CONFIG = {
  log: { label: '출제 로그', emoji: '🧪' },
  solution: { label: '모의고사·수능 해설', emoji: '✅' },
  column: { label: '칼럼', emoji: '✍️' },
  reading: { label: '읽기 자료', emoji: '📖' },
  issue: { label: '이슈·리포트', emoji: '🔎' },
  devlog: { label: '개발기', emoji: '🛠️' },
  resource: { label: '자료실', emoji: '📂' },
} as const;

export type ProblemContentType = keyof typeof PROBLEM_CONTENT_TYPE_CONFIG;

// 기출 해설의 시험 종류. 슬러그 접두어로도 쓴다 (예: 2019-suneung-...)
export const EXAM_TYPE_CONFIG = {
  suneung: { label: '수능' },
  june: { label: '6월 모의평가' },
  september: { label: '9월 모의평가' },
  'education-office': { label: '교육청 학력평가' },
} as const;

export type ExamType = keyof typeof EXAM_TYPE_CONFIG;

// 출제 로그에서 사람이 바로잡은 AI 초안의 오류 유형
export const PROBLEM_ERROR_TYPE_CONFIG = {
  fact: '사실 오류',
  math: '수식·계산 오류',
  choice: '선지 구성',
  difficulty: '난이도 보정',
  wording: '표현·발문',
} as const;

export type ProblemErrorType = keyof typeof PROBLEM_ERROR_TYPE_CONFIG;

// Helper functions
export function getCategoryRoute(category: string): string {
  return (
    CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG]?.route || '/'
  );
}

export function getCategoryEmoji(category: string): string {
  return (
    CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG]?.emoji || '📚'
  );
}

export function getCategoryLabel(category: string): string {
  return (
    CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG]?.label || category
  );
}

// Organization info for schema markup
export const ORGANIZATION_INFO = {
  name: 'SN독학기숙학원',
  url: BASE_URL,
  logo: `${BASE_URL}/images/sn-logo.png`,
} as const;

// Contact info
export const CONTACT_INFO = {
  phone: '031-771-0300',
  email: 'snacademy@naver.com',
  address: '경기도 양평군 용문면 용문로 147 SN독학기숙학원',
} as const;
