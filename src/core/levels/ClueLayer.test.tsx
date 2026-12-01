import fs from 'node:fs';
import path from 'node:path';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ClueLayer, ClueNotebook, type ClueCard } from './ClueLayer';
import { getAllLevels } from './registry';
import type { SignalDef } from './types';

const SIGNALS: SignalDef[] = [
  { id: 'a', label: '识破陌生收款人', tip: '转给陌生人的卡就是骗局。', hint: '看看收款卡是谁的。' },
  { id: 'b', label: '直拨原号核实', tip: '用原号码打回去最可靠。', hint: '用你本来就存着的号码打给他。' },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('线索笔记', () => {
  it('已发现的显示答案与讲解，未发现的只给方向不剧透', () => {
    render(<ClueNotebook open onClose={() => {}} signals={SIGNALS} found={['a']} coachLog={[]} />);
    expect(screen.getByText('识破陌生收款人')).toBeTruthy();
    expect(screen.getByText('转给陌生人的卡就是骗局。')).toBeTruthy();
    expect(screen.queryByText('直拨原号核实')).toBeNull();
    expect(screen.queryByText('用原号码打回去最可靠。')).toBeNull();
    expect(screen.getByText('尚未发现')).toBeTruthy();
    expect(screen.getByText('方向：用你本来就存着的号码打给他。')).toBeTruthy();
    expect(screen.getByText('1/2')).toBeTruthy();
  });

  it('按 Esc 合上，关闭时不渲染', () => {
    const onClose = vi.fn();
    render(<ClueNotebook open onClose={onClose} signals={SIGNALS} found={[]} coachLog={[]} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    cleanup();
    render(<ClueNotebook open={false} onClose={onClose} signals={SIGNALS} found={[]} coachLog={[]} />);
    expect(screen.queryByLabelText('线索笔记')).toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('只回顾最近 4 条情境提醒', () => {
    const log = Array.from({ length: 6 }, (_, i) => ({ key: `k${i}`, text: `提醒${i}`, tone: 'tip' as const }));
    render(<ClueNotebook open onClose={() => {}} signals={SIGNALS} found={[]} coachLog={log} />);
    expect(screen.queryByText('提醒1')).toBeNull();
    expect(screen.getByText('提醒2')).toBeTruthy();
    expect(screen.getByText('提醒5')).toBeTruthy();
  });
});

describe('即时教学卡片', () => {
  const clue: ClueCard = { key: 'clue-a', kind: 'clue', tone: 'good', title: '识破陌生收款人', text: '讲解', index: 1, total: 5 };
  const tip: ClueCard = { key: 'coach-x', kind: 'coach', tone: 'warn', title: '先别急', text: '换条渠道核实' };

  it('线索卡显示入册进度，提醒卡显示标题', () => {
    render(<ClueLayer cards={[clue, tip]} onDismiss={() => {}} />);
    expect(screen.getByText('1/5')).toBeTruthy();
    expect(screen.getByText('识破陌生收款人')).toBeTruthy();
    expect(screen.getByText('先别急')).toBeTruthy();
  });

  it('最多同时显示两张，且到时自动收起，也可手动收起', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    const extra: ClueCard = { ...tip, key: 'coach-y', text: '第三张' };
    render(<ClueLayer cards={[clue, tip, extra]} onDismiss={onDismiss} />);
    expect(screen.queryByText('讲解')).toBeNull();
    expect(screen.getAllByRole('status')).toHaveLength(2);
    fireEvent.click(screen.getAllByLabelText('收起提示')[0]);
    expect(onDismiss).toHaveBeenCalledWith('coach-x');
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(onDismiss).toHaveBeenCalledWith('coach-y');
  });
});

describe('关卡线索契约', () => {
  const levels = getAllLevels();

  it('每条破绽都有讲解与不剧透的方向提示，并在关卡代码里真正被记录', () => {
    for (const lvl of levels) {
      const src = fs.readFileSync(path.join(process.cwd(), 'src/levels', lvl.id, 'Level.tsx'), 'utf8');
      for (const sig of lvl.signals) {
        expect(sig.tip.length, `${lvl.id}/${sig.id} tip`).toBeGreaterThan(8);
        expect(sig.hint.length, `${lvl.id}/${sig.id} hint`).toBeGreaterThan(3);
        expect(sig.hint).not.toBe(sig.label);
        expect(src.includes(`'${sig.id}'`), `${lvl.id} never notes ${sig.id}`).toBe(true);
      }
    }
  });

  it('第 7 幕新增背景破绽：说在医院，背景却是家里客厅', () => {
    const l7 = levels.find((l) => l.id === 'l7-deepfake-call');
    const sig = l7?.signals.find((s) => s.id === 'bg-mismatch');
    expect(sig).toBeDefined();
    expect(sig!.label).toContain('说在医院，背景却是家里客厅');
    expect(sig!.hint).not.toMatch(/客厅|书架|落地灯/);
    const src = fs.readFileSync(path.join(process.cwd(), 'src/levels/l7-deepfake-call/Level.tsx'), 'utf8');
    expect(src).toMatch(/noteSignal\('bg-mismatch'\)/);
  });
});
