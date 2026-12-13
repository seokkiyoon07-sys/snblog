'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';

// Trajectory model: y(x) = -A * x^2 + m * x
// Kicker at x = 0, Wall at x = 9.5m (jump height 2.3m), Goal at x = 20m (crossbar 2.44m)
const A = 0.02;
const WALL_X = 9.5;
const WALL_H = 2.3;
const GOAL_X = 20;
const GOAL_H = 2.44;
const KEEPER_REACH = 1.55;

const M_MIN_WALL = (WALL_H + A * WALL_X * WALL_X) / WALL_X; // ~0.432
const M_MAX_BAR = (GOAL_H + A * GOAL_X * GOAL_X) / GOAL_X; // 0.522
const M_KEEPER_TOP = (KEEPER_REACH + A * GOAL_X * GOAL_X) / GOAL_X; // ~0.4775

function evalY(x: number, m: number): number {
  return -A * x * x + m * x;
}

type ShotOutcome = 'wall' | 'over' | 'saved' | 'goal';

function judgeShot(m: number): {
  outcome: ShotOutcome;
  stopX: number;
  label: string;
  detail: string;
} {
  const yWall = evalY(WALL_X, m);
  const yGoal = evalY(GOAL_X, m);

  if (yWall <= WALL_H) {
    return {
      outcome: 'wall',
      stopX: WALL_X,
      label: '수비벽에 막힘!',
      detail: `x = 9.5m에서 공 높이 ${yWall.toFixed(2)}m ≤ 수비벽 ${WALL_H}m (m > ${M_MIN_WALL.toFixed(3)} 필요)`,
    };
  }
  if (yGoal >= GOAL_H) {
    return {
      outcome: 'over',
      stopX: 22.5,
      label: '크로스바 위로 아웃!',
      detail: `x = 20m에서 공 높이 ${yGoal.toFixed(2)}m ≥ 크로스바 ${GOAL_H}m (m < ${M_MAX_BAR.toFixed(3)} 필요)`,
    };
  }
  if (yGoal <= KEEPER_REACH) {
    return {
      outcome: 'saved',
      stopX: GOAL_X - 0.4,
      label: '골키퍼 선방!',
      detail: `벽은 넘겼지만 골대 앞 높이 ${yGoal.toFixed(2)}m가 낮아 골키퍼 손에 걸렸습니다. 조금 더 높여 보세요!`,
    };
  }
  return {
    outcome: 'goal',
    stopX: GOAL_X + 0.9,
    label: 'TOP CORNER GOAL!',
    detail: `수비벽(${yWall.toFixed(2)}m > 2.3m)을 넘고 크로스바 아래(${yGoal.toFixed(2)}m < 2.44m) 상단 구석에 꽂혔습니다!`,
  };
}

export function FreeKickInequalityLab() {
  const [m, setM] = useState(0.495);
  const [animProgress, setAnimProgress] = useState<number | null>(null);
  const [kicked, setKicked] = useState(false);
  const rafRef = useRef<number>(0);

  const result = judgeShot(m);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const triggerKick = () => {
    cancelAnimationFrame(rafRef.current);
    setKicked(true);
    const start = performance.now();
    const duration = 780;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimProgress(eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const resetKick = () => {
    cancelAnimationFrame(rafRef.current);
    setAnimProgress(null);
    setKicked(false);
  };

  // World to SVG coordinates (x: -2..24m -> 30..610, y: 0..4.8m -> 212..24)
  const toX = (wx: number) => 46 + (wx / 23) * 548;
  const toY = (wy: number) => 210 - (wy / 4.6) * 180;

  // Full preview path
  const previewPts: string[] = [];
  for (let wx = 0; wx <= 22.5; wx += 0.4) {
    const wy = evalY(wx, m);
    if (wy < -0.1) break;
    previewPts.push(`${toX(wx).toFixed(1)},${toY(wy).toFixed(1)}`);
  }

  // Ball position during/after kick
  const curBallX = animProgress !== null ? result.stopX * animProgress : 0;
  const curBallY = Math.max(0.11, evalY(curBallX, m));

  // Keeper dive offset when ball nears goal
  const keeperDive =
    animProgress !== null && animProgress > 0.45 && result.outcome !== 'wall'
      ? Math.min(1, (animProgress - 0.45) / 0.45)
      : 0;

  // Survival interval visual bar mapping (m in 0.34 .. 0.60)
  const barPct = (val: number) =>
    Math.max(0, Math.min(100, ((val - 0.34) / (0.6 - 0.34)) * 100));

  return (
    <div className="my-6 overflow-hidden border border-stone-200 bg-white text-stone-900 dark:border-stone-700 dark:bg-stone-50">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-[#faf9f5] px-4 py-2.5">
        <span className="text-xs font-bold text-stone-900">
          프리킥 이차부등식 시뮬레이터 — 수비벽을 넘겨 골대 구석에 꽂아라
        </span>
        <div className="flex items-center gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => {
              setM(0.39);
              resetKick();
            }}
            className="border border-stone-300 bg-white px-2 py-0.5 text-stone-600 hover:border-stone-900"
          >
            벽 충돌 예
          </button>
          <button
            type="button"
            onClick={() => {
              setM(0.5);
              resetKick();
            }}
            className="border border-stone-300 bg-white px-2 py-0.5 text-stone-600 hover:border-stone-900"
          >
            원더골 예
          </button>
          <button
            type="button"
            onClick={() => {
              setM(0.56);
              resetKick();
            }}
            className="border border-stone-300 bg-white px-2 py-0.5 text-stone-600 hover:border-stone-900"
          >
            크로스바 위 예
          </button>
        </div>
      </div>

      {/* Pitch SVG */}
      <div className="bg-[#f4f7f2] p-3 sm:p-4">
        <svg
          viewBox="0 0 640 242"
          className="h-auto w-full select-none"
          role="img"
          aria-label="프리킥 키커, 점프하는 수비벽, 골키퍼, 골대 및 포물선 궤적 시뮬레이터"
        >
          {/* Sky & Pitch turf stripes */}
          <rect x="0" y="0" width="640" height="210" fill="#f7f9f5" />
          <rect x="0" y="210" width="640" height="32" fill="#dce8d5" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
            <rect
              key={i}
              x={i * 80}
              y="210"
              width="40"
              height="32"
              fill="#d0e0c7"
            />
          ))}
          <line
            x1="0"
            y1="210"
            x2="640"
            y2="210"
            stroke="#2f5241"
            strokeWidth="1.8"
          />

          {/* Distance markers */}
          <g
            fontFamily="'Geist Mono','Consolas',monospace"
            fontSize="10"
            fill="#4f5d4e"
            textAnchor="middle"
          >
            <text x={toX(0)} y="228">
              0m (키커)
            </text>
            <text x={toX(WALL_X)} y="228">
              9.5m (수비벽)
            </text>
            <text x={toX(GOAL_X)} y="228">
              20m (골대)
            </text>
          </g>

          {/* Survival zone highlight window at wall & goal */}
          <line
            x1={toX(WALL_X)}
            y1="26"
            x2={toX(WALL_X)}
            y2={toY(WALL_H)}
            stroke="#2f5241"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            strokeOpacity="0.6"
          />
          <rect
            x={toX(GOAL_X) - 4}
            y={toY(GOAL_H)}
            width="8"
            height={toY(KEEPER_REACH) - toY(GOAL_H)}
            fill="#2f5241"
            fillOpacity="0.22"
          />

          {/* Kicker silhouette (x = -0.8m) */}
          <g transform={`translate(${toX(-0.9)}, 210)`} fill="#1c1b18">
            <circle cx="0" cy="-56" r="6" />
            <path
              d="M-2 -48 L4 -26 L-8 -4 M4 -26 L12 -8 M-2 -44 L-12 -32 M2 -44 L14 -34"
              stroke="#1c1b18"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Jumping Defender Wall at x = 9.5m (height 2.3m) */}
          <g>
            {[-7, 0, 7].map((dx, idx) => (
              <g
                key={idx}
                transform={`translate(${toX(WALL_X) + dx}, ${toY(0.28)})`}
                opacity={idx === 1 ? 1 : 0.65}
              >
                {/* Head at y = 2.3m */}
                <circle
                  cx="0"
                  cy={toY(WALL_H) - toY(0.28) + 6}
                  r="5.5"
                  fill="#8c3b32"
                />
                <rect
                  x="-5"
                  y={toY(WALL_H) - toY(0.28) + 12}
                  width="10"
                  height="34"
                  rx="2"
                  fill="#8c3b32"
                />
                <line
                  x1="-2"
                  y1={toY(WALL_H) - toY(0.28) + 46}
                  x2="-4"
                  y2="-4"
                  stroke="#8c3b32"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <line
                  x1="2"
                  y1={toY(WALL_H) - toY(0.28) + 46}
                  x2="4"
                  y2="-4"
                  stroke="#8c3b32"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </g>
            ))}
            <line
              x1={toX(WALL_X) - 18}
              y1={toY(WALL_H)}
              x2={toX(WALL_X) + 18}
              y2={toY(WALL_H)}
              stroke="#8c3b32"
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
            <text
              x={toX(WALL_X)}
              y={toY(WALL_H) - 7}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#8c3b32"
            >
              벽 2.3m
            </text>
          </g>

          {/* Goalpost & Net at x = 20m */}
          <g>
            {/* Net mesh */}
            <polygon
              points={`${toX(GOAL_X)},${toY(GOAL_H)} ${toX(GOAL_X + 1.8)},${toY(GOAL_H - 0.12)} ${toX(GOAL_X + 2.1)},210 ${toX(GOAL_X)},210`}
              fill="#ffffff"
              fillOpacity="0.6"
              stroke="#9a968e"
              strokeWidth="1"
            />
            {[0.4, 0.8, 1.2, 1.6, 2.0].map(hy => (
              <line
                key={`nh-${hy}`}
                x1={toX(GOAL_X)}
                y1={toY(hy)}
                x2={toX(GOAL_X + 1.9)}
                y2={toY(hy)}
                stroke="#cbd5e1"
                strokeWidth="0.7"
              />
            ))}
            {/* Crossbar & Post */}
            <line
              x1={toX(GOAL_X)}
              y1={toY(GOAL_H)}
              x2={toX(GOAL_X)}
              y2="210"
              stroke="#1c1b18"
              strokeWidth="3.2"
            />
            <line
              x1={toX(GOAL_X) - 2}
              y1={toY(GOAL_H)}
              x2={toX(GOAL_X) + 10}
              y2={toY(GOAL_H)}
              stroke="#1c1b18"
              strokeWidth="4"
            />
            <text
              x={toX(GOAL_X) + 22}
              y={toY(GOAL_H) - 6}
              fontSize="10.5"
              fontWeight="700"
              fill="#1c1b18"
            >
              크로스바 2.44m
            </text>
          </g>

          {/* Goalkeeper (dives upward slightly) */}
          <g
            transform={`translate(${toX(GOAL_X - 0.65)}, ${210 - keeperDive * 18}) rotate(${-keeperDive * 16})`}
          >
            <circle cx="0" cy="-46" r="5" fill="#2b4560" />
            <rect
              x="-4.5"
              y="-40"
              width="9"
              height="24"
              rx="2"
              fill="#2b4560"
            />
            {/* Outstretched keeper arms */}
            <line
              x1="-4"
              y1="-36"
              x2="-12"
              y2="-56"
              stroke="#2b4560"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <line
              x1="4"
              y1="-36"
              x2="10"
              y2="-56"
              stroke="#2b4560"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <line
              x1="-2"
              y1="-16"
              x2="-4"
              y2="0"
              stroke="#2b4560"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <line
              x1="2"
              y1="-16"
              x2="4"
              y2="0"
              stroke="#2b4560"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>

          {/* Preview dashed trajectory */}
          <polyline
            points={previewPts.join(' ')}
            fill="none"
            stroke={
              result.outcome === 'goal'
                ? '#2f5241'
                : result.outcome === 'saved'
                  ? '#2b4560'
                  : '#8c3b32'
            }
            strokeWidth="2"
            strokeDasharray="5 4"
            strokeOpacity="0.8"
          />

          {/* Soccer Ball */}
          <circle
            cx={toX(curBallX)}
            cy={toY(curBallY)}
            r="6.2"
            fill="#ffffff"
            stroke="#1c1b18"
            strokeWidth="1.8"
          />
          <circle
            cx={toX(curBallX)}
            cy={toY(curBallY)}
            r="2.1"
            fill="#1c1b18"
          />

          {/* Result Stamp on pitch after kick finishes */}
          {kicked && animProgress === 1 && (
            <g transform="translate(320, 44)">
              <rect
                x="-96"
                y="-17"
                width="192"
                height="32"
                rx="2"
                fill={
                  result.outcome === 'goal'
                    ? '#122918'
                    : result.outcome === 'saved'
                      ? '#2b4560'
                      : '#8c3b32'
                }
              />
              <text
                y="4"
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#ffffff"
              >
                {result.label}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Controls + Live Inequality Survival Range */}
      <div className="space-y-4 border-t border-stone-200 bg-white px-4 py-4 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex flex-1 items-center gap-3 font-semibold text-stone-800">
            <span className="shrink-0 font-mono">
              발사 기울기 m = {m.toFixed(3)}
            </span>
            <input
              type="range"
              min={0.34}
              max={0.6}
              step={0.005}
              value={m}
              onChange={e => {
                setM(Number(e.target.value));
                resetKick();
              }}
              className="w-full max-w-[260px] accent-stone-900"
            />
          </label>

          <button
            type="button"
            onClick={triggerKick}
            className="inline-flex items-center gap-1.5 border border-stone-900 bg-stone-900 px-4 py-1.5 font-semibold text-white transition hover:bg-stone-700"
          >
            <Play className="h-3.5 w-3.5" />
            프리킥 차기
          </button>

          <button
            type="button"
            onClick={resetKick}
            aria-label="초기화"
            className="border border-stone-300 bg-white p-1.5 text-stone-600 hover:border-stone-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Visual Survival Interval Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-stone-500">
            <span>y(x) = −0.02x² + mx</span>
            <span>
              생존 구간: {M_MIN_WALL.toFixed(3)} &lt; m &lt;{' '}
              {M_MAX_BAR.toFixed(3)} (상단 원더골: {M_KEEPER_TOP.toFixed(3)}{' '}
              &lt; m &lt; {M_MAX_BAR.toFixed(3)})
            </span>
          </div>
          <div className="relative h-5 w-full border border-stone-200 bg-[#faf9f5]">
            {/* Wall pass zone */}
            <div
              className="absolute inset-y-0 bg-[#2b4560]/15"
              style={{
                left: `${barPct(M_MIN_WALL)}%`,
                width: `${barPct(M_MAX_BAR) - barPct(M_MIN_WALL)}%`,
              }}
            />
            {/* Top corner goal zone */}
            <div
              className="absolute inset-y-0 bg-[#2f5241]/35"
              style={{
                left: `${barPct(M_KEEPER_TOP)}%`,
                width: `${barPct(M_MAX_BAR) - barPct(M_KEEPER_TOP)}%`,
              }}
            />
            {/* Current m indicator */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-stone-950"
              style={{ left: `${barPct(m)}%` }}
            />
          </div>
          <p className="text-[11.5px] text-stone-600">
            <strong className="text-stone-900">현재 판정:</strong>{' '}
            {result.detail}
          </p>
        </div>
      </div>
    </div>
  );
}
