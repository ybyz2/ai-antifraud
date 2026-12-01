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
  signals: [
    { id: 'face-glitch', label: '挥手转头试出 AI 换脸撕裂' },
    { id: 'short-drop', label: '察觉 12 秒视频仓促挂断' },
    { id: 'stranger-card', label: '识破陌生个人卡“李强”' },
    { id: 'real-phone', label: '直拨原手机号核实真爸爸' },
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
