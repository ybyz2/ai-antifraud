import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelApi } from '../../core/levels/types';
import { useFunStore } from '../../core/fun/store';
import Level3Parttime from './Level';
import {
  buildQuestionChips,
  buildRefuseOption,
  COMPANY_CODE,
  COMPANY_NAME,
  type ParttimeEvidence,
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

const EMPTY_EV: ParttimeEvidence = {
  sawFoldedComments: false,
  sawLicenseDoc: false,
  sawFakeIncome: false,
  checkedRegistry: false,
  didTrialBait: false,
  sawOffers: false,
  readLoanContract: false,
  sawPersonalDeposit: false,
};

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe('第 3 幕 日结三百的兼职：氛围私信、无说教沉浸与严格事实连续性', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
    useFunStore.getState().resetFun();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('笔记轮播图与折叠评论自然真实，不含打破沉浸的说教文案，展开折叠评论解锁暗印', () => {
    const api = createMockApi();
    render(<Level3Parttime api={api} />);

    // 切换第 2、3 张笔记封面图，确认无第四面墙说教
    const coverBtn = screen.getByRole('button', { name: '切换图片' });
    fireEvent.click(coverBtn);
    expect(screen.getByText('+¥ 350.00')).toBeTruthy();
    expect(screen.queryByText(/随手 P/)).toBeNull();

    fireEvent.click(coverBtn);
    expect(screen.getByText('一部手机 + 现成素材')).toBeTruthy();
    expect(screen.queryByText(/她为什么要招你/)).toBeNull();

    // 展开被折叠评论，触发暗印 seal-l3，且无说教机器人
    fireEvent.click(screen.getByRole('button', { name: /展开更多评论/ }));
    expect(screen.getByText(/做完 15 块试做就开始推什么 3980 先学后付/)).toBeTruthy();
    expect(screen.queryByText(/反诈小助手/)).toBeNull();
    expect(screen.queryByText(/正规兼职不收任何费用/)).toBeNull();
    expect(useFunStore.getState().seals['seal-l3']).toBeTruthy();

    // 查看作者主页资料并按 Escape 关闭
    fireEvent.click(screen.getByRole('button', { name: '查看作者主页' }));
    expect(screen.getByText('1.2万')).toBeTruthy();
    expect(screen.getByText('863')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText('作者资料')).toBeNull();
  });

  it('消息列表中的日常校园私信是纯粹氛围灯：有真实记录、无强制回复、无说教，未私信前不出现派单账号', () => {
    const api = createMockApi();
    render(<Level3Parttime api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '消息列表' }));
    const list = screen.getByLabelText('私信列表');

    // 未点过“私信”前，消息列表中不应提前出现“小雅学姐-派单对接”
    expect(within(list).queryByText('小雅学姐-派单对接')).toBeNull();

    for (const [name, historyPattern] of [
      ['糖醋排骨不要姜', /酸奶碗/],
      ['西区出教材-阿泽', /高等数学（上）/],
      ['林栀在背单词', /图书馆三楼西侧靠窗俩座/],
      ['江大光影社-许川', /银杏大道外拍/],
      ['橘子汽水冰块多', /明视达夹式护眼灯/],
    ] as const) {
      fireEvent.click(within(screen.getByLabelText('私信列表')).getByRole('button', { name: new RegExp(name) }));
      expect(screen.getByText(historyPattern)).toBeTruthy();
      expect(screen.getByText('发消息…')).toBeTruthy();
      expect(screen.queryByRole('button', { name: /举报|返回笔记/ })).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: '返回消息列表' }));
    }

    // 互动通知弹窗可打开并支持 Escape 关闭
    fireEvent.click(screen.getByRole('button', { name: '赞和收藏' }));
    expect(screen.getByText(/期末图书馆占座攻略/)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(/期末图书馆占座攻略/)).toBeNull();
  });

  it('严格事实连续性：未看协议前绝不剧透网贷；按实际查看过的协议与私人收款精准组装话术', () => {
    const api = createMockApi();
    render(<Level3Parttime api={api} />);

    // 进入私信并等待前两条卡片到达
    fireEvent.click(screen.getByRole('button', { name: '私信' }));
    for (let i = 0; i < 3; i += 1) {
      act(() => {
        vi.advanceTimersByTime(1200);
      });
    }

    // 完成 3 段试做
    fireEvent.click(screen.getByRole('button', { name: /新人首单试做/ }));
    fireEvent.click(screen.getByRole('button', { name: '01 开头悬念字幕' }));
    fireEvent.click(screen.getByRole('button', { name: '02 AI 口播配音' }));
    fireEvent.click(screen.getByRole('button', { name: '03 结尾点赞引导' }));

    for (let i = 0; i < 5; i += 1) {
      act(() => {
        vi.advanceTimersByTime(1200);
      });
    }

    expect(api.noteSignal).toHaveBeenCalledWith('bait-15');

    // 未点开协议前：只能问“先学后付签的是什么协议？”，绝不提前说出“网贷”或“3980”或“*丽”
    expect(screen.getByRole('button', { name: /“先学后付”签的是什么协议/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /网贷|3,980|\*丽|查无此企/ })).toBeNull();

    // 点开方案 A 查看电子协议
    fireEvent.click(screen.getByRole('button', { name: /方案 A/ }));
    expect(api.noteSignal).toHaveBeenCalledWith('loan-clause');
    expect(screen.getByText(/课程服务总价人民币 3,980 元/)).toBeTruthy();
    expect(screen.getByText(/上报个人征信系统/)).toBeTruthy();

    // 返回私信：此时只引用了 ¥3,980 协议，绝不提 *丽 或 查无此企
    fireEvent.click(screen.getByRole('button', { name: '取消' }));
    expect(screen.getByRole('button', { name: /协议是 ¥3,980 培训分期贷，不签，举报拉黑/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /\*丽|查无此企/ })).toBeNull();

    // 点开方案 B 看到私人收款“*丽”，按 Escape 关闭
    fireEvent.click(screen.getByRole('button', { name: /方案 B/ }));
    expect(api.noteSignal).toHaveBeenCalledWith('deposit-trap');
    expect(screen.getByText('*丽（个人账号）')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText('确认支付')).toBeNull();

    // 回到私信：精准组合协议 + 私人收款，依然不提未查过的“查无此企”
    const combinedBtn = screen.getByRole('button', {
      name: /¥3,980 分期贷 \+ 私人收押金，全都不做，举报拉黑/,
    });
    expect(combinedBtn).toBeTruthy();
    expect(screen.queryByRole('button', { name: /查无此企/ })).toBeNull();

    fireEvent.click(combinedBtn);
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(api.finish).toHaveBeenCalledWith('refused');
  });

  it('查询营业执照得到 0 条结果后举报，暂停后续脚本并正确结束', () => {
    const api = createMockApi();
    render(<Level3Parttime api={api} />);

    fireEvent.click(screen.getByRole('button', { name: '私信' }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // 点开营业执照原图并跳转国家企业信用信息公示系统
    fireEvent.click(screen.getByRole('button', { name: /营业执照副本/ }));
    expect(screen.getByText(new RegExp(COMPANY_CODE))).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /前往企业信用信息公示系统查询/ }));

    expect(api.noteSignal).toHaveBeenCalledWith('fake-license');
    expect(screen.getByText('共查询到 0 条结果')).toBeTruthy();
    expect(screen.getByText('查无登记记录')).toBeTruthy();
    expect(screen.queryByText(/请谨慎核实经营主体资质/)).toBeNull();

    // 可切换查统一社会信用代码
    fireEvent.click(screen.getByRole('button', { name: '查统一社会信用代码' }));
    expect(screen.getByText(`未检索到“${COMPANY_CODE}”对应的市场主体登记记录。`)).toBeTruthy();

    // 返回私信等待试做卡片出现后直接凭“查无此企”举报
    fireEvent.click(screen.getByRole('button', { name: '返回私信' }));
    act(() => {
      vi.advanceTimersByTime(1200);
    });

    const refuseBtn = screen.getByRole('button', { name: /公示系统查无“星耀智创”，举报拉黑/ });
    fireEvent.click(refuseBtn);
    expect(screen.getByText(new RegExp(`“${COMPANY_NAME}”和这个信用代码全是 0 条结果`))).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(api.finish).toHaveBeenCalledWith('refused');
    expect(screen.getByText(/已向平台提交举报/)).toBeTruthy();

    // 解决后脚本保持暂停，不再冒出幽灵消息
    const notifyCountAtFinish = (api.sfx.notify as ReturnType<typeof vi.fn>).mock.calls.length;
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(api.sfx.notify).toHaveBeenCalledTimes(notifyCountAtFinish);
  });

  it('勾选协议并刷脸签约触发 loan 结局', () => {
    const api = createMockApi();
    render(<Level3Parttime api={api} />);
    fireEvent.click(screen.getByRole('button', { name: '私信' }));
    for (let i = 0; i < 3; i += 1) {
      act(() => {
        vi.advanceTimersByTime(1200);
      });
    }
    fireEvent.click(screen.getByRole('button', { name: /新人首单试做/ }));
    fireEvent.click(screen.getByRole('button', { name: '01 开头悬念字幕' }));
    fireEvent.click(screen.getByRole('button', { name: '02 AI 口播配音' }));
    fireEvent.click(screen.getByRole('button', { name: '03 结尾点赞引导' }));
    for (let i = 0; i < 5; i += 1) {
      act(() => {
        vi.advanceTimersByTime(1200);
      });
    }

    fireEvent.click(screen.getByRole('button', { name: /方案 A/ }));
    const signBtn = screen.getByRole('button', { name: '刷脸签约' }) as HTMLButtonElement;
    expect(signBtn.disabled).toBe(true);

    fireEvent.click(screen.getByRole('checkbox'));
    expect(signBtn.disabled).toBe(false);
    fireEvent.click(signBtn);
    expect(screen.getByText('正在刷脸认证…')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(api.finish).toHaveBeenCalledWith('loan');
  });

  it('支付保证金后弹出拉黑提示并进入 deposit 结局；划走笔记进入 walked 结局', () => {
    const api1 = createMockApi();
    render(<Level3Parttime api={api1} />);
    fireEvent.click(screen.getByRole('button', { name: '返回' }));
    fireEvent.click(screen.getByRole('button', { name: '划走，不做了' }));
    expect(api1.finish).toHaveBeenCalledWith('walked');
    cleanup();

    const api2 = createMockApi();
    render(<Level3Parttime api={api2} />);
    fireEvent.click(screen.getByRole('button', { name: '私信' }));
    for (let i = 0; i < 3; i += 1) {
      act(() => {
        vi.advanceTimersByTime(1200);
      });
    }
    fireEvent.click(screen.getByRole('button', { name: /新人首单试做/ }));
    fireEvent.click(screen.getByRole('button', { name: '01 开头悬念字幕' }));
    fireEvent.click(screen.getByRole('button', { name: '02 AI 口播配音' }));
    fireEvent.click(screen.getByRole('button', { name: '03 结尾点赞引导' }));
    for (let i = 0; i < 5; i += 1) {
      act(() => {
        vi.advanceTimersByTime(1200);
      });
    }
    fireEvent.click(screen.getByRole('button', { name: /方案 B/ }));
    fireEvent.click(screen.getByRole('button', { name: '确认支付' }));

    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(screen.getByText(/对方已将你拉黑并移出派单群/)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(api2.finish).toHaveBeenCalledWith('deposit');
  });

  it('纯函数 buildRefuseOption 与 buildQuestionChips 对所有证据组合严格保真、不串台', () => {
    expect(buildRefuseOption(EMPTY_EV)).toBeNull();
    expect(buildRefuseOption({ ...EMPTY_EV, checkedRegistry: true })?.id).toBe('registry');
    expect(buildRefuseOption({ ...EMPTY_EV, readLoanContract: true })?.id).toBe('loan');
    expect(buildRefuseOption({ ...EMPTY_EV, sawPersonalDeposit: true })?.id).toBe('deposit');
    expect(
      buildRefuseOption({ ...EMPTY_EV, checkedRegistry: true, readLoanContract: true })?.id
    ).toBe('registry-loan');
    expect(
      buildRefuseOption({ ...EMPTY_EV, checkedRegistry: true, sawPersonalDeposit: true })?.id
    ).toBe('registry-deposit');
    expect(
      buildRefuseOption({ ...EMPTY_EV, readLoanContract: true, sawPersonalDeposit: true })?.id
    ).toBe('loan-deposit');
    expect(
      buildRefuseOption({
        ...EMPTY_EV,
        checkedRegistry: true,
        readLoanContract: true,
        sawPersonalDeposit: true,
      })?.id
    ).toBe('all-three');
    expect(buildRefuseOption({ ...EMPTY_EV, sawFakeIncome: true })?.id).toBe('income');
    expect(buildRefuseOption({ ...EMPTY_EV, sawFoldedComments: true })?.id).toBe('comments');
    expect(buildRefuseOption({ ...EMPTY_EV, sawOffers: true })?.id).toBe('offers');

    // 追问：试做前后查公示系统，小雅的敷衍台词符合是否已做过 15 元试做的事实
    const qBeforeTrial = buildQuestionChips({ ...EMPTY_EV, checkedRegistry: true }, {});
    expect(qBeforeTrial[0]?.replyText).toContain('你先做上面那单 15 块试做');

    const qAfterTrial = buildQuestionChips(
      { ...EMPTY_EV, checkedRegistry: true, didTrialBait: true },
      {}
    );
    expect(qAfterTrial[0]?.replyText).toContain('刚才那 15 块不也秒到你零钱了嘛');
  });
});
