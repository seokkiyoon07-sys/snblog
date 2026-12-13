'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Search, X } from 'lucide-react';
import { ConceptMathHtml } from '@/components/concepts/ConceptMathHtml';
import {
  CONCEPT_SERIES_LIST,
  CONCEPT_SUBJECT_LIST,
  getConceptSeriesLabel,
  getConceptThumbnailPath,
  type ConceptUnitSummary,
} from '@/lib/concepts-types';
import {
  readConceptProgress,
  type ConceptProgressStore,
} from '@/lib/concept-progress';

const getSeriesLabel = getConceptSeriesLabel;

export function ConceptsShelfClient({
  units,
}: {
  units: ConceptUnitSummary[];
}) {
  const [selectedSubject, setSelectedSubject] = useState<string>('수학');
  const [selectedSeries, setSelectedSeries] = useState<string>('전체');
  const [query, setQuery] = useState('');
  const [compact, setCompact] = useState(true);
  const [onlyUnfinished, setOnlyUnfinished] = useState(false);
  const [progress, setProgress] = useState<ConceptProgressStore>({
    checked: {},
  });

  const subjectUnits = useMemo(
    () => units.filter(u => u.subject === selectedSubject),
    [units, selectedSubject]
  );

  const subjectSeriesList = useMemo(
    () => CONCEPT_SERIES_LIST.filter(s => s.subject === selectedSubject),
    [selectedSubject]
  );

  const activeSubjectInfo = useMemo(
    () =>
      CONCEPT_SUBJECT_LIST.find(s => s.subject === selectedSubject) ??
      CONCEPT_SUBJECT_LIST[0],
    [selectedSubject]
  );

  const handleSelectSubject = (subj: string) => {
    setSelectedSubject(subj);
    setSelectedSeries('전체');
  };

  useEffect(() => {
    setProgress(readConceptProgress());
  }, []);

  const unitProgressMap = useMemo(() => {
    const map: Record<
      string,
      { done: number; total: number; complete: boolean }
    > = {};
    for (const u of units) {
      const checkedIds = new Set(progress.checked[u.slug] ?? []);
      const done = u.section_ids.filter(id => checkedIds.has(id)).length;
      const total = u.section_count;
      map[u.slug] = { done, total, complete: total > 0 && done >= total };
    }
    return map;
  }, [units, progress]);

  const totalCompletedUnits = useMemo(
    () => Object.values(unitProgressMap).filter(p => p.complete).length,
    [unitProgressMap]
  );

  const lastVisitedUnit = useMemo(() => {
    const slug = progress.lastVisited?.slug;
    if (!slug) return null;
    return units.find(u => u.slug === slug) ?? null;
  }, [units, progress.lastVisited]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjectUnits.filter(u => {
      if (selectedSeries !== '전체' && u.series !== selectedSeries) {
        return false;
      }
      if (onlyUnfinished && unitProgressMap[u.slug]?.complete) {
        return false;
      }
      if (q && !u.search_text.includes(q)) {
        return false;
      }
      return true;
    });
  }, [subjectUnits, selectedSeries, query, onlyUnfinished, unitProgressMap]);

  return (
    <div className="sn-shelf space-y-8 pb-16 text-[#1c1b18] dark:text-stone-100">
      {/* Minimal Editorial Header */}
      <header className="border-b-2 border-stone-900 pb-6 dark:border-stone-300">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
          <span>
            22개정 교육과정 · 수학 · 통합사회 · 통합과학 ({units.length}단원)
          </span>
          <div className="flex items-center gap-4">
            {totalCompletedUnits > 0 && (
              <span className="font-mono">
                완료 {totalCompletedUnits}/{units.length}
              </span>
            )}
            <Link
              href="/problems"
              className="underline-offset-4 transition hover:text-stone-950 hover:underline dark:hover:text-white"
            >
              ← 수능 문제 연구
            </Link>
          </div>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-stone-950 dark:text-white sm:text-4xl">
          눈으로 이해하는 22개정 개념서
        </h1>
        <p className="mt-2.5 max-w-2xl text-[14.5px] leading-relaxed text-stone-600 dark:text-stone-300">
          {activeSubjectInfo.tagline} — {subjectUnits.length}개 단원의 핵심
          원리를 도표, 단계별 예제, 자주 하는 실수, 핵심 요약으로 정리했습니다.
        </p>

        {/* Top-Level Subject Switcher (수학 / 통합사회 / 통합과학) */}
        <div
          role="tablist"
          aria-label="개념서 과목 선택"
          className="mt-5 grid grid-cols-3 gap-2 sm:inline-flex"
        >
          {CONCEPT_SUBJECT_LIST.map(subj => {
            const count = units.filter(u => u.subject === subj.subject).length;
            const active = selectedSubject === subj.subject;
            return (
              <button
                key={subj.subject}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectSubject(subj.subject)}
                className={`border px-4 py-2 text-sm font-serif font-bold transition ${
                  active
                    ? 'border-stone-950 bg-stone-950 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950'
                    : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900 hover:text-stone-950 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-300'
                }`}
              >
                {subj.label}{' '}
                <span className="ml-0.5 font-mono text-xs font-normal opacity-75">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quiet Continue Reading Row */}
        {lastVisitedUnit && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3.5 text-xs dark:border-stone-800">
            <span className="text-stone-500 dark:text-stone-400">
              최근 읽은 단원:{' '}
              <strong className="font-semibold text-stone-900 dark:text-stone-100">
                {getSeriesLabel(lastVisitedUnit.series)}{' '}
                {String(lastVisitedUnit.unit_no).padStart(2, '0')}.{' '}
                {lastVisitedUnit.unit_name}
              </strong>
            </span>
            <Link
              href={`/problems/concepts/${lastVisitedUnit.slug}`}
              className="inline-flex items-center gap-1 font-semibold text-stone-900 underline underline-offset-4 hover:text-stone-600 dark:text-stone-100 dark:hover:text-stone-300"
            >
              이어서 읽기
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </header>

      {/* Series Tabs & Search (Clean monochrome hairline controls) */}
      <div className="space-y-4">
        <div className="sn-series flex flex-wrap gap-x-5 gap-y-2 border-b border-stone-200 dark:border-stone-800">
          <button
            type="button"
            onClick={() => setSelectedSeries('전체')}
            aria-pressed={selectedSeries === '전체'}
            className={`-mb-px border-b-2 pb-2.5 text-sm font-semibold transition ${
              selectedSeries === '전체'
                ? 'border-stone-950 text-stone-950 dark:border-white dark:text-white'
                : 'border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            전체{' '}
            <span className="font-mono text-xs opacity-70">
              {subjectUnits.length}
            </span>
          </button>

          {subjectSeriesList.map(item => {
            const count = subjectUnits.filter(
              u => u.series === item.series
            ).length;
            const active = selectedSeries === item.series;
            return (
              <button
                key={item.series}
                type="button"
                onClick={() => setSelectedSeries(item.series)}
                aria-pressed={active}
                className={`-mb-px border-b-2 pb-2.5 text-sm font-semibold transition ${
                  active
                    ? 'border-stone-950 text-stone-950 dark:border-white dark:text-white'
                    : 'border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
                }`}
              >
                {item.label}{' '}
                <span className="font-mono text-xs opacity-70">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="sn-filters flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              id="unit-search"
              aria-label="단원명, 개념, 공식 검색"
              enterKeyHint="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="단원명, 개념, 공식 검색"
              className="w-full border border-stone-300 bg-white py-2 pr-9 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:focus:border-stone-300"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-0 p-3 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOnlyUnfinished(prev => !prev)}
            aria-pressed={onlyUnfinished}
            className={`shrink-0 border px-3.5 py-2 text-xs font-medium transition ${
              onlyUnfinished
                ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                : 'border-stone-300 bg-white text-stone-600 hover:border-stone-900 hover:text-stone-950 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-400'
            }`}
          >
            미완료만 보기
          </button>
        </div>
      </div>

      {/* Unit Cards Grid */}
      <section aria-label="수학 개념서 단원 목록" data-compact={compact}>
        <div className="sn-shelf-view md:hidden">
          <strong aria-live="polite">단원 {filtered.length}개</strong>
          <div role="group" aria-label="단원 보기 방식">
            <button
              type="button"
              aria-pressed={compact}
              onClick={() => setCompact(true)}
            >
              목록
            </button>
            <button
              type="button"
              aria-pressed={!compact}
              onClick={() => setCompact(false)}
            >
              그림
            </button>
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="border border-stone-200 py-14 text-center text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
            <p>조건에 맞는 단원이 없습니다.</p>
            {(query || selectedSeries !== '전체' || onlyUnfinished) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedSeries('전체');
                  setOnlyUnfinished(false);
                }}
                className="mt-3 text-xs font-semibold text-stone-900 underline underline-offset-4 dark:text-stone-100"
              >
                필터 초기화
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filtered.map(u => {
              const prog = unitProgressMap[u.slug] ?? {
                done: 0,
                total: u.section_count,
                complete: false,
              };

              return (
                <Link
                  key={u.slug}
                  href={`/problems/concepts/${u.slug}`}
                  className="sn-book group flex flex-col justify-between overflow-hidden border border-stone-200 bg-white transition hover:border-stone-900 dark:border-stone-800 dark:bg-stone-900/40 dark:hover:border-stone-400"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[1200/630] w-full overflow-hidden border-b border-stone-200 bg-[#f9f7f2] dark:border-stone-800">
                    <Image
                      fill
                      unoptimized
                      src={getConceptThumbnailPath(u.slug)}
                      alt={`${getSeriesLabel(u.series)} ${String(u.unit_no).padStart(2, '0')}단원 ${u.unit_name}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.015]"
                    />
                    {prog.complete && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 bg-stone-900/90 px-2 py-0.5 text-[11px] font-medium text-white">
                        <Check className="h-3 w-3" />
                        완료
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="sn-book-info flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between text-[11.5px] text-stone-500 dark:text-stone-400">
                        <span>
                          {getSeriesLabel(u.series)} ·{' '}
                          <span className="font-mono">
                            {String(u.unit_no).padStart(2, '0')}
                          </span>
                        </span>
                        <span className="font-mono">
                          {prog.complete && (
                            <span className="sn-complete hidden">완료 · </span>
                          )}
                          약 {u.reading_minutes}분
                        </span>
                      </div>

                      <h2 className="mt-2 font-serif text-lg font-bold tracking-tight text-stone-950 transition group-hover:underline group-hover:underline-offset-4 dark:text-white">
                        {u.unit_name}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                        <ConceptMathHtml html={u.subtitle} as="span" />
                      </p>
                    </div>

                    <p className="mt-3.5 line-clamp-2 border-t border-stone-100 pt-3 text-xs leading-relaxed text-stone-600 dark:border-stone-800 dark:text-stone-300">
                      <ConceptMathHtml html={u.tagline} as="span" />
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
