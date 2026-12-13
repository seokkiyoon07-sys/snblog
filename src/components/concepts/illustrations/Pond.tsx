'use client';
import { useId, useState } from 'react';
import styles from './Pond.module.css';

const days = [15, 25, 27, 28, 29, 30];
const leaves = Array.from({ length: 230 }, (_, i) => ({
  x: (i % 23) * 34 + 7 * Math.cos(i * 5),
  y: Math.floor(i / 23) * 33 + 8 * Math.sin(i * 23),
  angle: Math.floor(137.5 * i) % 360,
  size: 0.68 + 0.38 * (0.5 + 0.5 * Math.sin(i * 4.3)),
  bloom: [24, 52, 61, 90, 96, 106, 119, 146, 155, 163, 178, 190, 201].includes(
    i
  ),
}));

export function Pond() {
  const [day, setDay] = useState(30);
  const id = useId().replace(/:/g, '');
  const url = (name: string) => 'url(#' + id + name + ')';
  const fraction = 2 ** (day - 30);
  const percent = Number((100 * fraction).toPrecision(3));
  return (
    <figure className={styles.garden} aria-label="수련잎이 덮은 연못의 넓이">
      <header>
        <strong>{day}일째 연못</strong>
        <b>{percent}%</b>
      </header>
      <svg
        viewBox="0 0 740 292"
        role="img"
        aria-label={'수련잎이 연못의 ' + percent + '%를 덮었어요.'}
      >
        <defs>
          <linearGradient id={id + 'water'} x1="0" x2=".5" y2="1">
            <stop stopColor="#102f3a" />
            <stop offset=".52" stopColor="#0d6270" />
            <stop offset="1" stopColor="#072938" />
          </linearGradient>
          <linearGradient id={id + 'green'} x1=".1" x2=".9" y2="1">
            <stop stopColor="#dbe98a" />
            <stop offset=".33" stopColor="#71b461" />
            <stop offset="1" stopColor="#1d693f" />
          </linearGradient>
          <linearGradient id={id + 'pink'} x1="0" x2="0" y2="1">
            <stop stopColor="#e75e8e" />
            <stop offset=".54" stopColor="#ffb7d4" />
            <stop offset="1" stopColor="#fff3e9" />
          </linearGradient>
          <g id={id + 'pad'}>
            <path
              d="M0 0 25 -4 A26 26 0 1 0 24 8 Z"
              transform="translate(2 4)"
              fill="#021f24"
              opacity=".55"
            />
            <path
              d="M0 0 25 -4 A26 26 0 1 0 24 8 Z"
              fill={url('green')}
              stroke="#bcde77"
              strokeWidth=".75"
            />
            {Array.from({ length: 11 }, (_, i) => (
              <path
                key={i}
                d="M0 0 Q12 -1 24 0"
                transform={'rotate(' + (i + 1) * 30 + ')'}
                stroke="#eef7a4"
                opacity=".43"
                fill="none"
                strokeWidth=".8"
              />
            ))}
            <circle r="2.5" fill="#d9e597" />
            <circle r="2.7" cx="-11" cy="-12" fill="#edffef" opacity=".62" />
          </g>
          <g id={id + 'flower'}>
            {Array.from({ length: 18 }, (_, i) => (
              <path
                key={i}
                d="M0 0 Q-12 -12 0 -27 Q12 -12 0 0"
                transform={
                  'rotate(' + i * 40 + (i < 9 ? ')' : ') rotate(20) scale(.67)')
                }
                fill={url('pink')}
                stroke="#fff6"
                strokeWidth=".6"
              />
            ))}
            <circle r="6" fill="#ffce42" stroke="#fff2a0" strokeWidth="2" />
          </g>
          <g id={id + 'fish'}>
            <path
              fill="#ffe7c7"
              d="M-27 0 Q-32 -10 -41 -11 Q-37 0 -42 10 Q-33 9 -27 0 M-28 0 Q18 -26 28 -1 Q20 22 -28 0"
            />
            <path
              fill="#fb8c40"
              d="M1 -9 Q9 -5 4 9 L-10 6 Q-1 0 -13 -6 Z M23 -7 Q32 0 23 6 L15 2 17 -7 Z"
            />
            <circle cx="21" cy="-5" r="2" fill="#001724" />
          </g>
          <clipPath id={id + 'mask'}>
            <rect width={740 * fraction} height="292" />
          </clipPath>
        </defs>
        <rect width="740" height="292" fill={url('water')} />
        {Array.from({ length: 80 }, (_, i) => (
          <path
            key={i}
            d="M0 0 q12 -4 27 0 t22 0"
            transform={
              'translate(' +
              (((i * 127) % 751) - 18) +
              ' ' +
              ((i * 57) % 292) +
              ')'
            }
            stroke="#ade6fc"
            opacity=".17"
            fill="none"
          />
        ))}
        <g opacity=".8">
          <use
            href={'#' + id + 'fish'}
            transform="translate(549 124) rotate(-35) scale(1.5)"
          />
          <use
            href={'#' + id + 'fish'}
            transform="translate(620 174) rotate(-60)"
          />
          <use
            href={'#' + id + 'fish'}
            transform="translate(265 175) rotate(45)"
          />
        </g>
        {[18, 32, 47].map(r => (
          <ellipse
            key={r}
            cx="485"
            cy="213"
            rx={r}
            ry={r * 0.55}
            fill="none"
            stroke="#a2ffff"
            opacity=".38"
          />
        ))}
        <g clipPath={url('mask')}>
          <rect width="740" height="292" fill="#245838" />
          {leaves.map(({ x, y, angle, size }, i) => (
            <use
              key={i}
              href={'#' + id + 'pad'}
              transform={
                'translate(' +
                x +
                ' ' +
                y +
                ') scale(' +
                size +
                ') rotate(' +
                angle +
                ')'
              }
            />
          ))}
          {leaves.map(
            ({ x, y, bloom }, i) =>
              bloom && <use key={i} href={'#' + id + 'flower'} x={x} y={y} />
          )}
        </g>
        <path
          d="M370 0V292"
          stroke="#fff"
          strokeDasharray="5 6"
          opacity=".82"
          strokeWidth="2"
        />
      </svg>
      <figcaption>
        <div>
          {days.map(n => (
            <button
              type="button"
              key={n}
              aria-pressed={day === n}
              onClick={() => setDay(n)}
            >
              {n}일
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {day === 30
            ? '왼쪽 절반만 덮고 있던 날을 찾아보세요. 흰 점선이 연못의 절반이에요.'
            : day === 29
              ? '맞아요! 29일째에 절반을 덮고, 딱 하루 더 자라면 연못이 가득 차요.'
              : day +
                '일째는 전체의 1/' +
                (2 ** (30 - day)).toLocaleString('ko-KR') +
                '만 덮여 있어요. 다음 날엔 지금 넓이의 두 배가 돼요.'}
        </p>
      </figcaption>
    </figure>
  );
}
