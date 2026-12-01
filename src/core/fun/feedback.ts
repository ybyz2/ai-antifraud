/** 触感反馈：支持 Vibration API 的设备（多为安卓）会轻震，其余设备静默降级 */
import { useProgressStore } from '../progress/store';

export function haptic(pattern: number | number[] = 12): void {
  if (typeof navigator === 'undefined') return;
  if (useProgressStore.getState().muted) return;
  const nav = navigator as Navigator & { vibrate?: (p: number | number[]) => boolean };
  try {
    nav.vibrate?.(pattern);
  } catch {
    /* 某些浏览器在无用户手势时会抛错，忽略 */
  }
}
