'use client';

import { useRef, useState } from 'react';

export function CircleAngleLab() {
  // Central angle in degrees (between 40 and 180)
  const [centralDeg, setCentralDeg] = useState(110);
  // Position of point P on major arc (in degrees, top is 90deg in math coords)
  const [pAngleDeg, setPAngleDeg] = useState(72);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const cx = 220;
  const cy = 148;
  const r = 104;

  // Place A and B symmetrically at the bottom of the circle
  // Bottom is -90deg (270deg) in math coords
  const half = centralDeg / 2;
  const aDeg = -90 - half;
  const bDeg = -90 + half;

  const toXY = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad),
    };
  };

  // Clamp P to stay on the major arc (away from A and B by 10deg)
  const minP = bDeg + 12;
  const maxP = aDeg + 360 - 12;
  const clampedP = Math.max(minP, Math.min(maxP, pAngleDeg));

  const ptA = toXY(aDeg);
  const ptB = toXY(bDeg);
  const ptP = toXY(clampedP);

  const inscribedDeg = centralDeg / 2;

  const updatePFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = 440 / rect.width;
    const scaleY = 296 / rect.height;
    const sx = (clientX - rect.left) * scaleX;
    const sy = (clientY - rect.top) * scaleY;

    let deg = (Math.atan2(cy - sy, sx - cx) * 180) / Math.PI;
    if (deg < minP - 30) deg += 360;
    const next = Math.max(minP, Math.min(maxP, deg));
    setPAngleDeg(next);
  };

  // Arc path for minor arc AB
  const minorArcPath = `M ${ptA.x.toFixed(1)} ${ptA.y.toFixed(1)} A ${r} ${r} 0 0 0 ${ptB.x.toFixed(1)} ${ptB.y.toFixed(1)}`;

  // Small arc for central angle at O
  const rSmall = 24;
  const ca1 = {
    x: cx + rSmall * Math.cos((aDeg * Math.PI) / 180),
    y: cy - rSmall * Math.sin((aDeg * Math.PI) / 180),
  };
  const ca2 = {
    x: cx + rSmall * Math.cos((bDeg * Math.PI) / 180),
    y: cy - rSmall * Math.sin((bDeg * Math.PI) / 180),
  };
  const centralArcPath = `M ${ca1.x.toFixed(1)} ${ca1.y.toFixed(1)} A ${rSmall} ${rSmall} 0 0 0 ${ca2.x.toFixed(1)} ${ca2.y.toFixed(1)}`;

  return (
    <div className="my-7 border border-stone-200 bg-white text-stone-900 dark:border-stone-700 dark:bg-stone-50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-[#faf9f5] px-4 py-2.5">
        <span className="text-xs font-semibold text-stone-800">
          원주각 · 중심각 인터랙티브 (점 P를 원 위로 드래그해 보세요)
        </span>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {[
            { deg: 60, label: '중심각 60°' },
            { deg: 110, label: '중심각 110°' },
            { deg: 180, label: '지름 (180° → 90°)' },
          ].map(item => (
            <button
              key={item.deg}
              type="button"
              onClick={() => setCentralDeg(item.deg)}
              className={`border px-2 py-0.5 font-medium transition ${
                centralDeg === item.deg
                  ? 'border-stone-900 bg-stone-900 text-white'
                  : 'border-stone-300 bg-white text-stone-600 hover:border-stone-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 p-4 sm:grid-cols-[1.2fr_1fr]">
        <svg
          ref={svgRef}
          viewBox="0 0 440 296"
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label="원주각과 중심각을 직접 드래그해 확인하는 인터랙티브 원"
          onPointerDown={e => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updatePFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={e => {
            if (!draggingRef.current) return;
            updatePFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={e => {
            draggingRef.current = false;
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
              // ignore
            }
          }}
        >
          {/* Circle */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="#faf9f5"
            stroke="#1a1917"
            strokeWidth="1.6"
          />

          {/* Highlighted minor arc AB */}
          <path
            d={minorArcPath}
            fill="none"
            stroke="#8c3b32"
            strokeWidth="3.2"
          />

          {/* Central angle rays OA, OB */}
          <line
            x1={cx}
            y1={cy}
            x2={ptA.x}
            y2={ptA.y}
            stroke="#8c3b32"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <line
            x1={cx}
            y1={cy}
            x2={ptB.x}
            y2={ptB.y}
            stroke="#8c3b32"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <path
            d={centralArcPath}
            fill="none"
            stroke="#8c3b32"
            strokeWidth="1.8"
          />

          {/* Inscribed angle chords PA, PB */}
          <line
            x1={ptP.x}
            y1={ptP.y}
            x2={ptA.x}
            y2={ptA.y}
            stroke="#2b4560"
            strokeWidth="2"
          />
          <line
            x1={ptP.x}
            y1={ptP.y}
            x2={ptB.x}
            y2={ptB.y}
            stroke="#2b4560"
            strokeWidth="2"
          />

          {/* Points O, A, B, P */}
          <circle cx={cx} cy={cy} r="3.5" fill="#1a1917" />
          <circle
            cx={ptA.x}
            cy={ptA.y}
            r="4.5"
            fill="#8c3b32"
            stroke="#fff"
            strokeWidth="1.3"
          />
          <circle
            cx={ptB.x}
            cy={ptB.y}
            r="4.5"
            fill="#8c3b32"
            stroke="#fff"
            strokeWidth="1.3"
          />

          {/* Draggable P handle */}
          <circle
            cx={ptP.x}
            cy={ptP.y}
            r="11"
            fill="#2b4560"
            fillOpacity="0.14"
            className="cursor-grab"
          />
          <circle
            cx={ptP.x}
            cy={ptP.y}
            r="5.5"
            fill="#2b4560"
            stroke="#fff"
            strokeWidth="1.6"
            className="cursor-grab"
          />

          {/* Labels */}
          <g
            fontFamily="'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif"
            fontSize="12"
            fontWeight="700"
          >
            <text x={cx + 8} y={cy - 6} fill="#1a1917">
              O
            </text>
            <text x={cx} y={cy + 42} textAnchor="middle" fill="#8c3b32">
              {centralDeg}°
            </text>
            <text x={ptA.x - 16} y={ptA.y + 14} fill="#8c3b32">
              A
            </text>
            <text x={ptB.x + 10} y={ptB.y + 14} fill="#8c3b32">
              B
            </text>
            <text
              x={ptP.x + (ptP.x >= cx ? 12 : -22)}
              y={ptP.y + (ptP.y <= cy ? -10 : 18)}
              fill="#2b4560"
            >
              P ({inscribedDeg}°)
            </text>
          </g>
        </svg>

        <div className="space-y-3 text-xs">
          <div className="border-l-2 border-stone-900 pl-3">
            <div className="text-stone-500">중심각 ∠AOB</div>
            <div className="font-mono text-lg font-bold text-[#8c3b32]">
              {centralDeg}°
            </div>
          </div>

          <div className="border-l-2 border-[#2b4560] pl-3">
            <div className="text-stone-500">
              원주각 ∠APB (어디로 옮겨도 고정!)
            </div>
            <div className="font-mono text-lg font-bold text-[#2b4560]">
              {inscribedDeg}°{centralDeg === 180 ? ' (직각!)' : ''}
            </div>
          </div>

          <label className="block pt-1">
            <span className="font-semibold text-stone-700">
              중심각 크기 조절: {centralDeg}°
            </span>
            <input
              type="range"
              min={40}
              max={180}
              step={2}
              value={centralDeg}
              onChange={e => setCentralDeg(Number(e.target.value))}
              className="mt-1 w-full accent-stone-900"
            />
          </label>

          <label className="block">
            <span className="font-semibold text-stone-700">점 P 위치 이동</span>
            <input
              type="range"
              min={Math.round(minP)}
              max={Math.round(maxP)}
              step={1}
              value={Math.round(clampedP)}
              onChange={e => setPAngleDeg(Number(e.target.value))}
              className="mt-1 w-full accent-[#2b4560]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
