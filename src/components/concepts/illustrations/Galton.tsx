'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import styles from './Galton.module.css';

const weights = [1, 8, 28, 56, 70, 56, 28, 8, 1];
const ink = '#f8e4ae';
const x = (column: number) => 328 + 62 * column;
const y = (row: number) => 52 + 30 * row;
function roll() {
  const points = [0];
  for (let i = 0; i < 8; i++)
    points.push(points[i] + (Math.random() < 0.5 ? -0.5 : 0.5));
  return points;
}
function draw(
  canvas: HTMLCanvasElement,
  paths: number[][],
  time: number,
  interval: number,
  highlight: number
) {
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 656, 524);
  function sphere(
    cx: number,
    cy: number,
    r: number,
    light: string,
    dark: string
  ) {
    const paint = ctx.createRadialGradient(
      cx - r * 0.35,
      cy - r * 0.4,
      0,
      cx,
      cy,
      r
    );
    paint.addColorStop(0, '#ffffff');
    paint.addColorStop(0.34, light);
    paint.addColorStop(1, dark);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.fillStyle = paint;
    ctx.fill();
  }
  ctx.lineWidth = 3;
  const steel = ctx.createLinearGradient(0, 0, 0, 500);
  steel.addColorStop(0, '#f7dc9a');
  steel.addColorStop(0.47, '#846042');
  steel.addColorStop(1, '#e1bb6b');
  ctx.strokeStyle = steel;
  ctx.beginPath();
  ctx.moveTo(279, 3);
  ctx.lineTo(314, 29);
  ctx.lineTo(46, 287);
  ctx.lineTo(46, 493);
  ctx.lineTo(610, 493);
  ctx.lineTo(610, 287);
  ctx.lineTo(342, 29);
  ctx.lineTo(377, 3);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const left = x(i - 4) - 31;
    ctx.fillStyle = i === highlight ? '#ffce613a' : '#aad8e609';
    ctx.fillRect(left, 284, 60, 207);
    ctx.fillStyle = '#eeeeff38';
    ctx.fillRect(left, 285, 3, 207);
    ctx.fillStyle = i === highlight ? ink : '#b2d9e3';
    ctx.font = 'bold 16px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(String(i), x(i - 4), 514);
  }
  for (let row = 0; row < 8; row++)
    for (let k = 0; k <= row; k++) {
      sphere(x(k - row / 2), y(row), 6, '#ffe69a', '#7a401d');
    }
  const bins = Array<number>(9).fill(0);
  const duration = 8 * 145 + 320;
  let landed = 0;
  paths.forEach((path, i) => {
    const age = time - i * interval;
    if (age >= duration) {
      bins[path[8] + 4]++;
      landed++;
    }
  });
  const peak = Math.max(...bins);
  const layers = Math.max(3, Math.ceil(Math.sqrt(peak / 3.5)));
  const pitch = Math.min(17, 56 / layers, 195 / Math.ceil(peak / layers));
  bins.forEach((count, i) => {
    for (let j = 0; j < count; j++) {
      const mid = i === highlight;
      sphere(
        x(i - 4) + ((j % layers) - (layers - 1) / 2) * pitch,
        490 - pitch * (0.5 + Math.floor(j / layers)),
        pitch * 0.49,
        mid ? '#ffbd39' : '#62e3f4',
        mid ? '#a54a00' : '#02618d'
      );
    }
    if (count) {
      ctx.fillStyle = 'white';
      ctx.font = 'bold 18px system-ui';
      ctx.fillText(
        String(count),
        x(i - 4),
        481 - Math.ceil(count / layers) * pitch
      );
    }
  });
  paths.forEach((path, i) => {
    const age = time - i * interval;
    if (age < 0 || age >= duration) return;
    const row = Math.floor(age / 145);
    let px = x(path[8]),
      py = 0;
    if (row < 8) {
      const f = age / 145 - row;
      px = x(path[row] * (1 - f) + path[row + 1] * f);
      py = y(row) - 12 + 30 * f - 57 * f * (1 - f);
    } else {
      const f = (age - 8 * 145) / 320;
      const floor =
        490 - pitch * (0.5 + Math.floor(bins[path[8] + 4] / layers));
      py = y(8) - 12 + (floor - y(8) + 12) * f * f;
    }
    sphere(
      px,
      py,
      6,
      i === 0 ? '#ffde71' : '#7edafa',
      i === 0 ? '#b85b09' : '#096d89'
    );
  });
  return { landed, count: bins[highlight] };
}

export function Galton() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paths = useRef<number[][]>([]);
  const elapsed = useRef(Infinity);
  const interval = useRef(0);
  const [size, setSize] = useState(50);
  const [running, setRunning] = useState(false);
  const [selected, select] = useState(4);
  const [stats, setStats] = useState({ landed: 0, count: 0 });
  useEffect(() => {
    const board = canvas.current!;
    if (size && !paths.current.length)
      paths.current = Array.from({ length: size }, roll);
    let frame = 0,
      previous = performance.now();
    function tick(now: number) {
      elapsed.current += Math.min(80, now - previous);
      previous = now;
      const next = draw(
        board,
        paths.current,
        elapsed.current,
        interval.current,
        selected
      );
      setStats(old =>
        old.landed === next.landed && old.count === next.count ? old : next
      );
      if (!running) return;
      if (next.landed < paths.current.length)
        frame = requestAnimationFrame(tick);
      else setRunning(false);
    }
    tick(previous);
    return () => cancelAnimationFrame(frame);
  }, [selected, running, size]);
  function start(n: number) {
    paths.current = Array.from({ length: n }, roll);
    interval.current = n === 1 ? 0 : 4800 / n;
    elapsed.current = window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches
      ? Infinity
      : 0;
    setSize(n);
    setRunning(n > 0);
  }
  return (
    <figure className={styles.case} aria-label="갈턴 보드에서 구슬 떨어뜨리기">
      <div className={styles.board}>
        <canvas
          width={1312}
          height={1048}
          ref={canvas}
          role="img"
          aria-label={stats.landed + '개가 도착한 갈턴 보드'}
        />
        <div className={styles.count}>
          {stats.landed} / {size}
          <small>도착한 구슬</small>
        </div>
        <div className={styles.switches}>
          {weights.map((_, i) => (
            <button
              type="button"
              key={i}
              aria-label={'오른쪽으로 ' + i + '번'}
              aria-pressed={selected === i}
              onClick={() => select(i)}
            />
          ))}
        </div>
      </div>
      <figcaption>
        <strong>구슬은 어디에 모일까?</strong>
        <div className={styles.actions}>
          {[1, 50, 400].map(n => (
            <button
              key={n}
              type="button"
              aria-pressed={n === size}
              onClick={() => start(n)}
            >
              {n}개 떨어뜨리기
            </button>
          ))}
          {size > 0 && (
            <button
              type="button"
              onClick={() => {
                if (stats.landed === size) start(0);
                else setRunning(v => !v);
              }}
            >
              {stats.landed === size ? (
                <>
                  <RotateCcw size={14} />
                  비우기
                </>
              ) : running ? (
                <>
                  <Pause size={14} />
                  멈추기
                </>
              ) : (
                <>
                  <Play size={14} />
                  계속
                </>
              )}
            </button>
          )}
        </div>
        <p>
          못 8개를 지나며 매번 왼쪽과 오른쪽으로 갈 확률은 반반이에요. 아래 칸을
          눌러 가능한 경로 수를 비교해 보세요.
        </p>
        <div className={styles.result} aria-live={running ? 'off' : 'polite'}>
          오른쪽으로 {selected}번 간 구슬 <b>{stats.count}개</b>
          <br />
          가능한 경로 <b>{weights[selected]} / 256</b>
          <br />이 칸에 들어갈 확률{' '}
          <b>{Number(((weights[selected] / 256) * 100).toFixed(2))}%</b>
        </div>
      </figcaption>
    </figure>
  );
}
