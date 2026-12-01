import { describe, expect, it } from 'vitest';
import { evaluateSimple } from './calc';

describe('桌面计算器', () => {
  it('从左到右计算四则运算', () => {
    expect(evaluateSimple('1+2×3')).toBe(9);
    expect(evaluateSimple('96000+110')).toBe(96110);
    expect(evaluateSimple('10÷4')).toBe(2.5);
    expect(evaluateSimple('5-8')).toBe(-3);
  });
  it('除零得到无穷大，空输入返回 null', () => {
    expect(evaluateSimple('1÷0')).toBe(Infinity);
    expect(evaluateSimple('')).toBeNull();
  });
});
