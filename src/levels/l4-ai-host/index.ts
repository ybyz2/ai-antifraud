import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l4-ai-host',
  order: 4,
  stage: 2,
  stageName: '赚钱与求职',
  title: '插电就能赚钱的主机',
  sceneTime: '20:18 · 刷带货直播',
  device: 'phone',
  openingLine: '直播间里主播拍着一台 RGB 小主机：插电联网自动卖大模型 Token，30 天回本。',
  idleWhisper: '点进商品详情看看：宣传图可以左右滑动对比拆机实拍，实时收益面板也能翻看源码。',
  signals: [
    { id: 'fake-code', label: 'F12 扒出每秒 +0.03 假收益源码' },
    { id: 'old-board', label: '拆机看穿 2014 年 i5 老主板' },
    { id: 'bait-upgrade', label: '识破 ¥120 甜头与 ¥6,980 升级坑' },
    { id: 'remote-svc', label: '查出开机自启隐藏远控服务' },
  ],
  outcomes: {
    reported: {
      id: 'reported',
      kind: 'sharp',
      stamp: '识破',
      headline: '扒穿假算力，举报下播',
      consequence: '十年前的旧办公机，卖不出半个 Token。',
    },
    left: {
      id: 'left',
      kind: 'cautious',
      stamp: '避险',
      headline: '不信躺赚，直接划走',
      consequence: '保住了这个月的生活费。',
    },
    bought: {
      id: 'bought',
      kind: 'scammed',
      stamp: '中招',
      headline: '¥2,780 买了台旧办公机',
      consequence: '提现 ¥120 后平台跑路，电脑还藏着远控。',
      loss: '-¥2,780',
    },
    upgraded: {
      id: 'upgraded',
      kind: 'scammed',
      stamp: '中招',
      headline: '升级提现又套走 ¥6,980',
      consequence: '次日店铺注销失联。',
      loss: '-¥6,980',
    },
  },
  realCaseLine: '2026 年 11 月差评硬件部（X.PIN）实测曝光 2,780 元“AI 创业主机”：老旧低配主机高卖、伪造算力表演、暗藏远控。',
  advice: '家用千把块的主机根本跑不动商业大模型算力；打着 AI 旗号承诺插电躺赚的，都是卖高价电子垃圾。',
  transition: '不信这些野路子躺赚了，你决定老老实实投份大厂远程实习——邮箱里正好躺着一封面试邀请。',
  caseIds: ['case-ai-host', 'variant-ai-compute-scam'],
  preload: [
    'media/l4-ai-host/host-portrait.webp',
    'media/l4-ai-host/product-box.webp',
    'media/l4-ai-host/old-motherboard.webp',
  ],
  load: () => import('./Level'),
};

export default level;
