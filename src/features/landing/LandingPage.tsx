import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { BookOpen, Lock, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { getAllLevels } from '../../core/levels/registry';
import {
  areAllLevelsCompleted,
  getNextPlayableLevelId,
  useProgressStore,
} from '../../core/progress/store';
import { syncAudioMuteState } from '../../core/audio/audioManager';
import { unlockAudio } from '../../core/audio/sfx';
import { DemoPanel } from '../../core/demo/DemoPanel';
import { Button } from '../../ui/Button';
import { ParticleWordmark } from './ParticleWordmark';
import styles from './LandingPage.module.css';

export function LandingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const levels = getAllLevels();
  const results = useProgressStore((s) => s.results);
  const muted = useProgressStore((s) => s.muted);
  const casesUnlockedOverride = useProgressStore((s) => s.casesUnlockedOverride);
  const toggleMuted = useProgressStore((s) => s.toggleMuted);
  const resetAll = useProgressStore((s) => s.resetAll);

  const [demoOpen, setDemoOpen] = useState(() => searchParams.get('demo') === '1');
  const isDemoOpen = demoOpen || searchParams.get('demo') === '1';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDemoOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const hasProgress = Object.keys(results).length > 0;
  const allCompleted = areAllLevelsCompleted(levels, results, casesUnlockedOverride);
  const nextId = getNextPlayableLevelId(levels, results) ?? levels[0]?.id;

  const handlePrimary = () => {
    unlockAudio();
    if (allCompleted && Object.keys(results).length >= levels.length && levels.length > 0) {
      navigate('/result');
      return;
    }
    if (nextId) {
      navigate(`/play/${nextId}`);
    }
  };

  const handleRestart = () => {
    unlockAudio();
    resetAll();
    const firstId = levels[0]?.id;
    if (firstId) navigate(`/play/${firstId}`);
  };

  const handleToggleMute = () => {
    unlockAudio();
    const next = !muted;
    toggleMuted();
    syncAudioMuteState(next);
  };

  const closeDemo = () => {
    setDemoOpen(false);
    if (searchParams.has('demo')) {
      searchParams.delete('demo');
      setSearchParams(searchParams, { replace: true });
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.heroCanvas} aria-hidden="true">
        <ParticleWordmark />
      </div>

      <header className={styles.topBar}>
        <span className={styles.enMark}>AI ILLUSION</span>
        <button
          type="button"
          className={styles.soundBtn}
          aria-label={muted ? '开启声音' : '静音'}
          aria-pressed={muted}
          onClick={handleToggleMute}
        >
          {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
        </button>
      </header>

      <main className={styles.centerContent} id="main-content" tabIndex={-1}>
        <h1 className="visually-hidden">AI 幻局 · AI 时代新型诈骗与网络攻击情景交互体验站</h1>

        <div className={styles.controls}>
          <Button size="lg" onClick={handlePrimary}>
            <Play size={17} aria-hidden="true" />
            {allCompleted && Object.keys(results).length >= levels.length
              ? '查看结算'
              : hasProgress
                ? '继续体验'
                : '开始体验'}
          </Button>

          {hasProgress && (
            <Button variant="secondary" size="lg" onClick={handleRestart}>
              <RotateCcw size={16} aria-hidden="true" />
              重新开始
            </Button>
          )}

          <Button
            variant="secondary"
            size="lg"
            disabled={!allCompleted}
            aria-disabled={!allCompleted}
            onClick={() => {
              unlockAudio();
              if (allCompleted) navigate('/cases');
            }}
            title={allCompleted ? '进入案例库' : '完成全部 7 关后解锁'}
          >
            {allCompleted ? (
              <BookOpen size={16} aria-hidden="true" />
            ) : (
              <Lock size={16} aria-hidden="true" />
            )}
            案例库
          </Button>
        </div>
      </main>

      <footer className={styles.footer}>
        湖北大学第三届“创艺杯”网页设计大赛参赛作品
      </footer>

      <DemoPanel open={isDemoOpen} onClose={closeDemo} />
    </div>
  );
}
