'use client';

import { useState } from 'react';

type LabTab = 'scale' | 'graph' | 'methods';
type MethodMode = 'substitution' | 'comparison';
type SubStep = 'init' | 'x1' | 'x2' | 'final';

function BalanceScaleSvg({
  title,
  equation,
  lhsLabel,
  rhsLabel,
  lhsVal,
  rhsVal,
  isAlwaysTrue,
}: {
  title: string;
  equation: string;
  lhsLabel: string;
  rhsLabel: string;
  lhsVal: number;
  rhsVal: number;
  isAlwaysTrue?: boolean;
}) {
  const diff = lhsVal - rhsVal;
  const isEqual = Math.abs(diff) < 1e-6;
  // Clamp tilt angle between -16deg and +16deg (heavier side goes down)
  const angle = Math.max(-16, Math.min(16, -diff * 2.2));
  const rad = (angle * Math.PI) / 180;

  const pivotX = 140;
  const pivotY = 82;
  const armHalf = 82;

  const leftX = pivotX - armHalf * Math.cos(rad);
  const leftY = pivotY - armHalf * Math.sin(rad);
  const rightX = pivotX + armHalf * Math.cos(rad);
  const rightY = pivotY + armHalf * Math.sin(rad);

  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

  return (
    <div className="border border-stone-200 bg-[#faf9f5] p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-bold text-stone-900">{title}</span>
        <span
          className={`font-mono text-[11px] font-semibold ${
            isEqual ? 'text-[#2f5241]' : 'text-[#8c3b32]'
          }`}
        >
          {isEqual
            ? isAlwaysTrue
              ? '항상 수평 (참)'
              : '수평 (참 · 해!)'
            : '기울어짐 (거짓)'}
        </span>
      </div>
      <div className="mt-0.5 font-mono text-xs text-stone-500">{equation}</div>

      <svg
        viewBox="0 0 280 176"
        className="mt-2 h-auto w-full select-none"
        role="img"
        aria-label={`${title} 양팔저울`}
      >
        {/* Base & Stand */}
        <line
          x1="90"
          y1="158"
          x2="190"
          y2="158"
          stroke="#1c1b18"
          strokeWidth="2.2"
        />
        <line
          x1={pivotX}
          y1="158"
          x2={pivotX}
          y2={pivotY}
          stroke="#1c1b18"
          strokeWidth="2"
        />
        <polygon
          points={`${pivotX - 10},158 ${pivotX + 10},158 ${pivotX},144`}
          fill="#1c1b18"
        />

        {/* Reference horizontal guide */}
        <line
          x1="44"
          y1={pivotY}
          x2="236"
          y2={pivotY}
          stroke="#d6d3cb"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Balance Beam */}
        <line
          x1={leftX}
          y1={leftY}
          x2={rightX}
          y2={rightY}
          stroke={isEqual ? '#2f5241' : '#1c1b18'}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle
          cx={pivotX}
          cy={pivotY}
          r="4.5"
          fill="#faf9f5"
          stroke="#1c1b18"
          strokeWidth="2"
        />

        {/* Left Pan */}
        <line
          x1={leftX}
          y1={leftY}
          x2={leftX - 16}
          y2={leftY + 34}
          stroke="#78716c"
          strokeWidth="1"
        />
        <line
          x1={leftX}
          y1={leftY}
          x2={leftX + 16}
          y2={leftY + 34}
          stroke="#78716c"
          strokeWidth="1"
        />
        <line
          x1={leftX - 24}
          y1={leftY + 34}
          x2={leftX + 24}
          y2={leftY + 34}
          stroke="#1c1b18"
          strokeWidth="2"
        />
        <rect
          x={leftX - 26}
          y={leftY + 12}
          width="52"
          height="20"
          rx="2"
          fill="#ffffff"
          stroke={isEqual ? '#2f5241' : '#2b4560'}
          strokeWidth="1.2"
        />
        <text
          x={leftX}
          y={leftY + 26}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill="#1c1b18"
          fontFamily="'Geist Mono','Consolas',monospace"
        >
          {fmt(lhsVal)}
        </text>
        <text
          x={leftX}
          y={leftY + 49}
          textAnchor="middle"
          fontSize="10.5"
          fill="#57534e"
        >
          {lhsLabel}
        </text>

        {/* Right Pan */}
        <line
          x1={rightX}
          y1={rightY}
          x2={rightX - 16}
          y2={rightY + 34}
          stroke="#78716c"
          strokeWidth="1"
        />
        <line
          x1={rightX}
          y1={rightY}
          x2={rightX + 16}
          y2={rightY + 34}
          stroke="#78716c"
          strokeWidth="1"
        />
        <line
          x1={rightX - 24}
          y1={rightY + 34}
          x2={rightX + 24}
          y2={rightY + 34}
          stroke="#1c1b18"
          strokeWidth="2"
        />
        <rect
          x={rightX - 26}
          y={rightY + 12}
          width="52"
          height="20"
          rx="2"
          fill="#ffffff"
          stroke={isEqual ? '#2f5241' : '#8c3b32'}
          strokeWidth="1.2"
        />
        <text
          x={rightX}
          y={rightY + 26}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill="#1c1b18"
          fontFamily="'Geist Mono','Consolas',monospace"
        >
          {fmt(rhsVal)}
        </text>
        <text
          x={rightX}
          y={rightY + 49}
          textAnchor="middle"
          fontSize="10.5"
          fill="#57534e"
        >
          {rhsLabel}
        </text>
      </svg>
    </div>
  );
}

function GraphCompareSvg({
  title,
  subtitle,
  xVal,
  lhsFn,
  rhsFn,
  lhsLegend,
  rhsLegend,
  isIdentity,
}: {
  title: string;
  subtitle: string;
  xVal: number;
  lhsFn: (x: number) => number;
  rhsFn: (x: number) => number;
  lhsLegend: string;
  rhsLegend: string;
  isIdentity?: boolean;
}) {
  // Coordinate system: x in [-1, 6], y in [-8, 8]
  const w = 280;
  const h = 196;
  const padL = 30;
  const padR = 16;
  const padT = 18;
  const padB = 26;

  const toSvgX = (x: number) => padL + ((x - -1) / 7) * (w - padL - padR);
  const toSvgY = (y: number) => padT + ((8 - y) / 16) * (h - padT - padB);

  const axisX = toSvgY(0);
  const axisY = toSvgX(0);

  const x1 = -1;
  const x2 = 6;

  const curX = toSvgX(xVal);
  const curLhsY = toSvgY(lhsFn(xVal));
  const curRhsY = toSvgY(rhsFn(xVal));
  const isMeet = Math.abs(lhsFn(xVal) - rhsFn(xVal)) < 1e-6;

  return (
    <div className="border border-stone-200 bg-[#faf9f5] p-4">
      <div className="text-xs font-bold text-stone-900">{title}</div>
      <div className="mt-0.5 text-[11px] text-stone-500">{subtitle}</div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mt-2 h-auto w-full select-none"
        role="img"
        aria-label={`${title} 좌표평면 그래프`}
      >
        {/* Subtle grid */}
        {[-1, 0, 1, 2, 3, 4, 5, 6].map(gx => (
          <line
            key={`gx-${gx}`}
            x1={toSvgX(gx)}
            y1={padT}
            x2={toSvgX(gx)}
            y2={h - padB}
            stroke="#e7e4dc"
            strokeWidth="0.8"
          />
        ))}
        {[-6, -3, 0, 3, 6].map(gy => (
          <line
            key={`gy-${gy}`}
            x1={padL}
            y1={toSvgY(gy)}
            x2={w - padR}
            y2={toSvgY(gy)}
            stroke="#e7e4dc"
            strokeWidth="0.8"
          />
        ))}

        {/* Axes */}
        <line
          x1={padL}
          y1={axisX}
          x2={w - padR}
          y2={axisX}
          stroke="#57534e"
          strokeWidth="1.2"
        />
        <line
          x1={axisY}
          y1={padT}
          x2={axisY}
          y2={h - padB}
          stroke="#57534e"
          strokeWidth="1.2"
        />
        <text
          x={w - padR - 4}
          y={axisX - 5}
          fontSize="10"
          fill="#57534e"
          textAnchor="end"
        >
          x
        </text>
        <text x={axisY + 5} y={padT + 9} fontSize="10" fill="#57534e">
          y
        </text>
        <text
          x={toSvgX(3)}
          y={axisX + 13}
          fontSize="10"
          fill="#57534e"
          textAnchor="middle"
        >
          3
        </text>

        {/* Current x vertical probe line */}
        <line
          x1={curX}
          y1={padT}
          x2={curX}
          y2={h - padB}
          stroke="#a8a29e"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Gap segment between LHS and RHS when not equal */}
        {!isMeet && (
          <line
            x1={curX}
            y1={curLhsY}
            x2={curX}
            y2={curRhsY}
            stroke="#8c3b32"
            strokeWidth="2"
            strokeOpacity="0.6"
          />
        )}

        {/* LHS line */}
        <line
          x1={toSvgX(x1)}
          y1={toSvgY(lhsFn(x1))}
          x2={toSvgX(x2)}
          y2={toSvgY(lhsFn(x2))}
          stroke="#2b4560"
          strokeWidth={isIdentity ? '4' : '2.2'}
          strokeOpacity={isIdentity ? '0.4' : '1'}
        />

        {/* RHS line */}
        <line
          x1={toSvgX(x1)}
          y1={toSvgY(rhsFn(x1))}
          x2={toSvgX(x2)}
          y2={toSvgY(rhsFn(x2))}
          stroke="#8c3b32"
          strokeWidth="2"
          strokeDasharray={isIdentity ? '6 4' : undefined}
        />

        {/* Points at current x */}
        <circle
          cx={curX}
          cy={curLhsY}
          r="4.2"
          fill="#2b4560"
          stroke="#fff"
          strokeWidth="1.2"
        />
        <circle
          cx={curX}
          cy={curRhsY}
          r={isMeet ? '6' : '4.2'}
          fill={isMeet ? 'none' : '#8c3b32'}
          stroke={isMeet ? '#2f5241' : '#fff'}
          strokeWidth={isMeet ? '2' : '1.2'}
        />
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600">
        <span>
          <span className="mr-1 inline-block h-0.5 w-3 bg-[#2b4560] align-middle" />
          {lhsLegend}
        </span>
        <span>
          <span className="mr-1 inline-block h-0.5 w-3 border-t-2 border-dashed border-[#8c3b32] align-middle" />
          {rhsLegend}
        </span>
      </div>
    </div>
  );
}

export function IdentityInteractiveLab() {
  const [tab, setTab] = useState<LabTab>('scale');
  const [xVal, setXVal] = useState<number>(1);
  const [methodMode, setMethodMode] = useState<MethodMode>('substitution');
  const [subStep, setSubStep] = useState<SubStep>('init');

  const eqLhs = 2 * xVal - 6;
  const eqRhs = 0;
  const idLhs = 2 * (xVal - 3);
  const idRhs = 2 * xVal - 6;

  return (
    <div className="my-7 border border-stone-200 bg-white text-stone-900 dark:border-stone-700 dark:bg-stone-50">
      {/* Clean Tab Header (Tufte / LaTeX hairline style) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-[#faf9f5] px-4 pt-3">
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {(
            [
              { id: 'scale', label: '1. 양팔저울 비교' },
              { id: 'graph', label: '2. 그래프 교점 vs 일치' },
              { id: 'methods', label: '3. 미정계수법 2가지 무기' },
            ] as const
          ).map(item => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`-mb-px border-b-2 pb-2.5 text-xs font-semibold transition ${
                  active
                    ? 'border-stone-950 text-stone-950'
                    : 'border-transparent text-stone-500 hover:text-stone-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1 & Tab 2 Shared x Slider */}
      {(tab === 'scale' || tab === 'graph') && (
        <div className="border-b border-stone-200 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex flex-1 items-center gap-3 text-xs font-semibold text-stone-800">
              <span className="shrink-0 font-mono">
                x = {Number.isInteger(xVal) ? xVal : xVal.toFixed(1)}
              </span>
              <input
                type="range"
                min={-1}
                max={6}
                step={0.5}
                value={xVal}
                onChange={e => setXVal(Number(e.target.value))}
                className="w-full max-w-[260px] accent-stone-900"
              />
            </label>
            <div className="flex items-center gap-1.5 text-[11px]">
              {[0, 1, 3, 5].map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setXVal(preset)}
                  className={`border px-2 py-0.5 font-mono transition ${
                    xVal === preset
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 bg-white text-stone-600 hover:border-stone-900'
                  }`}
                >
                  x={preset}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Balance Scale */}
      {tab === 'scale' && (
        <div className="p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BalanceScaleSvg
              title="방정식 (특정 x에서만 참)"
              equation="2x − 6 = 0"
              lhsLabel="좌변 2x−6"
              rhsLabel="우변 0"
              lhsVal={eqLhs}
              rhsVal={eqRhs}
            />
            <BalanceScaleSvg
              title="항등식 (모든 x에서 참)"
              equation="2(x − 3) = 2x − 6"
              lhsLabel="좌변 2(x−3)"
              rhsLabel="우변 2x−6"
              lhsVal={idLhs}
              rhsVal={idRhs}
              isAlwaysTrue
            />
          </div>
          <p className="mt-3 text-center text-xs text-stone-500">
            x 슬라이더를 움직여 보세요. 방정식은 x = 3일 때만 수평이지만,
            항등식은 어떤 값을 넣어도 수평을 유지합니다.
          </p>
        </div>
      )}

      {/* Tab 2: Graph Overlay */}
      {tab === 'graph' && (
        <div className="p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <GraphCompareSvg
              title="방정식: 한 점에서만 교차"
              subtitle="두 그래프의 교점 x = 3 이 곧 해"
              xVal={xVal}
              lhsFn={x => 2 * x - 6}
              rhsFn={() => 0}
              lhsLegend="y = 2x − 6"
              rhsLegend="y = 0"
            />
            <GraphCompareSvg
              title="항등식: 그래프가 완전히 일치"
              subtitle="모든 x에서 두 점의 높이가 똑같이 포개짐"
              xVal={xVal}
              lhsFn={x => 2 * (x - 3)}
              rhsFn={x => 2 * x - 6}
              lhsLegend="y = 2(x − 3)"
              rhsLegend="y = 2x − 6"
              isIdentity
            />
          </div>
          <p className="mt-3 text-center text-xs text-stone-500">
            방정식은 두 직선이 교점(x = 3)에서 만나는 순간만 같고, 항등식은 두
            직선이 완전히 하나의 선으로 겹칩니다.
          </p>
        </div>
      )}

      {/* Tab 3: Undetermined Coefficients (2 Weapons) */}
      {tab === 'methods' && (
        <div className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
            <div className="text-xs text-stone-600">
              예시 항등식:{' '}
              <span className="font-mono font-bold text-stone-950">
                a(x − 1)(x − 2) + b(x − 1) + c = x²
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setMethodMode('substitution')}
                className={`border px-2.5 py-1 font-medium transition ${
                  methodMode === 'substitution'
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-stone-300 bg-white text-stone-600 hover:border-stone-900'
                }`}
              >
                무기 1 · 수치대입법
              </button>
              <button
                type="button"
                onClick={() => setMethodMode('comparison')}
                className={`border px-2.5 py-1 font-medium transition ${
                  methodMode === 'comparison'
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-stone-300 bg-white text-stone-600 hover:border-stone-900'
                }`}
              >
                무기 2 · 계수비교법
              </button>
            </div>
          </div>

          {methodMode === 'substitution' ? (
            <div className="mt-4 space-y-4">
              {/* Step buttons */}
              <div className="flex flex-wrap gap-2 text-xs">
                {(
                  [
                    { id: 'init', label: '원래 식' },
                    { id: 'x1', label: '① x = 1 대입 (0 스위치)' },
                    { id: 'x2', label: '② x = 2 대입 (0 스위치)' },
                    { id: 'final', label: '③ 최고차항 비교 → 완성' },
                  ] as const
                ).map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSubStep(s.id)}
                    className={`border px-3 py-1 font-medium transition ${
                      subStep === s.id
                        ? 'border-[#2b4560] bg-[#f2f5f8] text-[#1d3145]'
                        : 'border-stone-300 bg-white text-stone-600 hover:border-stone-900'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Visual Term-Cancellation Box */}
              <div className="border border-stone-200 bg-[#faf9f5] p-4">
                <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-sm sm:text-base">
                  <span
                    className={`border px-2.5 py-1.5 transition ${
                      subStep === 'x1' || subStep === 'x2'
                        ? 'border-stone-200 bg-stone-100 text-stone-400 line-through'
                        : subStep === 'final'
                          ? 'border-[#2b4560] bg-[#f2f5f8] font-bold text-[#1d3145]'
                          : 'border-stone-300 bg-white text-stone-900'
                    }`}
                  >
                    {subStep === 'x1'
                      ? 'a·0·(-1) = 0'
                      : subStep === 'x2'
                        ? 'a·1·0 = 0'
                        : 'a(x − 1)(x − 2)'}
                  </span>
                  <span className="text-stone-400">+</span>
                  <span
                    className={`border px-2.5 py-1.5 transition ${
                      subStep === 'x1'
                        ? 'border-stone-200 bg-stone-100 text-stone-400 line-through'
                        : subStep === 'x2'
                          ? 'border-[#2b4560] bg-[#f2f5f8] font-bold text-[#1d3145]'
                          : 'border-stone-300 bg-white text-stone-900'
                    }`}
                  >
                    {subStep === 'x1'
                      ? 'b·0 = 0'
                      : subStep === 'x2'
                        ? 'b·1'
                        : 'b(x − 1)'}
                  </span>
                  <span className="text-stone-400">+</span>
                  <span
                    className={`border px-2.5 py-1.5 transition ${
                      subStep === 'x1'
                        ? 'border-[#2b4560] bg-[#f2f5f8] font-bold text-[#1d3145]'
                        : 'border-stone-300 bg-white text-stone-900'
                    }`}
                  >
                    {subStep === 'x2' || subStep === 'final' ? '1' : 'c'}
                  </span>
                  <span className="font-bold text-stone-700">=</span>
                  <span className="border border-stone-900 bg-white px-2.5 py-1.5 font-bold text-stone-950">
                    {subStep === 'x1'
                      ? '1² = 1'
                      : subStep === 'x2'
                        ? '2² = 4'
                        : 'x²'}
                  </span>
                </div>

                <div className="mt-4 border-t border-stone-200 pt-3 text-center text-xs leading-relaxed text-stone-700">
                  {subStep === 'init' && (
                    <span>
                      괄호 <b>(x − 1)</b>, <b>(x − 2)</b>가 보이므로 이를 0으로
                      만드는 값(x = 1, x = 2)을 대입하면 복잡한 항을 한 번에
                      지울 수 있습니다.
                    </span>
                  )}
                  {subStep === 'x1' && (
                    <span>
                      <b>x = 1 대입:</b> (x − 1)이 곱해진 앞의 두 항이 통째로{' '}
                      <b>0으로 소거</b>되어 바로{' '}
                      <b className="font-mono text-[#1d3145]">c = 1</b>이
                      나옵니다.
                    </span>
                  )}
                  {subStep === 'x2' && (
                    <span>
                      <b>x = 2 대입:</b> (x − 2)가 곱해진 첫 항이{' '}
                      <b>0으로 소거</b>되고, 앞서 구한 c = 1을 넣으면 b + 1 = 4
                      → <b className="font-mono text-[#1d3145]">b = 3</b>.
                    </span>
                  )}
                  {subStep === 'final' && (
                    <span>
                      <b>최고차항 x² 비교:</b> 좌변의 x² 계수는 a, 우변은
                      1이므로 <b className="font-mono text-[#1d3145]">a = 1</b>.
                      최종 답: <b className="font-mono">a = 1, b = 3, c = 1</b>.
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="border border-stone-200 bg-[#faf9f5] p-4">
                <div className="text-xs text-stone-500">
                  좌변을 전개해 x에 대해 내림차순 정리한 뒤, 같은 차수의
                  계수끼리 1:1로 짝짓습니다.
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-xs">
                  <div className="border border-stone-300 bg-white p-2.5">
                    <div className="text-[11px] text-stone-400">x² 항</div>
                    <div className="mt-1 font-bold text-stone-900">a</div>
                    <div className="my-1 text-stone-400">↕</div>
                    <div className="font-bold text-[#2b4560]">1</div>
                    <div className="mt-1.5 border-t border-stone-100 pt-1 text-[11px] font-semibold text-[#2f5241]">
                      a = 1
                    </div>
                  </div>
                  <div className="border border-stone-300 bg-white p-2.5">
                    <div className="text-[11px] text-stone-400">x 항</div>
                    <div className="mt-1 font-bold text-stone-900">−3a + b</div>
                    <div className="my-1 text-stone-400">↕</div>
                    <div className="font-bold text-[#2b4560]">0</div>
                    <div className="mt-1.5 border-t border-stone-100 pt-1 text-[11px] font-semibold text-[#2f5241]">
                      b = 3
                    </div>
                  </div>
                  <div className="border border-stone-300 bg-white p-2.5">
                    <div className="text-[11px] text-stone-400">상수항</div>
                    <div className="mt-1 font-bold text-stone-900">
                      2a − b + c
                    </div>
                    <div className="my-1 text-stone-400">↕</div>
                    <div className="font-bold text-[#2b4560]">0</div>
                    <div className="mt-1.5 border-t border-stone-100 pt-1 text-[11px] font-semibold text-[#2f5241]">
                      c = 1
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-center text-xs text-stone-500">
                괄호가 많아 전개하기 번거로우면 <b>수치대입법</b>, 식이 간단해
                전개하기 쉬우면 <b>계수비교법</b>이 유리합니다.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
