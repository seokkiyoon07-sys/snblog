'use client';
import { useState } from 'react';
import { list, ui, Range, useRun, fmt } from './StoryTools';
import css from './TableGames.module.css';

export function Billiards() {
  const [aim, setAim] = useState(366);
  const [mirror, reflect] = useState(false);
  const [target, place] = useState(565);
  const { fraction: t, start, moving, seek } = useRun(1850);
  // The playing rectangle is inset by one ball radius from the rails.
  const exact = 112 + ((target - 112) * 198) / 321;
  const slope = (aim - 112) / 198;
  const miss = Math.abs(target - 112 - slope * 321) / Math.hypot(1, slope);
  const hit = miss <= 26;
  const end = hit
    ? (slope * (target - 112) + 321) / (slope * slope + 1) -
      Math.sqrt((26 ** 2 - miss ** 2) / (1 + slope * slope))
    : Math.min(430, 542 / slope);
  const d = Math.min(end, t * (hit ? end + 90 : end));
  const bx = 112 + slope * d,
    by = Math.abs(198 - d);
  const momentum = hit ? Math.max(0, t * (end + 90) - end) : 0;
  const aimAt = (v: number) => {
    setAim(v);
    seek(0);
  };
  return (
    <section className={css.pool}>
      <div className={ui.pad}>
        <div className={css.head}>
          <h3>원 쿠션 연습장</h3>
          <button
            type="button"
            aria-pressed={mirror}
            onClick={() => reflect(!mirror)}
          >
            {mirror ? '거울 접기' : '거울 펼치기'}
          </button>
        </div>
        <svg
          viewBox={mirror ? '0 -180 700 490' : '0 -18 700 328'}
          role="img"
          aria-label="흰 공이 위쪽 쿠션을 맞고 빨간 공으로 가는 경로"
        >
          <defs>
            <radialGradient id="felt">
              <stop stopColor="#209575" />
              <stop offset="1" stopColor="#075948" />
            </radialGradient>
            {['#ffffff', '#ff5741'].map((c, i) => (
              <radialGradient key={c} id={'orb' + i} cx=".31" cy=".24" r=".78">
                <stop stopColor="#fff" />
                <stop offset=".31" stopColor={c} />
                <stop offset="1" stopColor={i ? '#980421' : '#91a9a6'} />
              </radialGradient>
            ))}
          </defs>
          <rect
            x="2"
            y="-12"
            width="696"
            height="320"
            rx="23"
            fill="#80472b"
            stroke="#d6a363"
            strokeWidth="4"
          />
          <rect
            x="22"
            y="1"
            width="656"
            height="287"
            rx="9"
            fill="url(#felt)"
            stroke="#033c31"
            strokeWidth="13"
          />
          {list(13, i => (
            <circle key={i} cx={50 + i * 50} cy="299" r="3" fill="#e8d1ac" />
          ))}
          {mirror && (
            <g>
              <rect
                x="28"
                y="-172"
                width="644"
                height="192"
                fill="#1d4c53"
                stroke="#6a9b94"
                strokeDasharray="6 7"
              />
              <circle
                cx={target}
                cy="-103"
                r="14"
                fill="#ff9b8b"
                opacity=".8"
              />
              <text x={target - 42} y="-134" fill="white" fontSize="19">
                거울 속 공
              </text>
              <path
                d={'M112 218 L' + target + ' -103V143'}
                stroke="#ffc363"
                strokeWidth="2.6"
                fill="none"
                strokeDasharray="6 6"
              />
            </g>
          )}
          <path d="M48 20H652" stroke="#f8f1d4" strokeWidth="2" />
          <path
            d={
              'M112 218 L' +
              aim +
              ' 20 L' +
              (112 + end * slope) +
              ' ' +
              (end - 178)
            }
            stroke="#b7fff2"
            strokeDasharray="6 7"
            strokeWidth="2.5"
            fill="none"
          />
          <circle
            cx={aim}
            cy="20"
            r="9"
            fill="#ffcc66"
            stroke="#fff"
            strokeWidth="3"
          />
          {t === 0 && (
            <g
              transform={
                'translate(112 218) rotate(' +
                (Math.atan(slope) * 180) / Math.PI +
                ')'
              }
            >
              <path d="M0 21V115" stroke="#ba7334" strokeWidth="9" />
              <path d="M0 21V77" stroke="#f4dbb1" strokeWidth="6" />
            </g>
          )}
          {[
            [bx, 20 + by],
            [
              target + ((target - bx) * momentum) / 26,
              143 + ((123 - by) * momentum) / 26,
            ],
          ].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x + 3} cy={y + 6} rx="15" ry="12" fill="#001e1c80" />
              <circle cx={x} cy={y} r="13" fill={'url(#orb' + i + ')'} />
            </g>
          ))}
        </svg>
        <Range
          title="쿠션 지점"
          value={aim}
          min={244}
          max={476}
          change={aimAt}
        />
        <div className={ui.row}>
          <button
            type="button"
            disabled={moving}
            onClick={() => {
              place(target === 565 ? 482 : 565);
              seek(0);
            }}
          >
            목표 공 옮기기
          </button>
          <button
            type="button"
            onClick={() => {
              aimAt(Math.round(exact));
              reflect(true);
            }}
          >
            거울로 조준
          </button>
          <button
            type="button"
            className={ui.go}
            disabled={moving}
            onClick={start}
          >
            큐 밀기
          </button>
        </div>
        <p aria-live="polite">
          {t === 1
            ? hit
              ? '명중! 입사각과 반사각이 같아 한 번 튕겨도 맞았어요.'
              : '빗나갔어요. 거울 속 빨간 공으로 가는 주황색 선에 맞춰 보세요.'
            : '위쪽 쿠션의 노란 점을 옮겨 빨간 공을 맞혀 보세요. 거울을 펼치면 꺾인 길이 직선이 돼요.'}
        </p>
      </div>
    </section>
  );
}

type Vector = [number, number, number];
const initial = list(54, i => {
  const axis = Math.floor(i / 18),
    side = Math.floor(i / 9) % 2 ? 1 : -1;
  const p: Vector = [0, 0, 0],
    normal: Vector = [0, 0, 0];
  p[axis] = normal[axis] = side;
  p[(axis + 1) % 3] = (i % 3) - 1;
  p[(axis + 2) % 3] = (Math.floor(i / 3) % 3) - 1;
  return {
    p,
    normal,
    color: ['#fd8146', '#f13554', '#ffd239', '#f9fffb', '#36c790', '#3983ff'][
      Math.floor(i / 9)
    ],
  };
});
function rotate(p: Vector, a: number, sign: number) {
  const r: Vector = [...p],
    b = (a + 1) % 3,
    c = (b + 1) % 3;
  r[b] = -p[c] * sign;
  r[c] = p[b] * sign;
  return r;
}
export function Cube() {
  const [tiles, set] = useState(initial);
  const [turns, count] = useState(0);
  const [angle, view] = useState(-32);
  const solved = tiles.every(({ normal }, i) =>
    normal.every((v, j) => v === initial[i].normal[j])
  );
  function turn(axis: number, sign: number) {
    const side = axis === 1 ? -1 : 1;
    set(
      tiles.map(tile =>
        tile.p[axis] === side
          ? {
              ...tile,
              p: rotate(tile.p, axis, sign),
              normal: rotate(tile.normal, axis, sign),
            }
          : tile
      )
    );
    count(turns + 1);
  }
  return (
    <section className={css.cubeLab}>
      <div className={css.room}>
        <div
          className={css.cube}
          style={{ transform: 'rotateX(-26deg) rotateY(' + angle + 'deg)' }}
        >
          {tiles.map(({ p, normal: n, color }, i) => (
            <i
              key={i}
              style={{
                background: color,
                transform:
                  'translate3d(' +
                  p
                    .map((v, j) => (v + n[j] * 0.5) * 100 + '%')
                    .slice(0, 2)
                    .join(',') +
                  ',' +
                  (p[2] + n[2] * 0.5) * 58 +
                  'px) rotateY(' +
                  (n[0] * 90 + (n[2] < 0 ? 180 : 0)) +
                  'deg) rotateX(' +
                  -90 * n[1] +
                  'deg)',
              }}
            />
          ))}
        </div>
      </div>
      <div className={ui.pad}>
        <h3>어느 면을 먼저 돌릴까요?</h3>
        <div className={ui.row}>
          {['오른쪽', '윗면', '앞면'].map((label, i) => (
            <button key={i} type="button" onClick={() => turn(i, 1)}>
              {label} ↻
            </button>
          ))}
        </div>
        <div className={ui.row}>
          {['오른쪽', '윗면', '앞면'].map((label, i) => (
            <button key={i} type="button" onClick={() => turn(i, -1)}>
              {label} ↺
            </button>
          ))}
        </div>
        <Range
          title="보는 방향"
          min={-180}
          max={180}
          value={angle}
          change={view}
          unit="°"
        />
        <p>
          <b>{turns}회 회전</b> ·{' '}
          {solved && turns
            ? '원래 배열로 돌아왔어요!'
            : '앞면과 윗면을 한 번씩 돌려 보세요. 원래대로 하려면 어떤 순서로 되돌려야 할까요?'}
        </p>
        <button
          type="button"
          onClick={() => {
            set(initial);
            count(0);
            view(-32);
          }}
        >
          처음 배열로
        </button>
      </div>
    </section>
  );
}
export function Rice() {
  const [n, choose] = useState(8);
  const amount = BigInt(2) ** BigInt(n - 1);
  return (
    <section className={css.rice}>
      <div className={css.board}>
        {list(64, i => (
          <button
            type="button"
            key={i}
            aria-label={i + 1 + '번째 칸'}
            aria-pressed={i + 1 === n}
            onClick={() => choose(i + 1)}
            data-dark={!!((i + Math.floor(i / 8)) % 2)}
          >
            {i < n
              ? list(Math.min(2 ** i, 9), j => (
                  <i
                    key={j}
                    style={{
                      transform: 'rotate(' + (j * 71 + i * 17) + 'deg)',
                    }}
                  />
                ))
              : i + 1}
          </button>
        ))}
      </div>
      <div className={ui.pad}>
        <h3>왕이 내줘야 할 쌀은?</h3>
        <p>
          {n}번째 칸 하나에 2<sup>{n - 1}</sup>알
        </p>
        <b className={ui.stat}>{amount.toLocaleString('ko-KR')}알</b>
        <p>
          첫 칸부터 합치면
          <br />
          <strong>
            {(amount * BigInt(2) - BigInt(1)).toLocaleString('ko-KR')}알
          </strong>
        </p>
        <div className={ui.row}>
          <button type="button" onClick={() => choose(1)}>
            첫 칸
          </button>
          <button type="button" onClick={() => choose(64)}>
            끝까지
          </button>
        </div>
        <small>
          칸을 직접 고르세요. 쌀알 그림은 한 칸에 최대 9개까지 표시해요.
        </small>
      </div>
    </section>
  );
}
export function Blocks() {
  const [n, set] = useState(5);
  let distance = 0;
  const blocks = list(n, i => {
    const result = distance;
    distance += 1 / (2 * (i + 1));
    return result;
  });
  return (
    <section className={css.stack}>
      <div className={ui.pad}>
        <h3>한 블록 길이보다 더 나갈 수 있을까?</h3>
        <svg
          viewBox="0 0 600 294"
          role="img"
          aria-label="무게중심이 아래 블록 끝에 오도록 쌓은 탑"
        >
          <path d="M0 247H265V294H0" fill="#633f32" />
          <path d="M0 247H265" strokeWidth="13" stroke="#b57d51" />
          <path d="M265 12V241" stroke="#744d3c" strokeDasharray="5 6" />
          {blocks.map((d, i) => (
            <g
              key={i}
              transform={
                'translate(' +
                (265 + 146 * (distance - d - 1)) +
                ' ' +
                (240 - (n - i) * 16) +
                ')'
              }
            >
              <rect width="146" height="16" rx="3" fill="#995336" />
              <rect
                width="146"
                height="12"
                rx="3"
                fill={i % 2 ? '#f2b65c' : '#ef9055'}
              />
              <path d="M5 6H126" stroke="#fff6" />
            </g>
          ))}
          <path
            d={'M265 39v-8h' + distance * 146 + 'v8'}
            stroke="#bb4720"
            strokeWidth="3"
            fill="none"
          />
          <text x="274" y="23" fill="#943e23" fontSize="18">
            {fmt(distance, 3)}배
          </text>
        </svg>
        <div className={ui.row}>
          <button type="button" disabled={n === 1} onClick={() => set(n - 1)}>
            한 층 빼기
          </button>
          <b>{n}층</b>
          <button type="button" disabled={n === 12} onClick={() => set(n + 1)}>
            아래에 한 층 추가
          </button>
        </div>
        <p>
          맨 위 블록은 탁자 끝에서 길이의 <b>{fmt(distance * 100, 1)}%</b>만큼
          나왔어요. 이번 층이 더해 준 길이는 블록의 1/{2 * n}이에요.
        </p>
      </div>
    </section>
  );
}
