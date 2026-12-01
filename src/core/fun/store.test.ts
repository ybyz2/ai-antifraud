import { beforeEach, describe, expect, it } from 'vitest';
import { useFunStore } from './store';
import { SEALS } from './achievements';

describe('成就与暗印 store', () => {
  beforeEach(() => {
    useFunStore.getState().resetFun();
  });

  it('成就只解锁一次并产生一条提示', () => {
    expect(useFunStore.getState().unlock('hotline')).toBe(true);
    expect(useFunStore.getState().unlock('hotline')).toBe(false);
    expect(useFunStore.getState().toasts.filter((t) => t.kind === 'achievement')).toHaveLength(1);
    expect(useFunStore.getState().unlock('not-a-real-id')).toBe(false);
  });

  it('集齐暗印会联动解锁收藏家成就，并持久化到 localStorage', () => {
    for (const s of SEALS) useFunStore.getState().findSeal(s.id);
    const st = useFunStore.getState();
    expect(Object.keys(st.seals)).toHaveLength(SEALS.length);
    expect(st.unlocked['seal-3']).toBeTruthy();
    expect(st.unlocked['seal-all']).toBeTruthy();
    const raw = localStorage.getItem('ai-huanju:fun:v1');
    expect(raw).toContain('seal-all');
    expect(raw).not.toContain('toasts');
  });

  it('档案全部读完解锁档案管理员，计数器可累加', () => {
    const st = useFunStore.getState();
    st.markCaseViewed('a', 2);
    st.markCaseViewed('a', 2);
    expect(useFunStore.getState().unlocked.archivist).toBeFalsy();
    st.markCaseViewed('b', 2);
    expect(useFunStore.getState().unlocked.archivist).toBeTruthy();
    expect(st.bump('x')).toBe(1);
    expect(useFunStore.getState().bump('x', 4)).toBe(5);
  });
});
