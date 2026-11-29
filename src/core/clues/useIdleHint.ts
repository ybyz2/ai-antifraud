import { useEffect, useState } from 'react';

/**
 * 12 秒无新破绽发现时激活温和呼吸提示；一旦找到新破绽即重新计时。
 */
export function useIdleHint(foundCount: number, totalCount: number, delayMs = 12000): boolean {
  const [hintAtCount, setHintAtCount] = useState<number | null>(null);

  useEffect(() => {
    if (foundCount >= totalCount) return;

    const timer = window.setTimeout(() => {
      setHintAtCount(foundCount);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [foundCount, totalCount, delayMs]);

  return foundCount < totalCount && hintAtCount === foundCount;
}
