import { loadPostContent } from '@/lib/post-content';

// SNarGPT 업데이트 노트 썸네일. 타임라인 본문에서 최신 3개 날짜와
// 각 날짜의 첫 배지를 읽어 그리므로, 날짜를 추가하면 썸네일도 바뀐다.
export const dynamic = 'force-static';

const BADGE_COLORS: Record<string, string> = {
  추가: '#a855f7',
  개선: '#7e22ce',
  수정: '#6366f1',
};

function latestEntries(count: number) {
  const content = loadPostContent('snargpt-development-2026', 'startup');
  return content
    .split('class="sn-update-entry"')
    .slice(1)
    .map(chunk => ({
      date: chunk.match(/<time datetime="\d{4}-(\d{2})-(\d{2})">/),
      badge: chunk.match(/class="sn-update-badge[^"]*">([^<]+)</)?.[1] ?? '',
    }))
    .filter(entry => entry.date)
    .map(entry => ({
      key: `${entry.date![1]}${entry.date![2]}`,
      label: `${entry.date![1]}.${entry.date![2]}`,
      badge: entry.badge,
    }))
    .sort((a, b) => b.key.localeCompare(a.key))
    .slice(0, count);
}

function timelineItem(
  entry: { label: string; badge: string },
  index: number
): string {
  const y = 186 + index * 143;
  const highlight = index === 0;
  const color = BADGE_COLORS[entry.badge] ?? '#7e22ce';
  return `
    <rect x="838" y="${y}" width="212" height="58" rx="12" fill="${highlight ? '#1c1338' : '#181030'}" stroke="${highlight ? '#3e286e' : '#35225c'}" stroke-width="${highlight ? 2 : 1.8}"/>
    <rect x="854" y="${y + 16}" width="62" height="26" rx="6" fill="${color}"/>
    <text x="885" y="${y + 35}" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="800" letter-spacing="-0.5">${entry.badge}</text>
    <text x="934" y="${y + 37}" fill="${highlight ? '#f3e8ff' : '#b8a9d9'}" font-size="24" font-weight="700">${entry.label}</text>`;
}

export function GET() {
  const entries = latestEntries(3);
  const dots = [
    '<circle cx="806" cy="214" r="12" fill="#c084fc"/>\n    <circle cx="806" cy="214" r="5" fill="#0b0816"/>',
    '<circle cx="806" cy="357" r="10" fill="#7e22ce"/>',
    '<circle cx="806" cy="500" r="10" fill="#6366f1"/>',
  ].slice(0, entries.length);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#c084fc"/>
      <stop offset="100%" stop-color="#9333ea"/>
    </linearGradient>
    <linearGradient id="bgGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#181033"/>
      <stop offset="100%" stop-color="#0b0816"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bgGlow)"/>
  <rect x="720" y="0" width="480" height="630" fill="#120c24"/>
  <g font-family="Pretendard, -apple-system, BlinkMacSystemFont, 'Inter', 'Noto Sans KR', 'Malgun Gothic', sans-serif">
    <text x="150" y="104" fill="#c084fc" font-size="21" font-weight="700" letter-spacing="4.5">SNarGPT ENGINEERING</text>
    <text x="1050" y="104" text-anchor="end" fill="#c084fc" font-size="21" font-weight="700" letter-spacing="4.5">UPDATE NOTE</text>
    <line x1="150" y1="128" x2="1050" y2="128" stroke="#2d1f4d" stroke-width="2"/>
    <text x="146" y="262" fill="#ffffff" font-size="88" font-weight="800" letter-spacing="-1">SNarGPT</text>
    <text x="146" y="370" fill="#f8fafc" font-size="88" font-weight="800" letter-spacing="-1.5">업데이트 노트</text>
    <rect x="150" y="404" width="128" height="8" rx="4" fill="url(#purpleGradient)"/>
    <text x="150" y="472" fill="#b8a9d9" font-size="29" font-weight="500" letter-spacing="-0.5">날짜별로 기록하는 학습 AI의 변화</text>
    <line x1="806" y1="196" x2="806" y2="516" stroke="#37265e" stroke-width="3"/>
    ${dots.join('\n    ')}
    ${entries.map(timelineItem).join('')}
  </g>
</svg>`;

  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
}
