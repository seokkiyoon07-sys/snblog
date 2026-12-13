'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  ConceptFigureCard,
  ConceptFigureModal,
  type ConceptFigureData,
} from '@/components/concepts/ConceptFigureModal';
import {
  Interactive3DGeometry,
  type Concept3DModelType,
} from '@/components/concepts/Interactive3DGeometry';
import { IdentityInteractiveLab } from '@/components/concepts/IdentityInteractiveLab';
import { ComplexRotationGame } from '@/components/concepts/ComplexRotationGame';
import { ParabolaLab } from '@/components/concepts/ParabolaLab';
import { ReadingLab } from '@/components/concepts/illustrations/ReadingLab';
import { WorldScales } from '@/components/concepts/illustrations/WorldScales';
import { PowerLab } from '@/components/concepts/illustrations/PowerLab';
import { PageRankLab } from '@/components/concepts/illustrations/PageRankLab';
import { AttentionLab } from '@/components/concepts/illustrations/AttentionLab';
import { CircleAngleLab } from '@/components/concepts/CircleAngleLab';
import { FreeKickInequalityLab } from '@/components/concepts/FreeKickInequalityLab';
import { ConceptPastExams } from '@/components/concepts/ConceptPastExams';
import { ConceptMathHtml } from '@/components/concepts/ConceptMathHtml';
import {
  getConceptSeriesLabel,
  type AdjacentConceptUnit,
  type ConceptPastExamItem,
  type ConceptUnit,
} from '@/lib/concepts-types';
import {
  getCheckedSections,
  markConceptVisited,
  saveCheckedSections,
} from '@/lib/concept-progress';

const getSeriesLabel = getConceptSeriesLabel;

function SparkStory({ slug, html }: { slug: string; html: string }) {
  const style =
    'mt-4 space-y-3 text-[15px] leading-[1.9] text-stone-700 dark:text-stone-300 [&_b]:font-bold [&_b]:text-stone-950 dark:[&_b]:text-white';
  const render = (part: string) => (
    <div className={style}>
      <ConceptMathHtml html={part} />
    </div>
  );
  if (slug !== 'c1-10-matrix') return render(html);
  // Keep the activity next to its paragraph when the textbook is re-synced.
  const section = html.search(/PageRank|페이지랭크/i);
  const end = section < 0 ? -1 : html.indexOf('</p>', section);
  const split = end < 0 ? html.length : end + 4;
  return (
    <>
      {render(html.slice(0, split))}
      <PageRankLab />
      {html.slice(split).trim() && render(html.slice(split))}
      <AttentionLab />
    </>
  );
}

const HOOK_3D_MODELS: Record<
  string,
  { model: Concept3DModelType; title: string; replaceStatic?: boolean }
> = {
  'c1-01-poly': {
    model: 'poly-cuboid',
    title: '직육면체 상자 3D (드래그·클릭으로 360° 회전)',
    replaceStatic: true,
  },
  'c1-06-higher-eq': {
    model: 'open-box',
    title: '뚜껑 없는 상자 3D (x 변화에 따른 부피)',
  },
};

const SECTION_3D_MODELS: Record<
  string,
  { model: Concept3DModelType; title: string }
> = {
  'calc-06-diff-app3:sec-4': {
    model: 'expanding-sphere',
    title: '팽창하는 구 3D (반지름 r과 부피·겉넓이)',
  },
};

export function ConceptBookViewer({
  unit,
  prevUnit,
  nextUnit,
  pastExams = [],
}: {
  unit: ConceptUnit;
  prevUnit: AdjacentConceptUnit | null;
  nextUnit: AdjacentConceptUnit | null;
  pastExams?: ConceptPastExamItem[];
}) {
  const [openBreaks, setOpenBreaks] = useState<Record<string, boolean>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [checkedSections, setCheckedSections] = useState<
    Record<string, boolean>
  >({});
  const [activeFigure, setActiveFigure] = useState<ConceptFigureData | null>(
    null
  );
  const closeFigure = useCallback(() => setActiveFigure(null), []);

  useEffect(() => {
    setCheckedSections(getCheckedSections(unit.slug));
    markConceptVisited(unit.slug);
  }, [unit.slug]);

  const toggleBreak = (id: string) =>
    setOpenBreaks(prev => ({ ...prev, [id]: !prev[id] }));

  const toggleHint = (id: string) =>
    setOpenHints(prev => ({ ...prev, [id]: !prev[id] }));

  const toggleChecked = (id: string) => {
    setCheckedSections(prev => {
      const next = { ...prev, [id]: !prev[id] };
      saveCheckedSections(unit.slug, next);
      return next;
    });
  };

  const completedCount = unit.sections.filter(
    s => checkedSections[s.id]
  ).length;
  const totalSections = unit.sections.length;
  const science = unit.subject === '통합과학';
  const historyLabel = science
    ? '과학사'
    : unit.subject === '통합사회'
      ? '사상사 · 사회사'
      : '수학사';

  return (
    <article
      data-science={science || undefined}
      className="sn-unit mx-auto max-w-[780px] pb-20 text-[#1c1b18] dark:text-stone-100"
    >
      {/* Top Breadcrumb */}
      <div className="mb-8 flex items-center justify-between border-b border-stone-200 pb-3 text-xs dark:border-stone-800">
        <Link
          href="/problems/concepts"
          className="inline-flex items-center gap-1.5 text-stone-600 transition hover:text-stone-950 dark:text-stone-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {unit.subject} 개념서 목록
        </Link>
        <span className="font-mono text-[11px] text-stone-500 dark:text-stone-400">
          읽기 약 {unit.reading_minutes}분 · 체크 {completedCount}/
          {totalSections}
        </span>
      </div>

      {/* Textbook Chapter Header (Tufte / LaTeX style) */}
      <header className="border-b-2 border-stone-900 pb-8 dark:border-stone-300">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
          <span className="font-semibold text-[#122918] dark:text-emerald-300">
            {getSeriesLabel(unit.series)}
          </span>
          <span>·</span>
          <span className="font-mono">
            {String(unit.unit_no).padStart(2, '0')}단원
          </span>
          <span>·</span>
          <span>{unit.difficulty_range}</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-stone-950 dark:text-white sm:text-[2.35rem] sm:leading-[1.2]">
          {String(unit.unit_no).padStart(2, '0')}. {unit.unit_name}
        </h1>

        <p className="mt-3 text-[15.5px] leading-relaxed text-stone-600 dark:text-stone-300">
          <ConceptMathHtml html={unit.subtitle} as="span" />
        </p>

        <blockquote className="mt-5 border-l-2 border-stone-900 pl-4 text-[14.5px] leading-relaxed text-stone-800 dark:border-stone-300 dark:text-stone-200">
          <ConceptMathHtml html={unit.tagline} as="span" />
        </blockquote>

        {(unit.standards?.length || unit.sources.length > 0) && (
          <div className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-stone-500 dark:text-stone-400">
            {unit.standards?.map(st => (
              <span key={st} className="font-mono">
                {st}
              </span>
            ))}
            {unit.sources.map(src => (
              <span key={src}>{src}</span>
            ))}
          </div>
        )}
      </header>

      <div className="sn-unit-jumps lg:hidden">
        {unit.creative_spark && <a href="#creative-spark">더 알아보기</a>}
        {unit.math_history && <a href="#math-history">{historyLabel}</a>}
        <a href="#cheatsheet">핵심 정리</a>
      </div>
      {/* On phones the full index is available in the header. */}
      <nav
        data-unit-index=""
        aria-label="단원 목차"
        className="hidden lg:block border-b border-stone-200 py-4 dark:border-stone-800"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-stone-600 dark:text-stone-400">
          <a
            href="#hook"
            className="underline-offset-4 transition hover:text-stone-950 hover:underline dark:hover:text-white"
          >
            들어가며
          </a>
          {unit.sections.map(sec => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              data-complete={checkedSections[sec.id] || undefined}
              className="inline-flex items-center gap-1 underline-offset-4 transition hover:text-stone-950 hover:underline dark:hover:text-white"
            >
              <span className="font-mono text-[11px] text-stone-400">
                {sec.num}{' '}
              </span>
              <span>
                <ConceptMathHtml
                  html={sec.title.split('—')[0].trim()}
                  as="span"
                />
              </span>
              {checkedSections[sec.id] && (
                <Check className="h-3 w-3 text-[#122918] dark:text-emerald-400" />
              )}
            </a>
          ))}
          {unit.creative_spark && (
            <a
              href="#creative-spark"
              className="underline-offset-4 transition hover:text-stone-950 hover:underline dark:hover:text-white"
            >
              더 알아보기
            </a>
          )}
          {unit.math_history && (
            <a
              href="#math-history"
              className="underline-offset-4 transition hover:text-stone-950 hover:underline dark:hover:text-white"
            >
              {historyLabel}
            </a>
          )}
          <a
            href="#traps"
            className="underline-offset-4 transition hover:text-stone-950 hover:underline dark:hover:text-white"
          >
            자주 하는 실수
          </a>
          <a
            href="#cheatsheet"
            className="underline-offset-4 transition hover:text-stone-950 hover:underline dark:hover:text-white"
          >
            핵심 정리
          </a>
          {pastExams.length > 0 && (
            <a
              href="#past-exams"
              className="underline-offset-4 transition hover:text-stone-950 hover:underline dark:hover:text-white"
            >
              대표 기출 ({pastExams.length})
            </a>
          )}
        </div>
      </nav>

      {/* Main Continuous Editorial Document */}
      <div className="divide-y divide-stone-200 dark:divide-stone-800">
        {/* Hook / Intro */}
        <section id="hook" className="scroll-mt-24 py-10">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            들어가며
          </p>
          <h2 className="mt-1.5 font-serif text-xl font-bold leading-snug text-stone-950 dark:text-white sm:text-2xl">
            <ConceptMathHtml html={unit.hook.title} as="span" />
          </h2>

          <div className="mt-5 text-[15.5px] leading-[1.9] text-stone-800 dark:text-stone-200 [&_b]:font-bold [&_b]:text-stone-950 dark:[&_b]:text-white">
            <ConceptMathHtml html={unit.hook.body} />
          </div>

          {(() => {
            const hook3d = HOOK_3D_MODELS[unit.slug];
            return (
              <>
                {hook3d && (
                  <Interactive3DGeometry
                    model={hook3d.model}
                    title={hook3d.title}
                    onExpandModal={
                      unit.hook.svg
                        ? () =>
                            setActiveFigure({
                              title: unit.hook.figure_title,
                              svg: unit.hook.svg,
                              caption: unit.hook.figure_caption,
                            })
                        : undefined
                    }
                  />
                )}
                {unit.hook.svg && !hook3d?.replaceStatic && (
                  <ConceptFigureCard
                    className="my-7"
                    figure={{
                      title: unit.hook.figure_title,
                      svg: unit.hook.svg,
                      caption: unit.hook.figure_caption,
                    }}
                    onOpen={setActiveFigure}
                  />
                )}
              </>
            );
          })()}

          {unit.hook.roadmap.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-stone-200 pt-6 dark:border-stone-800 sm:grid-cols-3">
              {unit.hook.roadmap.map((r, idx) => (
                <div key={r.step} className="space-y-1">
                  <div
                    className={`text-xs font-bold ${
                      idx === 0
                        ? 'text-stone-950 dark:text-white'
                        : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    <ConceptMathHtml html={r.step} as="span" />
                  </div>
                  <div className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                    <ConceptMathHtml html={r.desc} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Core Concept Sections */}
        {unit.sections.map(sec => {
          const isOpen = !!openBreaks[sec.id];
          const isHintOpen = !!openHints[sec.id];
          const isDone = !!checkedSections[sec.id];

          return (
            <section key={sec.id} id={sec.id} className="scroll-mt-24 py-11">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-mono text-xs text-stone-500 dark:text-stone-400">
                    § {sec.num}
                  </div>
                  <h2 className="mt-1 font-serif text-xl font-bold leading-snug text-stone-950 dark:text-white sm:text-[1.45rem]">
                    <ConceptMathHtml html={sec.title} as="span" />
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => toggleChecked(sec.id)}
                  aria-pressed={isDone}
                  data-unit-control=""
                  className={`mt-1 shrink-0 rounded border px-2.5 py-1 text-xs font-medium transition ${
                    isDone
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                      : 'border-stone-300 bg-transparent text-stone-600 hover:border-stone-900 hover:text-stone-950 dark:border-stone-700 dark:text-stone-400 dark:hover:border-stone-400 dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3 w-3" />
                    {isDone ? '완료' : '체크'}
                  </span>
                </button>
              </div>

              {/* Section Summary Line */}
              <div className="mt-4 border-l-2 border-stone-400 pl-3.5 text-[14px] leading-relaxed text-stone-700 dark:border-stone-600 dark:text-stone-300">
                <ConceptMathHtml html={sec.tldr} />
              </div>

              {unit.slug === 'sci1-01-basics' && sec.id === 'sec-1' && (
                <WorldScales />
              )}
              {unit.slug === 'sci2-04-energy' && sec.id === 'sec-4' && (
                <PowerLab />
              )}

              {/* Concept Body (LaTeX theorem & table styling) */}
              <div className="mt-6 space-y-4 text-[15.5px] leading-[1.9] text-stone-800 dark:text-stone-200 [&_b]:font-bold [&_b]:text-stone-950 dark:[&_b]:text-white [&_ol]:list-decimal [&_ol]:space-y-2.5 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_.formula-box]:my-6 [&_.formula-box]:overflow-x-auto [&_.formula-box]:border-y [&_.formula-box]:border-stone-300 [&_.formula-box]:bg-[#faf9f5] [&_.formula-box]:px-5 [&_.formula-box]:py-4 [&_.formula-box]:text-stone-950 dark:[&_.formula-box]:border-stone-700 dark:[&_.formula-box]:bg-stone-900/60 dark:[&_.formula-box]:text-stone-100 [&_.cond-tag]:mb-1.5 [&_.cond-tag]:inline-block [&_.cond-tag]:border [&_.cond-tag]:border-stone-300 [&_.cond-tag]:px-1.5 [&_.cond-tag]:py-0.5 [&_.cond-tag]:font-mono [&_.cond-tag]:text-[11px] [&_.cond-tag]:font-semibold [&_.cond-tag]:text-stone-700 dark:[&_.cond-tag]:border-stone-700 dark:[&_.cond-tag]:text-stone-300 [&_.cmp-table]:my-6 [&_.cmp-table]:w-full [&_.cmp-table]:border-collapse [&_.cmp-table]:border-y-2 [&_.cmp-table]:border-stone-900 [&_.cmp-table]:text-sm dark:[&_.cmp-table]:border-stone-400 [&_.cmp-table_th]:border-b [&_.cmp-table_th]:border-stone-400 [&_.cmp-table_th]:px-3 [&_.cmp-table_th]:py-2.5 [&_.cmp-table_th]:text-left [&_.cmp-table_th]:font-bold [&_.cmp-table_th]:text-stone-950 dark:[&_.cmp-table_th]:border-stone-600 dark:[&_.cmp-table_th]:text-stone-100 [&_.cmp-table_td]:border-t [&_.cmp-table_td]:border-stone-200 [&_.cmp-table_td]:px-3 [&_.cmp-table_td]:py-2.5 dark:[&_.cmp-table_td]:border-stone-800">
                <ConceptMathHtml
                  html={sec.concept_html}
                  className="concept-body"
                />
              </div>

              {/* Visual Figure (or Custom Interactive Lab) */}
              {unit.slug === 'c1-02-remainder' && sec.id === 'sec-1' ? (
                <IdentityInteractiveLab />
              ) : unit.slug === 'mid-05-circle' && sec.id === 'sec-1' ? (
                <CircleAngleLab />
              ) : (
                (sec.svg || sec.diagram_html) && (
                  <ConceptFigureCard
                    className="my-7"
                    figure={{
                      title: sec.figure_title,
                      svg: sec.svg,
                      diagramHtml: sec.diagram_html,
                      caption: sec.figure_caption,
                    }}
                    onOpen={setActiveFigure}
                  />
                )
              )}

              {/* Optional Interactive 3D Model */}
              {SECTION_3D_MODELS[`${unit.slug}:${sec.id}`] && (
                <Interactive3DGeometry
                  model={SECTION_3D_MODELS[`${unit.slug}:${sec.id}`].model}
                  title={SECTION_3D_MODELS[`${unit.slug}:${sec.id}`].title}
                />
              )}

              {/* Worked Example (LaTeX Example block) */}
              {sec.worked_example && (
                <div className="mt-7 border-l-2 border-stone-900 bg-[#faf9f5] px-5 py-4 dark:border-stone-400 dark:bg-stone-900/50">
                  <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    예제 ·{' '}
                    <ConceptMathHtml
                      html={sec.worked_example.title}
                      as="span"
                    />
                  </div>
                  <div className="mt-2.5 border-b border-stone-200 pb-3 text-[14.5px] font-medium leading-relaxed text-stone-950 dark:border-stone-800 dark:text-white">
                    <ConceptMathHtml html={sec.worked_example.problem} />
                  </div>
                  <div className="mt-3 space-y-2.5 text-[14px] leading-[1.85] text-stone-700 dark:text-stone-300">
                    <div>
                      <span className="mr-1.5 font-bold text-stone-950 dark:text-white">
                        접근.
                      </span>
                      <ConceptMathHtml
                        html={sec.worked_example.idea}
                        as="span"
                      />
                    </div>
                    <ol className="list-decimal space-y-1.5 pl-5">
                      {sec.worked_example.steps.map((st, idx) => (
                        <li key={idx}>
                          <ConceptMathHtml html={st} as="span" />
                        </li>
                      ))}
                    </ol>
                    <p className="pt-1 text-[13.5px] text-stone-600 dark:text-stone-400">
                      <span className="mr-1.5 font-semibold text-stone-900 dark:text-stone-200">
                        참고.
                      </span>
                      <ConceptMathHtml
                        html={sec.worked_example.why}
                        as="span"
                      />
                    </p>
                  </div>
                </div>
              )}

              {/* Practical Note (Sidenote / Remark style) */}
              <div className="mt-6 border-t border-stone-200 pt-4 dark:border-stone-800">
                <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  실전 정리 —{' '}
                  <ConceptMathHtml html={sec.hanwansu_tip.title} as="span" />
                </div>
                <div className="mt-1.5 text-[14px] leading-[1.85] text-stone-600 dark:text-stone-300 [&_b]:font-semibold [&_b]:text-stone-900 dark:[&_b]:text-white">
                  <ConceptMathHtml html={sec.hanwansu_tip.body} />
                </div>
              </div>

              {/* Think Break (Quiet Exercise Disclosure) */}
              <div className="mt-6 border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900/40">
                <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleBreak(sec.id)}
                    data-unit-control=""
                    className="flex-1 text-left text-[14px] leading-relaxed text-stone-900 dark:text-stone-100"
                  >
                    <span className="mr-2 font-mono text-xs font-bold text-stone-500 dark:text-stone-400">
                      [확인 문제]
                    </span>
                    <ConceptMathHtml
                      html={sec.think_break.question}
                      as="span"
                      className="font-medium"
                    />
                  </button>
                  <div className="flex shrink-0 items-center gap-3 text-xs">
                    {sec.think_break.hint && !isOpen && (
                      <button
                        type="button"
                        onClick={() => toggleHint(sec.id)}
                        data-unit-control=""
                        className="text-stone-500 underline underline-offset-4 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white"
                      >
                        {isHintOpen ? '힌트 닫기' : '힌트'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleBreak(sec.id)}
                      data-unit-control=""
                      className="font-semibold text-stone-900 underline underline-offset-4 hover:text-stone-600 dark:text-stone-100 dark:hover:text-stone-300"
                    >
                      {isOpen ? '해설 접기' : '풀이 보기'}
                    </button>
                  </div>
                </div>
                {isHintOpen && !isOpen && sec.think_break.hint && (
                  <div className="border-t border-stone-200 bg-[#faf9f5] px-4 py-2.5 text-xs leading-relaxed text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
                    힌트:{' '}
                    <ConceptMathHtml html={sec.think_break.hint} as="span" />
                  </div>
                )}
                {isOpen && (
                  <div className="border-t border-stone-200 bg-[#faf9f5] px-4 py-3.5 text-[14px] leading-relaxed dark:border-stone-800 dark:bg-stone-900">
                    <div className="font-bold text-stone-950 dark:text-white">
                      <ConceptMathHtml
                        html={sec.think_break.answer}
                        as="span"
                      />
                    </div>
                    <div className="mt-1.5 text-stone-700 dark:text-stone-300 [&_b]:font-semibold [&_b]:text-stone-950 dark:[&_b]:text-white">
                      <ConceptMathHtml html={sec.think_break.explanation} />
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        {/* Further Reading / Creative Insight */}
        {unit.creative_spark && (
          <section id="creative-spark" className="scroll-mt-24 py-10">
            <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
              더 알아보기
            </p>
            <h2 className="mt-1.5 font-serif text-xl font-bold text-stone-950 dark:text-white">
              <ConceptMathHtml html={unit.creative_spark.title} as="span" />
            </h2>
            {unit.slug === 'c1-03-complex' && <ComplexRotationGame />}
            {unit.slug === 'c1-05-quad-func' && (
              <ParabolaLab experiment="dish" />
            )}
            <ReadingLab slug={unit.slug} section="spark" />
            <SparkStory slug={unit.slug} html={unit.creative_spark.story} />
            {unit.slug === 'c1-08-quad-ineq' && <FreeKickInequalityLab />}
            <p className="mt-4 border-l-2 border-stone-400 pl-3.5 text-sm font-medium text-stone-800 dark:border-stone-600 dark:text-stone-200">
              <ConceptMathHtml html={unit.creative_spark.takeaway} as="span" />
            </p>
          </section>
        )}

        {/* Math History */}
        {unit.math_history && (
          <section id="math-history" className="scroll-mt-24 py-10">
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {historyLabel} · {unit.math_history.era} ·{' '}
              {unit.math_history.mathematician}
            </p>
            <h2 className="mt-1.5 font-serif text-xl font-bold text-stone-950 dark:text-white">
              <ConceptMathHtml html={unit.math_history.title} as="span" />
            </h2>
            {unit.slug === 'c1-05-quad-func' && (
              <ParabolaLab experiment="fall" />
            )}
            <ReadingLab slug={unit.slug} section="history" />
            <div className="mt-4 space-y-3 text-[15px] leading-[1.9] text-stone-700 dark:text-stone-300 [&_b]:font-bold [&_b]:text-stone-950 dark:[&_b]:text-white">
              <ConceptMathHtml html={unit.math_history.story} />
            </div>
            <p className="mt-4 border-l-2 border-stone-400 pl-3.5 text-sm text-stone-700 dark:border-stone-600 dark:text-stone-300">
              <ConceptMathHtml html={unit.math_history.legacy} as="span" />
            </p>
          </section>
        )}

        {/* Common Mistakes (Traps) — Clean editorial list */}
        <section id="traps" className="scroll-mt-24 py-10">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            주의할 점
          </p>
          <h2 className="mt-1.5 font-serif text-xl font-bold text-stone-950 dark:text-white">
            자주 하는 실수 3가지
          </h2>
          <ol className="mt-5 space-y-5">
            {unit.traps.map(t => (
              <li
                key={t.num}
                className="border-b border-stone-200 pb-5 last:border-b-0 last:pb-0 dark:border-stone-800"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs font-bold text-stone-400">
                    {t.num}
                  </span>
                  <h3 className="text-[15px] font-bold text-stone-950 dark:text-white">
                    <ConceptMathHtml html={t.title} as="span" />
                  </h3>
                </div>
                <dl className="mt-2.5 space-y-1.5 pl-6 text-[13.5px] leading-relaxed">
                  <div className="flex gap-2">
                    <dt className="shrink-0 font-semibold text-[#8c2d2d] dark:text-red-300">
                      오해:
                    </dt>
                    <dd className="text-stone-700 dark:text-stone-300">
                      <ConceptMathHtml html={t.wrong} as="span" />
                    </dd>
                  </div>
                  {t.missing_condition && (
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-semibold text-stone-600 dark:text-stone-400">
                        누락 조건:
                      </dt>
                      <dd className="text-stone-700 dark:text-stone-300">
                        <ConceptMathHtml html={t.missing_condition} as="span" />
                      </dd>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <dt className="shrink-0 font-semibold text-[#122918] dark:text-emerald-300">
                      정정:
                    </dt>
                    <dd className="font-medium text-stone-900 dark:text-stone-100">
                      <ConceptMathHtml html={t.right} as="span" />
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </section>

        {/* Cheatsheet — LaTeX Booktabs Table */}
        <section id="cheatsheet" className="scroll-mt-24 py-10">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            단원 요약
          </p>
          <h2 className="mt-1.5 font-serif text-xl font-bold text-stone-950 dark:text-white">
            {science ? '핵심 개념과 주의할 점' : '핵심 공식 · 성립 조건 · 반례'}
          </h2>
          <div className="mt-5 overflow-x-auto">
            <table
              className={
                science
                  ? 'science-table summary-table'
                  : 'w-full border-collapse border-y-2 border-stone-900 text-left text-[13.5px] dark:border-stone-400'
              }
            >
              <thead>
                <tr className="border-b border-stone-400 text-stone-950 dark:border-stone-600 dark:text-stone-100">
                  <th scope="col" className="py-2.5 pr-4 font-bold">
                    {science ? '핵심 개념' : '항목 · 공식'}
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-bold">
                    성립 조건
                  </th>
                  <th scope="col" className="py-2.5 pl-4 font-bold">
                    주의 · 반례
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                {unit.cheatsheet.map(c => (
                  <tr key={c.label}>
                    <td role="rowheader" className="py-3 pr-4 align-top">
                      <div className="font-bold text-stone-950 dark:text-white">
                        <ConceptMathHtml html={c.label} />
                      </div>
                      <div className="mt-1 text-stone-700 dark:text-stone-300">
                        <ConceptMathHtml html={c.math} />
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top text-stone-700 dark:text-stone-300">
                      {science && (
                        <span className="cell-label" aria-hidden="true">
                          성립 조건
                        </span>
                      )}
                      <ConceptMathHtml html={c.condition ?? '—'} />
                    </td>
                    <td className="py-3 pl-4 align-top text-stone-600 dark:text-stone-400">
                      {science && (
                        <span className="cell-label" aria-hidden="true">
                          주의 · 반례
                        </span>
                      )}
                      <ConceptMathHtml html={c.counterexample ?? '—'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Prev / Next Unit Navigation */}
        <nav
          aria-label="이전 및 다음 단원"
          className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-2"
        >
          {prevUnit ? (
            <Link
              href={`/problems/concepts/${prevUnit.slug}`}
              className="group flex flex-col border border-stone-200 p-4 transition hover:border-stone-900 dark:border-stone-800 dark:hover:border-stone-400"
            >
              <span className="inline-flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
                <ArrowLeft className="h-3.5 w-3.5" />
                이전 단원
              </span>
              <span className="mt-1 font-serif text-sm font-bold text-stone-900 dark:text-stone-100">
                {getSeriesLabel(prevUnit.series)}{' '}
                {String(prevUnit.unit_no).padStart(2, '0')}.{' '}
                {prevUnit.unit_name}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextUnit ? (
            <Link
              href={`/problems/concepts/${nextUnit.slug}`}
              className="group flex flex-col items-end border border-stone-200 p-4 text-right transition hover:border-stone-900 dark:border-stone-800 dark:hover:border-stone-400"
            >
              <span className="inline-flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
                다음 단원
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="mt-1 font-serif text-sm font-bold text-stone-900 dark:text-stone-100">
                {getSeriesLabel(nextUnit.series)}{' '}
                {String(nextUnit.unit_no).padStart(2, '0')}.{' '}
                {nextUnit.unit_name}
              </span>
            </Link>
          ) : (
            <div />
          )}
        </nav>

        {/* Bottom-most Section: Unit 3pt/4pt Past Exams Loader */}
        <ConceptPastExams
          slug={unit.slug}
          series={unit.series}
          unitName={unit.unit_name}
          initialItems={pastExams}
        />
      </div>

      <ConceptFigureModal figure={activeFigure} onClose={closeFigure} />
    </article>
  );
}
