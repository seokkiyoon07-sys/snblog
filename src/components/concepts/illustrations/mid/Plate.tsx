import type { ReactNode, PointerEvent, SVGProps } from 'react';
import { add, along, cross, dot, len, sub, type Point } from './geometry';
import css from './Plate.module.css';
export { css };
export const ink = '#1a1917',
  blue = '#2b4560',
  red = '#8c3b32',
  muted = '#57534e',
  rule = '#d6d2c9',
  paper = '#faf9f5';
export function Plate({
  children,
  note,
  tag,
  heading,
}: {
  children: ReactNode;
  note: ReactNode;
  tag: string;
  heading: ReactNode;
}) {
  return (
    <figure className={css.plate} aria-label={tag}>
      <header>
        <span>{tag}</span>
        <b>{heading}</b>
      </header>
      {children}
      <figcaption>{note}</figcaption>
    </figure>
  );
}
export function Graph({
  w,
  h,
  alt,
  children,
  drag,
  onRelease,
}: {
  w: number;
  h: number;
  alt: string;
  children: ReactNode;
  drag?: (p: Point, first: boolean) => void;
  onRelease?: () => void;
}) {
  function update(e: PointerEvent<SVGSVGElement>, first: boolean) {
    const svg = e.currentTarget;
    const matrix = svg.getScreenCTM();
    if (!matrix || !drag) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse()
    );
    drag([p.x, p.y], first);
  }
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox={'0 0 ' + w + ' ' + h}
      preserveAspectRatio="xMidYMid meet"
      className={drag ? css.move : undefined}
      onLostPointerCapture={onRelease}
      onPointerDown={
        drag
          ? e => {
              if (e.isPrimary && e.button === 0) {
                e.currentTarget.setPointerCapture(e.pointerId);
                update(e, true);
              }
            }
          : undefined
      }
      onPointerMove={
        drag
          ? e => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                update(e, false);
            }
          : undefined
      }
    >
      {children}
    </svg>
  );
}
export function Line({
  p,
  q,
  color = ink,
  dash = false,
  width = 1.7,
}: {
  p: Point;
  q: Point;
  color?: string;
  dash?: boolean;
  width?: number;
}) {
  return (
    <line
      x1={p[0]}
      y1={p[1]}
      x2={q[0]}
      y2={q[1]}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash ? '5 4' : undefined}
    />
  );
}
export function Dot({
  p,
  color = ink,
  r = 3.7,
}: {
  p: Point;
  color?: string;
  r?: number;
}) {
  return <circle cx={p[0]} cy={p[1]} r={r} fill={color} />;
}
export function Ring({
  p,
  r,
  color = blue,
  dash = false,
}: {
  p: Point;
  r: number;
  color?: string;
  dash?: boolean;
}) {
  return (
    <circle
      cx={p[0]}
      cy={p[1]}
      r={r}
      stroke={color}
      strokeWidth={1.6}
      strokeDasharray={dash ? '5 4' : undefined}
      fill="none"
    />
  );
}
export function Label({
  p,
  children,
  x = 0,
  y = 0,
  color = ink,
  size = 16,
  ...props
}: {
  p: Point;
  children: ReactNode;
  x?: number;
  y?: number;
  color?: string;
  size?: number;
} & Omit<SVGProps<SVGTextElement>, 'x' | 'y' | 'color'>) {
  return (
    <text
      x={p[0] + x}
      y={p[1] + y}
      fontSize={size}
      textAnchor="middle"
      dominantBaseline="central"
      fill={color}
      {...props}
    >
      {children}
    </text>
  );
}
export function Poly({
  pts,
  color = ink,
  fill = paper,
}: {
  pts: Point[];
  color?: string;
  fill?: string;
}) {
  return (
    <polygon
      points={pts.join(' ')}
      stroke={color}
      strokeWidth={1.7}
      fill={fill}
      strokeLinejoin="round"
    />
  );
}
export function Arc({
  a,
  p,
  b,
  r,
  color = red,
}: {
  a: Point;
  p: Point;
  b: Point;
  r: number;
  color?: string;
}) {
  const u = sub(a, p),
    v = sub(b, p);
  if (!len(u) || !len(v)) return null;
  const theta = Math.atan2(cross(u, v), dot(u, v));
  const start = along(p, a, r),
    end = along(p, b, r);
  return (
    <path
      d={
        'M' +
        start +
        ' A' +
        r +
        ' ' +
        r +
        ' 0 0 ' +
        (theta > 0 ? 1 : 0) +
        ' ' +
        end
      }
      fill="none"
      stroke={color}
      strokeWidth={2.2}
    />
  );
}
export function Right({
  a,
  p,
  b,
  r = 10,
}: {
  a: Point;
  p: Point;
  b: Point;
  r?: number;
}) {
  const start = along(p, a, r),
    end = along(p, b, r);
  return (
    <polyline
      points={[start, add(start, sub(end, p)), end].join(' ')}
      fill="none"
      stroke={red}
      strokeWidth={1.7}
    />
  );
}
export function Switches({
  labels,
  index,
  onPick,
  name,
}: {
  labels: string[];
  index: number;
  onPick: (i: number) => void;
  name: string;
}) {
  return (
    <div role="group" aria-label={name} className={css.switches}>
      {labels.map((s, i) => (
        <button
          type="button"
          key={s}
          aria-pressed={index === i}
          onClick={() => onPick(i)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
