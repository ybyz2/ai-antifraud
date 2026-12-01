import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { VIDEO_CLIPS } from './videos';
import { getAllLevels } from '../core/levels/registry';

const doc = fs.readFileSync(path.resolve(__dirname, '../../docs/VIDEO_SPECS.md'), 'utf8');

describe('视频素材清单', () => {
  it('文件名唯一、以 mp4 结尾、海报为同名 jpg', () => {
    const files = VIDEO_CLIPS.map((c) => c.file);
    expect(new Set(files).size).toBe(files.length);
    for (const c of VIDEO_CLIPS) {
      expect(c.file).toMatch(/^l\d-[a-z0-9-]+\.mp4$/);
      expect(c.poster).toBe(c.file.replace('.mp4', '.jpg'));
    }
  });

  it('规格与画幅一致，时长合理，所属关卡存在', () => {
    const ids = getAllLevels().map((l) => l.id);
    for (const c of VIDEO_CLIPS) {
      expect(ids).toContain(c.levelId);
      expect(c.width / c.height).toBeCloseTo(c.aspect === '9:16' ? 9 / 16 : 16 / 9, 3);
      expect(c.duration).toBeGreaterThan(1);
      expect(c.duration).toBeLessThanOrEqual(15);
    }
  });

  it('docs/VIDEO_SPECS.md 覆盖每一个文件名与海报', () => {
    for (const c of VIDEO_CLIPS) {
      expect(doc).toContain(c.file);
      expect(doc).toContain(c.poster);
    }
  });
});
