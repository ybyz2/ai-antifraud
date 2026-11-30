import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l7-deepfake-call',
  order: 7,
  stage: 3,
  stageName: '熟人视听',
  title: '爸爸的视频电话',
  sceneTime: '22:42 · 睡前',
  device: 'phone',
  openingLine: '刚放下手机，“爸爸”的微信突然弹来一通视频通话。',
  idleWhisper: '视频接通后可以顺口让他挥手或转头；挂断后若要转账，最稳妥的是打原本的手机号。',
  signals: [
    { id: 'face-glitch', label: '挥手转头试出 AI 换脸撕裂' },
    { id: 'short-drop', label: '察觉 12 秒视频仓促挂断' },
    { id: 'stranger-card', label: '识破陌生个人卡「李强」' },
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
      consequence: '12 秒来电系盗号 + AI 实时换脸。',
      loss: '-¥5,000',
    },
  },
  realCaseLine: '多地警方通报 AI 换脸视频借款高发案件：骗子盗取亲友微信号后发起十几秒卡顿视频，随即以急事催转私人账户。',
  advice: 'AI 换脸视频已能做到以假乱真；只要在微信里涉及急着转账，挂断后直接拨打原手机号或视频面对面验证。',
  transition: '七个瞬间全部经历完了。来看看你的防骗直觉报告。',
  caseIds: ['case-deepfake-call', 'official-tools'],
  preload: [
    'media/l7-deepfake-call/dad-portrait.webp',
    'media/l7-deepfake-call/avatar-dad.webp',
    'media/l7-deepfake-call/fake-dad-hello.mp3',
    'media/l7-deepfake-call/fake-dad-flustered.mp3',
    'media/l7-deepfake-call/real-dad-call.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
