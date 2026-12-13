'use client';

import { useEffect, useMemo, useState } from 'react';
import { Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { ConceptMathHtml } from '@/components/concepts/ConceptMathHtml';
import { toEditorialSvg } from '@/lib/svg-editorial';

export interface ConceptFigureData {
  title?: string;
  svg?: string;
  diagramHtml?: string;
  caption?: string;
}

export function ConceptFigureCard({
  figure,
  onOpen,
  className = '',
}: {
  figure: ConceptFigureData;
  onOpen: (figure: ConceptFigureData) => void;
  className?: string;
}) {
  const editorialSvg = useMemo(
    () => (figure.svg ? toEditorialSvg(figure.svg) : undefined),
    [figure.svg]
  );

  return (
    <figure
      className={`group relative overflow-hidden border border-stone-200 bg-white text-stone-900 transition hover:border-stone-900 dark:border-stone-700 dark:bg-stone-50 dark:hover:border-stone-400 ${className}`}
    >
      <button
        type="button"
        onClick={() => onOpen(figure)}
        aria-label="그림 크게 보기"
        className="block w-full cursor-zoom-in p-4 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-stone-900"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1 text-center text-xs font-semibold text-stone-700">
            {figure.title && <ConceptMathHtml html={figure.title} />}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 border border-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-500 transition group-hover:border-stone-900 group-hover:text-stone-900">
            <Maximize2 className="h-3 w-3" />
            <span>확대</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          {editorialSvg && (
            <div
              className="flex justify-center [&>svg]:h-auto [&>svg]:max-w-full"
              dangerouslySetInnerHTML={{ __html: editorialSvg }}
            />
          )}
          {figure.diagramHtml && <ConceptMathHtml html={figure.diagramHtml} />}
        </div>

        {figure.caption && (
          <figcaption className="mt-3.5 border-t border-gray-200 pt-3 text-center text-xs font-medium leading-relaxed text-gray-700">
            <ConceptMathHtml html={figure.caption} />
          </figcaption>
        )}
      </button>
    </figure>
  );
}

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

export function ConceptFigureModal({
  figure,
  onClose,
}: {
  figure: ConceptFigureData | null;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [fitToScreen, setFitToScreen] = useState(false);
  const editorialSvg = useMemo(
    () => (figure?.svg ? toEditorialSvg(figure.svg) : undefined),
    [figure?.svg]
  );

  useEffect(() => {
    if (!figure) return;
    setZoom(1);
    setFitToScreen(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        setFitToScreen(false);
        setZoom(z => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)));
      } else if (e.key === '-') {
        setFitToScreen(false);
        setZoom(z => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2)));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [figure, onClose]);

  if (!figure) return null;

  const zoomIn = () => {
    setFitToScreen(false);
    setZoom(z => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)));
  };

  const zoomOut = () => {
    setFitToScreen(false);
    setZoom(z => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2)));
  };

  const resetZoom = () => {
    setFitToScreen(false);
    setZoom(1);
  };

  // 모바일에서도 열자마자 글자가 잘 보이도록 기본 최소폭 680px 확보 (화면 맞춤 선택 시 100%)
  const canvasStyle = fitToScreen
    ? { width: '100%' }
    : {
        width: `${Math.round(zoom * 100)}%`,
        minWidth: `${Math.round(680 * zoom)}px`,
      };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="그림 크게 보기"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
    >
      <button
        type="button"
        aria-label="모달 닫기"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
      />
      <div className="relative z-10 flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        {/* Modal Header & Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-4 py-3 dark:border-gray-700 sm:px-5">
          <div className="min-w-0 flex-[1_1_14rem] text-sm font-bold text-gray-900 dark:text-white">
            {figure.title ? (
              <ConceptMathHtml html={figure.title} as="span" />
            ) : (
              <span>개념 그림 크게 보기</span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={zoomOut}
              disabled={!fitToScreen && zoom <= MIN_ZOOM}
              aria-label="축소"
              className="rounded-lg border border-gray-200 bg-gray-50 p-1.5 text-gray-700 transition hover:bg-gray-100 disabled:opacity-40 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <ZoomOut className="h-4 w-4" />
            </button>

            <span className="min-w-[48px] text-center font-mono text-xs font-bold text-gray-700 dark:text-gray-200">
              {fitToScreen ? '맞춤' : `${Math.round(zoom * 100)}%`}
            </span>

            <button
              type="button"
              onClick={zoomIn}
              disabled={!fitToScreen && zoom >= MAX_ZOOM}
              aria-label="확대"
              className="rounded-lg border border-gray-200 bg-gray-50 p-1.5 text-gray-700 transition hover:bg-gray-100 disabled:opacity-40 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setFitToScreen(prev => !prev)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                fitToScreen
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              화면 맞춤
            </button>

            <button
              type="button"
              onClick={resetZoom}
              aria-label="확대 초기화"
              title="확대 초기화"
              className="rounded-lg border border-gray-200 bg-gray-50 p-1.5 text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="ml-1 rounded-lg bg-gray-900 p-1.5 text-white transition hover:bg-gray-700 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Zoomable Canvas (Light canvas preserved for SVG clarity) */}
        <div className="flex-1 overflow-auto bg-slate-50 p-4 sm:p-6">
          <div className="mx-auto text-gray-900" style={canvasStyle}>
            {editorialSvg && (
              <div
                className="flex justify-center [&>svg]:h-auto [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: editorialSvg }}
              />
            )}
            {figure.diagramHtml && (
              <div className="text-base">
                <ConceptMathHtml html={figure.diagramHtml} />
              </div>
            )}
          </div>
        </div>

        {/* Caption & Hint Footer */}
        <div className="border-t border-gray-200 bg-white px-4 py-3 text-center dark:border-gray-700 dark:bg-gray-900 sm:px-5">
          {figure.caption && (
            <p className="text-xs font-semibold leading-relaxed text-gray-800 dark:text-gray-200 sm:text-sm">
              <ConceptMathHtml html={figure.caption} as="span" />
            </p>
          )}
          <p className="mt-1 text-[11px] text-gray-400">
            드래그/스크롤로 이동 · +/- 버튼으로 확대·축소 · ESC 또는 바깥
            클릭으로 닫기
          </p>
        </div>
      </div>
    </div>
  );
}
