export function overshoot(capacity: number, footprint: number) {
  return capacity >= footprint ? 366 : Math.round((365 * capacity) / footprint);
}
export function dayLabel(n: number) {
  const d = new Date(Date.UTC(2025, 0, n));
  return n > 365
    ? '연내 초과 없음'
    : d.getUTCMonth() + 1 + '월 ' + d.getUTCDate() + '일';
}
export function access(home: number, bridge: boolean) {
  // A square block takes three minutes. The river lies between columns 3 and 4.
  const xy = (n: number) => [n % 8, Math.floor(n / 8)];
  const [x, y] = xy(home);
  const nodes = Array.from({ length: 40 }, (_, n) => n);
  const edges = nodes.flatMap(n => {
    const [u, v] = xy(n);
    const out: number[][] = [];
    if (u !== 7 && (u !== 3 || v === 0 || (bridge && v === 3)))
      out.push([n, n + 1]);
    if (v !== 4) out.push([n, n + 8]);
    return out;
  });
  const cost = nodes.map(n => (n === home ? 0 : Infinity));
  const queue = [home];
  for (const here of queue)
    for (const [a, b] of edges) {
      const next = a === here ? b : b === here ? a : -1;
      if (next >= 0 && cost[next] === Infinity) {
        cost[next] = cost[here] + 3;
        queue.push(next);
      }
    }
  return {
    cost,
    edges,
    points: nodes.map(n => {
      const [u, v] = xy(n);
      return {
        x: 59 + u * 52,
        y: 29 + v * 46,
        d: Math.hypot(u - x, v - y) * 3,
      };
    }),
  };
}
export function buffet(full: number, extra: number) {
  return [7000, 3000, -1000][full] - extra;
}
export function orbitPath(ratio: number) {
  // Conic in polar coordinates for release tangential to a circular planet.
  const pts: number[][] = [];
  for (let i = 0; i <= 240; i++) {
    const angle = (Math.PI * i) / 120,
      den = 1 + (ratio * ratio - 1) * Math.cos(angle);
    if (den <= 0) break;
    const r = (86 * ratio * ratio) / den;
    if (r > 380) break;
    pts.push([350 + Math.sin(angle) * r, 130 - Math.cos(angle) * r]);
    if (r <= 57) break;
  }
  return pts;
}
