'use client';

import { useMemo } from 'react';
import katex from 'katex';

function normalizeTex(expr: string): string {
  return expr
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/′/g, "'")
    .replace(/≤/g, '\\le ')
    .replace(/≥/g, '\\ge ')
    .replace(/≠/g, '\\neq ')
    .replace(/→/g, '\\to ')
    .replace(/∞/g, '\\infty ')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/±/g, '\\pm ')
    .replace(/−/g, '-')
    .replace(/·/g, '\\cdot ')
    .replace(/∫/g, '\\int ')
    .replace(/∑/g, '\\sum ')
    .replace(/π/g, '\\pi ')
    .replace(/∠/g, '\\angle ')
    .replace(/△/g, '\\triangle ')
    .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
    .replace(/√([0-9]+|[a-zA-Z])/g, '\\sqrt{$1}')
    .replace(/(?<!\\)\blim(?=\s*_)/g, '\\lim');
}

function wrapBareOcrMath(html: string): string {
  return html
    .split(/(<[^>]+>|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g)
    .map((seg, idx) => {
      if (idx % 2 === 1) return seg;
      return seg.replace(
        /\{([a-zA-Z]\s*\|\s*[^}<>\n]{2,40})\}/g,
        (_, inner: string) => `$\\{${inner.replace(/\|/g, '\\mid ')}\\}$`
      );
    })
    .join('');
}

function renderLatexInHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  if (rawHtml.includes('class="katex"')) return rawHtml;

  let out = wrapBareOcrMath(rawHtml);

  // Display math: $$...$$ and \[...\]
  out = out.replace(
    /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g,
    (full, expr1: string, expr2: string) => {
      const expr = expr1 ?? expr2;
      try {
        return katex.renderToString(normalizeTex(expr), {
          displayMode: true,
          throwOnError: false,
        });
      } catch {
        return full;
      }
    }
  );

  // Inline math: \(...\)
  out = out.replace(/\\\(([\s\S]+?)\\\)/g, (full, expr: string) => {
    try {
      return katex.renderToString(normalizeTex(expr), {
        displayMode: false,
        throwOnError: false,
      });
    } catch {
      return full;
    }
  });

  // Inline math: $...$
  out = out.replace(/(?<!\\)\$([^$\n]+?)\$/g, (full: string, expr: string) => {
    if (/<\/?[a-zA-Z][^>]*>/.test(expr)) return full;
    const hasMathSignal = /[=<>≤≥≠+\-*/^_\\a-zA-Z()[\]{}|]|&lt;|&gt;/.test(
      expr
    );
    if (/^\d[\d,]*\s+[A-Za-z가-힣]/.test(expr) && !hasMathSignal) return full;
    try {
      return katex.renderToString(normalizeTex(expr), {
        displayMode: false,
        throwOnError: false,
      });
    } catch {
      return full;
    }
  });

  return out;
}

export function ConceptMathHtml({
  html,
  className = '',
  as = 'div',
}: {
  html: string;
  className?: string;
  as?: 'div' | 'span';
}) {
  const rendered = useMemo(() => renderLatexInHtml(html), [html]);

  if (as === 'span') {
    return (
      <span
        className={`concept-math-inline ${className}`}
        dangerouslySetInnerHTML={{ __html: rendered }}
      />
    );
  }
  return (
    <div
      className={`concept-math-block break-keep ${className}`}
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  );
}
