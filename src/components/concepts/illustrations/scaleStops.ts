// Mean distances and approximate periods from NASA's Solar System data.
// https://science.nasa.gov/learn/basics-of-space-flight/chapter1-2/
export const au = 149.6e9;
export const planets = [
  { name: '수성', au: 0.387, km: 4879, years: 0.241, color: 0xb9afa8 },
  { name: '금성', au: 0.723, km: 12104, years: 0.615, color: 0xffca72 },
  { name: '지구', au: 1, km: 12742, years: 1, color: 0x59c6ff },
  { name: '화성', au: 1.524, km: 6792, years: 1.88, color: 0xfa7345 },
  { name: '목성', au: 5.2, km: 142984, years: 11.86, color: 0xf4b889 },
  { name: '토성', au: 9.58, km: 120536, years: 29.46, color: 0xffdf96 },
  { name: '천왕성', au: 19.2, km: 51118, years: 84, color: 0x83f6fb },
  { name: '해왕성', au: 30.05, km: 49528, years: 164.8, color: 0x528cff },
];
export const moonSpan = 2 * 384400e3;
export const sunDiameter = 1.4e9;
export const orbitSpan = 2 * planets[7].au * au;

// Lengths in metres. Each step on the slider is a factor of ten.
export const stops = [
  { name: '2나노 공정', measure: '비교 길이', m: 2e-9, nano: true },
  { name: '3나노 공정', measure: '비교 길이', m: 3e-9, nano: true },
  { name: '금 나노 입자', measure: '지름', m: 30e-9 },
  { name: '가시광선', measure: '파장', m: 500e-9 },
  { name: '동물 세포', measure: '지름', m: 1e-5, world: '미시 세계' },
  { name: '꽃가루', measure: '지름', m: 1e-4 },
  { name: '모래알', measure: '폭', m: 0.001 },
  { name: '구슬', measure: '지름', m: 0.015 },
  { name: '축구공', measure: '지름', m: 0.22 },
  {
    name: '사람',
    measure: '키',
    m: 1.7,
    world: '일상 세계',
    spin: 0.12,
  },
  { name: '침엽수', measure: '높이', m: 15 },
  { name: '빌딩', measure: '높이', m: 150 },
  { name: '산', measure: '높이', m: 1500 },
  { name: '섬', measure: '폭', m: 15000 },
  { name: '소행성', measure: '지름', m: 150000 },
  { name: '위성', measure: '지름', m: 1500000 },
  {
    name: '지구',
    measure: '평균 지름',
    m: planets[2].km * 1000,
    world: '거시 세계',
    spin: 0.086,
  },
  { name: '달', measure: '궤도 지름', m: moonSpan, space: true },
  { name: '태양', measure: '지름', m: sunDiameter, space: true },
  { name: '지구', measure: '궤도 지름', m: 2 * au, space: true },
  {
    name: '목성',
    measure: '궤도 지름',
    m: 2 * planets[4].au * au,
    space: true,
  },
  { name: '해왕성', measure: '궤도 지름', m: orbitSpan, space: true },
].map(stop => ({ ...stop, log: Math.log10(stop.m) }));

export const landmarks = stops.filter(stop => stop.world);
export const nanoStops = stops.filter(stop => stop.nano);
export const first = stops[0].log;
export const last = stops[stops.length - 1].log;

// Exact stops belong to the pair that has just arrived. Both the 3D scene
// and the comparison ruler use this interval, including when scrubbing back.
export function comparisonAt(log: number) {
  const index = Math.max(
    1,
    stops.findIndex(stop => stop.log >= Math.min(log, last))
  );
  const before = stops[index - 1];
  const after = stops[index];
  const fraction = Math.max(
    0,
    Math.min(1, (log - before.log) / (after.log - before.log))
  );
  return { index, before, after, fraction, ratio: after.m / before.m };
}

export function pairLayout(log: number, width: number, height: number) {
  const { index, before, fraction, ratio } = comparisonAt(log);
  const smooth = (x: number) => {
    const u = Math.min(1, Math.max(0, x));
    return u * u * (3 - 2 * u);
  };
  const move = smooth(fraction / 0.74);
  const grow = smooth((fraction - 0.18) / 0.82);
  const size = Math.min(0.49 * width, 0.69 * height);
  const ground = -size / 2;
  const place = (x: number, scale: number) => ({
    x: (x - 0.5) * width,
    y: ground + (size * scale) / 2,
    size: size * scale,
  });
  const pair = [
    {
      index: index - 1,
      ...place(0.68 - 0.47 * move, 1 - (1 - 1 / ratio) * move),
    },
    { index, ...place(0.93 - 0.25 * grow, grow) },
  ];
  if (index > 2 && move < 1) {
    pair.push({
      index: index - 2,
      ...place(0.21 - 0.42 * move, stops[index - 2].m / before.m),
    });
  }
  return pair;
}

// Carry any remaining time into the next hold or zoom, even at low frame rates.
export function advanceTour(log: number, hold: number, seconds: number) {
  const speed = 0.72;
  for (const stop of stops) {
    if (stop.log <= log) continue;
    if (seconds < hold) return { log, hold: hold - seconds };
    seconds -= hold;
    const duration = (stop.log - log) / speed;
    if (seconds < duration) return { log: log + speed * seconds, hold: 0 };
    seconds -= duration;
    log = stop.log;
    hold = stop.nano ? 2.9 : stop.world || stop.space ? 2.1 : 1.45;
  }
  return { log: last, hold: 0 };
}

export function lengthLabel(m: number) {
  if (m >= 1e11) return Number((m / 1e11).toPrecision(4)) + '억 km';
  if (m < 1e-6) return Number((m * 1e9).toPrecision(5)) + ' nm';
  const [factor, unit] =
    m < 0.001
      ? ([1e6, 'μm'] as const)
      : m < 0.01
        ? ([1e3, 'mm'] as const)
        : m < 1
          ? ([100, 'cm'] as const)
          : m < 1000
            ? ([1, 'm'] as const)
            : ([0.001, 'km'] as const);
  return (
    Number((m * factor).toPrecision(5)).toLocaleString('ko-KR') + ' ' + unit
  );
}

export function ratioLabel(n: number) {
  const inverse = n < 1;
  if (inverse) n = 1 / n;
  const [base, suffix] =
    n >= 1e16
      ? ([1e16, '경'] as const)
      : n >= 1e12
        ? ([1e12, '조'] as const)
        : n >= 1e8
          ? ([1e8, '억'] as const)
          : n >= 1e4
            ? ([1e4, '만'] as const)
            : ([1, ''] as const);
  const rounded = Number((n / base).toPrecision(3));
  return (
    (Math.abs(rounded * base - n) > n * 1e-9 ? '약 ' : '') +
    (inverse ? '1 / ' : '') +
    rounded.toLocaleString('ko-KR') +
    suffix +
    (inverse ? '' : suffix ? ' 배' : '배')
  );
}
