import { useState, useEffect, type ReactNode, type SVGProps } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import css from './field.module.css';
export { css };
export const ink = '#1a1917',
  accent = '#b44120',
  sea = '#136966',
  paper = '#faf9f5';
export const asset = '/images/problems/field/';
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export type Pair = Record<'spark' | 'history', import('react').ComponentType>;
export type Source = [string, string];
export function Frame({
  title,
  children,
  note,
  source,
  kind = '개념 모형',
}: {
  title: string;
  children: ReactNode;
  note: ReactNode;
  source?: Source[];
  kind?: string;
}) {
  return (
    <figure className={css.frame} data-field={title}>
      <header>
        <span>{kind}</span>
        <strong>{title}</strong>
      </header>
      {children}
      <figcaption>
        {note}
        {source && (
          <div className={css.sources}>
            자료{' '}
            {source.map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer">
                {name} ↗
              </a>
            ))}
          </div>
        )}
      </figcaption>
    </figure>
  );
}
export function Scene({
  label,
  h = 248,
  bg = '#f1efe7',
  children,
  ...rest
}: { label: string; h?: number; bg?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      role="img"
      aria-label={label}
      className={css.scene}
      viewBox={'0 0 480 ' + h}
      style={{ background: bg }}
      {...rest}
    >
      {children}
    </svg>
  );
}
export function T({
  x,
  y,
  children,
  c = ink,
  size = 16,
  anchor = 'middle',
  ...rest
}: {
  x: number;
  y: number;
  c?: string;
  size?: number;
  anchor?: 'middle' | 'start' | 'end';
} & SVGProps<SVGTextElement>) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight="650"
      fill={c}
      {...rest}
    >
      {children}
    </text>
  );
}
export function Pick({
  label,
  items,
  i,
  on,
}: {
  label: string;
  items: string[];
  i: number;
  on: (v: number) => void;
}) {
  return (
    <div className={css.row} role="group" aria-label={label}>
      <b>{label}</b>
      {items.map((v, k) => (
        <button
          type="button"
          key={v}
          aria-pressed={k === i}
          onClick={() => on(k)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
export function Toggle({
  label,
  value,
  on,
}: {
  label: string;
  value: boolean;
  on: (v: boolean) => void;
}) {
  return (
    <button type="button" aria-pressed={value} onClick={() => on(!value)}>
      {value ? '✓ ' : '○ '}
      {label}
    </button>
  );
}
export function Range({
  label,
  v,
  min = 0,
  max = 100,
  step = 1,
  on,
  unit = '',
  read,
}: {
  label: string;
  v: number;
  min?: number;
  max?: number;
  step?: number;
  on: (n: number) => void;
  unit?: string;
  read?: string;
}) {
  return (
    <label className={css.slider}>
      <span>{label}</span>
      <input
        aria-label={label}
        aria-valuetext={read ?? v + unit}
        type="range"
        value={v}
        min={min}
        max={max}
        step={step}
        onChange={e => on(e.target.valueAsNumber)}
      />
      <output>{read ?? v + unit}</output>
    </label>
  );
}
export function useTime(duration = 5600, start = 0) {
  const [p, set] = useState(start),
    [play, run] = useState(false);
  useEffect(() => {
    if (!play) return;
    let last = performance.now(),
      id = 0;
    function frame(time: number) {
      const dt = Math.min(80, Math.max(0, time - last));
      last = time;
      set(old => Math.min(1, old + dt / duration));
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [play, duration]);
  useEffect(() => {
    if (p >= 1) run(false);
  }, [p]);
  function seek(n: number) {
    run(false);
    set(n);
  }
  const controls = (
    <div className={css.time}>
      <button
        type="button"
        onClick={() => {
          if (p >= 1) set(0);
          run(!play);
        }}
      >
        {play ? <Pause /> : p >= 1 ? <RotateCcw /> : <Play />}
        {play ? '멈춤' : p >= 1 ? '다시' : '재생'}
      </button>
      <Range
        label="구간 이동"
        v={Math.round(p * 100)}
        unit="%"
        on={v => seek(v / 100)}
      />
    </div>
  );
  return { p, seek, controls };
}
export function Pin({
  x,
  y,
  label,
  active = true,
  dy = -11,
}: {
  x: number;
  y: number;
  label: string;
  active?: boolean;
  dy?: number;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={6}
        fill={active ? accent : ink}
        stroke="#fff"
        strokeWidth="2"
      />
      <T
        x={x}
        y={y + dy}
        size={15}
        stroke={paper}
        strokeWidth={4}
        paintOrder="stroke"
      >
        {label}
      </T>
    </g>
  );
}
export function Arrow({
  d,
  color = accent,
  dash = false,
}: {
  d: string;
  color?: string;
  dash?: boolean;
}) {
  const id = 'field-arrow-' + color.replace('#', '') + d.replace(/[^0-9]/g, '');
  return (
    <g>
      <defs>
        <marker
          id={id}
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0 0L6 3L0 6Z" fill={color} />
        </marker>
      </defs>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeDasharray={dash ? '6 4' : undefined}
        markerEnd={'url(#' + id + ')'}
      />
    </g>
  );
}
