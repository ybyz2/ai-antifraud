import { describe, expect, it } from 'vitest';
import { averageScores, computeStageScores, scoreLevel } from './scoring';

describe('scoreLevel', () => {
  it('computes safe outcome with all clues as 100', () => {
    expect(
      scoreLevel({
        outcomeKind: 'safe',
        foundClueIds: ['a', 'b', 'c', 'd', 'e'],
        totalClues: 5,
      })
    ).toBe(100);
  });

  it('computes safe outcome with 0 clues as 60', () => {
    expect(
      scoreLevel({
        outcomeKind: 'safe',
        foundClueIds: [],
        totalClues: 5,
      })
    ).toBe(60);
  });

  it('computes partial outcome with 3/5 clues as 54', () => {
    expect(
      scoreLevel({
        outcomeKind: 'partial',
        foundClueIds: ['a', 'b', 'c'],
        totalClues: 5,
      })
    ).toBe(54);
  });

  it('computes scammed outcome with 2/5 clues as 16', () => {
    expect(
      scoreLevel({
        outcomeKind: 'scammed',
        foundClueIds: ['a', 'b'],
        totalClues: 5,
      })
    ).toBe(16);
  });

  it('clamps out-of-range clue counts to [0, 100]', () => {
    expect(
      scoreLevel({
        outcomeKind: 'safe',
        foundClueIds: ['1', '2', '3', '4', '5', '6', '7'],
        totalClues: 5,
      })
    ).toBe(100);
  });
});

describe('averageScores & computeStageScores', () => {
  it('handles empty list safely', () => {
    expect(averageScores([])).toBe(0);
  });

  it('computes stage averages independently', () => {
    const stages = computeStageScores([
      { stage: 1, score: 100 },
      { stage: 1, score: 80 },
      { stage: 2, score: 60 },
      { stage: 2, score: 40 },
      { stage: 2, score: 50 },
      { stage: 3, score: 90 },
      { stage: 3, score: 70 },
    ]);
    expect(stages.map((s) => s.score)).toEqual([90, 50, 80]);
  });
});
