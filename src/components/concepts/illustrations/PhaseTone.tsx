'use client';
import { useState, useEffect, useRef } from 'react';
import styles from './ReadingLab.module.css';
export function PhaseTone({ degrees }: { degrees: number }) {
  const audio = useRef<AudioContext | null>(null);
  const gain = useRef<GainNode | null>(null);
  const [playing, setPlaying] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  // sin(x)+sin(x+θ) has amplitude 2 cos(θ/2). Keep the sample quiet.
  const amplitude =
    degrees === 180 ? 0 : 0.038 * Math.cos((degrees * Math.PI) / 360);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    []
  );
  useEffect(() => {
    if (audio.current && gain.current)
      gain.current.gain.setTargetAtTime(
        amplitude,
        audio.current.currentTime,
        0.015
      );
  }, [amplitude]);
  function play() {
    if (!window.AudioContext) {
      setUnsupported(true);
      return;
    }
    const context = (audio.current ??= new AudioContext());
    void context.resume();
    const tone = context.createOscillator();
    const volume = context.createGain();
    const envelope = context.createGain();
    gain.current = volume;
    const now = context.currentTime;
    tone.frequency.value = 330;
    volume.gain.value = amplitude;
    envelope.gain
      .setValueAtTime(0, now)
      .linearRampToValueAtTime(1, now + 0.025)
      .setValueAtTime(1, now + 3.9)
      .linearRampToValueAtTime(0, now + 4);
    tone.connect(volume).connect(envelope).connect(context.destination);
    tone.onended = () => {
      tone.disconnect();
      volume.disconnect();
      envelope.disconnect();
      gain.current = null;
      setPlaying(false);
    };
    setPlaying(true);
    tone.start();
    tone.stop(now + 4);
  }
  return (
    <button
      type="button"
      className={styles.add}
      disabled={playing || unsupported}
      onClick={play}
    >
      {unsupported
        ? '소리 재생 미지원'
        : playing
          ? degrees === 180
            ? '상쇄되어 무음이에요'
            : '재생 중 · 위상을 바꿔 보세요'
          : '합성음 4초 듣기'}
    </button>
  );
}
