import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getAchievement, getSeal, SEALS } from './achievements';
import { achievementsForSeals } from './rules';

export type FunToast =
  | { key: string; kind: 'achievement'; id: string }
  | { key: string; kind: 'seal'; id: string }
  | { key: string; kind: 'whisper'; text: string; tone?: 'info' | 'warn' | 'good' };

type RewardKind = 'achievement' | 'seal' | 'whisper';
let rewardFx: (kind: RewardKind) => void = () => {};

/** 由 UI 层注入音效 / 触感，store 本身保持无副作用，便于测试 */
export function setRewardFx(fn: (kind: RewardKind) => void): void {
  rewardFx = fn;
}

interface FunState {
  unlocked: Record<string, number>;
  seals: Record<string, number>;
  viewedCases: string[];
  counters: Record<string, number>;
  xray: boolean;

  toasts: FunToast[];
  vaultOpen: boolean;

  unlock: (id: string) => boolean;
  unlockMany: (ids: string[]) => void;
  findSeal: (id: string) => boolean;
  markCaseViewed: (id: string, total: number) => void;
  bump: (counter: string, by?: number) => number;
  setXray: (on: boolean) => void;
  setVaultOpen: (open: boolean) => void;
  whisper: (text: string, tone?: 'info' | 'warn' | 'good') => void;
  dismissToast: (key: string) => void;
  clearToasts: () => void;
  resetFun: () => void;
}

let toastSeq = 0;
const nextKey = () => `t${Date.now().toString(36)}${(toastSeq += 1)}`;

export const useFunStore = create<FunState>()(
  persist(
    (set, get) => ({
      unlocked: {},
      seals: {},
      viewedCases: [],
      counters: {},
      xray: false,
      toasts: [],
      vaultOpen: false,

      unlock(id) {
        if (!getAchievement(id) || get().unlocked[id]) return false;
        set((s) => ({
          unlocked: { ...s.unlocked, [id]: Date.now() },
          toasts: [...s.toasts, { key: nextKey(), kind: 'achievement' as const, id }].slice(-4),
        }));
        rewardFx('achievement');
        return true;
      },

      unlockMany(ids) {
        for (const id of ids) get().unlock(id);
      },

      findSeal(id) {
        if (!getSeal(id) || get().seals[id]) return false;
        set((s) => ({
          seals: { ...s.seals, [id]: Date.now() },
          toasts: [...s.toasts, { key: nextKey(), kind: 'seal' as const, id }].slice(-4),
        }));
        rewardFx('seal');
        const found = Object.keys(get().seals).filter((k) => SEALS.some((x) => x.id === k)).length;
        get().unlockMany(achievementsForSeals(found));
        return true;
      },

      markCaseViewed(id, total) {
        const cur = get().viewedCases;
        if (cur.includes(id)) return;
        const next = [...cur, id];
        set({ viewedCases: next });
        if (next.length >= total) get().unlock('archivist');
      },

      bump(counter, by = 1) {
        const value = (get().counters[counter] ?? 0) + by;
        set((s) => ({ counters: { ...s.counters, [counter]: value } }));
        return value;
      },

      setXray(on) {
        set({ xray: on });
      },

      setVaultOpen(open) {
        set({ vaultOpen: open });
      },

      whisper(text, tone = 'info') {
        set((s) => ({
          toasts: [...s.toasts.filter((t) => t.kind !== 'whisper'), { key: nextKey(), kind: 'whisper' as const, text, tone }].slice(-4),
        }));
        rewardFx('whisper');
      },

      dismissToast(key) {
        set((s) => ({ toasts: s.toasts.filter((t) => t.key !== key) }));
      },

      clearToasts() {
        if (get().toasts.length > 0) set({ toasts: [] });
      },

      resetFun() {
        set({ unlocked: {}, seals: {}, viewedCases: [], counters: {}, xray: false, toasts: [] });
      },
    }),
    {
      name: 'ai-huanju:fun:v1',
      partialize: (s) => ({
        unlocked: s.unlocked,
        seals: s.seals,
        viewedCases: s.viewedCases,
        counters: s.counters,
        xray: s.xray,
      }),
    }
  )
);

/** 便捷函数：在组件外部（事件回调里）直接调用 */
export const fun = {
  unlock: (id: string) => useFunStore.getState().unlock(id),
  seal: (id: string) => useFunStore.getState().findSeal(id),
  whisper: (text: string, tone?: 'info' | 'warn' | 'good') => useFunStore.getState().whisper(text, tone),
  bump: (counter: string, by?: number) => useFunStore.getState().bump(counter, by),
};
