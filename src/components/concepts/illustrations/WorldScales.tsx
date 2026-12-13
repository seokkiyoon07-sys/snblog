'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Maximize,
  Minimize,
  Orbit,
  Pause,
  Play,
  Rotate3D,
  RotateCcw,
  ScanLine,
} from 'lucide-react';
import {
  advanceTour,
  au,
  comparisonAt,
  first,
  last,
  landmarks,
  nanoStops,
  planets,
  sunDiameter,
  stops,
  lengthLabel,
  ratioLabel,
} from './scaleStops';
import type { createScaleScene } from './scaleScene';
import css from './WorldScales.module.css';

type Scene = Awaited<ReturnType<typeof createScaleScene>>;
const percent = (value: number) =>
  ((value - first) / (last - first)) * 100 + '%';
const nextStop = (log: number) =>
  stops.find(s => s.log > log + 0.00001)?.log ?? last;
const solarEnd = stops[stops.length - 1];
const trackLabels = [nanoStops[0], ...landmarks, solarEnd];

function pairName(stop: (typeof stops)[number]) {
  if (stop.nano) return '기준 길이';
  return stop.measure === '궤도 지름' ? stop.name + ' 궤도' : stop.name;
}

function LengthComparison({ log }: { log: number }) {
  const { before, after, ratio } = comparisonAt(log);
  const unit = 100 / ratio + '%';
  return (
    <div className={css.pair} aria-label="이전 대상과 길이 비교">
      <div className={css.pairLabels}>
        <span>
          {pairName(before)}
          <b>{lengthLabel(before.m)}</b>
        </span>
        <strong>
          {ratioLabel(ratio)} <ArrowRight size={15} />
        </strong>
        <span>
          {pairName(after)}
          <b>{lengthLabel(after.m)}</b>
        </span>
      </div>
      <div
        className={css.meter}
        aria-hidden="true"
        style={{ '--unit': unit } as CSSProperties}
      >
        <i />
      </div>
    </div>
  );
}

export function WorldScales() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>(
    'loading'
  );
  const [position, setPosition] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [reference, setReference] = useState<number | null>(null);
  const [actual, setActual] = useState(false);
  const [selected, setSelected] = useState(7);
  const pin = useRef<HTMLSpanElement>(null);
  const solar = useRef({ actual: false, selected: 7 });
  const motion = useRef({
    log: null as number | null,
    step: null as { from: number; to: number; seconds: number } | null,
    playing: false,
    spinning: false,
    angle: 0,
    tilt: 0,
    time: 0,
    hold: 0,
    dirty: true,
  });
  const drag = useRef<{ x: number; y: number; travel: number } | null>(null);
  const wake = useRef<() => void>(() => {});

  function seek(value: number | null, play = false) {
    const state = motion.current;
    state.step = null;
    state.playing = play;
    state.log = value;
    state.hold = play && nanoStops.some(s => s.log === value) ? 2.9 : 0;
    state.dirty = true;
    setPlaying(play);
    setPosition(value);
    wake.current();
  }
  function moveTo(to: number) {
    const state = motion.current;
    if (
      state.log === null ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      seek(to);
      return;
    }
    state.playing = false;
    setPlaying(false);
    state.step = { from: state.log, to, seconds: 0 };
    wake.current();
  }
  function spin(value: boolean) {
    motion.current.spinning = value;
    setSpinning(value);
    wake.current();
  }

  useEffect(() => {
    const element = canvas.current!;
    const state = motion.current;
    let cancelled = false,
      started = false,
      visible = false,
      frame = 0,
      previous = 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    spin(!reduce.matches);
    function animate(now: number) {
      frame = 0;
      if (!visible || document.hidden || !scene.current) return;
      const dt = Math.max(0, (now - previous) / 1000);
      if (dt >= 1 / 35 || state.dirty) {
        previous = now;
        if (state.spinning) state.time += dt;
        if (state.step) {
          const step = state.step;
          step.seconds += dt;
          const t = Math.min(1, step.seconds / 0.95);
          state.log = t === 1 ? step.to : step.from + (step.to - step.from) * t;
          if (t === 1) state.step = null;
          state.dirty = true;
          setPosition(state.log);
        } else if (state.playing && state.log !== null) {
          const next = advanceTour(state.log, state.hold, dt);
          state.hold = next.hold;
          state.log = next.log;
          state.dirty = true;
          setPosition(next.log);
          if (next.log === last) {
            state.playing = false;
            setPlaying(false);
          }
        }
        if (state.dirty || state.spinning) {
          scene.current.draw(state.log, state.angle, state.tilt, state.time, {
            ...solar.current,
            pin: pin.current,
          });
          state.dirty = false;
        }
      }
      if (state.spinning || state.playing || state.step || state.dirty)
        frame = requestAnimationFrame(animate);
    }
    function start() {
      if (visible && !document.hidden && scene.current && !frame) {
        previous = performance.now();
        state.dirty = true;
        frame = requestAnimationFrame(animate);
      }
    }
    wake.current = start;
    function visibility() {
      cancelAnimationFrame(frame);
      frame = 0;
      start();
    }
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      if (started) {
        start();
        return;
      }
      started = true;
      import('./scaleScene')
        .then(m => m.createScaleScene(element))
        .then(model => {
          if (cancelled) {
            model.dispose();
            return;
          }
          scene.current = model;
          setStatus('ready');
          start();
        })
        .catch(() => {
          if (!cancelled) setStatus('fallback');
        });
    });
    observer.observe(element);
    const resize = new ResizeObserver(() => {
      state.dirty = true;
      start();
    });
    resize.observe(element);
    const lost = () => {
      seek(null);
      setStatus('fallback');
      visible = false;
    };
    element.addEventListener('webglcontextlost', lost);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', visibility);
      wake.current = () => {};
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      element.removeEventListener('webglcontextlost', lost);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener('keydown', close);
    };
  }, [expanded]);

  const overview = position === null;
  const log = position ?? first;
  const pair = comparisonAt(log);
  const sideBySide =
    !overview && log > nanoStops[1].log && log <= landmarks[2].log;
  const current = sideBySide
    ? pair.after
    : stops.reduce((a, b) =>
        Math.abs(a.log - log) < Math.abs(b.log - log) ? a : b
      );
  const previous =
    stops.filter(s => s.log < log - 0.00001).at(-1)?.log ?? first;
  const followPrevious = reference === null && !overview && !current.nano;
  const ref = followPrevious ? pair.before : landmarks[reference ?? 0];
  const subject = followPrevious ? pair.after : current;
  const [larger, smaller] =
    subject.m >= ref.m ? [subject, ref] : [ref, subject];
  const ready = status === 'ready';
  useEffect(() => {
    if (!ready) return;
    const openSolarSystem = () => {
      if (window.location.hash === '#solar-system') {
        seek(last);
        setReference(2);
      }
    };
    openSolarSystem();
    window.addEventListener('hashchange', openSolarSystem);
    return () => window.removeEventListener('hashchange', openSolarSystem);
  }, [ready]);
  const nano = !overview && current.nano;
  const space = !overview && log > landmarks[2].log;
  const orbits = space && log >= Math.log10(au);
  const outer = log === last;
  const focus = outer
    ? selected
    : log >= Math.log10(2 * au * planets[4].au)
      ? 4
      : 2;
  const planet = planets[focus];
  useEffect(() => {
    solar.current = { actual, selected: focus };
    motion.current.dirty = true;
    wake.current();
  }, [actual, focus, orbits]);
  const playLabel = playing
    ? '일시 정지'
    : overview || log === last
      ? '크기 여행 시작'
      : '이어서 재생';

  return (
    <figure
      id="solar-system"
      className={css.lab}
      data-expanded={expanded}
      data-unit-activity="2 nm에서 태양계까지"
      aria-label="반도체의 나노미터 단위부터 태양계 여덟 행성의 궤도까지 크기 비교"
    >
      <div className={css.header}>
        <strong>
          <Box size={19} /> 2 nm에서 태양계까지
        </strong>
        <div className={css.actions}>
          <button
            aria-label="자동 회전"
            aria-pressed={spinning}
            disabled={!ready}
            title="자동 회전"
            onClick={() => spin(!spinning)}
          >
            <Rotate3D size={20} />
          </button>
          <button
            aria-label="처음으로"
            title="처음으로"
            onClick={() => {
              motion.current.time = 0;
              motion.current.angle = motion.current.tilt = 0;
              seek(null);
              setReference(null);
              setActual(false);
              setSelected(7);
            }}
          >
            <RotateCcw size={17} />
          </button>
          <button
            aria-label={expanded ? '축소' : '크게 보기'}
            title={expanded ? '축소' : '크게 보기'}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
      </div>
      <div
        className={css.space}
        data-overview={overview}
        data-nano={!!nano}
        data-orbits={orbits}
        data-pair={sideBySide}
      >
        {overview ? (
          <div className={css.worlds}>
            {landmarks.map(s => (
              <span key={s.name}>{s.world}</span>
            ))}
          </div>
        ) : outer ? (
          <div className={css.focus}>
            <strong>태양계</strong>해왕성 궤도 지름 약 90억 km
          </div>
        ) : nano ? (
          <div className={css.focus}>
            <strong>반도체 {current.name}</strong> 나노시트 구조 모형
          </div>
        ) : (
          <div className={css.focus}>
            <strong>{current.name}</strong> {current.measure}{' '}
            {lengthLabel(current.m)}
          </div>
        )}
        <div className={css.viewport}>
          {overview && ready && (
            <div className={css.guides}>
              <i />
              <i />
              <i />
            </div>
          )}
          <canvas
            ref={canvas}
            className={css.canvas}
            role="img"
            aria-label={
              overview
                ? '동물 세포, 사람, 지구의 회전하는 입체 모형'
                : outer
                  ? '태양을 중심으로 공전하는 수성부터 해왕성까지 여덟 행성'
                  : sideBySide
                    ? `크기 비교 · ${pairName(pair.before)}에서 ${pairName(pair.after)}까지`
                    : current.name + ' 입체 모형'
            }
            onPointerDown={e => {
              if (!ready) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY, travel: 0 };
            }}
            onPointerUp={e => {
              if (!overview || !drag.current || drag.current.travel > 4) return;
              const bounds = e.currentTarget.getBoundingClientRect();
              const index = Math.floor(
                (3 * (e.clientX - bounds.left)) / bounds.width
              );
              if (landmarks[index]) seek(landmarks[index].log);
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
            onPointerMove={e => {
              const p = drag.current;
              if (!p || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const state = motion.current;
              p.travel += Math.hypot(e.clientX - p.x, e.clientY - p.y);
              if (p.travel < 4) return;
              if (state.spinning) spin(false);
              if (state.playing || state.step) seek(state.log);
              state.angle += (e.clientX - p.x) * 0.014;
              state.tilt = Math.max(
                -1.25,
                Math.min(1.25, state.tilt + (e.clientY - p.y) * 0.012)
              );
              p.x = e.clientX;
              p.y = e.clientY;
              state.dirty = true;
              wake.current();
            }}
          />
          {!ready && (
            <div
              className={css.poster}
              role="img"
              aria-label="동물 세포, 산길에 선 사람과 지구의 비교 그림"
            />
          )}
          {orbits && (
            <span className={css.pin} ref={pin}>
              {planet.name}
            </span>
          )}
          {sideBySide && <div className={css.baseline} aria-hidden="true" />}
          {space && (actual || log === Math.log10(sunDiameter)) && (
            <div className={css.ruler}>
              <span>{lengthLabel(10 ** log)}</span>
            </div>
          )}
        </div>
        {(sideBySide || space) && <LengthComparison log={log} />}
        {outer && (
          <div className={css.planets} aria-label="행성 선택">
            {planets.map((p, i) => (
              <button
                key={p.name}
                aria-label={p.name + ' 궤도 강조'}
                aria-pressed={i === selected}
                onClick={() => setSelected(i)}
              >
                <i
                  style={{
                    backgroundColor:
                      '#' + p.color.toString(16).padStart(6, '0'),
                  }}
                />
                {p.name}
              </button>
            ))}
          </div>
        )}
        {orbits && (
          <p className={css.orbitInfo}>
            {planet.name} · 태양에서 평균 {planet.au} AU · 공전 주기 약{' '}
            {planet.years}년
          </p>
        )}
        {nano && (
          <div
            className={css.nanoScale}
            aria-label="같은 축척에서 2 nm와 3 nm 비교"
          >
            {nanoStops.map(s => (
              <button
                key={s.name}
                aria-label={s.name + ' 길이 비교'}
                aria-pressed={s === current}
                onClick={() => seek(s.log)}
              >
                {lengthLabel(s.m)}
                <span>
                  <i style={{ width: (s.m / nanoStops[1].m) * 100 + '%' }} />
                </span>
              </button>
            ))}
          </div>
        )}
        {overview ? (
          <div className={css.objects}>
            {landmarks.map(s => (
              <button
                key={s.name}
                disabled={!ready}
                aria-label={s.name + ' 자세히 보기'}
                onClick={() => seek(s.log)}
              >
                <span>
                  {s.name} {s.measure}
                </span>
                <strong>{lengthLabel(s.m)}</strong>
                <span className={css.power}>
                  {s === landmarks[0]
                    ? ''
                    : s === landmarks[1]
                      ? '1.7 × '
                      : '1.2742 × '}
                  10<sup>{Math.floor(s.log)}</sup> m
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className={css.navigation}>
            <button
              aria-label="이전 대상"
              disabled={log === first}
              onClick={() => moveTo(previous)}
            >
              <ArrowLeft size={18} />
            </button>
            <button aria-label="세 대상 한눈에 보기" onClick={() => seek(null)}>
              <ScanLine size={17} /> 한눈에 보기
            </button>
            {space && (
              <button
                aria-label="실제 축척"
                aria-pressed={actual}
                onClick={() => setActual(!actual)}
              >
                {actual ? '실제 축척 ✓' : '실제 축척'}
              </button>
            )}
            <button
              aria-label="다음 대상"
              disabled={log === last}
              onClick={() => moveTo(nextStop(log))}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        )}
        <div className={css.hint}>
          {!ready
            ? status === 'loading'
              ? '3D 모형을 불러오는 중…'
              : '이 환경에서는 비교 그림으로 표시합니다.'
            : space
              ? actual
                ? '실제 축척 · 작아서 보이지 않는 천체는 궤도로 확인하세요.'
                : log > Math.log10(sunDiameter)
                  ? '천체 크기와 간격을 조정한 원 궤도 모형 · 행성 위치는 예시'
                  : pair.after.m === sunDiameter
                    ? '왼쪽은 달의 궤도, 오른쪽은 태양이에요. 지구와 달은 확대했어요.'
                    : '달의 공전 모형 · 지구와 달을 확대해 표시했어요.'
              : nano
                ? '2나노·3나노는 공정 세대 이름이에요. 트랜지스터의 실제 길이와는 달라요.'
                : overview
                  ? '각기 다른 배율 · 드래그로 회전 · 대상을 눌러 확대'
                  : pair.fraction < 1
                    ? '전환 중 · 민트색 한 칸이 이전 대상의 길이예요.'
                    : '같은 축척 · 민트색 한 칸이 이전 대상의 길이예요.'}
        </div>
      </div>
      {ready && overview && (
        <div className={css.nanoLinks}>
          반도체 공정
          {nanoStops.map(s => (
            <button
              key={s.name}
              aria-label={s.name + ' 보기'}
              onClick={() => seek(s.log)}
            >
              {lengthLabel(s.m)}
            </button>
          ))}
          <button aria-label="태양계 바로 보기" onClick={() => seek(last)}>
            <Orbit size={15} /> 태양계
          </button>
        </div>
      )}
      {ready && (
        <div className={css.controls}>
          <button
            className={css.play}
            aria-label={playLabel}
            onClick={() => {
              if (playing) {
                motion.current.playing = false;
                setPlaying(false);
              } else seek(overview || log === last ? first : log, true);
            }}
          >
            {playing ? (
              <Pause size={16} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
            {playing ? '일시 정지' : log === last ? '다시 보기' : '크기 여행'}
          </button>
          <div className={css.track}>
            <div
              className={css.line}
              style={{ '--decade': percent(first + 1) } as CSSProperties}
            >
              <div className={css.fill} style={{ width: percent(log) }} />
              {trackLabels.map(s => (
                <i
                  key={s.name}
                  data-major="true"
                  style={{ left: percent(s.log) }}
                />
              ))}
              <input
                type="range"
                aria-label="크기 눈금"
                aria-valuetext={lengthLabel(10 ** log)}
                min={0}
                max={1}
                step="any"
                value={(log - first) / (last - first)}
                onPointerUp={() => {
                  const value = motion.current.log;
                  if (value === null || value > landmarks[2].log) return;
                  const { before, after, fraction } = comparisonAt(value);
                  if (fraction > 0 && fraction < 1) {
                    moveTo(fraction < 0.5 ? before.log : after.log);
                  }
                }}
                onChange={e => {
                  const fraction = e.currentTarget.valueAsNumber;
                  seek(
                    fraction === 1 ? last : first + fraction * (last - first)
                  );
                }}
              />
            </div>
            {trackLabels.map(s => (
              <button
                key={s.name}
                style={{ left: percent(s.log) }}
                aria-label={
                  (s === solarEnd ? '태양계' : s.name) + ' 눈금으로 이동'
                }
                onClick={() => seek(s.log)}
              >
                {s === solarEnd
                  ? '태양계'
                  : s.nano
                    ? 'nm'
                    : s === landmarks[0]
                      ? '세포'
                      : s.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <figcaption className={css.compare}>
        <div className={css.bases}>
          비교 기준{' '}
          {!overview && !nano && (
            <button
              aria-label="이전 대상 기준"
              aria-pressed={followPrevious}
              onClick={() => setReference(null)}
            >
              이전
            </button>
          )}
          {landmarks.map((s, i) => (
            <button
              key={s.name}
              aria-label={s.name + ' 기준'}
              aria-pressed={!followPrevious && (reference ?? 0) === i}
              onClick={() => setReference(i)}
            >
              {s.name}
            </button>
          ))}
        </div>
        {overview ? (
          <div className={css.ratios}>
            {landmarks.map(s => (
              <div key={s.name}>
                <span>{s.name}</span>
                <b>{s === ref ? '기준' : ratioLabel(s.m / ref.m)}</b>
              </div>
            ))}
          </div>
        ) : (
          <p>
            {nano ? (
              <>
                길이로 비교하면 <b>3 nm는 2 nm의 1.5배</b>예요. <br />
                {ref.name} {ref.measure}
                {ref.measure === '키' ? '는' : '은'} {lengthLabel(current.m)}의{' '}
                <b>{ratioLabel(ref.m / current.m)}</b>입니다.
              </>
            ) : subject === ref ? (
              '비교 기준을 바꿔 크기 차이를 확인해 보세요.'
            ) : (
              <>
                {larger.name} {larger.measure}
                {['높이', '키'].includes(larger.measure) ? '는' : '은'}{' '}
                {smaller.nano
                  ? lengthLabel(smaller.m)
                  : smaller.name + ' ' + smaller.measure}
                의 <b>{ratioLabel(larger.m / smaller.m)}</b>입니다.
              </>
            )}
          </p>
        )}
        {space ? (
          <small>
            1 AU는 태양과 지구 사이의 평균 거리예요. 태양계는 해왕성 궤도
            너머까지 이어져요.{' '}
            <a
              href="https://science.nasa.gov/solar-system/solar-system-facts/"
              target="_blank"
              rel="noreferrer"
            >
              NASA ↗
            </a>
          </small>
        ) : (
          <small>
            예시 크기 · 슬라이더 한 칸은 10배 · 지구 표면 NASA Blue Marble
          </small>
        )}
      </figcaption>
    </figure>
  );
}
