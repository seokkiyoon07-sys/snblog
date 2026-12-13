'use client';
import { useState } from 'react';
import { CarFront, Route } from 'lucide-react';
import styles from './TaxiCity.module.css';

const project = (x: number, y: number) => [
  360 + 41 * (x - y),
  235 + 23 * (x + y),
];
const street = (x: number, y: number) => project(x, y).join(',');
const blocks = Array.from({ length: 100 }, (_, n) => [
  (n % 10) - 5,
  Math.floor(n / 10) - 5,
]).sort(([x, y], [a, b]) => x + y - a - b);
const junctions = Array.from({ length: 81 }, (_, n) => [
  (n % 9) - 4,
  Math.floor(n / 9) - 4,
]).filter(([x, y]) => Math.abs(x) + Math.abs(y) <= 4 && (x || y));
const facades = [
  ['#c7dfea', '#517790', '#314d63'],
  ['#fae4be', '#d99663', '#905746'],
  ['#d5e5db', '#77a9a0', '#487877'],
  ['#f5d7d7', '#c67a74', '#774556'],
];

function Block({ x, y }: { x: number; y: number }) {
  const [cx, cy] = project(x + 0.5, y + 0.5);
  const hash = Math.abs((x + 7) * 53 + (y + 5) * 27 + x * y * 13);
  const [roof, left, right] = facades[hash % 4];
  const park = hash % 5 === 0;
  const height = 10 + (hash % 14) + (y === -5 || x === -5 ? hash % 43 : 0);
  return (
    <g transform={'translate(' + cx + ' ' + cy + ')'}>
      <path
        d="M-32 0 0 -18 32 0 0 18Z"
        fill={park ? '#6cab85' : '#a0acac'}
        stroke="#d0d2be"
        strokeWidth="2"
      />
      {park ? (
        [-13, 4, 15].map((a, i) => (
          <g
            key={a}
            transform={'translate(' + a + ' ' + (i === 1 ? 6 : -1) + ')'}
          >
            <ellipse cy="1" rx="8" ry="3.8" fill="#204643" opacity=".45" />
            <path d="M0 0V-13" stroke="#634335" strokeWidth="3" />
            <ellipse cy="-14" rx="7" ry="10" fill="#235d50" />
            <ellipse cx="-2" cy="-17" rx="5" ry="8" fill="#8ed583" />
          </g>
        ))
      ) : (
        <>
          <path
            d="M-22 0 0 12 22 0 0 -12Z"
            transform="translate(8 3)"
            fill="#223247"
            opacity=".4"
          />
          <path d={'M-21 0 0 12 v-' + height + ' l-21 -12Z'} fill={left} />
          <path d={'M21 0 0 12 v-' + height + ' l21 -12Z'} fill={right} />
          {Array.from({ length: Math.floor((height - 3) / 7) }, (_, i) => (
            <path
              key={i}
              d={
                'M-18 ' + (-6 - 7 * i) + ' l15 8 M3 ' + (2 - 7 * i) + ' l15 -8'
              }
              stroke={i % 3 === 0 ? '#ffe6a2' : '#253e54'}
              strokeWidth="3"
              strokeDasharray="3 2"
            />
          ))}
          <g transform={'translate(0 -' + height + ')'}>
            <path d="M-21 0 0 -12 21 0 0 12Z" fill={roof} />
            <path d="M-12 0 0 -7 12 0 0 7Z" fill={left} opacity=".4" />
            <path d="M-7 -2 0 -6 7 -2 0 2Z" fill={roof} />
          </g>
        </>
      )}
    </g>
  );
}

export function TaxiCity() {
  const [[x, y], setPoint] = useState([3, -1]);
  const [reverse, setReverse] = useState(false);
  const [trip, setTrip] = useState(0);
  const radius = Math.abs(x) + Math.abs(y);
  const start = street(0, 0),
    end = street(x, y),
    via = reverse ? street(0, y) : street(x, 0);
  const path = 'M' + start + ' L' + via + ' ' + end;
  const [px, py] = project(x, y);
  const offset = (a: number, b: number) =>
    project(a, b)
      .map((v, i) => v - (i ? py : px))
      .join(',');
  const motion =
    'M' +
    offset(0, 0) +
    ' L' +
    (reverse ? offset(0, y) : offset(x, 0)) +
    ' 0,0';
  const diamond = [
    street(radius, 0),
    street(0, radius),
    street(-radius, 0),
    street(0, -radius),
  ].join(' ');
  return (
    <figure className={styles.city} aria-label="바둑판 도시에서 택시 타기">
      <header>
        <strong>
          <CarFront size={22} />
          택시로 {radius}블록
        </strong>
        <span>직선으로는 {Number(Math.hypot(x, y).toFixed(2))}블록</span>
      </header>
      <div className={styles.map}>
        <svg
          viewBox="0 0 720 455"
          role="img"
          aria-label={'출발점에서 교차로 (' + x + ', ' + y + ')까지의 길'}
        >
          <path d="M-50 235 360 5 770 235 360 465Z" fill="#344957" />
          {blocks.map(([a, b]) => (
            <Block key={a + ',' + b} x={a} y={b} />
          ))}
          <ellipse
            cx="360"
            cy="235"
            rx={radius * 41 * Math.SQRT2}
            ry={radius * 23 * Math.SQRT2}
            fill="#1efaff0a"
            stroke="#78faff"
            strokeWidth="3"
            strokeDasharray="7 6"
          />
          <polygon
            points={diamond}
            fill="#ffb7000e"
            stroke="#ffea82"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          <path
            d={'M' + start + ' L' + end}
            stroke="#53ecff"
            strokeWidth="4"
            strokeDasharray="8 5"
          />
          <path
            d={path}
            stroke="#132638"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="10"
            fill="none"
          />
          <path
            d={path}
            stroke="#ff8d32"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="6"
            fill="none"
          />
          <circle
            cx="360"
            cy="235"
            r="7"
            fill="white"
            stroke="#283949"
            strokeWidth="3"
          />
          <g
            key={trip}
            transform={'translate(' + project(x, y).join(' ') + ')'}
            className={styles.car}
          >
            {trip > 0 &&
              !window.matchMedia('(prefers-reduced-motion: reduce)')
                .matches && (
                <animateMotion
                  path={motion}
                  dur={0.32 * radius + 's'}
                  fill="freeze"
                  additive="replace"
                />
              )}
            <ellipse rx="24" ry="10" fill="#0b1825aa" />
            <g
              transform={
                'translate(0 -10) scale(' +
                ((reverse ? x : -y) < 0 ? -1 : 1) +
                ' 1)'
              }
            >
              <path
                d="M-22 -4 0 -14 22 -3 22 9 4 17 -22 4Z"
                fill="#e99013"
                stroke="#352818"
                strokeWidth="2"
              />
              <path d="M-22 -4 0 -14 22 -3 4 6Z" fill="#ffe360" />
              <path
                d="M-17 -6 -9 -15 4 -21 14 -16 17 -6 3 0Z"
                fill="#16354a"
                stroke="#ffb917"
                strokeWidth="2"
              />
              <path d="M-9 -15 4 -21 14 -16 1 -10Z" fill="#ffda3e" />
              <path d="M0 -17 0 -22 7 -19 7 -14Z" fill="#fff" />
              <path
                d="M5 9 20 2"
                stroke="#fff7b9"
                strokeWidth="3"
                strokeDasharray="5 6"
              />
              <circle cx="-16" cy="7" r="4" fill="#101b27" />
              <circle cx="-1" cy="14" r="4" fill="#101b27" />
            </g>
          </g>
        </svg>
        {junctions.map(([a, b]) => {
          const [cx, cy] = project(a, b),
            selected = x === a && y === b;
          return (
            <button
              type="button"
              key={a + ',' + b}
              aria-label={'교차로 ' + a + ', ' + b}
              aria-pressed={selected}
              data-equal={Math.abs(a) + Math.abs(b) === radius}
              style={{ left: cx / 7.2 + '%', top: cy / 4.55 + '%' }}
              onClick={() => {
                setPoint([a, b]);
                setTrip(t => t + 1);
              }}
            />
          );
        })}
      </div>
      <figcaption>
        <div>
          <b aria-live="polite">
            |{x}| + |{y}| = {radius}
          </b>
          <button
            type="button"
            disabled={!x || !y}
            onClick={() => {
              setReverse(v => !v);
              setTrip(t => t + 1);
            }}
          >
            <Route size={16} />
            다른 길로 가기
          </button>
        </div>
        <p>
          교차로를 눌러 택시를 보내 보세요. <b>노란 마름모</b> 위는 모두 도로로{' '}
          {radius}블록, <em>하늘색 원</em> 위는 직선으로 {radius}블록 떨어진
          곳이에요.
        </p>
      </figcaption>
    </figure>
  );
}
