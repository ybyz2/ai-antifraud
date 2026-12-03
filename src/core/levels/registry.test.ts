import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAllLevels } from './registry';
import { getAllCases, getCaseById } from '../../content/cases';
import { evaluateProgress, FIXED_CLOSING_MESSAGE, getGrade } from '../progress/grading';
import { scoreLevel } from '../progress/scoring';

const FORBIDDEN_PUNCT = /[「」·]/;

describe('AI 幻局 7 关与核心契约校验', () => {
  const levels = getAllLevels();
  const cases = getAllCases();

  it('自动发现恰好 7 关，且顺序严格为 1..7', () => {
    expect(levels).toHaveLength(7);
    expect(levels.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('每关包含合法结局、关键核验信号、完整资源与可解析案例 ID', () => {
    for (const lvl of levels) {
      expect(lvl.signals.length).toBeGreaterThanOrEqual(3);
      expect(Object.keys(lvl.outcomes).length).toBeGreaterThanOrEqual(3);

      const backdropAbs = path.join(process.cwd(), 'public', lvl.backdrop.replace(/^\/+/, ''));
      expect(fs.existsSync(backdropAbs), `Missing backdrop: ${lvl.backdrop}`).toBe(true);

      for (const outcome of Object.values(lvl.outcomes)) {
        const artifact = lvl.getArtifact(outcome);
        expect(artifact).toBeDefined();
      }

      for (const cid of lvl.caseIds) {
        expect(getCaseById(cid), `Missing case ${cid} in ${lvl.id}`).toBeDefined();
      }

      for (const mediaRel of lvl.preload ?? []) {
        const abs = path.join(process.cwd(), 'public', mediaRel.replace(/^\/+/, ''));
        expect(fs.existsSync(abs), `Missing preload asset: ${mediaRel}`).toBe(true);
      }
    }
  });

  it('七幕开场白与幕间过渡都配置了写死的分行', () => {
    for (const lvl of levels) {
      expect(lvl.openingLines, `${lvl.id} openingLines`).toBeDefined();
      expect(lvl.openingLines?.join('')).toBe(lvl.openingLine);
      expect(lvl.transitionLines, `${lvl.id} transitionLines`).toBeDefined();
      expect(lvl.transitionLines?.join('')).toBe(lvl.transition);
      expect(lvl.openingLines?.every((line) => line.length > 0)).toBe(true);
      expect(lvl.transitionLines?.every((line) => line.length > 0)).toBe(true);
    }
  });

  it('全部关卡与档案文案不含禁用标点符号', () => {
    for (const lvl of levels) {
      expect(lvl.title).not.toMatch(FORBIDDEN_PUNCT);
      expect(lvl.sceneTime).not.toMatch(FORBIDDEN_PUNCT);
      expect(lvl.openingLine).not.toMatch(FORBIDDEN_PUNCT);
      expect(lvl.transition).not.toMatch(FORBIDDEN_PUNCT);
      for (const sig of lvl.signals) {
        expect(sig.label).not.toMatch(FORBIDDEN_PUNCT);
        expect(sig.tip).not.toMatch(FORBIDDEN_PUNCT);
        expect(sig.hint).not.toMatch(FORBIDDEN_PUNCT);
        expect(sig.tip.length).toBeGreaterThan(10);
      }
      for (const out of Object.values(lvl.outcomes)) {
        expect(out.headline).not.toMatch(FORBIDDEN_PUNCT);
        expect(out.consequence).not.toMatch(FORBIDDEN_PUNCT);
        if (out.loss) expect(out.loss).not.toMatch(FORBIDDEN_PUNCT);
      }
    }
    for (const entry of cases) {
      expect(entry.title).not.toMatch(FORBIDDEN_PUNCT);
      expect(entry.summary).not.toMatch(FORBIDDEN_PUNCT);
      expect(entry.source).not.toMatch(FORBIDDEN_PUNCT);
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

    const empty = evaluateProgress(levels, {});
    expect(empty.totalScore).toBe(0);
    expect(empty.commentary).toContain('还没有完成');
  });
});
