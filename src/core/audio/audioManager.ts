import type { LevelAudio } from '../levels/types';
import { useProgressStore } from '../progress/store';

let activeAudio: HTMLAudioElement | null = null;

function resolveMediaPath(src: string): string {
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  const clean = src.replace(/^\/+/, '');
  return `./${clean}`;
}

export const audioManager: LevelAudio = {
  playVoice(src, opts) {
    audioManager.stopVoice();
    if (typeof window === 'undefined') return;

    const audio = new Audio(resolveMediaPath(src));
    audio.muted = useProgressStore.getState().muted;
    activeAudio = audio;

    const handleEnded = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
      opts?.onEnded?.();
    };

    audio.addEventListener('ended', handleEnded, { once: true });
    audio.addEventListener(
      'error',
      () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
      },
      { once: true }
    );

    void audio.play().catch(() => {
      // Autoplay blocked or missing file in dev; caller UI keeps transcript/controls
    });
  },
  stopVoice() {
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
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
