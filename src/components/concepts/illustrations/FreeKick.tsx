'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { recordAction } from '@/lib/analytics/client-events';
import {
  ChartSpline,
  Goal,
  RotateCcw,
  Play,
  MoveLeft,
  MoveRight,
  MoveUp,
  Maximize,
  Minimize,
  RotateCw,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  simulate,
  initialShot,
  minSlope,
  maxSlope,
  wallX,
  wallTop,
  goalX,
  bar,
  radius,
  type Aim,
  type Shot,
  type Simulation,
} from './kickMath';
import type { createMatch } from './freeKickScene';
import css from './FreeKick.module.css';

type Match = Awaited<ReturnType<typeof createMatch>>;
const directions = ['왼쪽', '중앙', '오른쪽'];
const fmt = (n: number) => n.toFixed(2);
function Profile({ sim }: { sim: Simulation }) {
  const { shot, wall, goal, path } = sim;
  const x = (d: number) => 50 + 23 * d;
  const ceil = Math.max(4, Math.ceil(Math.max(...path.map(p => p.y))));
  const y = (h: number) => 244 - (182 * h) / ceil;
  const r = shot.classic ? 0 : radius;
  const ideal = goalX * (shot.slope / 100 - 0.4);
  const slope = shot.slope / 100;
  return (
    <svg
      className={css.graph}
      viewBox="0 0 580 310"
      role="img"
      aria-label={`수비벽에서 ${fmt(wall.y)} m, 골라인에서 ${fmt(goal.y)} m`}
    >
      {Array.from({ length: ceil + 1 }, (_, k) => (
        <g key={k}>
          <path
            d={`M50 ${y(k)}H548`}
            stroke="#3e596b"
            strokeDasharray={k ? '5 5' : ''}
          />
          <text x="12" y={y(k) + 6}>
            {k}m
          </text>
        </g>
      ))}
      <path
        d={`M50 ${y(wallTop)}H548`}
        stroke="#f3a276"
        strokeDasharray="5 3"
      />
      <path
        d={`M${x(wallX)} 244V${y(wallTop)}`}
        stroke="#ff846f"
        strokeWidth="11"
      />
      <path
        d={`M510 244V${y(bar)}h32`}
        fill="none"
        stroke="white"
        strokeWidth="5"
      />
      {!shot.classic && (
        <path
          d={`M50 244 Q280 ${y(slope * 10)} 510 ${y(ideal)}`}
          stroke="#87a9c3"
          strokeDasharray="6 5"
          strokeWidth="2"
          fill="none"
        />
      )}
      <polyline
        points={
          path
            .filter((p, i) => i % 3 === 0 && p.d <= goalX)
            .map(p => x(p.d) + ',' + y(p.y))
            .join(' ') + ` 510,${y(goal.y)}`
        }
        fill="none"
        stroke="#d1ff45"
        strokeWidth="4"
      />
      {[wall, goal].map((p, i) => (
        <g key={i}>
          <circle
            cx={x(p.d)}
            cy={y(p.y)}
            r={Math.max(6, (182 * r) / ceil)}
            stroke="white"
            strokeWidth="2"
            fill={(i ? sim.inside : sim.cleared) ? '#00b287' : '#ff6150'}
          />
          <text
            textAnchor="middle"
            x={x(p.d)}
            y={y(Math.max(p.y, i ? bar : wallTop)) - 16}
          >
            {fmt(p.y)} m
          </text>
        </g>
      ))}
      <text x="50" y="269">
        0
      </text>
      <text x={x(wallX)} y="269" textAnchor="middle">
        수비벽 9.15 m
      </text>
      <text x="448" y="269">
        골문 20 m
      </text>
      <text x="44" y="37" fontSize="19">
        {shot.classic
          ? 'h(x) = −0.02x² + ' + fmt(slope) + 'x'
          : '실전 궤적  /  ' + shot.speed + ' km/h'}
      </text>
      <text x="290" y="299" textAnchor="middle" fill="#a4dfda">
        {shot.classic
          ? '높이 조건을 만족하는 b의 범위는 약 0.4234 < b < 0.522'
          : '연두색은 실전 예측 · 점선은 교과서 포물선'}
      </text>
    </svg>
  );
}

const advice = {
  wall: '공이 낮아요. 발사각을 조금 높여 보세요.',
  high: '크로스바보다 높아요. 발사각이나 속도를 낮춰 보세요.',
  wide: '옆으로 휘었어요. 회전을 줄이거나 조준을 바꿔 보세요.',
  post: '골포스트에 닿았어요. 조금만 더 안쪽을 노려 보세요.',
  bar: '공이 크로스바에 닿았어요. 발사각을 조금 낮춰 보세요.',
  save: '골키퍼의 손이 닿지 않도록 구석을 노려 보세요.',
  goal: '수비벽을 피하고 골문 안으로 들어갔어요!',
};
export function FreeKick() {
  const [shot, change] = useState(initialShot);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>(
    'loading'
  );
  const [phase, setPhase] = useState<'aim' | 'play' | 'replay' | 'done'>('aim');
  const [chart, setChart] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sound, setSound] = useState(true);
  const [fps, setFps] = useState(0);
  const [score, setScore] = useState({ goals: 0, kicks: 0 });
  const root = useRef<HTMLElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const game = useRef<Match | null>(null);
  const started = useRef(false);
  const sim = useMemo(() => simulate(shot), [shot]);
  const { wall, goal, cleared, inside, result, scored } = sim;
  const { aim, slope, classic } = shot;
  const active = phase === 'play' || phase === 'replay',
    done = phase === 'done';
  const profile = chart || status === 'fallback';
  useEffect(() => {
    const canvas = ref.current!;
    let disposed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import('./freeKickScene')
          .then(({ createMatch }) => (disposed ? null : createMatch(canvas)))
          .then(match => {
            if (!match) return;
            if (disposed) {
              match.dispose();
              return;
            }
            game.current = match;
            setStatus('ready');
          })
          .catch(() => {
            if (!disposed) setStatus('fallback');
          });
      },
      { rootMargin: '500px' }
    );
    observer.observe(canvas);
    return () => {
      disposed = true;
      observer.disconnect();
      game.current?.dispose();
      game.current = null;
    };
  }, []);
  useEffect(() => {
    if (phase === 'aim') game.current?.preview(sim);
  }, [sim, phase, status]);
  useEffect(() => {
    const sync = () => setExpanded(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const saved = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) setExpanded(false);
    };
    window.addEventListener('keydown', key);
    return () => {
      document.documentElement.style.overflow = saved;
      window.removeEventListener('keydown', key);
    };
  }, [expanded]);
  function expand() {
    if (expanded) {
      if (document.fullscreenElement) void document.exitFullscreen();
      setExpanded(false);
      return;
    }
    setExpanded(true);
    // A fixed overlay also works in browsers without native element fullscreen.
    void root.current?.requestFullscreen?.().catch(() => {});
  }
  function adjust(next: Partial<Shot>) {
    if (active) return;
    change({ ...shot, ...next });
    setPhase('aim');
  }
  function aimAt(x: number, y: number) {
    if (active || profile) return;
    if (done) {
      adjust({});
      return;
    }
    const target = game.current?.target(x, y);
    if (target) adjust(target);
  }
  function kick(replay = false) {
    if (active || status === 'loading') return;
    if (!started.current) {
      started.current = true;
      recordAction('free_kick_start');
    }
    function finish(rate: number) {
      if (!replay)
        setScore(old => ({
          goals: old.goals + Number(scored),
          kicks: old.kicks + 1,
        }));
      setFps(rate);
      setPhase('done');
    }
    if (
      !game.current ||
      (!replay && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      finish(0);
      return;
    }
    setChart(false);
    setPhase(replay ? 'replay' : 'play');
    game.current.shoot(sim, finish, replay);
  }
  function direction(i: Aim) {
    adjust({
      aim: i,
      ...(!classic && i && i !== aim ? { spin: i * Math.abs(shot.spin) } : {}),
    });
  }
  return (
    <figure
      ref={root}
      className={css.match}
      id="free-kick"
      data-unit-activity="프리킥 도전"
      data-experiment="freekick"
      data-full={expanded}
      data-active={active}
      data-phase={phase}
      aria-label="프리킥 도전"
    >
      <div className={css.top}>
        <strong>
          <Target size={18} />
          프리킥 챌린지 <small>20 m</small>
        </strong>
        <span>
          {score.kicks}회 시도 <b>{score.goals}골</b>
        </span>
        {status === 'ready' && (
          <button
            type="button"
            aria-label="슛 효과음"
            aria-pressed={sound}
            onClick={() => {
              game.current?.setSound(!sound);
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        )}
        <button
          type="button"
          aria-label="기록 초기화"
          disabled={active}
          onClick={() => {
            setScore({ goals: 0, kicks: 0 });
            setFps(0);
            setChart(false);
            adjust(initialShot);
          }}
        >
          <RotateCcw size={16} />
        </button>
        <button
          type="button"
          className={css.full}
          onClick={expand}
          aria-label={expanded ? '전체 화면 종료' : '전체 화면'}
          title={expanded ? '전체 화면 종료' : '전체 화면'}
        >
          {expanded ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>
      <div className={css.screen}>
        <canvas
          ref={ref}
          onClick={e => aimAt(e.clientX, e.clientY)}
          onPointerMove={e => {
            if (e.buttons === 1 && e.pointerType === 'mouse' && !done)
              aimAt(e.clientX, e.clientY);
          }}
          role="img"
          aria-label={
            '키커 뒤에서 바라본 수비벽과 골키퍼 · ' +
            directions[aim + 1] +
            ' 조준'
          }
        />
        {status === 'loading' && <b className={css.wait}>경기장 준비 중…</b>}
        {profile ? (
          <Profile sim={sim} />
        ) : (
          <>
            <div className={css.telemetry}>
              <i />
              {phase === 'replay'
                ? '슬로 리플레이'
                : classic
                  ? '교과서'
                  : Math.round(sim.speed) + ' km/h'}
              <span>
                {((Math.atan(slope / 100) * 180) / Math.PI).toFixed(1)}°
              </span>
            </div>
            {done && (
              <div className={css.result} data-goal={scored}>
                <strong>{result}</strong>
                {status === 'ready' && (
                  <button type="button" onClick={() => kick(true)}>
                    <RotateCw size={15} />
                    슬로 리플레이
                  </button>
                )}
              </div>
            )}
          </>
        )}
        {status === 'ready' && !active && (
          <button
            type="button"
            className={css.view}
            aria-pressed={chart}
            onClick={() => setChart(!chart)}
          >
            {chart ? <Goal size={16} /> : <ChartSpline size={16} />}
            {chart ? '경기장' : '궤적 분석'}
          </button>
        )}
      </div>
      <div className={css.desk}>
        <div className={css.aim} role="group" aria-label="골문 조준">
          {[MoveLeft, MoveUp, MoveRight].map((Icon, i) => (
            <button
              type="button"
              disabled={active}
              key={i}
              aria-pressed={aim === i - 1}
              onClick={() => direction((i - 1) as Aim)}
            >
              <Icon size={17} />
              {directions[i]}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={active || status === 'loading'}
          className={css.shoot}
          onClick={() => kick()}
        >
          <Play size={16} fill="currentColor" />
          {active
            ? phase === 'replay'
              ? '재생 중'
              : '슈팅 중'
            : status === 'fallback'
              ? '결과 확인'
              : done
                ? '다시 슛'
                : '슛!'}
        </button>
        <div className={css.tuning}>
          <label className={css.level}>
            슛 높이 <b>b = {fmt(slope / 100)}</b>
            <input
              aria-label="슛 높이 b"
              type="range"
              min={classic ? 40 : 20}
              max={classic ? 58 : 60}
              disabled={active}
              value={slope}
              onChange={e => adjust({ slope: e.target.valueAsNumber })}
              style={
                classic
                  ? {
                      background: `linear-gradient(to right,#465d72 ${((minSlope - 40) / 18) * 100}%,#91cf63 0%,#91cf63 ${((maxSlope - 40) / 18) * 100}%,#465d72 0%)`,
                    }
                  : undefined
              }
            />
          </label>
          {!classic && (
            <>
              <label className={css.level}>
                초속도 <b>{shot.speed} km/h</b>
                <input
                  aria-label="초속도"
                  type="range"
                  min={58}
                  max={94}
                  disabled={active}
                  value={shot.speed}
                  onChange={e => adjust({ speed: e.target.valueAsNumber })}
                />
              </label>
              <label className={css.level}>
                옆회전{' '}
                <b>
                  {shot.spin === 0
                    ? '없음'
                    : (shot.spin > 0 ? '우 ' : '좌 ') +
                      Math.abs(shot.spin) +
                      ' 회/초'}
                </b>
                <input
                  aria-label="옆회전"
                  type="range"
                  min={-7}
                  max={7}
                  step={0.5}
                  disabled={active}
                  value={shot.spin}
                  onChange={e => adjust({ spin: e.target.valueAsNumber })}
                />
              </label>
            </>
          )}
        </div>
        <div className={css.modes} role="group" aria-label="궤적 모형">
          <button
            type="button"
            disabled={active}
            aria-pressed={!classic}
            onClick={() => adjust({ classic: false })}
          >
            실전 물리
          </button>
          <button
            type="button"
            disabled={active}
            aria-pressed={classic}
            onClick={() =>
              adjust({
                classic: true,
                slope: Math.min(58, Math.max(40, slope)),
              })
            }
          >
            교과서
          </button>
          {fps > 0 && <small>{fps} FPS</small>}
        </div>
      </div>
      <figcaption aria-live="polite">
        <div className={css.measure}>
          <span data-pass={cleared}>
            수비벽 <b>{fmt(wall.y)} m</b>
            <small>{classic ? '2.2 m 초과' : '반지름 포함'}</small>
          </span>
          <span data-pass={inside}>
            골라인 <b>{fmt(goal.y)} m</b>
            <small>바 높이 2.44 m</small>
          </span>
          <span>
            도달 예측 <b>{fmt(goal.t)}초</b>
          </span>
        </div>
        <p>
          {done
            ? result + ' · ' + advice[scored ? 'goal' : sim.outcome]
            : classic
              ? '연두색 구간에서 두 높이 조건을 만족해요. 골키퍼를 피해 구석을 노려 보세요.'
              : '골문을 눌러 조준하고 높이와 속도, 회전을 바꿔 보세요. 수치는 충돌 전 예상값이에요.'}
        </p>
        <details>
          <summary>실전 궤적과 이차부등식은 어떻게 다를까?</summary>
          <p>
            교과서에서는 공을 점으로 보고 h(x) = −0.02x² + bx로 계산해요.
            h(9.15) &gt; 2.2와 0 &lt; h(20) &lt; 2.44를 모두 만족하는 슬라이더
            값은 <b>0.43부터 0.52까지</b>예요. 이 모형에서 골키퍼는 중앙 슛을
            막아요.
          </p>
          <p>
            실전에서는 중력과 공기 저항, 옆회전에 따른 휘어짐을 계산해요. b는
            처음 진행 방향의 기울기예요. 공의 중심은 수비벽 위를 지날 때{' '}
            {fmt(wallTop + radius)} m보다 높고, 골문에서는 {fmt(bar - radius)}{' '}
            m보다 낮아야 해요. 공의 반지름 11 cm를 고려한 값이에요.
          </p>
          <p>
            수비벽은 조준한 쪽에 서고 골키퍼의 도달 범위는 비행시간에 따라
            달라져요. 공기력과 충돌, 선수 반응은 학습용 근사예요. FPS는 마지막
            재생 중 측정한 평균이에요.
          </p>
        </details>
      </figcaption>
    </figure>
  );
}
