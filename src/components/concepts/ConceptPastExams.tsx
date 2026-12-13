'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ChevronDown,
  Image as ImageIcon,
  Maximize2,
  Printer,
  X,
} from 'lucide-react';
import { ConceptMathHtml } from '@/components/concepts/ConceptMathHtml';
import { ConceptPastExamPrintModal } from '@/components/concepts/ConceptPastExamPrintModal';
import {
  getConceptSeriesLabel,
  type ConceptPastExamItem,
} from '@/lib/concepts-types';

const CHOICE_CIRCLES = ['①', '②', '③', '④', '⑤'] as const;

const ANSWER_CIRCLES: Record<string, string> = {
  '1': '①',
  '2': '②',
  '3': '③',
  '4': '④',
  '5': '⑤',
};

function formatExamTitle(item: ConceptPastExamItem): string {
  const examStr = String(item.exam || '');
  if (examStr.includes('학력평가') || item.id.startsWith('edu-')) {
    const gradeMatch = examStr.match(/^(고[123])/);
    const grade = gradeMatch ? `${gradeMatch[1]} ` : '';
    return `${grade}${item.year}년 ${item.month}월 교육청`;
  }
  if (item.month === 11 || item.month === 12) {
    return `${item.year + 1}학년도 수능 (${item.year}.${String(item.month).padStart(2, '0')})`;
  }
  return `${item.year}년 ${item.month}월 평가원`;
}

function escapeHtmlPreservingMath(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g)
    .map((seg, idx) => {
      if (idx % 2 === 1) return seg;
      return seg
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n{2,}/g, '</p><p class="mt-2.5">')
        .replace(/\n/g, '<br/>');
    })
    .join('');
}

function buildStemHtml(item: ConceptPastExamItem): string {
  const raw = (item.stemLatex ?? '').trim();
  if (!raw) return '';
  const body = escapeHtmlPreservingMath(raw);
  const ptsTag = `<span class="ml-1.5 inline-block whitespace-nowrap font-serif text-[0.92em] font-normal text-stone-700">[${item.points}점]</span>`;
  return `<p><span class="mr-2 font-serif text-[1.08em] font-bold tracking-tight text-stone-950">${item.itemNo}.</span>${body}${ptsTag}</p>`;
}

function buildBoxHtml(boxLatex: string): string {
  const lines = boxLatex
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
  return lines
    .map(
      line => `<p class="leading-[1.8]">${escapeHtmlPreservingMath(line)}</p>`
    )
    .join('');
}

export function ConceptPastExams({
  series,
  unitName = '',
  initialItems = [],
}: {
  slug?: string;
  series: string;
  unitName?: string;
  initialItems?: ConceptPastExamItem[];
}) {
  const items = initialItems;
  const [pointFilter, setPointFilter] = useState<'all' | 3 | 4>('all');
  const [yearFilter, setYearFilter] = useState<'all' | number>('all');
  // Default: open the very first problem automatically so the user sees a typeset exam right away
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() =>
    items.length > 0 ? { [items[0].id]: true } : {}
  );
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});
  const [openScans, setOpenScans] = useState<Record<string, boolean>>({});
  const [zoomImg, setZoomImg] = useState<ConceptPastExamItem | null>(null);
  const [printOpen, setPrintOpen] = useState(false);

  const years = useMemo(() => {
    const set = new Set<number>();
    for (const it of items) set.add(it.year);
    return Array.from(set).sort((a, b) => b - a);
  }, [items]);

  const pt3Count = useMemo(
    () =>
      items.filter(
        i => i.points === 3 && (yearFilter === 'all' || i.year === yearFilter)
      ).length,
    [items, yearFilter]
  );
  const pt4Count = useMemo(
    () =>
      items.filter(
        i => i.points === 4 && (yearFilter === 'all' || i.year === yearFilter)
      ).length,
    [items, yearFilter]
  );

  const visibleItems = useMemo(
    () =>
      items.filter(i => {
        if (yearFilter !== 'all' && i.year !== yearFilter) return false;
        if (pointFilter !== 'all' && i.points !== pointFilter) return false;
        return true;
      }),
    [items, yearFilter, pointFilter]
  );

  // Group visible items by year descending
  const groupedByYear = useMemo(() => {
    const map = new Map<number, ConceptPastExamItem[]>();
    for (const it of visibleItems) {
      const arr = map.get(it.year);
      if (arr) arr.push(it);
      else map.set(it.year, [it]);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [visibleItems]);

  const toggleOpen = (id: string) =>
    setOpenIds(prev => ({ ...prev, [id]: !prev[id] }));

  const toggleAnswer = (id: string) =>
    setOpenAnswers(prev => ({ ...prev, [id]: !prev[id] }));

  const toggleScan = (id: string) =>
    setOpenScans(prev => ({ ...prev, [id]: !prev[id] }));

  const openAllVisible = () => {
    const next: Record<string, boolean> = { ...openIds };
    for (const it of visibleItems) next[it.id] = true;
    setOpenIds(next);
  };

  const closeAllVisible = () => {
    const next: Record<string, boolean> = { ...openIds };
    for (const it of visibleItems) next[it.id] = false;
    setOpenIds(next);
  };

  const hasDirectExams = items.length > 0;
  const totalPt3 = items.filter(i => i.points === 3).length;
  const totalPt4 = items.filter(i => i.points === 4).length;

  return (
    <section
      id="past-exams"
      className="scroll-mt-24 border-t-2 border-stone-900 py-10 dark:border-stone-400"
    >
      <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
        기출 적용 · 10개년 평가원 · 고1·2 교육청 검수 · 수능 LaTeX 조판
      </p>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="font-serif text-xl font-bold text-stone-950 dark:text-white">
            이 단원의 3점 · 4점 대표 기출문제
          </h2>
          {hasDirectExams && (
            <span className="font-mono text-xs text-stone-500 dark:text-stone-400">
              총 {items.length}문항 (3점 {totalPt3} · 4점 {totalPt4})
            </span>
          )}
        </div>
        {hasDirectExams && (
          <button
            type="button"
            onClick={() => setPrintOpen(true)}
            className="inline-flex items-center gap-1.5 border border-stone-900 bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-700 dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950 dark:hover:bg-stone-300"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>수능형 인쇄 (8절지)</span>
          </button>
        )}
      </div>

      {!hasDirectExams ? (
        <div className="mt-4 border border-stone-200 bg-[#faf9f5] p-5 text-xs leading-relaxed text-stone-600 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-300">
          {series.startsWith('통합사회') || series.startsWith('통합과학') ? (
            <p>
              <strong className="text-stone-900 dark:text-stone-100">
                {series}
              </strong>
              는 2028학년도 수능부터 필수 직접 출제되는 과목입니다. 평가원
              예시문항 및 고1·고2 학력평가 단원별 대표 기출이 순차적으로 수록될
              예정입니다.
            </p>
          ) : (
            <p>
              <strong className="text-stone-900 dark:text-stone-100">
                {series}
              </strong>
              는 수능 간접 출제(기초·연계) 단원입니다. 이 단원의 개념이 실제
              수능에서 어떻게 출제되는지는 수능 직접 출제 과목(
              <Link
                href="/problems/concepts/alg-01-exponent#past-exams"
                className="font-semibold underline underline-offset-4 hover:text-stone-950 dark:hover:text-white"
              >
                대수
              </Link>
              ·
              <Link
                href="/problems/concepts/calc-03-derivative#past-exams"
                className="font-semibold underline underline-offset-4 hover:text-stone-950 dark:hover:text-white"
              >
                미적분Ⅰ
              </Link>
              ·
              <Link
                href="/problems/concepts/prob-04-cond-prob#past-exams"
                className="font-semibold underline underline-offset-4 hover:text-stone-950 dark:hover:text-white"
              >
                확률과 통계
              </Link>
              ) 단원 하단에서 대표 기출로 바로 확인하실 수 있습니다.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-5">
          {/* Year Filter Row */}
          {years.length > 1 && (
            <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setYearFilter('all')}
                className={`border px-2.5 py-1 font-mono transition ${
                  yearFilter === 'all'
                    ? 'border-stone-900 bg-stone-900 font-semibold text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                    : 'border-stone-200 bg-white text-stone-600 hover:border-stone-900 hover:text-stone-950 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
                }`}
              >
                전체 연도 ({items.length})
              </button>
              {years.map(yr => {
                const yrCount = items.filter(i => i.year === yr).length;
                const active = yearFilter === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setYearFilter(yr)}
                    className={`border px-2.5 py-1 font-mono transition ${
                      active
                        ? 'border-stone-900 bg-stone-900 font-semibold text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-900 hover:text-stone-950 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
                    }`}
                  >
                    {yr} ({yrCount})
                  </button>
                );
              })}
            </div>
          )}

          {/* 3점 / 4점 Filter Tabs + Expand/Collapse All */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2 text-xs dark:border-stone-800">
            <div className="flex gap-4">
              {(
                [
                  { id: 'all', label: `전체 (${pt3Count + pt4Count})` },
                  { id: 3, label: `3점 (${pt3Count})` },
                  { id: 4, label: `4점 (${pt4Count})` },
                ] as const
              ).map(tab => (
                <button
                  key={String(tab.id)}
                  type="button"
                  onClick={() => setPointFilter(tab.id)}
                  className={`-mb-2.5 border-b-2 pb-2 font-semibold transition ${
                    pointFilter === tab.id
                      ? 'border-stone-950 text-stone-950 dark:border-white dark:text-white'
                      : 'border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[11px] text-stone-500">
              <button
                type="button"
                onClick={openAllVisible}
                className="underline-offset-4 hover:text-stone-900 hover:underline dark:hover:text-stone-200"
              >
                모두 펼치기
              </button>
              <span className="text-stone-300">·</span>
              <button
                type="button"
                onClick={closeAllVisible}
                className="underline-offset-4 hover:text-stone-900 hover:underline dark:hover:text-stone-200"
              >
                모두 접기
              </button>
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className="border border-stone-200 py-8 text-center text-xs text-stone-500 dark:border-stone-800">
              선택한 조건(
              {yearFilter === 'all' ? '전체 연도' : `${yearFilter}년`} ·{' '}
              {pointFilter === 'all' ? '전체 배점' : `${pointFilter}점`})에
              해당하는 기출문항이 없습니다.
            </div>
          ) : (
            <div className="space-y-6">
              {groupedByYear.map(([yr, yrItems]) => (
                <div key={yr}>
                  <div className="mb-1 flex items-baseline justify-between border-b border-stone-900 pb-1.5 dark:border-stone-500">
                    <h3 className="font-mono text-xs font-bold tracking-wider text-stone-900 dark:text-stone-100">
                      {yr}년 시행 ({yr + 1}학년도 대비)
                    </h3>
                    <span className="font-mono text-[11px] text-stone-500">
                      {yrItems.length}문항
                    </span>
                  </div>

                  <div className="divide-y divide-stone-200 border-b border-stone-200 dark:divide-stone-800 dark:border-stone-800">
                    {yrItems.map((item, idx) => {
                      const isOpen = !!openIds[item.id];
                      const isAnswerOpen = !!openAnswers[item.id];
                      const showScan = !!openScans[item.id] || !!item.hasFigure;
                      const formattedAnswer = item.isShortAnswer
                        ? item.answer
                        : (ANSWER_CIRCLES[item.answer] ?? item.answer);
                      const stemHtml = buildStemHtml(item);
                      const boxHtml = item.boxLatex
                        ? buildBoxHtml(item.boxLatex)
                        : '';
                      const hasChoices =
                        !item.isShortAnswer &&
                        Array.isArray(item.choices) &&
                        item.choices.length === 5;
                      const hasLongChoice =
                        hasChoices &&
                        item.choices!.some(
                          c => c.length > 26 || c.includes('\\frac')
                        );

                      return (
                        <div
                          key={item.id}
                          className="bg-white dark:bg-stone-950/30"
                        >
                          <button
                            type="button"
                            onClick={() => toggleOpen(item.id)}
                            className="flex w-full items-center justify-between gap-3 px-2 py-3 text-left transition hover:bg-[#faf9f5] dark:hover:bg-stone-900/50"
                          >
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span className="font-mono text-xs text-stone-400">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                {formatExamTitle(item)} · {item.itemNo}번
                              </span>
                              <span
                                className={`border px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                                  item.points === 4
                                    ? 'border-stone-900 text-stone-900 dark:border-stone-300 dark:text-stone-200'
                                    : 'border-stone-300 text-stone-600 dark:border-stone-700 dark:text-stone-400'
                                }`}
                              >
                                {item.points}점
                              </span>
                              {item.isShortAnswer && (
                                <span className="font-mono text-[11px] text-stone-400">
                                  단답형
                                </span>
                              )}
                              {item.correctRate !== null && (
                                <span className="font-mono text-[11px] text-stone-500 dark:text-stone-400">
                                  정답률 {item.correctRate}%
                                </span>
                              )}
                            </div>

                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-stone-600 dark:text-stone-400">
                              {isOpen ? '접기' : '문제 펼치기'}
                              <ChevronDown
                                className={`h-4 w-4 transition-transform ${
                                  isOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </span>
                          </button>

                          {isOpen && (
                            <div className="border-t border-stone-200 bg-[#faf9f5] px-3 py-5 sm:px-5 dark:border-stone-800 dark:bg-stone-900/50">
                              {/* Authentic CSAT Exam-Paper Sheet */}
                              <article className="border border-stone-300 bg-white px-5 py-6 text-[#1a1917] shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:px-7 sm:py-7 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100">
                                <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-2 text-[11px] text-stone-500 dark:border-stone-800 dark:text-stone-400">
                                  <span className="font-serif font-semibold tracking-wide text-stone-700 dark:text-stone-300">
                                    {formatExamTitle(item)} · 수학 영역
                                  </span>
                                  <span className="font-mono">
                                    {item.itemNo}번 · {item.points}점
                                  </span>
                                </div>

                                {stemHtml ? (
                                  <div className="font-serif text-[15px] leading-[1.9] tracking-[-0.01em] sm:text-[15.5px]">
                                    <ConceptMathHtml html={stemHtml} />

                                    {boxHtml && (
                                      <div className="relative mt-5 border border-stone-800 px-4 py-4 sm:px-5 dark:border-stone-400">
                                        {item.boxTitle && (
                                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white px-2.5 font-serif text-xs font-semibold tracking-[0.25em] text-stone-900 dark:bg-stone-950 dark:text-stone-200">
                                            {item.boxTitle === '보기'
                                              ? '< 보 기 >'
                                              : `[ ${item.boxTitle} ]`}
                                          </span>
                                        )}
                                        <ConceptMathHtml
                                          html={boxHtml}
                                          className="space-y-1.5 text-[14.5px]"
                                        />
                                      </div>
                                    )}

                                    {hasChoices && (
                                      <ol
                                        className={`mt-6 grid gap-x-4 gap-y-2.5 text-[14.5px] ${
                                          hasLongChoice
                                            ? 'grid-cols-2 sm:grid-cols-3'
                                            : 'grid-cols-2 sm:grid-cols-5'
                                        }`}
                                      >
                                        {item.choices!.map((choice, cIdx) => (
                                          <li
                                            key={cIdx}
                                            className="flex items-baseline gap-1.5"
                                          >
                                            <span className="shrink-0 font-serif text-[15px] text-stone-800 dark:text-stone-200">
                                              {CHOICE_CIRCLES[cIdx]}
                                            </span>
                                            <ConceptMathHtml
                                              as="span"
                                              html={escapeHtmlPreservingMath(
                                                choice
                                              )}
                                            />
                                          </li>
                                        ))}
                                      </ol>
                                    )}
                                  </div>
                                ) : null}

                                {item.imageUrl && showScan && (
                                  <div className="mt-5 border-t border-dashed border-stone-200 pt-4 dark:border-stone-800">
                                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-stone-400">
                                      <span>
                                        {item.hasFigure
                                          ? '원본 시험지 그림 참고'
                                          : '원본 시험지 스캔'}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setZoomImg(item)}
                                        className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-200"
                                      >
                                        <Maximize2 className="h-3 w-3" />
                                        크게 보기
                                      </button>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setZoomImg(item)}
                                      aria-label="기출문제 원본 시험지 크게 보기"
                                      className="block w-full cursor-zoom-in border border-stone-200 bg-white p-2 dark:border-stone-700"
                                    >
                                      <img
                                        src={item.imageUrl}
                                        alt={`${formatExamTitle(item)} ${item.itemNo}번 원본 시험지`}
                                        loading="lazy"
                                        className="mx-auto h-auto max-w-full"
                                      />
                                    </button>
                                  </div>
                                )}
                              </article>

                              {/* Footer controls */}
                              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                                <p className="text-stone-600 dark:text-stone-300">
                                  <span className="mr-1.5 font-semibold text-stone-900 dark:text-stone-100">
                                    출제 포인트:
                                  </span>
                                  {item.auditNote}
                                </p>

                                <div className="flex shrink-0 items-center gap-2">
                                  {item.imageUrl && !item.hasFigure && (
                                    <button
                                      type="button"
                                      onClick={() => toggleScan(item.id)}
                                      className="inline-flex items-center gap-1 border border-stone-300 bg-white px-2.5 py-1 font-medium text-stone-600 transition hover:border-stone-900 hover:text-stone-950 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                                    >
                                      <ImageIcon className="h-3 w-3" />
                                      {openScans[item.id]
                                        ? '원본 숨기기'
                                        : '원본 시험지'}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => toggleAnswer(item.id)}
                                    className="border border-stone-900 bg-white px-3 py-1 font-semibold text-stone-900 transition hover:bg-stone-900 hover:text-white dark:border-stone-300 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-200 dark:hover:text-stone-950"
                                  >
                                    {isAnswerOpen
                                      ? '정답 · 해설 접기'
                                      : '정답 · 해설 보기'}
                                  </button>
                                </div>
                              </div>

                              {isAnswerOpen && (
                                <div className="mt-3 border-t border-stone-300 bg-white px-4 py-3.5 dark:border-stone-700 dark:bg-stone-950/70">
                                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-2 dark:border-stone-800">
                                    <div className="text-sm font-bold text-stone-950 dark:text-white">
                                      정답:{' '}
                                      <span className="font-mono text-base text-[#8c3b32] dark:text-amber-300">
                                        {formattedAnswer}
                                      </span>
                                    </div>
                                    {item.correctRate !== null && (
                                      <span className="font-mono text-xs text-stone-500">
                                        당시 정답률 {item.correctRate}%
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-2.5 font-serif text-[14px] leading-[1.8] text-stone-800 dark:text-stone-200">
                                    {item.solutionLatex ? (
                                      <ConceptMathHtml
                                        html={escapeHtmlPreservingMath(
                                          item.solutionLatex
                                        )}
                                      />
                                    ) : (
                                      <p className="text-xs text-stone-600 dark:text-stone-400">
                                        <span className="mr-1.5 font-semibold text-stone-900 dark:text-stone-200">
                                          핵심 풀이 방향:
                                        </span>
                                        {item.auditNote ||
                                          '단원의 핵심 개념과 공식을 조건에 맞게 적용하여 풀이합니다.'}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CSAT 8절지 (B4) Print Settings Modal */}
      <ConceptPastExamPrintModal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        unitTitle={unitName || series}
        seriesLabel={getConceptSeriesLabel(series)}
        allItems={items}
        filteredItems={visibleItems}
      />

      {/* Image Lightbox Modal */}
      {zoomImg && zoomImg.imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="기출문제 크게 보기"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        >
          <button
            type="button"
            aria-label="모달 닫기"
            onClick={() => setZoomImg(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div className="relative z-10 flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3 text-stone-900">
              <span className="text-sm font-bold">
                {formatExamTitle(zoomImg)} · {zoomImg.itemNo}번 (
                {zoomImg.points}점)
              </span>
              <button
                type="button"
                onClick={() => setZoomImg(null)}
                aria-label="닫기"
                className="bg-stone-900 p-1.5 text-white hover:bg-stone-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-white p-4 sm:p-6">
              <img
                src={zoomImg.imageUrl}
                alt={`${formatExamTitle(zoomImg)} ${zoomImg.itemNo}번 확대`}
                className="mx-auto h-auto w-full min-w-[560px] max-w-3xl"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
