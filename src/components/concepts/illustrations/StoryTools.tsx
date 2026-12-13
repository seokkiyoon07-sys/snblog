'use client';
import { useEffect, useState } from 'react';
import styles from './Stories.module.css';
export { styles as ui };
export const list = <T,>(n: number, fn: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => fn(i));
export const fmt = (n: number, digits = 2) =>
  n.toLocaleString('ko-KR', { maximumFractionDigits: digits });
export function Art({ index }: { index: number }) {
  return (
    <div aria-hidden="true" className={styles.art}>
      <i
        style={{
          backgroundPosition:
            ((index % 4) * 100) / 3 + '% ' + Math.floor(index / 4) * 50 + '%',
        }}
      />
    </div>
  );
}
export function Range({
  title,
  value,
  min,
  max,
  change,
  step = 1,
  unit = '',
}: {
  title: string;
  value: number;
  min: number;
  max: number;
  change: (n: number) => void;
  step?: number;
  unit?: string;
}) {
  return (
    <label className={styles.range}>
      {title}
      <input
        aria-label={title}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => change(e.target.valueAsNumber)}
      />
      <b>
        {fmt(value, 3)}
        {unit}
      </b>
    </label>
  );
}
export function Choices({
  items,
  select,
  value,
}: {
  items: string[];
  select: (n: number) => void;
  value: number;
}) {
  return (
    <div className={styles.row}>
      {items.map((label, i) => (
        <button
          type="button"
          key={label}
          aria-pressed={i === value}
          onClick={() => select(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function useRun(duration: number, initial = 0) {
  const [fraction, set] = useState(initial);
  const [moving, play] = useState(false);
  useEffect(() => {
    if (!moving) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(1);
      play(false);
      return;
    }
    let frame = 0;
    const start = performance.now();
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      set(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else play(false);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, moving]);
  return {
    fraction,
    moving,
    start: () => {
      set(0);
      play(true);
    },
    seek: (v: number) => {
      play(false);
      set(v);
    },
  };
}
