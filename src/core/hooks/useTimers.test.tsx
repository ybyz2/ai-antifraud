import { render, act, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTimers } from './useTimers';

function Harness({
  onReady,
}: {
  onReady: (api: ReturnType<typeof useTimers>) => void;
}) {
  const api = useTimers();
  onReady(api);
  return null;
}

describe('useTimers', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('按延迟执行回调，并支持同名 key 覆盖与单独取消', () => {
    let api!: ReturnType<typeof useTimers>;
    render(<Harness onReady={(a) => (api = a)} />);

    const first = vi.fn();
    const second = vi.fn();
    const cancelled = vi.fn();

    act(() => {
      api.schedule(first, 300, 'slot');
      api.schedule(second, 500, 'slot');
      api.schedule(cancelled, 200, 'drop');
      api.cancel('drop');
    });

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(first).not.toHaveBeenCalled();
    expect(cancelled).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it('组件卸载时自动清理全部未触发定时器', () => {
    let api!: ReturnType<typeof useTimers>;
    const { unmount } = render(<Harness onReady={(a) => (api = a)} />);

    const anon = vi.fn();
    const keyed = vi.fn();

    act(() => {
      api.schedule(anon, 100);
      api.schedule(keyed, 200, 'k1');
    });

    unmount();

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(anon).not.toHaveBeenCalled();
    expect(keyed).not.toHaveBeenCalled();
  });
});
