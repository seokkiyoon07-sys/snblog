// A short leather snap over two decaying shell resonances. Generated locally,
// so playback never waits on a network request in the middle of the run-up.
export function kickSamples(rate: number, power: number, slow: boolean) {
  const pitch = slow ? 0.73 : 1;
  const out = new Float32Array(Math.ceil((rate * 0.36) / pitch));
  let seed = 314159,
    low = 0;
  for (let i = 0; i < out.length; i++) {
    const t = (i * pitch) / rate;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    low += 0.32 * (noise - low);
    const thump = Math.sin(
      2 * Math.PI * (106 * t + 0.82 * (1 - Math.exp(-142 * t)))
    );
    const body =
      Math.sin(2 * Math.PI * 224 * t) + 0.38 * Math.sin(2 * Math.PI * 399 * t);
    const snap = low * (1.5 * Math.exp(-171 * t) + 0.28 * Math.exp(-22 * t));
    const dry =
      thump * 0.63 * Math.exp(-26 * t) + body * 0.32 * Math.exp(-52 * t) + snap;
    const delayed = out[i - Math.round(0.061 * rate)] || 0;
    out[i] =
      Math.min(1, t * 1400) * Math.tanh(dry) * 0.64 * power + delayed * 0.14;
  }
  return out;
}
export function kickAudio() {
  let ctx: AudioContext | undefined, source: AudioBufferSourceNode | undefined;
  return {
    prepare() {
      if (!window.AudioContext) return;
      try {
        ctx ??= new AudioContext();
        if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      } catch {
        /* Some embedded browsers block Web Audio. */
      }
    },
    play(speed: number, replay: boolean) {
      if (!ctx || ctx.state !== 'running') return;
      const samples = kickSamples(ctx.sampleRate, speed / 94, replay);
      const b = ctx.createBuffer(1, samples.length, ctx.sampleRate);
      b.copyToChannel(samples, 0);
      source = ctx.createBufferSource();
      source.buffer = b;
      source.connect(ctx.destination);
      source.start();
    },
    mute() {
      source?.stop();
    },
    dispose() {
      void ctx?.close();
    },
  };
}
