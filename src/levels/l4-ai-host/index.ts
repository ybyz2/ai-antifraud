import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l4-ai-host',
  order: 4,
  stage: 2,
  title: '插电就能赚钱的主机',
  sceneTime: '20:18',
  device: 'phone',
  backdrop: 'media/l4-ai-host/backdrop.webp',
  openingLine: '直播间里主播拍着一台 RGB 小主机：插电联网自动卖大模型 Token，30 天回本。',
  openingLines: ['直播间里主播拍着一台 RGB 小主机：', '插电联网自动卖大模型 Token，30 天回本。'],
  signals: [
    {
      id: 'specs-vague',
      label: '核查商品参数：CPU 与显卡均未标明型号',
      tip: '真正的算力设备会写清 CPU、显卡型号和算力指标。只说能赚钱、不说配置，就是在掩饰硬件不值钱。',
      hint: '查看商品参数，或者问问主播型号。',
    },
    {
      id: 'no-return',
      label: '留意保障条款：不支持 7 天无理由退货',
      tip: '号称稳赚的设备却不支持七天无理由退货，说明商家自己都知道你会想退。',
      hint: '看看商品页的服务保障。',
    },
    {
      id: 'low-shop',
      label: '查验店铺资质：新开 12 天且体验分偏低',
      tip: '新开没几天、体验分低、没交保证金的店，出事后很难追责。',
      hint: '点开店铺资质。',
    },
    {
      id: 'bait-terms',
      label: '细读购买须知：首月限提 ¥120，续提须升 ¥6,980',
      tip: '先给小额提现尝甜头，再用升级套餐锁住你，是投资返利骗局的经典结构。细则往往藏在详情页最底部。',
      hint: '把商品详情翻到最底下。',
    },
  ],
  outcomes: {
    reported: {
      id: 'reported',
      kind: 'sharp',
      stamp: '识破',
      headline: '看穿白牌旧机，举报下播',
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
      consequence: '提现 ¥120 后平台失联，机器不退不换。',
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
  getArtifact: (outcome) => ({
    type: 'scan',
    thumb: 'media/l4-ai-host/product-box.webp',
    title: 'AI 算力托管主机',
    value:
      outcome.kind !== 'scammed'
        ? '未下单，守住 ¥2,780'
        : `${outcome.loss ?? '-¥2,780'} 买回白牌旧机`,
  }),
  transition: '不信这些野路子躺赚了，你决定老老实实投份大厂远程实习，邮箱里正好躺着一封面试邀请。',
  transitionLines: ['不信这些野路子躺赚了，你决定老老实实投份', '大厂远程实习，邮箱里正好躺着一封面试邀请。'],
  caseIds: ['case-ai-host', 'variant-ai-compute-scam'],
  preload: [
    'media/l4-ai-host/host-portrait.webp',
    'media/l4-ai-host/product-box.webp',
  ],
  load: () => import('./Level'),
};

export default level;
