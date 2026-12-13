'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Maximize2, Pause, Play, RotateCcw } from 'lucide-react';
import { degToRad, rotatePoint, type Vec3 } from './rotation';

export type Concept3DModelType =
  | 'poly-cuboid'
  | 'open-box'
  | 'expanding-sphere';

interface Vec2 {
  x: number;
  y: number;
  z: number;
}

const DEFAULT_ANGLES: Record<
  Concept3DModelType,
  { yaw: number; pitch: number }
> = {
  'poly-cuboid': { yaw: -32, pitch: 22 },
  'open-box': { yaw: -36, pitch: 28 },
  'expanding-sphere': { yaw: -25, pitch: 18 },
};

function projectPoint(
  p: Vec3,
  cx: number,
  cy: number,
  scale: number,
  cameraDist = 620
): Vec2 {
  const factor = cameraDist / (cameraDist - p.z * scale * 0.45);
  return {
    x: cx + p.x * scale * factor,
    y: cy - p.y * scale * factor,
    z: p.z,
  };
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

const LIGHT_DIR = normalize({ x: -0.45, y: 0.72, z: 0.55 });

function shadeHsl(
  hue: number,
  sat: number,
  baseLight: number,
  intensity: number
): string {
  const l = Math.max(26, Math.min(92, Math.round(baseLight + intensity * 26)));
  return `hsl(${hue}, ${sat}%, ${l}%)`;
}

function midPoint(a: Vec3, b: Vec3): Vec3 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

interface PolyFace {
  id: string;
  indices: number[];
  hue: number;
  sat: number;
  baseLight: number;
}

function CuboidScene({
  yaw,
  pitch,
  xray,
  a,
  b,
  c,
  openTop = false,
  showDiagonal = true,
  labels,
}: {
  yaw: number;
  pitch: number;
  xray: boolean;
  a: number;
  b: number;
  c: number;
  openTop?: boolean;
  showDiagonal?: boolean;
  labels: { a: string; b: string; c: string; diag?: string };
}) {
  const cx = 240;
  const cy = 175;
  const maxDim = Math.max(a, b, c, 1);
  const scale = 175 / maxDim;

  const hx = a / 2;
  const hy = c / 2;
  const hz = b / 2;

  // 8 vertices of cuboid:
  // 0: (-hx, -hy, +hz) front-bottom-left
  // 1: (+hx, -hy, +hz) front-bottom-right
  // 2: (+hx, +hy, +hz) front-top-right
  // 3: (-hx, +hy, +hz) front-top-left
  // 4: (-hx, -hy, -hz) back-bottom-left
  // 5: (+hx, -hy, -hz) back-bottom-right
  // 6: (+hx, +hy, -hz) back-top-right
  // 7: (-hx, +hy, -hz) back-top-left
  const rawVerts: Vec3[] = [
    { x: -hx, y: -hy, z: hz },
    { x: hx, y: -hy, z: hz },
    { x: hx, y: hy, z: hz },
    { x: -hx, y: hy, z: hz },
    { x: -hx, y: -hy, z: -hz },
    { x: hx, y: -hy, z: -hz },
    { x: hx, y: hy, z: -hz },
    { x: -hx, y: hy, z: -hz },
  ];

  const rotVerts = rawVerts.map(v => rotatePoint(v, yaw, pitch));
  const projVerts = rotVerts.map(v => projectPoint(v, cx, cy, scale));

  const hue = openTop ? 40 : 38;
  const sat = openTop ? 14 : 12;

  const allFaces: PolyFace[] = [
    { id: 'front', indices: [0, 1, 2, 3], hue, sat, baseLight: 82 },
    { id: 'back', indices: [5, 4, 7, 6], hue, sat, baseLight: 76 },
    { id: 'right', indices: [1, 5, 6, 2], hue, sat, baseLight: 72 },
    { id: 'left', indices: [4, 0, 3, 7], hue, sat, baseLight: 72 },
    { id: 'bottom', indices: [4, 5, 1, 0], hue, sat, baseLight: 66 },
    ...(openTop
      ? []
      : [{ id: 'top', indices: [3, 2, 6, 7], hue, sat, baseLight: 90 }]),
  ];

  const renderedFaces = allFaces
    .map(face => {
      const r = face.indices.map(i => rotVerts[i]);
      const p = face.indices.map(i => projVerts[i]);
      const avgZ = r.reduce((sum, v) => sum + v.z, 0) / r.length;
      const e1 = { x: r[1].x - r[0].x, y: r[1].y - r[0].y, z: r[1].z - r[0].z };
      const e2 = { x: r[2].x - r[0].x, y: r[2].y - r[0].y, z: r[2].z - r[0].z };
      const normal = normalize(cross(e1, e2));
      const facingCamera = normal.z > 0;
      const light = Math.max(-0.5, dot(normal, LIGHT_DIR));
      const fill = shadeHsl(
        face.hue,
        face.sat,
        facingCamera ? face.baseLight : face.baseLight - 12,
        facingCamera ? light : -light * 0.4
      );
      const pointsStr = p
        .map(pt => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
        .join(' ');
      return { ...face, avgZ, facingCamera, fill, pointsStr };
    })
    .sort((f1, f2) => f1.avgZ - f2.avgZ);

  // Diagonal triangle (0 -> 5 -> 6) and space diagonal (0 -> 6)
  const p0 = projVerts[0];
  const p5 = projVerts[5];
  const p6 = projVerts[6];

  // Dimension label anchor points (offset slightly outward from edges)
  const labelA = projectPoint(
    rotatePoint(
      { x: 0, y: -hy - maxDim * 0.14, z: hz + maxDim * 0.08 },
      yaw,
      pitch
    ),
    cx,
    cy,
    scale
  );
  const labelB = projectPoint(
    rotatePoint(
      { x: hx + maxDim * 0.16, y: -hy - maxDim * 0.08, z: 0 },
      yaw,
      pitch
    ),
    cx,
    cy,
    scale
  );
  const labelC = projectPoint(
    rotatePoint(
      { x: -hx - maxDim * 0.18, y: 0, z: hz + maxDim * 0.06 },
      yaw,
      pitch
    ),
    cx,
    cy,
    scale
  );
  const diagMid = projectPoint(
    midPoint(rotVerts[0], rotVerts[6]),
    cx,
    cy,
    scale
  );

  const edges: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  const backFaces = renderedFaces.filter(f => !f.facingCamera);
  const frontFaces = renderedFaces.filter(f => f.facingCamera);

  return (
    <svg
      viewBox="0 0 480 340"
      className="h-auto w-full select-none"
      role="img"
      aria-label="360도 회전 가능한 3D 직육면체 도형"
    >
      <defs>
        <radialGradient id="i3d-shadow">
          <stop offset="0%" stopColor="#1c1b18" stopOpacity="0.18" />
          <stop offset="65%" stopColor="#1c1b18" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#1c1b18" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Floor shadow */}
      <ellipse cx={cx} cy={cy + 106} rx={145} ry={28} fill="url(#i3d-shadow)" />

      {/* Back faces (visible in X-ray or open-top box) */}
      {(xray || openTop) &&
        backFaces.map(f => (
          <polygon
            key={f.id}
            points={f.pointsStr}
            fill={f.fill}
            fillOpacity={xray ? 0.35 : 0.78}
            stroke="#57534e"
            strokeOpacity={0.4}
            strokeWidth={1}
            strokeLinejoin="round"
          />
        ))}

      {/* Internal edges (dashed in X-ray) */}
      {xray &&
        edges.map(([i, j], idx) => (
          <line
            key={`edge-bg-${idx}`}
            x1={projVerts[i].x}
            y1={projVerts[i].y}
            x2={projVerts[j].x}
            y2={projVerts[j].y}
            stroke="#44403c"
            strokeOpacity={0.35}
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        ))}

      {/* Internal right-triangle section & space diagonal d */}
      {showDiagonal && (
        <g>
          <polygon
            points={`${p0.x},${p0.y} ${p5.x},${p5.y} ${p6.x},${p6.y}`}
            fill="#2b4560"
            fillOpacity={xray ? 0.14 : 0.06}
          />
          <line
            x1={p0.x}
            y1={p0.y}
            x2={p5.x}
            y2={p5.y}
            stroke="#2b4560"
            strokeOpacity={0.65}
            strokeWidth={1.3}
            strokeDasharray="5 4"
          />
          <line
            x1={p0.x}
            y1={p0.y}
            x2={p6.x}
            y2={p6.y}
            stroke="#ffffff"
            strokeOpacity={0.85}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <line
            x1={p0.x}
            y1={p0.y}
            x2={p6.x}
            y2={p6.y}
            stroke="#2b4560"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <circle
            cx={p0.x}
            cy={p0.y}
            r={3.8}
            fill="#2b4560"
            stroke="#fff"
            strokeWidth={1.4}
          />
          <circle
            cx={p6.x}
            cy={p6.y}
            r={3.8}
            fill="#2b4560"
            stroke="#fff"
            strokeWidth={1.4}
          />
        </g>
      )}

      {/* Front faces */}
      {frontFaces.map(f => (
        <polygon
          key={f.id}
          points={f.pointsStr}
          fill={f.fill}
          fillOpacity={xray ? 0.62 : 0.94}
          stroke="#1c1b18"
          strokeOpacity={0.78}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      ))}

      {/* Re-draw diagonal slightly on top in X-ray for crisp visibility */}
      {showDiagonal && xray && (
        <g>
          <line
            x1={p0.x}
            y1={p0.y}
            x2={p6.x}
            y2={p6.y}
            stroke="#2b4560"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
          <circle
            cx={p0.x}
            cy={p0.y}
            r={3.6}
            fill="#2b4560"
            stroke="#fff"
            strokeWidth={1.3}
          />
          <circle
            cx={p6.x}
            cy={p6.y}
            r={3.6}
            fill="#2b4560"
            stroke="#fff"
            strokeWidth={1.3}
          />
        </g>
      )}

      {/* Floating Labels (always upright, crisp editorial tags) */}
      <g
        fontFamily="'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif"
        fontSize="12"
        fontWeight="600"
        textAnchor="middle"
      >
        <g transform={`translate(${labelA.x}, ${labelA.y})`}>
          <rect
            x="-34"
            y="-11"
            width="68"
            height="22"
            rx="2"
            fill="#faf9f5"
            fillOpacity="0.94"
            stroke="#a8a29e"
          />
          <text y="4" fill="#1c1b18">
            {labels.a}
          </text>
        </g>
        <g transform={`translate(${labelB.x}, ${labelB.y})`}>
          <rect
            x="-34"
            y="-11"
            width="68"
            height="22"
            rx="2"
            fill="#faf9f5"
            fillOpacity="0.94"
            stroke="#a8a29e"
          />
          <text y="4" fill="#1c1b18">
            {labels.b}
          </text>
        </g>
        <g transform={`translate(${labelC.x}, ${labelC.y})`}>
          <rect
            x="-34"
            y="-11"
            width="68"
            height="22"
            rx="2"
            fill="#faf9f5"
            fillOpacity="0.94"
            stroke="#a8a29e"
          />
          <text y="4" fill="#1c1b18">
            {labels.c}
          </text>
        </g>
        {showDiagonal && labels.diag && (
          <g transform={`translate(${diagMid.x}, ${diagMid.y - 16})`}>
            <rect
              x="-38"
              y="-11"
              width="76"
              height="22"
              rx="2"
              fill="#f2f5f8"
              fillOpacity="0.96"
              stroke="#2b4560"
            />
            <text y="4" fill="#1d3145">
              {labels.diag}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

function SphereScene({
  yaw,
  pitch,
  xray,
  radius,
}: {
  yaw: number;
  pitch: number;
  xray: boolean;
  radius: number;
}) {
  const cx = 240;
  const cy = 165;
  const rPx = 52 + (radius - 1) * 16;

  // Generate latitude & longitude wireframe circles
  const rings = useMemo(() => {
    const latLines = [-60, -30, 0, 30, 60];
    const lonLines = [0, 30, 60, 90, 120, 150];

    const makeRingPath = (points: Vec3[]) => {
      const projected = points.map(pt =>
        projectPoint(rotatePoint(pt, yaw, pitch), cx, cy, 1, 700)
      );
      const backSegs: string[] = [];
      const frontSegs: string[] = [];
      for (let i = 0; i < projected.length - 1; i++) {
        const a = projected[i];
        const b = projected[i + 1];
        const seg = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
        if ((a.z + b.z) / 2 >= 0) frontSegs.push(seg);
        else backSegs.push(seg);
      }
      return { back: backSegs.join(' '), front: frontSegs.join(' ') };
    };
    const steps = 40;
    const out: {
      key: string;
      back: string;
      front: string;
      equator?: boolean;
    }[] = [];

    for (const lat of latLines) {
      const phi = degToRad(lat);
      const y = rPx * Math.sin(phi);
      const ringR = rPx * Math.cos(phi);
      const pts: Vec3[] = [];
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        pts.push({ x: ringR * Math.cos(theta), y, z: ringR * Math.sin(theta) });
      }
      out.push({ key: `lat-${lat}`, ...makeRingPath(pts), equator: lat === 0 });
    }

    for (const lon of lonLines) {
      const theta = degToRad(lon);
      const pts: Vec3[] = [];
      for (let i = 0; i <= steps; i++) {
        const phi = (i / steps) * Math.PI * 2;
        pts.push({
          x: rPx * Math.cos(phi) * Math.cos(theta),
          y: rPx * Math.sin(phi),
          z: rPx * Math.cos(phi) * Math.sin(theta),
        });
      }
      out.push({ key: `lon-${lon}`, ...makeRingPath(pts) });
    }
    return out;
  }, [yaw, pitch, rPx]);

  // Radius vector from center to surface point
  const surfacePt = projectPoint(
    rotatePoint({ x: rPx * 0.82, y: rPx * 0.42, z: rPx * 0.38 }, yaw, pitch),
    cx,
    cy,
    1,
    700
  );

  return (
    <svg
      viewBox="0 0 480 340"
      className="h-auto w-full select-none"
      role="img"
      aria-label="360도 회전 가능한 3D 구"
    >
      <defs>
        <radialGradient id="i3d-sphere-fill" cx="35%" cy="30%" r="70%">
          <stop
            offset="0%"
            stopColor="#ffffff"
            stopOpacity={xray ? '0.68' : '0.98'}
          />
          <stop
            offset="40%"
            stopColor="#e7e4dc"
            stopOpacity={xray ? '0.48' : '0.92'}
          />
          <stop
            offset="82%"
            stopColor="#b8b3a6"
            stopOpacity={xray ? '0.52' : '0.95'}
          />
          <stop
            offset="100%"
            stopColor="#78716c"
            stopOpacity={xray ? '0.64' : '0.98'}
          />
        </radialGradient>
        <radialGradient id="i3d-sphere-shadow">
          <stop offset="0%" stopColor="#1c1b18" stopOpacity="0.18" />
          <stop offset="70%" stopColor="#1c1b18" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#1c1b18" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse
        cx={cx}
        cy={cy + rPx + 22}
        rx={rPx * 0.95}
        ry={18}
        fill="url(#i3d-sphere-shadow)"
      />

      {/* Back wireframe */}
      {xray &&
        rings.map(r => (
          <path
            key={`${r.key}-b`}
            d={r.back}
            fill="none"
            stroke="#57534e"
            strokeOpacity={0.22}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        ))}

      {/* Main shaded sphere */}
      <circle
        cx={cx}
        cy={cy}
        r={rPx}
        fill="url(#i3d-sphere-fill)"
        stroke="#292524"
        strokeOpacity={0.72}
        strokeWidth={1.4}
      />

      {/* Front wireframe */}
      {rings.map(r => (
        <path
          key={`${r.key}-f`}
          d={r.front}
          fill="none"
          stroke={r.equator ? '#1c1b18' : '#57534e'}
          strokeOpacity={r.equator ? 0.65 : 0.35}
          strokeWidth={r.equator ? 1.4 : 0.9}
        />
      ))}

      {/* Center and radius r */}
      <line
        x1={cx}
        y1={cy}
        x2={surfacePt.x}
        y2={surfacePt.y}
        stroke="#ffffff"
        strokeWidth={4}
        strokeLinecap="round"
        strokeOpacity={0.85}
      />
      <line
        x1={cx}
        y1={cy}
        x2={surfacePt.x}
        y2={surfacePt.y}
        stroke="#8c3b32"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <circle
        cx={cx}
        cy={cy}
        r={3.6}
        fill="#1c1b18"
        stroke="#fff"
        strokeWidth={1.4}
      />
      <circle
        cx={surfacePt.x}
        cy={surfacePt.y}
        r={3.6}
        fill="#8c3b32"
        stroke="#fff"
        strokeWidth={1.4}
      />

      <g
        transform={`translate(${(cx + surfacePt.x) / 2}, ${(cy + surfacePt.y) / 2 - 14})`}
        fontFamily="'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif"
      >
        <rect
          x="-32"
          y="-11"
          width="64"
          height="22"
          rx="2"
          fill="#faf9f5"
          fillOpacity="0.95"
          stroke="#8c3b32"
        />
        <text
          y="4"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="#7a3129"
        >
          r = {radius.toFixed(1)}
        </text>
      </g>
    </svg>
  );
}

export function Interactive3DGeometry({
  model,
  title,
  caption,
  onExpandModal,
}: {
  model: Concept3DModelType;
  title?: string;
  caption?: string;
  onExpandModal?: () => void;
}) {
  const initial = DEFAULT_ANGLES[model];
  const [yaw, setYaw] = useState(initial.yaw);
  const [pitch, setPitch] = useState(initial.pitch);
  const [autoSpin, setAutoSpin] = useState(false);
  const [xray, setXray] = useState(true);

  // Interactive parameters per model
  const [dimA, setDimA] = useState(4);
  const [dimB, setDimB] = useState(3);
  const [dimC, setDimC] = useState(2);
  const [cutX, setCutX] = useState(2);
  const [sphereR, setSphereR] = useState(3);

  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!autoSpin) return;
    let rafId = 0;
    const tick = () => {
      setYaw(prev => (prev + 0.6) % 360);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpin]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    movedRef.current = false;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    setAutoSpin(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      movedRef.current = true;
    }
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    setYaw(prev => prev + dx * 0.65);
    setPitch(prev => Math.max(-85, Math.min(85, prev + dy * 0.55)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    // 짧은 클릭/탭 시 360도 자동 회전 토글
    if (!movedRef.current) {
      setAutoSpin(prev => !prev);
    }
  };

  const resetView = () => {
    setAutoSpin(false);
    setYaw(initial.yaw);
    setPitch(initial.pitch);
  };

  // Live math readouts
  const polyStats = useMemo(() => {
    const edgeSum = 4 * (dimA + dimB + dimC);
    const surface = 2 * (dimA * dimB + dimB * dimC + dimC * dimA);
    const diagSq = dimA * dimA + dimB * dimB + dimC * dimC;
    const diag = Math.sqrt(diagSq);
    return { edgeSum, surface, diagSq, diag };
  }, [dimA, dimB, dimC]);

  const boxStats = useMemo(() => {
    const w = +(10 - 2 * cutX).toFixed(1);
    const d = +(8 - 2 * cutX).toFixed(1);
    const vol = +(cutX * w * d).toFixed(1);
    return { w, d, vol, isTarget: Math.abs(vol - 48) < 0.2 };
  }, [cutX]);

  const sphereStats = useMemo(() => {
    const volumeCoeff = +((4 / 3) * sphereR ** 3).toFixed(1);
    const surfaceCoeff = +(4 * sphereR ** 2).toFixed(1);
    return { volumeCoeff, surfaceCoeff };
  }, [sphereR]);

  return (
    <div className="my-7 overflow-hidden border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-50">
      {/* Minimal Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-[#faf9f5] px-4 py-2.5 text-stone-800">
        <div className="text-xs font-semibold text-stone-800">
          {title ?? '3D 도형'}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
          <button
            type="button"
            onClick={() => setAutoSpin(prev => !prev)}
            className={`inline-flex items-center gap-1 border px-2 py-0.5 transition ${
              autoSpin
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900'
            }`}
          >
            {autoSpin ? (
              <Pause className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
            <span>{autoSpin ? '회전 중' : '자동 회전'}</span>
          </button>

          <button
            type="button"
            onClick={() => setXray(prev => !prev)}
            className={`inline-flex items-center gap-1 border px-2 py-0.5 transition ${
              xray
                ? 'border-stone-900 bg-stone-100 text-stone-900'
                : 'border-stone-300 bg-white text-stone-600 hover:border-stone-900'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>투시</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoSpin(false);
              setYaw(0);
              setPitch(0);
            }}
            className="border border-stone-300 bg-white px-2 py-0.5 text-stone-700 transition hover:border-stone-900"
          >
            정면
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoSpin(false);
              setYaw(0);
              setPitch(80);
            }}
            className="border border-stone-300 bg-white px-2 py-0.5 text-stone-700 transition hover:border-stone-900"
          >
            윗면
          </button>

          <button
            type="button"
            onClick={resetView}
            aria-label="시점 초기화"
            title="시점 초기화"
            className="border border-stone-300 bg-white p-1 text-stone-700 transition hover:border-stone-900"
          >
            <RotateCcw className="h-3 w-3" />
          </button>

          {onExpandModal && (
            <button
              type="button"
              onClick={onExpandModal}
              className="inline-flex items-center gap-1 border border-stone-900 bg-stone-900 px-2 py-0.5 text-white transition hover:bg-stone-700"
            >
              <Maximize2 className="h-3 w-3" />
              <span>도식 확대</span>
            </button>
          )}
        </div>
      </div>

      {/* 3D Interactive Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative cursor-grab touch-none px-2 py-2 active:cursor-grabbing"
      >
        <div className="mx-auto max-w-[500px]">
          {model === 'poly-cuboid' && (
            <CuboidScene
              yaw={yaw}
              pitch={pitch}
              xray={xray}
              a={dimA}
              b={dimB}
              c={dimC}
              showDiagonal
              labels={{
                a: `a = ${dimA}`,
                b: `b = ${dimB}`,
                c: `c = ${dimC}`,
                diag: `d = √${polyStats.diagSq}`,
              }}
            />
          )}

          {model === 'open-box' && (
            <CuboidScene
              yaw={yaw}
              pitch={pitch}
              xray={xray}
              a={boxStats.w}
              b={boxStats.d}
              c={cutX}
              openTop
              showDiagonal={false}
              labels={{
                a: `10-2x = ${boxStats.w}`,
                b: `8-2x = ${boxStats.d}`,
                c: `높이 x = ${cutX}`,
              }}
            />
          )}

          {model === 'expanding-sphere' && (
            <SphereScene yaw={yaw} pitch={pitch} xray={xray} radius={sphereR} />
          )}
        </div>

        <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-gray-900/70 px-3 py-1 text-[11px] font-medium text-white">
          드래그로 360° 회전 · 클릭하면 자동 회전
        </div>
      </div>

      {/* Interactive Controls & Live Formula Readout */}
      <div className="border-t border-gray-200/80 bg-white px-4 py-3 text-xs text-gray-700">
        {model === 'poly-cuboid' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-bold text-gray-700">가로 a = {dimA}</span>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={dimA}
                  onChange={e => setDimA(Number(e.target.value))}
                  className="accent-blue-600"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-bold text-gray-700">세로 b = {dimB}</span>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={dimB}
                  onChange={e => setDimB(Number(e.target.value))}
                  className="accent-blue-600"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-bold text-gray-700">높이 c = {dimC}</span>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={dimC}
                  onChange={e => setDimC(Number(e.target.value))}
                  className="accent-blue-600"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 gap-2 border-t border-stone-200 pt-2.5 sm:grid-cols-3">
              <div className="px-1 py-1">
                <div className="text-[11px] text-stone-500">
                  모서리 합 4(a+b+c)
                </div>
                <div className="font-mono text-sm font-bold text-stone-900">
                  {polyStats.edgeSum}
                </div>
              </div>
              <div className="px-1 py-1">
                <div className="text-[11px] text-stone-500">
                  겉넓이 2(ab+bc+ca)
                </div>
                <div className="font-mono text-sm font-bold text-stone-900">
                  {polyStats.surface}
                </div>
              </div>
              <div className="border-l-2 border-stone-900 pl-3 py-1">
                <div className="text-[11px] font-semibold text-stone-700">
                  공간 대각선 d = √(a²+b²+c²)
                </div>
                <div className="font-mono text-sm font-bold text-stone-950">
                  √{polyStats.diagSq} ≈ {polyStats.diag.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        )}

        {model === 'open-box' && (
          <div className="space-y-3">
            <label
              className="flex flex-col gap-1"
              aria-label="잘라내는 한 변의 길이"
            >
              <div className="flex items-center justify-between font-bold text-gray-700">
                <span>잘라내는 한 변의 길이 x = {cutX.toFixed(1)}</span>
                <span className="font-mono text-emerald-700">
                  부피 V(x) = {boxStats.vol}
                  {boxStats.isTarget ? '  ✓ 방정식 해(V=48)!' : ''}
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.5}
                step={0.5}
                value={cutX}
                onChange={e => setCutX(Number(e.target.value))}
                className="accent-emerald-600"
              />
            </label>
            <div className="text-[11.5px] text-gray-500">
              가로(10-2x)={boxStats.w}, 세로(8-2x)={boxStats.d}, 높이 x={cutX} →
              V(x)=x(10-2x)(8-2x)={boxStats.vol}
            </div>
          </div>
        )}

        {model === 'expanding-sphere' && (
          <div className="space-y-3">
            <label className="flex flex-col gap-1" aria-label="구의 반지름">
              <div className="flex items-center justify-between font-bold text-gray-700">
                <span>반지름 r = {sphereR.toFixed(1)}</span>
                <span className="font-mono text-violet-700">
                  V = {sphereStats.volumeCoeff}π · S = dV/dr ={' '}
                  {sphereStats.surfaceCoeff}π
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={4.5}
                step={0.5}
                value={sphereR}
                onChange={e => setSphereR(Number(e.target.value))}
                className="accent-violet-600"
              />
            </label>
            <div className="text-[11.5px] text-gray-500">
              구의 반지름이 커질수록 부피 변화율 dV/dt = 4πr²(dr/dt)는
              겉넓이(4πr²)에 비례해 급격히 커집니다.
            </div>
          </div>
        )}

        {caption && (
          <p className="mt-2.5 border-t border-gray-100 pt-2 text-center text-[11.5px] font-medium text-gray-600">
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
