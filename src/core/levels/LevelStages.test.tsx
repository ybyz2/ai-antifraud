import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LevelIntro, TransitionCurtain } from './LevelStages';
import type { LevelDefinition } from './types';

const MOCK_LEVEL: LevelDefinition = {
  id: 'mock-level',
  order: 1,
  stage: 1,
  title: '测试幕标题',
  sceneTime: '21:06',
  device: 'desktop',
  backdrop: 'media/l1-class-group/backdrop.webp',
  openingLine: '晚上九点，电脑右下角弹出一条新消息，请你仔细看清每一处细节。',
  signals: [],
  outcomes: {},
  getArtifact: () => ({ type: 'file', title: 'test', value: 'ok' }),
  transition: '测试过渡语',
  caseIds: [],
  load: async () => ({ default: () => null }),
};

describe('LevelStages 零重排打字机与两段式中间幕交互', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('TransitionCurtain：吐字中途第一次点击或按空格只补全全文不跳过，第二次才继续', () => {
    const onDone = vi.fn();
    const text = '群里的闹剧刚平息，你转回浏览器，准备把作业要用的 AI 工具装上。';
    render(<TransitionCurtain text={text} onDone={onDone} />);

    // 初始阶段全文占位已存在，提示为“显示全文”
    expect(screen.getByText('点击或按空格显示全文')).toBeTruthy();
    const btn = screen.getByRole('button', { name: `${text}（点击显示全文）` });

    // 推进一小段时间，仅吐出部分字
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(onDone).not.toHaveBeenCalled();

    // 第一次点击：立刻吐完所有字，但绝不直接跳过
    fireEvent.click(btn);
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByText('点击或按空格继续')).toBeTruthy();

    // 第二次按空格：正式推进到下一幕（且不重复调用）
    fireEvent.keyDown(window, { key: ' ' });
    expect(onDone).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('TransitionCurtain：自然吐完字后预留充足阅读时间再自动继续', () => {
    const onDone = vi.fn();
    const text = '十秒钟就能看清的事。';
    render(<TransitionCurtain text={text} onDone={onDone} />);

    // 吐字阶段（delay 220 + 10 * 34 = 560ms）完成后进入阅读停顿，不立刻跳走
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText('点击或按空格继续')).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();

    // 停顿满 2800ms 后自动推进
    act(() => {
      vi.advanceTimersByTime(2900);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('TransitionCurtain：按预置分行渲染为固定块级行，吐字过程中不改变行数', () => {
    const onDone = vi.fn();
    const lines = ['小兼职的水太深，你关掉私信，却刷进一个', '号称“插电联网就能卖 AI 算力”的直播间。'];
    render(<TransitionCurtain text={lines.join('')} lines={lines} onDone={onDone} />);

    const readLines = () =>
      Array.from(document.querySelectorAll('[data-type-line]')).map((el) =>
        (el.textContent ?? '').replace(/\u2060/g, '')
      );

    // 一行一个块级节点，未吐出的字用隐藏占位，因此从一开始两行内容就是完整的
    expect(readLines()).toEqual(lines);

    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(readLines()).toEqual(lines);
    expect(document.querySelectorAll('[data-type-line]').length).toBe(2);
  });

  it('LevelIntro：按回车先补全开场白再进入，点“进入”按钮可直接开始', () => {
    const onStart = vi.fn();
    render(<LevelIntro level={MOCK_LEVEL} onStart={onStart} />);

    // 吐字未完成时按回车：先补全全文，不立刻切走
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onStart).not.toHaveBeenCalled();

    // 再按一次回车：进入关卡
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onStart).toHaveBeenCalledTimes(1);

    // 显式点击“进入”按钮始终直接进入
    cleanup();
    const onStart2 = vi.fn();
    render(<LevelIntro level={MOCK_LEVEL} onStart={onStart2} />);
    fireEvent.click(screen.getByRole('button', { name: /进入/ }));
    expect(onStart2).toHaveBeenCalledTimes(1);
  });
});
