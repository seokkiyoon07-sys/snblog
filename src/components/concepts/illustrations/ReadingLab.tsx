'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Pause, Play, RotateCcw } from 'lucide-react';
import { paint, Stage, type Collection, type Illustration } from './studio';
import { commonOne } from './commonOne';
import { commonTwo } from './commonTwo';
import { algebra } from './algebra';
import { calculus } from './calculus';
import { probability } from './probability';
import { middlePlates } from './mid';
import { fieldPlates } from './field';
import { chapters, activities, fieldTrips } from './editions';
import styles from './ReadingLab.module.css';
import { FreeKick } from './FreeKick';
import { Galton } from './Galton';
import { TaxiCity } from './TaxiCity';
import { Pond } from './Pond';
import { KoreaGPS } from './KoreaGPS';
import { Hanoi, Movies, Wason } from './Puzzles';
import { PhaseTone } from './PhaseTone';
import { stories } from './stories';
import { ui } from './StoryTools';

const topics: Collection = {
  ...commonOne,
  ...commonTwo,
  ...algebra,
  ...calculus,
  ...probability,
};

export function ReadingLab({
  slug,
  section,
}: {
  slug: string;
  section: 'spark' | 'history';
}) {
  const Plate = fieldPlates[slug]?.[section] ?? middlePlates[slug]?.[section];
  if (Plate) return <Plate />;
  if (section === 'spark') {
    if (slug === 'c1-08-quad-ineq') return <FreeKick />;
    if (slug === 'c2-01-coord') return <TaxiCity />;
    if (slug === 'prob-06-normal-dist') return <Galton />;
    if (slug === 'c2-03-circle') return <KoreaGPS />;
    if (slug === 'c2-06-set-ops') return <Movies />;
    if (slug === 'c2-07-prop') return <Wason />;
    if (slug === 'alg-03-exp-func') return <Pond />;
    if (slug === 'alg-10-induction') return <Hanoi />;
  }
  const lesson = topics[slug]?.[section];
  if (section === 'spark' && stories[slug] && lesson)
    return <Story key={slug} slug={slug} lesson={lesson} />;
  return lesson ? (
    <Experiment
      key={slug + section}
      slug={slug}
      lesson={lesson}
      history={section === 'history'}
    />
  ) : null;
}

function Story({ slug, lesson }: { slug: string; lesson: Illustration }) {
  const Activity = stories[slug];
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={ui.story} data-story={slug}>
        <Activity />
      </div>
      <details
        className={ui.extra}
        onToggle={event => setOpen(event.currentTarget.open)}
      >
        <summary>관련 3D 모형 살펴보기</summary>
        {open && <Experiment slug={slug} lesson={lesson} history={false} />}
      </details>
    </>
  );
}

function Experiment({
  slug,
  lesson,
  history,
}: {
  slug: string;
  lesson: Illustration;
  history: boolean;
}) {
  const {
    title,
    control,
    range: [low, high, start],
    sketch,
    pitch = 14,
  } = lesson;
  const chapter = history ? chapters[slug] : fieldTrips[slug];
  const activity = history ? undefined : activities[slug];
  const mode = activity?.mode ?? (history ? 'history' : 'field');
  const stops = chapter?.stops ?? activity?.stops ?? [];
  const initial = chapter && history ? chapter.stops[0][0] : start;
  const [value, setValue] = useState(initial);
  const [playback, setPlayback] = useState<'ready' | 'playing' | 'paused'>(
    'ready'
  );
  const playing = playback === 'playing';
  const playLabel = playing
    ? '일시 정지'
    : playback === 'paused'
      ? '이어 재생'
      : '처음부터 재생';
  const [view, setView] = useState({ yaw: -10, pitch });
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { stage, result, note } = useMemo(() => {
    const stage = new Stage();
    const [result, note] = sketch(stage, value);
    return { stage, result, note };
  }, [value, sketch]);
  useEffect(() => {
    const target = canvas.current!;
    const draw = () => paint(target, stage, view.yaw, view.pitch);
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(target);
    return () => observer.disconnect();
  }, [stage, view]);
  useEffect(() => {
    if (!playing) return;
    if (value === high) {
      setPlayback('ready');
      return;
    }
    const delay = Math.max(100, Math.min(1200, 6500 / (high - low)));
    const id = window.setTimeout(() => setValue(value + 1), delay);
    return () => clearTimeout(id);
  }, [high, low, value, playing]);
  function seek(next: number) {
    setPlayback(next === high ? 'ready' : 'paused');
    setValue(next);
  }
  function reset() {
    setPlayback('ready');
    setValue(initial);
    setView({ yaw: -10, pitch });
  }
  const dial = (
    <label className={styles.slider}>
      {control} <b>{value}</b>
      <input
        type="range"
        min={low}
        max={high}
        value={value}
        onChange={e => seek(e.target.valueAsNumber)}
        aria-label={control}
      />
    </label>
  );
  const replay = (
    <button
      type="button"
      className={styles.play}
      aria-label={playLabel}
      title={playLabel}
      onClick={() => {
        if (playback === 'ready') setValue(low);
        setPlayback(playing ? 'paused' : 'playing');
      }}
    >
      {playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
      {mode === 'motion' &&
        (playback === 'ready' ? activity?.action : playLabel)}
    </button>
  );
  const resetButton = (
    <button
      type="button"
      className={styles.reset}
      aria-label="처음 상태로"
      title="처음 상태로"
      onClick={reset}
    >
      <RotateCcw size={16} />
    </button>
  );
  const menu = (
    <div className={styles.menu} aria-label={control}>
      {stops.map(([n, label]) => (
        <button
          key={n}
          type="button"
          onClick={() => seek(n)}
          aria-pressed={value === n}
        >
          {label}
        </button>
      ))}
    </div>
  );
  const readout = (
    <div className={styles.readout} aria-live={playing ? 'off' : 'polite'}>
      <strong>{result}</strong>
      <p>{note}</p>
    </div>
  );
  const scene = (
    <div className={styles.scene}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={title + ' · ' + result}
        onPointerDown={e => {
          pointer.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const dx = e.clientX - pointer.current.x,
            dy = e.clientY - pointer.current.y;
          pointer.current = { x: e.clientX, y: e.clientY };
          setView(v => ({
            yaw: Math.min(48, Math.max(-48, v.yaw + dx * 0.35)),
            pitch: Math.min(78, Math.max(0, v.pitch + dy * 0.32)),
          }));
        }}
      />
      <span className={styles.drag}>드래그로 회전</span>
    </div>
  );

  return (
    <figure
      className={styles.lab}
      data-theme={lesson.theme ?? (history ? 'study' : 'studio')}
      data-mode={mode}
      aria-label={title}
    >
      {chapter ? (
        <>
          <div className={styles.spread}>
            <div className={styles.plate}>
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'url(/images/problems/math-history/plates-' +
                    Math.floor(chapter.plate / 12) +
                    '.webp)',
                  backgroundPosition:
                    ((chapter.plate % 4) * 100) / 3 +
                    '% ' +
                    Math.floor((chapter.plate % 12) / 4) * 50 +
                    '%',
                }}
              />
              <strong>{chapter.question}</strong>
            </div>
            <div className={styles.blackboard}>
              <div className={styles.header}>
                <strong>{title}</strong>
                {resetButton}
              </div>
              {scene}
              {menu}
            </div>
          </div>
          <figcaption className={styles.paper}>
            {readout}
            <details>
              <summary>단계별 재생과 세부 조절</summary>
              <div className={styles.controls}>
                {replay}
                {dial}
              </div>
            </details>
          </figcaption>
        </>
      ) : (
        <>
          <div className={styles.header}>
            <strong>{title}</strong>
            {resetButton}
          </div>
          <div className={styles.stageArea}>
            {scene}
            <div className={styles.panel}>
              {(mode === 'trial' || mode === 'choose') && (
                <b className={styles.task}>{activity?.action}</b>
              )}
              {menu}
              {slug === 'alg-05-trig' && <PhaseTone degrees={value} />}
              {mode === 'build' && (
                <div className={styles.controls}>
                  <button
                    type="button"
                    disabled={value === low}
                    aria-label="한 단계 뒤로"
                    onClick={() => seek(value - 1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className={styles.add}
                    onClick={() => seek(value === high ? low : value + 1)}
                  >
                    {value === high ? '처음부터' : '+ ' + activity?.action}
                  </button>
                  <b>
                    {value} / {high}
                  </b>
                </div>
              )}
              {(mode === 'trial' || mode === 'motion') && (
                <div className={styles.controls}>
                  {mode === 'motion' && replay}
                  {dial}
                </div>
              )}
            </div>
          </div>
          <figcaption className={styles.report}>{readout}</figcaption>
        </>
      )}
    </figure>
  );
}
