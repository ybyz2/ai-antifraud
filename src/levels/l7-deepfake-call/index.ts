import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l7-deepfake-call',
  order: 7,
  stage: 3,
  title: '爸爸的视频电话',
  sceneTime: '22:42',
  device: 'phone',
  backdrop: 'media/l7-deepfake-call/backdrop.webp',
  openingLine: '刚放下手机，“爸爸”的微信突然弹来一通视频通话。',
  openingLines: ['刚放下手机，“爸爸”的微信', '突然弹来一通视频通话。'],
  signals: [
    {
      id: 'face-glitch',
      label: '挥手转头试出 AI 换脸撕裂',
      tip: '实时换脸在手挡脸和大角度转头时最容易崩：边缘撕裂、五官漂移、背景弯曲。',
      hint: '请对方挥挥手或转转头。',
    },
    {
      id: 'short-drop',
      label: '察觉 12 秒视频仓促挂断',
      tip: '骗子只敢露脸几秒建立信任，随即借口信号差挂断，转到文字里要钱。',
      hint: '留意这通视频为什么这么短。',
    },
    {
      id: 'bg-mismatch',
      label: '截图对比：说在医院，背景却是家里客厅',
      tip: '视频里的背景、光线、穿着都是证据。骗子用的是盗来的家庭视频素材，嘴上说在医院，身后却是书架和落地灯。',
      hint: '视频通话时截个图，回头和他说的话对一对。',
    },
    {
      id: 'stranger-card',
      label: '识破陌生个人卡“李强”',
      tip: '家人急用钱却让你转给陌生人的卡，是冒充熟人诈骗的典型特征。',
      hint: '看看收款卡是谁的。',
    },
    {
      id: 'real-phone',
      label: '直拨原手机号核实真爸爸',
      tip: '挂掉，用通讯录里原本的号码打回去。这是识破一切冒充熟人诈骗最可靠的一步。',
      hint: '用你本来就存着的号码打给他。',
    },
  ],
  outcomes: {
    verified: {
      id: 'verified',
      kind: 'sharp',
      stamp: '识破',
      headline: '眼见不为实，原号破局',
      consequence: '真爸爸刚陪奶奶吃完晚饭，已冻结被盗微信。',
    },
    ignored: {
      id: 'ignored',
      kind: 'cautious',
      stamp: '避险',
      headline: '稳住没转，保住 ¥5,000',
      consequence: '面对急催转私人卡，你没有点下确认。',
    },
    transferred: {
      id: 'transferred',
      kind: 'scammed',
      stamp: '中招',
      headline: '看着“爸爸的脸”转走 ¥5,000',
      consequence: '12 秒来电系盗号加 AI 实时换脸。',
      loss: '-¥5,000',
    },
  },
  getArtifact: (outcome) => ({
    type: 'face',
    thumb: 'media/l7-deepfake-call/dad-portrait.webp',
    title: '138 **** 6219',
    value:
      outcome.kind === 'sharp'
        ? '原号接通，识破换脸'
        : outcome.kind !== 'scammed'
          ? '¥5,000 未转出'
          : '¥5,000 转至李强',
  }),
  transition: '七个瞬间全部经历完了。来看看你的防骗直觉报告。',
  transitionLines: ['七个瞬间全部经历完了。', '来看看你的防骗直觉报告。'],
  caseIds: ['case-deepfake-call', 'official-tools'],
  preload: [
    'media/l7-deepfake-call/dad-portrait.webp',
    'media/l7-deepfake-call/avatar-dad.svg',
    'media/l7-deepfake-call/fake-dad-hello.mp3',
    'media/l7-deepfake-call/fake-dad-flustered.mp3',
    'media/l7-deepfake-call/real-dad-call.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
