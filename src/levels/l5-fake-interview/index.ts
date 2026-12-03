import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l5-fake-interview',
  order: 5,
  stage: 2,
  title: '一场云端面试',
  sceneTime: '14:30',
  device: 'desktop',
  backdrop: 'media/l5-fake-interview/backdrop.webp',
  openingLine: '邮箱收到一封“星海科技 AI 产品远程实习”的复试邀请，日薪 600，今天面完就能入职。',
  openingLines: ['邮箱收到一封“星海科技 AI 产品远程实习”', '的复试邀请，日薪 600，今天面完就能入职。'],
  signals: [
    {
      id: 'mail-domain',
      label: '发现钓鱼邮箱拼写错误 recrult',
      tip: '招聘邮件先看发件域名，recrult 和 recruit 只差一个字母。官方邮箱后缀可以在公司官网核对。',
      hint: '点开发件人地址看看。',
    },
    {
      id: 'ai-face',
      label: '察觉面试官不眨眼与音画延迟',
      tip: '实时换脸常见破绽：不眨眼、音画不同步、遮挡或转头时边缘崩坏。可以礼貌地请对方挥手或侧身。',
      hint: '查看视频统计，或请面试官动一动。',
    },
    {
      id: 'screen-share',
      label: '拒绝共享整个屏幕的要求',
      tip: '面试只需要共享单个窗口。共享整个屏幕会暴露你的通知、短信与验证码。',
      hint: '选择共享内容时想一想对方能看到什么。',
    },
    {
      id: 'code-or-plugin',
      label: '守住银行验证码与未知插件',
      tip: '任何要你念验证码、装不明插件的面试都是诈骗。验证码等于你的支付授权。',
      hint: '别碰聊天里的插件，也别念验证码。',
    },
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
  transitionLines: ['陌生渠道的坑都绕开了。晚上十点，', '手机里突然跳出室友的语音求助。'],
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
