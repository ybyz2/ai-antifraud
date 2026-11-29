import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAllLevels } from './registry';
import { getCaseById } from '../../content/cases';

const VALID_KINDS = new Set(['safe', 'partial', 'scammed']);

describe('level registry integrity', () => {
  const levels = getAllLevels();

  it('registers at least 1 level in ascending unique order', () => {
    expect(levels.length).toBeGreaterThanOrEqual(1);
    const orders = levels.map((l) => l.order);
    expect(new Set(orders).size).toBe(orders.length);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);
  });

  it('registers all 7 levels with orders 1..7', () => {
    expect(levels).toHaveLength(7);
    expect(levels.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('gives every level 5 unique clues and valid outcomes', () => {
    for (const level of levels) {
      expect(level.clues).toHaveLength(5);
      const clueIds = level.clues.map((c) => c.id);
      expect(new Set(clueIds).size).toBe(5);
      for (const clue of level.clues) {
        expect(clue.title.trim().length).toBeGreaterThan(0);
        expect(clue.detail.trim().length).toBeGreaterThan(0);
      }

      const outcomes = Object.values(level.outcomes);
      expect(outcomes.length).toBeGreaterThanOrEqual(2);
      for (const o of outcomes) {
        expect(VALID_KINDS.has(o.kind)).toBe(true);
      }
    }
  });

  it('links every level caseId to an existing case entry', () => {
    for (const level of levels) {
      expect(level.caseIds.length).toBeGreaterThanOrEqual(1);
      for (const cid of level.caseIds) {
        expect(getCaseById(cid), `Missing case "${cid}" for ${level.id}`).toBeDefined();
      }
    }
  });

  it('has all media.json declared files present under public/', () => {
    const root = process.cwd();
    const publicDir = path.join(root, 'public');
    for (const level of levels) {
      const manifestPath = path.join(root, 'src', 'levels', level.id, 'media.json');
      if (!fs.existsSync(manifestPath)) continue;
      const spec = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
        speech?: Array<{ out: string }>;
        image?: Array<{ out: string }>;
        video?: Array<{ out: string }>;
      };
      const items = [...(spec.speech ?? []), ...(spec.image ?? []), ...(spec.video ?? [])];
      for (const item of items) {
        const abs = path.join(publicDir, item.out.replace(/^\/+/, ''));
        expect(fs.existsSync(abs), `Missing generated asset: ${item.out}`).toBe(true);
      }
    }
  });
});
