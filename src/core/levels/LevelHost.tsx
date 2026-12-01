import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Navigate, useParams } from 'react-router';
import { getAllLevels, getLevelById, getNextLevel } from './registry';
import type { CoachOptions, CoachTone, LevelApi, LevelProps } from './types';
import { isLevelUnlocked, useProgressStore } from '../progress/store';
import { audioManager, preloadMediaUrls, subscribeAudioState } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { runViewTransition, useIrisNavigate } from '../../ui/transition';
import { Hud } from './Hud';
import { LevelIntro, OutcomeDebrief, TransitionCurtain } from './LevelStages';
import { ClueLayer, ClueNotebook, type ClueCard } from './ClueLayer';
import { fx } from '../audio/sfx';
import { achievementsForResult } from '../fun/rules';
import { fun, useFunStore } from '../fun/store';
import styles from './LevelHost.module.css';

type Phase = 'intro' | 'playing' | 'debrief' | 'transition';

export function LevelHost() {
  const { levelId } = useParams<{ levelId: string }>();
  return <LevelHostInner key={levelId ?? 'none'} levelId={levelId} />;
}

function LevelHostInner({ levelId }: { levelId: string | undefined }) {
  const go = useIrisNavigate();
  const levels = getAllLevels();
  const level = getLevelById(levelId);
  const results = useProgressStore((s) => s.results);
  const casesUnlockedOverride = useProgressStore((s) => s.casesUnlockedOverride);
  const saveLevelResult = useProgressStore((s) => s.saveLevelResult);

  const [phase, setPhase] = useState<Phase>('intro');
  const [outcomeId, setOutcomeId] = useState<string | null>(null);
  const [durationMs, setDurationMs] = useState(0);
  const [notedSignals, setNotedSignals] = useState<string[]>([]);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [LevelComp, setLevelComp] = useState<ComponentType<LevelProps> | null>(null);

  const [clueCards, setClueCards] = useState<ClueCard[]>([]);
  const [coachLog, setCoachLog] = useState<Array<{ key: string; text: string; tone: CoachTone }>>([]);
  const [notebookOpen, setNotebookOpen] = useState(false);

  const notedRef = useRef<string[]>([]);
  const coachKeysRef = useRef<Set<string>>(new Set());
  const startTimeRef = useRef<number>(0);
  const phaseRef = useRef<Phase>('intro');
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === 'n' || e.key === 'N') setNotebookOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const dismissCard = useCallback((key: string) => {
    setClueCards((prev) => prev.filter((c) => c.key !== key));
  }, [setClueCards]);

  useEffect(() => {
    if (!level) return;
    let cancelled = false;
    void level.load().then((mod) => {
      if (!cancelled) setLevelComp(() => mod.default);
    });
    return () => {
      cancelled = true;
    };
  }, [level]);

  useEffect(() => {
    return subscribeAudioState((s) => setAudioPlaying(s.playing));
  }, []);

  useEffect(() => {
    return () => {
      audioManager.stopVoice();
      sfx.ringtoneStop();
    };
  }, []);

  useEffect(() => {
    if (level) {
      preloadMediaUrls([level.backdrop, ...(level.preload ?? [])]);
    }
  }, [level]);

  const nextLevel = level ? getNextLevel(level.id) : undefined;
  useEffect(() => {
    if (phase === 'debrief' && nextLevel) {
      preloadMediaUrls([nextLevel.backdrop, ...(nextLevel.preload ?? [])]);
    }
  }, [phase, nextLevel]);

  const noteSignal = useCallback(
    (id: string) => {
      if (!level) return;
      if (!level.signals.some((s) => s.id === id)) return;
      if (notedRef.current.includes(id)) return;
      const next = [...notedRef.current, id];
      notedRef.current = next;
      setNotedSignals(next);
      const sig = level.signals.find((s) => s.id === id);
      if (sig && phaseRef.current === 'playing') {
        fx.seal();
        setClueCards((prev) => [
          ...prev.slice(-2),
          {
            key: `clue-${id}`,
            kind: 'clue',
            tone: 'good',
            title: sig.label,
            text: sig.tip,
            index: next.length,
            total: level.signals.length,
          },
        ]);
      }
    },
    [level, setNotedSignals, setClueCards]
  );

  const coach = useCallback((text: string, opts: CoachOptions = {}) => {
    if (phaseRef.current !== 'playing') return;
    const key = opts.key ?? text;
    if (coachKeysRef.current.has(key)) return;
    coachKeysRef.current.add(key);
    const tone = opts.tone ?? 'tip';
    const title = opts.title ?? (tone === 'warn' ? '先别急' : tone === 'good' ? '做得好' : '小提示');
    fx.whisper();
    setClueCards((prev) => [...prev.slice(-2), { key: `coach-${key}`, kind: 'coach', tone, title, text }]);
    setCoachLog((prev) => [...prev, { key, text, tone }]);
  }, [setClueCards, setCoachLog]);

  const finish = useCallback(
    (selectedOutcomeId: string) => {
      if (!level) return;
      const outcome = level.outcomes[selectedOutcomeId];
      if (!outcome) return;

      const elapsed = Math.max(0, Date.now() - startTimeRef.current);

      audioManager.stopVoice();
      sfx.ringtoneStop();
      if (outcome.kind === 'sharp') sfx.success();
      else if (outcome.kind === 'scammed') sfx.fail();
      else sfx.notify();

      const result = {
        levelId: level.id,
        outcomeId: selectedOutcomeId,
        outcomeKind: outcome.kind,
        notedSignals: notedRef.current,
        totalSignals: level.signals.length,
        durationMs: elapsed,
        completedAt: Date.now(),
      };
      const before = useProgressStore.getState().results;
      saveLevelResult(result);
      const earned = achievementsForResult(level, result, getAllLevels(), before);
      window.setTimeout(() => useFunStore.getState().unlockMany(earned), 900);

      runViewTransition(() => {
        setDurationMs(elapsed);
        setOutcomeId(selectedOutcomeId);
        setPhase('debrief');
      }, 'fade');
    },
    [level, saveLevelResult, setDurationMs, setOutcomeId, setPhase]
  );

  const handleTransitionDone = useCallback(() => {
    if (nextLevel) {
      go(`/play/${nextLevel.id}`, undefined, 'fade');
    } else {
      go('/result', undefined, 'fade');
    }
  }, [go, nextLevel]);

  const api: LevelApi = useMemo(
    () => ({
      noteSignal,
      coach,
      finish,
      sfx,
      audio: audioManager,
    }),
    [noteSignal, coach, finish]
  );

  if (!level) {
    const first = levels[0];
    return <Navigate to={first ? `/play/${first.id}` : '/'} replace />;
  }

  if (!isLevelUnlocked(levels, level.id, results, casesUnlockedOverride)) {
    const fallback = levels.find((l) => !results[l.id]) ?? levels[0];
    return <Navigate to={fallback ? `/play/${fallback.id}` : '/'} replace />;
  }

  const outcome = outcomeId ? level.outcomes[outcomeId] : undefined;
  const backdropSrc = `./${level.backdrop.replace(/^\/+/, '')}`;

  const handleStart = () => {
    runViewTransition(() => {
      startTimeRef.current = Date.now();
      setPhase('playing');
    }, 'fade');
  };

  const handleReplay = () => {
    fun.unlock('replay');
    audioManager.stopVoice();
    sfx.ringtoneStop();
    notedRef.current = [];
    coachKeysRef.current = new Set();
    runViewTransition(() => {
      setNotedSignals([]);
      setCoachLog([]);
      setClueCards([]);
      setOutcomeId(null);
      setDurationMs(0);
      setRunKey((k) => k + 1);
      startTimeRef.current = Date.now();
      setPhase('playing');
    }, 'fade');
  };

  const renderedLevel = LevelComp ? (
    <LevelComp key={`${level.id}-${runKey}`} api={api} />
  ) : (
    <div className={styles.loading}>
      <span className={styles.spinner} aria-hidden="true" />
    </div>
  );

  return (
    <div className={styles.host}>
      <div
        className={styles.ambientBackdrop}
        data-phase={phase}
        style={{ backgroundImage: `url(${backdropSrc})` }}
        aria-hidden="true"
      />
      <div className={styles.ambientVignette} aria-hidden="true" />

      <Hud
        currentLevelId={level.id}
        playing={phase === 'playing'}
        onReplay={phase === 'playing' ? handleReplay : undefined}
        clues={phase === 'playing' ? { found: notedSignals.length, total: level.signals.length, onOpen: () => setNotebookOpen(true) } : undefined}
      />

      {phase === 'playing' && <ClueLayer cards={clueCards} onDismiss={dismissCard} placement={level.device === 'phone' ? 'right' : 'left'} />}
      <ClueNotebook
        open={notebookOpen && phase === 'playing'}
        onClose={() => setNotebookOpen(false)}
        signals={level.signals}
        found={notedSignals}
        coachLog={coachLog}
      />

      <main className={styles.stage} id="main-content" tabIndex={-1}>
        {phase === 'intro' && <LevelIntro level={level} onStart={handleStart} />}

        {phase === 'playing' && level.device === 'desktop' && (
          <div className={styles.desktopStage}>
            <div className={styles.desktopFrame}>{renderedLevel}</div>
          </div>
        )}

        {phase === 'playing' && level.device === 'phone' && (
          <div className={styles.phoneAsymStage}>
            <div className={styles.phoneCol}>
              <div className={styles.phoneAura} aria-hidden="true" />
              {renderedLevel}
            </div>

            <aside className={styles.marginCol} aria-label="幕次信息">
              <div className={styles.marginNum}>{String(level.order).padStart(2, '0')}</div>
              <h2 className={styles.marginTitle}>{level.title}</h2>

              {audioPlaying && (
                <div className={styles.waveBox} aria-label="语音播放中">
                  <div className={styles.waveBars} aria-hidden="true">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <span key={i} />
                    ))}
                  </div>
                  <span className={styles.waveLabel}>VOICE</span>
                </div>
              )}
            </aside>
          </div>
        )}

        {phase === 'debrief' && outcome && (
          <OutcomeDebrief
            level={level}
            totalLevels={levels.length}
            nextLevel={nextLevel}
            outcome={outcome}
            notedSignals={notedSignals}
            durationMs={durationMs}
            onReplay={handleReplay}
            onContinue={() => runViewTransition(() => setPhase('transition'), 'fade')}
          />
        )}

        {phase === 'transition' && (
          <TransitionCurtain text={level.transition} onDone={handleTransitionDone} />
        )}
      </main>
    </div>
  );
}
