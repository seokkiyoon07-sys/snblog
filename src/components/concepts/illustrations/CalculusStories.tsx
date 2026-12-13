'use client';
import { useState, useRef, useEffect } from 'react';
import { Art, Choices, Range, list, ui, fmt, useRun } from './StoryTools';
import {
  Turtle,
  Footprints,
  BatteryCharging,
  CarFront,
  WifiOff,
  ArrowDown,
} from 'lucide-react';
import css from './CalculusStories.module.css';

export function Chase() {
  const [n, step] = useState(1);
  const gap = 100 / 10 ** n,
    runner = (100 - gap) / 0.9;
  const caught = n === 6;
  return (
    <section className={css.track}>
      <div className={ui.pad}>
        <h3>아킬레스와 거북이</h3>
        <div className={css.lane}>
          <svg
            aria-label="아킬레스"
            role="img"
            viewBox="0 0 80 80"
            style={{ left: (caught ? 1000 / 9 : runner) * 0.75 + '%' }}
          >
            <ellipse
              cx="40"
              cy="74"
              rx="30"
              ry="3"
              fill="#6b2a16"
              opacity=".4"
            />
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M43 23L25 25L14 36M34 45L24 58L6 51"
                stroke="#964821"
                strokeWidth="8"
              />
              <path
                d="M39 45L59 50L49 69L55 71"
                stroke="#ffbf85"
                strokeWidth="8"
              />
              <path
                d="M27 42L44 17L56 24L44 40L50 48L29 51Z"
                fill="#ffe6be"
                stroke="#fff3dd"
                strokeWidth="3"
              />
              <path
                d="M31 37L44 42M45 21L49 32L65 33L72 24"
                stroke="#ec8f49"
                strokeWidth="6"
              />
              <path d="M45 20L37 32L22 37" stroke="#cc2942" strokeWidth="6" />
            </g>
            <circle cx="54" cy="14" r="8" fill="#ffc99b" />
            <path fill="#49261b" d="M47 19Q38 4 56 4L64 10L52 12Z" />
            <path
              d="M45 11L62 8M46 11L33 8L17 13"
              stroke="#ffca4a"
              strokeWidth="3"
              fill="none"
            />
          </svg>
        </div>
        <div className={css.lane}>
          <svg
            aria-label="거북이"
            role="img"
            viewBox="0 0 80 80"
            style={{ left: (caught ? 1000 / 9 : runner + gap) * 0.75 + '%' }}
          >
            <ellipse
              cx="40"
              cy="73"
              rx="30"
              ry="4"
              fill="#6b2a16"
              opacity=".4"
            />
            <path
              d="M22 57L13 70H24L31 60M43 58L51 72H63L52 56M16 56L3 54L15 62"
              stroke="#80bc54"
              strokeWidth="4"
              fill="#9fdb6a"
              strokeLinejoin="round"
            />
            <path
              d="M50 51Q59 53 60 45Q61 34 72 40Q82 49 72 54L56 61"
              fill="#bde578"
            />
            <circle cx="68" cy="45" r="2.2" fill="#133c29" />
            <path
              d="M9 57C10 24 55 23 58 57Q36 68 9 57"
              fill="#307b53"
              stroke="#ffe38a"
              strokeWidth="3"
            />
            <path
              d="M31 35L24 44L30 54L43 52L45 41L36 35M24 44L15 44M30 54L27 60M43 52L48 59M45 41L50 41"
              stroke="#9ec766"
              strokeWidth="3"
              fill="none"
            />
          </svg>
        </div>
        <div className={css.zoom}>
          <span>간격 확대</span>
          <Footprints />
          <div />
          <Turtle />
          <b>
            {caught
              ? '만남'
              : gap >= 1
                ? fmt(gap) + ' m'
                : fmt(gap * 1000, 1) + ' mm'}
          </b>
        </div>
        <div className={ui.row}>
          <button type="button" onClick={() => step(0)}>
            출발
          </button>
          <button
            type="button"
            className={ui.go}
            disabled={n >= 5}
            onClick={() => step(n + 1)}
          >
            거북이의 옛 위치까지
          </button>
          <button type="button" onClick={() => step(6)}>
            만나는 순간
          </button>
        </div>
        <p>
          {caught
            ? '10 m/s와 1 m/s의 속력 차는 9 m/s예요. 100 ÷ 9초 뒤에 두 선수가 만나요.'
            : '아킬레스가 ' +
              fmt(runner, 4) +
              ' m 가는 동안 거북이는 ' +
              fmt(runner / 10, 5) +
              ' m 전진했어요. 매 단계 남은 간격은 1/10이 돼요.'}
        </p>
      </div>
    </section>
  );
}
function Pole() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const img = new Image();
    img.onload = () => {
      const context = c.getContext('2d')!;
      const map = document.createElement('canvas');
      map.width = 1440;
      map.height = 360;
      const source = map.getContext('2d')!;
      source.drawImage(img, 0, 0, img.width, img.height / 2, 0, 0, 1440, 360);
      const pixels = source.getImageData(0, 0, 1440, 360).data;
      const out = context.createImageData(512, 512);
      for (let row = 0; row < 512; row++)
        for (let col = 0; col < 512; col++) {
          const x = (col - 255.5) / 256,
            y = (row - 255.5) / 256,
            r = Math.hypot(x, y);
          if (r > 1) continue;
          const u = Math.floor((Math.atan2(x, y) / Math.PI + 1) * 720) % 1440;
          const v = Math.min(359, Math.floor((Math.asin(r) * 720) / Math.PI));
          const j = (row * 512 + col) * 4;
          for (let k = 0; k < 3; k++)
            out.data[j + k] =
              pixels[(v * 1440 + u) * 4 + k] * (1.25 - 0.54 * r * r);
          out.data[j + 3] = 255;
        }
      context.putImageData(out, 0, 0);
    };
    img.src = '/images/problems/blue-marble.webp';
    return () => {
      img.onload = null;
    };
  }, []);
  return (
    <canvas
      ref={ref}
      width="512"
      height="512"
      role="img"
      aria-label="북극에서 본 지구와 적도"
    />
  );
}
export function Antipodes() {
  const [angle, set] = useState(35);
  const a = (angle * Math.PI) / 180;
  const temp = 24 + 5 * Math.cos(a) + 1.8 * Math.sin(a * 2),
    other = 24 - 5 * Math.cos(a) + 1.8 * Math.sin(a * 2);
  return (
    <section className={css.planet}>
      <div className={css.disc}>
        <Pole />
        <div style={{ transform: 'rotate(' + angle + 'deg)' }}>
          <i />
          <i />
        </div>
      </div>
      <div className={ui.pad}>
        <h3>정반대 두 지점의 기온</h3>
        <div className={ui.row}>
          <strong style={{ color: '#ffb08d' }}>● {temp.toFixed(1)}°C</strong>
          <strong style={{ color: '#63e7ff' }}>● {other.toFixed(1)}°C</strong>
        </div>
        <Range
          title="적도 회전"
          min={0}
          max={180}
          value={angle}
          change={set}
          unit="°"
        />
        <div className={ui.stat}>차이 {fmt(temp - other, 1)}°C</div>
        <Choices
          items={['처음', '같은 온도 찾기', '반 바퀴']}
          select={i => set(90 * i)}
          value={[0, 90, 180].indexOf(angle)}
        />
        <p>
          반 바퀴 돌면 두 점의 자리가 바뀌어 기온 차의 부호도 뒤집혀요.
          연속이라면 중간에 반드시 0을 지나요.
        </p>
        <small>북극 위에서 본 적도 · 가상 기온 모형</small>
      </div>
    </section>
  );
}
export function Tilt() {
  const [angle, set] = useState(28);
  const a = (angle * Math.PI) / 180;
  return (
    <section className={css.sensor}>
      <div className={css.rotator}>
        <div
          className={css.handset}
          style={{ transform: 'rotate(' + angle + 'deg)' }}
        >
          <div style={{ transform: angle >= 45 ? 'rotate(-90deg)' : 'none' }}>
            <b>09:41</b>
            <small>{angle >= 45 ? '가로 화면' : '세로 화면'}</small>
          </div>
        </div>
        <ArrowDown size={36} />
      </div>
      <div className={ui.pad}>
        <h3>휴대폰 속 중력 센서</h3>
        {['가로 성분', '세로 성분'].map((name, i) => {
          const v = i ? Math.cos(a) : Math.sin(a);
          return (
            <div key={name}>
              {name} <b>{fmt(v)} g</b>
              <div className={ui.meter}>
                <i style={{ width: v * 100 + '%' }} />
              </div>
            </div>
          );
        })}
        <Range
          title="기울기"
          value={angle}
          min={0}
          max={90}
          change={set}
          unit="°"
        />
        <button type="button" onClick={() => set(angle === 45 ? 90 : 45)}>
          {angle === 45 ? '완전히 눕히기' : '두 성분이 같게'}
        </button>
        <p>
          휴대폰을 가만히 들고 있어도 기울기에 따라 두 축이 읽는 값이 달라져요.
          여기선 45°에서 화면 방향이 바뀌도록 했어요.
        </p>
      </div>
    </section>
  );
}
export function Descent() {
  const [rate, set] = useState(0.2);
  const [n, step] = useState(1);
  const at = (i: number) => 3 * (1 - 2 * rate) ** i;
  const x = (w: number) => 288 + 71 * w,
    y = (w: number) => 239 - 17 * w * w;
  const w = at(n);
  return (
    <section className={css.cost}>
      <div className={ui.pad}>
        <h3>오차를 줄이는 한 걸음</h3>
        <svg
          viewBox="0 0 576 273"
          role="img"
          aria-label="손실 곡선 위의 학습 지점들"
        >
          <path d="M30 239H546M288 8V260" stroke="#617599" />
          <text x="551" y="245" fill="#efefff">
            w
          </text>
          <polyline
            points={list(101, i => {
              const v = (i - 50) * 0.072;
              return x(v) + ',' + y(v);
            }).join(' ')}
            fill="none"
            stroke="#938bff"
            strokeWidth="4"
          />
          <polyline
            points={list(n + 1, i => x(at(i)) + ',' + y(at(i))).join(' ')}
            fill="none"
            stroke="#a7ffe7"
            strokeDasharray="6 4"
            strokeWidth="3"
          />
          {list(n, i => (
            <circle key={i} cx={x(at(i))} cy={y(at(i))} r="5" fill="#88ffe4" />
          ))}
          <path
            d={
              'M' +
              (x(w) - 54) +
              ' ' +
              (y(w) + (34 * w * 54) / 71) +
              'l108 ' +
              (-68 * w * 54) / 71
            }
            stroke="#ffcb86"
            strokeWidth="3"
          />
          <circle cx={x(w)} cy={y(w)} r="10" fill="#ffd262" />
          <text x="26" y="26" fontSize="19" fill="white">
            L(w) = w²
          </text>
        </svg>
        <div className={ui.row}>
          <strong>
            {n}회 · 오차 <b>{fmt(w * w, 5)}</b>
          </strong>
          <button type="button" onClick={() => step(0)}>
            초기화
          </button>
          <button
            type="button"
            className={ui.go}
            disabled={n >= 12}
            onClick={() => step(n + 1)}
          >
            한 걸음 학습
          </button>
        </div>
        <Choices
          items={['학습률 0.2', '0.5', '0.9', '1.0']}
          select={i => {
            set([0.2, 0.5, 0.9, 1][i]);
            step(0);
          }}
          value={[0.2, 0.5, 0.9, 1].indexOf(rate)}
        />
        <p>
          다음 위치 = 현재 위치 − {rate} × 기울기.{' '}
          {rate === 1
            ? '양쪽을 오가며 오차가 줄지 않아요.'
            : rate > 0.5
              ? '최저점을 지나쳐 반대쪽으로 건너가요.'
              : '금색 접선의 기울기가 작을수록 조금씩 이동해요.'}
        </p>
      </div>
    </section>
  );
}
export function Can() {
  const [r, set] = useState(33),
    [size, choose] = useState(1);
  const volume = [250, 355, 500][size] * 1000;
  const h = volume / (Math.PI * r * r);
  const optimum = Math.cbrt(volume / (2 * Math.PI));
  const area = (2 * Math.PI * r * r + (2 * volume) / r) / 100;
  const min = (6 * Math.PI * optimum ** 2) / 100;
  return (
    <section className={css.refresh}>
      <div className={css.product}>
        <div
          className={css.can}
          style={{ height: h * 1.42, width: 2 * r * 1.42 }}
        >
          <span className={css.diameter}>{fmt(2 * r, 1)} mm</span>
          <span className={css.height}>{fmt(h, 1)} mm</span>
          <i />
          <strong style={{ fontSize: Math.min(r * 0.85, h * 0.39) }}>π</strong>
          <small>{volume / 1000} mL</small>
        </div>
      </div>
      <div className={ui.pad}>
        <h3>알루미늄을 가장 적게 쓰려면?</h3>
        <Choices
          items={['250 mL', '355 mL', '500 mL']}
          value={size}
          select={choose}
        />
        <Range
          title="반지름"
          value={r}
          min={29}
          max={53}
          step={0.1}
          unit=" mm"
          change={set}
        />
        <p>
          지름 {fmt(r * 2, 1)} mm · 높이 {fmt(h, 1)} mm
        </p>
        <div className={ui.stat}>{fmt(area, 2)} cm²</div>
        <p>
          {area - min < 0.005 ? (
            <b>높이와 지름이 거의 같아 겉넓이가 최소에 가까워요.</b>
          ) : (
            <>
              최소 겉넓이보다 <b>{fmt(area - min, 2)} cm²</b> 더 써요.
            </>
          )}{' '}
          이음매가 없는 원기둥 모형이에요.
        </p>
        <button
          type="button"
          onClick={() => set(Math.round(optimum * 10) / 10)}
        >
          높이와 지름 맞추기
        </button>
      </div>
    </section>
  );
}
export function ScrollPhone() {
  const [duration, time] = useState(2);
  const { fraction: t, moving, start, seek } = useRun(duration * 1000);
  const offset = 180 * duration * (2 * t - t * t);
  const firstY = useRef(0);
  return (
    <section className={css.scroller}>
      <div
        className={css.mobile}
        onPointerDown={e => {
          firstY.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={e => {
          if (firstY.current - e.clientY > 15 && !moving) start();
        }}
      >
        <div style={{ transform: 'translateY(-' + offset + 'px)' }}>
          {list(20, i => (
            <article key={i}>
              <i style={{ background: 'hsl(' + i * 47 + ' 56% 71%)' }} />
              {i + 1}번째 항목
            </article>
          ))}
        </div>
      </div>
      <div className={ui.pad}>
        <h3>손을 뗀 뒤에도 움직이는 화면</h3>
        <p>목록을 위로 밀거나 재생을 눌러 보세요.</p>
        <Choices
          items={['1초 정지', '2초 정지', '4초 정지']}
          value={[1, 2, 4].indexOf(duration)}
          select={i => {
            time([1, 2, 4][i]);
            seek(0);
          }}
        />
        <div>
          속도 <b>{fmt(360 * (1 - t), 0)} px/s</b>
          <div className={ui.meter}>
            <i style={{ width: (1 - t) * 100 + '%' }} />
          </div>
        </div>
        <div>
          이동 거리 <b>{fmt(offset, 0)} px</b>
        </div>
        <button
          className={ui.go}
          type="button"
          disabled={moving}
          onClick={start}
        >
          처음부터 재생
        </button>
        <small>손을 뗄 때의 속도를 360 px/s로 고정한 등감속 모형이에요.</small>
      </div>
    </section>
  );
}
export function Tunnel() {
  const [begin, set] = useState(1);
  const run = useRun(4000);
  const t = run.fraction * 10;
  const c = [0, 50, 100][begin];
  return (
    <section className={css.tunnel}>
      <div className={ui.split}>
        <Art index={9} />
        <div className={ui.pad}>
          <h3>
            <WifiOff size={20} />
            　터널 안의 내 위치
          </h3>
          <Choices
            items={['C = 0', 'C = 50', 'C = 100']}
            value={begin}
            select={set}
          />
          <p>
            속도 v(t) = 2t m/s
            <br />
            위치 s(t) = t² + {c} m
          </p>
          <div className={ui.stat}>{fmt(t * t + c, 1)} m</div>
          <button type="button" disabled={run.moving} onClick={run.start}>
            터널 주행
          </button>
        </div>
      </div>
      <div className={ui.pad}>
        <div className={css.tunnelRoad}>
          <CarFront
            size={32}
            style={{ left: ((t * t + c) / 200) * 91 + '%' }}
          />
        </div>
        <Range
          title="경과 시간"
          min={0}
          max={10}
          value={Number(t.toFixed(1))}
          step={0.1}
          change={v => run.seek(v / 10)}
          unit="초"
        />
        <p>
          지금까지 이동한 거리는 {fmt(t * t, 1)} m예요. 시간을 고정하고 출발점
          C만 바꾸면 현재 위치도 같은 만큼 움직여요.
        </p>
      </div>
    </section>
  );
}
export function Charging() {
  const run = useRun(8000, 0.5);
  const t = run.fraction * 60,
    charge = (3500 * t) / 60 - (25 * t * t) / 60,
    percent = charge / 20;
  return (
    <section className={css.charge}>
      <div className={css.phone}>
        <div style={{ height: percent + '%' }} />
        <BatteryCharging size={45} />
        <strong>{Math.round(percent)}%</strong>
        <small>{fmt(charge, 0)} mAh</small>
      </div>
      <div className={ui.pad}>
        <h3>충전량은 색칠한 넓이</h3>
        <svg
          viewBox="0 0 360 202"
          role="img"
          aria-label="전류와 시간 그래프에서 지금까지의 누적 넓이"
        >
          <path d="M46 32V164H346" stroke="#83cdbd" fill="none" />
          <path
            d={'M46 164V38 L' + (46 + 4.8 * t) + ' ' + (38 + 1.8 * t) + 'V164Z'}
            fill="#57f3bc88"
          />
          <path d="M46 38L334 146" stroke="#4afaba" strokeWidth="4" />
          <circle cx={46 + 4.8 * t} cy={38 + 1.8 * t} r="6" fill="white" />
          <text x="6" y="23" fill="white">
            3.5 A
          </text>
          <text x="296" y="130" fill="white">
            0.5 A
          </text>
          <text x="41" y="189" fill="white">
            0
          </text>
          <text x="292" y="190" fill="white">
            60분
          </text>
        </svg>
        <Range
          title="충전"
          min={0}
          max={60}
          value={Math.round(t)}
          change={v => run.seek(v / 60)}
          unit="분"
        />
        <button
          type="button"
          className={ui.go}
          disabled={run.moving}
          onClick={run.start}
        >
          0%부터 충전
        </button>
        <p>
          전류가 3.5 A에서 0.5 A로 일정하게 줄어드는 모형이에요. 첫 30분과 다음
          30분에 쌓이는 넓이를 비교해 보세요.
        </p>
      </div>
    </section>
  );
}
export function Lorenz() {
  const [k, set] = useState(3);
  const points = list(101, i =>
    [22 + 2.95 * i, 214 - 190 * (i / 100) ** k].join(',')
  ).join(' ');
  return (
    <section className={css.inequality}>
      <div className={ui.split}>
        <Art index={11} />
        <div className={ui.pad}>
          <h3>소득을 똑같이 나눈다면?</h3>
          <svg
            viewBox="0 0 340 245"
            role="img"
            aria-label="균등선과 로렌츠 곡선 사이 넓이"
          >
            <path d="M22 24V214H317" stroke="#638286" fill="none" />
            <polygon points={points} fill="#dd8958ab" />
            <path
              d="M22 214L317 24"
              stroke="#344e5a"
              strokeDasharray="6 5"
              strokeWidth="2"
            />
            <polyline
              points={points}
              stroke="#007566"
              strokeWidth="4"
              fill="none"
            />
            <text x="22" y="16" fill="#195959">
              누적 소득
            </text>
            <text x="227" y="237" fill="#195959">
              누적 인구
            </text>
          </svg>
          <h4>
            지니계수 <b>{fmt(1 - 2 / (k + 1), 3)}</b>
          </h4>
        </div>
      </div>
      <div className={ui.pad}>
        <Range
          title="곡선의 지수 k"
          min={1}
          max={6}
          step={0.5}
          change={set}
          value={k}
        />
        <p>
          가상 분포 L(x) = x<sup>{k}</sup>에서 하위 50%의 소득 합은 전체의{' '}
          <b>{fmt(100 * 0.5 ** k, 2)}%</b>예요. 주황색 넓이를 균등선 아래 전체
          넓이로 나누면 지니계수가 됩니다.
        </p>
      </div>
    </section>
  );
}
