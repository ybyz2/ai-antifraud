import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l1-class-group',
  order: 1,
  stage: 1,
  title: '“王老师”的收款码',
  sceneTime: '21:06',
  device: 'desktop',
  backdrop: 'media/l1-class-group/backdrop.webp',
  openingLine: '晚上九点，电脑微信右下角弹出一条班级群 @所有人 的缴费通知。',
  signals: [
    { id: 'dup-teacher', label: '发现群里两个“王老师”' },
    { id: 'fake-profile', label: '核查新进群假号资料' },
    { id: 'personal-qr', label: '识破“*辉”个人收款码' },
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
  getArtifact: (outcome) => ({
    type: 'avatar',
    avatar: 'media/l1-class-group/avatar-teacher.webp',
    title: '计科2401班级群',
    value:
      outcome.kind === 'sharp'
        ? '3 个假号已移出'
        : outcome.kind === 'cautious'
          ? '¥268 未支付'
          : '¥268 转至 *辉',
  }),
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
