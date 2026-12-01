import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l5-fake-interview',
  order: 5,
  stage: 2,
  title: '一场云端面试',
  sceneTime: '14:30',
  device: 'desktop',
  backdrop: 'media/l5-fake-interview/wallpaper.webp',
  openingLine: '邮箱收到一封“星海科技 AI 产品远程实习”的复试邀请，日薪 600，今天面完就能入职。',
  signals: [
    { id: 'mail-domain', label: '发现钓鱼邮箱拼写错误 recrult' },
    { id: 'ai-face', label: '察觉面试官不眨眼与音画延迟' },
    { id: 'screen-share', label: '拒绝共享整个屏幕的要求' },
    { id: 'code-or-plugin', label: '守住银行验证码与未知插件' },
  ],
  outcomes: {
    refused: {
      id: 'refused',
      kind: 'sharp',
      stamp: '识破',
      headline: '守住屏幕，果断退会',
      consequence: '验证码与电脑全部零泄露。',
    },
    pulledBack: {
      id: 'pulledBack',
      kind: 'cautious',
      stamp: '避险',
      headline: '短信弹出前掐断了共享',
      consequence: '反应够快，惊险保住账户。',
    },
    leaked: {
      id: 'leaked',
      kind: 'scammed',
      stamp: '中招',
      headline: '银行验证码在全屏里暴露',
      consequence: '对方秒读 6 位验证码完成免密签约。',
      loss: '账户被盗刷',
    },
    malware: {
      id: 'malware',
      kind: 'scammed',
      stamp: '中招',
      headline: '笔试插件实为远控木马',
      consequence: '电脑与浏览器凭据已被静默接管。',
      loss: '设备被远控',
    },
  },
  getArtifact: (outcome) => ({
    type: 'sms',
    title: '短信验证码',
    code: '849201',
    state: outcome.kind !== 'scammed' ? '未泄露' : '全屏已暴露',
  }),
  transition: '陌生渠道的坑都绕开了。晚上十点，手机里突然跳出室友的语音求助。',
  caseIds: ['case-fake-interview'],
  preload: [
    'media/l5-fake-interview/interviewer-portrait.webp',
    'media/l5-fake-interview/q1-intro.mp3',
    'media/l5-fake-interview/q2-offer.mp3',
    'media/l5-fake-interview/q3-share.mp3',
    'media/l5-fake-interview/q4-bank.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
