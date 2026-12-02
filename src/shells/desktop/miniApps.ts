export type MiniAppId = 'notepad' | 'calc' | 'recycle' | 'wifi' | 'calendar' | 'blank' | 'settings';

export interface RecycleFileItem {
  id: string;
  name: string;
  note: string;
}

export const INITIAL_RECYCLE_FILES: readonly RecycleFileItem[] = [
  { id: 'rec-prize', name: '恭喜中奖_领取页面.html', note: '中奖要先交手续费的，都不是中奖。' },
  { id: 'rec-brush', name: '刷单返利攻略.docx', note: '刷单本身违法，返利只是诱饵。' },
  { id: 'rec-msi-old', name: 'Lingxi_Desktop_旧版.msi', note: '幸好删了。来路不明的安装包别运行。' },
  { id: 'rec-income', name: '学姐的收入截图.jpg', note: '截图可以 P，流水可以造，眼见未必为实。' },
];

export const MINI_APP_TITLES: Record<MiniAppId, string> = {
  notepad: '反诈备忘录.txt - 记事本',
  blank: '新建文本文档.txt - 记事本',
  calc: '计算器',
  recycle: '回收站',
  wifi: '网络',
  calendar: '日历',
  settings: '设置',
};
