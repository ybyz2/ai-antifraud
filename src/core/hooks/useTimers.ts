import { useCallback, useEffect, useRef } from 'react';

/**
 * 托管组件内的定时器：自动在组件卸载时全部清理，避免卸载后触发状态更新或副作用。
 * 支持按 key 覆盖同一槽位的定时器（例如防抖/重置态计时器）。
 */
export function useTimers() {
  const anonymousRef = useRef<Set<number>>(new Set());
  const keyedRef = useRef<Map<string, number>>(new Map());

  const cancel = useCallback((key: string) => {
    const existing = keyedRef.current.get(key);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      keyedRef.current.delete(key);
    }
  }, []);

  const schedule = useCallback(
    (fn: () => void, ms: number, key?: string): number => {
      if (key !== undefined) {
        cancel(key);
        const id = window.setTimeout(() => {
          keyedRef.current.delete(key);
          fn();
        }, ms);
        keyedRef.current.set(key, id);
        return id;
      }

      const id = window.setTimeout(() => {
        anonymousRef.current.delete(id);
        fn();
      }, ms);
      anonymousRef.current.add(id);
      return id;
    },
    [cancel]
  );

  const clearAll = useCallback(() => {
    for (const id of anonymousRef.current) window.clearTimeout(id);
    anonymousRef.current.clear();
    for (const id of keyedRef.current.values()) window.clearTimeout(id);
    keyedRef.current.clear();
  }, []);

  useEffect(() => clearAll, [clearAll]);

  return { schedule, cancel, clearAll };
}
