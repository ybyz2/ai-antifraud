import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LevelDefinition, LevelResult } from '../levels/types';

export interface ProgressState {
  results: Record<string, LevelResult>;
  casesUnlockedOverride: boolean;
  muted: boolean;
  saveLevelResult: (result: LevelResult) => void;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  unlockCasesForDemo: () => void;
  populateDemoResults: (levels: LevelDefinition[]) => void;
  resetAll: () => void;
}

export const STORAGE_KEY = 'ai-huanju:v1';

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      results: {},
      casesUnlockedOverride: false,
      muted: false,
      saveLevelResult: (result) =>
        set((state) => ({
          results: {
            ...state.results,
            [result.levelId]: result,
          },
        })),
      setMuted: (muted) => set({ muted }),
      toggleMuted: () => set((state) => ({ muted: !state.muted })),
      unlockCasesForDemo: () => set({ casesUnlockedOverride: true }),
      populateDemoResults: (levels) =>
        set(() => {
          const demoResults: Record<string, LevelResult> = {};
          levels.forEach((level, idx) => {
            const outcomeEntries = Object.entries(level.outcomes);
            const safeEntry = outcomeEntries.find(([, v]) => v.kind === 'safe') ?? outcomeEntries[0];
            const partialEntry = outcomeEntries.find(([, v]) => v.kind === 'partial');
            const scammedEntry = outcomeEntries.find(([, v]) => v.kind === 'scammed');
            const chosen =
              idx === 2 && scammedEntry
                ? scammedEntry
                : idx === 4 && partialEntry
                  ? partialEntry
                  : safeEntry;
            const cluesCount = idx === 2 ? 3 : idx === 4 ? 4 : level.clues.length;
            demoResults[level.id] = {
              levelId: level.id,
              outcomeId: chosen?.[0] ?? 'safe',
              outcomeKind: chosen?.[1].kind ?? 'safe',
              foundClueIds: level.clues.slice(0, cluesCount).map((c) => c.id),
              totalClues: level.clues.length,
              durationMs: 42000 + idx * 7000,
              completedAt: Date.now() - (levels.length - idx) * 60000,
            };
          });
          return {
            results: demoResults,
            casesUnlockedOverride: true,
          };
        }),
      resetAll: () =>
        set({
          results: {},
          casesUnlockedOverride: false,
        }),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        results: state.results,
        casesUnlockedOverride: state.casesUnlockedOverride,
        muted: state.muted,
      }),
    }
  )
);

export function isLevelUnlocked(
  levels: LevelDefinition[],
  levelId: string,
  results: Record<string, LevelResult>,
  override = false
): boolean {
  if (override) return true;
  const idx = levels.findIndex((l) => l.id === levelId);
  if (idx <= 0) return idx === 0;
  const prev = levels[idx - 1];
  return Boolean(prev && results[prev.id]);
}

export function getNextPlayableLevelId(
  levels: LevelDefinition[],
  results: Record<string, LevelResult>
): string | undefined {
  for (const level of levels) {
    if (!results[level.id]) return level.id;
  }
  return levels[0]?.id;
}

export function areAllLevelsCompleted(
  levels: LevelDefinition[],
  results: Record<string, LevelResult>,
  override = false
): boolean {
  if (override) return true;
  return levels.length > 0 && levels.every((l) => Boolean(results[l.id]));
}
