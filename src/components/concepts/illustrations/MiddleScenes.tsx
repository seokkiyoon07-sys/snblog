'use client';
import { useState } from 'react';
import styles from './MiddleScenes.module.css';

export function GoalAngle() {
  const [distance, move] = useState(300);
  const best = Math.sqrt(180 * 100);
  const x = 565 - distance;
  const theta =
    ((Math.atan(180 / distance) - Math.atan(100 / distance)) * 180) / Math.PI;
  return (
    <figure className={styles.pitch} aria-label="골문을 보는 각도">
      <svg
        viewBox="0 0 640 396"
        role="img"
        aria-label={'골문을 바라보는 각도 ' + theta.toFixed(2) + '도'}
      >
        <rect width="640" height="396" fill="#166749" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={i * 100} width="50" height="396" fill="#218152" />
        ))}
        <path
          d="M0 16H565V368H0 M565 58H396V326H565 M565 108H504V276H565 M396 132Q330 192 396 252"
          stroke="#d3ffddd6"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M565 152H602V232H565 M577 152V232M589 152V232 M565 172H602 M565 192H602 M565 212H602"
          stroke="white"
          strokeWidth="3"
          fill="#123d3c66"
        />
        <circle
          cx={565 - best}
          cy="192"
          r="140"
          stroke="#8af5ff"
          strokeDasharray="8 6"
          strokeWidth="3"
          fill="#52dce919"
        />
        <path
          d={'M' + x + ' 332 L565 152V232Z'}
          fill="#ffdf5370"
          stroke="#ffdd6e"
          strokeWidth="3"
        />
        <path
          d="M35 332H565"
          stroke="#fff"
          strokeDasharray="8 8"
          strokeWidth="3"
        />
        {[152, 232].map((v, i) => (
          <g key={v}>
            <circle cx="565" cy={v} r="6" fill="white" />
            <text x="610" y={v + 6}>
              {'AB'[i]}
            </text>
          </g>
        ))}
        <circle
          cx={565 - best}
          cy="332"
          r="9"
          stroke="#8af5ff"
          strokeWidth="4"
          fill="#134958"
        />
        <g transform={'translate(' + x + ' 332)'}>
          <ellipse rx="22" ry="11" fill="#04231b77" />
          <path
            d="M-17 0 Q-15 -19 0 -12 Q16 -24 17 -1L8 8H-9Z"
            fill="#ff632c"
            stroke="#ffcba2"
            strokeWidth="2"
          />
          <circle r="9" cy="-11" fill="#38281e" />
          <circle cx="13" cy="-14" r="7" fill="white" />
          <circle cx="13" cy="-14" r="3" fill="#334" />
        </g>
        <rect x="22" y="36" width="184" height="64" rx="12" fill="#062c29" />
        <text x="42" y="77" fontSize="27" fill="#ffe978">
          ∠APB {theta.toFixed(2)}°
        </text>
      </svg>
      <figcaption>
        <div>
          <label>
            선수 위치
            <input
              type="range"
              min="15"
              max="510"
              value={525 - distance}
              onChange={e => move(525 - e.target.valueAsNumber)}
            />
          </label>
          <button type="button" onClick={() => move(best)}>
            접점으로 이동
          </button>
        </div>
        <p>
          {Math.abs(distance - best) < 0.5
            ? '하늘색 원과 달리는 선이 딱 한 점에서 만나요. 이 지점에서 두 골포스트 사이가 가장 넓게 보여요.'
            : '선수를 오른쪽으로 옮겨 보세요. 골문에 가까워져도 어느 순간부터 노란 각이 오히려 작아져요.'}
        </p>
      </figcaption>
    </figure>
  );
}

type Pair = [number, number];
const towns: Pair[] = [
  [224, 48],
  [118, 326],
  [522, 326],
];
function distance(a: Pair, b: Pair) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}
const lengths = towns.map((_, i) =>
  distance(towns[(i + 1) % 3], towns[(i + 2) % 3])
);
const weighted = (k: number) =>
  towns.reduce((sum, p, i) => sum + p[k] * lengths[i], 0) /
  lengths.reduce((a, b) => a + b);
const centers: Pair[] = [
  [320, 326 - (278 ** 2 + 96 ** 2 - 202 ** 2) / (2 * 278)],
  [weighted(0), weighted(1)],
  [288, 700 / 3],
];
function perpendicular(p: Pair, a: Pair, b: Pair): Pair {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
}
export function TownMap() {
  const [mode, set] = useState(0);
  const center = centers[mode];
  const foot = towns.map((a, i) =>
    perpendicular(center, a, towns[(i + 1) % 3])
  );
  return (
    <figure className={styles.towns} aria-label="세 마을의 삼각형 지도">
      <svg
        viewBox="0 0 640 376"
        role="img"
        aria-label={
          ['마을과 같은 거리', '도로와 같은 거리', '삼각형의 무게중심'][mode]
        }
      >
        <rect width="640" height="376" fill="#d3e2bd" />
        <path
          d="M-18 90Q134 127 122 210T302 376L0 390Z M340 0Q350 112 470 182T649 381V0Z"
          fill="#a6cb9a"
        />
        <path
          d="M550 -10C432 109 677 272 550 396"
          stroke="#88c8de"
          strokeWidth="45"
          fill="none"
        />
        {Array.from({ length: 46 }, (_, i) => {
          const cx = (i * 79) % 630,
            cy = (i * 109) % 370;
          return (
            <g key={i} transform={'translate(' + cx + ' ' + cy + ')'}>
              <ellipse rx="10" ry="6" fill="#355d3938" />
              <path d="M-8 0 0 -21 8 0Z" fill={i % 2 ? '#578866' : '#71995c'} />
            </g>
          );
        })}
        <polygon
          points={towns.join(' ')}
          fill="#fbf1c9ba"
          stroke="#fffff0"
          strokeWidth="17"
          strokeLinejoin="round"
        />
        <polygon
          points={towns.join(' ')}
          fill="none"
          stroke="#bb9560"
          strokeDasharray="7 7"
          strokeWidth="2"
        />
        {mode === 1 && (
          <circle
            cx={center[0]}
            cy={center[1]}
            r={distance(center, foot[0])}
            stroke="#b55232"
            strokeWidth="3"
            fill="#ff9a372b"
          />
        )}
        {towns.map(([x, y], i) => {
          const [a, b] =
            mode === 1
              ? foot[i]
              : mode === 0
                ? towns[i]
                : [(864 - x) / 2, (700 - y) / 2];
          return (
            <g key={x}>
              <line
                x1={mode === 2 ? x : center[0]}
                y1={mode === 2 ? y : center[1]}
                x2={a}
                y2={b}
                stroke={mode === 1 ? '#be482a' : '#266991'}
                strokeWidth="4"
                strokeDasharray="8 5"
              />
              <g transform={'translate(' + x + ' ' + y + ')'}>
                <path
                  d="M-18 10V-12H17V10Z"
                  fill="#ffedb7"
                  stroke="#8a5b37"
                  strokeWidth="2"
                />
                <path d="M-24 -10 0 -31 24 -10Z" fill="#b04d2f" />
                <rect x="-6" y="-5" width="12" height="15" fill="#a57952" />
                <text x="23" y="-8" fill="#194736" fontSize="24">
                  {'ABC'[i]}
                </text>
              </g>
            </g>
          );
        })}
        <circle
          cx={center[0]}
          cy={center[1]}
          r="20"
          fill={mode === 1 ? '#c04332' : '#165574'}
          stroke="white"
          strokeWidth="4"
        />
        <text x={center[0]} y={center[1] + 8} fontSize="23" textAnchor="middle">
          {['H', '✚', 'G'][mode]}
        </text>
      </svg>
      <figcaption>
        <div>
          {['헬기장 · 외심', '소방서 · 내심', '균형점 · 무게중심'].map(
            (t, i) => (
              <button
                type="button"
                key={t}
                aria-pressed={mode === i}
                onClick={() => set(i)}
              >
                {t}
              </button>
            )
          )}
        </div>
        <p>
          {
            [
              '헬기장에서 세 마을까지 직선거리가 모두 같아요. 파란 선 세 개를 비교해 보세요.',
              '세 도로까지 수직으로 그은 선의 길이가 같아요. 소방서를 중심으로 그린 원이 세 도로에 닿아요.',
              '꼭짓점과 반대편 변의 중점을 이은 세 선이 만나요. 두께와 밀도가 일정한 삼각형 판을 이 점에서 받치면 균형이 잡혀요.',
            ][mode]
          }
        </p>
      </figcaption>
    </figure>
  );
}

export function CableBridge() {
  const [deck, setDeck] = useState(true);
  const [rise, setRise] = useState(130);
  // Unit half-span, y = a(cosh(x/a) - 1). Solve for a at the requested sag.
  let lo = 0.1,
    hi = 10;
  for (let i = 0; i < 40; i++) {
    const a = (lo + hi) / 2;
    if (a * (Math.cosh(1 / a) - 1) > rise / 222) lo = a;
    else hi = a;
  }
  const height = (u: number) =>
    52 + rise - (deck ? rise * u * u : 222 * hi * (Math.cosh(u / hi) - 1));
  const cable = Array.from(
    { length: 101 },
    (_, i) => 98 + (444 * i) / 100 + ',' + height(i / 50 - 1)
  ).join(' ');
  return (
    <figure className={styles.bridge} aria-label="현수교의 케이블">
      <svg
        viewBox="0 0 640 352"
        role="img"
        aria-label={
          deck ? '상판이 매달린 현수교의 포물선' : '줄의 무게로 생긴 현수선'
        }
      >
        <defs>
          <linearGradient id="duskSky" x2="0" y2="1">
            <stop stopColor="#415897" />
            <stop offset=".61" stopColor="#f1a7a2" />
            <stop offset="1" stopColor="#ffdb9c" />
          </linearGradient>
        </defs>
        <rect width="640" height="274" fill="url(#duskSky)" />
        <circle cx="458" cy="168" r="37" fill="#ffe7a1" />
        <path
          d="M0 203 65 163 177 211 296 178 383 221 540 193 640 155 V278H0Z"
          fill="#926884"
        />
        {Array.from({ length: 47 }, (_, i) => (
          <rect
            key={i}
            x={i * 14}
            y={233 - ((i * 23) % 50)}
            width={12 + (i % 11)}
            height="94"
            fill={i % 2 ? '#604c72' : '#4c4566'}
          />
        ))}
        <rect width="640" height="80" y="272" fill="#354a75" />
        {Array.from({ length: 52 }, (_, i) => (
          <path
            key={i}
            d={
              'M' +
              ((i * 87) % 630) +
              ' ' +
              (276 + ((i * 73) % 74)) +
              'h' +
              (18 + (i % 21))
            }
            stroke={i % 5 ? '#7182a0' : '#f7c994'}
            opacity=".63"
            strokeWidth="2"
          />
        ))}
        {[98, 542].map(x => (
          <g key={x}>
            <rect x={x - 13} y="280" width="26" height="19" fill="#373047" />
            <rect x={x - 9} y="35" width="18" height="252" fill="#9b3c44" />
            <rect x={x - 9} y="35" width="10" height="252" fill="#fa7354" />
            <circle cx={x} cy="33" r="4" fill="#ffea96" />
          </g>
        ))}
        <path
          d="M-10 237 98 52 M542 52 650 237"
          stroke="#672843"
          strokeWidth="5"
        />
        {deck && (
          <>
            {Array.from({ length: 25 }, (_, i) => (
              <path
                key={i}
                d={
                  'M' +
                  (98 + (444 * i) / 24) +
                  ' ' +
                  height(i / 12 - 1) +
                  'V234'
                }
                stroke="#392c4c"
                strokeWidth="2"
              />
            ))}
            <rect y="232" width="640" height="15" fill="#352741" />
            <path d="M0 231H640" stroke="#ffaf73" strokeWidth="4" />
            {Array.from({ length: 16 }, (_, i) => (
              <rect
                key={i}
                x={i * 40 + 13}
                y="236"
                width="8"
                height="4"
                fill="#ffd897"
              />
            ))}
          </>
        )}
        <polyline points={cable} fill="none" stroke="#4a2435" strokeWidth="8" />
        <polyline points={cable} fill="none" stroke="#ffde81" strokeWidth="4" />
        <text x="320" y="39" textAnchor="middle" fontSize="22">
          {deck ? '상판 하중 · 포물선' : '줄 자체 무게 · 현수선'}
        </text>
      </svg>
      <figcaption>
        <div>
          <button
            type="button"
            aria-pressed={deck}
            onClick={() => setDeck(v => !v)}
          >
            {deck ? '상판 떼기' : '상판 매달기'}
          </button>
          <label>
            처짐
            <input
              type="range"
              value={rise}
              min={66}
              max={175}
              onChange={e => setRise(e.target.valueAsNumber)}
            />
          </label>
        </div>
        <p>
          {deck
            ? '수평으로 같은 간격마다 같은 무게를 매달고 줄의 무게를 무시하면 포물선이 돼요.'
            : '줄의 길이를 따라 자체 무게가 작용하면 현수선이 돼요. 같은 처짐에서 두 모양이 얼마나 비슷한지 비교해 보세요.'}
        </p>
      </figcaption>
    </figure>
  );
}
