import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DesktopOS, type DesktopWindowConfig } from './DesktopOS';
import { EdgeIcon, ExplorerIcon } from '../icons/AppIcons';

function renderDesktop(overrides?: Partial<Parameters<typeof DesktopOS>[0]>) {
  const onFocusWindow = vi.fn();
  const windows: DesktopWindowConfig[] = [
    {
      id: 'browser',
      title: 'Microsoft Edge',
      icon: <EdgeIcon size={16} />,
      open: true,
      onClose: vi.fn(),
      content: <div>Edge Content</div>,
    },
    {
      id: 'explorer',
      title: '文件资源管理器',
      icon: <ExplorerIcon size={16} />,
      open: false,
      onClose: vi.fn(),
      content: <div>Explorer Content</div>,
    },
  ];
  const utils = render(
    <DesktopOS
      clock="14:20"
      date="2025/04/12"
      windows={windows}
      activeWindowId="browser"
      onFocusWindow={onFocusWindow}
      shortcuts={[
        {
          id: 'sc-edge',
          label: 'Edge 浏览器',
          windowId: 'browser',
          icon: <EdgeIcon size={32} />,
          onOpen: vi.fn(),
        },
      ]}
      {...overrides}
    />
  );
  return { ...utils, onFocusWindow };
}

describe('DesktopOS 任务栏、回收站、计算器与日历', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('底部任务栏回收站按钮标签与图标正确，且不会错用文件资源管理器图标', () => {
    renderDesktop();
    const taskbar = document.querySelector('footer');
    expect(taskbar).not.toBeNull();

    const recycleBtn = within(taskbar!).getByRole('button', { name: '回收站' });
    // 回收站满图标包含纸团路径（#f5f5f5），且底部任务栏不会出现重复的“文件资源管理器”按钮
    expect(recycleBtn.innerHTML).toContain('#f5f5f5');
    expect(within(taskbar!).getAllByRole('button', { name: '文件资源管理器' })).toHaveLength(1);
  });

  it('回收站删除单个文件或清空后，关闭并重新打开状态持久保留且图标同步变空', () => {
    vi.useFakeTimers();
    renderDesktop();
    const taskbar = document.querySelector('footer')!;
    const taskbarRecycleBtn = within(taskbar).getByRole('button', { name: '回收站' });

    // 打开回收站
    fireEvent.click(taskbarRecycleBtn);
    expect(screen.getByText('恭喜中奖_领取页面.html')).toBeTruthy();
    expect(screen.getByText('刷单返利攻略.docx')).toBeTruthy();

    // 永久删除单个文件
    fireEvent.click(screen.getByRole('button', { name: '永久删除 恭喜中奖_领取页面.html' }));
    expect(screen.queryByText('恭喜中奖_领取页面.html')).toBeNull();
    expect(screen.getByText('刷单返利攻略.docx')).toBeTruthy();

    // 关闭并再次打开回收站，确认删除结果持久化
    fireEvent.click(screen.getByRole('button', { name: '关闭 回收站' }));
    expect(screen.queryByText('刷单返利攻略.docx')).toBeNull();

    fireEvent.click(taskbarRecycleBtn);
    expect(screen.queryByText('恭喜中奖_领取页面.html')).toBeNull();
    expect(screen.getByText('刷单返利攻略.docx')).toBeTruthy();

    // 清空回收站
    fireEvent.click(screen.getByRole('button', { name: '清空回收站' }));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText('回收站已清空')).toBeTruthy();
    expect(screen.queryByText(/可疑的东西/)).toBeNull();
    // 回收站变空后，任务栏回收站图标不再渲染纸团路径
    expect(taskbarRecycleBtn.innerHTML).not.toContain('#f5f5f5');

    // 关闭后再次打开，仍为空
    fireEvent.click(screen.getByRole('button', { name: '关闭 回收站' }));
    fireEvent.click(taskbarRecycleBtn);
    expect(screen.getByText('回收站已清空')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '清空回收站' })).toBeNull();
  });

  it('计算器按等号后输入数字开启新算式、输入运算符续算，并支持键盘操作', () => {
    renderDesktop();
    fireEvent.click(screen.getByRole('button', { name: '开始' }));
    fireEvent.click(screen.getByRole('button', { name: '计算器' }));

    const calcArea = screen.getByLabelText('计算器键盘区域');
    const clickKey = (label: string) =>
      fireEvent.click(within(calcArea).getByRole('button', { name: label }));

    // 96000 + 110 = 96110
    for (const ch of ['9', '6', '0', '0', '0', '+', '1', '1', '0', '=']) {
      clickKey(ch);
    }
    expect(calcArea.textContent).toContain('96110');

    // 等号后直接按数字 -> 开启新算式而非拼成 961105
    clickKey('5');
    clickKey('+');
    clickKey('×'); // 连续运算符覆盖上一个运算符
    clickKey('3');
    clickKey('=');
    expect(calcArea.textContent).toContain('15');
    expect(calcArea.textContent).not.toContain('961105');

    // 等号后按运算符 -> 延续上次结果
    clickKey('+');
    clickKey('5');
    clickKey('=');
    expect(calcArea.textContent).toContain('20');

    // 键盘输入支持
    fireEvent.keyDown(calcArea, { key: 'Escape' });
    fireEvent.keyDown(calcArea, { key: '7' });
    fireEvent.keyDown(calcArea, { key: '*' });
    fireEvent.keyDown(calcArea, { key: '6' });
    fireEvent.keyDown(calcArea, { key: 'Enter' });
    expect(calcArea.textContent).toContain('42');
  });

  it('日历正确解析传入日期，展示中性日程栏且无反诈提醒说教', () => {
    renderDesktop({ date: '2025/04/12' });
    fireEvent.click(screen.getByRole('button', { name: '日历' }));

    expect(screen.getByText('2025 年 4 月')).toBeTruthy();
    expect(screen.getByText('4 月 12 日 星期六')).toBeTruthy();
    expect(screen.getByText('暂无日程')).toBeTruthy();
    expect(screen.queryByText(/反诈提醒/)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '18' }));
    expect(screen.getByText('4 月 18 日 星期五')).toBeTruthy();
    expect(screen.queryByText(/反诈提醒/)).toBeNull();
  });

  it('最小化的主窗口双击桌面图标后自动恢复显示', () => {
    renderDesktop();
    const taskbar = document.querySelector('footer')!;
    const edgeTaskBtn = within(taskbar).getByRole('button', { name: 'Microsoft Edge' });
    expect(edgeTaskBtn.getAttribute('data-active')).toBe('true');

    // 最小化窗口
    fireEvent.click(screen.getByRole('button', { name: '最小化 Microsoft Edge' }));
    expect(edgeTaskBtn.getAttribute('data-active')).toBe('false');

    // 双击桌面图标恢复
    fireEvent.doubleClick(screen.getByRole('button', { name: 'Edge 浏览器' }));
    expect(edgeTaskBtn.getAttribute('data-active')).toBe('true');
  });

  it('点击后台小窗口只提升层级而不移动 DOM 顺序，且右键菜单与快速面板带锚点保护', () => {
    renderDesktop();
    // 依次打开日历与计算器
    fireEvent.click(screen.getByRole('button', { name: '日历' }));
    fireEvent.click(screen.getByRole('button', { name: '开始' }));
    fireEvent.click(screen.getByRole('button', { name: '计算器' }));

    const calSlot = document.querySelector('[data-app="calendar"]') as HTMLElement;
    const calcSlot = document.querySelector('[data-app="calc"]') as HTMLElement;
    expect(Number(calcSlot.style.zIndex)).toBeGreaterThan(Number(calSlot.style.zIndex));

    // 点击后台的日历窗口：层级提升到前面，但 DOM 节点与槽位顺序不变
    fireEvent.pointerDown(calSlot.firstElementChild!);
    expect(Number(calSlot.style.zIndex)).toBeGreaterThan(Number(calcSlot.style.zIndex));
    expect(calSlot.style.getPropertyValue('--i')).toBe('0');
    expect(calcSlot.style.getPropertyValue('--i')).toBe('1');

    // 打开快速设置面板，确认具备 data-popup-anchor 避免点击项时被抢先关闭
    fireEvent.click(screen.getByRole('button', { name: '网络、音量与电池' }));
    const wifiBtn = screen.getByRole('button', { name: /JCU-Student/ });
    expect(wifiBtn.closest('[data-popup-anchor]')).not.toBeNull();
  });
});
