'use client';

import { useState, type CSSProperties } from 'react';
import { RotateCcw, Shield, Undo2 } from 'lucide-react';
import styles from './ComplexRotationGame.module.css';

const positions = [
  { x: 2, y: 1, value: '2 + i', facing: 'left top' },
  { x: -1, y: 2, value: '−1 + 2i', facing: 'right top' },
  { x: -2, y: -1, value: '−2 − i', facing: 'right bottom' },
  { x: 1, y: -2, value: '1 − 2i', facing: 'left bottom' },
];

function coordinate({ x, y }: { x: number; y: number }) {
  return `(${x}, ${y})`.replaceAll('-', '−');
}

function Citadel({ turns }: { turns: number }) {
  const step = turns % positions.length;
  const angle = turns * 90;

  return (
    <div className={styles.board} aria-hidden="true">
      <div
        className={styles.floor}
        style={{ '--angle': `${angle}deg` } as CSSProperties}
      >
        <div className={styles.realAxis}>
          <span>실수축</span>
        </div>
        <div className={styles.imaginaryAxis}>
          <span>허수축</span>
        </div>
        <div className={styles.dial} />
        {positions.map(position => (
          <div
            key={position.value}
            className={styles.waypoint}
            style={{
              left: `calc(50% + ${position.x} * var(--unit))`,
              top: `calc(50% - ${position.y} * var(--unit))`,
            }}
          />
        ))}

        <div className={styles.orbit} data-reset={turns === 0}>
          {turns > 0 && <div key={turns} className={styles.trail} />}
          <div className={styles.radius} />
          <div className={styles.rider}>
            {/* Cancel the orbital rotation and the floor tilt to keep the knight upright. */}
            <div className={styles.upright}>
              <div
                className={styles.knight}
                style={{ backgroundPosition: positions[step].facing }}
              />
              {turns > 0 && <div key={turns} className={styles.flare} />}
            </div>
          </div>
        </div>
        <div className={styles.origin}>
          <span>0</span>
        </div>
      </div>
      {positions.map(({ x, y }, index) => (
        <span
          key={index}
          className={styles.label}
          style={{ '--x': x, '--y': y } as CSSProperties}
          data-active={index === step}
        >
          {coordinate({ x, y })}
        </span>
      ))}
    </div>
  );
}

export function ComplexRotationGame() {
  const [turns, setTurns] = useState(0);
  const step = turns % positions.length;
  const current = positions[step];
  const previous = positions[(turns + positions.length - 1) % positions.length];

  return (
    <figure
      id="knight"
      data-unit-activity="성기사의 회전 마법진"
      className={styles.game}
      aria-label="성기사의 회전 마법진"
    >
      <figcaption className={styles.header}>
        <span className={styles.gameTitle}>
          <Shield size={19} aria-hidden="true" />
          성기사의 회전 마법진
        </span>
        <span className={styles.rule}>원점 중심 · 반시계 방향</span>
      </figcaption>

      <Citadel turns={turns} />

      <div className={styles.panel}>
        <div className={styles.readout} aria-live="polite" aria-atomic="true">
          <div className={styles.readoutLabel}>
            현재 좌표{' '}
            <span>
              {turns}회 · {turns * 90}°
            </span>
          </div>
          <div className={styles.current}>
            <strong>{coordinate(current)}</strong>
            <span>{current.value}</span>
          </div>
        </div>

        <div className={styles.lesson}>
          <span className={styles.formula}>(x, y) → (−y, x)</span>
          <p>
            {turns === 0
              ? '네 번 회전하면 출발점으로 돌아와요.'
              : step === 0
                ? `${turns / 4}바퀴 돌아 출발점에 도착!`
                : `${coordinate(previous)} → ${coordinate(current)}`}
          </p>
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            className={styles.rotate}
            onClick={() => setTurns(count => count + 1)}
          >
            <RotateCcw size={19} aria-hidden="true" />
            <span className={styles.power}>×i</span>
            <span>90° 회전</span>
          </button>
          <button
            type="button"
            className={styles.reset}
            onClick={() => setTurns(0)}
            aria-label="처음 위치로 돌아가기"
            title="처음 위치로 돌아가기"
          >
            <Undo2 size={19} aria-hidden="true" />
          </button>
        </div>
      </div>
    </figure>
  );
}
