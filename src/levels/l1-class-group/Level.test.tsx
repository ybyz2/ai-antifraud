import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelApi } from '../../core/levels/types';
import Level1ClassGroup from './Level';
import { buildExposeOptions } from './data';

function createMockApi(): LevelApi {
  return {
    noteSignal: vi.fn(),
    finish: vi.fn(),
    sfx: {
      pop: vi.fn(),
      notify: vi.fn(),
      ringtoneStart: vi.fn(),
      ringtoneStop: vi.fn(),
      success: vi.fn(),
      fail: vi.fn(),
      glitch: vi.fn(),
      typing: vi.fn(),
    },
    audio: {
      playVoice: vi.fn(),
      stopVoice: vi.fn(),
    },
  };
}

describe('第 1 幕 班级群核实、通话自动挂断与氛围联系人', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('给班长发消息并回到班级群时，提示的是问过班长周明，而非问过老师', () => {
    const api = createMockApi();
    render(<Level1ClassGroup api={api} />);

    for (let i = 0; i < 4; i += 1) {
      act(() => {
        vi.advanceTimersByTime(2000);
      });
    }

    const sessionList = screen.getByLabelText('聊天列表');
    fireEvent.click(within(sessionList).getByRole('button', { name: /班长周明/ }));
    expect(screen.getByText(/明天早八点名/)).toBeTruthy();
    expect(screen.getByText(/晚点名表格我帮你勾上了/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /班群里刚发的 268 教材费通知是真的吗/ }));
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getAllByText(/20:58 有三个陌生号扫旧群二维码混进来了/).length).toBeGreaterThanOrEqual(1);
    expect(api.noteSignal).toHaveBeenCalledWith('verified-real');

    fireEvent.click(screen.getByRole('button', { name: '返回班级群' }));
    expect(screen.getByRole('button', { name: /刚问过班长周明了/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /刚问了真王老师|刚私聊问了真王老师/ })).toBeNull();
  });

  it('给真王老师打语音：老师说完自动挂断；再次拨打走忙线并文字回复，不再重复复读语音', () => {
    const api = createMockApi();
    let capturedOnEnded: (() => void) | undefined;
    (api.audio.playVoice as ReturnType<typeof vi.fn>).mockImplementation((_src, opts) => {
      capturedOnEnded = opts?.onEnded;
    });

    render(<Level1ClassGroup api={api} />);
    const sessionList = screen.getByLabelText('聊天列表');
    fireEvent.click(within(sessionList).getByRole('button', { name: /王老师（计算机导论）/ }));

    // 首次拨打
    fireEvent.click(screen.getByRole('button', { name: '发起语音通话' }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/喂？没有啊，我从来没在群里收过钱/)).toBeTruthy();

    // 模拟老师语音播完 -> 老师主动挂断并自动关闭通话浮层回到班级群
    act(() => {
      capturedOnEnded?.();
    });
    expect(screen.getByText('对方已挂断')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.queryByText('对方已挂断')).toBeNull();
    expect(screen.getByRole('button', { name: /刚给真王老师打了语音/ })).toBeTruthy();

    // 切回真王老师私聊，确认已有通话记录且底部不再显示“发起语音通话”选项
    fireEvent.click(within(sessionList).getByRole('button', { name: /王老师（计算机导论）/ }));
    expect(screen.getAllByText(/语音通话 00:/).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('button', { name: '发起语音通话' })).toBeNull();

    // 若玩家点击顶栏再次拨打 -> 走忙线拒接并回一条文字，不再重复播放录音
    fireEvent.click(screen.getByRole('button', { name: '语音通话' }));
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByText('对方正忙，已挂断')).toBeTruthy();
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(1800);
    });
    expect(screen.getAllByText(/我正切回群里看情况呢，先不语音了/).length).toBeGreaterThanOrEqual(1);
  });

  it('已移除辅导员联系人；氛围联系人（林晓、寝室群、妈、文件传输助手）无 406 标识、无刻意说教与强制选项', () => {
    const api = createMockApi();
    render(<Level1ClassGroup api={api} />);
    const sessionList = screen.getByLabelText('聊天列表');

    // 已删除辅导员，且联系人/群名不再带 406
    expect(screen.queryByText(/辅导员/)).toBeNull();
    expect(screen.queryByText(/406/)).toBeNull();

    // 点开妈妈、林晓、寝室群、文件传输助手，均有真实历史记录且底部是安静的“输入消息…”
    for (const [pattern, historyText] of [
      [/^妈/, /武汉这周降温了/],
      [/^林晓/, /东湖夜跑 5 公里/],
      [/^寝室群/, /指甲剪/],
      [/^文件传输助手/, /寝室十月电费AA/],
    ] as const) {
      fireEvent.click(within(sessionList).getByRole('button', { name: pattern }));
      expect(screen.getAllByText(historyText).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('输入消息…')).toBeTruthy();
      expect(screen.queryByRole('button', { name: /返回班级群/ })).toBeNull();
    }

    // 确认已去除刻意说教的缴费平台提示
    expect(screen.queryByText(/pay\.jcu\.edu\.cn/)).toBeNull();
  });

  it('不同查证途径各自生成精准的拆穿话术（不串台）', () => {
    const base = {
      teacherTextConfirmed: false,
      teacherCallConfirmed: false,
      monitorConfirmed: false,
      studyRepConfirmed: false,
      sawDupTeacher: false,
      sawFakeProfile: false,
      sawPersonalQr: false,
      sawFakeSeal: false,
    };

    expect(buildExposeOptions({ ...base, monitorConfirmed: true })[0]?.channel).toBe('monitor');
    expect(buildExposeOptions({ ...base, teacherCallConfirmed: true })[0]?.channel).toBe('teacher-call');
    expect(buildExposeOptions({ ...base, teacherTextConfirmed: true })[0]?.channel).toBe('teacher-text');
    expect(
      buildExposeOptions({ ...base, teacherTextConfirmed: true, monitorConfirmed: true })[0]?.channel
    ).toBe('teacher-and-monitor');
    expect(buildExposeOptions({ ...base, studyRepConfirmed: true })[0]?.channel).toBe('study-rep');
    expect(buildExposeOptions({ ...base, sawPersonalQr: true })[0]?.channel).toBe('personal-qr');
    expect(
      buildExposeOptions({ ...base, sawPersonalQr: true, sawFakeSeal: true })[0]?.channel
    ).toBe('seal-and-qr');
    expect(buildExposeOptions({ ...base, sawFakeProfile: true })[0]?.channel).toBe('fake-profile');
  });
});
