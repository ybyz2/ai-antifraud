import type { CaseEntry } from './types';

interface CaseModule {
  default: CaseEntry;
}

const modules = import.meta.glob<CaseModule>('./*.ts', { eager: true });

const allCases: CaseEntry[] = Object.entries(modules)
  .filter(([filePath]) => !filePath.endsWith('/types.ts') && !filePath.endsWith('/index.ts'))
  .map(([, mod]) => mod.default)
  .filter((c): c is CaseEntry => Boolean(c && c.id));

export function getAllCases(): CaseEntry[] {
  return allCases;
}

export function getCaseById(id: string | undefined): CaseEntry | undefined {
  if (!id) return undefined;
  return allCases.find((c) => c.id === id);
}
