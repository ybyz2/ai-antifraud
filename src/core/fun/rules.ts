import type { LevelDefinition, LevelResult } from '../levels/types';
import { evaluateProgress } from '../progress/grading';
import { SEALS } from './achievements';

/** 根据一次通关结果，计算应当解锁的成就 id（纯函数） */
export function achievementsForResult(
  level: LevelDefinition,
  result: LevelResult,
  allLevels: LevelDefinition[],
  allResults: Record<string, LevelResult>
): string[] {
  const out: string[] = [];
  if (result.outcomeKind === 'sharp') out.push('first-sharp');
  if (result.outcomeKind === 'scammed') out.push('paid-tuition');
  if (level.signals.length > 0 && level.signals.every((s) => result.notedSignals.includes(s.id))) {
    out.push('eagle-eye');
  }
  if (result.outcomeKind === 'sharp' && result.durationMs > 0 && result.durationMs <= 60_000) {
    out.push('speedrun');
  }

  const merged = { ...allResults, [result.levelId]: result };
  const done = allLevels.length > 0 && allLevels.every((l) => Boolean(merged[l.id]));
  if (done) {
    out.push('all-clear');
    if (allLevels.every((l) => merged[l.id]?.outcomeKind === 'sharp')) out.push('all-sharp');
    if (evaluateProgress(allLevels, merged).grade.letter === 'S') out.push('grade-s');
  }
  return out;
}

/** 暗印数量对应的成就 */
export function achievementsForSeals(found: number): string[] {
  const out: string[] = [];
  if (found >= 3) out.push('seal-3');
  if (found >= SEALS.length) out.push('seal-all');
  return out;
}

export function isNightOwl(date: Date): boolean {
  const h = date.getHours();
  return h >= 0 && h < 5;
}
