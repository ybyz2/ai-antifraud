import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAllLevels } from './registry';
import { getCaseById } from '../../content/cases';
import { evaluateProgress, FIXED_CLOSING_MESSAGE, getGrade } from '../progress/grading';
import { scoreLevel } from '../progress/scoring';

describe('AI 幻局 · 7 关与核心契约校验', () => {
  const levels = getAllLevels();

  it('自动发现恰好 7 关，且顺序严格为 1..7', () => {
    expect(levels).toHaveLength(7);
    expect(levels.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('每关包含合法结局、关键核验信号及可解析的案例 ID', () => {
    for (const lvl of levels) {
      expect(lvl.signals.length).toBeGreaterThanOrEqual(3);
      expect(Object.keys(lvl.outcomes).length).toBeGreaterThanOrEqual(3);
      for (const cid of lvl.caseIds) {
        expect(getCaseById(cid), `Missing case ${cid} in ${lvl.id}`).toBeDefined();
      }
      for (const mediaRel of lvl.preload ?? []) {
        const abs = path.join(process.cwd(), 'public', mediaRel.replace(/^\/+/, ''));
        expect(fs.existsSync(abs), `Missing preload asset: ${mediaRel}`).toBe(true);
      }
    }
  });

  it('通关固定寄语逐字保留且评分评级边界正确', () => {
    expect(FIXED_CLOSING_MESSAGE).toBe(
      'AI技术日益发展，为我们带来便利的同时也给坏人可乘之机。随着AI的发展，我设计的关卡中的漏洞可能会越来越少，也需要我们更好的辨别能力。\n本游戏借助AI制作'
    );
    expect(getGrade(95).letter).toBe('S');
    expect(getGrade(80).letter).toBe('A');
    expect(getGrade(65).letter).toBe('B');
    expect(getGrade(50).letter).toBe('C');
    expect(getGrade(30).letter).toBe('D');
    expect(scoreLevel({ outcomeKind: 'sharp', notedSignals: ['a', 'b'], totalSignals: 2 })).toBe(100);
    expect(scoreLevel({ outcomeKind: 'scammed', notedSignals: [], totalSignals: 4 })).toBeLessThan(40);

    const mockResults = Object.fromEntries(
      levels.map((lvl) => {
        const sharp = Object.values(lvl.outcomes).find((o) => o.kind === 'sharp')!;
        return [
          lvl.id,
          {
            levelId: lvl.id,
            outcomeId: sharp.id,
            outcomeKind: sharp.kind,
            notedSignals: lvl.signals.map((s) => s.id),
            totalSignals: lvl.signals.length,
            durationMs: 15000,
            completedAt: Date.now(),
          },
        ];
      })
    );
    const report = evaluateProgress(levels, mockResults);
    expect(report.totalScore).toBe(100);
    expect(report.grade.letter).toBe('S');
  });
});
