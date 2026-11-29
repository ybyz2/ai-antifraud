import type { LevelDefinition } from '../../core/levels/types';
import { L4_CLUES } from './clues';

const level: LevelDefinition = {
  id: 'l4-ai-host',
  order: 4,
  stage: 2,
  title: '插电就能赚钱的主机',
  intro: '朋友推荐了一台“AI 创业主机”——买之前，验一验它。',
  transition: '躺赚是假的。你决定找一份正经的远程实习。',
  clues: L4_CLUES,
  outcomes: {
    reported: {
      kind: 'safe',
      title: '举报了虚假直播间',
      detail: '你拆穿了老旧硬件、本地假算力和远控后门，并提交了虚假宣传举报。',
    },
    left: {
      kind: 'partial',
      title: '没买，直接划走了',
      detail: '你守住了钱包，但直播间还在用假弹幕和老电脑收割下一批人。',
    },
    bought: {
      kind: 'scammed',
      title: '花 2780 元买了台二手老电脑',
      detail: '收到的主机硬件残值不到 450 元，挂机收益全靠本地脚本跳数，还带着卸不掉的远控。',
      loss: '-¥2,780',
    },
    upgraded: {
      kind: 'scammed',
      title: '被“大额提现”套走 6980 元',
      detail: '为了解锁提现门槛又补了尊享版费用，对方收款后彻底失联。',
      loss: '-¥6,980',
    },
  },
  realCase: {
    text: '2026年11月差评硬件部（X.PIN）实测曝光一款售价2780元的“宝妈创业 AI 主机”：十年前老旧电脑高价兜售，假算力界面靠脚本演戏，前期放小额返利诱导加码，且存在远控风险。',
    source: '差评硬件部（X.PIN）2026年11月实测报道',
  },
  takeaway: '大模型推理靠的是机房专业算力卡，不存在两千多块家用旧电脑“插电卖 Token 躺赚”的好事。',
  advice: '买所谓“AI 算力主机/挂机盒子”前先查具体芯片型号和二手行情，别信本地跳动的假收益面板。',
  caseIds: ['case-ai-host', 'variant-ai-compute-scam'],
  backdrop: 'media/l4-ai-host/backdrop.webp',
  preload: [
    'media/l4-ai-host/host-portrait.webp',
    'media/l4-ai-host/product-box.webp',
    'media/l4-ai-host/old-motherboard.webp',
  ],
  load: () => import('./Level'),
};

export default level;
