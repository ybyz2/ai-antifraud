import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l6-voice-clone',
  order: 6,
  stage: 3,
  title: '他的声音',
  sceneTime: '22:15',
  device: 'phone',
  backdrop: 'media/l6-voice-clone/backdrop.webp',
  openingLine: '一个顶着室友陈宇头像的新微信号请求加好友：“旧号被封了，加一下急事”。',
  openingLines: ['一个顶着室友陈宇头像的新微信号请求加好友：', '“旧号被封了，加一下急事”。'],
  signals: [
    {
      id: 'new-acct',
      label: '通过旧号或寝室群联系上真陈宇',
      tip: '对方换了新号就要用旧渠道核实：老号码、共同的群、身边的室友。',
      hint: '去寝室群或旧号问问。',
    },
    {
      id: 'refuse-video',
      label: '识破对方秒挂视频通话',
      tip: '声音可以被 AI 克隆，所以借钱时要求视频，对方总找借口拒绝就很可疑。',
      hint: '试着给他打个视频。',
    },
    {
      id: 'evade-secret',
      label: '用寝室暗号问住假号',
      tip: '问一个只有你们俩知道的问题，冒充者答不上来或者岔开话题。',
      hint: '问一个只有真室友知道的问题。',
    },
    {
      id: 'diff-holder',
      label: '留意到陌生收款人“周海涛”',
      tip: '熟人借钱却让你转给第三个人，收款人姓名对不上，基本可以确定是骗局。',
      hint: '看清收款卡的户名。',
    },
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
  getArtifact: (outcome) => ({
    type: 'voice',
    title: 'AI 克隆声纹，相似度 98%',
    value: outcome.kind !== 'scammed' ? '真陈宇在图书馆' : '¥3,000 转至周海涛',
  }),
  transition: '声音能靠几秒样本克隆，那要是直接打来视频电话呢？手机突然响了。',
  transitionLines: ['声音能靠几秒样本克隆，', '那要是直接打来视频电话呢？手机突然响了。'],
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
