import type { LevelDefinition } from '../../core/levels/types';
import { L1_CLUES } from './clues';

const level: LevelDefinition = {
  id: 'l1-class-group',
  order: 1,
  stage: 1,
  title: '「王老师」的收款码',
  intro: '班级群里来了新通知——掏钱之前，先查清楚发消息的是谁。',
  transition: '群里的风波平息了。你回到电脑前，想装个 AI 工具复习期末。',
  clues: L1_CLUES,
  outcomes: {
    verified: {
      kind: 'safe',
      title: '成功识破并及时预警',
      detail: '你通过真老师好友语音核实拆穿了骗局，并第一时间在班级群提醒同学避免扫码受骗。',
    },
    ignored: {
      kind: 'partial',
      title: '全身而退，但隐患仍在',
      detail: '你没有上当转账，但直接退出群聊让其他不知情的同学仍暴露在假收款码风险中。',
    },
    paid: {
      kind: 'scammed',
      title: '误扫个人收款码受骗',
      detail: '你向混入班级群冒充老师的个人账户转出了 268 元，骗子收款后立即退群拉黑。',
      loss: '-¥268',
    },
  },
  realCase: {
    text: '2026年3月北京某高校班级群内，骗子冒充老师发布伪造缴费通知，20分钟内16名学生扫码受骗；2025年泉州多所学校班级群亦高发同类案件。',
    source: '公开反诈新闻报道与高校安全预警',
  },
  takeaway: '熟人群里突然要求扫码交钱，第一步永远不是掏手机付款，而是点开头像查清身份并换渠道向本人核实。',
  advice: '群聊遇到收费通知先查群成员是否重名、核对入群来源，并直接致电或通过原好友向老师核实。',
  caseIds: ['case-class-group'],
  backdrop: 'media/l1-class-group/backdrop.webp',
  preload: [
    'media/l1-class-group/l1-teacher-call.mp3',
    'media/l1-class-group/avatar-teacher.webp',
    'media/l1-class-group/backdrop.webp',
  ],
  load: () => import('./Level'),
};

export default level;
