import { useEffect, useMemo, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { ArrowRight, Lock, RotateCcw } from 'lucide-react';
import { getAllLevels } from '../../core/levels/registry';
import type { LevelDefinition } from '../../core/levels/types';
import {
  areAllLevelsCompleted,
  getNextPlayableLevelId,
  useProgressStore,
} from '../../core/progress/store';
import { unlockAudio } from '../../core/audio/sfx';
import { Button } from '../../ui/Button';
import { SoundToggle } from '../../ui/SoundToggle';
import { useClock, useMagnetic } from '../../ui/hooks';
import { useIrisNavigate } from '../../ui/transition';
import { levelBackdrop } from '../../ui/levelMedia';
import { ParticleWordmark } from './ParticleWordmark';
import { OpticalLoupeStage } from './OpticalLoupeStage';
import styles from './LandingPage.module.css';

export function LandingPage() {
  const go = useIrisNavigate();
  const levels = getAllLevels();
  const results = useProgressStore((s) => s.results);
  const override = useProgressStore((s) => s.casesUnlockedOverride);
  const resetAll = useProgressStore((s) => s.resetAll);
  const clock = useClock();
  const magnetRef = useMagnetic<HTMLSpanElement>(0.28);

  const [hovered, setHovered] = useState<LevelDefinition | null>(null);

  const done = levels.filter((l) => Boolean(results[l.id])).length;
  const allDone = areAllLevelsCompleted(levels, results, override);
  const finishedAll = done >= levels.length && levels.length > 0;
  const nextId = getNextPlayableLevelId(levels, results) ?? levels[0]?.id;

  const isUnlocked = (lvl: LevelDefinition, idx: number) =>
    override || idx === 0 || Boolean(results[lvl.id]) || Boolean(results[levels[idx - 1]?.id]);

  const primaryLabel = finishedAll ? '查看报告' : done > 0 ? '继续' : '开始';

  const start = (origin?: ReactMouseEvent | Element | null) => {
    unlockAudio();
    if (finishedAll) go('/result', origin);
    else if (nextId) go(`/play/${nextId}`, origin);
  };

  const restart = (e: ReactMouseEvent) => {
    unlockAudio();
    resetAll();
    if (levels[0]) go(`/play/${levels[0].id}`, e);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|BUTTON|A)$/.test(t.tagName) && e.key === 'Enter') return;
      if (e.key === 'Enter') {
        e.preventDefault();
        start(document.querySelector(`.${styles.ctaMagnet}`));
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= levels.length) {
        const idx = n - 1;
        const lvl = levels[idx];
        if (lvl && isUnlocked(lvl, idx)) {
          unlockAudio();
          go(`/play/${lvl.id}`, document.querySelector(`[data-act="${lvl.id}"]`));
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const backdrops = useMemo(
    () => levels.map((l) => ({ id: l.id, src: levelBackdrop(l.id) })),
    [levels]
  );

  return (
    <div className={styles.page}>
      {/* ── landing-only ambience & subtle film grain ── */}
      <div className={styles.ambient} aria-hidden="true">
        {backdrops.map((b) => (
          <div
            key={b.id}
            className={styles.backdrop}
            data-active={hovered?.id === b.id ? 'true' : 'false'}
            style={{ backgroundImage: `url(${b.src})` }}
          />
        ))}
        <div className={styles.glow} />
        <div className={styles.grain} />
      </div>

      {/* ── top bar ── */}
      <header className={styles.top}>
        <div className={styles.brand}>
          <span className={styles.brandDot} aria-hidden="true" />
          <span className={styles.brandMono}>AI ILLUSION</span>
          <span className={styles.brandSep} aria-hidden="true" />
          <span className={styles.brandMono} data-dim="true">
            {clock}
          </span>
        </div>

        <div className={styles.topRight}>
          <SoundToggle />
          <button
            type="button"
            className={styles.archiveBtn}
            disabled={!allDone}
            data-cursor-label={allDone ? undefined : '通关解锁'}
            onClick={(e) => go('/cases', e)}
          >
            {!allDone && <Lock size={12} aria-hidden="true" />}
            <span>档案</span>
            {allDone && <span className={styles.archiveCount}>16</span>}
          </button>
        </div>
      </header>

      {/* ── hero ── */}
      <main className={styles.main} id="main-content" tabIndex={-1}>
        <section className={styles.hero}>
          <div className={styles.wordmark}>
            <h1 className="visually-hidden">AI 幻局</h1>
            <ParticleWordmark />
          </div>

          <div className={styles.ctaRow}>
            <span ref={magnetRef} className={styles.ctaMagnet}>
              <Button size="lg" kbd="↵" className={styles.cta} onClick={(e) => start(e)}>
                <span>{primaryLabel}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </span>

            {done > 0 && (
              <Button variant="ghost" size="lg" onClick={restart}>
                <RotateCcw size={15} aria-hidden="true" />
                <span>重来</span>
              </Button>
            )}

            {done > 0 && (
              <span className={styles.progressNote}>
                <b>{done}</b>/{levels.length}
              </span>
            )}
          </div>
        </section>

        <section className={styles.stage} aria-label="光学透视展台">
          <OpticalLoupeStage />
        </section>
      </main>

      {/* ── serene 7-act rail ── */}
      <nav className={styles.rail} aria-label="七幕">
        <div className={styles.railTrack} aria-hidden="true">
          <span
            className={styles.railFill}
            style={{ width: `${(done / Math.max(1, levels.length)) * 100}%` }}
          />
        </div>

        <ol className={styles.acts}>
          {levels.map((lvl, idx) => {
            const res = results[lvl.id];
            const unlocked = isUnlocked(lvl, idx);
            const isNext = !res && lvl.id === nextId;
            const state = res ? res.outcomeKind : isNext ? 'next' : unlocked ? 'open' : 'locked';
            const stamp = res ? lvl.outcomes[res.outcomeId]?.stamp : undefined;

            return (
              <li key={lvl.id} className={styles.actItem}>
                <button
                  type="button"
                  data-act={lvl.id}
                  className={styles.act}
                  data-state={state}
                  disabled={!unlocked}
                  data-cursor-label={unlocked ? undefined : '未解锁'}
                  onMouseEnter={() => setHovered(lvl)}
                  onFocus={() => setHovered(lvl)}
                  onMouseLeave={() => setHovered(null)}
                  onBlur={() => setHovered(null)}
                  onClick={(e) => {
                    unlockAudio();
                    go(`/play/${lvl.id}`, e);
                  }}
                  aria-label={`第 ${lvl.order} 幕 ${lvl.title}${stamp ? ` · ${stamp}` : ''}`}
                >
                  <span className={styles.actTop}>
                    <span className={styles.actNum}>{String(lvl.order).padStart(2, '0')}</span>
                    {stamp && <span className={styles.actStamp}>{stamp}</span>}
                    {state === 'locked' && (
                      <Lock size={10} className={styles.actLock} aria-hidden="true" />
                    )}
                  </span>
                  <span className={styles.actTitle}>{lvl.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
