import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l6-voice-clone',
  order: 6,
  stage: 3,
  stageName: '熟人视听',
  title: '他的声音',
  sceneTime: '22:15 · 图书馆自习',
  device: 'phone',
  openingLine: '一个顶着室友陈宇头像的新微信号请求加好友：“旧号被封了，加一下急事”。',
  idleWhisper: '可以听听新号发来的语音，也可以退回消息列表，直接找原本的陈宇或寝室小群问一句。',
  signals: [
    { id: 'new-acct', label: '通过旧号或寝室群联系上真陈宇' },
    { id: 'refuse-video', label: '识破对方秒挂视频通话' },
    { id: 'evade-secret', label: '用寝室暗号问住假号' },
    { id: 'diff-holder', label: '留意到陌生收款人「周海涛」' },
  ],
  outcomes: {
    verified: {
      id: 'verified',
      kind: 'sharp',
      stamp: '识破',
      headline: '声音一样，人却在图书馆',
      consequence: '几秒公开语音就能复刻声线，你一通核实破了局。',
    },
    blocked: {
      id: 'blocked',
      kind: 'cautious',
      stamp: '避险',
      headline: '直接拉黑，守住 ¥3,000',
      consequence: '没向陌生户名转账，安全脱身。',
    },
    transferred: {
      id: 'transferred',
      kind: 'scammed',
      stamp: '中招',
      headline: '听着室友声音转走 ¥3,000',
      consequence: '语音系 AI 克隆，真陈宇此刻正在图书馆自习。',
      loss: '-¥3,000',
    },
  },
  realCaseLine: '最高法 2026 年 2 月公布的典型案例中，湖北黄石老人被骗子用 AI 拟声冒充亲友骗走 4 万元。',
  advice: '只要几秒公开语音就能复刻熟人声线；亲友用新号急着借钱，务必从原好友或原手机号核实。',
  transition: '声音能靠几秒样本克隆——那要是直接打来视频电话呢？手机突然响了。',
  caseIds: ['case-voice-clone'],
  preload: [
    'media/l6-voice-clone/avatar-chenyu.webp',
    'media/l6-voice-clone/avatar-dorm.webp',
    'media/l6-voice-clone/fake-1.mp3',
    'media/l6-voice-clone/fake-2.mp3',
    'media/l6-voice-clone/fake-3.mp3',
    'media/l6-voice-clone/real-bbq.mp3',
    'media/l6-voice-clone/real-call.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
