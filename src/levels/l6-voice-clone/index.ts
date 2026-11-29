import type { LevelDefinition } from '../../core/levels/types';
import { L6_CLUES } from './clues';

const level: LevelDefinition = {
  id: 'l6-voice-clone',
  order: 6,
  stage: 3,
  title: '他的声音',
  intro: '室友突然发来语音求助——确认他真的是他。',
  transition: '声音可以伪造——那视频，总该是真的吧？',
  clues: L6_CLUES,
  outcomes: {
    verified: {
      kind: 'safe',
      title: '打旧号问清了',
      detail: '声音再像你也没直接转，打给旧号里的真陈宇拆穿了 AI 拟声，还顺手提醒了寝室。',
    },
    blocked: {
      kind: 'partial',
      title: '直接拉黑了，但没通知本人',
      detail: '你保住了 3,000 元，不过真陈宇还不知道有人克隆他的声音到处借钱。',
    },
    transferred: {
      kind: 'scammed',
      title: '听信了克隆语音',
      detail: '声音几乎一模一样，你没回拨旧号就把 3,000 元转给了陌生人“周海涛”。',
      loss: '-¥3,000',
    },
  },
  realCase: {
    text: '最高法2026年2月公布的典型案例里，湖北黄石一位老人接到“外孙”求助电话，对方用 AI 拟声克隆了几乎一样的声线，骗走 4 万元。',
    source: '最高人民法院2026年2月典型案例',
  },
  takeaway: '几秒语音就能克隆出一个人的声线。耳朵听着像，早就不能当身份证明了。',
  advice: '熟人新号发语音急着借钱，别光靠耳朵判断，直接回拨他原来的手机号或旧号确认。',
  caseIds: ['case-voice-clone'],
  backdrop: 'media/l6-voice-clone/backdrop.webp',
  preload: [
    'media/l6-voice-clone/avatar-chenyu.webp',
    'media/l6-voice-clone/avatar-dorm.webp',
    'media/l6-voice-clone/backdrop.webp',
    'media/l6-voice-clone/fake-1.mp3',
    'media/l6-voice-clone/fake-2.mp3',
    'media/l6-voice-clone/fake-3.mp3',
    'media/l6-voice-clone/real-bbq.mp3',
    'media/l6-voice-clone/real-call.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
