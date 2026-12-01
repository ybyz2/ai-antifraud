import { describe, expect, it } from 'vitest';
import { createSequenceMatcher, registerTap } from './sequence';
import { achievementsForResult, achievementsForSeals, isNightOwl } from './rules';
import { ACHIEVEMENTS, SEALS } from './achievements';
import { getAllLevels } from '../levels/registry';
import type { LevelResult } from '../levels/types';

const FORBIDDEN_PUNCT = /[「」·]/;

describe('按键序列匹配', () => {
  it('完整输入 96110 时触发，且只在最后一键触发', () => {
    const seq = ['9', '6', '1', '1', '0'];
    const feed = createSequenceMatcher(seq);
    const hits = seq.map((k) => feed(k));
    expect(hits.slice(0, -1).every((h) => !h)).toBe(true);
    expect(hits[hits.length - 1]).toBe(true);
  });

  it('大小写不敏感，并能从错误输入中恢复', () => {
    const feed = createSequenceMatcher(['9', '6', '1', '1', '0']);
    for (const k of ['9', '9', '6', '1', '1']) expect(feed(k)).toBe(false);
    expect(feed('0')).toBe(true);
    const word = createSequenceMatcher(['a', 'b', 'c']);
    for (const k of ['x', 'A']) word(k);
    expect(word('B')).toBe(false);
    expect(word('C')).toBe(true);
  });

  it('连点计数在时间窗内累加，超时归一', () => {
    let s = { count: 0, last: -Infinity };
    s = registerTap(s, 0);
    s = registerTap(s, 300);
    s = registerTap(s, 600);
    expect(s.count).toBe(3);
    s = registerTap(s, 2000);
    expect(s.count).toBe(1);
  });
});

describe('成就规则', () => {
  const levels = getAllLevels();
  const mk = (levelId: string, outcomeId: string, durationMs = 30_000, all = true): LevelResult => {
    const lvl = levels.find((l) => l.id === levelId)!;
    const outcome = lvl.outcomes[outcomeId];
    return {
      levelId,
      outcomeId,
      outcomeKind: outcome.kind,
      notedSignals: all ? lvl.signals.map((s) => s.id) : [],
      totalSignals: lvl.signals.length,
      durationMs,
      completedAt: 0,
    };
  };

  it('单幕识破、找全破绽、快速通关会解锁对应成就', () => {
    const lvl = levels[0];
    const sharp = Object.values(lvl.outcomes).find((o) => o.kind === 'sharp')!;
    const ids = achievementsForResult(lvl, mk(lvl.id, sharp.id), levels, {});
    expect(ids).toEqual(expect.arrayContaining(['first-sharp', 'eagle-eye', 'speedrun']));
    expect(ids).not.toContain('all-clear');
  });

  it('中招解锁交过学费，慢速识破不算眼疾手快', () => {
    const lvl = levels[0];
    const scam = Object.values(lvl.outcomes).find((o) => o.kind === 'scammed')!;
    expect(achievementsForResult(lvl, mk(lvl.id, scam.id, 10_000, false), levels, {})).toEqual(['paid-tuition']);
    const sharp = Object.values(lvl.outcomes).find((o) => o.kind === 'sharp')!;
    expect(achievementsForResult(lvl, mk(lvl.id, sharp.id, 120_000, false), levels, {})).not.toContain('speedrun');
  });

  it('七幕全部识破时解锁全胜与 S 评级', () => {
    const results: Record<string, LevelResult> = {};
    for (const l of levels.slice(0, -1)) {
      const sharp = Object.values(l.outcomes).find((o) => o.kind === 'sharp')!;
      results[l.id] = mk(l.id, sharp.id);
    }
    const last = levels[levels.length - 1];
    const sharp = Object.values(last.outcomes).find((o) => o.kind === 'sharp')!;
    const ids = achievementsForResult(last, mk(last.id, sharp.id), levels, results);
    expect(ids).toEqual(expect.arrayContaining(['all-clear', 'all-sharp', 'grade-s']));
  });

  it('暗印阈值与深夜判定', () => {
    expect(achievementsForSeals(2)).toEqual([]);
    expect(achievementsForSeals(3)).toEqual(['seal-3']);
    expect(achievementsForSeals(SEALS.length)).toEqual(['seal-3', 'seal-all']);
    expect(isNightOwl(new Date(2026, 0, 1, 2, 30))).toBe(true);
    expect(isNightOwl(new Date(2026, 0, 1, 21, 0))).toBe(false);
  });

  it('每一幕恰好对应一枚暗印，成就 id 唯一，文案不含禁用标点', () => {
    expect(SEALS.map((s) => s.levelId).sort()).toEqual(levels.map((l) => l.id).sort());
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) {
      expect(`${a.title}${a.desc}${a.hint}`).not.toMatch(FORBIDDEN_PUNCT);
    }
    for (const s of SEALS) {
      expect(`${s.title}${s.lesson}${s.hint}`).not.toMatch(FORBIDDEN_PUNCT);
    }
  });
});
