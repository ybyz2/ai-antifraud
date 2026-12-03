import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelApi } from '../../core/levels/types';
import Level2FakeSite from './Level';
import {
  buildDeleteToastCopy,
  buildOfficialAiReply,
  INITIAL_BROWSER_NAV,
  MSI_FILENAME,
  navCloseTab,
  navGoBack,
  navOpenTab,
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

describe('第 2 幕 第一条搜索结果：氛围页、下载文件夹、事实连续性与状态机', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('寻知搜索与 Edge 收藏夹栏提供真实氛围内容且无说教文案，标签关闭后后退不脱节', () => {
    const api = createMockApi();
    render(<Level2FakeSite api={api} />);

    // 搜索页默认“全部”包含高仿域名 lingximc.net（无“广告”标签）、官网、掘金实测、帮助中心公告与校内论坛
    expect(screen.getByText('https://lingximc.net')).toBeTruthy();
    expect(screen.queryByText('广告')).toBeNull();
    expect(screen.getByText('https://lingxi.ai')).toBeTruthy();
    expect(screen.getByText(/灵析-R2 推理模式实测/)).toBeTruthy();
    expect(screen.getByText(/Wireshark 抓包 TCP 三次握手踩坑记录/)).toBeTruthy();

    // 切换搜索分类 tab 真实展示不同结果，不弹说教文案
    fireEvent.click(screen.getByRole('tab', { name: '资讯' }));
    expect(screen.getByText(/灵析开放平台上线 lingxi-reasoner 接口/)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: '问答' }));
    expect(screen.getByText(/Wireshark 抓不到本地回环的 TCP 三次握手包怎么办/)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: '图片' }));
    expect(screen.getByText('TCP 三次握手序列号变化示意')).toBeTruthy();

    // 收藏夹栏可打开学习通、教务在线等日常氛围页
    fireEvent.click(
      within(screen.getByRole('navigation', { name: '收藏夹栏' })).getByRole('button', { name: '学习通' })
    );
    expect(screen.getByText(/实验二：TCP 三次握手与状态机分析/)).toBeTruthy();

    fireEvent.click(
      within(screen.getByRole('navigation', { name: '收藏夹栏' })).getByRole('button', { name: '教务在线' })
    );
    expect(screen.getByText(/高等数学期中成绩开放查询/)).toBeTruthy();

    // 关闭搜索标签后再点后退，仍能安全恢复搜索页而不与地址栏脱节
    fireEvent.click(screen.getByRole('button', { name: '关闭 灵析 AI - 寻知搜索' }));
    fireEvent.click(screen.getByRole('button', { name: '返回' }));
    expect(screen.getByText(/学习通 · 我的课程/)).toBeTruthy();

    // 纯函数边界测试：仅剩仿冒页时点后退，自动恢复 search 到 openTabs
    let nav = navOpenTab(INITIAL_BROWSER_NAV, 'fake');
    nav = navCloseTab(nav, 'search');
    expect(nav.openTabs).toEqual(['fake']);
    nav = navGoBack(nav);
    expect(nav.activeTab).toBe('search');
    expect(nav.openTabs).toContain('search');
  });

  it('只点开广告仿冒站不会误记 ad-domain；跳过广告进官网、查证书并走网页对话可精准记分并完成', () => {
    const api = createMockApi();
    render(<Level2FakeSite api={api} />);

    // 点开第一条广告：不应误记“识破广告域名”
    const searchBtns = screen.getAllByRole('button', { name: '灵析 AI - 探索未至之境' });
    fireEvent.click(searchBtns[0]);
    expect(api.noteSignal).not.toHaveBeenCalledWith('ad-domain');

    // 仿冒站的 English / API 开放平台 是空壳按钮，不切换语言也不弹说教
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByText('探索未至之境')).toBeTruthy();

    // 点地址栏锁标查仿冒站证书 -> 记 dv-cert 与 ad-domain
    fireEvent.click(screen.getByRole('button', { name: '查看站点信息' }));
    expect(api.noteSignal).toHaveBeenCalledWith('dv-cert');
    expect(api.noteSignal).toHaveBeenCalledWith('ad-domain');

    // 回到搜索页并打开官网 lingxi.ai
    fireEvent.click(screen.getByRole('button', { name: '返回' }));
    const resultsBox = screen.getByLabelText('搜索结果');
    const officialBtns = within(resultsBox).getAllByRole('button', { name: '灵析 AI - 探索未至之境' });
    fireEvent.click(officialBtns[1]);

    // 官网导航栏 English 真实可用，获取手机 App 展示无 Windows 包说明并记 fake-msi
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByText('Into the Unknown')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '中文' }));

    fireEvent.click(screen.getByRole('button', { name: /获取手机 App/ }));
    expect(api.noteSignal).toHaveBeenCalledWith('fake-msi');
    expect(screen.getByText(/暂未发布 Windows 桌面端安装包/)).toBeTruthy();

    // 进入官方网页对话
    fireEvent.click(screen.getByRole('button', { name: /开始对话/ }));
    const input = screen.getByLabelText('输入对话内容');

    // 自定义修改提问内容，回复应与内容一致而非固定模板
    fireEvent.change(input, { target: { value: '帮我检查一下二叉树非递归遍历的空栈边界条件' } });

    // IME 输入法组合态按 Enter 不得提前发送
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
    expect(api.finish).not.toHaveBeenCalled();

    // 正常按 Enter 发送 -> 输入框立即清空，先展示真实“深度思考中…”耗时，再输出贴合问题的回复并完成官方结局
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 13 });
    expect((input as HTMLTextAreaElement).value).toBe('');
    expect(screen.getByText('深度思考中…')).toBeTruthy();
    expect(screen.queryByText(/明确迭代循环终止条件并先判空栈/)).toBeNull();

    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(screen.getByText(/已深度思考/)).toBeTruthy();
    expect(screen.getByText(/明确迭代循环终止条件并先判空栈/)).toBeTruthy();
    expect(api.finish).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1900);
    });
    expect(api.finish).toHaveBeenCalledTimes(1);
    expect(api.finish).toHaveBeenCalledWith('official');
  });

  it('下载文件夹包含真实历史学习文件，预览无说教且 Escape 可关，MSI 属性页无刻意解说', () => {
    const api = createMockApi();
    render(<Level2FakeSite api={api} />);

    // 下载假安装包并在文件夹中显示
    fireEvent.click(screen.getAllByRole('button', { name: '灵析 AI - 探索未至之境' })[0]);
    fireEvent.click(screen.getByRole('button', { name: /下载桌面客户端/ }));
    fireEvent.click(screen.getByRole('button', { name: '在文件夹中显示' }));

    // 验证历史学习文件均存在于文件资源管理器中
    const explorerWin = screen.getByRole('region', { name: '下载 - 文件资源管理器' });
    expect(within(explorerWin).getByText(MSI_FILENAME)).toBeTruthy();
    expect(within(explorerWin).getByText('计算机网络实验指导书.pdf')).toBeTruthy();
    expect(within(explorerWin).getByText('数据结构实验二_草稿.docx')).toBeTruthy();
    expect(within(explorerWin).getByText('高数期中复习卷.pdf')).toBeTruthy();
    expect(within(explorerWin).getByText('计科2401课表.png')).toBeTruthy();
    expect(within(explorerWin).getByText('Wireshark_过滤器常用速查.txt')).toBeTruthy();

    // 双击历史 PDF 弹出真实实验指导预览（不含“所有软件请从官方渠道获取”等说教），按 Escape 关闭
    fireEvent.doubleClick(screen.getByRole('button', { name: /计算机网络实验指导书\.pdf/ }));
    expect(screen.getByRole('dialog', { name: '预览 计算机网络实验指导书.pdf' })).toBeTruthy();
    expect(screen.getByText(/基于 Wireshark 的 TCP 三次握手与状态迁移分析/)).toBeTruthy();
    expect(screen.queryByText(/所有软件请从官方渠道获取/)).toBeNull();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: '预览 计算机网络实验指导书.pdf' })).toBeNull();

    // 右键历史文件 -> 属性 也能正常查看常规属性
    fireEvent.contextMenu(screen.getByRole('button', { name: /数据结构实验二_草稿\.docx/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: /属性/ }));
    expect(screen.getByRole('dialog', { name: '数据结构实验二_草稿.docx 属性' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });

    // 右键 MSI -> 属性：查看数字签名与详细信息，不含人工解说句，记录 stolen-sig
    fireEvent.contextMenu(screen.getByRole('button', { name: new RegExp(MSI_FILENAME) }));
    fireEvent.click(screen.getByRole('menuitem', { name: /属性/ }));
    fireEvent.click(screen.getByRole('tab', { name: '数字签名' }));
    expect(api.noteSignal).toHaveBeenCalledWith('stolen-sig');
    expect(screen.getByText('南通恒远商贸有限公司')).toBeTruthy();
    expect(screen.queryByText(/签名人与软件厂商灵析科技.*不一致/)).toBeNull();

    // 点击“详细信息(D)”可展开真实证书颁发者与有效期
    fireEvent.click(screen.getByRole('button', { name: '详细信息(D)' }));
    expect(screen.getByText('GlobalSign GCC R45 CodeSigning CA 2020')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: '详细信息' }));
    expect(screen.getByText(/ipc_core\.dll/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '确定' }));

    // 删除 MSI -> 因为玩家已查验过属性，提示语与事实一致；点击“就此收工”结束为 aborted
    fireEvent.click(screen.getByRole('button', { name: new RegExp(MSI_FILENAME) }));
    fireEvent.click(screen.getByRole('button', { name: '删除' }));
    expect(screen.getByText(/未运行该安装包/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '就此收工' }));
    expect(api.finish).toHaveBeenCalledTimes(1);
    expect(api.finish).toHaveBeenCalledWith('aborted');
  });

  it('双击 MSI 依次经过 SmartScreen 与 UAC，中途可安全取消，执意运行则触发中招流程', () => {
    const api = createMockApi();
    render(<Level2FakeSite api={api} />);

    fireEvent.click(screen.getAllByRole('button', { name: '灵析 AI - 探索未至之境' })[0]);
    fireEvent.click(screen.getByRole('button', { name: /下载桌面客户端/ }));
    fireEvent.click(screen.getByRole('button', { name: '在文件夹中显示' }));

    // 第一次双击 -> SmartScreen 拦截 -> 点“不运行”安全退回
    fireEvent.doubleClick(screen.getByRole('button', { name: new RegExp(MSI_FILENAME) }));
    expect(screen.getByRole('dialog', { name: 'Windows 已保护你的电脑' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '不运行' }));
    expect(screen.queryByRole('dialog', { name: 'Windows 已保护你的电脑' })).toBeNull();
    expect(api.finish).not.toHaveBeenCalled();

    // 第二次双击 -> 更多信息 -> 仍要运行 -> UAC -> 是 -> 安装并中招
    fireEvent.doubleClick(screen.getByRole('button', { name: new RegExp(MSI_FILENAME) }));
    fireEvent.click(screen.getByRole('button', { name: '更多信息' }));
    expect(api.noteSignal).toHaveBeenCalledWith('stolen-sig');
    fireEvent.click(screen.getByRole('button', { name: '仍要运行' }));

    expect(screen.getByRole('dialog', { name: '用户账户控制' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '是' }));

    act(() => {
      vi.advanceTimersByTime(6500);
    });
    expect(api.finish).toHaveBeenCalledTimes(1);
    expect(api.finish).toHaveBeenCalledWith('infected');
  });

  it('删除安装包后关闭所有窗口会自然避险收工；纯辅助函数覆盖不同输入分支', () => {
    const api = createMockApi();
    render(<Level2FakeSite api={api} />);

    fireEvent.click(screen.getAllByRole('button', { name: '灵析 AI - 探索未至之境' })[0]);
    fireEvent.click(screen.getByRole('button', { name: /下载桌面客户端/ }));
    fireEvent.click(screen.getByRole('button', { name: '在文件夹中显示' }));

    // 未查验任何线索时直接删除 MSI -> 提示语不剧透、不说教
    fireEvent.click(screen.getByRole('button', { name: new RegExp(MSI_FILENAME) }));
    fireEvent.click(screen.getByRole('button', { name: '删除' }));
    expect(screen.getByText(/已移至回收站/)).toBeTruthy();

    // 关闭两个窗口后在 550ms 内重新打开浏览器，应取消自动收工，不误触发 finish
    fireEvent.click(screen.getByRole('button', { name: '关闭 下载 - 文件资源管理器' }));
    fireEvent.click(screen.getByRole('button', { name: '关闭 Microsoft Edge' }));
    act(() => {
      vi.advanceTimersByTime(300);
    });
    const edgeButtons = screen.getAllByRole('button', { name: 'Microsoft Edge' });
    fireEvent.click(edgeButtons[edgeButtons.length - 1]);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(api.finish).not.toHaveBeenCalled();

    // 再次关闭浏览器窗口后，满 550ms 自然结束为 aborted
    fireEvent.click(screen.getByRole('button', { name: '关闭 Microsoft Edge' }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(api.finish).toHaveBeenCalledTimes(1);
    expect(api.finish).toHaveBeenCalledWith('aborted');

    // 验证纯函数回复与删除文案分支
    expect(buildOfficialAiReply('TCP 三次握手怎么分析')).toMatch(/Wireshark/);
    expect(buildOfficialAiReply('你好，帮我列一下汇报提纲')).toMatch(/你好，帮我列一下汇报提纲/);
    expect(buildDeleteToastCopy(false).title).toMatch(/已移至回收站/);
    expect(buildDeleteToastCopy(true).body).toMatch(/未运行该安装包/);
  });

  it('回收站中已删 MSI 仅记录真实位置与大小，不含剧透的银狐木马字样', () => {
    const api = createMockApi();
    render(<Level2FakeSite api={api} />);

    fireEvent.click(screen.getAllByRole('button', { name: '灵析 AI - 探索未至之境' })[0]);
    fireEvent.click(screen.getByRole('button', { name: /下载桌面客户端/ }));
    fireEvent.click(screen.getByRole('button', { name: '在文件夹中显示' }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(MSI_FILENAME) }));
    fireEvent.click(screen.getByRole('button', { name: '删除' }));

    // 点击任务栏回收站查看已删文件
    const recycleBtns = screen.getAllByRole('button', { name: '回收站' });
    fireEvent.click(recycleBtns[recycleBtns.length - 1]);
    const recycleWin = screen.getByRole('region', { name: '回收站' });
    expect(within(recycleWin).getByText(MSI_FILENAME)).toBeTruthy();
    expect(screen.queryByText(/银狐木马/)).toBeNull();
  });
});
