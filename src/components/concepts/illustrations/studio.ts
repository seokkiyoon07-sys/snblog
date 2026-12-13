import { degToRad, rotatePoint } from '../rotation';

export type Point = [number, number, number?];
export type Theme = 'studio' | 'study' | 'space' | 'table';
export const aqua = '#69e4ff',
  gold = '#ffc15e',
  red = '#ff7970',
  mint = '#68e4ad',
  violet = '#b4a2ff',
  white = '#fff1d6',
  ink = '#27445f',
  muted = '#82a4b9';
export const rad = degToRad;
export const tau = Math.PI * 2;
export const series = <T>(count: number, fn: (i: number) => T) =>
  Array.from({ length: count }, (_, i) => fn(i));
export const fmt = (n: number, digits = 2) =>
  Number(n.toFixed(digits)).toLocaleString('ko-KR', {
    maximumFractionDigits: digits,
  });
export const circle = (
  x: number,
  y: number,
  r: number,
  angle: number
): Point => [x + r * Math.cos(angle), y + r * Math.sin(angle)];
export function sample(
  from: number,
  to: number,
  fn: (x: number) => Point,
  steps = 80
) {
  return series(steps + 1, i => fn(from + ((to - from) * i) / steps));
}

type Sketch = (stage: Stage, value: number) => [string, string];
export interface Illustration {
  title: string;
  control: string;
  range: [number, number, number];
  sketch: Sketch;
  theme?: Theme;
  pitch?: number;
}
export type Collection = Record<
  string,
  { spark?: Illustration; history?: Illustration }
>;
export function lab(
  title: string,
  control: string,
  range: Illustration['range'],
  sketch: Sketch,
  options: Pick<Illustration, 'theme' | 'pitch'> = {}
): Illustration {
  return { title, control, range, sketch, ...options };
}

type Solid = {
  shape: 'box' | 'cylinder' | 'sphere';
  center: Point;
  size: Point;
  color: string;
  turn: number;
};
type Drawing =
  | Solid
  | {
      shape: 'path';
      points: Point[];
      color: string;
      width: number;
      fill?: string;
    }
  | { shape: 'text'; center: Point; text: string; color: string; size: number };

// The drawing volume is 10 units wide. Labels face the reader as the camera turns.
export class Stage {
  items: Drawing[] = [];
  box(center: Point, size: Point, color: string, turn = 0) {
    this.items.push({ shape: 'box', center, size, color, turn });
  }
  ball(center: Point, r: number, color: string) {
    this.items.push({
      shape: 'sphere',
      center,
      size: [r, r, r],
      color,
      turn: 0,
    });
  }
  cylinder(center: Point, r: number, h: number, color: string) {
    this.items.push({
      shape: 'cylinder',
      center,
      size: [r, h, r],
      color,
      turn: 0,
    });
  }
  path(points: Point[], color: string, width = 0.042, fill?: string) {
    this.items.push({ shape: 'path', points, color, width, fill });
  }
  line(a: Point, b: Point, color = muted, width = 0.025) {
    this.path([a, b], color, width);
  }
  ring(center: Point, r: number, color: string, width = 0.04) {
    this.path(
      sample(0, tau, t => [
        center[0] + r * Math.cos(t),
        center[1] + r * Math.sin(t),
        center[2] ?? 0,
      ]),
      color,
      width
    );
  }
  text(center: Point, text: string | number, color = white, size = 0.34) {
    this.items.push({ shape: 'text', center, text: String(text), color, size });
  }
  tile(
    x: number,
    y: number,
    text: string | number,
    color = ink,
    w = 1.12,
    h = 1.22
  ) {
    this.box([x, y, 0], [w, h, 0.25], color);
    this.text(
      [x, y, 0.14],
      text,
      white,
      Math.min(h * 0.5, (w * 1.25) / (String(text).length + 1), 0.54)
    );
  }
  axes(x = 0, y = 0) {
    this.line([-4, y], [4, y]);
    this.line([x, -2.12], [x, 2.18]);
    this.text([4.21, y], 'x', white, 0.31);
    this.text([x, 2.39], 'y', white, 0.31);
  }
  bars(numbers: number[], highlight: number, labels?: string[]) {
    const max = Math.max(...numbers, 0.001);
    const width = 7.5 / numbers.length;
    this.box([0, -1.66, 0], [7.94, 0.16, 1.24], ink);
    numbers.forEach((n, i) => {
      const x = (i - (numbers.length - 1) / 2) * width;
      const h = (n / max) * 3.25;
      if (h > 0)
        this.box(
          [x, -1.58 + h / 2, 0],
          [width * 0.72, h, 0.75],
          i === highlight ? gold : aqua
        );
      if (labels?.[i])
        this.text(
          [x, -2.04, 0.5],
          labels[i],
          i === highlight ? gold : white,
          Math.min(width * 0.65, 0.35)
        );
    });
  }
}

function tint(hex: string, k: number) {
  const rgb = parseInt(hex.slice(1), 16);
  const channel = (shift: number) =>
    Math.min(255, Math.round(((rgb >> shift) & 255) * k));
  return `rgb(${channel(16)},${channel(8)},${channel(0)})`;
}

export function paint(
  canvas: HTMLCanvasElement,
  stage: Stage,
  yaw: number,
  pitch: number
) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(canvas.clientWidth * density);
  const h = Math.round(canvas.clientHeight * density);
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.resetTransform();
  ctx.clearRect(0, 0, w, h);
  const scale = Math.min(w / 10, h / 5.7);
  ctx.setTransform(scale, 0, 0, scale, w / 2, h / 2);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const project = ([x, y, z = 0]: Point) => {
    const p = rotatePoint({ x, y, z }, yaw, pitch);
    return { x: p.x, y: -p.y, z: p.z };
  };
  const trace = (points: Point[]) => {
    ctx.beginPath();
    for (const pt of points) {
      const p = project(pt);
      ctx.lineTo(p.x, p.y);
    }
  };
  function solid(item: Solid) {
    const { shape, center, size, color, turn } = item;
    const [x, y, z = 0] = center;
    const [width, height, depth = 0.3] = size;
    const p = project(center);
    if (shape === 'sphere') {
      const grad = ctx.createRadialGradient(
        p.x - width * 0.34,
        p.y - width * 0.44,
        0.005,
        p.x,
        p.y,
        width
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.22, tint(color, 1.22));
      grad.addColorStop(0.55, color);
      grad.addColorStop(0.95, tint(color, 0.38));
      grad.addColorStop(1, tint(color, 0.85));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, width, 0, tau);
      ctx.fill();
      return;
    }
    if (shape === 'cylinder') {
      // A vertical circular section projects to an ellipse in this camera.
      const ry = width * Math.sin(rad(pitch));
      const half = (height * Math.cos(rad(pitch))) / 2;
      const side = ctx.createLinearGradient(p.x - width, 0, p.x + width, 0);
      for (const [at, strength] of [
        [0, 0.48],
        [0.08, 0.86],
        [0.21, 1.19],
        [0.28, 1.38],
        [0.42, 1],
        [0.73, 0.65],
        [0.93, 0.46],
        [1, 0.79],
      ]) {
        side.addColorStop(at, tint(color, strength));
      }
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + half, width, ry, 0, 0, Math.PI);
      ctx.lineTo(p.x - width, p.y - half);
      ctx.lineTo(p.x + width, p.y - half);
      ctx.closePath();
      ctx.fillStyle = side;
      ctx.fill();
      const lid = ctx.createLinearGradient(
        p.x - width,
        p.y - half - ry,
        p.x + width,
        p.y - half + ry
      );
      lid.addColorStop(0, tint(color, 1.3));
      lid.addColorStop(1, tint(color, 0.84));
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - half, width, ry, 0, 0, tau);
      ctx.fillStyle = lid;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.62)';
      ctx.lineWidth = Math.min(0.017, width * 0.08);
      ctx.stroke();
      return;
    }
    const a = rad(turn);
    const base = series(4, i => {
      const dx = (i === 1 || i === 2 ? width : -width) / 2;
      const dz = (i < 2 ? -depth : depth) / 2;
      return [
        x + dx * Math.cos(a) + dz * Math.sin(a),
        y - height / 2,
        z - dx * Math.sin(a) + dz * Math.cos(a),
      ] as Point;
    });
    const top = base.map(([u, v, d]): Point => [u, v + height, d]);
    function face(points: Point[], brightness: number) {
      trace(points);
      ctx.closePath();
      const finish = ctx.createLinearGradient(
        p.x - width / 2,
        p.y - height / 2,
        p.x + width / 2,
        p.y + height / 2
      );
      finish.addColorStop(0, tint(color, brightness * 1.16));
      finish.addColorStop(1, tint(color, brightness * 0.8));
      ctx.fillStyle = finish;
      ctx.fill();
      ctx.lineWidth = 0.011;
      ctx.strokeStyle = 'rgba(255,255,255,.36)';
      ctx.stroke();
    }
    base.forEach((pt, i) => {
      const j = (i + 1) % base.length;
      const left = project(pt),
        right = project(base[j]);
      if (right.x >= left.x) return;
      const light =
        0.65 +
        (0.24 * (left.x - right.x)) /
          Math.hypot(left.x - right.x, left.z - right.z);
      face([pt, base[j], top[j], top[i]], light);
    });
    face(top, 1.16);
  }
  const labels: Extract<Drawing, { shape: 'text' }>[] = [];
  for (const item of stage.items) {
    if (item.shape === 'text') labels.push(item);
    else if (item.shape === 'path') {
      trace(item.points);
      if (item.fill) {
        ctx.fillStyle = item.fill;
        ctx.fill();
      }
      ctx.strokeStyle = item.color;
      ctx.lineWidth = item.width;
      ctx.stroke();
    } else solid(item);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { center, text, color, size } of labels) {
    const p = project(center);
    ctx.font = `bold ${size * 100}px "Malgun Gothic", sans-serif`;
    ctx.save();
    ctx.scale(0.01, 0.01);
    ctx.strokeStyle = 'rgba(4,10,19,.85)';
    ctx.lineWidth = 4.7;
    ctx.strokeText(text, p.x * 100, p.y * 100);
    ctx.fillStyle = color;
    ctx.fillText(text, p.x * 100, p.y * 100);
    ctx.restore();
  }
}
