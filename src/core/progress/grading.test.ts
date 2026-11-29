import { describe, expect, it } from 'vitest';
import { FIXED_CLOSING_MESSAGE, getGrade } from './grading';

describe('getGrade boundaries', () => {
  it('assigns S for >= 90', () => {
    expect(getGrade(100).letter).toBe('S');
    expect(getGrade(90).letter).toBe('S');
    expect(getGrade(90).title).toBe('火眼金睛');
  });

  it('assigns A for 78..89', () => {
    expect(getGrade(89).letter).toBe('A');
    expect(getGrade(78).letter).toBe('A');
    expect(getGrade(78).title).toBe('反诈达人');
  });

  it('assigns B for 62..77', () => {
    expect(getGrade(77).letter).toBe('B');
    expect(getGrade(62).letter).toBe('B');
    expect(getGrade(62).title).toBe('稳中有防');
  });

  it('assigns C for 45..61', () => {
    expect(getGrade(61).letter).toBe('C');
    expect(getGrade(45).letter).toBe('C');
    expect(getGrade(45).title).toBe('仍需警惕');
  });

  it('assigns D for < 45', () => {
    expect(getGrade(44).letter).toBe('D');
    expect(getGrade(0).letter).toBe('D');
    expect(getGrade(0).title).toBe('高危体质');
  });

  it('keeps the exact fixed closing message', () => {
    expect(FIXED_CLOSING_MESSAGE).toBe(
      'AI技术日益发展，为我们带来便利的同时也给坏人可乘之机。随着AI的发展，我设计的关卡中的漏洞可能会越来越少，也需要我们更好的辨别能力。\n本游戏借助AI制作'
    );
  });
});
