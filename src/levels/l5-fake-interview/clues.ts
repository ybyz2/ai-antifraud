import type { ClueDef } from '../../core/levels/types';

export const L5_CLUES: ClueDef[] = [
  {
    id: 'mail-domain',
    title: '面试发件域名与企业官网不一致',
    detail:
      '邀请邮件发件人为 hr@xinghai-tech-hr.com，而星海科技官网明确声明所有官方招聘仅使用 @xinghaitech.com 邮箱。',
  },
  {
    id: 'ai-face',
    title: '面试官画面存在 AI 深度伪造痕迹',
    detail:
      '放大检视面试官视频可见眼部 15 秒无自然眨眼、下颌边缘锯齿闪烁变形且口型明显滞后于语音。',
  },
  {
    id: 'screen-share',
    title: '无理要求共享“整个屏幕”核验环境',
    detail:
      '正规远程面试绝不会要求共享整个桌面来查看系统通知与隐私界面，此举意在实时窥屏窃取敏感信息。',
  },
  {
    id: 'code-request',
    title: '借“验证入职薪资卡”索要银行验证码',
    detail:
      '以提前录入薪资发放账户为由诱导打开手机银行并读取短信验证码，实为盗刷账户的典型话术。',
  },
  {
    id: 'plugin',
    title: '诱导下载未知来源的 .exe 会议插件',
    detail:
      '邮件与会议聊天栏推送的“星海会议助手_v1.2.exe”缺少数字签名且发布者未知，实为伪装成面试工具的木马远控程序。',
  },
];
