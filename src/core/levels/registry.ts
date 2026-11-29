import type { LevelDefinition } from './types';

interface LevelModule {
  default: LevelDefinition;
}

const modules = import.meta.glob<LevelModule>('../../levels/*/index.ts', {
  eager: true,
});

const levels: LevelDefinition[] = Object.values(modules)
  .map((mod) => mod.default)
  .filter((def): def is LevelDefinition => Boolean(def && def.id))
  .sort((a, b) => a.order - b.order);

export function getAllLevels(): LevelDefinition[] {
  return levels;
}

export function getLevelById(id: string | undefined): LevelDefinition | undefined {
  if (!id) return undefined;
  return levels.find((l) => l.id === id);
}

export function getNextLevel(currentId: string): LevelDefinition | undefined {
  const idx = levels.findIndex((l) => l.id === currentId);
  if (idx < 0 || idx >= levels.length - 1) return undefined;
  return levels[idx + 1];
}
