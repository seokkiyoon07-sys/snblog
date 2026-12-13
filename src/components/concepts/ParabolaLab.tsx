'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, Hand, Pause, Play, RotateCcw, ScanLine } from 'lucide-react';
import type { createScene, Experiment } from './parabolaScenes';
import styles from './ParabolaLab.module.css';

const initialView = {
  dish: { yaw: -0.24, pitch: 0.36 },
  fall: { yaw: -0.19, pitch: 0.18 },
};
const steps = [0, 1, 2, 3, 4];

export function ParabolaLab({ experiment }: { experiment: Experiment }) {
  const dish = experiment === 'dish';
  const initial = initialView[experiment];
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof createScene>>();
  const [fallback, setFallback] = useState(false);
  const [spherical, setSpherical] = useState(false);
  const [side, setSide] = useState(false);
  const [view, setView] = useState(initial);
  const [time, setTime] = useState(dish ? 0 : 3);
  const [preview, setPreview] = useState(!dish);
  const [playing, setPlaying] = useState(false);
  const end = dish ? 1 : 4;
  const drag = useRef({ x: 0, y: 0 });
  const [size, setSize] = useState(0);

  useEffect(() => {
    const element = canvas.current!;
    let closed = false;
    let instance: ReturnType<typeof createScene> | undefined;
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        import('./parabolaScenes')
          .then(({ createScene }) => {
            if (closed) return;
            instance = createScene(element, experiment);
            setScene(instance);
          })
          .catch(() => {
            if (!closed) setFallback(true);
          });
      },
      { rootMargin: '500px' }
    );
    observer.observe(element);
    return () => {
      closed = true;
      observer.disconnect();
      instance?.dispose();
    };
  }, [experiment]);

  useEffect(() => {
    if (!scene) return;
    const resize = new ResizeObserver(() => setSize(n => n + 1));
    resize.observe(canvas.current!);
    return () => resize.disconnect();
  }, [scene]);

  useEffect(() => {
    scene?.render(
      spherical,
      side,
      side ? 0 : view.yaw,
      side ? 0 : view.pitch,
      time
    );
  }, [scene, side, spherical, time, view, size]);

  useEffect(() => {
    if (!playing) return;
    let frame: number;
    let previous = performance.now();
    function tick(now: number) {
      const dt = (now - previous) / 1000;
      previous = now;
      setTime(t => Math.min(end, t + dt * (dish ? 0.42 : 1)));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, dish, end]);

  useEffect(() => {
    if (time === end) setPlaying(false);
  }, [time, end]);

  function seek(t: number) {
    setPreview(false);
    setPlaying(false);
    setTime(t);
  }

  function togglePlay() {
    if (preview || time === end) setTime(0);
    setPreview(false);
    setPlaying(!playing);
  }

  function resetView() {
    setSide(false);
    setView(initial);
  }

  const description = dish
    ? spherical
      ? '구면의 가장자리에서 반사된 전파는 중심부에서 반사된 전파보다 접시 바닥에 더 가까운 곳에서 축과 만나요.'
      : '축과 나란히 들어온 전파는 접시 어디에 닿아도 반사된 뒤 한 점에 모여요. 이 점이 초점이에요.'
    : '같은 높이에서 출발한 두 공은 매 순간 높이가 같아요. 수평으로 움직이는 공도 처음부터 떨어져요.';
  const image = dish ? (spherical ? 'sphere' : 'dish') : 'fall';
  return (
    <figure
      className={styles.lab}
      data-experiment={experiment}
      aria-label={dish ? '접시 안테나 반사 실험' : '갈릴레오의 두 공 실험'}
    >
      <div className={styles.toolbar}>
        {dish ? (
          <div className={styles.choices}>
            <button
              type="button"
              aria-pressed={!spherical}
              onClick={() => {
                setSpherical(false);
                seek(0);
              }}
            >
              포물면
            </button>
            <button
              type="button"
              aria-pressed={spherical}
              onClick={() => {
                setSpherical(true);
                seek(0);
              }}
            >
              구면
            </button>
          </div>
        ) : (
          <strong>두 공의 낙하 실험</strong>
        )}
        {!fallback && (
          <div className={styles.views}>
            <button
              type="button"
              aria-pressed={side}
              onClick={() => setSide(!side)}
            >
              {side ? <Box size={16} /> : <ScanLine size={16} />}
              {side ? '입체 보기' : dish ? '단면 보기' : '옆에서 보기'}
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label="시점 초기화"
              title="시점 초기화"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        )}
      </div>
      <div className={styles.stage}>
        <canvas
          ref={canvas}
          aria-label={description}
          role="img"
          data-side={side}
          style={
            fallback
              ? {
                  background: `url(/images/problems/parabola/${image}.webp) center / contain no-repeat`,
                }
              : undefined
          }
          onPointerDown={e => {
            if (side || !scene) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={e => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const dx = e.clientX - drag.current.x;
            const dy = e.clientY - drag.current.y;
            drag.current = { x: e.clientX, y: e.clientY };
            setView(({ yaw, pitch }) => ({
              yaw: yaw - dx * 0.009,
              pitch: Math.min(0.85, Math.max(0.02, pitch + dy * 0.007)),
            }));
          }}
        />
        {scene && !side && (
          <span className={styles.drag}>
            <Hand size={13} />
            드래그로 회전
          </span>
        )}
        {scene && side && dish && (
          <span className={styles.focus}>
            {spherical ? '교점이 여러 곳' : '초점'}
          </span>
        )}
      </div>
      <div className={styles.panel}>
        <div className={styles.row}>
          {!fallback && (
            <button
              type="button"
              className={styles.play}
              onClick={togglePlay}
              disabled={!scene}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
              {playing
                ? '일시 정지'
                : time === end
                  ? '다시 보기'
                  : dish
                    ? '전파 보내기'
                    : '실험 재생'}
            </button>
          )}
          <div className={styles.legend}>
            <span>{dish ? '입사파' : '수직 낙하'}</span>
            <span>{dish ? '반사파' : '수평 이동 + 낙하'}</span>
          </div>
        </div>
        {!dish && !fallback && (
          <>
            <input
              type="range"
              min={0}
              max={4}
              step={0.01}
              value={time}
              aria-label="실험 시간"
              onChange={e => seek(e.target.valueAsNumber)}
            />
            <div className={styles.steps}>
              {steps.map(t => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={time === t}
                  onClick={() => seek(t)}
                >
                  <span>{t}칸 이동</span>
                  <strong>{t * t}칸 낙하</strong>
                </button>
              ))}
            </div>
          </>
        )}
        <figcaption aria-live="polite">{description}</figcaption>
        {!dish && (
          <p>
            공기 저항을 무시하고 첫 구간의 가로·세로 거리를 각각 1칸으로
            잡았어요. 같은 시간마다 가로로 1칸씩 움직이는 동안 아래로는 1칸,
            3칸, 5칸, 7칸씩 더 떨어져요. 그래서 가로로 <b>x</b>칸 움직이면 총{' '}
            <b>x²</b>칸 떨어져요.
          </p>
        )}
      </div>
    </figure>
  );
}
