import type { Metadata } from 'next';
import { ConceptsShelfClient } from '@/components/concepts/ConceptsShelfClient';
import { listConceptUnitSummaries } from '@/lib/concepts';

const TITLE =
  '눈으로 이해하는 22개정 개념서 (수학 · 통합사회 · 통합과학): 그림·예제·함정·1분 정리';
const DESCRIPTION =
  '22개정 수학(공통수학1·2, 대수, 미적분Ⅰ, 확률과 통계, 중학수학 54단원), 통합사회1·2(10단원), 통합과학1·2(12단원) 총 76개 단원을 도표·예제·자주 하는 실수·핵심 요약·기출문제로 공부하는 SN 개념서.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    '22개정 개념서, 수학 개념서, 통합사회 개념서, 통합과학 개념서, 2028 수능, 공통수학1, 대수, 미적분, 확률과 통계, SN독학기숙학원',
  alternates: { canonical: '/problems/concepts' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    locale: 'ko_KR',
  },
};

export const dynamic = 'force-static';
export const revalidate = false;

export default function MathConceptsIndexPage() {
  const units = listConceptUnitSummaries();
  return <ConceptsShelfClient units={units} />;
}
