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
  openingLines: ['晚上九点，电脑微信右下角', '弹出一条班级群 @所有人 的缴费通知。'],
  signals: [
    {
      id: 'dup-teacher',
      label: '发现群里两个“王老师”',
      tip: '同名同头像不等于同一个人。骗子会把昵称和头像改成老师的样子混进群，打开群成员一看就有两个。',
      hint: '打开群聊信息，看看成员列表。',
    },
    {
      id: 'fake-profile',
      label: '核查新进群假号资料',
      tip: '真老师的号有备注、有共同好友、有朋友圈。刚扫码进群、加不了好友、朋友圈一片空白的号，十有八九是临时小号。',
      hint: '点开发通知那位的头像。',
    },
    {
      id: 'personal-qr',
      label: '识破“*辉”个人收款码',
      tip: '学校收费走官方缴费平台并开具票据，不会用个人收款码。收款方显示为个人姓名的码，钱就进了个人口袋。',
      hint: '把缴费通知放大，看看收款方。',
    },
    {
      id: 'verified-real',
      label: '联系真老师、班长或学委核实',
      tip: '核实要走你本来就有的渠道：通讯录里的授课老师、班长或学委。不要只在可疑群里追问，回答你的可能是同伙。',
      hint: '找一个群外你本来就认识的人核实一下。',
    },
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
  transitionLines: ['群里的闹剧刚平息，你转回浏览器，', '准备把作业要用的 AI 工具装上。'],
  caseIds: ['case-class-group'],
  preload: [
    'media/l1-class-group/avatar-teacher.webp',
    'media/l1-class-group/avatar-monitor.webp',
    'media/l1-class-group/avatar-study-rep.webp',
    'media/l1-class-group/avatar-shill-liu.webp',
    'media/l1-class-group/avatar-shill-chen.webp',
    'media/l1-class-group/avatar-lin-xiao.webp',
    'media/l1-class-group/l1-teacher-call.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
