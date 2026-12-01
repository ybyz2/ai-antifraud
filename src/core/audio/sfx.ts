import type { LevelSfx } from '../levels/types';
import { useProgressStore } from '../progress/store';

let audioCtx: AudioContext | null = null;
let ringTimer: number | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio(): void {
  ensureContext();
}

function isMuted(): boolean {
  return useProgressStore.getState().muted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0
): void {
  if (isMuted()) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx: LevelSfx = {
  pop() {
    playTone(540, 0.07, 'triangle', 0.07);
    playTone(760, 0.06, 'sine', 0.05, 0.03);
  },
  notify() {
    playTone(784, 0.09, 'sine', 0.07);
    playTone(1046.5, 0.14, 'sine', 0.06, 0.07);
  },
  ringtoneStart() {
    sfx.ringtoneStop();
    const ringBurst = () => {
      if (isMuted()) return;
      playTone(659.25, 0.14, 'sine', 0.07, 0);
      playTone(523.25, 0.14, 'sine', 0.07, 0.16);
      playTone(659.25, 0.14, 'sine', 0.07, 0.34);
      playTone(523.25, 0.18, 'sine', 0.07, 0.5);
    };
    ringBurst();
    ringTimer = window.setInterval(ringBurst, 1800);
  },
  ringtoneStop() {
    if (ringTimer !== null) {
      window.clearInterval(ringTimer);
      ringTimer = null;
    }
  },
  success() {
    playTone(523.25, 0.12, 'triangle', 0.08, 0);
    playTone(659.25, 0.12, 'triangle', 0.08, 0.09);
    playTone(783.99, 0.24, 'triangle', 0.09, 0.18);
  },
  fail() {
    playTone(260, 0.18, 'sawtooth', 0.06, 0);
    playTone(185, 0.32, 'sawtooth', 0.07, 0.14);
  },
  glitch() {
    if (isMuted()) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  },
  typing() {
    playTone(880 + Math.random() * 220, 0.025, 'square', 0.018);
  },
};

const DTMF: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
  '*': [941, 1209], '0': [941, 1336], '#': [941, 1477],
};

/** 额外的趣味音效：成就、暗印、点击、拨号音等。全部用 WebAudio 即时合成，无需额外资源。 */
export const fx = {
  pop: () => sfx.pop(),
  glitch: () => sfx.glitch(),
  notify: () => sfx.notify(),
  success: () => sfx.success(),
  fail: () => sfx.fail(),
  /** 很轻的点按声，用于装饰性交互 */
  tick() {
    playTone(1400 + Math.random() * 300, 0.03, 'triangle', 0.025);
  },
  /** 成就解锁：上行琶音 */
  achievement() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.18, 'triangle', 0.06, i * 0.07));
    playTone(1567.98, 0.4, 'sine', 0.035, 0.3);
  },
  /** 暗印：带一点神秘感的五度叠音 */
  seal() {
    playTone(392, 0.5, 'sine', 0.06, 0);
    playTone(587.33, 0.5, 'sine', 0.05, 0.08);
    playTone(783.99, 0.7, 'triangle', 0.045, 0.18);
    playTone(1174.66, 0.6, 'sine', 0.03, 0.32);
  },
  /** 轻提示 */
  whisper() {
    playTone(880, 0.06, 'sine', 0.035);
  },
  /** 爱心 / 金币 */
  coin() {
    playTone(987.77, 0.05, 'square', 0.025);
    playTone(1318.51, 0.12, 'square', 0.025, 0.05);
  },
  /** 转场呼啸 */
  whoosh() {
    if (isMuted()) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const dur = 0.5;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(300, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2600, ctx.currentTime + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  },
  /** 印章砸下 */
  thud() {
    playTone(110, 0.22, 'sine', 0.12);
    playTone(70, 0.3, 'triangle', 0.08, 0.02);
  },
  /** 电话拨号音 */
  dtmf(key: string) {
    const pair = DTMF[key];
    if (!pair) return;
    playTone(pair[0], 0.14, 'sine', 0.05);
    playTone(pair[1], 0.14, 'sine', 0.05);
  },
  /** 警笛 */
  siren() {
    for (let i = 0; i < 4; i += 1) {
      playTone(960, 0.22, 'sawtooth', 0.025, i * 0.44);
      playTone(720, 0.22, 'sawtooth', 0.025, i * 0.44 + 0.22);
    }
  },
};
