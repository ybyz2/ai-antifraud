import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelApi } from '../../core/levels/types';
import Level7DeepfakeCall from './Level';
import {
  buildDadChatSteps,
  buildExposePlan,
  buildIgnoreMessage,
  DAD_PHONE_RAW,
  resolveDialTarget,
} from './data';

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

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

function advanceChatScript() {
  for (let i = 0; i < 4; i += 1) {
    act(() => {
      vi.advanceTimersByTime(1500);
    });
  }
}

describe('第 7 幕 爸爸的视频电话：原号通话自动挂断、防复读、氛围联系人与事实连续性', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('直拨原号：真爸爸说完自动挂断并写入通话记录；再次拨打占线且发短信，绝不复读录音', () => {
    const api = createMockApi();
    let realDadOnEnded: (() => void) | undefined;
    (api.audio.playVoice as ReturnType<typeof vi.fn>).mockImplementation((src, opts) => {
      if (typeof src === 'string' && src.includes('real-dad-call.mp3')) {
        realDadOnEnded = opts?.onEnded;
      }
    });

    render(<Level7DeepfakeCall api={api} />);

    // 挂断来电直接进微信，校验拒接分支绝不穿帮说“医院走廊信号太差断了”
    fireEvent.click(screen.getByRole('button', { name: '挂断' }));
    expect(screen.getByText(/羽绒服翻出来穿上/)).toBeTruthy();
    expect(screen.getByText(/你奶奶今天去复查血压/)).toBeTruthy();
    expect(screen.getByText(/元旦放几天假/)).toBeTruthy();

    advanceChatScript();
    expect(screen.getByText(/怎么把视频挂了？爸在医院急死了/)).toBeTruthy();
    expect(screen.queryByText(/医院走廊信号太差断了/)).toBeNull();
    expect(api.noteSignal).not.toHaveBeenCalledWith('short-drop');

    // 未截图也未测试挥手转头时，绝不提前剧透对应选项
    expect(screen.queryByRole('button', { name: /截图/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /挥手|转头/ })).toBeNull();

    // 首次拨打真爸爸原手机号
    fireEvent.click(screen.getByRole('button', { name: /拨打爸爸通讯录里的手机号/ }));
    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(api.noteSignal).toHaveBeenCalledWith('real-phone');
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/我在家呢，你奶奶好好的刚吃完晚饭/)).toBeTruthy();

    // 模拟真实音频播完 -> 爸爸主动挂断 -> 自动落回 iOS 最近通话并记入记录
    act(() => {
      vi.advanceTimersByTime(2000);
      realDadOnEnded?.();
    });
    expect(screen.getByText('对方已挂断')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    const recentsList = screen.getByRole('list', { name: '最近通话' });
    expect(within(recentsList).getByText(/去电 00:0/)).toBeTruthy();
    expect(within(recentsList).getByText('外卖骑手')).toBeTruthy();
    expect(within(recentsList).getByText('快递柜通知')).toBeTruthy();
    expect(within(recentsList).getByText('妈')).toBeTruthy();
    expect(within(recentsList).getByText('林晓')).toBeTruthy();

    // 再次点击爸爸重拨 -> 走占线流程并弹出短信横幅，绝不再次播放 real-dad-call.mp3
    const dadRecentButtons = within(recentsList)
      .getAllByRole('listitem')
      .filter((el) => el.tagName === 'BUTTON');
    fireEvent.click(dadRecentButtons[0]);
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByText('对方正在通话中')).toBeTruthy();
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.getByText(/对方正忙/)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText(/刚打通客服冻结微信了，别担心，直接举报那个骗子就行/)).toBeTruthy();

    // 第三次重拨：安静占线，不再复读语音也不重复刷短信
    const dadButtonsAgain = screen
      .getByRole('list', { name: '最近通话' })
      .querySelectorAll('button');
    fireEvent.click(dadButtonsAgain[0]);
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);

    // 返回微信：移除冗余拨打按钮，按仅核实原号的事实生成拆穿文案并完成 verified 结局
    fireEvent.click(screen.getByRole('button', { name: '微信' }));
    expect(screen.queryByRole('button', { name: /拨打爸爸通讯录里的手机号/ })).toBeNull();
    const exposeBtn = screen.getByRole('button', { name: /刚打通爸爸手机，他在家陪奶奶呢/ });
    fireEvent.click(exposeBtn);

    expect(screen.queryByText(/挥手|转头|客厅/)).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1700);
    });
    expect(screen.getByText(/已被原主申请冻结/)).toBeTruthy();
    expect(api.finish).toHaveBeenCalledWith('verified');
  });

  it('静音或音频未触发 onEnded 时，按 1.5x 校准的兜底定时器依然自动挂断', () => {
    const api = createMockApi();
    render(<Level7DeepfakeCall api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '挂断' }));
    advanceChatScript();

    fireEvent.click(screen.getByRole('button', { name: /拨打爸爸通讯录里的手机号/ }));
    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(screen.getByText(/我在家呢，你奶奶好好的刚吃完晚饭/)).toBeTruthy();

    // 不手动触发 onEnded，推进 6900ms 触发 1.5x 兜底自动挂断
    act(() => {
      vi.advanceTimersByTime(6900);
    });
    expect(screen.getByText('对方已挂断')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.getByRole('list', { name: '最近通话' })).toBeTruthy();
  });

  it('微信列表与纯氛围联系人无强制回复按钮，卡号操作表无说教文案', () => {
    const api = createMockApi();
    render(<Level7DeepfakeCall api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '挂断' }));
    advanceChatScript();

    // 点击银行卡气泡：确认不再出现说教式的“收款人李强不是爸爸本人”提示
    fireEvent.click(screen.getByRole('button', { name: /6228 4802 3156 9104/ }));
    expect(api.noteSignal).toHaveBeenCalledWith('stranger-card');
    expect(screen.getByText(/中国农业银行 6228 4802 3156 9104/)).toBeTruthy();
    expect(screen.queryByText(/收款人李强不是爸爸本人/)).toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });

    // 返回微信列表，依次查看纯氛围联系人
    fireEvent.click(screen.getByRole('button', { name: '返回' }));

    for (const [pattern, history] of [
      [/寝室群/, /铁板牛柳涨一块了/],
      [/相亲相爱一家人/, /赣南脐橙挺甜/],
      [/^妈/, /腊肠和辣酱给你寄出去了/],
      [/文件传输助手/, /高等数学期中复习提纲/],
    ] as const) {
      const wxList = screen.getByLabelText('微信聊天列表');
      fireEvent.click(within(wxList).getByRole('button', { name: pattern }));
      expect(screen.getByText(history)).toBeTruthy();
      expect(screen.getByText('输入消息…')).toBeTruthy();
      expect(screen.queryByRole('button', { name: /拨打爸爸/ })).toBeNull();
      expect(screen.queryByRole('button', { name: /太可疑了/ })).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: '返回' }));
    }
  });

  it('接听视频并截图 + 转头测出破绽：聊天选项严格匹配转头与截图查看顺序，不剧透', () => {
    const api = createMockApi();
    const { container } = render(<Level7DeepfakeCall api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '接听' }));
    // 视频通话界面不显示主角镜头，也不显示翻转镜头按钮
    expect(screen.queryByRole('button', { name: '翻转' })).toBeNull();
    // 截图
    fireEvent.click(screen.getByRole('button', { name: '截图' }));

    // 等开场白就绪，触发“转头”测试
    act(() => {
      vi.advanceTimersByTime(4300);
    });
    fireEvent.click(screen.getByRole('button', { name: /爸往旁边转下头/ }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(api.noteSignal).toHaveBeenCalledWith('face-glitch');

    // 结束 turn 片段 -> 进入 drop 片段 -> 结束 drop 片段 -> finishDrop(900ms) 进入聊天
    const activeTurnVideo = container.querySelector('video[data-active="true"]');
    if (activeTurnVideo) {
      fireEvent.ended(activeTurnVideo);
    } else {
      act(() => {
        vi.advanceTimersByTime(4200);
      });
    }
    expect(api.noteSignal).toHaveBeenCalledWith('short-drop');

    const activeDropVideo = container.querySelector('video[data-active="true"]');
    if (activeDropVideo) {
      fireEvent.ended(activeDropVideo);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    } else {
      act(() => {
        vi.advanceTimersByTime(4200);
      });
    }

    advanceChatScript();
    expect(screen.getByText(/医院走廊信号太差断了/)).toBeTruthy();

    // 精准显示“转头”而非“挥手”；未点开截图前先给中性查看入口，不直接剧透“家里客厅”
    expect(screen.getByRole('button', { name: /刚才转头时你侧脸怎么变形了/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /挥手/ })).toBeNull();
    expect(screen.getByRole('button', { name: '查看刚才的视频截图' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /家里客厅/ })).toBeNull();

    // 点开截图对比后再关闭，出现客厅背景质疑并记入 bg-mismatch
    fireEvent.click(screen.getByRole('button', { name: '查看刚才的视频截图' }));
    expect(api.noteSignal).toHaveBeenCalledWith('bg-mismatch');
    expect(screen.getByText(/今天 22:42 · 屏幕截图/)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('button', { name: /截图里你身后明明是家里客厅/ })).toBeTruthy();
  });

  it('在聊天脚本发完前提前核实并拆穿后，立即暂停剧本，骗子不再发送幽灵消息', () => {
    const api = createMockApi();
    render(<Level7DeepfakeCall api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '挂断' }));
    // 不等骗子发完三条消息，直接点顶栏聊天信息拨打真爸爸原手机号
    fireEvent.click(screen.getByRole('button', { name: '聊天信息' }));
    fireEvent.click(screen.getByRole('button', { name: /138 0712 6219/ }));
    act(() => {
      vi.advanceTimersByTime(1900);
    });
    act(() => {
      vi.advanceTimersByTime(6900);
    });
    act(() => {
      vi.advanceTimersByTime(1200);
    });

    fireEvent.click(screen.getByRole('button', { name: '微信' }));
    fireEvent.click(screen.getByRole('button', { name: /刚打通爸爸手机/ }));

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(api.finish).toHaveBeenCalledWith('verified');
    expect(screen.queryByText(/千万先别告诉你妈/)).toBeNull();
    expect(screen.queryByText(/6228 4802 3156 9104/)).toBeNull();
  });

  it('纯函数 buildDadChatSteps / buildExposePlan / buildIgnoreMessage 严格按已查证据分流', () => {
    expect(buildDadChatSteps('rejected')[0]?.message.text).toContain('怎么把视频挂了');
    expect(buildDadChatSteps('user-hangup')[0]?.message.text).toContain('怎么刚接通就挂了');
    expect(buildDadChatSteps('auto-drop')[0]?.message.text).toContain('医院走廊信号太差断了');

    const base = {
      realPhoneVerified: true,
      faceGlitchKind: null,
      sawShortDrop: false,
      bgMismatchFound: false,
      sawStrangerCard: false,
    } as const;

    const onlyPhone = buildExposePlan(base);
    expect(onlyPhone.variant).toBe('phone-only');
    expect(onlyPhone.sentText).not.toMatch(/挥手|转头|客厅|李强|十几秒/);

    const waveAndBg = buildExposePlan({
      ...base,
      faceGlitchKind: 'wave',
      bgMismatchFound: true,
    });
    expect(waveAndBg.variant).toBe('phone-glitch-bg');
    expect(waveAndBg.sentText).toContain('挥手');
    expect(waveAndBg.sentText).toContain('家里客厅');
    expect(waveAndBg.sentText).not.toContain('转头');

    const turnOnly = buildExposePlan({ ...base, faceGlitchKind: 'turn' });
    expect(turnOnly.variant).toBe('phone-glitch');
    expect(turnOnly.sentText).toContain('转头');
    expect(turnOnly.sentText).not.toContain('挥手');

    const cardOnly = buildExposePlan({ ...base, sawStrangerCard: true });
    expect(cardOnly.variant).toBe('phone-card');
    expect(cardOnly.sentText).toContain('李强');

    expect(
      buildIgnoreMessage({ ...base, realPhoneVerified: false, faceGlitchKind: 'turn' })
    ).toContain('转头');
    expect(buildIgnoreMessage({ ...base, realPhoneVerified: false })).not.toMatch(/挥手|转头|李强/);
  });

  it('拨号键盘严格按输入号码分流：任意短号提示空号、陌生手机号无法接通、96110 进专线，仅原号接通真爸爸', () => {
    // 纯函数分流单元测试
    expect(resolveDialTarget('')).toBeNull();
    expect(resolveDialTarget(DAD_PHONE_RAW)?.kind).toBe('dad');
    expect(resolveDialTarget('96110')?.kind).toBe('hotline');
    expect(resolveDialTarget('110')?.kind).toBe('police');
    expect(resolveDialTarget('13907128412')?.name).toBe('妈');
    expect(resolveDialTarget('13612345678')?.kind).toBe('unreachable');
    expect(resolveDialTarget('12345')?.kind).toBe('invalid');

    const api = createMockApi();
    render(<Level7DeepfakeCall api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '挂断' }));
    fireEvent.click(screen.getByRole('button', { name: '打开电话记录' }));
    fireEvent.click(screen.getByRole('button', { name: '拨号键盘' }));

    const keypadGroup = screen.getByRole('group', { name: '拨号数字键盘' });

    // 空输入点拨号不接通爸爸
    fireEvent.click(screen.getByRole('button', { name: '拨号' }));
    expect(screen.queryByText('正在呼叫… 手机')).toBeNull();
    expect(api.audio.playVoice).not.toHaveBeenCalled();

    // 输入任意短号 12345 -> 显示空号并写回最近通话，绝不接通真爸爸
    for (const d of ['1', '2', '3', '4', '5']) {
      fireEvent.click(within(keypadGroup).getByRole('button', { name: new RegExp(`^${d}`) }));
    }
    fireEvent.click(screen.getByRole('button', { name: '拨号' }));
    expect(screen.getByRole('heading', { name: '12345' })).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(950);
    });
    expect(screen.getByText(/您拨打的号码是空号/)).toBeTruthy();
    expect(api.audio.playVoice).not.toHaveBeenCalled();
    expect(api.noteSignal).not.toHaveBeenCalledWith('real-phone');

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(within(screen.getByRole('list', { name: '最近通话' })).getByText('12345')).toBeTruthy();

    // 输入爸爸真实手机号 13807126219 -> 实时显示匹配“爸爸”，拨打后接通真爸爸
    fireEvent.click(screen.getByRole('button', { name: '拨号键盘' }));
    const keypadGroup2 = screen.getByRole('group', { name: '拨号数字键盘' });
    for (const d of DAD_PHONE_RAW.split('')) {
      fireEvent.click(within(keypadGroup2).getByRole('button', { name: new RegExp(`^${d}`) }));
    }
    expect(screen.getByText('爸爸')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '拨号' }));
    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(api.noteSignal).toHaveBeenCalledWith('real-phone');
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);
  });
});
