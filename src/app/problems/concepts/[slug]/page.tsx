import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ConceptBookViewer } from '@/components/concepts/ConceptBookViewer';
import { formatScienceBody } from '@/lib/science-reading';
import {
  MATH_SERIES_LIST,
  getAdjacentConceptUnits,
  getConceptPastExams,
  getConceptThumbnailPath,
  getConceptUnit,
  listConceptSlugs,
  stripHtmlAndMath,
} from '@/lib/concepts';

export const dynamic = 'force-static';
export const revalidate = false;

export function generateStaticParams() {
  return listConceptSlugs().map(slug => ({ slug }));
}

function getSeriesLabel(series: string): string {
  return MATH_SERIES_LIST.find(item => item.series === series)?.label ?? series;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const unit = getConceptUnit(slug);
  if (!unit) return {};

  const seriesLabel = getSeriesLabel(unit.series);
  const title = `${unit.unit_name} - ${seriesLabel} 개념서`;
  const description = stripHtmlAndMath(`${unit.tagline} ${unit.subtitle}`);

  return {
    title,
    description,
    keywords: [
      unit.unit_name,
      seriesLabel,
      '22개정 수학',
      '수학 개념서',
      '수능 수학',
      'SN독학기숙학원',
    ],
    alternates: { canonical: `/problems/concepts/${unit.slug}` },
    openGraph: {
      title,
      description,
      type: 'article',
      locale: 'ko_KR',
      images: [
        {
          url: getConceptThumbnailPath(unit.slug),
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

export default async function MathConceptUnitPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const unit = getConceptUnit(slug);
  if (!unit) notFound();

  const { prev, next } = getAdjacentConceptUnits(slug);
  const pastExams = getConceptPastExams(slug);

  return (
    <ConceptBookViewer
      unit={
        unit.subject === '통합과학'
          ? {
              ...unit,
              sections: unit.sections.map(section => ({
                ...section,
                concept_html: formatScienceBody(section.concept_html),
              })),
            }
          : unit
      }
      prevUnit={prev}
      nextUnit={next}
      pastExams={pastExams}
    />
  );
}
