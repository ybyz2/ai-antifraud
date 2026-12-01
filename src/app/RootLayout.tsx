import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { AudioSplash } from '../ui/AudioSplash';
import { Cursor } from '../ui/Cursor';
import { TabLure } from '../ui/TabLure';
import { FunLayer } from '../ui/FunLayer';
import { useProgressStore } from '../core/progress/store';
import { syncAudioMuteState } from '../core/audio/audioManager';
import { unlockAudio } from '../core/audio/sfx';

const TITLES: Array<[RegExp, string]> = [
  [/^\/play/, 'AI 幻局 - 入局中'],
  [/^\/result/, 'AI 幻局 - 报告'],
  [/^\/cases/, 'AI 幻局 - 档案'],
];

export function RootLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = TITLES.find(([re]) => re.test(pathname))?.[1] ?? 'AI 幻局';
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'm' && e.key !== 'M') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      unlockAudio();
      const { muted, toggleMuted } = useProgressStore.getState();
      toggleMuted();
      syncAudioMuteState(!muted);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Outlet />
      <AudioSplash />
      <Cursor />
      <TabLure />
      <FunLayer />
    </>
  );
}
