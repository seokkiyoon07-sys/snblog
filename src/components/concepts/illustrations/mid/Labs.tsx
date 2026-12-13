'use client';
import { Fragment, useState } from 'react';
import {
  A,
  B,
  add,
  along,
  centers,
  dist,
  equalC,
  goal,
  plane,
  project,
  ramp,
  sub,
  towards,
  type Point,
} from './geometry';
import {
  Arc,
  Dot,
  Graph,
  Label,
  Line,
  Plate,
  Poly,
  Right,
  Ring,
  Switches,
  blue,
  css,
  ink,
  muted,
  red,
} from './Plate';

const fmt = (v: number, d = 2) => String(Number(v.toFixed(d)));
const coord = (p: Point) => '(' + fmt(p[0]) + ', ' + fmt(p[1]) + ')';
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
function Scale({
  label,
  value,
  onChange,
  min,
  max,
  unit = '',
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  unit?: string;
  step?: number;
}) {
  return (
    <label>
      {label}
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(e.target.valueAsNumber)}
      />
      <output>
        {fmt(value)}
        {unit}
      </output>
    </label>
  );
}
export function Sight() {
  const [x, move] = useState(12);
  const { t, r, degrees, maximum } = goal(x);
  const k = 12,
    map = plane(102, 330, k);
  const a = map([0, 9]),
    b = map([0, 16]),
    p = map([x, 0]),
    o = map([t, r]),
    touch = map([t, 0]);
  const stops = [6, t, 24];
  return (
    <Plate
      tag="시야각 실험"
      heading={
        <>
          {maximum ? '최대점 T' : '선수 P'}　∠APB ={' '}
          <strong>
            {degrees === null ? '미정의' : degrees.toFixed(2) + '°'}
          </strong>
        </>
      }
      note={
        <>
          골대 두 포스트가 이동선의 같은 쪽에 있고, 선수가 골라인에서 경기장
          안쪽으로 움직일 때, 접점이 이동 구간 안에 있으면 그 점에서 골대가 가장
          넓은 각으로 보인다.
        </>
      }
    >
      <Graph
        alt="골라인 위 두 포스트 A, B와 이동선 위 선수 P. 선수 위치를 좌우로 옮겨 보세요."
        w={480}
        h={394}
        drag={([u]) => move(clamp((u - 102) / k, 0, 24))}
      >
        <Ring p={o} r={r * k} />
        <Line p={o} q={touch} color={blue} dash />
        <Dot p={o} color={blue} />
        <Label p={o} x={16} y={-12} color={blue}>
          O
        </Label>
        <Line p={[102, 36]} q={[102, 330]} color={muted} />
        <Label p={[92, 52]} textAnchor="end">
          골라인
        </Label>
        <Line p={a} q={b} width={6} color={blue} />
        <Line p={map([0, 0])} q={map([24, 0])} width={2} />
        <Label p={[432, 330]}>이동선</Label>
        <Right p={touch} a={o} b={map([24, 0])} />
        <Poly pts={[a, p, b]} color={red} fill="none" />
        <Arc p={p} a={a} b={b} r={53} />
        {[a, b].map((v, i) => (
          <Fragment key={i}>
            <Dot p={v} color={blue} r={5} />
            <Label p={v} x={-10} textAnchor="end">
              {i ? 'B (0, 16)' : 'A (0, 9)'}
            </Label>
          </Fragment>
        ))}
        {[0, 6, 12, 18, 24].map(v => (
          <Fragment key={v}>
            <Line p={map([v, 0])} q={map([v, -0.5])} />
            <Label p={map([v, 0])} y={22}>
              {v}
            </Label>
          </Fragment>
        ))}
        <Dot p={touch} color={blue} r={5} />
        <Label p={touch} y={48} color={blue}>
          {maximum ? 'P = T · 최대' : 'T · 접점'}
        </Label>
        <Dot p={p} r={6} color={red} />
        <Ring p={p} r={11} color={red} />
        {!maximum && (
          <Label p={p} x={19} y={-18} color={red}>
            P
          </Label>
        )}
      </Graph>
      <div className={css.controls}>
        <Scale
          label="선수 위치 x"
          value={x}
          onChange={move}
          min={0}
          max={24}
          step={0.1}
        />
        <Switches
          name="시야각 비교"
          labels={stops.map(v => 'x = ' + v + (v === t ? ' · 최대' : ''))}
          index={stops.indexOf(x)}
          onPick={i => move(stops[i])}
        />
      </div>
    </Plate>
  );
}
export function Slope() {
  const [x, setX] = useState(360),
    [y, setY] = useState(30);
  const { m, degrees, boundary, within } = ramp(x, y);
  const stops = [29, 30, 31];
  const k = Math.min(390 / x, 126 / y),
    a: Point = [30, 174],
    b: Point = [30 + x * k, 174],
    c: Point = [b[0], 174 - y * k];
  const base = add(b, [0, (-k * x) / 12]);
  const mid = towards(a, c, 0.56);
  return (
    <Plate
      tag="경사로 실측 모형"
      heading={
        <span aria-live="polite" style={{ color: within ? blue : red }}>
          일반 기울기 기준 {within ? '이하' : '초과'}
          {boundary ? ' · 경계값' : ''}
        </span>
      }
      note={
        <>
          <a
            href="https://www.law.go.kr/LSW/flDownload.do?bylClsCd=110201&flSeq=159224937#page=9"
            target="_blank"
            rel="noreferrer"
          >
            대한민국 편의증진법 시행규칙 별표 1 제12호
          </a>{' '}
          경사로의 일반 기울기 기준 1/12 이하. 폭·참·손잡이 등은 별도
          요건입니다. 기존 시설에서 높이 1 m 이하이고 구조상 일반 기준을 지키기
          어려우며 상시 보조 서비스가 제공되는 등 완화 요건을 모두 충족할 때만
          1/8까지 허용됩니다.
        </>
      }
    >
      <Graph
        w={512}
        h={232}
        alt="수평거리와 높이차의 축척이 같은 경사로와 기준선"
      >
        <Poly pts={[a, b, c]} color={blue} />
        <Line p={a} q={c} color={blue} width={3} />
        <Line p={a} q={base} color={red} dash width={2} />
        <Right a={a} p={b} b={c} r={Math.min(10, k * y * 0.65)} />
        <Arc a={b} p={a} b={c} r={76} />
        <Label p={towards(a, b, 0.5)} y={25}>
          Δx = {x} cm
        </Label>
        <Label p={towards(b, c, 0.5)} x={8} textAnchor="start">
          Δy {y} cm
        </Label>
        <Label p={mid} y={-23} color={blue}>
          {degrees.toFixed(2)}°
        </Label>
        <Line p={[32, 25]} q={[70, 25]} color={red} dash />
        <Label p={[80, 25]} textAnchor="start" color={red}>
          기준 1/12
        </Label>
        <Dot p={c} color={blue} />
        <Dot p={a} />
      </Graph>
      <div className={css.readout}>
        <div className={css.measurements}>
          <span>
            기울기{' '}
            <b>
              m = {y} / {x} ≈ {m.toFixed(4)}
            </b>
          </span>
          <span>
            경사도 <b>{(m * 100).toFixed(2)}%</b>
          </span>
          <span>
            각도 <b>{degrees.toFixed(2)}°</b>
          </span>
        </div>
        12 × {y} = {12 * y} {boundary ? '=' : within ? '＜' : '＞'} {x} cm
      </div>
      <div className={css.controls}>
        <Scale
          label="수평거리 Δx"
          value={x}
          onChange={setX}
          min={120}
          max={600}
          unit=" cm"
        />
        <Scale
          label="높이차 Δy"
          value={y}
          onChange={setY}
          min={5}
          max={60}
          unit=" cm"
        />
        <Switches
          name="수평거리 360 cm에서 비교"
          labels={stops.map(v => '360 × ' + v + ' cm')}
          index={x === 360 ? stops.indexOf(y) : -1}
          onPick={i => {
            setX(360);
            setY(stops[i]);
          }}
        />
      </div>
    </Plate>
  );
}

const samples: Point[] = [[1, 3], [1, 2], [1, 1], equalC, [2, 0]];
const modes = [
  '외심 O',
  '내심 I',
  '무게중심 G',
  '수심 H',
  '방심',
  '오일러 직선',
];
const tips = [
  '세 꼭짓점까지의 거리가 같아요. 세 변의 수직이등분선이 만나는 점입니다.',
  '세 변까지의 수직거리가 같아요. 이 거리가 내접원의 반지름입니다.',
  '두께와 밀도가 일정한 삼각형 판의 균형점입니다. 각 중선을 꼭짓점 쪽부터 2 ∶ 1로 나눠요.',
  '각 꼭짓점에서 맞은편 변이나 그 연장선에 내린 세 수선이 한 점에서 만나요.',
  '한 변과 나머지 두 변의 연장선에 접하는 원의 중심이에요. 꼭짓점마다 하나씩 있어요.',
  '세 점은 오일러 직선 위에 있고, OG ∶ GH = 1 ∶ 2입니다.',
];
export function TriangleLab() {
  const [c, set] = useState<Point>(samples[0]),
    [mode, choose] = useState(0),
    [which, select] = useState(0);
  const data = centers(c);
  const vertices = [A, B, c];
  const main = data
    ? [data.O, data.I, data.G, data.H, data.ex[which], data.G][mode]
    : null;
  const circle =
    main && data
      ? mode === 0
        ? dist(main, A)
        : mode === 1 || mode === 4
          ? dist(main, project(main, ...data.sides[mode === 1 ? 0 : which]))
          : 0
      : 0;
  const extents = [...vertices, [-1, 4.6], [6, -1.8]] as Point[];
  if (main && data) {
    extents.push(add(main, [circle, circle]), sub(main, [circle, circle]));
    if (mode === 5) extents.push(data.H, data.O);
  }
  const lo = Math.min(...extents.map(p => p[0])),
    hi = Math.max(...extents.map(p => p[0]));
  const bot = Math.min(...extents.map(p => p[1])),
    top = Math.max(...extents.map(p => p[1]));
  // Keep the inverse transform stable for the whole drag, even when a
  // circumcircle or excircle grows rapidly near a degenerate triangle.
  const [locked, lock] = useState<{ k: number; ox: number; oy: number } | null>(
    null
  );
  const fit = Math.min(454 / (hi - lo), 345 / (top - bot));
  const { k, ox, oy } = locked ?? {
    k: fit,
    ox: 260 - (fit * (lo + hi)) / 2,
    oy: 210 + (fit * (top + bot)) / 2,
  };
  const map = plane(ox, oy, k);
  const names = ['A', 'B', 'C'];
  const centerName = ['O', 'I', 'G', 'H', 'I(' + names[which] + ')', 'G'][mode];
  const euler = mode === 5;
  const marks: { p: Point; name: string }[] =
    data && main
      ? euler
        ? data.equilateral
          ? [{ name: 'O = G = H', p: data.G }]
          : [
              { p: data.O, name: 'O' },
              { p: data.G, name: 'G' },
              { p: data.H, name: 'H' },
            ]
        : [{ p: main, name: centerName }]
      : [];
  const preset = samples.findIndex(v => dist(c, v) < 1e-10);
  const setAxis = (i: number, v: number) =>
    set(i === 0 ? [v, c[1]] : [c[0], v]);
  return (
    <Plate
      tag="삼각형의 오심"
      heading={
        <>
          {data?.kind ?? '삼각형을 만들 수 없어요'}　C {coord(c)}
        </>
      }
      note="A (0, 0)와 B (5, 0)는 고정입니다. 그림에서 C를 끌거나 아래에서 좌표를 바꿔 보세요. 중심이 멀어지면 같은 비율로 축소합니다."
    >
      <div className={css.controls}>
        <Switches
          name="중심 선택"
          labels={modes}
          index={mode}
          onPick={choose}
        />
        {mode === 4 && (
          <Switches
            name="방심 선택"
            labels={names.map(s => s + ' 맞은편')}
            index={which}
            onPick={select}
          />
        )}
      </div>
      <Graph
        w={520}
        h={420}
        alt="점 C를 옮길 수 있는 삼각형과 중심 작도"
        drag={([x, y], first) => {
          if (first) lock({ k, ox, oy });
          set([clamp((x - ox) / k, -1, 6), clamp((oy - y) / k, -1.8, 4.6)]);
        }}
        onRelease={() => lock(null)}
      >
        {data && main && (
          <>
            {circle > 0 && <Ring p={map(main)} r={circle * k} />}
            {data.sides.map(([p, q], i) => {
              const v = vertices[i],
                mid = towards(p, q, 0.5);
              const foot = project(mode === 3 ? v : main, p, q);
              const outside = dist(foot, p) + dist(foot, q) > dist(p, q) + 1e-9;
              const end = dist(p, foot) > dist(q, foot) ? q : p;
              if (mode === 2)
                return (
                  <Fragment key={i}>
                    <Line p={map(v)} q={map(mid)} color={blue} />
                    <Dot p={map(mid)} color={blue} />
                  </Fragment>
                );
              if (euler) return null;
              const from = mode === 3 ? v : main;
              const rightDir = dist(foot, p) > dist(foot, q) ? p : q;
              return (
                <Fragment key={i}>
                  {mode === 0 && <Line p={map(v)} q={map(main)} color={blue} />}
                  {outside && (
                    <Line p={map(foot)} q={map(end)} color={muted} dash />
                  )}
                  {mode === 3 && (
                    <Line p={map(main)} q={map(v)} color={blue} dash />
                  )}
                  <Line
                    p={map(from)}
                    q={map(foot)}
                    color={blue}
                    dash={mode === 0}
                  />
                  {dist(from, foot) * k > 6 && (
                    <Right
                      p={map(foot)}
                      a={map(from)}
                      b={map(rightDir)}
                      r={Math.min(9, dist(from, foot) * k * 0.8)}
                    />
                  )}
                  <Dot p={map(foot)} r={2.6} color={blue} />
                </Fragment>
              );
            })}
            {euler && !data.equilateral && (
              <Line
                p={along(map(data.O), map(data.H), -24)}
                q={along(map(data.H), map(data.O), -24)}
                color={red}
                width={2.5}
              />
            )}
            {data.right >= 0 && (
              <Right
                p={map(vertices[data.right])}
                a={map(data.sides[data.right][0])}
                b={map(data.sides[data.right][1])}
                r={14}
              />
            )}
          </>
        )}
        <Poly pts={vertices.map(map)} fill="none" />
        {vertices.map((v, i) => {
          const coincident = marks.find(m => dist(m.p, v) < 1e-8);
          if (vertices.slice(0, i).some(pt => dist(v, pt) < 1e-9)) return null;
          return (
            <Fragment key={i}>
              <Dot
                p={map(v)}
                color={i === 2 ? blue : ink}
                r={i === 2 ? 6 : 4}
              />
              <Label
                p={map(v)}
                x={i === 0 ? -14 : i === 1 ? 14 : 0}
                y={i === 2 ? (c[1] >= 0 ? -22 : 22) : c[1] >= 0 ? 16 : -16}
                size={20}
              >
                {names[i]}
                {coincident ? ' = ' + coincident.name : ''}
              </Label>
            </Fragment>
          );
        })}
        <Ring p={map(c)} r={12} />
        {marks.map(({ p, name }, i) => (
          <Fragment key={name}>
            <Dot p={map(p)} r={5} color={red} />
            {!vertices.some(v => dist(p, v) < 1e-8) && (
              <Label
                p={map(p)}
                color={red}
                x={euler && i === 2 ? -14 : 9}
                y={euler && i === 1 ? -19 : 19}
                size={20}
              >
                {name}
              </Label>
            )}
          </Fragment>
        ))}
      </Graph>
      <div className={css.readout} aria-live="polite">
        {data ? (
          <>
            <strong>
              {marks.map(m => m.name + ' ' + coord(m.p)).join('　')}
              {data.right >= 0 ? '　∠' + names[data.right] + ' = 90°' : ''}
            </strong>
            <br />
            {euler && data.equilateral
              ? '세 중심이 한 점에 겹쳐 오일러 직선은 하나로 정해지지 않고 거리의 비도 정의되지 않아요.'
              : tips[mode]}
          </>
        ) : (
          <strong>
            꼭짓점이 겹치거나 거의 일직선이에요. C를 옮겨 삼각형을 만들어
            주세요.
          </strong>
        )}
      </div>
      <div className={css.controls}>
        <Switches
          name="삼각형 예시"
          labels={['예각', '직각', '둔각', '정삼각형', '일직선']}
          index={preset}
          onPick={i => set(samples[i])}
        />
        <Scale
          label="C의 x좌표"
          min={-1}
          max={6}
          step={0.1}
          value={c[0]}
          onChange={v => setAxis(0, v)}
        />
        <Scale
          label="C의 y좌표"
          min={-1.8}
          max={4.6}
          step={0.1}
          value={c[1]}
          onChange={v => setAxis(1, v)}
        />
      </div>
    </Plate>
  );
}
