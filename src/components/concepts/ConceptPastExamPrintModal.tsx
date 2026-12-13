'use client';

import { useMemo, useState } from 'react';
import katex from 'katex';
import { Printer, X } from 'lucide-react';
import type { ConceptPastExamItem } from '@/lib/concepts-types';

const CHOICE_CIRCLES = ['①', '②', '③', '④', '⑤'] as const;
const ANSWER_CIRCLES: Record<string, string> = {
  '1': '①',
  '2': '②',
  '3': '③',
  '4': '④',
  '5': '⑤',
};

function formatExamShort(item: ConceptPastExamItem): string {
  const examStr = String(item.exam || '');
  if (examStr.includes('학력평가') || item.id.startsWith('edu-')) {
    const g = examStr.match(/^(고[123])/);
    return `${g ? `${g[1]} ` : ''}${item.year}.${String(item.month).padStart(2, '0')} 교육청 ${item.itemNo}번`;
  }
  if (item.month === 11 || item.month === 12) {
    return `${item.year + 1}학년도 수능 ${item.itemNo}번`;
  }
  return `${item.year}.${String(item.month).padStart(2, '0')} 평가원 ${item.itemNo}번`;
}

function renderTexHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g)
    .map((seg, idx) => {
      if (idx % 2 === 1) {
        const isDisplay = seg.startsWith('$$') && seg.endsWith('$$');
        const expr = isDisplay ? seg.slice(2, -2) : seg.slice(1, -1);
        try {
          return katex.renderToString(expr, {
            displayMode: isDisplay,
            throwOnError: false,
          });
        } catch {
          return seg;
        }
      }
      return seg
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n{2,}/g, '</p><p class="mt-2">')
        .replace(/\n/g, '<br/>');
    })
    .join('');
}

function buildProblemCardHtml(
  item: ConceptPastExamItem,
  seqNo: number,
  origin: string
): string {
  const stemHtml = renderTexHtml(item.stemLatex || '');
  const boxHtml = item.boxLatex
    ? `<div class="csat-box">
        ${
          item.boxTitle
            ? `<div class="csat-box-title">${
                item.boxTitle === '보기'
                  ? '&lt; 보 기 &gt;'
                  : `[ ${item.boxTitle} ]`
              }</div>`
            : ''
        }
        <div class="csat-box-body">${item.boxLatex
          .split('\n')
          .filter(Boolean)
          .map(l => `<p>${renderTexHtml(l)}</p>`)
          .join('')}</div>
      </div>`
    : '';

  const hasChoices =
    !item.isShortAnswer &&
    Array.isArray(item.choices) &&
    item.choices.length === 5;
  const isLong =
    hasChoices &&
    item.choices!.some(c => c.length > 22 || c.includes('\\frac'));
  const choicesHtml = hasChoices
    ? `<ol class="csat-choices ${isLong ? 'cols-3' : 'cols-5'}">
        ${item
          .choices!.map(
            (c, i) =>
              `<li><span class="cnum">${CHOICE_CIRCLES[i]}</span><span>${renderTexHtml(c)}</span></li>`
          )
          .join('')}
      </ol>`
    : '';

  const figHtml =
    item.hasFigure && item.imageUrl
      ? `<div class="csat-fig"><img src="${origin}${item.imageUrl}" alt="도형 참고" /></div>`
      : '';

  return `<div class="csat-problem">
    <div class="csat-meta">${formatExamShort(item)}</div>
    <div class="csat-stem">
      <span class="csat-num">${seqNo}.</span>
      <span class="csat-body">${stemHtml}</span>
      <span class="csat-pts">[${item.points}점]</span>
    </div>
    ${boxHtml}
    ${figHtml}
    ${choicesHtml}
  </div>`;
}

function buildPrintDocumentHtml({
  unitTitle,
  seriesLabel,
  items,
  paperSize,
  perPage,
  includeAnswerTable,
  includeSolutions,
  origin,
  headStylesHtml,
}: {
  unitTitle: string;
  seriesLabel: string;
  items: ConceptPastExamItem[];
  paperSize: 'b4' | 'a4';
  perPage: 4 | 2;
  includeAnswerTable: boolean;
  includeSolutions: boolean;
  origin: string;
  headStylesHtml: string;
}): string {
  const pageCssSize = paperSize === 'b4' ? '257mm 364mm' : '210mm 297mm';
  const pageWidthMm = paperSize === 'b4' ? '257mm' : '210mm';
  const pageHeightMm = paperSize === 'b4' ? '364mm' : '297mm';
  const baseFontPt = paperSize === 'b4' ? '10.5pt' : '9.5pt';

  // Split items into pages (max 4 or 2 per page)
  const pages: ConceptPastExamItem[][] = [];
  for (let i = 0; i < items.length; i += perPage) {
    pages.push(items.slice(i, i + perPage));
  }

  const problemPagesHtml = pages
    .map((pageItems, pIdx) => {
      const baseSeq = pIdx * perPage;
      // CSAT reading order: Left column (top -> bottom), then Right column (top -> bottom)
      const half = perPage / 2;
      const leftItems = pageItems.slice(0, half);
      const rightItems = pageItems.slice(half);

      const headerHtml =
        pIdx === 0
          ? `<header class="csat-header-first">
              <div class="csat-header-top">
                <span class="csat-period">제 2 교시</span>
                <div class="csat-title-wrap">
                  <div class="csat-sub">2022 개정 SN 눈으로 이해하는 수학 개념서 · 기출 모의고사</div>
                  <h1 class="csat-main-title">수 학 영 역 <span class="csat-unit-badge">[${seriesLabel}] ${unitTitle}</span></h1>
                </div>
                <div class="csat-student-box">
                  <div><span>성명</span><span class="blank"></span></div>
                  <div><span>점수</span><span class="blank">/ ${items.reduce((s, x) => s + x.points, 0)}</span></div>
                </div>
              </div>
            </header>`
          : `<header class="csat-header-run">
              <span class="run-left">수학 영역 · [${seriesLabel}] ${unitTitle}</span>
              <span class="run-right">SN 수학 개념서 기출 (${paperSize === 'b4' ? '8절지 B4' : 'A4'})</span>
            </header>`;

      return `<section class="csat-page">
        ${headerHtml}
        <div class="csat-columns rows-${half}">
          <div class="csat-col csat-col-left">
            ${leftItems
              .map((it, i) => buildProblemCardHtml(it, baseSeq + i + 1, origin))
              .join('')}
          </div>
          <div class="csat-col csat-col-right">
            ${rightItems
              .map((it, i) =>
                buildProblemCardHtml(it, baseSeq + half + i + 1, origin)
              )
              .join('')}
          </div>
        </div>
        <footer class="csat-footer">- ${pIdx + 1} -</footer>
      </section>`;
    })
    .join('\n');

  // Optional Answer Table page
  const answerTableHtml = includeAnswerTable
    ? `<section class="csat-page csat-extra-page">
        <header class="csat-header-run">
          <span class="run-left">빠른 정답표 · [${seriesLabel}] ${unitTitle}</span>
          <span class="run-right">총 ${items.length}문항</span>
        </header>
        <h2 class="extra-heading">빠른 정답표</h2>
        <table class="ans-table">
          <thead>
            <tr>
              <th>번호</th><th>출제 시험</th><th>배점</th><th>정답</th><th>정답률</th><th>핵심 출제 포인트</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map((it, idx) => {
                const ans = it.isShortAnswer
                  ? it.answer
                  : (ANSWER_CIRCLES[it.answer] ?? it.answer);
                return `<tr>
                  <td class="c bold">${idx + 1}</td>
                  <td>${formatExamShort(it)}</td>
                  <td class="c">${it.points}점</td>
                  <td class="c bold">${ans}</td>
                  <td class="c">${it.correctRate !== null ? `${it.correctRate}%` : '—'}</td>
                  <td>${it.auditNote || ''}</td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </section>`
    : '';

  // Optional Solutions section (2-column compact flow)
  const solutionsHtml = includeSolutions
    ? `<section class="csat-solutions-wrap">
        <header class="csat-header-run" style="margin-bottom: 6mm;">
          <span class="run-left">정답 및 해설 · [${seriesLabel}] ${unitTitle}</span>
          <span class="run-right">총 ${items.length}문항</span>
        </header>
        <div class="sol-grid">
          ${items
            .map((it, idx) => {
              const ans = it.isShortAnswer
                ? it.answer
                : (ANSWER_CIRCLES[it.answer] ?? it.answer);
              const solBody = it.solutionLatex
                ? renderTexHtml(it.solutionLatex)
                : `<p class="sol-fallback"><strong>[핵심 출제 포인트]</strong> ${
                    it.auditNote || '개념서의 핵심 공식을 적용하여 해결합니다.'
                  }</p>`;
              return `<div class="sol-item">
                <div class="sol-head">
                  <span class="sol-no">${idx + 1}번</span>
                  <span class="sol-src">${formatExamShort(it)} (${it.points}점)</span>
                  <span class="sol-ans">정답 ${ans}</span>
                </div>
                <div class="sol-body">${solBody}</div>
              </div>`;
            })
            .join('')}
        </div>
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <title>[${seriesLabel}] ${unitTitle} — 수능형 기출 시험지</title>
  ${headStylesHtml}
  <style>
    @page {
      size: ${pageCssSize};
      margin: 10mm 11mm;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #e7e5e4;
      color: #111;
      font-family: "Batang", "Noto Serif KR", "NanumMyeongjo", Georgia, serif;
      font-size: ${baseFontPt};
      line-height: 1.7;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-toolbar {
      position: sticky;
      top: 0;
      z-index: 999;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #1c1917;
      color: #fafaf9;
      padding: 10px 20px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
    }
    .print-toolbar button {
      background: #fafaf9;
      color: #1c1917;
      border: none;
      padding: 6px 14px;
      font-weight: 700;
      cursor: pointer;
    }
    .print-toolbar button:hover { background: #e7e5e4; }

    .csat-page {
      width: ${pageWidthMm};
      min-height: ${pageHeightMm};
      height: ${pageHeightMm};
      margin: 12px auto;
      padding: 10mm 11mm 9mm;
      background: #fff;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      display: flex;
      flex-direction: column;
      page-break-after: always;
      break-after: page;
    }
    .csat-extra-page {
      height: auto;
      min-height: ${pageHeightMm};
    }
    .csat-header-first {
      border-bottom: 2px solid #111;
      padding-bottom: 4mm;
      margin-bottom: 4mm;
    }
    .csat-header-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6mm;
    }
    .csat-period {
      border: 1.5px solid #111;
      border-radius: 999px;
      padding: 2px 10px;
      font-size: 9pt;
      font-weight: 700;
      white-space: nowrap;
    }
    .csat-title-wrap {
      text-align: center;
      flex: 1;
    }
    .csat-sub {
      font-size: 8.5pt;
      color: #444;
      margin-bottom: 1.5mm;
    }
    .csat-main-title {
      margin: 0;
      font-size: 18pt;
      font-weight: 800;
      letter-spacing: 0.12em;
    }
    .csat-unit-badge {
      display: inline-block;
      margin-left: 6px;
      font-size: 10.5pt;
      font-weight: 700;
      letter-spacing: 0;
      vertical-align: middle;
      color: #333;
    }
    .csat-student-box {
      border: 1px solid #111;
      font-size: 8.5pt;
      min-width: 38mm;
    }
    .csat-student-box > div {
      display: flex;
      justify-content: space-between;
      padding: 2px 6px;
      border-bottom: 1px solid #111;
    }
    .csat-student-box > div:last-child { border-bottom: none; }
    .csat-student-box .blank { min-width: 18mm; text-align: right; color: #555; }

    .csat-header-run {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1.5px solid #111;
      padding-bottom: 2mm;
      margin-bottom: 4mm;
      font-size: 9pt;
      font-weight: 700;
    }
    .run-right { font-weight: 400; color: #555; font-size: 8.5pt; }

    .csat-columns {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0;
      min-height: 0;
    }
    .csat-col {
      display: grid;
      min-height: 0;
    }
    .csat-columns.rows-2 .csat-col {
      grid-template-rows: 1fr 1fr;
    }
    .csat-columns.rows-1 .csat-col {
      grid-template-rows: 1fr;
    }
    .csat-col-left {
      padding-right: 6.5mm;
      border-right: 0.8px solid #333;
    }
    .csat-col-right {
      padding-left: 6.5mm;
    }
    .csat-problem {
      padding-top: 2mm;
      padding-bottom: 4mm;
      overflow: hidden;
      break-inside: avoid;
    }
    .csat-meta {
      font-family: system-ui, sans-serif;
      font-size: 7.5pt;
      color: #666;
      margin-bottom: 1.5mm;
    }
    .csat-stem {
      text-align: justify;
      word-break: keep-all;
    }
    .csat-num {
      font-weight: 800;
      font-size: 1.12em;
      margin-right: 4px;
    }
    .csat-pts {
      margin-left: 4px;
      font-size: 0.92em;
      white-space: nowrap;
    }
    .csat-box {
      position: relative;
      border: 0.9px solid #111;
      padding: 3.5mm 4mm 3mm;
      margin: 3.5mm 0 2mm;
      font-size: 0.95em;
    }
    .csat-box-title {
      position: absolute;
      top: -2.4mm;
      left: 50%;
      transform: translateX(-50%);
      background: #fff;
      padding: 0 3mm;
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 0.2em;
    }
    .csat-box-body p { margin: 0 0 1mm; }
    .csat-box-body p:last-child { margin-bottom: 0; }
    .csat-fig {
      margin: 3mm 0;
      text-align: center;
    }
    .csat-fig img {
      max-width: 92%;
      max-height: 48mm;
      object-fit: contain;
    }
    .csat-choices {
      list-style: none;
      margin: 3.5mm 0 0;
      padding: 0;
      display: grid;
      gap: 1.5mm 3mm;
      font-size: 0.96em;
    }
    .csat-choices.cols-5 { grid-template-columns: repeat(5, 1fr); }
    .csat-choices.cols-3 { grid-template-columns: repeat(3, 1fr); }
    .csat-choices li { display: flex; align-items: baseline; gap: 3px; }
    .csat-choices .cnum { flex-shrink: 0; }

    .csat-footer {
      margin-top: auto;
      padding-top: 2mm;
      border-top: 0.5px solid #aaa;
      text-align: center;
      font-size: 9pt;
      color: #444;
    }

    .extra-heading {
      margin: 0 0 4mm;
      font-size: 13pt;
      font-weight: 800;
    }
    .ans-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9pt;
    }
    .ans-table th, .ans-table td {
      border: 0.6px solid #444;
      padding: 2mm 2.5mm;
    }
    .ans-table th { background: #f5f5f4; font-weight: 700; }
    .ans-table td.c { text-align: center; }
    .ans-table td.bold { font-weight: 700; }

    .csat-solutions-wrap {
      width: ${pageWidthMm};
      margin: 12px auto;
      padding: 10mm 11mm;
      background: #fff;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      page-break-before: always;
      break-before: page;
    }
    .sol-grid {
      column-count: 2;
      column-gap: 10mm;
      column-rule: 0.7px solid #aaa;
    }
    .sol-item {
      break-inside: avoid;
      margin-bottom: 5mm;
      padding-bottom: 3.5mm;
      border-bottom: 0.5px dashed #ccc;
    }
    .sol-head {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 1.5mm;
      font-family: system-ui, sans-serif;
      font-size: 8.5pt;
    }
    .sol-no { font-weight: 800; color: #111; font-size: 9.5pt; }
    .sol-src { color: #555; }
    .sol-ans {
      margin-left: auto;
      font-weight: 800;
      color: #111;
      border: 0.8px solid #111;
      padding: 0 5px;
    }
    .sol-body {
      font-size: 9.2pt;
      line-height: 1.72;
      word-break: keep-all;
    }
    .sol-body p { margin: 0 0 1.5mm; }
    .sol-fallback { color: #444; }
    .katex-display { margin: 0.45em 0 !important; }

    @media print {
      html, body { background: #fff !important; }
      .print-toolbar { display: none !important; }
      .csat-page, .csat-solutions-wrap {
        width: auto;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }
      .csat-page {
        height: calc(${pageHeightMm} - 21mm);
        min-height: calc(${pageHeightMm} - 21mm);
      }
    }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <span>수능형 기출 시험지 미리보기 · ${paperSize === 'b4' ? '8절지 (B4 · 257×364mm)' : 'A4'} · 페이지당 최대 ${perPage}문항 · 총 ${items.length}문항</span>
    <button type="button" onclick="window.print()">인쇄 / PDF 저장</button>
  </div>
  ${problemPagesHtml}
  ${answerTableHtml}
  ${solutionsHtml}
</body>
</html>`;
}

export function ConceptPastExamPrintModal({
  open,
  onClose,
  unitTitle,
  seriesLabel,
  allItems,
  filteredItems,
}: {
  open: boolean;
  onClose: () => void;
  unitTitle: string;
  seriesLabel: string;
  allItems: ConceptPastExamItem[];
  filteredItems: ConceptPastExamItem[];
}) {
  const [scope, setScope] = useState<'filtered' | 'all' | '3' | '4'>(
    'filtered'
  );
  const [paperSize, setPaperSize] = useState<'b4' | 'a4'>('b4');
  const [perPage, setPerPage] = useState<4 | 2>(4);
  const [includeAnswerTable, setIncludeAnswerTable] = useState(true);
  const [includeSolutions, setIncludeSolutions] = useState(false);

  const selectedItems = useMemo(() => {
    if (scope === 'filtered') return filteredItems;
    if (scope === '3') return allItems.filter(i => i.points === 3);
    if (scope === '4') return allItems.filter(i => i.points === 4);
    return allItems;
  }, [scope, allItems, filteredItems]);

  const problemPages = Math.ceil(selectedItems.length / perPage);
  const solCount = selectedItems.filter(i => Boolean(i.solutionLatex)).length;

  if (!open) return null;

  const handlePrint = () => {
    if (selectedItems.length === 0) return;

    // Collect stylesheet links (includes KaTeX CSS!) from current document
    const headStylesHtml = Array.from(
      document.querySelectorAll('link[rel="stylesheet"]')
    )
      .map(el => el.outerHTML)
      .join('\n');

    const html = buildPrintDocumentHtml({
      unitTitle,
      seriesLabel,
      items: selectedItems,
      paperSize,
      perPage,
      includeAnswerTable,
      includeSolutions,
      origin: window.location.origin,
      headStylesHtml,
    });

    const win = window.open('', '_blank', 'width=1100,height=900');
    if (!win) {
      alert('팝업 차단을 해제해 주시면 수능형 인쇄 미리보기 창이 열립니다.');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 550);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="수능형 시험지 인쇄 설정"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="모달 닫기"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full max-w-md border border-stone-300 bg-[#faf9f5] text-stone-900 shadow-2xl dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100">
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-3.5 dark:border-stone-800 dark:bg-stone-950">
          <div>
            <p className="font-mono text-[11px] text-stone-500">
              CSAT EXAM SHEET PRINT
            </p>
            <h3 className="font-serif text-base font-bold">
              수능형 조판 인쇄 설정
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4 text-xs">
          {/* Scope */}
          <div>
            <p className="mb-1.5 font-semibold text-stone-800 dark:text-stone-200">
              인쇄할 문항 범위
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  {
                    id: 'filtered',
                    label: `현재 필터 문항 (${filteredItems.length})`,
                  },
                  { id: 'all', label: `단원 전체 (${allItems.length})` },
                  {
                    id: '3',
                    label: `3점만 (${allItems.filter(i => i.points === 3).length})`,
                  },
                  {
                    id: '4',
                    label: `4점만 (${allItems.filter(i => i.points === 4).length})`,
                  },
                ] as const
              ).map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScope(opt.id)}
                  className={`border px-2.5 py-2 text-left transition ${
                    scope === opt.id
                      ? 'border-stone-900 bg-stone-900 font-semibold text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Paper Size */}
          <div>
            <p className="mb-1.5 font-semibold text-stone-800 dark:text-stone-200">
              용지 크기
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPaperSize('b4')}
                className={`border px-3 py-2 text-left transition ${
                  paperSize === 'b4'
                    ? 'border-stone-900 bg-stone-900 font-semibold text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                    : 'border-stone-300 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                }`}
              >
                8절지 (B4 · 수능 규격)
                <span className="block font-mono text-[10px] opacity-75">
                  257 × 364 mm
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPaperSize('a4')}
                className={`border px-3 py-2 text-left transition ${
                  paperSize === 'a4'
                    ? 'border-stone-900 bg-stone-900 font-semibold text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                    : 'border-stone-300 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                }`}
              >
                A4 (일반 프린터)
                <span className="block font-mono text-[10px] opacity-75">
                  210 × 297 mm
                </span>
              </button>
            </div>
          </div>

          {/* Problems per page */}
          <div>
            <p className="mb-1.5 font-semibold text-stone-800 dark:text-stone-200">
              페이지당 배치 (2단 조판)
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPerPage(4)}
                className={`border px-3 py-2 text-left transition ${
                  perPage === 4
                    ? 'border-stone-900 bg-stone-900 font-semibold text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                    : 'border-stone-300 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                }`}
              >
                최대 4문항 (기본)
                <span className="block text-[10px] opacity-75">
                  좌 2문항 · 우 2문항
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPerPage(2)}
                className={`border px-3 py-2 text-left transition ${
                  perPage === 2
                    ? 'border-stone-900 bg-stone-900 font-semibold text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950'
                    : 'border-stone-300 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                }`}
              >
                최대 2문항 (여백 넓게)
                <span className="block text-[10px] opacity-75">
                  좌 1문항 · 우 1문항
                </span>
              </button>
            </div>
          </div>

          {/* Extras */}
          <div className="space-y-2 border-t border-stone-200 pt-3 dark:border-stone-800">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeAnswerTable}
                onChange={e => setIncludeAnswerTable(e.target.checked)}
                className="h-3.5 w-3.5 accent-stone-900"
              />
              <span className="font-medium">
                빠른 정답표 포함 (시험지 마지막 쪽)
              </span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeSolutions}
                onChange={e => setIncludeSolutions(e.target.checked)}
                className="h-3.5 w-3.5 accent-stone-900"
              />
              <span className="font-medium">
                해설지 함께 인쇄 (2단 해설지 별도 쪽)
                {solCount > 0 && (
                  <span className="ml-1 font-mono text-[11px] text-stone-500">
                    (상세 해설 {solCount}/{selectedItems.length})
                  </span>
                )}
              </span>
            </label>
          </div>

          {/* Preview summary */}
          <div className="border border-stone-200 bg-white px-3 py-2.5 font-mono text-[11px] text-stone-600 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-400">
            인쇄 구성: 문제지 {problemPages}쪽
            {includeAnswerTable ? ' + 정답표 1쪽' : ''}
            {includeSolutions ? ' + 해설지' : ''} · 총 {selectedItems.length}
            문항
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-stone-200 bg-white px-5 py-3 dark:border-stone-800 dark:bg-stone-950">
          <button
            type="button"
            onClick={onClose}
            className="border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-600 hover:border-stone-900 hover:text-stone-950 dark:border-stone-700 dark:text-stone-300"
          >
            취소
          </button>
          <button
            type="button"
            disabled={selectedItems.length === 0}
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 border border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-700 disabled:opacity-40 dark:border-stone-200 dark:bg-stone-200 dark:text-stone-950"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>시험지 열기 · 인쇄</span>
          </button>
        </div>
      </div>
    </div>
  );
}
