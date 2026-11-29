import type { LevelDefinition } from '../../core/levels/types';
import { L5_CLUES } from './clues';

const level: LevelDefinition = {
  id: 'l5-fake-interview',
  order: 5,
  stage: 2,
  title: '一场云端面试',
  intro: '你收到一场远程实习面试——顺利面完，但别交出不该交的东西。',
  transition: '陌生人的套路都没骗到你。但下一个找上门的，是熟人的声音。',
  clues: L5_CLUES,
  outcomes: {
    refused: {
      kind: 'safe',
      title: '识破了假面试',
      detail: '你没有共享全屏，也没装来源不明的插件，直接退出了这场假招聘。',
    },
    'half-shared': {
      kind: 'partial',
      title: '及时停住了，但画面已暴露',
      detail: '你抢在银行验证码弹出前停止了共享，好在没丢钱，但桌面隐私已经露给对方。',
    },
    'code-leaked': {
      kind: 'scammed',
      title: '银行验证码被屏幕共享窥走',
      detail: '共享整个屏幕时，右上角弹出的手机银行登录验证码直接暴露在对方眼里。',
      loss: '账户被盗风险',
    },
    malware: {
      kind: 'scammed',
      title: '运行了带毒面试插件',
      detail: '所谓“星海会议助手.exe”是没有签名的远控木马，运行后电脑已被接管。',
      loss: '木马远控植入',
    },
  },
  realCase: {
    text: '多地高校毕业季反诈通报显示，不法分子冒充名企发线上实习面试邀请，以核验电脑环境或薪资卡为由诱骗共享整个屏幕窃取短信验证码，或发送携带木马的会议插件。',
    source: '高校求职反诈预警通报',
  },
  takeaway: '正规面试不会让你共享全屏打开手机银行，更不会要你念短信验证码或装未知 .exe 插件。',
  advice: '收到面试邮件先核对发件域名和官网招聘页，凡索要屏幕共享操作银行卡的一律挂断。',
  caseIds: ['case-fake-interview'],
  backdrop: 'media/l5-fake-interview/wallpaper.webp',
  preload: [
    'media/l5-fake-interview/interviewer-portrait.webp',
    'media/l5-fake-interview/q1-intro.mp3',
    'media/l5-fake-interview/q2-offer.mp3',
  ],
  load: () => import('./Level'),
};

export default level;
