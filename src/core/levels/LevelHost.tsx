import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Navigate, useParams } from 'react-router';
import { getAllLevels, getLevelById, getNextLevel } from './registry';
import type { LevelApi, LevelDefinition, LevelProps } from './types';
import { isLevelUnlocked, useProgressStore } from '../progress/store';
import { audioManager, preloadMediaUrls, subscribeAudioState } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { runViewTransition, useIrisNavigate } from '../../ui/transition';
import { levelBackdrop } from '../../ui/levelMedia';
import { Hud } from './Hud';
import { LevelIntro, OutcomeDebrief, TransitionCurtain } from './LevelStages';
import styles from './LevelHost.module.css';

type Phase = 'intro' | 'playing' | 'debrief' | 'transition';

function LoadedLevel({ level, api }: { level: LevelDefinition; api: LevelApi }) {
  const [Comp, setComp] = useState<ComponentType<LevelProps> | null>(null);

  useEffect(() => {
    let cancelled = false;
    void level.load().then((mod) => {
      if (!cancelled) setComp(() => mod.default);
    });
    return () => {
      cancelled = true;
    };
  }, [level]);

  if (!Comp) {
    return (
      <div className={styles.loading}>
        <span className={styles.spinner} aria-hidden="true" />
      </div>
    );
  }

  return <Comp api={api} />;
}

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
  const [whisper, setWhisperState] = useState<string | null>(null);
  const [idleWhisperVisible, setIdleWhisperVisible] = useState(false);
  const [manualWhisper, setManualWhisper] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const notedRef = useRef<string[]>([]);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    return subscribeAudioState((s) => setAudioPlaying(s.playing));
  }, []);

  useEffect(() => {
    return () => {
      audioManager.stopVoice();
      sfx.ringtoneStop();
    };
  }, []);

  // Preload current level assets immediately
  useEffect(() => {
    if (level?.preload) {
      preloadMediaUrls(level.preload);
    }
  }, [level]);

  // Preload next level assets once entering debrief
  const nextLevel = level ? getNextLevel(level.id) : undefined;
  useEffect(() => {
    if (phase === 'debrief' && nextLevel?.preload) {
      preloadMediaUrls(nextLevel.preload);
    }
  }, [phase, nextLevel]);

  // Quiet idle whisper timer (only while playing)
  useEffect(() => {
    if (phase !== 'playing') return;

    let timer: number | null = null;
    const arm = () => {
      setIdleWhisperVisible(false);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdleWhisperVisible(true), 13000);
    };

    timer = window.setTimeout(() => setIdleWhisperVisible(true), 13000);
    window.addEventListener('pointerdown', arm, { passive: true });
    window.addEventListener('keydown', arm, { passive: true });
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener('pointerdown', arm);
      window.removeEventListener('keydown', arm);
    };
  }, [phase, runKey]);

  const noteSignal = useCallback(
    (id: string) => {
      if (!level) return;
      if (!level.signals.some((s) => s.id === id)) return;
      if (notedRef.current.includes(id)) return;
      const next = [...notedRef.current, id];
      notedRef.current = next;
      setNotedSignals(next);
    },
    [level, setNotedSignals]
  );

  const setWhisper = useCallback(
    (text: string | null) => {
      setWhisperState(text);
    },
    [setWhisperState]
  );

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

      saveLevelResult({
        levelId: level.id,
        outcomeId: selectedOutcomeId,
        outcomeKind: outcome.kind,
        notedSignals: notedRef.current,
        totalSignals: level.signals.length,
        durationMs: elapsed,
        completedAt: Date.now(),
      });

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
      setWhisper,
      finish,
      sfx,
      audio: audioManager,
    }),
    [noteSignal, setWhisper, finish]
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
  const backdropSrc = levelBackdrop(level.id);

  const handleStart = () => {
    runViewTransition(() => {
      startTimeRef.current = Date.now();
      setWhisperState(null);
      setIdleWhisperVisible(false);
      setManualWhisper(false);
      setPhase('playing');
    }, 'fade');
  };

  const handleReplay = () => {
    audioManager.stopVoice();
    sfx.ringtoneStop();
    notedRef.current = [];
    runViewTransition(() => {
      setNotedSignals([]);
      setOutcomeId(null);
      setDurationMs(0);
      setWhisperState(null);
      setIdleWhisperVisible(false);
      setManualWhisper(false);
      setRunKey((k) => k + 1);
      startTimeRef.current = Date.now();
      setPhase('playing');
    }, 'fade');
  };

  const activeWhisper = whisper ?? (manualWhisper || idleWhisperVisible ? level.idleWhisper : null);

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
        whisperOpen={Boolean(activeWhisper)}
        onToggleWhisper={() => setManualWhisper((v) => !v)}
        onReplay={phase === 'playing' ? handleReplay : undefined}
      />

      <main className={styles.stage} id="main-content" tabIndex={-1}>
        {phase === 'intro' && <LevelIntro level={level} onStart={handleStart} />}

        {phase === 'playing' && level.device === 'desktop' && (
          <div className={styles.desktopStage}>
            <div className={styles.desktopFrame}>
              <LoadedLevel key={`${level.id}-${runKey}`} level={level} api={api} />
            </div>
            {activeWhisper && (
              <button
                type="button"
                className={styles.desktopWhisper}
                role="status"
                aria-live="polite"
                onClick={() => {
                  setManualWhisper(false);
                  setIdleWhisperVisible(false);
                  setWhisperState(null);
                }}
              >
                <span className={styles.whisperDot} aria-hidden="true" />
                <span>{activeWhisper}</span>
              </button>
            )}
          </div>
        )}

        {phase === 'playing' && level.device === 'phone' && (
          <div className={styles.phoneAsymStage}>
            <div className={styles.phoneCol}>
              <div className={styles.phoneAura} aria-hidden="true" />
              <LoadedLevel key={`${level.id}-${runKey}`} level={level} api={api} />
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

              <div
                className={styles.whisperSlot}
                data-visible={activeWhisper ? 'true' : 'false'}
                aria-live="polite"
              >
                {activeWhisper && <p className={styles.whisperText}>{activeWhisper}</p>}
              </div>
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
