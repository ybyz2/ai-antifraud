import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { getAllLevels, getLevelById, getNextLevel } from './registry';
import type { ClueDef, LevelApi, LevelDefinition, LevelProps } from './types';
import { isLevelUnlocked, useProgressStore } from '../progress/store';
import { audioManager } from '../audio/audioManager';
import { sfx } from '../audio/sfx';
import { ClueContext } from '../clues/ClueContext';
import { ClueToast } from '../clues/ClueToast';
import { useIdleHint } from '../clues/useIdleHint';
import { Hud } from './Hud';
import { LevelIntro } from './LevelIntro';
import { OutcomeReveal } from './OutcomeReveal';
import { Debrief } from './Debrief';
import { Transition } from './Transition';
import styles from './LevelHost.module.css';

type Phase = 'intro' | 'playing' | 'outcome' | 'debrief' | 'transition';

function LoadedLevel({
  level,
  api,
}: {
  level: LevelDefinition;
  api: LevelApi;
}) {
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
        <span>正在加载情景…</span>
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
  const navigate = useNavigate();
  const levels = getAllLevels();
  const level = getLevelById(levelId);
  const results = useProgressStore((s) => s.results);
  const casesUnlockedOverride = useProgressStore((s) => s.casesUnlockedOverride);
  const saveLevelResult = useProgressStore((s) => s.saveLevelResult);

  const [phase, setPhase] = useState<Phase>('intro');
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [outcomeId, setOutcomeId] = useState<string | null>(null);
  const [toastClue, setToastClue] = useState<ClueDef | null>(null);
  const [runKey, setRunKey] = useState(0);

  const foundIdsRef = useRef<string[]>([]);
  const startTimeRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      audioManager.stopVoice();
      sfx.ringtoneStop();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const markClue = useCallback(
    (id: string) => {
      if (!level) return;
      const clueDef = level.clues.find((c) => c.id === id);
      if (!clueDef) return;
      if (foundIdsRef.current.includes(id)) return;

      const next = [...foundIdsRef.current, id];
      foundIdsRef.current = next;
      setFoundIds(next);

      sfx.pop();
      setToastClue(clueDef);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastClue(null);
      }, 4000);
    },
    [level]
  );

  const finish = useCallback(
    (selectedOutcomeId: string) => {
      if (!level) return;
      const outcome = level.outcomes[selectedOutcomeId];
      if (!outcome) return;

      audioManager.stopVoice();
      sfx.ringtoneStop();
      if (outcome.kind === 'safe') sfx.success();
      else if (outcome.kind === 'scammed') sfx.fail();
      else sfx.notify();

      const currentFound = foundIdsRef.current;
      saveLevelResult({
        levelId: level.id,
        outcomeId: selectedOutcomeId,
        outcomeKind: outcome.kind,
        foundClueIds: currentFound,
        totalClues: level.clues.length,
        durationMs: Math.max(0, Date.now() - startTimeRef.current),
        completedAt: Date.now(),
      });

      setOutcomeId(selectedOutcomeId);
      setPhase('outcome');
    },
    [level, saveLevelResult]
  );

  const hintActive = useIdleHint(
    foundIds.length,
    level?.clues.length ?? 5,
    phase === 'playing' ? 12000 : 9999999
  );

  const api: LevelApi = useMemo(
    () => ({
      markClue,
      finish,
      isClueFound: (id: string) => foundIds.includes(id),
      foundClueIds: foundIds,
      sfx,
      audio: audioManager,
    }),
    [markClue, finish, foundIds]
  );

  if (!level) {
    const first = levels[0];
    return <Navigate to={first ? `/play/${first.id}` : '/'} replace />;
  }

  if (!isLevelUnlocked(levels, level.id, results, casesUnlockedOverride)) {
    const fallback = levels.find((l) => !results[l.id]) ?? levels[0];
    return <Navigate to={fallback ? `/play/${fallback.id}` : '/'} replace />;
  }

  const nextLevel = getNextLevel(level.id);
  const outcome = outcomeId ? level.outcomes[outcomeId] : undefined;

  const handleStart = () => {
    startTimeRef.current = Date.now();
    setPhase('playing');
  };

  const handleReplay = () => {
    foundIdsRef.current = [];
    setFoundIds([]);
    setOutcomeId(null);
    setToastClue(null);
    setRunKey((k) => k + 1);
    startTimeRef.current = Date.now();
    setPhase('playing');
  };

  const handleTransitionDone = () => {
    if (nextLevel) {
      navigate(`/play/${nextLevel.id}`);
    } else {
      navigate('/result');
    }
  };

  return (
    <ClueContext.Provider
      value={{
        clues: level.clues,
        foundIds,
        hintActive: phase === 'playing' && hintActive,
        onMarkClue: markClue,
      }}
    >
      <div className={styles.host}>
        {level.backdrop && phase === 'playing' && (
          <div
            className={styles.backdrop}
            style={{ backgroundImage: `url(./${level.backdrop.replace(/^\/+/, '')})` }}
            aria-hidden="true"
          />
        )}

        <Hud
          currentLevelId={level.id}
          foundCount={foundIds.length}
          totalClues={level.clues.length}
        />

        <ClueToast clue={toastClue} />

        <main className={styles.stage} id="main-content" tabIndex={-1}>
          {phase === 'intro' && <LevelIntro level={level} onStart={handleStart} />}

          {phase === 'playing' && (
            <LoadedLevel key={`${level.id}-${runKey}`} level={level} api={api} />
          )}

          {phase === 'outcome' && outcome && (
            <OutcomeReveal outcome={outcome} onNext={() => setPhase('debrief')} />
          )}

          {phase === 'debrief' && outcome && (
            <Debrief
              level={level}
              nextLevel={nextLevel}
              outcome={outcome}
              foundClueIds={foundIds}
              onReplay={handleReplay}
              onContinue={() => setPhase('transition')}
            />
          )}

          {phase === 'transition' && (
            <Transition text={level.transition} onDone={handleTransitionDone} />
          )}
        </main>
      </div>
    </ClueContext.Provider>
  );
}
