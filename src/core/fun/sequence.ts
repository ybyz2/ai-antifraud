/** 纯函数：按键序列匹配器（Konami 码、数字口令等） */

export const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

function normalize(key: string): string {
  return key.length === 1 ? key.toLowerCase() : key;
}

/**
 * 返回一个 feed 函数；每喂入一个按键，若恰好完成序列则返回 true。
 * 支持部分重叠（例如 1 1 0 中途输错后能从正确位置继续）。
 */
export function createSequenceMatcher(sequence: string[]): (key: string) => boolean {
  const seq = sequence.map(normalize);
  let buffer: string[] = [];
  return (raw: string) => {
    buffer.push(normalize(raw));
    if (buffer.length > seq.length) buffer = buffer.slice(buffer.length - seq.length);
    if (buffer.length === seq.length && buffer.every((k, i) => k === seq[i])) {
      buffer = [];
      return true;
    }
    return false;
  };
}

/** 连点计数：在 windowMs 内的连续点击累加，超时则重置为 1 */
export interface TapState {
  count: number;
  last: number;
}

export function registerTap(state: TapState, now: number, windowMs = 650): TapState {
  if (now - state.last <= windowMs) return { count: state.count + 1, last: now };
  return { count: 1, last: now };
}
