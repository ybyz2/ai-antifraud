import type { LevelAudio } from '../levels/types';
import { useProgressStore } from '../progress/store';
import { resolveAssetUrl } from '../utils/assets';

type AudioListener = (state: { playing: boolean; src: string | null }) => void;

const VOICE_PLAYBACK_RATE = 1.5;

let activeAudio: HTMLAudioElement | null = null;
let activeSrc: string | null = null;
const listeners = new Set<AudioListener>();
const preloadedUrls = new Set<string>();

// 单一真源：监听静音状态变化并自动同步正在播放的语音，避免各 UI 组件重复手写同步调用
useProgressStore.subscribe((state, prev) => {
  if (state.muted !== prev.muted && activeAudio) {
    activeAudio.muted = state.muted;
  }
});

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
    const audio = new Audio(resolveAssetUrl(src));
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

/** 去重预加载：图片走低开销 Image，音频/视频走 prefetch 提示，避免重复注入 <link> 或抢占关键带宽 */
export function preloadMediaUrls(urls: string[] = []): void {
  if (typeof window === 'undefined') return;
  for (const raw of urls) {
    const url = resolveAssetUrl(raw);
    if (preloadedUrls.has(url)) continue;
    preloadedUrls.add(url);

    if (/\.(mp3|wav|ogg|mp4|webm)$/i.test(url)) {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = url;
      document.head.appendChild(link);
    } else {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    }
  }
}
