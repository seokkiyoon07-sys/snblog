export interface ConceptRoadmapItem {
  step: string;
  desc: string;
}

export interface ConceptHanwansuTip {
  badge: string;
  title: string;
  body: string;
}

export interface ConceptWorkedExample {
  title: string;
  problem: string;
  idea: string;
  steps: string[];
  why: string;
}

export interface ConceptThinkBreak {
  question: string;
  hint?: string;
  answer: string;
  explanation: string;
}

export interface ConceptLinkedItems {
  range: string;
  label: string;
}

export interface ConceptSection {
  id: string;
  num: string;
  title: string;
  tldr: string;
  concept_html: string;
  figure_title?: string;
  svg?: string;
  diagram_html?: string;
  figure_caption?: string;
  worked_example?: ConceptWorkedExample;
  hanwansu_tip: ConceptHanwansuTip;
  think_break: ConceptThinkBreak;
  linked_items?: ConceptLinkedItems;
}

export interface ConceptTrap {
  num: string;
  title: string;
  wrong: string;
  missing_condition?: string;
  right: string;
}

export interface ConceptCheatsheetItem {
  label: string;
  math: string;
  condition?: string;
  counterexample?: string;
}

export interface ConceptCreativeSpark {
  badge: string;
  title: string;
  story: string;
  takeaway: string;
}

export interface ConceptMathHistory {
  era: string;
  mathematician: string;
  title: string;
  story: string;
  legacy: string;
}

export interface ConceptUnit {
  slug: string;
  subject: string;
  series: string;
  unit_no: number;
  unit_name: string;
  subtitle: string;
  tagline: string;
  reading_minutes: number;
  difficulty_range: string;
  standards?: string[];
  sources: string[];
  linked_basic_set_id?: string;
  linked_basic_set_title?: string;
  hook: {
    badge: string;
    title: string;
    body: string;
    figure_title?: string;
    svg?: string;
    figure_caption?: string;
    roadmap: ConceptRoadmapItem[];
  };
  sections: ConceptSection[];
  creative_spark?: ConceptCreativeSpark;
  math_history?: ConceptMathHistory;
  traps: ConceptTrap[];
  cheatsheet: ConceptCheatsheetItem[];
}

export interface ConceptUnitSummary {
  slug: string;
  subject: string;
  series: string;
  unit_no: number;
  unit_name: string;
  subtitle: string;
  tagline: string;
  reading_minutes: number;
  difficulty_range: string;
  section_count: number;
  section_ids: string[];
  search_text: string;
}

export interface AdjacentConceptUnit {
  slug: string;
  series: string;
  unit_no: number;
  unit_name: string;
}

export interface ConceptPastExamItem {
  id: string;
  exam: string;
  year: number;
  month: number;
  itemNo: number;
  points: number;
  answer: string;
  difficulty: string | null;
  correctRate: number | null;
  imageUrl?: string;
  auditNote: string;
  stemLatex?: string;
  boxTitle?: string;
  boxLatex?: string;
  choices?: string[];
  isShortAnswer?: boolean;
  hasFigure?: boolean;
  solutionLatex?: string;
}

export const CONCEPT_SUBJECT_LIST = [
  {
    subject: '수학',
    label: '수학',
    tagline:
      '공통수학1·2, 대수, 미적분Ⅰ, 확률과 통계부터 수능 필수 중학수학까지',
  },
  {
    subject: '통합사회',
    label: '통합사회',
    tagline:
      '2028 수능 필수 통합사회1·2 — 시간·공간·사회·윤리 4대 관점과 실전 자료 해석',
  },
  {
    subject: '통합과학',
    label: '통합과학',
    tagline:
      '2028 수능 필수 통합과학1·2 — 물리·화학·생명·지구과학을 관통하는 시스템 사고',
  },
] as const;

export const MATH_SERIES_LIST = [
  {
    series: '공통수학1',
    label: '공통수학1',
    shortLabel: '공수1',
    subject: '수학',
  },
  {
    series: '공통수학2',
    label: '공통수학2',
    shortLabel: '공수2',
    subject: '수학',
  },
  { series: '대수', label: '대수', shortLabel: '대수', subject: '수학' },
  { series: '미적분', label: '미적분Ⅰ', shortLabel: '미적분', subject: '수학' },
  { series: '확통', label: '확률과 통계', shortLabel: '확통', subject: '수학' },
  {
    series: '중학수학',
    label: '중학수학',
    shortLabel: '중학',
    subject: '수학',
  },
] as const;

export const CONCEPT_SERIES_LIST = [
  ...MATH_SERIES_LIST,
  {
    series: '통합사회1',
    label: '통합사회1',
    shortLabel: '통사1',
    subject: '통합사회',
  },
  {
    series: '통합사회2',
    label: '통합사회2',
    shortLabel: '통사2',
    subject: '통합사회',
  },
  {
    series: '통합과학1',
    label: '통합과학1',
    shortLabel: '통과1',
    subject: '통합과학',
  },
  {
    series: '통합과학2',
    label: '통합과학2',
    shortLabel: '통과2',
    subject: '통합과학',
  },
] as const;

export function getConceptSeriesLabel(series: string): string {
  return (
    CONCEPT_SERIES_LIST.find(item => item.series === series)?.label ?? series
  );
}

export function getConceptThumbnailPath(slug: string): string {
  return `/thumbnails/concepts/${slug}.svg`;
}
