import type { LevelDefinition } from './types';

interface LevelModule {
  default: LevelDefinition;
}

const modules = import.meta.glob<LevelModule>('../../levels/*/index.ts', { eager: true });

const orderedLevels: LevelDefinition[] = Object.values(modules)
  .map((m) => m.default)
  .filter((lvl): lvl is LevelDefinition => Boolean(lvl && lvl.id))
  .sort((a, b) => a.order - b.order);

export function getAllLevels(): LevelDefinition[] {
  return orderedLevels;
}

export function getLevelById(id: string | undefined): LevelDefinition | undefined {
  if (!id) return undefined;
  return orderedLevels.find((l) => l.id === id);
}

export function getNextLevel(currentId: string): LevelDefinition | undefined {
  const idx = orderedLevels.findIndex((l) => l.id === currentId);
  if (idx < 0 || idx >= orderedLevels.length - 1) return undefined;
  return orderedLevels[idx + 1];
}
