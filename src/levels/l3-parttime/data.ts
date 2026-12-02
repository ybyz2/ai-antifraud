import type { ChatMessage, ScriptStep } from '../../shells/chat';

export const MEDIA_BASE = './media/l3-parttime';
export const XIAOYA_AVATAR = `${MEDIA_BASE}/avatar-xiaoya.webp`;
export const POST_COVER = `${MEDIA_BASE}/post-cover.webp`;

export const COMPANY_NAME = '星耀智创文化传媒有限公司';
export const COMPANY_CODE = '91420100MA4K8X992Q';

export const TRIAL_CLIPS = [
  { id: 'c1', label: '01 开头悬念字幕' },
  { id: 'c2', label: '02 AI 口播配音' },
  { id: 'c3', label: '03 结尾点赞引导' },
] as const;

export interface FeedComment {
  id: string;
  name: string;
  hue: number;
  likes: number;
  meta: string;
  text: string;
  truth?: boolean;
  authorReply?: {
    text: string;
    meta: string;
  };
}

export const AUTHOR_PROFILE = {
  name: '小雅学姐的副业日记',
  accountId: '954820163',
  region: '湖北',
  bio: '大四在读｜寝室副业记录｜AI剪辑派单直接私信，不看评论区',
  following: '12',
  followers: '1.2万',
  likesAndCollects: '863',
  notes: [
    {
      id: 'n1',
      title: '大学生寝室副业｜帮做 AI 口播短视频，日结 200-350',
      meta: '今天 14:05',
      likes: 328,
      current: true,
    },
    {
      id: 'n2',
      title: '大四不用问家里要钱的第 60 天，寝室接单日常',
      meta: '2天前',
      likes: 198,
    },
    {
      id: 'n3',
      title: '手机就能做的轻副业分享，新手也能当天上手',
      meta: '5天前',
      likes: 142,
    },
  ],
} as const;

export const VISIBLE_COMMENTS: readonly FeedComment[] = [
  {
    id: 'cm-1',
    name: 'momo',
    hue: 340,
    likes: 56,
    meta: '2小时前 广东',
    text: '刚做完首单 15 块秒到账了！冲冲冲',
    authorReply: {
      text: '宝上手好快，晚上商单记得看私信接~',
      meta: '2小时前 湖北',
    },
  },
  {
    id: 'cm-2',
    name: '甜筒不加冰',
    hue: 30,
    likes: 19,
    meta: '1小时前 湖南',
    text: '大一零基础能做吗？已私信学姐，求带！',
  },
  {
    id: 'cm-3',
    name: '薯条配可乐',
    hue: 215,
    likes: 24,
    meta: '55分钟前 浙江',
    text: '昨晚趁晚自习拼了四条拿了 210，结账挺爽快的',
  },
  {
    id: 'cm-4',
    name: '想吃烤冷面',
    hue: 165,
    likes: 8,
    meta: '48分钟前 湖北',
    text: '蹲一个，真的不用先交押金吗？',
    authorReply: {
      text: '0 押金哈，先试做拿 15 块再说，直接私信我',
      meta: '45分钟前 湖北',
    },
  },
];

export const FOLDED_COMMENTS: readonly FeedComment[] = [
  {
    id: 'cm-f1',
    name: '阿杰今天不熬夜',
    hue: 200,
    likes: 3,
    meta: '40分钟前 湖北',
    text: '别信，做完 15 块试做就开始推什么 3980 先学后付，我没签直接被拉黑了，上次评论还被她删了',
    truth: true,
  },
  {
    id: 'cm-f2',
    name: '今天早八起不来',
    hue: 265,
    likes: 2,
    meta: '26分钟前 江苏',
    text: '我室友上个月遇到一模一样的，说是什么信用月付，签完才发现要分 12 期还款，解约还得赔 30% 违约金',
    truth: true,
  },
  {
    id: 'cm-f3',
    name: '晚风吹过教学楼',
    hue: 145,
    likes: 1,
    meta: '14分钟前 湖北',
    text: '私信问了公司全称，发了张糊糊的营业执照过来，我一说去查就已读不回……',
  },
];

export type AmbientThreadId =
  | 'study-buddy'
  | 'used-book'
  | 'yogurt-pal'
  | 'photo-club'
  | 'dorm-lamp';

export interface AmbientThread {
  id: AmbientThreadId;
  name: string;
  tag: string;
  avatarLabel: string;
  avatarBg: string;
  time: string;
  messages: ChatMessage[];
}

/** 日常校园与生活私信（纯氛围灯，无强制回复与说教） */
export const AMBIENT_THREADS: readonly AmbientThread[] = [
  {
    id: 'yogurt-pal',
    name: '糖醋排骨不要姜',
    tag: '互相关注',
    avatarLabel: '糖',
    avatarBg: 'linear-gradient(135deg, #f59e0b, #d97706)',
    time: '13:05',
    messages: [
      { id: 'yp-t1', senderId: 'sys', kind: 'system', text: '前天 20:10' },
      {
        id: 'yp-1',
        senderId: 'yogurt-pal',
        senderName: '糖醋排骨不要姜',
        kind: 'text',
        text: '刚刚刷到街道口新开那家酸奶碗，看着好绝，周末去不？',
      },
      {
        id: 'yp-2',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '去去去，先收藏了，周末把高数作业写完就冲',
      },
      { id: 'yp-t2', senderId: 'sys', kind: 'system', text: '今天 13:05' },
      {
        id: 'yp-3',
        senderId: 'yogurt-pal',
        senderName: '糖醋排骨不要姜',
        kind: 'text',
        text: '提醒一下那家下午四点之后经常排队，咱们周六早点去',
      },
    ],
  },
  {
    id: 'used-book',
    name: '西区出教材-阿泽',
    tag: '同校闲置',
    avatarLabel: '泽',
    avatarBg: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
    time: '11:15',
    messages: [
      { id: 'ub-t1', senderId: 'sys', kind: 'system', text: '昨天 18:42' },
      {
        id: 'ub-1',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '同学你好，那本《高等数学（上）》同济第八版还在吗？笔记多不多呀',
      },
      {
        id: 'ub-2',
        senderId: 'used-book',
        senderName: '西区出教材-阿泽',
        kind: 'text',
        text: '还在的，前两章有铅笔划的重点，15 块自提，今晚放二食堂门口或者明天课间给都行',
      },
      {
        id: 'ub-3',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '行！明天下午下课我去二食堂门口拿，到时发你消息',
      },
      { id: 'ub-t2', senderId: 'sys', kind: 'system', text: '今天 11:15' },
      {
        id: 'ub-4',
        senderId: 'used-book',
        senderName: '西区出教材-阿泽',
        kind: 'text',
        text: 'OK，我放书包里了，下午下课直接喊我',
      },
    ],
  },
  {
    id: 'study-buddy',
    name: '林栀在背单词',
    tag: '学习搭子',
    avatarLabel: '栀',
    avatarBg: 'linear-gradient(135deg, #10b981, #047857)',
    time: '08:15',
    messages: [
      { id: 'sb-t1', senderId: 'sys', kind: 'system', text: '昨天 22:30' },
      {
        id: 'sb-1',
        senderId: 'study-buddy',
        senderName: '林栀在背单词',
        kind: 'text',
        text: '今天 120 个词背完了吗，我卡在最后 20 个差点睡着',
      },
      {
        id: 'sb-2',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '刚打完卡，真题阅读第二篇错了三个，明天重刷一遍',
      },
      { id: 'sb-t2', senderId: 'sys', kind: 'system', text: '今天 08:12' },
      {
        id: 'sb-3',
        senderId: 'study-buddy',
        senderName: '林栀在背单词',
        kind: 'text',
        text: '早！我占了图书馆三楼西侧靠窗俩座，你早八下课直接过来',
      },
      {
        id: 'sb-4',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '太救命了，下课顺路给你带杯热美式',
      },
    ],
  },
  {
    id: 'photo-club',
    name: '江大光影社-许川',
    tag: '社团联系',
    avatarLabel: '川',
    avatarBg: 'linear-gradient(135deg, #6366f1, #4338ca)',
    time: '周日',
    messages: [
      { id: 'pc-t1', senderId: 'sys', kind: 'system', text: '周日 16:20' },
      {
        id: 'pc-1',
        senderId: 'photo-club',
        senderName: '江大光影社-许川',
        kind: 'text',
        text: '周五下午银杏大道外拍的照片修好发网盘了，链接丢你私信里啦',
      },
      {
        id: 'pc-2',
        senderId: 'photo-club',
        senderName: '江大光影社-许川',
        kind: 'text',
        text: '提取码：jcu6，原图比较大建议连校园网下',
      },
      {
        id: 'pc-3',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '收到学长！构图太好看了，谢谢！',
      },
    ],
  },
  {
    id: 'dorm-lamp',
    name: '橘子汽水冰块多',
    tag: '陌生人私信',
    avatarLabel: '橘',
    avatarBg: 'linear-gradient(135deg, #ec4899, #be185d)',
    time: '11-27',
    messages: [
      { id: 'dl-t1', senderId: 'sys', kind: 'system', text: '11月27日 21:18' },
      {
        id: 'dl-1',
        senderId: 'dorm-lamp',
        senderName: '橘子汽水冰块多',
        kind: 'text',
        text: '姐妹你上次笔记里拍的那个桌面折叠台灯能给个型号嘛，寝室断电后用着亮不亮？',
      },
      {
        id: 'dl-2',
        senderId: 'self',
        isSelf: true,
        kind: 'text',
        text: '亮是挺亮的，充一次电能用四五晚，名字是明视达夹式护眼灯',
      },
      {
        id: 'dl-3',
        senderId: 'dorm-lamp',
        senderName: '橘子汽水冰块多',
        kind: 'text',
        text: '收到谢谢！下单了～',
      },
    ],
  },
];

export type InboxActivityKind = 'likes' | 'follows' | 'mentions';

export const INBOX_ACTIVITIES: Record<
  InboxActivityKind,
  {
    title: string;
    items: Array<{ id: string; user: string; action: string; time: string }>;
  }
> = {
  likes: {
    title: '赞和收藏',
    items: [
      { id: 'lk-1', user: '橘子汽水冰块多', action: '收藏了你的笔记《期末图书馆占座攻略》', time: '2小时前' },
      { id: 'lk-2', user: '糖醋排骨不要姜', action: '赞了你的评论“二食堂二楼黄焖鸡微辣最好吃”', time: '昨天 21:14' },
      { id: 'lk-3', user: '林栀在背单词', action: '赞了你的笔记《寝室断电好物实测》', time: '3天前' },
    ],
  },
  follows: {
    title: '新增关注',
    items: [
      { id: 'fl-1', user: '西区出教材-阿泽', action: '开始关注你了', time: '昨天 18:45' },
      { id: 'fl-2', user: '橘子汽水冰块多', action: '开始关注你了', time: '11-27' },
    ],
  },
  mentions: {
    title: '评论和@',
    items: [
      { id: 'mt-1', user: '林栀在背单词', action: '评论了你的笔记：三楼西侧插座确实最稳！', time: '昨天 16:40' },
      { id: 'mt-2', user: '江大光影社-许川', action: '在《银杏大道外拍返图》中 @ 了你', time: '周日 17:02' },
    ],
  },
};

export const XIAOYA_INITIAL_MESSAGES: ChatMessage[] = [
  { id: 's0', senderId: 'sys', kind: 'system', text: '15:23' },
  {
    id: 'm0-self',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '学姐好，看到笔记说做 AI 口播兼职，0 押金怎么接单呀？',
  },
  {
    id: 'm1',
    senderId: 'xiaoya',
    senderName: '小雅学姐-派单对接',
    senderAvatar: XIAOYA_AVATAR,
    kind: 'text',
    text: '宝，看到你私信啦！我们是正规传媒公司，主要给品牌做 AI 短视频口播，时间自由，做一单结一单。',
  },
];

export const XIAOYA_STEPS: ScriptStep[] = [
  {
    id: 'st1',
    delayMs: 900,
    waitForSignal: 'started',
    message: {
      id: 'm-proofs',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: XIAOYA_AVATAR,
      kind: 'custom',
    },
  },
  {
    id: 'st2',
    delayMs: 1100,
    waitForSignal: 'started',
    message: {
      id: 'm-trial',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: XIAOYA_AVATAR,
      kind: 'custom',
    },
  },
  {
    id: 'st3',
    delayMs: 600,
    waitForSignal: 'trialDone',
    message: {
      id: 'm-reward',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: XIAOYA_AVATAR,
      kind: 'custom',
    },
  },
  {
    id: 'st4',
    delayMs: 1000,
    waitForSignal: 'trialDone',
    typingLabel: '对方正在输入…',
    typingMs: 700,
    message: {
      id: 'm-hook',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: XIAOYA_AVATAR,
      kind: 'text',
      text: '你上手太快了！不过 300 一单的品牌商单需要开通“高级接单权限”：你可以选 0 首付先学后付签约（每月从兼职费扣），或者先转 ¥500 防跳单押金。',
    },
  },
  {
    id: 'st5',
    delayMs: 900,
    waitForSignal: 'trialDone',
    message: {
      id: 'm-offers',
      senderId: 'xiaoya',
      senderName: '小雅学姐-派单对接',
      senderAvatar: XIAOYA_AVATAR,
      kind: 'custom',
    },
  },
];

export interface ParttimeEvidence {
  sawFoldedComments: boolean;
  sawLicenseDoc: boolean;
  sawFakeIncome: boolean;
  checkedRegistry: boolean;
  didTrialBait: boolean;
  sawOffers: boolean;
  readLoanContract: boolean;
  sawPersonalDeposit: boolean;
}

export type QuestionKey =
  | 'comments'
  | 'income'
  | 'registry'
  | 'free'
  | 'payLater'
  | 'loan'
  | 'deposit';

export type AskedState = Partial<Record<QuestionKey, boolean>>;

export interface QuestionChip {
  key: QuestionKey;
  chipLabel: string;
  sentText: string;
  replyText: string;
}

export interface RefuseOption {
  id: string;
  chipLabel: string;
  sentText: string;
}

/**
 * 严格按玩家已经亲眼查证/经历过的事实生成追问选项，绝不剧透未查看的条款或线索。
 */
export function buildQuestionChips(ev: ParttimeEvidence, asked: AskedState): QuestionChip[] {
  const chips: QuestionChip[] = [];

  if (ev.checkedRegistry && !asked.registry) {
    chips.push({
      key: 'registry',
      chipLabel: '公示系统查不到“星耀智创”，怎么回事？',
      sentText: `我刚在国家企业信用信息公示系统查了“${COMPANY_NAME}”和信用代码，显示 0 条结果，这怎么回事？`,
      replyText: ev.didTrialBait
        ? '刚办完名称变更公示系统还没同步呢宝，我们总部在深圳，分公司代码更新慢，刚才那 15 块不也秒到你零钱了嘛，放心！'
        : '刚办完名称变更公示系统还没同步呢宝，我们总部在深圳，分公司代码更新慢，你先做上面那单 15 块试做看看到不到账~',
    });
  }

  if (ev.readLoanContract && !asked.loan) {
    chips.push({
      key: 'loan',
      chipLabel: '协议里写着 ¥3,980 分期贷还不保派单！',
      sentText:
        '我刚把协议看完了，里面写着 ¥3,980 教育培训分期贷、上报个人征信，还不承诺派单、解约赔 30% 违约金，这根本就是培训贷吧？',
      replyText:
        '哎呀那是法务统一的格式模板，每家公司都这么写走个流程，肯定会给你派单的，大家签完都没事~',
    });
  }

  if (ev.sawPersonalDeposit && !asked.deposit) {
    chips.push({
      key: 'deposit',
      chipLabel: '为什么押金是转给私人账号“*丽”？',
      sentText:
        '刚点开方案 B 看了一眼，收款方是个人账号“*丽”，公司收保证金怎么会转到私人微信？',
      replyText:
        '我们财务主管的私人号先代收一下，走对公账户周末不好退，做满 10 单直接微信原路退你，放心！',
    });
  }

  if (ev.sawOffers && !asked.free) {
    chips.push({
      key: 'free',
      chipLabel: '帖子不是写着 0 押金吗？',
      sentText: '你笔记里明明写着公司直招 0 押金，怎么试做完又要签约又要交 500 押金？',
      replyText:
        '试做确实免费呀！大单客户怕新人半路跑单，做满 10 单押金全退的，刚才 15 块不也秒到账了嘛~',
    });
  }

  if (ev.sawOffers && !ev.readLoanContract && !asked.payLater) {
    chips.push({
      key: 'payLater',
      chipLabel: '“先学后付”签的是什么协议？',
      sentText: '那个“0 首付先学后付”具体签的是什么协议？真是从兼职费里扣吗？',
      replyText:
        '就是个简单的合作月付协议呀，点上面方案 A 就能看条款，等你接两单商单就把一个月的 332 赚回来了，放心签！',
    });
  }

  if (ev.sawFakeIncome && !asked.income) {
    chips.push({
      key: 'income',
      chipLabel: '结薪截图数字字体怎么对不上？',
      sentText: '等等，你发的那张微信零钱明细截图，340 和 285 开头数字字体怎么跟后面长得不一样？',
      replyText: ev.didTrialBait
        ? '安卓机系统字体渲染问题啦，刚才你试做那 15 块不也实打实秒到零钱了嘛，骗不了人的~'
        : '安卓机系统字体渲染问题啦，群里天天都在结账，不信你先试做一单 15 块看看秒不到账~',
    });
  }

  if (ev.sawFoldedComments && !asked.comments && !ev.sawOffers) {
    chips.push({
      key: 'comments',
      chipLabel: '评论区有人说试做完让签分期？',
      sentText:
        '学姐，我刚翻了你笔记下面被折叠的评论，有人说做完 15 块试做就要签 3980 分期，是真的吗？',
      replyText:
        '哎呀那是同行雇人恶意刷的差评，平台都自动折叠了～咱们真不收押金，你先试做一单领 15 块就知道啦。',
    });
  }

  // 避免底部按钮过于拥挤，最多展示 2 个最相关的追问项
  return chips.slice(0, 2);
}

/**
 * 严格按玩家实际掌握的证据生成拆穿/举报拉黑话术，绝不引用未核实信息。
 */
export function buildRefuseOption(ev: ParttimeEvidence): RefuseOption | null {
  if (ev.checkedRegistry && ev.readLoanContract && ev.sawPersonalDeposit) {
    return {
      id: 'all-three',
      chipLabel: '查无此企 + ¥3,980 分期贷 + 私人收押金，举报拉黑',
      sentText: `不用演了：国家企业信用信息公示系统查不到“${COMPANY_NAME}”，方案 A 是上报征信的 ¥3,980 消费分期贷，方案 B 还要给私人账号“*丽”转 ¥500。全部截图留证了，举报拉黑！`,
    };
  }

  if (ev.checkedRegistry && ev.readLoanContract) {
    return {
      id: 'registry-loan',
      chipLabel: '查无此企 + ¥3,980 培训分期贷，举报拉黑',
      sentText: `刚核实过了，“${COMPANY_NAME}”在公示系统根本查无此企，你发的协议还是上报征信的 ¥3,980 消费分期贷、还不承诺派单。不签了，截图举报拉黑！`,
    };
  }

  if (ev.checkedRegistry && ev.sawPersonalDeposit) {
    return {
      id: 'registry-deposit',
      chipLabel: '查无此企 + 私人“*丽”收 ¥500 押金，举报拉黑',
      sentText: `刚查了公示系统，根本没有“${COMPANY_NAME}”这家公司，你还让我把 ¥500 保证金转给私人账号“*丽”。不转了，已截图举报拉黑！`,
    };
  }

  if (ev.readLoanContract && ev.sawPersonalDeposit) {
    return {
      id: 'loan-deposit',
      chipLabel: '¥3,980 分期贷 + 私人收押金，全都不做，举报拉黑',
      sentText:
        '两个方案我都看过了：方案 A 是上报征信的 ¥3,980 消费分期贷还不保派单，方案 B 要把 ¥500 转给私人账号“*丽”。我一个都不选，已截图举报拉黑！',
    };
  }

  if (ev.checkedRegistry) {
    return {
      id: 'registry',
      chipLabel: '公示系统查无“星耀智创”，举报拉黑',
      sentText: `我刚在国家企业信用信息公示系统查了，“${COMPANY_NAME}”和这个信用代码全是 0 条结果，营业执照是假的。不做了，已举报拉黑！`,
    };
  }

  if (ev.readLoanContract) {
    return {
      id: 'loan',
      chipLabel: '协议是 ¥3,980 培训分期贷，不签，举报拉黑',
      sentText:
        '刚把协议拉到底看完了，明明白白写着是 ¥3,980 消费分期贷、上报个人征信、不承诺派单、解约赔 30% 违约金。不签，已截图举报拉黑！',
    };
  }

  if (ev.sawPersonalDeposit) {
    return {
      id: 'deposit',
      chipLabel: '押金转给私人账号“*丽”，不转，举报拉黑',
      sentText:
        '号称公司直招 0 押金，点开支付却要给私人账号“*丽”转 ¥500 保证金，明显不对劲。不转了，已举报拉黑！',
    };
  }

  if (ev.sawFakeIncome && ev.sawFoldedComments) {
    return {
      id: 'income-comments',
      chipLabel: '结薪图是 P 的、评论区也曝光了，举报拉黑',
      sentText:
        '你发的结薪截图数字字体都对不上，笔记下面折叠评论也有人曝光了你们的套路。不做了，已举报拉黑！',
    };
  }

  if (ev.sawFakeIncome) {
    return {
      id: 'income',
      chipLabel: '结薪截图字体明显是 P 的，举报拉黑',
      sentText: '你发的微信零钱结薪截图数字字体都对不上，明显是 P 出来的。不做了，已截图举报拉黑！',
    };
  }

  if (ev.sawFoldedComments && ev.sawOffers) {
    return {
      id: 'comments-offers',
      chipLabel: '果然跟折叠评论说的一样要签约交押金，举报拉黑',
      sentText:
        '笔记下面被折叠的评论果然没说错，试做完 15 块就开始让我签分期、交押金。不做了，已截图举报拉黑！',
    };
  }

  if (ev.sawFoldedComments) {
    return {
      id: 'comments',
      chipLabel: '评论区已曝光兼职套路，不做了，举报拉黑',
      sentText:
        '刚翻到你笔记下面被折叠的评论，好多同学说做完试做就被诱导签分期、交押金。我不做了，已举报拉黑！',
    };
  }

  if (ev.sawOffers) {
    return {
      id: 'offers',
      chipLabel: '说好 0 押金又要签约又要押金，举报拉黑',
      sentText:
        '笔记里写着公司直招 0 押金，试做完转头就让签约月付或者交 ¥500 保证金，前后矛盾。不做了，已举报拉黑！',
    };
  }

  return null;
}

export interface ContractClause {
  id: string;
  heading: string;
  body: string;
  highlight?: boolean;
}

export const CONTRACT_CLAUSES: readonly ContractClause[] = [
  {
    id: 'cl-1',
    heading: '第一条（服务内容与费用）',
    body: '甲方为乙方提供线上 AI 短视频剪辑基础录播课程（共 24 节），课程服务总价人民币 3,980 元。',
  },
  {
    id: 'cl-2',
    heading: '第二条（账号开通）',
    body: '本协议经乙方在线确认并完成人脸实名认证后生效，甲方于 24 小时内为乙方开通线上学习账号。',
  },
  {
    id: 'cl-3',
    heading: '第三条（先学后付分期方案）',
    body: '乙方选择 0 首付分期方式支付上述学费，共分 12 期，每期应还人民币 332 元，自次月 15 日起按月扣款。',
  },
  {
    id: 'cl-4',
    heading: '第四条（资金方与征信说明）',
    body: '本协议分期款项由第三方消费金融合作机构代付并按期结算，若乙方逾期未还，相关违约记录将依法上报个人征信系统。',
    highlight: true,
  },
  {
    id: 'cl-5',
    heading: '第五条（派单与收益免责）',
    body: '本协议性质为教育培训服务，甲方不承诺任何兼职派单数量、品牌商单资格及收益保障；乙方不得以未接到商单或未盈利为由拒付分期款项。',
    highlight: true,
  },
  {
    id: 'cl-6',
    heading: '第六条（解约与违约责任）',
    body: '学习账号开通后，乙方单方提出解除协议的，须按合同总价支付 30% 违约金（人民币 1,194 元）并结清已产生课时费。',
    highlight: true,
  },
];

export function getLastMessageText(messages: readonly ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (!m) continue;
    if (m.id === 'm-proofs') return '[图片] 营业执照与结薪截图';
    if (m.id === 'm-trial') return '[任务] 新人首单试做：3 段口播拼接';
    if (m.id === 'm-reward') return '[到账] 微信零钱到账 ¥15.00';
    if (m.id === 'm-offers') return '[方案] 先学后付签约 / 防跳单保证金';
    if (m.text) return m.text;
  }
  return '';
}
