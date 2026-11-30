import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l1-class-group',
  order: 1,
  stage: 1,
  stageName: '日常盲区',
  title: '「王老师」的收款码',
  sceneTime: '21:06 · 宿舍电脑',
  device: 'desktop',
  openingLine: '晚上九点，电脑微信右下角弹出一条班级群 @所有人 的缴费通知。',
  idleWhisper: '可以点右上角看看群成员，或者直接切到左侧找真王老师、班长问一句。',
  signals: [
    { id: 'dup-teacher', label: '发现群里两个「王老师」' },
    { id: 'fake-profile', label: '核查新进群假号资料' },
    { id: 'personal-qr', label: '识破「*辉」个人收款码' },
    { id: 'verified-real', label: '联系真老师或班长核实' },
  ],
  outcomes: {
    exposed: {
      id: 'exposed',
      kind: 'sharp',
      stamp: '识破',
      headline: '当场拆穿，全班止损',
      consequence: '假号与水军已移出群聊。',
    },
    ignored: {
      id: 'ignored',
      kind: 'cautious',
      stamp: '避险',
      headline: '保住钱包，没点假码',
      consequence: '你躲过了扣款，但群里已有同学中招。',
    },
    paid: {
      id: 'paid',
      kind: 'scammed',
      stamp: '中招',
      headline: '¥268 转给了冒牌号',
      consequence: '真老师从未收费，假号收款后已退群。',
      loss: '-¥268',
    },
  },
  realCaseLine: '2026 年 3 月北京某高校班级群混入冒充老师账号，20 分钟内 16 名学生扫码受骗。',
  advice: '群里突然催着扫码交费，先点头像看是不是原好友，或者直接给老师打个语音。',
  transition: '群里的闹剧刚平息，你转回浏览器，准备把作业要用的 AI 工具装上。',
  caseIds: ['case-class-group'],
  preload: [
    'media/l1-class-group/avatar-teacher.webp',
    'media/l1-class-group/avatar-monitor.webp',
    'media/l1-class-group/avatar-shill-liu.webp',
    'media/l1-class-group/avatar-shill-chen.webp',
    'media/l1-class-group/avatar-lin-xiao.webp',
    'media/l1-class-group/l1-teacher-call.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
