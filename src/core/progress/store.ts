import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LevelDefinition, LevelResult } from '../levels/types';

interface ProgressState {
  results: Record<string, LevelResult>;
  muted: boolean;
  casesUnlockedOverride: boolean;
  saveLevelResult: (result: LevelResult) => void;
  toggleMuted: () => void;
  resetAll: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      results: {},
      muted: false,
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
