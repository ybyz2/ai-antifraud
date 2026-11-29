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
      title: '识破了',
      detail: '你打给真老师确认没有收费，并在群里拦住了准备扫码的同学。',
    },
    ignored: {
      kind: 'partial',
      title: '你没上当，但群里还有人会扫',
      detail: '你直接退了群，没被骗钱，可不知情的同学还在陆续转给那个假号。',
    },
    paid: {
      kind: 'scammed',
      title: '转给了冒充者',
      detail: '268 元进了陌生个人账户，对方收完钱马上退群拉黑。',
      loss: '-¥268',
    },
  },
  realCase: {
    text: '2026年3月北京某班级群内，骗子改名冒充老师发缴费通知，20分钟内16名学生扫码受骗；2025年泉州多所学校也发生过同类案件。',
    source: '公开新闻报道',
  },
  takeaway: '群里突然让扫码交钱，别急着付。先看发消息的人是不是真好友，再换个方式问本人。',
  advice: '群聊遇到收费先看群成员有没有重名、查对方的入群时间，再给老师原号码打电话确认。',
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
