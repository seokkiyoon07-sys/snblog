'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Pause, Play, RotateCcw } from 'lucide-react';
import {
  maxRpm,
  modes,
  sources,
  tau,
  voltage,
  type Frame,
  type Source,
} from './powerModel';
import css from './PowerLab.module.css';

const defaultView = { yaw: -0.31, pitch: 0.18 };
const start: Frame = {
  mode: 'thermal',
  angle: 0.78,
  rpm: 45,
  input: true,
  time: 0,
  flow: 0,
  view: 'all',
  ...defaultView,
};

export function PowerLab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const trace = useRef<SVGPolylineElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const meter = useRef<HTMLOutputElement>(null);
  const frame = useRef({ ...start });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [mode, choose] = useState<Source>(start.mode);
  const [level, setLevel] = useState(50);
  const [view, setView] = useState<Frame['view']>('all');
  const rpm = (level * maxRpm) / 100;
  const [reverse, setReverse] = useState(false);
  const [input, setInput] = useState(true);
  const [paused, pause] = useState(true);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>(
    'loading'
  );
  const [retry, setRetry] = useState(0);
  const wake = useRef(() => {});
  const running = useRef(false);
  const source = sources[mode];
  const induction = !!source.rotor;
  const feed = mode === 'solar' ? '햇빛' : '수소 공급';

  useEffect(() => {
    pause(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const sync = () => {
      const id = modes.find(m => location.hash === '#power-' + m);
      if (id) {
        choose(id);
        setView('all');
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    const f = frame.current;
    if (mode !== f.mode || view !== f.view) {
      Object.assign(f, defaultView);
      if (mode === 'wind' && view !== 'generator') f.yaw = -0.56;
    }
    Object.assign(f, { mode, view, rpm: reverse ? -rpm : rpm, input });
    running.current = !paused && (sources[mode].rotor ? rpm !== 0 : input);
    wake.current();
  }, [mode, view, rpm, reverse, input, paused]);

  useEffect(() => {
    const element = canvas.current!;
    let scene:
      | ReturnType<typeof import('./powerScene').createPowerScene>
      | undefined;
    let visible = false,
      loading = false,
      closed = false,
      request = 0,
      last = 0;
    function draw() {
      const f = frame.current;
      scene?.draw(f);
      if (!trace.current || !meter.current || !dot.current) return;
      const y = (phase: number) => 40 - 35 * voltage(phase, f.rpm);
      const points = [];
      // Show two seconds at the selected speed, ending at the live angle.
      for (let i = 0; i <= 120; i++) {
        const seconds = (i - 120) / 60;
        const phase = f.angle + (seconds * tau * f.rpm) / 60;
        points.push(i * 3 + ',' + y(phase).toFixed(2));
      }
      trace.current.setAttribute('points', points.join(' '));
      dot.current.setAttribute('cy', String(y(f.angle)));
      const value = Math.round(100 * voltage(f.angle, f.rpm));
      meter.current.textContent = (value > 0 ? '+' : '') + value + '%';
    }
    function tick(now: number) {
      request = 0;
      if (!visible || document.hidden) return;
      const dt = (now - last) / 1000;
      if (dt >= 1 / 35) {
        last = now;
        const f = frame.current;
        if (running.current) {
          f.time += dt;
          if (sources[f.mode].rotor) {
            f.flow += (dt * 3 * Math.abs(f.rpm)) / maxRpm;
            f.angle = (f.angle + (dt * tau * f.rpm) / 60) % tau;
          }
        }
        draw();
      }
      if (running.current) request = requestAnimationFrame(tick);
    }
    function refresh() {
      if (visible && !document.hidden && running.current && request) {
        draw();
        return;
      }
      cancelAnimationFrame(request);
      request = 0;
      if (!visible || document.hidden || closed) return;
      draw();
      last = performance.now();
      if (running.current) request = requestAnimationFrame(tick);
    }
    function fail() {
      if (!closed) setStatus('fallback');
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !loading) {
        loading = true;
        import('./powerScene')
          .then(({ createPowerScene }) => {
            if (closed) return;
            scene = createPowerScene(element);
            setStatus('ready');
            refresh();
          })
          .catch(fail);
      }
      refresh();
    });
    observer.observe(element);
    const size = new ResizeObserver(refresh);
    size.observe(element);
    document.addEventListener('visibilitychange', refresh);
    element.addEventListener('webglcontextlost', fail);
    wake.current = refresh;
    return () => {
      closed = true;
      observer.disconnect();
      size.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      element.removeEventListener('webglcontextlost', fail);
      cancelAnimationFrame(request);
      scene?.dispose();
    };
  }, [retry]);

  return (
    <figure
      id="power-lab"
      className={css.lab}
      aria-label="여섯 가지 발전 원리 3D 실험"
    >
      <header>
        <strong>발전 원리 실험실</strong>
        <div>
          <button
            type="button"
            onClick={() => pause(!paused)}
            aria-label={paused ? '재생' : '일시 정지'}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
            {paused ? '재생' : '일시 정지'}
          </button>
          <button
            type="button"
            title="실험 초기화"
            aria-label="실험 초기화"
            onClick={() => {
              Object.assign(frame.current, start, { mode });
              if (mode === 'wind') frame.current.yaw = -0.56;
              setLevel(50);
              setView('all');
              setReverse(false);
              setInput(true);
              wake.current();
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </header>
      <div className={css.tabs} role="group" aria-label="발전 방식 선택">
        {modes.map(m => (
          <button
            type="button"
            key={m}
            id={'power-' + m}
            aria-pressed={mode === m}
            onClick={() => {
              choose(m);
              if (view === 'generator') setView('all');
              if (modes.some(k => location.hash === '#power-' + k))
                history.replaceState(history.state, '', '#power-' + m);
            }}
          >
            <span
              aria-hidden="true"
              style={{
                backgroundImage: 'url(/images/concepts/power-' + m + '.svg)',
              }}
            />
            {sources[m].name}
          </button>
        ))}
      </div>
      <div className={css.process}>
        <span>{source.drive}</span> →{' '}
        <span>
          {source.rotor ?? (mode === 'solar' ? '태양 전지' : '연료전지')}
        </span>{' '}
        → <strong>{induction ? '교류 발전기' : '직류 전기'}</strong>
      </div>
      <div className={css.stage} data-plant={induction}>
        <canvas
          ref={canvas}
          key={retry}
          role="img"
          aria-label={source.name + ' 발전 모형. ' + source.detail}
          tabIndex={0}
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
          onPointerMove={e => {
            const p = drag.current;
            if (!p) return;
            const f = frame.current;
            f.yaw -= (e.clientX - p.x) * 0.012;
            f.pitch = Math.max(
              -1.2,
              Math.min(1.2, f.pitch + (e.clientY - p.y) * 0.01)
            );
            drag.current = { x: e.clientX, y: e.clientY };
            wake.current();
          }}
          onKeyDown={e => {
            if (
              !['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(
                e.key
              )
            )
              return;
            e.preventDefault();
            const f = frame.current;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
              f.yaw += e.key === 'ArrowLeft' ? 0.13 : -0.13;
            else
              f.pitch = Math.max(
                -1.2,
                Math.min(1.2, f.pitch + (e.key === 'ArrowUp' ? 0.13 : -0.13))
              );
            wake.current();
          }}
        />
        {status !== 'ready' && (
          <div className={css.cover}>
            <span
              style={{
                backgroundImage: 'url(/images/concepts/power-' + mode + '.svg)',
              }}
            />
            {status === 'loading' ? (
              '3D 모형을 불러오는 중…'
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatus('loading');
                  setRetry(retry + 1);
                }}
              >
                3D 모형 다시 불러오기
              </button>
            )}
          </div>
        )}
        {status === 'ready' && <small>드래그 또는 방향키로 회전</small>}
      </div>
      {induction && (
        <div className={css.focus} role="group" aria-label="관찰 위치">
          {(['all', 'input', 'generator'] as const).map(v => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v === 'all'
                ? '전체 흐름'
                : v === 'input'
                  ? '에너지원 확대'
                  : '발전기 확대'}
            </button>
          ))}
        </div>
      )}
      {induction ? (
        <div className={css.instruments}>
          <div>
            <div className={css.line}>
              <label htmlFor="power-speed">{source.control}</label>
              <strong>{level}%</strong>
            </div>
            <input
              id="power-speed"
              type="range"
              min="0"
              max={100}
              step="5"
              value={level}
              aria-valuetext={level + '%, 분당 ' + rpm + '회'}
              onChange={e => setLevel(e.currentTarget.valueAsNumber)}
            />
            <button
              type="button"
              aria-pressed={reverse}
              onClick={() => setReverse(!reverse)}
            >
              <ArrowLeftRight size={16} />
              {reverse ? '역방향' : '정방향'} · 방향 전환
            </button>
          </div>
          <div>
            <div className={css.line}>
              <span>
                유도 전압 <small>상댓값</small>
              </span>
              <output aria-live="off" ref={meter} />
            </div>
            <svg
              className={css.graph}
              viewBox="-4 0 370 80"
              preserveAspectRatio="none"
              aria-label="현재 회전 속도에서 2초 동안의 유도 전압 파형"
              role="img"
            >
              <path
                d="M0 5H360M0 75H360M90 0V80M180 0V80M270 0V80"
                stroke="#293e55"
                fill="none"
              />
              <path d="M0 40H360" stroke="#758b9e" strokeDasharray="5 4" />
              <polyline
                ref={trace}
                stroke="currentColor"
                fill="none"
                strokeWidth="2.2"
                vectorEffect="non-scaling-stroke"
              />
              <circle ref={dot} cx="360" cy="40" r="4" fill="currentColor" />
            </svg>
            <small>
              회전 속도 <strong>분당 {rpm}회</strong> · 현재 속도 기준 2초
            </small>
          </div>
        </div>
      ) : (
        <div className={css.direct}>
          <button
            type="button"
            aria-pressed={input}
            onClick={() => setInput(!input)}
          >
            {feed} {input ? '끄기' : '켜기'}
          </button>
          <strong>
            {input ? '직류 · 전구 켜짐' : '공급 중단 · 전구 꺼짐'}
          </strong>
        </div>
      )}
      <figcaption>
        <p>{source.detail}</p>
        {induction ? (
          <p>
            자석의 N극에서 S극으로 향하는 자기장 속에서 구리 코일이 돌면 유도
            전압이 생깁니다.{' '}
            {rpm === 0
              ? '회전이 멈추면 전압도 0이 됩니다.'
              : paused
                ? '멈춘 화면에서 방향을 바꿔 전압의 부호를 비교해 보세요.'
                : '속도를 높이면 파형이 더 높고 촘촘해집니다.'}
          </p>
        ) : (
          <p>
            노란 점은 외부 회로를 따라 이동하는 전자입니다.{' '}
            {mode === 'fuel'
              ? '막을 건너는 분홍색 점은 수소 이온입니다.'
              : '햇빛을 꺼서 전구가 어떻게 달라지는지 살펴보세요.'}
          </p>
        )}
        <small>
          {induction
            ? '입력 세기에 비례해 코일이 분당 0~90회 회전한다고 가정한 학습용 모형입니다. 분당 90회일 때의 최대 전압을 100%로 표시합니다.'
            : '터빈과 전자기 유도 없이 전기를 만드는 과정을 단순화한 모형입니다.'}
        </small>
      </figcaption>
    </figure>
  );
}
