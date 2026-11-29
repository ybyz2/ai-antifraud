import type { LevelDefinition } from '../../core/levels/types';
import { L7_CLUES } from './clues';

const level: LevelDefinition = {
  id: 'l7-deepfake-call',
  order: 7,
  stage: 3,
  title: '爸爸的视频电话',
  intro: '爸爸打来视频电话——确认屏幕那头，真的是他。',
  transition: '七个瞬间，七次选择。看看你的结果。',
  clues: L7_CLUES,
  outcomes: {
    verified: {
      kind: 'safe',
      title: '回拨手机号拆穿了换脸',
      detail: '那十几秒视频没骗过你。打通通讯录里的原号码后，你保住了 5,000 元，也让爸爸立刻冻结被盗账号。',
    },
    ignored: {
      kind: 'partial',
      title: '没转钱，但没告诉家里',
      detail: '你守住了自己的钱，但如果爸爸的微信号真被盗了，骗子还会去找其他亲戚。',
    },
    transferred: {
      kind: 'scammed',
      title: '被十几秒换脸视频骗走了 5000 元',
      detail: '看到“爸爸”的脸和声音，你没再回拨，直接把押金转给了陌生个人账户“李建国”。',
      loss: '-¥5,000',
    },
  },
  realCase: {
    text: '各地警方通报过多起熟人、领导 AI 实时换脸视频借款案：盗号后打十几秒视频打消戒心，借信号差挂断，再文字催着转给陌生账户。',
    source: '公安部刑侦局及最高法反诈通报',
  },
  takeaway: '声音能克隆，脸也能实时换。亲友视频里只要一谈钱，挂掉直接打通讯录里的原手机号。',
  advice: '视频核验可以让对方挥手、侧脸，更重要的是换到系统电话回拨原号码，别给陌生个人账户转账。',
  caseIds: ['case-deepfake-call'],
  backdrop: 'media/l7-deepfake-call/backdrop.webp',
  preload: [
    'media/l7-deepfake-call/dad-portrait.webp',
    'media/l7-deepfake-call/avatar-dad.webp',
    'media/l7-deepfake-call/backdrop.webp',
    'media/l7-deepfake-call/fake-dad-hello.mp3',
    'media/l7-deepfake-call/fake-dad-flustered.mp3',
    'media/l7-deepfake-call/real-dad-call.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
