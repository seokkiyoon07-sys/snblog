import fs from 'node:fs';
import path from 'node:path';
import illustrationCopy from '../../data/concept-illustration-copy.json';
import type {
  AdjacentConceptUnit,
  ConceptCreativeSpark,
  ConceptMathHistory,
  ConceptPastExamItem,
  ConceptUnit,
  ConceptUnitSummary,
} from '@/lib/concepts-types';

export * from '@/lib/concepts-types';

const illustratedSections: Record<
  string,
  {
    creative_spark?: Partial<ConceptCreativeSpark>;
    math_history?: Partial<ConceptMathHistory>;
  }
> = illustrationCopy;

const CONCEPTS_DIR = path.join(process.cwd(), 'data', 'concepts');
const PAST_EXAMS_PATH = path.join(
  process.cwd(),
  'data',
  'concept-past-exams.json'
);

const SERIES_ORDER: Record<string, number> = {
  공통수학1: 1,
  공통수학2: 2,
  대수: 3,
  미적분: 4,
  확통: 5,
  중학수학: 6,
  통합사회1: 11,
  통합사회2: 12,
  통합과학1: 21,
  통합과학2: 22,
};

let cachedUnits: ConceptUnit[] | null = null;

export function listConceptUnits(): ConceptUnit[] {
  if (cachedUnits && process.env.NODE_ENV === 'production') {
    return cachedUnits;
  }
  if (!fs.existsSync(CONCEPTS_DIR)) return [];

  const files = fs
    .readdirSync(CONCEPTS_DIR)
    .filter(file => file.endsWith('.json'));
  const units: ConceptUnit[] = [];

  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(CONCEPTS_DIR, file), 'utf-8');
      const unit = JSON.parse(raw) as ConceptUnit;
      // Illustration-specific text lives outside the directory replaced by sync:concepts.
      const copy = illustratedSections[unit.slug];
      if (unit.creative_spark && copy?.creative_spark)
        Object.assign(unit.creative_spark, copy.creative_spark);
      if (unit.math_history && copy?.math_history)
        Object.assign(unit.math_history, copy.math_history);
      units.push(unit);
    } catch {
      // skip invalid json
    }
  }

  units.sort((a, b) => {
    const sa = SERIES_ORDER[a.series] ?? 99;
    const sb = SERIES_ORDER[b.series] ?? 99;
    if (sa !== sb) return sa - sb;
    return a.unit_no - b.unit_no;
  });

  if (process.env.NODE_ENV === 'production') {
    cachedUnits = units;
  }
  return units;
}

export function listConceptUnitSummaries(): ConceptUnitSummary[] {
  return listConceptUnits().map(u => {
    const sectionTitles = u.sections.map(s => s.title).join(' ');
    const cheatLabels = u.cheatsheet.map(c => c.label).join(' ');
    const searchText = stripHtmlAndMath(
      `${u.series} ${u.unit_name} ${u.subtitle} ${u.tagline} ${sectionTitles} ${cheatLabels}`
    ).toLowerCase();

    return {
      slug: u.slug,
      subject: u.subject,
      series: u.series,
      unit_no: u.unit_no,
      unit_name: u.unit_name,
      subtitle: u.subtitle,
      tagline: u.tagline,
      reading_minutes: u.reading_minutes,
      difficulty_range: u.difficulty_range,
      section_count: u.sections.length,
      section_ids: u.sections.map(s => s.id),
      search_text: searchText,
    };
  });
}

export function getConceptUnit(slug: string): ConceptUnit | null {
  const units = listConceptUnits();
  return units.find(u => u.slug === slug) ?? null;
}

export function listConceptSlugs(): string[] {
  return listConceptUnits().map(u => u.slug);
}

export function getAdjacentConceptUnits(slug: string): {
  prev: AdjacentConceptUnit | null;
  next: AdjacentConceptUnit | null;
} {
  const allUnits = listConceptUnits();
  const current = allUnits.find(u => u.slug === slug);
  if (!current) return { prev: null, next: null };

  // Keep prev/next navigation within the same subject (수학 / 통합사회 / 통합과학)
  const units = allUnits.filter(u => u.subject === current.subject);
  const idx = units.findIndex(u => u.slug === slug);
  if (idx === -1) return { prev: null, next: null };

  const toRef = (u: ConceptUnit | undefined): AdjacentConceptUnit | null =>
    u
      ? {
          slug: u.slug,
          series: u.series,
          unit_no: u.unit_no,
          unit_name: u.unit_name,
        }
      : null;

  return {
    prev: toRef(units[idx - 1]),
    next: toRef(units[idx + 1]),
  };
}

export function getConceptPastExams(slug: string): ConceptPastExamItem[] {
  if (!fs.existsSync(PAST_EXAMS_PATH)) return [];
  try {
    const raw = fs.readFileSync(PAST_EXAMS_PATH, 'utf-8');
    const all = JSON.parse(raw) as Record<string, ConceptPastExamItem[]>;
    return all[slug] ?? [];
  } catch {
    return [];
  }
}

export function stripHtmlAndMath(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, '$1$2')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
