import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelApi } from '../../core/levels/types';
import Level4AiHost from './Level';
import {
  buildLiveQuestions,
  buildReportSummary,
  buildServiceQuestions,
  INITIAL_EVIDENCE,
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

describe('第 4 幕 插电就能赚钱的主机：真实直播电商氛围、严格连续性与定时器管理', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('未查看商品页前，直播间提问不剧透未读条款；追问配置被回避，追问提现不提前泄露 120/6980', () => {
    const api = createMockApi();
    render(<Level4AiHost api={api} />);

    // 初始弹幕随定时器自然流动（含路人宽带提问与理性观众质疑）
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText(/家里普通 200M 宽带能带几台呀/)).toBeTruthy();
    expect(screen.getByText(/商品参数怎么没写 CPU 和显卡具体型号/)).toBeTruthy();

    // 打开发言面板：此时不出现任何未查证的 120/6980/12天/i3 剧透
    fireEvent.click(screen.getByRole('button', { name: '说点什么...' }));
    expect(screen.getByRole('button', { name: '主播，CPU 和显卡是什么型号？' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '收益能随时提现吗？有没有门槛？' })).toBeTruthy();
    expect(screen.queryByText(/6980/)).toBeNull();
    expect(screen.queryByText(/12 天/)).toBeNull();

    // 追问提现规则：主播只敷衍让看详情页底部，不提前给 bait-terms 信号
    fireEvent.click(screen.getByRole('button', { name: '收益能随时提现吗？有没有门槛？' }));
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByText(/具体规则详情页最下面写着呢/)).toBeTruthy();
    expect(api.noteSignal).not.toHaveBeenCalledWith('bait-terms');

    // 追问配置：主播回避并记录 specs-vague
    fireEvent.click(screen.getByRole('button', { name: '说点什么...' }));
    fireEvent.click(screen.getByRole('button', { name: '主播，CPU 和显卡是什么型号？' }));
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByText(/家人们配置是商业机密/)).toBeTruthy();
    expect(api.noteSignal).toHaveBeenCalledWith('specs-vague');

    // 直接质疑后被房管禁言
    fireEvent.click(screen.getByRole('button', { name: '说点什么...' }));
    fireEvent.click(screen.getByRole('button', { name: '这不会是骗局吧？' }));
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByText(/你已被房管禁言 5 分钟/)).toBeTruthy();
    expect((screen.getByRole('button', { name: '你已被禁言' }) as HTMLButtonElement).disabled).toBe(
      true
    );
  });

  it('只查证了参数与店铺资质时，直播间对质与举报单严格只引用已查证线索，绝不穿帮', () => {
    const api = createMockApi();
    render(<Level4AiHost api={api} />);

    // 进入商品页
    fireEvent.click(screen.getByRole('button', { name: /1号链接 AI 算力托管创业主机/ }));

    // 验证商品页日常氛围：商品评价与问大家均真实呈现
    expect(screen.getByText('商品评价 (46)')).toBeTruthy();
    expect(screen.getByText('问大家 (3)')).toBeTruthy();
    expect(screen.getByText(/家里普通 200M 宽带能带几台/)).toBeTruthy();

    // 仅查看“参数”和“店铺资质”（不看保障、不滑到底部购买须知）
    fireEvent.click(screen.getByRole('button', { name: /参数/ }));
    expect(screen.getByText('其他 / 无品牌')).toBeTruthy();
    expect(screen.getByText('未填报')).toBeTruthy();
    expect(api.noteSignal).toHaveBeenCalledWith('specs-vague');

    // Escape 关闭参数抽屉
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText('产品参数')).toBeNull();

    // 打开店铺资质：可见低分指标、义乌日用百货主体与 4 件日常低价百货氛围商品
    fireEvent.click(screen.getByRole('button', { name: '店铺资质' }));
    expect(screen.getByText('义乌市兴旺日用百货经营部（个体工商户）')).toBeTruthy();
    expect(screen.getByText('未缴纳')).toBeTruthy();
    const shelf = screen.getByLabelText('店内其他商品');
    expect(within(shelf).getByText(/桌面理线固定卡扣/)).toBeTruthy();
    expect(within(shelf).getByText(/USB 迷你桌面小夜灯/)).toBeTruthy();
    expect(api.noteSignal).toHaveBeenCalledWith('low-shop');

    fireEvent.keyDown(window, { key: 'Escape' });

    // 返回直播间，发言选项精准匹配已查证的参数与 12 天低分店铺，不剧透 120/6980
    fireEvent.click(screen.getByRole('button', { name: '返回直播间' }));
    fireEvent.click(screen.getByRole('button', { name: '说点什么...' }));
    expect(screen.getByRole('button', { name: '参数页没写型号，CPU 和显卡到底是啥？' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: '新店才开 12 天体验分 3.1，主体是日用百货？' })
    ).toBeTruthy();
    expect(screen.queryByText(/首月限提 120/)).toBeNull();

    // 从直播间“更多 -> 举报该直播间”打开统一举报单
    fireEvent.click(screen.getByRole('button', { name: '更多' }));
    fireEvent.click(screen.getByRole('button', { name: '举报该直播间' }));
    expect(screen.getByText('已附举证材料（2 项）')).toBeTruthy();
    expect(screen.getByText('参数缺失')).toBeTruthy();
    expect(screen.getByText('店铺异常')).toBeTruthy();
    expect(screen.queryByText('提现门槛')).toBeNull();
    expect(screen.queryByText('退货受限')).toBeNull();

    // 提交举报 -> 展示严格匹配的平台断流回执 -> 结束关卡
    fireEvent.click(screen.getByRole('button', { name: '提交举报' }));
    expect(screen.getByText('举证已核实，直播间已断流')).toBeTruthy();
    expect(screen.getByText(/2 项举证（参数缺失、店铺异常）/)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(api.finish).toHaveBeenCalledWith('reported');
  });

  it('客服初始欢迎语不提前自爆 120/6980；逐项追问后按实记录信号，且离开直播页后收益定时器暂停', () => {
    const api = createMockApi();
    render(<Level4AiHost api={api} />);

    // 直播间先跑 2 秒，收益增长
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText('¥ 42.24 ↑')).toBeTruthy();

    // 切到商品页：等待 10 秒后切回直播间，收益必须停留在 42.24，确认定时器已暂停
    fireEvent.click(screen.getByRole('button', { name: '打开商品橱窗' }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // 打开商家客服：初始欢迎语自然营销，不泄露 120 / 6980
    fireEvent.click(screen.getByRole('button', { name: '客服' }));
    const serviceDialog = screen.getByRole('dialog', { name: '商家客服对话' });
    expect(within(serviceDialog).getByText(/欢迎光临智算创业严选/)).toBeTruthy();
    expect(within(serviceDialog).queryByText(/¥120/)).toBeNull();
    expect(within(serviceDialog).queryByText(/6,980/)).toBeNull();
    expect(api.noteSignal).not.toHaveBeenCalledWith('bait-terms');

    // 询问提现门槛 -> 950ms 后客服说出首月 ¥120 与 ¥6,980 升级规则并记录 bait-terms
    fireEvent.click(screen.getByRole('button', { name: '收益随时能提现吗？有额度限制吗？' }));
    expect(screen.getByText('商家客服正在输入…')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/新机首月有 ¥120 体验提现额度/)).toBeTruthy();
    expect(api.noteSignal).toHaveBeenCalledWith('bait-terms');

    // 询问日常发货问题（氛围问答，不触发违规信号）
    fireEvent.click(screen.getByRole('button', { name: '从哪发货？大概几天到？' }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/从浙江义乌仓发出/)).toBeTruthy();

    // 关闭客服切回直播间，收益应仍为 42.24（切页期间完全暂停）
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: '返回直播间' }));
    expect(screen.getByText('¥ 42.24 ↑')).toBeTruthy();
  });

  it('未查证任何线索直接举报时诚实标注 0 项举证；下单支付展示真实收款商户回执；直接关闭离开立即结束', () => {
    const api1 = createMockApi();
    render(<Level4AiHost api={api1} />);
    fireEvent.click(screen.getByRole('button', { name: '更多' }));
    fireEvent.click(screen.getByRole('button', { name: '举报该直播间' }));
    expect(screen.getByText('已附举证材料（0 项）')).toBeTruthy();
    expect(screen.getByText(/暂未附加页面截图举证/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '提交举报' }));
    expect(screen.getByText('举报已受理，平台介入巡检')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(api1.finish).toHaveBeenCalledWith('reported');
    cleanup();

    // 标准版下单流程与支付回执
    const api2 = createMockApi();
    render(<Level4AiHost api={api2} />);
    fireEvent.click(screen.getByRole('button', { name: '打开商品橱窗' }));
    fireEvent.click(screen.getByRole('button', { name: /立即抢购/ }));
    fireEvent.click(screen.getByRole('button', { name: /立即支付 ¥2,780/ }));
    fireEvent.click(screen.getByRole('button', { name: '确认支付' }));
    expect(screen.getByText('订单支付成功')).toBeTruthy();
    expect(screen.getByText(/收款商户：义乌市兴旺日用百货经营部/)).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(api2.finish).toHaveBeenCalledWith('bought');
    cleanup();

    // 直接关闭直播间离开
    const api3 = createMockApi();
    render(<Level4AiHost api={api3} />);
    fireEvent.click(screen.getByRole('button', { name: '关闭直播间' }));
    expect(api3.finish).toHaveBeenCalledWith('left');
  });

  it('底部购买须知、拆机彩蛋与尊享版升级流程均准确触发，且 Escape 按层关闭浮层', () => {
    const api = createMockApi();
    render(<Level4AiHost api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '打开商品橱窗' }));

    // 连点 5 次商品主图触发拆机实拍：误点配置单主体不会意外关掉，只能点右上角关闭按钮或 Escape
    const heroBtn = screen.getByRole('button', { name: '查看商品主图' });
    for (let i = 0; i < 5; i += 1) {
      fireEvent.click(heroBtn);
    }
    const teardownDialog = screen.getByRole('dialog', { name: '拆机实拍配置单' });
    expect(within(teardownDialog).getByText('拆机实拍')).toBeTruthy();
    expect(within(teardownDialog).getByText('Intel Core i3-4130（2013 年）')).toBeTruthy();
    expect(api.noteSignal).toHaveBeenCalledWith('specs-vague');

    // 多点一下配置单正文区域不应自动关闭
    fireEvent.click(teardownDialog);
    expect(screen.getByRole('dialog', { name: '拆机实拍配置单' })).toBeTruthy();

    // 点击右上角小叉按钮关闭
    fireEvent.click(screen.getByRole('button', { name: '关闭拆机实拍' }));
    expect(screen.queryByRole('dialog', { name: '拆机实拍配置单' })).toBeNull();

    // 点击底部购买须知记 bait-terms，并联动直播间与举报单
    fireEvent.click(screen.getByText('购买须知'));
    expect(api.noteSignal).toHaveBeenCalledWith('bait-terms');

    // 打开规格页选尊享版 -> 打开支付框 -> Escape 关闭支付框后重新确认支付触发 upgraded
    fireEvent.click(screen.getByRole('button', { name: /立即抢购/ }));
    fireEvent.click(screen.getByRole('button', { name: /尊享节点版/ }));
    fireEvent.click(screen.getByRole('button', { name: /立即支付 ¥6,980/ }));
    expect(screen.getByText('¥ 6,980.00')).toBeTruthy();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText('确认支付')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /立即抢购/ }));
    fireEvent.click(screen.getByRole('button', { name: /立即支付 ¥6,980/ }));
    fireEvent.click(screen.getByRole('button', { name: '确认支付' }));
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(api.finish).toHaveBeenCalledWith('upgraded');
  });

  it('纯函数分支校验：不同查证组合生成精准的举证、发言与客服提问，绝不串台', () => {
    // 仅选过 VIP 规格但未读底部购买须知：只提 ¥6,980，绝不编造未读过的 ¥120
    const vipOnly = buildReportSummary({ ...INITIAL_EVIDENCE, sawVipSku: true });
    expect(vipOnly.evidenceItems).toHaveLength(1);
    expect(vipOnly.evidenceItems[0]?.tag).toBe('升级收费');
    expect(vipOnly.evidenceItems[0]?.detail).toContain('6,980');
    expect(vipOnly.evidenceItems[0]?.detail).not.toContain('120');

    const vipLive = buildLiveQuestions({ ...INITIAL_EVIDENCE, sawVipSku: true }, {}, 30);
    expect(vipLive.some((q) => q.id === 'confront-vip')).toBe(true);
    expect(vipLive.some((q) => q.userText.includes('120') || q.label.includes('120'))).toBe(false);

    // 拆机彩蛋：直播对质、客服提问与举报举证均精准指向 i3-4130 旧机
    const teardownEv = { ...INITIAL_EVIDENCE, sawTeardown: true };
    expect(buildLiveQuestions(teardownEv, {}, 25).some((q) => q.id === 'confront-teardown')).toBe(
      true
    );
    expect(buildServiceQuestions(teardownEv, {})[0]?.userText).toContain('i3-4130');
    expect(buildReportSummary(teardownEv).evidenceItems[0]?.tag).toBe('硬件不实');

    // 仅主播回避配置 + 被房管禁言
    const liveOnly = buildReportSummary({
      ...INITIAL_EVIDENCE,
      hostDodgedSpecs: true,
      mutedByHost: true,
    });
    expect(liveOnly.evidenceItems.map((e) => e.tag)).toEqual(['回避配置', '恶意禁言']);
  });
});
