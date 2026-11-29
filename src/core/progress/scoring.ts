import type { LevelResult, OutcomeKind } from '../levels/types';

const BASE_SCORE: Record<OutcomeKind, number> = {
  safe: 60,
  partial: 30,
  scammed: 0,
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function scoreLevel(result: Pick<LevelResult, 'outcomeKind' | 'foundClueIds' | 'totalClues'>): number {
  const base = BASE_SCORE[result.outcomeKind] ?? 0;
  const total = Math.max(1, result.totalClues);
  const found = clamp(result.foundClueIds.length, 0, total);
  const clueScore = (40 * found) / total;
  return clamp(Math.round(base + clueScore), 0, 100);
}

export function averageScores(scores: number[]): number {
  if (scores.length === 0) return 0;
  const sum = scores.reduce((acc, n) => acc + n, 0);
  return Math.round(sum / scores.length);
}

export interface StageScore {
  stage: 1 | 2 | 3;
  label: string;
  score: number;
  count: number;
}

const STAGE_LABELS: Record<1 | 2 | 3, string> = {
  1: '日常操作盲区',
  2: '赚钱与求职焦虑',
  3: '熟人视听信任',
};

export function computeStageScores(
  entries: Array<{ stage: 1 | 2 | 3; score: number }>
): StageScore[] {
  return ([1, 2, 3] as const).map((stage) => {
    const group = entries.filter((e) => e.stage === stage);
    return {
      stage,
      label: STAGE_LABELS[stage],
      score: averageScores(group.map((g) => g.score)),
      count: group.length,
    };
  });
}
