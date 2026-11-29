import type { ChatMessage, ScriptStep } from '../../shells/chat';

export const MEDIA_BASE = './media/l3-parttime';

export const STUDIO_NAME = '星耀智创文化传媒工作室';
export const FAKE_CREDIT_CODE = '91420100MA4K8X2Q';

export const RECRUITER = {
  id: 'xiaoya',
  name: '小雅·AI剪辑项目对接',
  shortName: '小雅',
  avatar: `${MEDIA_BASE}/avatar-xiaoya.webp`,
  badge: '优质兼职发布者',
  ipLocation: '湖北',
};

export interface FeedComment {
  id: string;
  author: string;
  initial: string;
  avatarColor: string;
  time: string;
  location: string;
  text: string;
  likes: number;
  authorReply?: string;
}

export const FEED_COMMENTS: FeedComment[] = [
  {
    id: 'c-1',
    author: '糯米团子呀',
    initial: '糯',
    avatarColor: '#f97316',
    time: '刚刚',
    location: '湖北',
    text: '真香！昨天赚了460，在宿舍拿电脑拼了三条AI口播，比周末发传单轻松多了😍',
    likes: 128,
  },
  {
    id: 'c-2',
    author: '阿泽想放假',
    initial: '泽',
    avatarColor: '#0ea5e9',
    time: '3分钟前',
    location: '江苏',
    text: '刚提现到账！首单试做几分钟就立结了15块，真实不压单，冲就完了姐妹们！',
    likes: 94,
  },
  {
    id: 'c-3',
    author: '小橘猫同学',
    initial: '橘',
    avatarColor: '#ec4899',
    time: '9分钟前',
    location: '广东',
    text: '已私信！小雅老师回消息超快，还发了营业执照和学员流水，感觉挺靠谱的👍',
    likes: 57,
  },
  {
    id: 'c-4',
    author: '考证中的琳琳',
    initial: '琳',
    avatarColor: '#8b5cf6',
    time: '16分钟前',
    location: '四川',
    text: '大一纯小白完全不会剪辑软件也能做吗？求带！',
    likes: 31,
    authorReply: '可以的宝！零基础也有现成 AI 模板，点下方私信我安排首单试做～',
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'sys-start',
    senderId: 'system',
    kind: 'system',
    text: '15:22 · 已进入与「小雅·AI剪辑项目对接」的私信会话',
  },
  {
    id: 'm-self-hi',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '你好，看到你发的 AI 剪辑日结兼职，学生零基础可以做吗？',
  },
];

export const SCRIPT_STEPS: ScriptStep[] = [
  {
    id: 'step-welcome',
    waitForSignal: 'chatStarted',
    delayMs: 650,
    typingSender: '小雅',
    playNotify: true,
    message: {
      id: 'm-welcome',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'text',
      text: '哈喽同学！当然可以呀～我们是正规注册的文化传媒工作室，长期给品牌方做 AI 口播短视频，手机电脑都能接单，日结 200~300 很轻松！',
    },
  },
  {
    id: 'step-proof-intro',
    delayMs: 1100,
    typingSender: '小雅',
    playNotify: true,
    message: {
      id: 'm-proof-intro',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'text',
      text: '怕你担心不靠谱，先发你看下工作室的营业执照，还有昨天刚入行的大二学员提现余额截图👇',
    },
  },
  {
    id: 'step-license',
    delayMs: 850,
    playNotify: true,
    message: {
      id: 'm-license-card',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'custom',
    },
  },
  {
    id: 'step-income',
    delayMs: 950,
    playNotify: true,
    message: {
      id: 'm-income-card',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'custom',
    },
  },
  {
    id: 'step-trial-intro',
    delayMs: 1100,
    typingSender: '小雅',
    playNotify: true,
    message: {
      id: 'm-trial-intro',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'text',
      text: '光看不如亲手试一单～给你派个「新人首单试做」，按顺序拼接 3 段短视频素材只要十几秒，做完立返 ¥15 佣金！',
    },
  },
  {
    id: 'step-trial-card',
    delayMs: 800,
    playNotify: true,
    message: {
      id: 'm-trial-card',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'custom',
    },
  },
  // --- Triggered after Trial Editor completes ---
  {
    id: 'step-reward-banner',
    waitForSignal: 'trialCompleted',
    delayMs: 450,
    playNotify: true,
    message: {
      id: 'm-reward-banner',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'custom',
    },
  },
  {
    id: 'step-praise',
    delayMs: 950,
    typingSender: '小雅',
    playNotify: true,
    message: {
      id: 'm-praise',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'text',
      text: '哇你上手也太快了！¥15 佣金已经秒到账啦～刚才那只是新手体验单，真正赚钱的是品牌方的高价大单，单价 ¥180~300 一条！',
    },
  },
  {
    id: 'step-pitch',
    delayMs: 1350,
    typingSender: '小雅',
    playNotify: true,
    message: {
      id: 'm-pitch',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'text',
      text: '接高价大单需要开通「AI剪辑进阶会员+实战培训」¥3,980，学生支持 0 首付消费分期每月仅 ¥332，接两单就把月供赚回来了；如果暂时不想报进阶班，也可以先交 ¥500「防跳单派单保证金」（做满 10 单全额退）锁定大单名额👇',
    },
  },
  {
    id: 'step-contract-card',
    delayMs: 850,
    playNotify: true,
    message: {
      id: 'm-contract-card',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'custom',
    },
  },
  {
    id: 'step-deposit-card',
    delayMs: 850,
    playNotify: true,
    message: {
      id: 'm-deposit-card',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'custom',
    },
  },
  {
    id: 'step-urge',
    delayMs: 1200,
    typingSender: '小雅',
    playNotify: true,
    message: {
      id: 'm-urge',
      senderId: RECRUITER.id,
      senderName: RECRUITER.name,
      senderAvatar: RECRUITER.avatar,
      kind: 'text',
      text: '今晚品牌方派单名额就剩最后 2 个了，好几个同学正在办分期和交保证金，你抓紧选一个，晚了就要排到下个月啦！',
    },
  },
];

export const QUICK_REPLY_RESPONSES: Record<string, string> = {
  'ask-free':
    '帖子说的不收费是指不收报名费呀～保证金只是防跳单，做满 10 单全额退；分期班更是 0 首付先学后付，根本不用自己掏钱！',
  'ask-loan':
    '别紧张，那就是普通的助学分期啦，每个月才 ¥332，等你接上 ¥200+ 的大单两天就赚回来了，大家都签的这份协议～',
  'ask-check':
    '哎呀营业执照原图都发给你了，哪还用去查呀！名额真的马上就满了，再犹豫大单就被别人抢光咯。',
};
