'use client';
import { useState } from 'react';
import { Art, Range, list, ui, fmt, Choices } from './StoryTools';
import { PhaseTone } from './PhaseTone';
import css from './ScienceStories.module.css';

export function Coast() {
  const depths = [4000, 1000, 100, 10];
  const [idx, set] = useState(0);
  const depth = depths[idx],
    v = Math.sqrt(9.8 * depth);
  const crest = 520 / Math.sqrt(depth / 4000);
  return (
    <section className={css.coast}>
      <div className={ui.split}>
        <Art index={5} />
        <div className={ui.pad}>
          <h3>바다에서 해변까지</h3>
          <div className={ui.stat}>{fmt(v * 3.6, 1)} km/h</div>
          <p>
            수심 {fmt(depth)} m · √(9.8 × {fmt(depth)}) ≈ {fmt(v, 1)} m/s
          </p>
          <Choices
            items={['깊은 바다', '대륙 사면', '얕은 바다', '해안 근처']}
            select={set}
            value={idx}
          />
        </div>
      </div>
      <svg
        viewBox="0 0 640 158"
        role="img"
        aria-label="수심에 따라 달라지는 파장"
      >
        <rect width="640" height="158" fill="#133b57" />
        <path
          d={
            'M0 158 ' +
            list(
              641,
              i =>
                'L' +
                i +
                ' ' +
                (43 +
                  Math.sin(
                    (i * 2 * Math.PI * Math.min(crest / 520, 10)) / 205
                  ) *
                    (6 + 3 * idx))
            ).join(' ') +
            'V158Z'
          }
          fill="#139bc2"
        />
        <path d={'M0 158 V' + (144 - idx * 21) + 'h640V158Z'} fill="#d39962" />
        <path
          d={'M0 ' + (144 - idx * 21) + 'h640'}
          stroke="#fdd193"
          strokeWidth="4"
        />
        <text x="24" y="24" fill="#e5faff" fontSize="17">
          같은 주기에서 파장은 속력에 비례
        </text>
      </svg>
      <div className={ui.pad}>
        <p>
          파도가 느려지면 마루 사이의 간격도 좁아져요. 수심이 ¼이 되면 속력은
          ½이 됩니다. 그림의 깊이와 파고는 설명을 위해 과장했어요.
        </p>
      </div>
    </section>
  );
}

export function Moon() {
  const [fold, set] = useState(41);
  const km = 2 ** fold / 1e7,
    ratio = km / 384400;
  return (
    <section className={css.moon}>
      <div className={ui.pad}>
        <h3>종이 한 장으로 달까지</h3>
        <div className={css.orbit}>
          <div className={css.earth} />
          <div className={css.luna} />
          <div className={css.tape}>
            <i style={{ width: Math.min(ratio, 1.12) * 100 + '%' }} />
          </div>
        </div>
        <div className={ui.stat}>
          {fold}번 접으면　
          <b>{km < 0.001 ? fmt(km * 1e6, 1) + ' mm' : fmt(km, 3) + ' km'}</b>
        </div>
        <p>
          달까지 평균 384,400 km ·{' '}
          {ratio >= 1
            ? '달까지의 거리를 ' + fmt(km - 384400, 1) + ' km 넘었어요!'
            : '아직 ' + fmt(384400 - km, 1) + ' km 남았어요.'}
        </p>
        <div className={ui.row}>
          <button type="button" onClick={() => set(0)}>
            첫 장
          </button>
          <button type="button" onClick={() => set(41)}>
            41번까지
          </button>
          <button
            type="button"
            disabled={fold === 42}
            className={ui.go}
            onClick={() => set(fold + 1)}
          >
            한 번 더 접기
          </button>
        </div>
        <Range title="접은 횟수" min={0} max={42} value={fold} change={set} />
        <small>
          두께 0.1 mm가 매번 두 배가 된다고 가정한 계산이에요. 천체의 크기는
          실제 비율과 달라요.
        </small>
      </div>
    </section>
  );
}

export function Ledger() {
  const [digit, set] = useState(1);
  const p = (d: number) => Math.log10(1 + 1 / d);
  return (
    <section className={css.ledger}>
      <div className={ui.split}>
        <Art index={2} />
        <div className={ui.pad}>
          <h3>장부 첫 숫자의 분포</h3>
          <div className={css.hist}>
            {list(9, i => (
              <button
                type="button"
                aria-pressed={i + 1 === digit}
                key={i}
                onClick={() => set(i + 1)}
              >
                <i style={{ height: p(i + 1) * 340 + 'px' }} />
                {i + 1}
              </button>
            ))}
          </div>
          <div className={ui.stat}>
            {digit}로 시작할 확률
            <br />
            <b>{fmt(p(digit) * 100, 1)}%</b>
          </div>
          <p>
            log₁₀(1 + 1/{digit}) ≈ {fmt(p(digit), 3)}. 벤포드 법칙을 따르는
            자료의 이론값이에요. 실제 비율이 다르다는 이유만으로 부정을 단정할
            수는 없어요.
          </p>
        </div>
      </div>
    </section>
  );
}
export function Perception() {
  const [n, step] = useState(2);
  return (
    <section className={css.lamps}>
      <div className={ui.pad}>
        <h3>어두운 방에서 전등을 밝히면?</h3>
        <div className={css.bulbs}>
          {list(6, i => (
            <button
              type="button"
              key={i}
              aria-pressed={n === i}
              onClick={() => step(i)}
            >
              <i
                style={{
                  background: 'rgba(255,227,158,' + (0.24 + i * 0.15) + ')',
                  boxShadow:
                    '0 0 ' + (5 + i * 8) + 'px ' + i * 2 + 'px #ffd06e9e',
                }}
              />
              <strong>{2 ** i}배</strong>
            </button>
          ))}
        </div>
        <div className={ui.row}>
          <button type="button" disabled={!n} onClick={() => step(n - 1)}>
            절반으로
          </button>
          <button type="button" disabled={n === 5} onClick={() => step(n + 1)}>
            두 배로
          </button>
        </div>
        <span>자극 세기 {2 ** n}</span>
        <div className={ui.meter}>
          <i style={{ width: (100 * 2 ** n) / 32 + '%' }} />
        </div>
        <span>
          감각 눈금 log₂ {2 ** n} = {n}
        </span>
        <div className={ui.meter}>
          <i style={{ width: n * 20 + '%' }} />
        </div>
        <p>
          세기를 두 배씩 늘릴 때마다 로그 눈금은 한 칸씩 커져요. 전등은 실제
          밝기 대신 단계를 구분하는 그림이에요.
        </p>
      </div>
    </section>
  );
}
export function Headphones() {
  const [angle, set] = useState(120);
  const phase = (angle * Math.PI) / 180;
  const waves = [
    (x: number) => Math.sin(x),
    (x: number) => Math.sin(x + phase),
    (x: number) => Math.sin(x) + Math.sin(x + phase),
  ];
  return (
    <section className={css.audio}>
      <div className={ui.split}>
        <Art index={10} />
        <div className={ui.pad}>
          <h3>소리로 소음 지우기</h3>
          <svg
            viewBox="0 0 365 205"
            role="img"
            aria-label="원래 소리, 더한 소리와 합성파"
          >
            {waves.map((f, i) => (
              <g key={i} transform={'translate(0 ' + [30, 92, 165][i] + ')'}>
                <text y="4" fontSize="14" fill="white">
                  {['소음', '추가음', '합성음'][i]}
                </text>
                <path d="M60 0H360" stroke="#a4cffc35" />
                <polyline
                  points={list(301, x =>
                    [60 + x, 17 * f((x * Math.PI) / 60)].join(',')
                  ).join(' ')}
                  stroke={['#5cdbff', '#da93ff', '#ffe081'][i]}
                  fill="none"
                  strokeWidth="3"
                />
              </g>
            ))}
          </svg>
          <PhaseTone degrees={angle} />
        </div>
      </div>
      <div className={ui.pad}>
        <Range
          title="위상 차이"
          value={angle}
          min={0}
          max={180}
          change={set}
          unit="°"
        />
        <Choices
          items={['같은 위상', '¼주기 차이', '반대 위상']}
          select={i => set(i * 90)}
          value={[0, 90, 180].indexOf(angle)}
        />
        <p>
          합성음 진폭 <b>{fmt(2 * Math.cos(phase / 2), 3)}</b> ·{' '}
          {angle === 180
            ? '마루와 골이 만나 소리가 사라져요.'
            : '재생 중 위상을 바꿔 합성음이 가장 작아지는 곳을 찾으세요.'}
        </p>
      </div>
    </section>
  );
}
export function Resonance() {
  const [f, set] = useState(1);
  const [damped, damp] = useState(false);
  const z = damped ? 0.28 : 0.07;
  const factor = 1 / Math.hypot(1 - f * f, 2 * z * f);
  return (
    <section className={css.storm}>
      <div className={ui.split}>
        <Art index={6} />
        <div className={ui.pad}>
          <h3>다리가 가장 크게 흔들릴 때</h3>
          <svg
            viewBox="0 0 360 154"
            role="img"
            aria-label="가운데가 진동하는 다리"
          >
            <path d="M30 130V12 M330 130V12" stroke="#aaddff" strokeWidth="8" />
            <path d="M0 135H360" stroke="#226ea5" strokeWidth="5" />
            <g
              className={css.flex}
              style={{ animationDuration: 1.6 / f + 's' }}
            >
              <path
                d={'M30 67Q180 ' + (67 - factor * 14) + ' 330 67'}
                stroke="#ffdc7b"
                strokeWidth="5"
                fill="none"
              />
            </g>
            <path d="M30 67H330" stroke="#eee8" strokeDasharray="5 7" />
          </svg>
          <div className={ui.stat}>진폭 {fmt(factor)}배</div>
          <button
            type="button"
            aria-pressed={damped}
            onClick={() => damp(!damped)}
          >
            {damped ? '감쇠 장치 끄기' : '감쇠 장치 켜기'}
          </button>
        </div>
      </div>
      <div className={ui.pad}>
        <Range
          title="외력 / 고유 진동수"
          min={0.2}
          max={1.8}
          step={0.05}
          value={f}
          change={set}
        />
        <p>
          두 진동수가 비슷하면 작은 힘에도 진폭이 커져요. 진동수 비를 1로 놓고
          감쇠 장치를 켜 보세요. 정적 변위에 대한 진폭의 비를 단순화한
          모형입니다.
        </p>
      </div>
    </section>
  );
}
export function Parallax() {
  const [half, set] = useState(0);
  const [distance, move] = useState(4);
  const offset = 128 / distance;
  return (
    <section className={css.star}>
      <div className={ui.split}>
        <Art index={7} />
        <div className={ui.pad}>
          <h3>같은 별을 반년 뒤에 보면?</h3>
          <svg
            viewBox="0 0 340 242"
            role="img"
            aria-label="배경별에 대한 가까운 별의 위치"
          >
            <circle
              cx="170"
              cy="121"
              r="116"
              fill="#080e24"
              stroke="#7589a2"
              strokeWidth="3"
            />
            {list(90, i => {
              const t = i * 2.4,
                r = Math.sqrt(i) * 11.5;
              return (
                <circle
                  key={i}
                  cx={170 + r * Math.sin(t)}
                  cy={121 + r * Math.cos(t)}
                  fill="white"
                  r={i % 5 === 0 ? 2 : 1}
                />
              );
            })}
            <path d="M60 121H280M170 10V232" stroke="#b6d2ff44" />
            <circle
              cx={170 + (half ? 1 : -1) * offset}
              cy="121"
              r="10"
              fill="none"
              stroke="#ffc451"
              strokeDasharray="3 3"
            />
            <text
              x="170"
              y="131"
              fontSize="31"
              fill="#ffe97a"
              textAnchor="middle"
              style={{
                transform: 'translateX(' + (half ? -1 : 1) * offset + 'px)',
                transition: 'transform .5s',
              }}
            >
              ★
            </text>
          </svg>
          <Choices items={['1월 관측', '7월 관측']} value={half} select={set} />
        </div>
      </div>
      <div className={ui.pad}>
        <Range
          title="별까지 거리"
          min={2}
          max={20}
          value={distance}
          change={move}
          unit=" pc"
        />
        <p>
          연주시차 <b>{fmt(1 / distance, 3)}″</b> · 반년 동안 움직여 보인 각도의
          절반이에요. 거리를 두 배로 늘려 보세요. 화면에서는 차이를 크게
          키웠어요.
        </p>
      </div>
    </section>
  );
}
