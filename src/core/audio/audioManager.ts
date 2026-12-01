import type { LevelAudio } from '../levels/types';
import { useProgressStore } from '../progress/store';

type AudioListener = (state: { playing: boolean; src: string | null }) => void;

const VOICE_PLAYBACK_RATE = 1.5;

let activeAudio: HTMLAudioElement | null = null;
let activeSrc: string | null = null;
const listeners = new Set<AudioListener>();

function emitState() {
  const snapshot = { playing: Boolean(activeAudio), src: activeSrc };
  for (const fn of listeners) {
    fn(snapshot);
  }
}

export function subscribeAudioState(fn: AudioListener): () => void {
  listeners.add(fn);
  fn({ playing: Boolean(activeAudio), src: activeSrc });
  return () => {
    listeners.delete(fn);
  };
}

function resolveMediaPath(src: string): string {
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  const clean = src.replace(/^\/+/, '');
  return `./${clean}`;
}

function applyVoiceRate(audio: HTMLAudioElement) {
  audio.playbackRate = VOICE_PLAYBACK_RATE;
  const extended = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  extended.preservesPitch = true;
  extended.webkitPreservesPitch = true;
}

export const audioManager: LevelAudio = {
  playVoice(src, opts) {
    audioManager.stopVoice();
    if (typeof window === 'undefined') return;

    const { muted } = useProgressStore.getState();
    const audio = new Audio(resolveMediaPath(src));
    audio.muted = muted;
    applyVoiceRate(audio);

    activeAudio = audio;
    activeSrc = src;
    emitState();

    const cleanup = () => {
      if (activeAudio === audio) {
        activeAudio = null;
        activeSrc = null;
        emitState();
      }
    };

    audio.addEventListener(
      'ended',
      () => {
        cleanup();
        opts?.onEnded?.();
      },
      { once: true }
    );
    audio.addEventListener('error', cleanup, { once: true });

    void audio.play().catch(() => {
      cleanup();
    });
  },
  stopVoice() {
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
      activeSrc = null;
      emitState();
    }
  },
};

export function syncAudioMuteState(muted: boolean): void {
  if (activeAudio) {
    activeAudio.muted = muted;
  }
}

export function preloadMediaUrls(urls: string[] = []): void {
  if (typeof window === 'undefined') return;
  for (const raw of urls) {
    const url = resolveMediaPath(raw);
    if (/\.(mp3|wav|ogg)$/i.test(url)) {
      const a = new Audio();
      a.preload = 'auto';
      a.src = url;
    } else if (/\.(mp4|webm)$/i.test(url)) {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = url;
      document.head.appendChild(link);
    } else {
      const img = new Image();
      img.src = url;
    }
  }
}
