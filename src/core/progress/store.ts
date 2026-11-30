import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LevelDefinition, LevelResult } from '../levels/types';

export type VoiceSpeed = 1.5 | 1.0;

interface ProgressState {
  results: Record<string, LevelResult>;
  muted: boolean;
  voiceSpeed: VoiceSpeed;
  casesUnlockedOverride: boolean;
  saveLevelResult: (result: LevelResult) => void;
  toggleMuted: () => void;
  toggleVoiceSpeed: () => void;
  setCasesUnlockedOverride: (unlocked: boolean) => void;
  fillSampleProgress: (levels: LevelDefinition[]) => void;
  resetAll: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      results: {},
      muted: false,
      voiceSpeed: 1.5,
      casesUnlockedOverride: false,

      saveLevelResult(result) {
        set((state) => ({
          results: {
            ...state.results,
            [result.levelId]: result,
          },
        }));
      },

      toggleMuted() {
        set((state) => ({ muted: !state.muted }));
      },

      toggleVoiceSpeed() {
        set((state) => ({
          voiceSpeed: state.voiceSpeed === 1.5 ? 1.0 : 1.5,
        }));
      },

      setCasesUnlockedOverride(unlocked) {
        set({ casesUnlockedOverride: unlocked });
      },

      fillSampleProgress(levels) {
        const now = Date.now();
        const sampleResults: Record<string, LevelResult> = {};
        levels.forEach((level, idx) => {
          const allOutcomes = Object.values(level.outcomes);
          const sharp = allOutcomes.find((o) => o.kind === 'sharp') ?? allOutcomes[0];
          const cautious = allOutcomes.find((o) => o.kind === 'cautious') ?? sharp;
          const scammed = allOutcomes.find((o) => o.kind === 'scammed') ?? sharp;

          let picked = sharp;
          let notedCount = level.signals.length;
          if (idx === 3) {
            picked = cautious;
            notedCount = Math.max(1, level.signals.length - 1);
          } else if (idx === 6) {
            picked = scammed;
            notedCount = 1;
          }

          sampleResults[level.id] = {
            levelId: level.id,
            outcomeId: picked.id,
            outcomeKind: picked.kind,
            notedSignals: level.signals.slice(0, notedCount).map((s) => s.id),
            totalSignals: level.signals.length,
            durationMs: 28000 + idx * 5000,
            completedAt: now - (levels.length - idx) * 60000,
          };
        });
        set({ results: sampleResults, casesUnlockedOverride: true });
      },

      resetAll() {
        set({ results: {}, casesUnlockedOverride: false });
      },
    }),
    {
      name: 'ai-huanju:v2',
    }
  )
);

export function areAllLevelsCompleted(
  levels: LevelDefinition[],
  results: Record<string, LevelResult>,
  override = false
): boolean {
  if (override) return true;
  if (levels.length === 0) return false;
  return levels.every((l) => Boolean(results[l.id]));
}

export function isLevelUnlocked(
  levels: LevelDefinition[],
  levelId: string,
  results: Record<string, LevelResult>,
  override = false
): boolean {
  if (override) return true;
  const idx = levels.findIndex((l) => l.id === levelId);
  if (idx <= 0) return true;
  const prev = levels[idx - 1];
  return Boolean(results[prev.id] || results[levelId]);
}

export function getNextPlayableLevelId(
  levels: LevelDefinition[],
  results: Record<string, LevelResult>
): string | undefined {
  const firstUnfinished = levels.find((l) => !results[l.id]);
  return firstUnfinished?.id ?? levels[0]?.id;
}
