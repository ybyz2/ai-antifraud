import type { OutcomeKind } from '../levels/types';

export interface ScoreInput {
  outcomeKind: OutcomeKind;
  notedSignals: string[];
  totalSignals: number;
}

export interface StageScore {
  stage: 1 | 2 | 3;
  name: string;
  score: number;
}

const STAGE_NAMES: Record<1 | 2 | 3, string> = {
  1: '日常盲区',
  2: '赚钱与求职',
  3: '熟人视听',
};

export function scoreLevel({ outcomeKind, notedSignals, totalSignals }: ScoreInput): number {
  const ratio = totalSignals > 0 ? Math.min(1, notedSignals.length / totalSignals) : 1;
  if (outcomeKind === 'sharp') {
    return Math.min(100, Math.round(86 + 14 * ratio));
  }
  if (outcomeKind === 'cautious') {
    return Math.min(84, Math.round(68 + 14 * ratio));
  }
  return Math.min(35, Math.round(16 + 14 * ratio));
}

export function averageScores(scores: number[]): number {
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length);
}

export function computeStageScores(
  entries: Array<{ stage: 1 | 2 | 3; score: number }>
): StageScore[] {
  return ([1, 2, 3] as const).map((stage) => {
    const group = entries.filter((e) => e.stage === stage).map((e) => e.score);
    return {
      stage,
      name: STAGE_NAMES[stage],
      score: averageScores(group),
    };
  });
}
