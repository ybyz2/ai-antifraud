import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ArrowRight, Lock } from 'lucide-react';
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
  const [splitPct, setSplitPct] = useState(54);
  const stageRef = useRef<HTMLDivElement | null>(null);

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

  const completedCount = levels.filter((l) => Boolean(results[l.id])).length;
  const hasProgress = completedCount > 0;
  const allCompleted = areAllLevelsCompleted(levels, results, casesUnlockedOverride);
  const nextId = getNextPlayableLevelId(levels, results) ?? levels[0]?.id;

  const handlePrimary = () => {
    unlockAudio();
    if (allCompleted && completedCount >= levels.length && levels.length > 0) {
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

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const raw = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(18, Math.min(82, raw)));
  };

  return (
    <div
      ref={stageRef}
      className={styles.page}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSplitPct(54)}
    >
      <header className={styles.topBar}>
        <span className={styles.enMark}>AI ILLUSION</span>
        <button
          type="button"
          className={styles.textToggle}
          aria-pressed={muted}
          onClick={handleToggleMute}
        >
          {muted ? '声音关' : '声音开'}
        </button>
      </header>

      <main className={styles.main} id="main-content" tabIndex={-1}>
        <div
          className={styles.opticalAxis}
          style={{ left: `${splitPct}%` }}
          aria-hidden="true"
        />

        <section className={styles.heroCol}>
          <div className={styles.titleBlock}>
            <h1 className="visually-hidden">AI 幻局</h1>
            <ParticleWordmark />
          </div>

          <div className={styles.controls}>
            <Button size="lg" onClick={handlePrimary}>
              <span>
                {allCompleted && completedCount >= levels.length
                  ? '看结果'
                  : hasProgress
                    ? '继续'
                    : '开始'}
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </Button>

            {hasProgress && (
              <Button variant="secondary" size="lg" onClick={handleRestart}>
                重头再来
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
              title={allCompleted ? '案例库' : '通关后解锁'}
            >
              {!allCompleted && <Lock size={14} aria-hidden="true" />}
              <span>案例库</span>
            </Button>
          </div>
        </section>

        <aside className={styles.indexCol} aria-label="关卡目录">
          <ol className={styles.chapterList}>
            {levels.map((level) => {
              const done = Boolean(results[level.id]);
              const isNext = level.id === nextId && !done;
              const unlocked = done || isNext || casesUnlockedOverride;

              return (
                <li
                  key={level.id}
                  className={styles.chapterItem}
                  data-state={done ? 'done' : isNext ? 'next' : 'locked'}
                >
                  <button
                    type="button"
                    className={styles.chapterBtn}
                    disabled={!unlocked}
                    onClick={() => {
                      unlockAudio();
                      navigate(`/play/${level.id}`);
                    }}
                  >
                    <span className={styles.chapterNum}>
                      {String(level.order).padStart(2, '0')}
                    </span>
                    <span className={styles.chapterTitle}>{level.title}</span>
                    <span className={styles.chapterDot} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </main>

      <footer className={styles.footer}>
        <span>湖北大学第三届“创艺杯”网页设计大赛</span>
        <span className={styles.progressCount}>
          {String(completedCount).padStart(2, '0')} / {String(levels.length || 7).padStart(2, '0')}
        </span>
      </footer>

      <DemoPanel open={isDemoOpen} onClose={closeDemo} />
    </div>
  );
}
