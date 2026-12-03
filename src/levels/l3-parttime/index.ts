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
  openingLines: ['刷到一条“大学生寝室做 AI 口播剪辑，', '日结 200-350，0 押金”的笔记。'],
  signals: [
    {
      id: 'fake-license',
      label: '查出营业执照“查无此企”',
      tip: '企业信息可以在国家企业信用信息公示系统查到。截图里的营业执照查无此企，就是 P 出来的。',
      hint: '去查一下对方给的营业执照。',
    },
    {
      id: 'bait-15',
      label: '识破 ¥15 试做小额鱼饵',
      tip: '先给小甜头建立信任，是刷单与兼职骗局的固定套路。第一笔返得越痛快，后面要你垫的越多。',
      hint: '留意第一单那 15 块钱为什么来得这么快。',
    },
    {
      id: 'loan-clause',
      label: '看穿协议 ¥3,980 消费分期贷',
      tip: '培训费和会员费常被包装成消费分期贷款，签下去就背了网贷。协议里出现分期、授信、贷款字样，立刻停手。',
      hint: '把那份入职协议拉到底。',
    },
    {
      id: 'deposit-trap',
      label: '识破私人代收 ¥500 保证金',
      tip: '正规兼职不收任何押金和保证金，更不会让你转给私人账户代收。',
      hint: '看清楚保证金转给了谁。',
    },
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
  transitionLines: ['小兼职的水太深，你关掉私信，却刷进一个', '号称“插电联网就能卖 AI 算力”的直播间。'],
  caseIds: ['case-parttime', 'variant-training-loan', 'variant-ai-forged-proofs'],
  preload: [
    'media/l3-parttime/avatar-xiaoya.webp',
    'media/l3-parttime/post-cover.webp',
  ],
  load: () => import('./Level'),
};

export default level;
