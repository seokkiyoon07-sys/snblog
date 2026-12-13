#!/usr/bin/env node
/**
 * data/concepts/*.json 의 각 단원별 hook.svg 를
 * Tufte CSS / LaTeX.css 스타일의 담백한 종이·잉크 톤 썸네일(1200x630)로 생성한다.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLOG_ROOT = path.resolve(__dirname, '..');

const CONCEPTS_DIR = path.join(BLOG_ROOT, 'data', 'concepts');
const OUTPUT_DIR = path.join(BLOG_ROOT, 'public', 'thumbnails', 'concepts');

const SERIES_LABELS = {
  중학수학: '중학수학',
  공통수학1: '공통수학1',
  공통수학2: '공통수학2',
  대수: '대수',
  미적분: '미적분Ⅰ',
  확통: '확률과 통계',
  통합사회1: '통합사회1',
  통합사회2: '통합사회2',
  통합과학1: '통합과학1',
  통합과학2: '통합과학2',
};

function escapeXml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripTagsAndMath(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, '$1$2')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const COLOR_MAP = {
  '#111318': '#1a1917', '#0f172a': '#1a1917', '#18181b': '#1a1917',
  '#27272a': '#2c2a26', '#3f3f46': '#44413c', '#52525b': '#4f4c46',
  '#71717a': '#6e6a62', '#94a3b8': '#8f8b82', '#a1a1aa': '#9a968e',
  '#d4d4d8': '#d6d2c9', '#e4e4e7': '#dedad2', '#f1f5f9': '#f4f2ec',
  '#f4f4f5': '#f5f3ed', '#f8f9fb': '#f7f5f0', '#fafafa': '#f9f7f2',
  '#2563eb': '#2b4560', '#1d4ed8': '#243b53', '#1e3a8a': '#1d3145',
  '#1e40af': '#1d3145', '#3b82f6': '#3b5875', '#60a5fa': '#7a95b0',
  '#93c5fd': '#a8bccf', '#bfdbfe': '#c5d3e0', '#dbeafe': '#e6ecf2',
  '#eff4ff': '#f2f5f8', '#eff6ff': '#f2f5f8', '#f8faff': '#f7f9fb',
  '#dc2626': '#8c3b32', '#b91c1c': '#7a3129', '#991b1b': '#6b2a23',
  '#ef4444': '#9c4a40', '#f87171': '#b8766e', '#fca5a5': '#d4ada8',
  '#fecaca': '#e2c7c3', '#fee2e2': '#f0e2e0', '#fef2f2': '#f8f2f1',
  '#16a34a': '#2f5241', '#15803d': '#2a4a3a', '#14532d': '#1f3b2e',
  '#166534': '#244234', '#059669': '#2f5241', '#047857': '#274738',
  '#22c55e': '#4d7360', '#86efac': '#b2c7bc', '#bbf7d0': '#d2e0d8',
  '#dcfce7': '#e8efeb', '#ecfdf5': '#f2f6f4', '#f0fdf4': '#f2f6f4',
  '#d97706': '#7c5c2b', '#b45309': '#6e5024', '#92400e': '#5e441e',
  '#f59e0b': '#8f6c36', '#fcd34d': '#d6c39c', '#fde68a': '#e4d6b8',
  '#fef3c7': '#f5f0e3', '#fffbeb': '#faf7ef', '#7c3aed': '#4b4363',
  '#6d28d9': '#403857', '#5b21b6': '#362f4a', '#8b5cf6': '#5f567a',
  '#c4b5fd': '#bab4cc', '#ddd6fe': '#d5d0e3', '#ede9fe': '#eae7f2',
  '#f5f3ff': '#f4f2f8',
  '#db2777': '#7d3a50', '#be185d': '#6b2f43', '#9d174d': '#592537',
  '#831843': '#4d1f30', '#f9a8d4': '#d6b4c0', '#fbcfe8': '#e6cfd7',
  '#fdf2f8': '#f7f1f3',
};

function cleanSvgLatexForImg(rawSvg) {
  return rawSvg.replace(/\$([^$]+)\$/g, (_, tex) =>
    tex
      .replace(/\\frac\{1\}\{2\}/g, '½')
      .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
      .replace(/\\alpha/g, 'α')
      .replace(/\\beta/g, 'β')
      .replace(/\\gamma/g, 'γ')
      .replace(/\\theta/g, 'θ')
      .replace(/\\triangle\s*/g, '△')
      .replace(/\\cdot/g, '·')
      .replace(/\\;/g, ' ')
      .replace(/\^\\circ/g, '°')
      .replace(/\^2/g, '²')
      .replace(/\^3/g, '³')
      .replace(/[{}]/g, '')
      .trim()
  );
}

function toEditorialSvg(rawSvg) {
  if (!rawSvg) return '';
  return cleanSvgLatexForImg(rawSvg)
    .replace(/#[0-9a-fA-F]{6}\b/g, hex => COLOR_MAP[hex.toLowerCase()] ?? hex)
    .replace(/\brx="(\d+(?:\.\d+)?)"/g, (full, val) => {
      const n = Number(val);
      return !Number.isNaN(n) && n >= 6 && n <= 16 ? 'rx="2"' : full;
    })
    .replace(/\s+filter="url\(#[^"]*shadow[^"]*\)"/gi, '');
}

function extractInnerSvg(rawSvg) {
  if (!rawSvg) return null;
  const styled = toEditorialSvg(rawSvg);
  const openMatch = styled.match(/<svg\b([^>]*)>/i);
  const closeIdx = styled.lastIndexOf('</svg>');
  if (!openMatch || closeIdx === -1) return null;

  const attrs = openMatch[1];
  const vbMatch = attrs.match(/viewBox\s*=\s*["']([^"']+)["']/i);
  const viewBox = vbMatch ? vbMatch[1].trim() : '0 0 640 220';
  const inner = styled.slice(openMatch.index + openMatch[0].length, closeIdx);
  return { viewBox, inner };
}

function buildThumbnailSvg(unit) {
  const seriesLabel = SERIES_LABELS[unit.series] || unit.series;
  const unitNoStr = String(unit.unit_no).padStart(2, '0');
  const title = unit.unit_name || '';
  const titleFontSize = title.length > 16 ? 38 : title.length > 12 ? 42 : 46;

  const rawVisualSvg =
    unit.hook?.svg || (unit.sections || []).find(s => s.svg)?.svg || '';
  const embedded = extractInnerSvg(rawVisualSvg);

  const subtitleClean = stripTagsAndMath(unit.subtitle || '');
  const subtitleTrimmed =
    subtitleClean.length > 54
      ? `${subtitleClean.slice(0, 53)}…`
      : subtitleClean;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="${escapeXml(`${seriesLabel} ${unitNoStr}단원 ${title}`)}">
  <defs>
    <clipPath id="thumb-stage-clip">
      <rect x="52" y="180" width="1096" height="402"/>
    </clipPath>
  </defs>

  <!-- Warm Archival Paper Background -->
  <rect width="1200" height="630" fill="#f9f7f2"/>

  <!-- Top & Bottom Booktabs Hairline Rules -->
  <line x1="52" y1="36" x2="1148" y2="36" stroke="#1c1b18" stroke-width="2"/>
  <line x1="52" y1="162" x2="1148" y2="162" stroke="#d6d3cb" stroke-width="1"/>
  <line x1="52" y1="598" x2="1148" y2="598" stroke="#1c1b18" stroke-width="1.5"/>

  <!-- Editorial Typography -->
  <g font-family="'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif">
    <text x="52" y="66" font-size="16" font-weight="600" fill="#57534e">${escapeXml(`${seriesLabel} · ${unitNoStr}단원`)}</text>
    <text x="1148" y="66" text-anchor="end" font-family="'Geist Mono','Consolas',monospace" font-size="15" font-weight="500" fill="#78716c">§ ${unitNoStr}</text>

    <text x="52" y="118" font-family="Georgia,'Batang','Malgun Gothic',serif" font-size="${titleFontSize}" font-weight="700" letter-spacing="-0.6" fill="#141413">${escapeXml(title)}</text>
    <text x="52" y="148" font-size="17" font-weight="400" fill="#57534e">${escapeXml(subtitleTrimmed)}</text>
  </g>

  <!-- Clean Paper Figure Frame -->
  <rect x="52" y="180" width="1096" height="402" fill="#ffffff" stroke="#e5e2db" stroke-width="1"/>

  <!-- Embedded Unit Figure SVG -->
  <g clip-path="url(#thumb-stage-clip)">
    ${
      embedded
        ? `<svg x="76" y="196" width="1048" height="370" viewBox="${escapeXml(embedded.viewBox)}" preserveAspectRatio="xMidYMid meet">${embedded.inner}</svg>`
        : ''
    }
  </g>
</svg>
`;
}

if (!fs.existsSync(CONCEPTS_DIR)) {
  console.error(`[build-concept-thumbnails] 폴더 없음: ${CONCEPTS_DIR}`);
  process.exit(1);
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const files = fs
  .readdirSync(CONCEPTS_DIR)
  .filter(f => f.endsWith('.json'))
  .sort();

let count = 0;
for (const file of files) {
  const unit = JSON.parse(
    fs.readFileSync(path.join(CONCEPTS_DIR, file), 'utf-8')
  );
  const svg = buildThumbnailSvg(unit);
  const outPath = path.join(OUTPUT_DIR, `${unit.slug}.svg`);
  fs.writeFileSync(outPath, svg, 'utf-8');
  count += 1;
}

console.log(
  `[build-concept-thumbnails] 완료: ${count}개 썸네일 생성 → ${OUTPUT_DIR}`
);
