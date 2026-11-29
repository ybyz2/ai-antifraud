import type { LevelDefinition } from '../../core/levels/types';
import { L2_CLUES } from './clues';

const level: LevelDefinition = {
  id: 'l2-fake-site',
  order: 2,
  stage: 1,
  title: '第一条搜索结果',
  intro: '下载一个 AI 学习工具——找到真正的官网，安全装上它。',
  transition: '工具搞定。刷手机的间隙，一条兼职广告跳了出来。',
  clues: L2_CLUES,
  outcomes: {
    official: {
      kind: 'safe',
      title: '装上了正版',
      detail: '你避开了前排广告和仿冒站，从 lingxi.ai 下到 126 MB 正版安装包，核对数字签名后装好。',
    },
    stopped: {
      kind: 'partial',
      title: '临门刹住，但正版还没装',
      detail: '你在系统弹出“未知发布者”时点了否并删掉假包，躲过了木马，只是还没去真官网下载。',
    },
    infected: {
      kind: 'scammed',
      title: '中了“银狐”远控木马',
      detail: '忽略“未知发布者”点下“是”之后，木马接管了电脑，还用你的账号往班级群发了带毒压缩包。',
      loss: '电脑遭远控',
    },
  },
  realCase: {
    text: '2025至2026年公安部“净网”行动重点打击仿冒 DeepSeek 等热门 AI 官网传播“银狐”木马的团伙，不少电脑中招后聊天软件被劫持、向群聊二次投毒。',
    source: '公安部网安局“净网”专项行动通报',
  },
  takeaway: '搜出来的第一条未必是官网。避开灰色“广告”标，认清主域名，见到“未知发布者”直接点否删文件。',
  advice: '下软件看清官方主域名和 HTTPS，别碰“破解版/永久免费会员”，安装包异常小或未知发布者立刻删掉。',
  caseIds: ['case-fake-site'],
  backdrop: 'media/l2-fake-site/wallpaper.webp',
  preload: [
    'media/l2-fake-site/wallpaper.webp',
    'media/l2-fake-site/fake-hero.webp',
  ],
  load: () => import('./Level'),
};

export default level;
