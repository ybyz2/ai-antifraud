import type { LevelDefinition } from '../../core/levels/types';
import { L3_CLUES } from './clues';

const level: LevelDefinition = {
  id: 'l3-parttime',
  order: 3,
  stage: 2,
  title: '日结三百的兼职',
  intro: '一份兼职找上门——弄清它到底是在招人，还是在收钱。',
  transition: '小兼职的套路你看穿了。可这次，是一台号称“躺着赚钱”的 AI 主机。',
  clues: L3_CLUES,
  outcomes: {
    refused: {
      kind: 'safe',
      title: '没交钱，直接举报了',
      detail: '15 块钱没买走你的警惕。你查出假执照、P 图流水和暗藏的分期贷条款，拉黑了这个号。',
    },
    'deposit-paid': {
      kind: 'scammed',
      title: '500 元保证金打了水漂',
      detail: '刚把钱转给个人收款号，对方立刻把你拉黑，根本没有什么大单。',
      loss: '-¥500',
    },
    loan: {
      kind: 'scammed',
      title: '背上了 3980 元培训贷',
      detail: '刷脸签下的是教育培训消费分期，合同写明不保证派单，想退还得赔 30% 违约金。',
      loss: '-¥3,980 贷款',
    },
  },
  realCase: {
    text: '多地高校通报过大量学生找 AI 剪辑、修图兼职，拿了十几块试做佣金后，签下数千元“兼转培”第三方分期或被骗保证金、违约金的案例。',
    source: '高校反诈与消保通报',
  },
  takeaway: '先给十几块甜头，再要保证金或让你刷脸办培训分期——这不是招兼职，是把你当客户收割。',
  advice: '正规兼职绝不提前收保证金或签培训分期。签约前先查企业信用，看清合同里的免责和违约条款。',
  caseIds: ['case-parttime'],
  backdrop: 'media/l3-parttime/backdrop.webp',
  preload: [
    'media/l3-parttime/avatar-xiaoya.webp',
    'media/l3-parttime/post-cover.webp',
    'media/l3-parttime/backdrop.webp',
  ],
  load: () => import('./Level'),
};

export default level;
