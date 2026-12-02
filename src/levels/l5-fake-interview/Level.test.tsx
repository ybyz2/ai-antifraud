import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelApi } from '../../core/levels/types';
import Level5FakeInterview from './Level';
import {
  buildChatPrompts,
  buildMeetingConfrontation,
  EMPTY_EVIDENCE,
  INTERVIEW_VOICES,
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

describe('第 5 幕 丰富邮箱氛围、音画状态机与严格事实连续性', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('QQ 邮箱包含多封日常氛围邮件与完整文件夹，无说教文案且正常邮件举报不结束关卡', () => {
    const api = createMockApi();
    render(<Level5FakeInterview api={api} />);

    const list = screen.getByLabelText('邮件列表');
    expect(within(list).getByText('星海招聘组')).toBeTruthy();
    expect(within(list).getByText('星海科技校园招聘')).toBeTruthy();
    expect(within(list).getByText('江城大学学习通')).toBeTruthy();
    expect(within(list).getByText('GitHub')).toBeTruthy();
    expect(within(list).getByText('江城大学图书馆')).toBeTruthy();
    expect(within(list).getByText('江城大学就业信息网')).toBeTruthy();

    // 点开真实官方投递回执：正文可见投递编号与官网入口，无任何说教提示
    fireEvent.click(within(list).getByRole('button', { name: /星海科技校园招聘/ }));
    expect(screen.getByText(/XH-20261126-4821/)).toBeTruthy();

    // 点开课程提醒与图书馆邮件（纯氛围灯），点击举报不会结束关卡
    fireEvent.click(within(list).getByRole('button', { name: /江城大学学习通/ }));
    expect(screen.getByText(/学号_姓名_实验三\.zip/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '举报' }));
    expect(api.finish).not.toHaveBeenCalled();

    fireEvent.click(within(list).getByRole('button', { name: /江城大学图书馆/ }));
    expect(screen.getByText(/索书号：TP311\/1042/)).toBeTruthy();

    // 切换已发送与草稿箱都能正常阅读正文
    const nav = screen.getByLabelText('邮箱文件夹');
    fireEvent.click(within(nav).getByRole('button', { name: /已发送/ }));
    expect(screen.getByText(/林同学_江城大学计科24级_简历\.pdf/)).toBeTruthy();

    fireEvent.click(within(nav).getByRole('button', { name: /草稿箱/ }));
    expect(screen.getByText(/提示词鲁棒性与评测自动化/)).toBeTruthy();

    // 确认已去除原版的说教文案与剧透
    expect(screen.queryByText(/秋招防骗指南/)).toBeNull();
    expect(screen.queryByText(/日薪 600 是不是太高了点/)).toBeNull();
  });

  it('钓鱼邮件发件人详情仅展示真实技术头字段，且官网页展示真实初筛进度且不剧透会议桥段', () => {
    const api = createMockApi();
    render(<Level5FakeInterview api={api} />);

    fireEvent.click(screen.getByRole('button', { name: /hr@xinghai-tech-recrult\.cn/ }));
    expect(api.noteSignal).toHaveBeenCalledWith('mail-domain');
    expect(screen.getByText(/mail\.bulk-relay-99\.top/)).toBeTruthy();
    expect(screen.getByText(/SPF: fail \/ DKIM: none/)).toBeTruthy();
    expect(screen.queryByText(/与你投递简历的 xinghaitech\.com 不一致/)).toBeNull();

    // 打开官网核对：展示初筛进度，不剧透共享屏幕/验证码/.exe
    fireEvent.click(screen.getByRole('button', { name: '访问星海科技校招官网' }));
    expect(screen.getByText('简历初筛中')).toBeTruthy();
    expect(screen.getByText('当前暂无已安排的面试')).toBeTruthy();
    expect(screen.queryByText(/手机银行报验证码/)).toBeNull();
    expect(screen.queryByText(/\.exe/)).toBeNull();

    // 切回邮箱并测试 Escape 可取消举报弹窗，确认举报后得 refused
    fireEvent.click(screen.getByRole('button', { name: 'QQ邮箱 - 收件箱' }));
    fireEvent.click(screen.getByRole('button', { name: '举报' }));
    expect(screen.getByRole('dialog', { name: '举报邮件' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: '举报邮件' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '举报' }));
    fireEvent.click(screen.getByRole('button', { name: '确认举报' }));
    expect(api.finish).toHaveBeenCalledWith('refused');
  });

  it('会议音频按 onEnded 推进；q1 暂退再重进绝不重复复读 q1-intro.mp3', () => {
    const api = createMockApi();
    const callbacks: Record<string, (() => void) | undefined> = {};
    (api.audio.playVoice as ReturnType<typeof vi.fn>).mockImplementation((src: string, opts) => {
      callbacks[src] = opts?.onEnded;
    });

    render(<Level5FakeInterview api={api} />);

    // 未点邮件里的“加入会议”前，任务栏不应出现腾讯会议
    const taskbar = document.querySelector('footer')!;
    expect(within(taskbar).queryByRole('button', { name: '腾讯会议' })).toBeNull();

    // 首次入会 -> 任务栏自动弹出腾讯会议，并播放 q1-intro.mp3
    fireEvent.click(screen.getByRole('button', { name: '加入会议' }));
    expect(within(taskbar).getByRole('button', { name: '腾讯会议' })).toBeTruthy();

    // 面试关不可开启自拍视频镜头，点击“开启视频”仍保持关闭且不出现主角自拍画中画
    const camBtn = screen.getByRole('button', { name: '开启视频' });
    fireEvent.click(camBtn);
    expect(screen.getByRole('button', { name: '开启视频' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '关闭视频' })).toBeNull();
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);
    expect((api.audio.playVoice as ReturnType<typeof vi.fn>).mock.calls[0][0]).toContain(
      'q1-intro.mp3'
    );

    // 未查证任何线索时在 q1 暂退会议 -> 停止音频并回到邮箱，不提前结算
    fireEvent.click(screen.getByRole('button', { name: '离开会议' }));
    expect(api.audio.stopVoice).toHaveBeenCalled();
    expect(api.finish).not.toHaveBeenCalled();

    // 再次加入会议 -> 自然衔接至可直接自我介绍，不复读 q1-intro.mp3
    fireEvent.click(screen.getByRole('button', { name: '加入会议' }));
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(api.audio.playVoice).toHaveBeenCalledTimes(1);
    expect(screen.getByText('你已重新加入会议')).toBeTruthy();

    // 点击解除静音自我介绍 -> 进入 q2 播放 q2-offer.mp3
    fireEvent.click(screen.getByRole('button', { name: /解除静音，开始自我介绍/ }));
    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(api.audio.playVoice).toHaveBeenCalledTimes(2);
    const q2Src = (api.audio.playVoice as ReturnType<typeof vi.fn>).mock.calls[1][0] as string;
    expect(q2Src).toContain('q2-offer.mp3');

    // q2 语音播完 (onEnded) -> 平滑切入 q3 播放 q3-share.mp3 并推送插件
    act(() => {
      callbacks[q2Src]?.();
    });
    expect(api.audio.playVoice).toHaveBeenCalledTimes(3);
    expect((api.audio.playVoice as ReturnType<typeof vi.fn>).mock.calls[2][0]).toContain(
      'q3-share.mp3'
    );
    expect(screen.getByText('XinghaiTestPlugin_v2.exe')).toBeTruthy();
  });

  it('静音或音频未触发 onEnded 时，按 1.5x 校准兜底时长平稳推进 q1 与 q2', () => {
    const api = createMockApi();
    render(<Level5FakeInterview api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '加入会议' }));
    act(() => {
      vi.advanceTimersByTime(800 + INTERVIEW_VOICES.q1.fallbackMs + 50);
    });
    expect(screen.getByRole('button', { name: /解除静音，开始自我介绍/ })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /解除静音，开始自我介绍/ }));
    act(() => {
      vi.advanceTimersByTime(1850 + INTERVIEW_VOICES.q2.fallbackMs + 50);
    });
    expect(screen.getByText('XinghaiTestPlugin_v2.exe')).toBeTruthy();
  });

  it('q2 期间请对方挥手：先完整触发换脸穿帮再进入 q3；随后可基于真实查证直接拆穿退会', () => {
    const api = createMockApi();
    render(<Level5FakeInterview api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '加入会议' }));
    act(() => {
      vi.advanceTimersByTime(800 + INTERVIEW_VOICES.q1.fallbackMs + 50);
    });

    // 打开会议信息弹窗并按 Escape 关闭
    const infoBtn = screen.getByRole('button', { name: /会议号 809 441 220/ });
    fireEvent.click(infoBtn);
    expect(infoBtn.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText(/免费个人会议室（未认证企业）/)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(infoBtn.getAttribute('aria-expanded')).toBe('false');

    // 打开网络与统计（显示真实技术指标虚拟摄像头与延迟，无人工“面部区域”提示）
    fireEvent.click(screen.getByRole('button', { name: '网络与统计' }));
    expect(screen.getByText('虚拟摄像头 (VirtualCam)')).toBeTruthy();
    expect(screen.getByText('+184 ms')).toBeTruthy();
    expect(screen.queryByText(/高频涂抹/)).toBeNull();
    expect(api.noteSignal).toHaveBeenCalledWith('ai-face');

    // 自我介绍进入 q2 后，趁 q2 期间点击“画面延迟，请对方挥挥手”
    fireEvent.click(screen.getByRole('button', { name: /解除静音，开始自我介绍/ }));
    act(() => {
      vi.advanceTimersByTime(1900);
    });
    fireEvent.click(screen.getByRole('button', { name: '画面延迟，请对方挥挥手' }));

    // 穿帮期间不应被 q3 提前打断
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText('XinghaiTestPlugin_v2.exe')).toBeNull();

    // 穿帮回复结束后顺畅进入 q3
    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(screen.getByText(/摄像头有点问题，不影响面试，我们继续/)).toBeTruthy();
    expect(screen.getByText('XinghaiTestPlugin_v2.exe')).toBeTruthy();

    // 点开插件并拒绝 SmartScreen -> 出现无签名插件相关选项与组合拆穿芯片
    fireEvent.click(screen.getByRole('button', { name: /XinghaiTestPlugin_v2\.exe/ }));
    fireEvent.click(screen.getByRole('button', { name: '不运行' }));
    expect(api.noteSignal).toHaveBeenCalledWith('code-or-plugin');

    const confrontBtn = screen.getByRole('button', { name: /挥手画面穿帮、未知无签名插件，退会！/ });
    fireEvent.click(confrontBtn);
    expect(screen.getByText('你已离开会议')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(950);
    });
    expect(api.finish).toHaveBeenCalledWith('refused');
  });

  it('共享屏幕单窗口/白板拒绝不重复同句；全屏共享及时掐断得 pulledBack 且无幽灵泄露', () => {
    const api = createMockApi();
    render(<Level5FakeInterview api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '加入会议' }));
    act(() => {
      vi.advanceTimersByTime(800 + INTERVIEW_VOICES.q1.fallbackMs + 50);
    });
    fireEvent.click(screen.getByRole('button', { name: /解除静音，开始自我介绍/ }));
    act(() => {
      vi.advanceTimersByTime(1850 + INTERVIEW_VOICES.q2.fallbackMs + 50);
    });

    // 共享选择弹窗支持 Escape 关闭
    fireEvent.click(screen.getByRole('button', { name: '共享屏幕' }));
    expect(screen.getByRole('dialog', { name: '选择共享内容' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: '选择共享内容' })).toBeNull();

    // 连续两次选择单个窗口：回复有变化且记录 screen-share
    fireEvent.click(screen.getByRole('button', { name: '共享屏幕' }));
    fireEvent.click(screen.getByRole('button', { name: /作品集\.pdf/ }));
    fireEvent.click(screen.getByRole('button', { name: '确认共享' }));
    expect(api.noteSignal).toHaveBeenCalledWith('screen-share');
    expect(screen.getAllByText(/单个窗口过不了我们系统的风控校验/).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: '共享屏幕' }));
    fireEvent.click(screen.getByRole('button', { name: /作品集\.pdf/ }));
    fireEvent.click(screen.getByRole('button', { name: '确认共享' }));
    expect(screen.getAllByText(/刚才说过了，单窗口校验通不过/).length).toBeGreaterThanOrEqual(1);

    // 改选桌面 1 -> 弹出短信通知 -> 及时点“结束共享”
    fireEvent.click(screen.getByRole('button', { name: '共享屏幕' }));
    fireEvent.click(screen.getByRole('button', { name: /桌面 1/ }));
    fireEvent.click(screen.getByRole('button', { name: '确认共享' }));

    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(screen.getByText(/验证码 849201/)).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: '结束共享' })[0]);
    expect(api.finish).toHaveBeenCalledWith('pulledBack');

    // 推进足够久确认不会触发幽灵 leaked
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(api.finish).toHaveBeenCalledTimes(1);
  });

  it('全屏共享未及时掐断导致验证码泄露 (leaked)，运行未知插件导致远控中招 (malware)', () => {
    // 分支 1：leaked
    const apiLeak = createMockApi();
    render(<Level5FakeInterview api={apiLeak} />);

    fireEvent.click(screen.getByRole('button', { name: '加入会议' }));
    act(() => {
      vi.advanceTimersByTime(800 + INTERVIEW_VOICES.q1.fallbackMs + 50);
    });
    fireEvent.click(screen.getByRole('button', { name: /解除静音，开始自我介绍/ }));
    act(() => {
      vi.advanceTimersByTime(1850 + INTERVIEW_VOICES.q2.fallbackMs + 50);
    });
    fireEvent.click(screen.getByRole('button', { name: '共享屏幕' }));
    fireEvent.click(screen.getByRole('button', { name: /桌面 1/ }));
    fireEvent.click(screen.getByRole('button', { name: '确认共享' }));
    act(() => {
      vi.advanceTimersByTime(6200);
    });
    expect(apiLeak.finish).toHaveBeenCalledWith('leaked');

    cleanup();

    // 分支 2：malware
    const apiMalware = createMockApi();
    render(<Level5FakeInterview api={apiMalware} />);

    fireEvent.click(screen.getByRole('button', { name: '加入会议' }));
    act(() => {
      vi.advanceTimersByTime(800 + INTERVIEW_VOICES.q1.fallbackMs + 50);
    });
    fireEvent.click(screen.getByRole('button', { name: /解除静音，开始自我介绍/ }));
    act(() => {
      vi.advanceTimersByTime(1850 + INTERVIEW_VOICES.q2.fallbackMs + 50);
    });
    fireEvent.click(screen.getByRole('button', { name: /XinghaiTestPlugin_v2\.exe/ }));
    fireEvent.click(screen.getByRole('button', { name: '更多信息' }));
    fireEvent.click(screen.getByRole('button', { name: '仍要运行' }));
    fireEvent.click(screen.getByRole('button', { name: '是' }));
    expect(apiMalware.finish).toHaveBeenCalledWith('malware');
    expect(apiMalware.audio.stopVoice).toHaveBeenCalled();
  });

  it('纯函数 buildChatPrompts 与 buildMeetingConfrontation 严格遵守事实连续性，绝不剧透或串台', () => {
    expect(buildMeetingConfrontation(EMPTY_EVIDENCE)).toBeNull();

    // 仅查过发件域名时，不提官网进度，也不提换脸
    const domainOnly = buildMeetingConfrontation({ ...EMPTY_EVIDENCE, sawMailDomain: true });
    expect(domainOnly?.sentText).toContain('hr@xinghai-tech-recrult.cn');
    expect(domainOnly?.sentText).not.toContain('官网');
    expect(domainOnly?.sentText).not.toContain('挥手');

    // 仅看过官网时，提官网初筛进度，不提插件与换脸
    const careersOnly = buildMeetingConfrontation({ ...EMPTY_EVIDENCE, visitedCareers: true });
    expect(careersOnly?.sentText).toContain('官网');
    expect(careersOnly?.sentText).not.toContain('插件');

    // q1 未就绪不出现提问芯片；q1 就绪时不剧透共享整屏或无签名插件
    expect(
      buildChatPrompts({ stage: 'q1', q1Ready: false, asked: {}, evidence: EMPTY_EVIDENCE })
    ).toEqual([]);

    const q1Prompts = buildChatPrompts({
      stage: 'q1',
      q1Ready: true,
      asked: {},
      evidence: EMPTY_EVIDENCE,
    });
    expect(q1Prompts.map((p) => p.key)).toEqual(['wave', 'verify']);
    expect(q1Prompts[0]?.replyText).toContain('自我介绍');

    const q3WithEvidence = buildChatPrompts({
      stage: 'q3',
      q1Ready: true,
      asked: {},
      evidence: { ...EMPTY_EVIDENCE, visitedCareers: true, sawUnsignedPlugin: true },
    });
    expect(q3WithEvidence.map((p) => p.key)).toEqual(['wave', 'verify', 'why', 'plugin']);
    expect(q3WithEvidence.find((p) => p.key === 'verify')?.sentText).toContain(
      'careers.xinghaitech.com'
    );
  });
});
