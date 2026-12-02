import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelApi } from '../../core/levels/types';
import Level6VoiceClone from './Level';
import {
  buildDormAskCopy,
  buildFakeExposeOptions,
  buildRealAskCopy,
  REAL_CALL_FALLBACK_MS,
  type VerificationEvidence,
} from './data';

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

const EMPTY_EVIDENCE: VerificationEvidence = {
  calledRealChenyu: false,
  textedRealChenyu: false,
  askedDormGroup: false,
  sawMomentsAlibi: false,
  triedVideoCall: false,
  testedDormSecret: false,
  checkedBankCard: false,
  checkedFakeProfile: false,
};

function advanceFakeScript() {
  for (let i = 0; i < 6; i += 1) {
    act(() => {
      vi.advanceTimersByTime(1500);
    });
  }
}

describe('第 6 幕 他的声音：通话状态机、氛围联系人与严格事实连续性', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('给真陈宇打语音：播完自动挂断并记录时长，移除底部拨打芯片；再拨打走忙线且不复读录音', () => {
    const api = createMockApi();
    let capturedOnEnded: (() => void) | undefined;
    (api.audio.playVoice as ReturnType<typeof vi.fn>).mockImplementation((_src, opts) => {
      capturedOnEnded = opts?.onEnded;
    });

    render(<Level6VoiceClone api={api} />);

    const list = screen.getByLabelText('聊天列表');
    fireEvent.click(within(list).getByRole('button', { name: /陈宇（室友）/ }));
    expect(screen.getByText(/卤肉饭/)).toBeTruthy();

    // 首次拨打真陈宇
    fireEvent.click(screen.getByRole('button', { name: /发起语音通话/ }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);
    expect(api.noteSignal).toHaveBeenCalledWith('new-acct');
    expect(screen.getByText(/我在图书馆啊，没出啥事啊/)).toBeTruthy();

    // 模拟语音播完 -> 对方主动挂断 -> 自动关闭并记入聊天记录
    act(() => {
      capturedOnEnded?.();
    });
    expect(screen.getByText('对方已挂断')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.queryByText('对方已挂断')).toBeNull();
    expect(screen.getByText(/语音通话 00:/)).toBeTruthy();

    // 通话完成后底部不再出现多余的“发起语音通话”芯片
    expect(screen.queryByRole('button', { name: /发起语音通话/ })).toBeNull();

    // 从顶栏再次拨打 -> 短暂振铃后对方正忙，绝不再播放 real-call.mp3
    fireEvent.click(screen.getByRole('button', { name: '语音' }));
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.getByText('对方正忙，已挂断')).toBeTruthy();
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);

    // 忙线结束记入聊天记录，且首次重拨收到一条自然短消息
    act(() => {
      vi.advanceTimersByTime(1700);
    });
    expect(screen.getByText('语音通话 对方正忙')).toBeTruthy();
    expect(screen.getByText(/刚进图书馆静音区不方便接语音了/)).toBeTruthy();

    // 第三次重拨：仍走忙线记录，但不重复刷屏同一条文字
    fireEvent.click(screen.getByRole('button', { name: '语音' }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText('语音通话 对方正忙')).toHaveLength(2);
    expect(screen.getAllByText(/刚进图书馆静音区不方便接语音了/)).toHaveLength(1);
  });

  it('静音或浏览器拦截语音播放时，真陈宇通话仍会按 1.5x 兜底计时器自动挂断', () => {
    const api = createMockApi();
    render(<Level6VoiceClone api={api} />);

    const list = screen.getByLabelText('聊天列表');
    fireEvent.click(within(list).getByRole('button', { name: /陈宇（室友）/ }));
    fireEvent.click(screen.getByRole('button', { name: /发起语音通话/ }));

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/我在图书馆啊，没出啥事啊/)).toBeTruthy();

    // 不触发 onEnded，推进至 1.5x 校准兜底时间后同样自动挂断
    act(() => {
      vi.advanceTimersByTime(REAL_CALL_FALLBACK_MS + 100);
    });
    expect(screen.getByText('对方已挂断')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.queryByText('对方已挂断')).toBeNull();
    expect(screen.getByText(/语音通话 00:/)).toBeTruthy();
  });

  it('氛围联系人（妈、班级群、林晓、文件传输助手、校园卡、班长）无强制选项、无返回按钮、无刻意说教', () => {
    const api = createMockApi();
    render(<Level6VoiceClone api={api} />);

    const ambientCases: Array<[RegExp, RegExp]> = [
      [/^妈/, /下周末放假回不回来/],
      [/^计科2401班级群/, /计算中心 405 机房/],
      [/^林晓/, /东湖绿道夜跑 5 公里/],
      [/^文件传输助手/, /计网实验三拓扑图\.pkt/],
      [/^校园卡服务号/, /黄焖鸡米饭 16\.00 元/],
      [/^班长周明/, /体测补测表/],
    ];

    for (const [rowPattern, historyPattern] of ambientCases) {
      const list = screen.getByLabelText('聊天列表');
      fireEvent.click(within(list).getByRole('button', { name: rowPattern }));
      expect(screen.getAllByText(historyPattern).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('输入消息…')).toBeTruthy();
      expect(screen.queryByRole('button', { name: /回到假号|返回假号|直接拒绝/ })).toBeNull();
      expect(screen.queryByText(/任何人在群里收钱|有事打电话最靠谱|转账解冻的都是诈骗/)).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: '返回' }));
    }

    // 检查朋友圈无反诈说教转发
    fireEvent.click(screen.getByRole('button', { name: '发现' }));
    expect(screen.getByText(/阳台那盆多肉终于出状态了/)).toBeTruthy();
    expect(screen.queryByText(/警惕 AI 换脸/)).toBeNull();
  });

  it('未通过假号好友申请前，在 寝室群与旧号绝不剧透“骑车撞人”与“三千”', () => {
    const api = createMockApi();
    render(<Level6VoiceClone api={api} />);

    // 先去 寝室群问
    fireEvent.click(within(screen.getByLabelText('聊天列表')).getByRole('button', { name: /寝室群/ }));
    const dormChip = screen.getByRole('button', { name: /你旧号被封了吗/ });
    expect(dormChip).toBeTruthy();
    expect(screen.queryByText(/骑车撞人|三千/)).toBeNull();

    // 回到列表再去真陈宇旧号
    fireEvent.click(screen.getByRole('button', { name: '返回' }));
    fireEvent.click(within(screen.getByLabelText('聊天列表')).getByRole('button', { name: /陈宇（室友）/ }));
    expect(screen.getByRole('button', { name: /说你旧号被封了加我/ })).toBeTruthy();
    expect(screen.queryByText(/骑车撞人|三千/)).toBeNull();
  });

  it('只在 寝室群核实时，回假号拆穿只说在宿舍群问过，绝不串台说打过语音', () => {
    const api = createMockApi();
    render(<Level6VoiceClone api={api} />);

    // 先通过假号并走完脚本
    fireEvent.click(screen.getByRole('button', { name: '通过' }));
    advanceFakeScript();
    expect(screen.getByText(/周海涛/)).toBeTruthy();

    // 返回列表去 寝室群核实
    fireEvent.click(screen.getByRole('button', { name: '返回' }));
    fireEvent.click(within(screen.getByLabelText('聊天列表')).getByRole('button', { name: /寝室群/ }));
    fireEvent.click(screen.getByRole('button', { name: /@陈宇 刚有个新号说你骑车撞人急用三千/ }));
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(api.noteSignal).toHaveBeenCalledWith('new-acct');
    expect(screen.getByText(/我一直在图书馆四楼写计网实验呢/)).toBeTruthy();

    // 回到假号聊天：提示语严格对应 寝室群核实，不提“打了语音”
    fireEvent.click(screen.getByRole('button', { name: '回到假号聊天拆穿并举报' }));
    const exposeBtn = screen.getByRole('button', { name: /刚在寝室群里问了真陈宇/ });
    expect(exposeBtn).toBeTruthy();
    expect(screen.queryByRole('button', { name: /打了语音/ })).toBeNull();

    fireEvent.click(exposeBtn);
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByText('已投诉并将该账号加入黑名单')).toBeTruthy();
    expect(api.finish).toHaveBeenCalledWith('verified');
  });

  it('视频通话秒挂干净记入“视频通话 对方已拒绝”；中途拉黑后脚本暂停不再刷鬼消息', () => {
    const api = createMockApi();
    render(<Level6VoiceClone api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '通过' }));
    advanceFakeScript();

    // 试探视频通话
    fireEvent.click(screen.getByRole('button', { name: /打个视频看看你人没事吧/ }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText('视频通话 对方已拒绝')).toBeTruthy();
    expect(api.noteSignal).toHaveBeenCalledWith('refuse-video');

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText(/地下通道没信号打不了视频/)).toBeTruthy();

    // 点开银行卡收款信息 -> 留意周海涛，再按 Escape 关闭转账弹窗
    fireEvent.click(screen.getByRole('button', { name: /银行卡收款信息/ }));
    expect(api.noteSignal).toHaveBeenCalledWith('diff-holder');
    expect(screen.getByRole('dialog', { name: '转账到银行卡' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: '转账到银行卡' })).toBeNull();

    // 此时展示严格贴合“视频秒挂 + 陌生人周海涛”的拉黑芯片（未提图书馆或聚餐答不出）
    expect(screen.getByRole('button', { name: /视频秒挂，收款户名还是陌生人周海涛/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /图书馆|答不出/ })).toBeNull();

    // 验证中途直接投诉拉黑会暂停脚本不再刷出后续消息
    cleanup();
    const api2 = createMockApi();
    render(<Level6VoiceClone api={api2} />);
    fireEvent.click(screen.getByRole('button', { name: '通过' }));
    fireEvent.click(screen.getByRole('button', { name: '投诉并拉黑' }));
    advanceFakeScript();
    expect(api2.finish).toHaveBeenCalledWith('blocked');
    expect(screen.queryByText(/我在外地骑车把人撞了/)).toBeNull();
    expect(screen.queryByText(/周海涛/)).toBeNull();
  });

  it('纯函数 buildFakeExposeOptions / AskCopy 按每条核实路径精准分支不穿帮', () => {
    expect(buildRealAskCopy(false).chipLabel).not.toMatch(/撞人|三千/);
    expect(buildRealAskCopy(true).chipLabel).toMatch(/撞人/);
    expect(buildDormAskCopy(false).chipLabel).not.toMatch(/撞人|三千/);
    expect(buildDormAskCopy(true).chipLabel).toMatch(/撞人/);

    expect(buildFakeExposeOptions(EMPTY_EVIDENCE)).toEqual([]);

    const callOnly = buildFakeExposeOptions({ ...EMPTY_EVIDENCE, calledRealChenyu: true });
    expect(callOnly[0]?.channel).toBe('real-call');
    expect(callOnly[0]?.outcome).toBe('verified');
    expect(callOnly[0]?.sentText).toContain('语音电话');
    expect(callOnly[0]?.sentText).not.toContain('宿舍群');

    const textOnly = buildFakeExposeOptions({ ...EMPTY_EVIDENCE, textedRealChenyu: true });
    expect(textOnly[0]?.channel).toBe('real-text');
    expect(textOnly[0]?.sentText).toContain('发消息');
    expect(textOnly[0]?.sentText).not.toContain('语音');

    const dormOnly = buildFakeExposeOptions({ ...EMPTY_EVIDENCE, askedDormGroup: true });
    expect(dormOnly[0]?.channel).toBe('dorm-group');
    expect(dormOnly[0]?.sentText).toContain('寝室群');
    expect(dormOnly[0]?.sentText).not.toContain('语音');

    const momentsOnly = buildFakeExposeOptions({ ...EMPTY_EVIDENCE, sawMomentsAlibi: true });
    expect(momentsOnly[0]?.channel).toBe('moments-alibi');
    expect(momentsOnly[0]?.outcome).toBe('verified');
    expect(momentsOnly[0]?.sentText).toContain('21:38');

    const bankOnly = buildFakeExposeOptions({ ...EMPTY_EVIDENCE, checkedBankCard: true });
    expect(bankOnly[0]?.channel).toBe('diff-holder');
    expect(bankOnly[0]?.outcome).toBe('blocked');
    expect(bankOnly[0]?.sentText).toContain('周海涛');
    expect(bankOnly[0]?.sentText).not.toContain('图书馆');

    const videoAndSecret = buildFakeExposeOptions({
      ...EMPTY_EVIDENCE,
      triedVideoCall: true,
      testedDormSecret: true,
    });
    expect(videoAndSecret[0]?.channel).toBe('video-and-secret');
    expect(videoAndSecret[0]?.sentText).not.toContain('周海涛');
  });

  it('仅通过旧号文字核实时，拆穿话术严格对应发消息确认，且通讯录可查验资料卡并按 Escape 关闭', () => {
    const api = createMockApi();
    render(<Level6VoiceClone api={api} />);

    // 先从通讯录查看真陈宇资料卡并用 Escape 关闭
    fireEvent.click(screen.getByRole('button', { name: '通讯录' }));
    const dir = screen.getByLabelText('通讯录列表');
    fireEvent.click(within(dir).getByRole('button', { name: /陈宇（室友）/ }));
    expect(screen.getByRole('dialog', { name: '联系人资料' })).toBeTruthy();
    expect(screen.getByText(/chenyu_cs24/)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: '联系人资料' })).toBeNull();

    // 切回微信并通过假号
    fireEvent.click(screen.getByRole('button', { name: '微信' }));
    fireEvent.click(screen.getByRole('button', { name: '通过' }));
    advanceFakeScript();

    // 返回列表找真陈宇旧号发文字核实（不打语音）
    fireEvent.click(screen.getByRole('button', { name: '返回' }));
    fireEvent.click(within(screen.getByLabelText('聊天列表')).getByRole('button', { name: /陈宇（室友）/ }));
    fireEvent.click(screen.getByRole('button', { name: /刚有个新号说你骑车撞人急用三千/ }));
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(api.noteSignal).toHaveBeenCalledWith('new-acct');
    expect(screen.getByText(/我一直在图书馆四楼写计网实验，旧号也没被封/)).toBeTruthy();

    // 回到假号聊天：拆穿话术只提“发消息核实”，不提“打了语音”也不提“宿舍群”
    fireEvent.click(screen.getByRole('button', { name: '回到假号聊天拆穿并举报' }));
    expect(screen.getByRole('button', { name: /刚给真陈宇旧号发消息核实了/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /打了语音|寝室群/ })).toBeNull();
  });
});
