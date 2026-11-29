import { createContext, useContext } from 'react';
import type { ClueDef } from '../levels/types';

export interface ClueContextValue {
  clues: ClueDef[];
  foundIds: string[];
  hintActive: boolean;
  onMarkClue: (id: string) => void;
}

export const ClueContext = createContext<ClueContextValue | null>(null);

export function useClueContext(): ClueContextValue | null {
  return useContext(ClueContext);
}
