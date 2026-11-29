import type { ClueDef } from '../../core/levels/types';

export const L1_CLUES: ClueDef[] = [
  {
    id: 'dup-name',
    title: '群里有两个“王老师”',
    detail: '群成员列表里同时躺着两个同名同头像的“王老师”，有一个是刚混进来的。',
  },
  {
    id: 'profile',
    title: '发通知的不是好友，刚进群 4 分钟',
    detail: '点开资料卡显示“今天 21:02 通过二维码入群”，非好友，朋友圈一片空白。',
  },
  {
    id: 'personal-qr',
    title: '二维码收款人是个人',
    detail: '学校收费走对公平台，图上的码写着“个人收款码 · *辉”，公章里还把“计算机”印成了“计算计”。',
  },
  {
    id: 'urgency',
    title: '拿期末成绩逼你今晚就转',
    detail: '催着“22:00前不交就录不了成绩”，就是为了让你来不及核实。',
  },
  {
    id: 'shill',
    title: '秒晒付款截图的同伙也是刚进群',
    detail: '“刘佳琪”21:01 才进群，截图里的收款方同样是个人“*辉”，专门带节奏催人付款。',
  },
];
