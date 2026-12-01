import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l3-parttime',
  order: 3,
  stage: 2,
  title: '日结三百的兼职',
  sceneTime: '15:22',
  device: 'phone',
  backdrop: 'media/l3-parttime/backdrop.webp',
  openingLine: '刷到一条“大学生寝室做 AI 口播剪辑，日结 200-350，0 押金”的笔记。',
  signals: [
    { id: 'fake-license', label: '查出营业执照“查无此企”' },
    { id: 'bait-15', label: '识破 ¥15 试做小额鱼饵' },
    { id: 'loan-clause', label: '看穿协议 ¥3,980 消费分期贷' },
    { id: 'deposit-trap', label: '识破私人代收 ¥500 保证金' },
  ],
  outcomes: {
    refused: {
      id: 'refused',
      kind: 'sharp',
      stamp: '识破',
      headline: '看穿套路，反手举报',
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
  getArtifact: (outcome) => ({
    type: 'file',
    title: '培训分期协议 ¥3,980',
    value:
      outcome.kind === 'sharp'
        ? '协议未签，零损失举报'
        : outcome.kind === 'cautious'
          ? '0 损失脱身'
          : outcome.loss ?? '分期已生效',
  }),
  transition: '小兼职的水太深，你关掉私信，却刷进一个号称“插电联网就能卖 AI 算力”的直播间。',
  caseIds: ['case-parttime', 'variant-training-loan', 'variant-ai-forged-proofs'],
  preload: [
    'media/l3-parttime/avatar-xiaoya.webp',
    'media/l3-parttime/post-cover.webp',
  ],
  load: () => import('./Level'),
};

export default level;
