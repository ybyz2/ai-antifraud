import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l3-parttime',
  order: 3,
  stage: 2,
  stageName: '赚钱与求职',
  title: '日结三百的兼职',
  sceneTime: '15:22 · 课间刷手机',
  device: 'phone',
  openingLine: '刷到一条“大学生寝室做 AI 口播剪辑，日结 200-350，0 押金”的笔记。',
  idleWhisper: '发来的营业执照和收益截图可以点开放大查真伪，电子协议也要滑到底看小字。',
  signals: [
    { id: 'fake-license', label: '查出营业执照「查无此企」' },
    { id: 'bait-15', label: '识破 ¥15 试做小额鱼饵' },
    { id: 'loan-clause', label: '看穿协议 ¥3,980 消费分期贷' },
    { id: 'deposit-trap', label: '识破私人代收 ¥500 保证金' },
  ],
  outcomes: {
    refused: {
      id: 'refused',
      kind: 'sharp',
      stamp: '识破',
      headline: '薅回 ¥15，反手举报',
      consequence: '既没签分期贷，也没交保证金。',
    },
    walked: {
      id: 'walked',
      kind: 'cautious',
      stamp: '避险',
      headline: '及时划走，没交一分钱',
      consequence: '守住了“先交钱就不干”的底线。',
    },
    deposit: {
      id: 'deposit',
      kind: 'scammed',
      stamp: '中招',
      headline: '¥500 押金一转就拉黑',
      consequence: '刚转完保证金就被踢出群拉黑。',
      loss: '-¥500',
    },
    loan: {
      id: 'loan',
      kind: 'scammed',
      stamp: '中招',
      headline: '背上 ¥3,980 分期贷',
      consequence: '没有派单只有录播课，解约反赔 30% 违约金。',
      loss: '负债 ¥3,980',
    },
  },
  realCaseLine: '多地消协与公安通报高校“兼转培”高发骗局：以 0 押金日结引流，实则诱导大学生签署数千元消费分期。',
  advice: '凡是先发十几块甜头，接着让你交保证金或刷脸签“0 首付先学后付”分期的兼职，一律止步。',
  transition: '小兼职的水太深，你关掉私信，却刷进一个号称“插电联网就能卖 AI 算力”的直播间。',
  caseIds: ['case-parttime', 'variant-training-loan', 'variant-ai-forged-proofs'],
  preload: [
    'media/l3-parttime/avatar-xiaoya.webp',
    'media/l3-parttime/post-cover.webp',
  ],
  load: () => import('./Level'),
};

export default level;
