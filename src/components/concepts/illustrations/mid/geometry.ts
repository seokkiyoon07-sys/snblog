export type Point = [number, number];
export const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
export const times = (a: Point, n: number): Point => [a[0] * n, a[1] * n];
export const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
export const cross = (a: Point, b: Point) => a[0] * b[1] - a[1] * b[0];
export const len = (p: Point) => Math.hypot(...p);
export const dist = (p: Point, q: Point) => len(sub(p, q));
export const towards = (a: Point, b: Point, t: number) =>
  add(a, times(sub(b, a), t));
export const along = (a: Point, b: Point, d: number) =>
  towards(a, b, d / (dist(a, b) || 1));
export const project = (p: Point, a: Point, b: Point) =>
  towards(a, b, dot(sub(p, a), sub(b, a)) / dist(a, b) ** 2);
export const angle = (a: Point, p: Point, b: Point) => {
  const u = sub(a, p),
    v = sub(b, p);
  return len(u) && len(v)
    ? (Math.atan2(Math.abs(cross(u, v)), dot(u, v)) * 180) / Math.PI
    : null;
};
export const plane =
  (x: number, y: number, k: number) =>
  ([u, v]: Point): Point => [x + k * u, y - k * v];
export const A: Point = [0, 0],
  B: Point = [5, 0];
export const equalC: Point = [2.5, Math.sqrt(3) * 2.5];
export function centers(C: Point) {
  const a = dist(B, C),
    b = dist(A, C),
    c = dist(A, B);
  if (Math.abs(cross(sub(B, A), sub(C, A))) / Math.max(a, b, c) ** 2 < 1e-3)
    return null;
  const O: Point = [c / 2, (dot(C, C) - c * C[0]) / (2 * C[1])];
  const G = times(add(B, C), 1 / 3),
    H = sub(add(B, C), times(O, 2));
  // Barycentric weights of the incenter, then change one sign per excenter.
  const weighted = (u: number, v: number, w: number) =>
    times(add(times(B, v), times(C, w)), 1 / (u + v + w));
  const I = weighted(a, b, c);
  const ex = [weighted(-a, b, c), weighted(a, -b, c), weighted(a, b, -c)];
  const vertices = [A, B, C];
  const sides = vertices.map(
    (_, i) => [vertices[(i + 1) % 3], vertices[(i + 2) % 3]] as const
  );
  const cosSigns = sides.map(([p, q], i) =>
    dot(sub(p, vertices[i]), sub(q, vertices[i]))
  );
  const right = cosSigns.findIndex(v => Math.abs(v) < 1e-10);
  const equilateral = dist(O, G) < 1e-10;
  return {
    O,
    G,
    H,
    I,
    ex,
    vertices,
    sides,
    right,
    equilateral,
    kind: equilateral
      ? '정삼각형'
      : right >= 0
        ? '직각삼각형'
        : Math.min(...cosSigns) < 0
          ? '둔각삼각형'
          : '예각삼각형',
  };
}
export function goal(x: number, a = 9, b = 16) {
  const t = Math.sqrt(a * b),
    r = (a + b) / 2;
  return { t, r, degrees: angle([0, a], [x, 0], [0, b]), maximum: x === t };
}
export function ramp(x: number, y: number) {
  const m = y / x;
  return {
    m,
    degrees: (Math.atan(m) * 180) / Math.PI,
    within: 12 * y <= x,
    boundary: 12 * y === x,
  };
}
