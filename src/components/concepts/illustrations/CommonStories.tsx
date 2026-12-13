'use client';
import { useState } from 'react';
import { Art, Range, Choices, list, ui, fmt, useRun } from './StoryTools';
import {
  Lock,
  Unlock,
  CarFront,
  Scissors,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Search,
} from 'lucide-react';
import css from './CommonStories.module.css';

export function Coupon() {
  const [missing, set] = useState<number[]>([1, 3]);
  const [scan, read] = useState(false);
  const left = 5 - missing.length,
    ok = left >= 3;
  return (
    <section className={css.cafe}>
      <article className={css.ticket}>
        <h4>COFFEE CLUB</h4>
        <small>아메리카노 한 잔</small>
        <svg
          viewBox="0 0 25 25"
          role="img"
          aria-label="다섯 구역으로 나눈 쿠폰 예시"
        >
          <rect width="25" height="25" fill="white" />
          {list(529, i => {
            const x = i % 23,
              y = Math.floor(i / 23),
              u = Math.min(x, 22 - x),
              v = Math.min(y, 22 - y);
            const black =
              u < 7 && v < 7 && (x < 7 || y < 7)
                ? ![1, 5].includes(Math.min(u, v))
                : Math.sin(i * 171.62) > 0;
            return (
              black && (
                <rect
                  key={i}
                  x={x + 1}
                  y={y + 1}
                  width="1.03"
                  height="1.03"
                  fill="#21342b"
                />
              )
            );
          })}
          {missing.map(i => (
            <g key={i}>
              <rect
                x={5 * i}
                width="5"
                height="25"
                fill={scan && ok ? '#65e8ba66' : '#ede4d7'}
              />
              {!(scan && ok) && (
                <path
                  d={'M' + (i * 5 + 2.5) + ' 0v25'}
                  stroke="#c5b4a1"
                  strokeWidth=".2"
                  strokeDasharray="1 1"
                />
              )}
            </g>
          ))}
        </svg>
        <small>학습용 예시 · 실제 쿠폰 아님</small>
      </article>
      <div className={ui.pad}>
        <h3>쿠폰에 커피가 쏟아졌어요</h3>
        <p>
          점 카드 다섯 장 중 지울 카드를 골라 보세요. 남은 점으로 이차식을
          하나로 정할 수 있을까요?
        </p>
        <div className={ui.row}>
          {list(5, i => (
            <button
              type="button"
              key={i}
              aria-label={i + 1 + '번 점 지우기'}
              aria-pressed={missing.includes(i)}
              onClick={() => {
                set(
                  missing.includes(i)
                    ? missing.filter(k => k !== i)
                    : [...missing, i]
                );
                read(false);
              }}
            >
              {missing.includes(i) && !(scan && ok)
                ? '×'
                : '(' + i + ',' + (i * i + 2) + ')'}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => read(true)} className={ui.go}>
          남은 점 {left}개로 복원하기
        </button>
        <p role="status">
          {!scan
            ? '여기서는 칸 하나가 점 하나를 뜻해요.'
            : ok
              ? '복원 성공! 서로 다른 x값 세 개면 y = x² + 2를 찾을 수 있어요.'
              : '정보가 부족해요. 지운 카드를 다시 눌러 점을 세 개 이상 남겨 보세요.'}
        </p>
      </div>
    </section>
  );
}
export function Vault() {
  const [picked, set] = useState<number[]>([]);
  const open = picked.length >= 3;
  const keys = picked.slice(0, 3);
  const secret = keys.reduce(
    (sum, x) =>
      sum +
      (x * x + 2 * x + 17) *
        keys.reduce((m, z) => (z === x ? m : (m * z) / (z - x)), 1),
    0
  );
  return (
    <section className={css.vault}>
      <div className={ui.pad}>
        <div className={css.vaultDoor} data-open={open}>
          <div>
            {open ? <Unlock size={36} /> : <Lock size={36} />}
            <strong>
              {open ? 'S = ' + Math.round(secret) : picked.length + ' / 3'}
            </strong>
          </div>
        </div>
        <h3>다섯 명 중 누구에게 열쇠를 받을까요?</h3>
        <div className={ui.row}>
          {[1, 2, 3, 4, 5].map(x => (
            <button
              type="button"
              key={x}
              aria-pressed={picked.includes(x)}
              onClick={() =>
                set(
                  picked.includes(x)
                    ? picked.filter(n => n !== x)
                    : [...picked, x]
                )
              }
            >
              {x}번 직원
              <br />({x}, {x * x + 2 * x + 17})
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {open
            ? '세 점을 지나는 이차식은 f(x) = x² + 2x + 17. 누구를 골라도 f(0)은 17이에요.'
            : '서로 다른 점이 두 개뿐이면 그 점을 지나는 포물선이 많아 y절편을 정할 수 없어요.'}
        </p>
        <small>실수 위의 다항식으로 복원 원리를 보여 주는 모형입니다.</small>
      </div>
    </section>
  );
}
export function CardRatio() {
  const [width, set] = useState(85.6);
  const goal = (53.98 * (1 + Math.sqrt(5))) / 2;
  return (
    <section className={css.credit}>
      <div className={ui.pad}>
        <div className={css.gauge}>
          <article style={{ width: (width / 100) * 100 + '%' }}>
            <strong>MATH</strong>
            <i />
            <span>••••　••••　••••　1618</span>
            <small>{width.toFixed(1)} × 53.98 mm</small>
          </article>
          <i style={{ width: goal + '%' }} />
        </div>
        <Range
          title="가로"
          value={width}
          min={70}
          max={100}
          step={0.1}
          change={set}
          unit=" mm"
        />
        <div className={ui.row}>
          <button type="button" onClick={() => set(85.6)}>
            실제 카드 규격
          </button>
          <button type="button" onClick={() => set(87.3)}>
            황금비에 맞추기
          </button>
        </div>
        <p>
          가로 ÷ 세로 = <b>{fmt(width / 53.98, 4)}</b> ·{' '}
          {Math.abs(width - goal) < 0.05
            ? '황금비 1.618…에 아주 가까워요.'
            : '금색 점선에 맞추려면 가로를 ' +
              fmt(Math.abs(goal - width), 2) +
              ' mm ' +
              (width < goal ? '늘려' : '줄여') +
              ' 보세요.'}
        </p>
      </div>
    </section>
  );
}
export function Duel() {
  const [n, turn] = useState(0);
  const coords = [
    [231, 131],
    [79.5, 43.53],
    [79.5, 218.47],
  ];
  return (
    <section className={css.duel}>
      <div className={ui.split}>
        <Art index={0} />
        <div className={ui.pad}>
          <h3>세 번 만에 1로 돌아오려면?</h3>
          <svg viewBox="0 0 265 260" role="img" aria-label="단위원 위 정삼각형">
            <circle
              cx="130"
              cy="131"
              r="101"
              stroke="#c9a576"
              strokeWidth="1.5"
              fill="none"
            />
            <path d="M8 131H251 M130 10V247" stroke="#d0935577" />
            <polyline
              points={coords
                .concat([coords[0]])
                .slice(0, n + 1)
                .join(' ')}
              stroke="#f8c569"
              strokeWidth="3"
              fill="none"
            />
            <path
              d="M130 131H231"
              stroke="#ffc34f"
              strokeWidth="4"
              style={{
                transformOrigin: '130px 131px',
                transform: 'rotate(' + -120 * n + 'deg)',
                transition: 'transform .55s',
              }}
            />
            {coords.map(([x, y], i) => (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r="6"
                  fill={i === n % 3 ? '#ffffbf' : '#d48452'}
                />
                <text
                  x={x + (i ? -28 : 12)}
                  y={y + 6}
                  fill="white"
                  fontSize="20"
                >
                  {['1', 'ω', 'ω²'][i]}
                </text>
              </g>
            ))}
          </svg>
          <button
            type="button"
            className={ui.go}
            onClick={() => turn(n === 3 ? 0 : n + 1)}
          >
            {n === 3 ? '다시 도전' : 'ω 곱하기 · 120° 회전'}
          </button>
          <p>
            {
              [
                '출발점 1에서 시작해요.',
                '첫 번째 근 ω에 도착했어요.',
                '두 번째 곱으로 ω²에 도착했어요.',
                'ω³ = 1. 세 근을 이으면 정삼각형이 돼요.',
              ][n]
            }
          </p>
        </div>
      </div>
    </section>
  );
}
export function Lidar() {
  const [d, set] = useState(24),
    [e, err] = useState(3);
  const margin = d - e - 20;
  return (
    <section className={css.lidar}>
      <div className={ui.pad}>
        <div className={css.hud}>
          <ShieldCheck />
          <b>센서 측정값 {d} m</b> 오차 ±{e} m
        </div>
        <svg
          viewBox="0 0 620 174"
          role="img"
          aria-label="앞차 실제 위치의 오차 범위"
        >
          <rect y="15" width="620" height="122" rx="12" fill="#313d50" />
          <path
            d="M0 30H620M0 122H620"
            stroke="white"
            strokeDasharray="26 15"
            strokeWidth="3"
          />
          <path d={'M105 76L' + (105 + d * 12) + ' 42V110Z'} fill="#46ffb53a" />
          <rect
            x={105 + (d - e) * 12}
            y="38"
            width={e * 24}
            height="76"
            fill="#ffa14255"
            stroke="#ffcb79"
          />
          {[42, 105 + d * 12].map((x, i) => (
            <g key={x} transform={'translate(' + x + ' 51)'}>
              <rect
                width="62"
                height="50"
                rx="14"
                fill={i ? '#ffcd54' : '#a1dbff'}
              />
              <rect x="9" y="5" width="37" height="40" rx="9" fill="#253143" />
              <rect
                x="15"
                y="4"
                width="20"
                height="42"
                rx="5"
                fill={i ? '#dfa326' : '#579cca'}
              />
              <path d="M59 8V17M59 32V41" stroke="white" strokeWidth="5" />
            </g>
          ))}
          <path
            d="M345 2V143"
            stroke="#ff696b"
            strokeWidth="3"
            strokeDasharray="7 4"
          />
          <text
            x="345"
            y="164"
            fill="#ffbdb1"
            textAnchor="middle"
            fontSize="18"
          >
            가상 기준선 20 m
          </text>
        </svg>
        <Range
          title="측정 거리"
          min={15}
          max={34}
          value={d}
          change={set}
          unit=" m"
        />
        <Range
          title="오차 한계"
          min={1}
          max={6}
          value={e}
          change={err}
          unit=" m"
        />
        <h4>
          {d} − {e} = {d - e} m　
          <b>
            {margin > 0
              ? '기준보다 ' + margin + ' m 여유'
              : '기준 초과를 보장할 수 없어요'}
          </b>
        </h4>
        <p>
          주황색 범위의 왼쪽 끝이 기준선을 넘어야 해요. 비교용 수치로 만든
          부등식 모형입니다.
        </p>
      </div>
    </section>
  );
}
export function Links() {
  const [n, set] = useState(0);
  let points = [1 / 3, 1 / 3, 1 / 3];
  for (let i = 0; i < n; i++)
    points = [
      points[1] + points[2] / 2,
      points[0] / 2,
      points[0] / 2 + points[2] / 2,
    ];
  return (
    <section className={css.search}>
      <div className={ui.pad}>
        <div className={css.address}>
          <Search size={18} />
          가장 중요한 페이지는?
        </div>
        <p>
          A는 B와 C에 반씩, B는 A에 전부, C는 A와 자기 자신에게 반씩 보냅니다.
        </p>
        {['수학 사전', '질문 게시판', '강의 노트'].map((title, i) => (
          <article key={i}>
            <strong>{'ABC'[i]}</strong>
            <div>
              <h4>{title}</h4>
              <div className={ui.meter}>
                <i style={{ width: points[i] * 100 + '%' }} />
              </div>
            </div>
            <b>{fmt(points[i] * 100, 1)}%</b>
          </article>
        ))}
        <div className={ui.row}>
          <button type="button" onClick={() => set(0)}>
            균등 배분
          </button>
          <button type="button" className={ui.go} onClick={() => set(n + 1)}>
            링크 따라 1회 이동
          </button>
          <button type="button" onClick={() => set(30)}>
            30회 뒤
          </button>
        </div>
        <p>
          {n}회 이동 · 모든 페이지의 점수 합은 100%예요. 링크만 따라가는 단순
          모형이에요.
        </p>
      </div>
    </section>
  );
}
export function BestLine() {
  const [n, set] = useState(4);
  const sample = [1.7, 1.4, 3.3, 3.4, 5.3, 6, 5.9, 7.8];
  const total = sample.reduce(
    (v, y, i) => v + (y - ((i + 1) * n) / 10) ** 2,
    0
  );
  const ideal = Math.round(
    (10 * sample.reduce((v, y, i) => v + y * (i + 1), 0)) / 204
  );
  return (
    <section className={css.plot}>
      <div className={ui.pad}>
        <h3>빨간 정사각형의 넓이를 줄이세요</h3>
        <svg
          viewBox="0 0 560 270"
          role="img"
          aria-label="예측선과 표본 사이 오차의 제곱"
        >
          <path
            d="M48 14V244H534"
            fill="none"
            stroke="#527b9c"
            strokeWidth="2"
          />
          {sample.map((v, i) => {
            const x = 48 + (i + 1) * 46,
              y = 244 - v * 22,
              yhat = 244 - (i + 1) * n * 2.2,
              r = Math.abs(y - yhat);
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={Math.min(y, yhat)}
                  width={r}
                  height={r}
                  fill="#fd724c33"
                  stroke="#df695d"
                />
                <circle cx={x} cy={y} r="6" fill="#255691" />
              </g>
            );
          })}
          <path
            d={'M48 244 L416 ' + (244 - n * 17.6)}
            stroke="#008980"
            strokeWidth="4"
          />
        </svg>
        <Range
          title="기울기"
          value={n / 10}
          min={0.3}
          max={1.3}
          step={0.1}
          change={v => set(Math.round(v * 10))}
        />
        <div className={ui.row}>
          <strong>
            오차 제곱합 <b>{fmt(total)}</b>
          </strong>
          <button type="button" onClick={() => set(ideal)}>
            가장 가까운 눈금 찾기
          </button>
        </div>
        <p>
          두 축의 눈금 간격은 다르게 그렸어요. 각 네모의 한 변은 세로 오차의
          크기예요.
        </p>
      </div>
    </section>
  );
}
export function Barber() {
  const [n, set] = useState(-1);
  return (
    <section className={css.barber}>
      <div className={ui.split}>
        <Art index={1} />
        <div className={ui.pad}>
          <Scissors size={30} />
          <h3>내 수염은 누가 깎지?</h3>
          <p>
            이발사는 스스로 면도하지 않는 사람들을 모두 면도해 주고, 그 사람들만
            면도해 줘요.
          </p>
          <Choices
            items={['직접 깎는다', '직접 안 깎는다']}
            select={set}
            value={n}
          />
          <b role="status">
            {n === 0
              ? '직접 깎는 사람은 이발사의 손님이 될 수 없어요. 그런데 방금 자신을 손님으로 받았어요.'
              : n === 1
                ? '직접 안 깎는다면 이발사가 깎아야 해요. 그런데 그 이발사가 바로 자기 자신이에요.'
                : '두 가정의 결말을 비교해 보세요.'}
          </b>
        </div>
      </div>
    </section>
  );
}
export function Slots() {
  const [size, set] = useState(3),
    [slot, pick] = useState(1);
  const inputs = list(6, i => i).filter(n => n % size === slot);
  return (
    <section className={css.slots}>
      <div className={ui.pad}>
        <h3>출력 번호에서 출발점을 찾을 수 있을까요?</h3>
        <p>
          0부터 5까지의 정수를 {size}로 나눈 나머지에 따라 상자에 넣었어요. 한
          상자를 열어 보세요.
        </p>
        <div className={css.bins}>
          {list(size, i => (
            <button
              type="button"
              key={i}
              aria-pressed={slot === i}
              onClick={() => pick(i)}
            >
              <strong>{i}</strong>
              <span>
                {list(6, j =>
                  j % size === i ? <i key={j}>{slot === i ? j : '?'}</i> : null
                )}
              </span>
            </button>
          ))}
        </div>
        <Range
          title="상자 수"
          min={2}
          max={6}
          value={size}
          change={v => {
            set(v);
            pick(0);
          }}
        />
        <p role="status">
          <b>
            {inputs.join(', ')} → {slot}
          </b>
          　
          {inputs.length === 1
            ? '이 상자에 들어올 수 있는 값은 하나예요.'
            : '서로 다른 입력이 같은 출력으로 모였어요. 나머지만으로 원래 값을 고를 수 없어요.'}
        </p>
        <small>
          충돌을 설명하는 예시 함수예요. 실제 암호학적 해시와는 달라요.
        </small>
      </div>
    </section>
  );
}
export function Journey() {
  const [speed, set] = useState(40);
  const { fraction, start, moving, seek } = useRun(5500);
  const hours = 2 + 120 / speed,
    t = hours * fraction;
  const x = t < 2 ? t / 2 : 1 - ((t - 2) * speed) / 120;
  return (
    <section className={css.trip}>
      <div className={ui.split}>
        <Art index={4} />
        <div className={ui.pad}>
          <h3>왕복 240 km 운행 기록</h3>
          <div className={css.road}>
            <CarFront size={35} style={{ left: x * 88 + '%' }} />
          </div>
          <div className={ui.row}>
            출발 <ArrowRight size={15} /> 60 km/h　
            <ArrowLeft size={15} /> {speed} km/h
          </div>
          <Range
            title="돌아올 때"
            min={20}
            max={90}
            step={5}
            value={speed}
            change={v => {
              set(v);
              seek(0);
            }}
            unit=" km/h"
          />
          <button
            type="button"
            disabled={moving}
            className={ui.go}
            onClick={start}
          >
            {moving ? fmt(t, 1) + '시간 경과' : '왕복 주행'}
          </button>
          <p>
            갈 때 2시간 + 올 때 {fmt(120 / speed)}시간
            <br />
            평균 시속 <b>{fmt(240 / hours)} km</b> · 속력의 단순 평균은{' '}
            {(60 + speed) / 2} km/h
          </p>
        </div>
      </div>
    </section>
  );
}
