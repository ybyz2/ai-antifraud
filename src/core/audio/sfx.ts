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
