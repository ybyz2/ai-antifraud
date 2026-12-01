import { useCallback, useEffect, useRef } from 'react';
import { registerTap, type TapState } from '../core/fun/sequence';
import { fun } from '../core/fun/store';
import { fx } from '../core/audio/sfx';

interface TapEggOptions {
  /** 达到多少次连点时触发 */
  threshold: number;
  onTrigger: () => void;
  /** 每次点击回调（可用于渐进式反馈），传入当前连点数 */
  onTap?: (count: number) => void;
  windowMs?: number;
  /** 是否播放轻点音效，默认 true */
  tick?: boolean;
}

/**
 * 连点彩蛋：在时间窗内连续点击达到阈值触发。
 * 任意连点目标累计到 10 次时会顺带解锁“手指不累吗”成就。
 */
export function useTapEgg({ threshold, onTrigger, onTap, windowMs = 650, tick = true }: TapEggOptions) {
  const stateRef = useRef<TapState>({ count: 0, last: -Infinity });
  const triggerRef = useRef(onTrigger);
  const tapRef = useRef(onTap);
  useEffect(() => {
    triggerRef.current = onTrigger;
    tapRef.current = onTap;
  });

  return useCallback(() => {
    const next = registerTap(stateRef.current, performance.now(), windowMs);
    stateRef.current = next;
    if (tick) fx.tick();
    tapRef.current?.(next.count);
    if (next.count === threshold) triggerRef.current();
    if (next.count === 10) fun.unlock('clicker');
  }, [threshold, windowMs, tick]);
}
