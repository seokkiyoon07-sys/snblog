import { Fragment } from 'react';
import {
  A,
  B,
  add,
  along,
  centers,
  plane,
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
  blue,
  css,
  ink,
  muted,
  paper,
  red,
  rule,
} from './Plate';

function EuclidStep({ n }: { n: number }) {
  const p: Point = [65, 41],
    q: Point = [90, 110],
    t: Point = [191, 80];
  const a: Point = [19, 124],
    b: Point = [184, 124],
    c: Point = [79, 45];
  return (
    <Graph
      w={214}
      h={158}
      alt={
        [
          '한쪽 내각의 합이 180도보다 작을 때 두 직선이 만나는 쪽',
          '평행선에 생긴 엇각과 동위각',
          '삼각형 한 꼭짓점을 지나는 평행선',
        ][n]
      }
    >
      {n < 2 ? (
        <>
          {[p, q].map((v, i) => (
            <Line
              key={i}
              p={along(v, n ? [191, v[1]] : t, -(v[0] - 12))}
              q={n ? [201, v[1]] : t}
              color={blue}
            />
          ))}
          <Line p={along(p, q, -32)} q={along(q, p, -35)} />
          <Arc p={p} a={q} b={n ? [191, p[1]] : t} r={20} />
          <Arc p={q} a={p} b={n ? [10, q[1]] : t} r={20} />
          {n ? (
            <>
              <Arc p={q} a={[191, q[1]]} b={along(q, p, -40)} r={20} />
              <Label p={[94, 62]} color={red}>
                α
              </Label>
              <Label p={[62, 90]} color={red}>
                α
              </Label>
              <Label p={[120, 129]} color={red}>
                α
              </Label>
            </>
          ) : (
            <>
              <Dot p={t} color={red} />
              <Label p={[179, 53]}>교점</Label>
            </>
          )}
        </>
      ) : (
        <>
          <Poly pts={[a, b, c]} />
          <Line p={[8, c[1]]} q={[206, c[1]]} color={blue} />
          <Arc a={[8, c[1]]} b={a} p={c} r={23} />
          <Arc a={c} b={b} p={a} r={23} />
          <Arc a={a} b={c} p={b} r={31} color={blue} />
          <Arc a={b} b={[206, c[1]]} p={c} r={31} color={blue} />
          <Arc p={c} a={a} b={b} r={16} color={ink} />
          <Label p={[80, 20]}>180°</Label>
        </>
      )}
    </Graph>
  );
}
export function Euclid() {
  return (
    <Plate
      tag="논리의 흐름"
      heading="평행선에서 삼각형의 내각 합까지"
      note="I.29에서는 두 직선이 평행하다는 조건에서 각의 크기가 같다는 결론으로 나아갑니다. I.31은 평행선의 작도, I.32는 삼각형의 각에 관한 명제입니다."
    >
      <div className={css.flow}>
        {['① 제5공준', '② 평행선의 성질 · I.29', '③ 평행선 작도 · I.31–32'].map(
          (v, i) => (
            <div key={i}>
              <b>{v}</b>
              <EuclidStep n={i} />
              <span>
                {
                  [
                    '같은 쪽 내각의 합이 180°보다 작으면 두 직선은 그쪽에서 만납니다.',
                    '두 직선이 평행하다 → 엇각끼리, 동위각끼리 크기가 같습니다.',
                    '꼭짓점에 밑변과 평행한 선을 그으면 세 내각이 모여 180°가 됩니다.',
                  ][i]
                }
              </span>
            </div>
          )
        )}
      </div>
    </Plate>
  );
}
export function Euler() {
  const C: Point = [1, 3],
    { O, G, H } = centers(C)!;
  const map = plane(30, 242, 58);
  const mid = towards(A, B, 0.5);
  return (
    <Plate
      tag="닮음으로 증명하기"
      heading="H → G → O　·　HG ∶ GO = 2 ∶ 1"
      note="예각 부등변삼각형 A (0, 0), B (5, 0), C (1, 3)입니다. 정삼각형에서는 세 점이 일치하므로 오일러 직선이 하나로 정해지지 않습니다."
    >
      <div className={css.row}>
        <div>
          <Graph
            w={354}
            h={286}
            alt="무게중심 G를 중심으로 수심 H를 반대쪽으로 절반만큼 옮기면 외심 O"
          >
            <Poly pts={[A, B, C].map(map)} />
            <Line p={map(C)} q={map(mid)} dash color={muted} />
            <Line p={map(C)} q={map([1, 0])} color={blue} />
            <Line p={map(mid)} q={map([2.5, 2.3])} color={blue} />
            <Right p={map([1, 0])} a={map(B)} b={map(C)} />
            <Right p={map(mid)} a={map(B)} b={map(O)} />
            <Line
              p={map([0, 5 / 3])}
              q={map([4.5, 1 / 6])}
              color={red}
              width={2.4}
            />
            {[A, B, C, H, G, O, mid].map((p, i) => (
              <Fragment key={i}>
                <Dot p={map(p)} color={i >= 3 && i < 6 ? red : ink} />
                <Label
                  p={map(p)}
                  x={[0, 0, 0, -14, -1, 12, 0][i]}
                  y={[19, 19, -21, -14, -18, 18, 19][i]}
                  size={18}
                >
                  {'ABCHGOM'[i]}
                </Label>
              </Fragment>
            ))}
          </Graph>
        </div>
        <div>
          <b>세 중심의 정확한 좌표</b>
          <div className={css.formula}>
            H (1, 4/3)　G (2, 1)
            <br />O (5/2, 5/6)
          </div>
          <span>
            G를 중심으로 비율이 <strong>−1/2</strong>인 닮음 변환을 하면 C는
            AB의 중점 M으로 갑니다.
          </span>
          <span>
            높이 CH는 AB의 수직이등분선으로 옮겨집니다. 다른 두 높이도
            마찬가지이므로 H는 O로 갑니다.
          </span>
        </div>
      </div>
    </Plate>
  );
}
export function Pyramid() {
  const foot: Point = [115, 159],
    top: Point = [115, 39],
    end: Point = [295, 159],
    post: Point = [342, 159],
    tip: Point = [342, 119],
    edge: Point = [402, 159];
  return (
    <Plate
      tag="닮은 직각삼각형"
      heading="높이의 비 = 그림자 길이의 비"
      note="탈레스의 측량법에 관한 후대 기록을 바탕으로 그렸습니다. 평평한 땅에서 햇빛이 밑면 한 변에 수직인 방향으로 비치면 S는 외부 그림자에 밑면 한 변의 절반을 더한 값입니다."
    >
      <Graph
        w={438}
        h={233}
        alt="피라미드 꼭대기의 수직투영점부터 그림자 끝까지의 거리를 막대 그림자와 비교"
      >
        <Line p={[10, 159]} q={[428, 159]} />
        <Poly pts={[[36, 159], top, [194, 159]]} />
        {[
          [foot, top, end],
          [post, tip, edge],
        ].map(([p, q, r], i) => (
          <Fragment key={i}>
            <Line p={p} q={r} width={3} color={blue} />
            <Line p={p} q={q} dash={!i} color={blue} width={2.5} />
            <Line p={along(q, r, -35)} q={r} color={red} />
            <Right a={q} b={r} p={p} r={8} />
            <Arc p={r} a={p} b={q} r={24} />
            <Label p={towards(p, q, 0.5)} x={-14} size={19}>
              {i ? 'h' : 'H'}
            </Label>
            <Dot p={p} />
            <Dot p={r} />
            <Line p={add(p, [0, 33])} q={add(r, [0, 33])} color={blue} />
            {[p, r].map(([x], j) => (
              <Line key={j} p={[x, 186]} q={[x, 198]} color={blue} />
            ))}
            <Label p={towards(p, r, 0.5)} y={33} size={20} color={blue}>
              {i ? 's' : 'S'}
            </Label>
          </Fragment>
        ))}
        <Label p={[102, 216]}>수직투영점</Label>
        <Label p={[287, 216]}>그림자 끝</Label>
      </Graph>
      <div className={css.readout}>
        <span className={css.formula}>H / h = S / s</span>　태양 고도가 45°일
        때는 <strong>S = H</strong>입니다.
      </div>
    </Plate>
  );
}
export function Tablet() {
  return (
    <Plate
      tag="표기와 복원"
      heading="60진수에서 세 변의 길이로"
      note="점토판의 1·3·5행을 비교했습니다. 가운데 길이 120, 4800, 72는 현대에 복원한 값입니다. 점토판의 용도는 여러 해석이 있습니다."
    >
      <div className={css.row}>
        <div>
          <b>점토판 60진수 전사 · 1행</b>
          <div className={css.formula}>
            1,59　→　1 × 60 + 59 = 119
            <br />
            2,49　→　2 × 60 + 49 = 169
          </div>
        </div>
        <div>
          <b>현대 십진수로 복원한 세 길이</b>
          <table>
            <thead>
              <tr>
                <th>행</th>
                <th>짧은 변</th>
                <th>복원값</th>
                <th>빗변</th>
              </tr>
            </thead>
            <tbody>
              {[
                [1, 119, 120, 169],
                [3, 4601, 4800, 6649],
                [5, 65, 72, 97],
              ].map(row => (
                <tr key={row[0]}>
                  {row.map((v, i) => (
                    <td key={i}>{i === 2 ? <strong>{v}</strong> : v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className={css.readout}>
        1행 검증　
        <span className={css.formula}>119² + 120² = 28,561 = 169²</span>
      </div>
    </Plate>
  );
}
export function Semicircle() {
  const a: Point = [26, 203],
    b: Point = [332, 203],
    o = towards(a, b, 0.5),
    theta = (112 * Math.PI) / 180;
  const c: Point = [179 + 153 * Math.cos(theta), 203 - 153 * Math.sin(theta)];
  return (
    <Plate
      tag="반지름을 잇는 증명"
      heading="α + β = 90°"
      note="AB는 지름이고 C는 양 끝점을 제외한 반원 호 위의 점입니다. C에서 두 각을 더하면 직각이 됩니다."
    >
      <div className={css.row}>
        <div>
          <Graph
            w={358}
            h={250}
            alt="반원의 중심과 C를 이어 두 이등변삼각형의 밑각을 비교"
          >
            <path
              d="M26 203 A153 153 0 0 1 332 203"
              fill="none"
              stroke={muted}
              strokeWidth="1.8"
            />
            <Poly pts={[a, b, c]} />
            <Line p={o} q={c} color={blue} />
            <Right p={c} a={a} b={b} r={13} />
            {[
              [c, a, o],
              [a, c, o],
              [c, b, o],
              [o, c, b],
            ].map(([u, p, v], i) => {
              const mid = towards(along(p, u, 1), along(p, v, 1), 0.5),
                color = i < 2 ? red : blue;
              return (
                <Fragment key={i}>
                  <Arc a={u} b={v} p={p} r={i < 2 ? 29 : 38} color={color} />
                  <Label
                    p={along(p, mid, i < 2 ? 46 : 55)}
                    size={20}
                    color={color}
                  >
                    {i < 2 ? 'α' : 'β'}
                  </Label>
                </Fragment>
              );
            })}
            {[a, b, c, o].map((p, i) => (
              <Fragment key={i}>
                <Dot p={p} />
                <Label p={p} y={i === 2 ? -19 : 20} size={19}>
                  {'ABCO'[i]}
                </Label>
              </Fragment>
            ))}
          </Graph>
        </div>
        <div>
          <b>OA = OC = OB</b>
          <span>두 이등변삼각형에서 각각 밑각이 같습니다.</span>
          <div>
            ∠CAO = ∠ACO = <strong>α</strong>
            <br />
            ∠CBO = ∠OCB = <b>β</b>
          </div>
          <div className={css.formula}>
            2α + 2β = 180°
            <br />∴ α + β = 90°
          </div>
        </div>
      </div>
    </Plate>
  );
}
export function Irrational() {
  return (
    <Plate
      tag="귀류법"
      heading="√2를 기약분수로 쓸 수 있을까?"
      note="정수의 제곱이 짝수이면 그 정수도 짝수입니다. 이 사실을 분자와 분모에 한 번씩 적용합니다."
    >
      <div className={css.flow}>
        <div>
          <b>① 기약분수라고 가정</b>
          <Graph w={206} h={128} alt="한 변이 1인 정사각형의 대각선">
            <rect
              x="55"
              y="9"
              width="94"
              height="94"
              fill={paper}
              stroke={ink}
              strokeWidth="1.8"
            />
            <Line p={[55, 103]} q={[149, 9]} color={red} width={2.4} />
            <Label p={[42, 56]}>1</Label>
            <Label p={[102, 117]}>1</Label>
            <Label p={[102, 56]} color={red} size={19}>
              √2
            </Label>
          </Graph>
          <span>√2 = p/q이고 p와 q는 서로소인 양의 정수라고 합시다.</span>
        </div>
        <div>
          <b>② 분자와 분모의 짝홀</b>
          <div className={css.formula}>
            p² = 2q²
            <br />⇒ p = 2k
            <br />⇒ 4k² = 2q²
            <br />⇒ q² = 2k²
          </div>
          <span>p와 q가 모두 짝수입니다.</span>
        </div>
        <div>
          <strong>③ 서로소 가정과 모순</strong>
          <span>
            두 수에 공약수 2가 생깁니다. 처음에 기약분수라고 한 가정과
            충돌합니다.
          </span>
          <b>따라서 √2는 무리수입니다.</b>
        </div>
      </div>
    </Plate>
  );
}
export function Coordinates() {
  const m = plane(78, 214, 48);
  return (
    <Plate
      tag="표기와 방법"
      heading="두 직선의 만남을 식으로 읽기"
      note="데카르트와 페르마의 아이디어를 현대 좌표 표기로 재구성했습니다. y = ax + b는 수직선을 제외한 직선을 나타냅니다."
    >
      <div className={css.row}>
        {[false, true].map((axes, i) => (
          <div key={i}>
            <b>{axes ? '좌표와 방정식' : '기하 도형'}</b>
            <Graph
              w={300}
              h={264}
              alt={
                axes ? '두 직선의 교점은 (1, 2)' : '두 직선이 한 점에서 만난다'
              }
            >
              {axes && (
                <>
                  {[-1, 0, 1, 2, 3, 4].map(v => (
                    <Fragment key={v}>
                      <Line
                        p={m([v, -0.6])}
                        q={m([v, 4.2])}
                        color={v ? rule : ink}
                        width={1}
                      />
                      {v < 4 && (
                        <Line
                          p={m([-1.3, v + 1])}
                          q={m([4.2, v + 1])}
                          color={v === -1 ? ink : rule}
                          width={1}
                        />
                      )}
                    </Fragment>
                  ))}
                  <Label p={m([4.3, 0])} y={15}>
                    x
                  </Label>
                  <Label p={m([0, 4])} x={-14}>
                    y
                  </Label>
                  <Line p={m([0, 2])} q={m([1, 2])} dash />
                  <Line p={m([1, 0])} q={m([1, 2])} dash />
                  <Label p={m([1, 0])} y={16}>
                    1
                  </Label>
                  <Label p={m([0, 2])} x={-14}>
                    2
                  </Label>
                  <Label p={m([1, 2])} y={-32}>
                    (1, 2)
                  </Label>
                  <Label p={[238, 53]} color={blue}>
                    y = x + 1
                  </Label>
                  <Label p={[226, 168]} color={red}>
                    y = −x + 3
                  </Label>
                </>
              )}
              <Line p={m([-1, 0])} q={m([3, 4])} color={blue} width={2.5} />
              <Line p={m([-1, 4])} q={m([3, 0])} color={red} width={2.5} />
              <Dot p={m([1, 2])} r={5} />
            </Graph>
          </div>
        ))}
      </div>
    </Plate>
  );
}
export function Cone() {
  const m = plane(144, 231, 53),
    n = plane(148, 227, 57);
  const a = m([-0.5, 0.5]),
    limit = 2.25;
  return (
    <Plate
      tag="원뿔과 절단면"
      heading="모선과 평행하게 자르면 포물선이 된다"
      note="현대 좌표 표기로 재구성했습니다. 절단면에서 꼭짓점 (−1/2, 0, 1/2)을 원점으로 잡고 u = Y, v = √2 (X + 1/2)로 두면 두 축의 단위 길이가 같습니다."
    >
      <div className={css.row}>
        <div>
          <b>축단면　Y = 0</b>
          <Graph
            w={298}
            h={268}
            alt="꼭짓점을 지나지 않는 절단선이 오른쪽 모선과 평행하다"
          >
            <Line p={m([-2.55, 0])} q={m([2.55, 0])} color={muted} />
            <Line p={m([0, -0.3])} q={m([0, 4.1])} color={muted} />
            <Poly
              pts={[m([-2.4, 2.4]), m([0, 0]), m([2.4, 2.4])]}
              color={blue}
              fill="none"
            />
            <Line
              p={m([-0.9, 0.1])}
              q={m([2.3, 3.3])}
              color={red}
              width={2.5}
            />
            <Dot p={a} color={red} />
            <Label p={a} x={-55} y={-8}>
              (−½, ½)
            </Label>
            <Label p={m([0, 3.9])} x={-16}>
              Z
            </Label>
            <Label p={m([2.5, 0])} y={17}>
              X
            </Label>
            <Label p={m([1.25, 2.25])} y={-35} color={red}>
              Z = X + 1
            </Label>
            <Label p={m([2, 2])} y={24} color={blue}>
              모선
            </Label>
          </Graph>
          <span>X² + Y² = Z²,　Z ≥ 0</span>
        </div>
        <div>
          <b>절단면의 정면</b>
          <Graph w={298} h={268} alt="절단면 위 좌표로 그린 포물선">
            <Line p={n([-2.45, 0])} q={n([2.45, 0])} color={muted} />
            <Line p={n([0, -0.3])} q={n([0, 3.8])} color={muted} />
            <path
              d={
                'M' +
                n([-limit, limit ** 2 / Math.SQRT2]) +
                ' Q' +
                n([0, -(limit ** 2) / Math.SQRT2]) +
                ' ' +
                n([limit, limit ** 2 / Math.SQRT2])
              }
              stroke={red}
              strokeWidth={2.6}
              fill="none"
            />
            <Dot p={n([0, 0])} color={red} />
            <Label p={n([0, 0])} x={-15} y={17}>
              O
            </Label>
            <Label p={n([0, 3.6])} x={15}>
              v
            </Label>
            <Label p={n([2.3, 0])} y={17}>
              u
            </Label>
            <Label p={n([0, 2.5])} color={red} size={19}>
              v = u² / √2
            </Label>
          </Graph>
          <span>Y² = 2X + 1　⇒　v = u² / √2</span>
        </div>
      </div>
    </Plate>
  );
}
