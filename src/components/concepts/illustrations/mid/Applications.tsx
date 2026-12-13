import { Fragment } from 'react';
import { plane, towards, type Point } from './geometry';
import {
  Arc,
  Dot,
  Graph,
  Label,
  Line,
  Plate,
  Poly,
  Right,
  blue,
  css,
  ink,
  muted,
  paper,
  red,
  rule,
} from './Plate';

export function Earth() {
  const theta = (7.2 * Math.PI) / 180;
  // A large-radius sector keeps both equal angles legible without changing the angle.
  const o: Point = [222, 348],
    r = 222;
  const polar = (d: number, t: number): Point => [
    o[0] - d * Math.sin(t),
    o[1] - d * Math.cos(t),
  ];
  const a = polar(r, theta),
    s = polar(r, 0),
    stick = polar(307, theta),
    sun: Point = [a[0], 26];
  return (
    <Plate
      tag="평행선과 엇각"
      heading="한 바퀴의 1/50을 재다"
      note="클레오메데스가 전한 모형입니다. 두 도시가 같은 자오선 위에 있고 하지 정오에 시에네의 태양이 천정에 있다고 가정합니다."
    >
      <div className={css.row}>
        <div>
          <Graph
            w={358}
            h={382}
            alt="지구 중심 O와 두 도시를 이은 반지름, 알렉산드리아 수직선과 평행한 두 태양광선"
          >
            <path
              d={
                'M' +
                polar(r, 0.82) +
                ' A222 222 0 0 1 ' +
                polar(r, -0.61) +
                ' L' +
                o +
                'Z'
              }
              fill={paper}
            />
            <path
              d={'M' + polar(r, 0.82) + ' A222 222 0 0 1 ' + polar(r, -0.61)}
              stroke={ink}
              strokeWidth="1.7"
              fill="none"
            />
            <path
              d={'M' + a + ' A222 222 0 0 1 ' + s}
              stroke={red}
              strokeWidth="4"
              fill="none"
            />
            <Line p={o} q={stick} color={blue} />
            <Line p={a} q={stick} color={blue} width={3} />
            <Line p={s} q={o} color={blue} />
            {[a, s].map(([x, y], i) => (
              <Fragment key={i}>
                <Line p={[x, 20]} q={[x, y]} color={muted} dash />
                <Poly
                  pts={[
                    [x - 3, 39],
                    [x, 47],
                    [x + 3, 39],
                  ]}
                  color={muted}
                  fill={muted}
                />
              </Fragment>
            ))}
            <Arc p={a} a={stick} b={sun} r={61} />
            <Arc p={o} a={a} b={s} r={95} />
            <Line p={[151, 60]} q={[186, 64]} color={red} />
            <Label p={[123, 58]} color={red} size={19}>
              7.2°
            </Label>
            <Line p={[216, 254]} q={[250, 234]} color={red} />
            <Label p={[275, 230]} color={red} size={19}>
              7.2°
            </Label>
            <Label p={[235, 30]} textAnchor="start">
              평행한 햇빛
            </Label>
            <Label p={[167, 94]} textAnchor="end" color={blue}>
              현지 수직선
            </Label>
            <Label p={a} x={-12} y={23} textAnchor="end">
              알렉산드리아
            </Label>
            <Label p={s} x={16} y={-14} textAnchor="start">
              시에네
            </Label>
            <Dot p={o} />
            <Dot p={a} />
            <Dot p={s} />
            <Label p={o} y={20}>
              지구 중심 O
            </Label>
          </Graph>
        </div>
        <div>
          <b>평행한 두 광선 사이의 엇각</b>
          <div className={css.formula}>7.2° / 360° = 1 / 50</div>
          <small>전승에 기록된 거리</small>
          <div>
            5,000 스타디온 × 50
            <br />= 250,000 스타디온
          </div>
          <small>수업에서 가정한 거리</small>
          <div>
            약 800 km × 50
            <br />
            <strong>≈ 40,000 km</strong>
          </div>
        </div>
      </div>
    </Plate>
  );
}
export function ScaleLaw() {
  return (
    <Plate
      tag="제곱·세제곱 법칙"
      heading="길이가 2배가 되면?"
      note="모양·밀도·재료·지지 방식이 같다고 가정합니다. 평균 하중은 무게를 다리의 전체 지지 단면적으로 나눈 값입니다."
    >
      <div className={css.row}>
        <div>
          <Graph
            w={324}
            h={248}
            alt="크기가 두 배인 두 동물의 옆모습과 다리의 단면 비교"
          >
            {[1, 2].map((k, i) => (
              <g
                key={i}
                transform={
                  'translate(' + (i ? 120 : 12) + ' 152) scale(' + k + ')'
                }
              >
                <path
                  d="M7 -29 Q-1 -46 9 -56 Q27 -68 58 -58 L64 -68 L68 -63 Q80 -62 84 -51 L89 -32 Q89 -19 96 -22 Q94 -12 86 -19 L78 -37 L71 -33 L68 0 H56 L54 -23 Q43 -18 26 -22 L21 0 H9 L12 -31 L4 -21 Z"
                  fill={blue}
                />
                <path
                  d="M62 -55 Q44 -61 60 -38 Q73 -37 69 -53"
                  fill="none"
                  stroke={paper}
                />
                <circle cx="77" cy="-51" r="1.6" fill={paper} />
                <path d="M9 0 H21 M56 0 H68" stroke={red} strokeWidth="3" />
              </g>
            ))}
            <Line p={[4, 155]} q={[320, 155]} />
            {[1, 2].map((k, i) => (
              <Fragment key={i}>
                <circle
                  cx={i ? 237 : 80}
                  cy={192}
                  r={k * 10}
                  fill={paper}
                  stroke={red}
                  strokeWidth="2"
                />
                <Label p={[i ? 237 : 80, 230]}>
                  길이 {k}배 · 단면 {k * k}배
                </Label>
              </Fragment>
            ))}
          </Graph>
        </div>
        <div>
          <table>
            <thead>
              <tr>
                <th>비교 항목</th>
                <th>일반식</th>
                <th>k = 2</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['길이', 'k', '2배'],
                ['단면적', 'k²', '4배'],
                ['무게', 'k³', '8배'],
                ['평균 하중', 'k³ / k²', '2배'],
              ].map(row => (
                <tr key={row[0]}>
                  {row.map(item => (
                    <td key={item}>{item}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className={css.formula}>
            k³ ÷ k² = <strong>k</strong>
          </div>
        </div>
      </div>
    </Plate>
  );
}
export function Loop() {
  const m = plane(71, 278, 57);
  const v = [m([0, 0]), m([3, 0]), m([0, 4])];
  const marks = [3, 5, 4].flatMap((n, i) =>
    Array.from({ length: n }, (_, j) => towards(v[i], v[(i + 1) % 3], j / n))
  );
  return (
    <Plate
      tag="밧줄 작도"
      heading="세 변의 길이는 3칸, 4칸, 5칸"
      note="같은 간격으로 표시한 12개의 점을 이은 닫힌 고리입니다. 수업용 작도 활동으로 제시합니다."
    >
      <div className={css.row}>
        <div>
          <Graph
            w={322}
            h={329}
            alt="좌표 (0,0), (3,0), (0,4)를 꼭짓점으로 하는 12칸 고리"
          >
            <Poly pts={v} color={blue} />
            <Right p={v[0]} a={v[1]} b={v[2]} r={22} />
            {marks.map((p, i) => (
              <Dot
                key={i}
                p={p}
                r={i === 0 || i === 3 || i === 8 ? 6 : 4}
                color={i === 0 || i === 3 || i === 8 ? red : blue}
              />
            ))}
            <Label p={[152, 302]}>3칸</Label>
            <Label p={[38, 162]}>4칸</Label>
            <Label p={[192, 145]}>5칸</Label>
            <Label p={v[0]} y={24} x={-19}>
              (0, 0)
            </Label>
            <Label p={v[1]} y={24} x={16}>
              (3, 0)
            </Label>
            <Label p={v[2]} y={-23}>
              (0, 4)
            </Label>
            <Label p={[125, 247]} color={red}>
              90°
            </Label>
          </Graph>
        </div>
        <div>
          <b>① 한 바퀴의 길이</b>
          <div className={css.formula}>3 + 4 + 5 = 12</div>
          <b>② 가장 긴 변의 제곱과 비교</b>
          <div className={css.formula}>3² + 4² = 9 + 16 = 5²</div>
          <strong>③ 피타고라스 정리의 역</strong>
          <span>5칸짜리 변의 맞은편 각은 직각입니다.</span>
        </div>
      </div>
    </Plate>
  );
}
export function Sheets() {
  const s = 151,
    l = s * Math.SQRT2;
  return (
    <Plate
      tag="닮음과 제곱근"
      heading="긴 변 ÷ 짧은 변 = √2"
      note="이상적 모형은 비율을 정확히 유지합니다. ISO 216 공칭 치수는 A3 420 × 297 mm, A4 210 × 297 mm, A5 210 × 148 mm로, 밀리미터 단위에서 차이가 납니다."
    >
      <div className={css.row}>
        {[false, true].map((second, i) => {
          const w = second ? l / 2 : l,
            x = (310 - w) / 2;
          return (
            <div key={i}>
              <b>
                {second
                  ? '② 남긴 A4를 가로로 자르기'
                  : '① 가로형 A3를 세로로 자르기'}
              </b>
              <Graph
                w={310}
                h={222}
                alt={second ? 'A4에서 A5 두 장' : 'A3에서 A4 두 장'}
              >
                <rect
                  x={x}
                  y={34}
                  width={w}
                  height={s}
                  fill={paper}
                  stroke={blue}
                  strokeWidth={1.7}
                />
                <rect
                  x={x}
                  y={34}
                  width={second ? w : w / 2}
                  height={second ? s / 2 : s}
                  fill={blue}
                  opacity=".09"
                />
                <Line
                  p={second ? [x, 34 + s / 2] : [155, 34]}
                  q={second ? [x + w, 34 + s / 2] : [155, 34 + s]}
                  color={red}
                  dash
                  width={2}
                />
                <Label p={[155, 16]}>{second ? 'L / 2' : 'L'}</Label>
                <Label p={[x - 20, 110]}>S</Label>
                <Label
                  p={second ? [155, 72] : [155 - w / 4, 110]}
                  color={blue}
                  size={21}
                >
                  {second ? 'A5' : 'A4'}
                </Label>
                <Label
                  p={second ? [155, 148] : [155 + w / 4, 110]}
                  color={muted}
                  size={19}
                >
                  {second ? 'A5' : 'A4'}
                </Label>
                <Label p={[155, 207]} color={red}>
                  {second ? '높이 S / 2' : '너비 L / 2'}
                </Label>
              </Graph>
            </div>
          );
        })}
      </div>
      <div className={css.readout}>
        긴 변 ÷ 짧은 변　
        <span className={css.formula}>L / S = S / (L / 2) = √2</span>
      </div>
    </Plate>
  );
}
export function Bridge() {
  const L = 440,
    f = 104,
    x0 = 270,
    y0 = 164;
  const point = (x: number): Point => [x0 + x, y0 - (4 * f * x * x) / (L * L)];
  const a = point(-L / 2),
    b = point(L / 2);
  return (
    <Plate
      tag="현수교의 축척 도해"
      heading="y = (4f / L²) x²"
      note="수평거리 1m당 전달 하중이 일정하고 케이블 자체 무게를 무시하는 연속하중 모형입니다. 등간격 행거는 연속하중의 근사입니다. 케이블 자체 무게만 작용하면 현수선이 됩니다."
    >
      <Graph
        w={540}
        h={294}
        alt="최저점이 원점이고 좌우 지지점이 같은 높이인 포물선과 등간격 행거"
      >
        {[a, b].map(([x, y]) => (
          <rect
            key={x}
            x={x - 6}
            y={y}
            width={12}
            height={238 - y}
            stroke={ink}
            fill={paper}
            strokeWidth={2}
          />
        ))}
        {Array.from({ length: 19 }, (_, i) => {
          const p = point(((i - 9) * L) / 20);
          return (
            <Line key={i} p={p} q={[p[0], 209]} color={muted} width={1.2} />
          );
        })}
        <Line p={[18, 209]} q={[522, 209]} width={6} />
        <Line p={[18, y0]} q={[522, y0]} color={muted} dash />
        <Line p={[270, 16]} q={[270, 198]} color={muted} dash />
        <path
          d={'M' + a + ' Q' + x0 + ' ' + (y0 + f) + ' ' + b}
          fill="none"
          stroke={blue}
          strokeWidth={3.4}
        />
        <Line p={a} q={b} color={rule} dash />
        <Line p={[127, a[1]]} q={[127, y0]} color={red} />
        <Label p={[127, 86]} color={red} size={21}>
          f
        </Label>
        {[a, b, point(0)].map((p, i) => (
          <Dot key={i} p={p} r={5} color={red} />
        ))}
        <Label p={a} x={22} y={-25} size={19}>
          (−L/2, f)
        </Label>
        <Label p={b} x={-22} y={-25} size={19}>
          (L/2, f)
        </Label>
        <Label p={[270, 186]} size={18}>
          O (0, 0)
        </Label>
        <Line p={[50, 261]} q={[490, 261]} color={blue} />
        {[50, 490].map(x => (
          <Line key={x} p={[x, 254]} q={[x, 268]} color={blue} />
        ))}
        <Label p={[270, 261]} color={blue} size={21}>
          경간 L
        </Label>
      </Graph>
    </Plate>
  );
}
