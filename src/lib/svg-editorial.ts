import katex from 'katex';

/**
 * AI 원색 팔레트로 그려진 개념서 SVG를 Tufte / LaTeX TikZ 출판 도판 톤으로 정규화하고,
 * 인라인 SVG 내부의 숫자·수학 문자·수식을 KaTeX(LaTeX)로 렌더링한다.
 */

const COLOR_MAP: Record<string, string> = {
  // Neutral ink & warm paper
  '#111318': '#1a1917',
  '#0f172a': '#1a1917',
  '#18181b': '#1a1917',
  '#27272a': '#2c2a26',
  '#3f3f46': '#44413c',
  '#52525b': '#4f4c46',
  '#71717a': '#6e6a62',
  '#94a3b8': '#8f8b82',
  '#a1a1aa': '#9a968e',
  '#d4d4d8': '#d6d2c9',
  '#e4e4e7': '#dedad2',
  '#f1f5f9': '#f4f2ec',
  '#f4f4f5': '#f5f3ed',
  '#f8f9fb': '#f7f5f0',
  '#fafafa': '#f9f7f2',

  // Primary Blue -> Muted Prussian Slate Ink
  '#2563eb': '#2b4560',
  '#1d4ed8': '#243b53',
  '#1e3a8a': '#1d3145',
  '#1e40af': '#1d3145',
  '#3b82f6': '#3b5875',
  '#60a5fa': '#7a95b0',
  '#93c5fd': '#a8bccf',
  '#bfdbfe': '#c5d3e0',
  '#dbeafe': '#e6ecf2',
  '#eff4ff': '#f2f5f8',
  '#eff6ff': '#f2f5f8',
  '#f8faff': '#f7f9fb',

  // Red -> Muted Terracotta / Crimson Ink
  '#dc2626': '#8c3b32',
  '#b91c1c': '#7a3129',
  '#991b1b': '#6b2a23',
  '#ef4444': '#9c4a40',
  '#f87171': '#b8766e',
  // Rose / Pink -> Muted Burgundy Paper Ink
  '#db2777': '#7d3a50',
  '#be185d': '#6b2f43',
  '#9d174d': '#592537',
  '#831843': '#4d1f30',
  '#f9a8d4': '#d6b4c0',
  '#fbcfe8': '#e6cfd7',
  '#fdf2f8': '#f7f1f3',
  '#fca5a5': '#d4ada8',
  '#fecaca': '#e2c7c3',
  '#fee2e2': '#f0e2e0',
  '#fef2f2': '#f8f2f1',

  // Green -> Muted Sage / Archival Forest Ink
  '#16a34a': '#2f5241',
  '#15803d': '#2a4a3a',
  '#14532d': '#1f3b2e',
  '#166534': '#244234',
  '#059669': '#2f5241',
  '#047857': '#274738',
  '#22c55e': '#4d7360',
  '#86efac': '#b2c7bc',
  '#bbf7d0': '#d2e0d8',
  '#dcfce7': '#e8efeb',
  '#ecfdf5': '#f2f6f4',
  '#f0fdf4': '#f2f6f4',

  // Amber / Yellow -> Muted Ochre Ink
  '#d97706': '#7c5c2b',
  '#b45309': '#6e5024',
  '#92400e': '#5e441e',
  '#f59e0b': '#8f6c36',
  '#fcd34d': '#d6c39c',
  '#fde68a': '#e4d6b8',
  '#fef3c7': '#f5f0e3',
  '#fffbeb': '#faf7ef',

  // Violet / Purple -> Muted Slate Plum Ink
  '#7c3aed': '#4b4363',
  '#6d28d9': '#403857',
  '#5b21b6': '#362f4a',
  '#8b5cf6': '#5f567a',
  '#c4b5fd': '#bab4cc',
  '#ddd6fe': '#d5d0e3',
  '#ede9fe': '#eae7f2',
  '#f5f3ff': '#f4f2f8',
};

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function normalizeUnicodeToTex(expr: string): string {
  return expr
    .replace(/−/g, '-')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/·/g, '\\cdot ')
    .replace(/±/g, '\\pm ')
    .replace(/≤/g, '\\le ')
    .replace(/≥/g, '\\ge ')
    .replace(/≠/g, '\\neq ')
    .replace(/∞/g, '\\infty ')
    .replace(/°/g, '^\\circ ')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/½/g, '\\frac{1}{2}')
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/γ/g, '\\gamma ')
    .replace(/θ/g, '\\theta ')
    .replace(/π/g, '\\pi ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/△/g, '\\triangle ')
    .replace(/∠/g, '\\angle ')
    .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
    .replace(/√([0-9]+|[a-zA-Z])/g, '\\sqrt{$1}')
    .replace(/\b(sin|cos|tan|log|ln)\b/g, '\\$1 ');
}

function renderKatexInline(tex: string): string {
  try {
    return katex.renderToString(normalizeUnicodeToTex(tex), {
      displayMode: false,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return escapeHtml(tex);
  }
}

/**
 * SVG <text> 내부 문자열에서:
 * 1) 명시적 $...$ 수식 → KaTeX
 * 2) $...$가 없더라도 수학 숫자·변수·수식 조각 → KaTeX
 * 순수 한글 설명이나 영문 단어(STEP, SSS, SAS 등)는 일반 텍스트 유지
 */
function renderMixedTextToHtml(rawText: string): {
  html: string;
  hasMath: boolean;
} {
  const decoded = decodeXmlEntities(rawText).trim();
  if (!decoded) return { html: '', hasMath: false };

  // Case 1: Explicit $...$ math present
  if (/\$[^$]+\$/.test(decoded)) {
    const html = decoded
      .split(/(\$[^$]+\$)/g)
      .map((part, idx) => {
        if (idx % 2 === 1) {
          return renderKatexInline(part.slice(1, -1));
        }
        return escapeHtml(part);
      })
      .join('');
    return { html, hasMath: true };
  }

  // Case 2: Whole text is a pure math expression (no Hangul, no multi-letter English words except trig/log)
  const hasHangul = /[가-힣]/.test(decoded);
  const nonMathWord =
    /\b(?!sin\b|cos\b|tan\b|log\b|ln\b|lim\b|max\b|min\b)[A-Za-z]{3,}\b/.test(
      decoded
    );

  if (!hasHangul && !nonMathWord) {
    // Pure math token/formula (e.g., "1", "√2", "30°", "c cos θ", "a² + b² = c²", "x = -b/(2a)", "O", "A")
    if (/[0-9a-zA-ZαβγθπΔ√²³½°]/.test(decoded)) {
      return { html: renderKatexInline(decoded), hasMath: true };
    }
  }

  // Case 3: Mixed Korean + math tokens (e.g., "기울기 a = Δy / Δx", "원주각 = ½ 중심각", "현의 절반 = √(R² − d²)")
  if (hasHangul) {
    // Match math runs containing formulas, numbers with degrees/roots, or single standalone math vars
    const mathTokenRe =
      /(?:[A-Za-zαβγθπΔ△∠√½0-9][A-Za-z0-9αβγθπΔ√²³½°+\-−×÷·=<>≤≥≠:/().,\s]*[A-Za-z0-9αβγθπ²³°)]|[αβγθπ]|√[0-9a-zA-Z]+|\b[0-9]+(?:\.[0-9]+)?°?|\b[a-zA-Z]\b(?![A-Za-z]))/g;

    let changed = false;
    let lastIndex = 0;
    let out = '';

    for (const match of decoded.matchAll(mathTokenRe)) {
      const token = match[0];
      const idx = match.index ?? 0;
      const trimmed = token.trim();

      // Skip plain English acronyms like SSS, SAS, ASA, RHS, RHA, STEP, AA
      if (
        !trimmed ||
        /^(?:SSS|SAS|ASA|RHS|RHA|AA|STEP|TIP|AHA|OK|VS|vs)$/.test(trimmed) ||
        /^[A-Za-z]{3,}$/.test(trimmed)
      ) {
        continue;
      }

      // Skip bullet numbering like "1." or "2." at the start of Korean label
      if (/^[0-9]+\.$/.test(trimmed)) {
        continue;
      }

      const leadSpace = token.match(/^\s*/)?.[0] ?? '';
      const trailSpace = token.match(/\s*$/)?.[0] ?? '';

      out += escapeHtml(decoded.slice(lastIndex, idx));
      out +=
        escapeHtml(leadSpace) +
        renderKatexInline(trimmed) +
        escapeHtml(trailSpace);
      lastIndex = idx + token.length;
      changed = true;
    }

    if (changed) {
      out += escapeHtml(decoded.slice(lastIndex));
      return { html: out, hasMath: true };
    }
  }

  return { html: escapeHtml(decoded), hasMath: false };
}

function getAttr(attrs: string, name: string): string | null {
  const re = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i');
  const m = attrs.match(re);
  return m ? m[1] : null;
}

function renderSvgMathWithKatex(svg: string): string {
  // Only replace simple <text ...>...</text> without nested tags or rotate transform
  return svg.replace(
    /<text\b([^>]*)>([^<]+)<\/text>/g,
    (full, attrs: string, innerText: string) => {
      if (/\btransform\s*=/.test(attrs)) return full;

      const xStr = getAttr(attrs, 'x');
      const yStr = getAttr(attrs, 'y');
      if (xStr === null || yStr === null) return full;

      const x = Number.parseFloat(xStr);
      const y = Number.parseFloat(yStr);
      if (Number.isNaN(x) || Number.isNaN(y)) return full;

      const { html, hasMath } = renderMixedTextToHtml(innerText);
      if (!hasMath) return full;

      const fontSize =
        Number.parseFloat(getAttr(attrs, 'font-size') ?? '12') || 12;
      const fill = getAttr(attrs, 'fill') ?? '#1a1917';
      const fontWeight = getAttr(attrs, 'font-weight') ?? '600';
      const anchor = getAttr(attrs, 'text-anchor') ?? 'start';

      const boxW = 280;
      const boxH = Math.max(26, Math.round(fontSize * 2.2));
      const foX =
        anchor === 'middle' ? x - boxW / 2 : anchor === 'end' ? x - boxW : x;
      const foY = y - fontSize * 1.32;
      const justify =
        anchor === 'middle'
          ? 'center'
          : anchor === 'end'
            ? 'flex-end'
            : 'flex-start';

      return `<foreignObject x="${foX.toFixed(1)}" y="${foY.toFixed(1)}" width="${boxW}" height="${boxH}" style="overflow:visible;pointer-events:none;"><div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;align-items:center;justify-content:${justify};font-size:${fontSize}px;font-weight:${fontWeight};color:${fill};line-height:1.15;white-space:nowrap;font-family:'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif;"><span>${html}</span></div></foreignObject>`;
    }
  );
}

export function toEditorialSvg(rawSvg: string, renderMath = true): string {
  if (!rawSvg) return '';

  let out = rawSvg;

  // 1. Remap bright Tailwind hex colors to muted archival print ink palette
  out = out.replace(/#[0-9a-fA-F]{6}\b/g, hex => {
    const lower = hex.toLowerCase();
    return COLOR_MAP[lower] ?? hex;
  });

  // 2. Soften overly bubbly AI pill rectangles (rx >= 6) into crisp editorial corners (rx="2")
  out = out.replace(/\brx="(\d+(?:\.\d+)?)"/g, (full, val: string) => {
    const n = Number(val);
    if (!Number.isNaN(n) && n >= 6 && n <= 16) {
      return 'rx="2"';
    }
    return full;
  });

  // 3. Remove heavy SVG drop-shadow filters
  out = out.replace(/\s+filter="url\(#[^"]*shadow[^"]*\)"/gi, '');

  // 4. Render numbers & math symbols inside inline SVG with KaTeX
  if (renderMath) {
    out = renderSvgMathWithKatex(out);
  }

  return out;
}
