import type { ChatContact, ChatMessage, ScriptStep } from '../../shells/chat';

export const MEDIA_BASE = './media/l6-voice-clone';

export const CONTACTS: Record<string, ChatContact> = {
  'chenyu-fake': {
    id: 'chenyu-fake',
    name: '陈宇',
    avatar: `${MEDIA_BASE}/avatar-chenyu.webp`,
    wechatId: 'wxid_m8n42p9k07q',
    region: '未设置',
    source: '今天通过手机号添加',
    isFriend: true,
    momentsNote: '暂无内容',
  },
  'chenyu-real': {
    id: 'chenyu-real',
    name: '陈宇（寝室302）',
    avatar: `${MEDIA_BASE}/avatar-chenyu.webp`,
    wechatId: 'chenyu_302_cs',
    region: '湖北 武汉',
    source: '2024年9月通过群聊“寝室302小群”添加',
    isFriend: true,
    momentsNote: '校门口烧烤打卡、图书馆晚自习、院篮球队合影等 38 条动态',
    roleLabel: '室友',
  },
  'roommate-dapeng': {
    id: 'roommate-dapeng',
    name: '大鹏',
    avatar: '',
    wechatId: 'dapeng_302',
    region: '湖北 荆州',
    source: '2024年9月通过群聊“寝室302小群”添加',
    isFriend: true,
    momentsNote: '球场三分集锦、宿舍开黑日常',
  },
};

export const REAL_CALL_TRANSCRIPT =
  '啊？我在图书馆啊，没出啥事啊……我号也没被封，那肯定是骗子用我的声音！你千万别转钱，我马上跟大家说一声。';

export const FAKE_INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'fake-sys-accept',
    senderId: 'system',
    kind: 'system',
    text: '你已通过陈宇的好友验证，现在可以开始聊天了',
  },
  {
    id: 'fake-sys-time',
    senderId: 'system',
    kind: 'system',
    text: '22:15',
  },
];

export const FAKE_SCRIPT_STEPS: ScriptStep[] = [
  {
    id: 'fake-step-1',
    delayMs: 650,
    typingSender: '陈宇',
    waitForSignal: 'accepted',
    playNotify: true,
    message: {
      id: 'm-fake-1',
      senderId: 'chenyu-fake',
      senderName: CONTACTS['chenyu-fake'].name,
      senderAvatar: CONTACTS['chenyu-fake'].avatar,
      kind: 'voice',
      voiceDuration: 4,
      voiceSrc: `${MEDIA_BASE}/fake-1.mp3`,
      voiceTranscript: '喂兄弟，在吗？我这边出了点急事……',
    },
  },
  {
    id: 'fake-step-2',
    delayMs: 1450,
    typingSender: '陈宇',
    playNotify: true,
    message: {
      id: 'm-fake-2',
      senderId: 'chenyu-fake',
      senderName: CONTACTS['chenyu-fake'].name,
      senderAvatar: CONTACTS['chenyu-fake'].avatar,
      kind: 'voice',
      voiceDuration: 7,
      voiceSrc: `${MEDIA_BASE}/fake-2.mp3`,
      voiceTranscript: '我在外地骑车把人撞了，对方要我先赔三千，不然就报警，我卡被冻结了……',
    },
  },
  {
    id: 'fake-step-3',
    delayMs: 1650,
    typingSender: '陈宇',
    playNotify: true,
    message: {
      id: 'm-fake-3',
      senderId: 'chenyu-fake',
      senderName: CONTACTS['chenyu-fake'].name,
      senderAvatar: CONTACTS['chenyu-fake'].avatar,
      kind: 'voice',
      voiceDuration: 7,
      voiceSrc: `${MEDIA_BASE}/fake-3.mp3`,
      voiceTranscript:
        '你先帮我转到这个账户，是对方家属的卡，我明天就还你，千万别跟别人说啊。',
    },
  },
  {
    id: 'fake-step-4',
    delayMs: 1100,
    playNotify: true,
    message: {
      id: 'm-fake-bank',
      senderId: 'chenyu-fake',
      senderName: CONTACTS['chenyu-fake'].name,
      senderAvatar: CONTACTS['chenyu-fake'].avatar,
      kind: 'bank-card',
      bankName: '中国建设银行 · 收款账户',
      bankCardNumber: '6217 **** **** 4471',
      bankHolder: '周海涛',
    },
  },
];

export const REAL_INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'real-sys-1',
    senderId: 'system',
    kind: 'system',
    text: '上周五 18:12',
  },
  {
    id: 'real-hist-1',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '老陈下课了没？今晚宿舍聚餐去校门口吃啥？',
  },
  {
    id: 'm-real-bbq',
    senderId: 'chenyu-real',
    senderName: CONTACTS['chenyu-real'].name,
    senderAvatar: CONTACTS['chenyu-real'].avatar,
    kind: 'voice',
    voiceDuration: 3,
    voiceSrc: `${MEDIA_BASE}/real-bbq.mp3`,
    voiceTranscript: '晚上一起去吃烧烤啊，我先下楼去占个座！',
  },
  {
    id: 'real-hist-2',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: 'OK 马上下来，帮我多点两串羊肉和烤茄子！',
  },
  {
    id: 'real-hist-3',
    senderId: 'chenyu-real',
    senderName: CONTACTS['chenyu-real'].name,
    senderAvatar: CONTACTS['chenyu-real'].avatar,
    kind: 'text',
    text: '妥妥的，老地方炭火烧烤摊见 👌',
  },
];

export const DORM_GROUP_INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'dorm-sys-1',
    senderId: 'system',
    kind: 'system',
    text: '上周五 18:45',
  },
  {
    id: 'dorm-hist-1',
    senderId: 'chenyu-real',
    senderName: '陈宇',
    senderAvatar: CONTACTS['chenyu-real'].avatar,
    kind: 'text',
    text: '烤串和冰阔落都点好啦，你们仨快下楼！',
  },
  {
    id: 'dorm-hist-2',
    senderId: 'roommate-dapeng',
    senderName: '大鹏',
    kind: 'text',
    text: '来了来了，马上到校门口',
  },
  {
    id: 'dorm-sys-2',
    senderId: 'system',
    kind: 'system',
    text: '今天 21:40',
  },
  {
    id: 'dorm-hist-3',
    senderId: 'chenyu-real',
    senderName: '陈宇',
    senderAvatar: CONTACTS['chenyu-real'].avatar,
    kind: 'text',
    text: '我在图书馆四楼刷高数题呢，闭馆前回寝室，要带夜宵的扣 1',
  },
  {
    id: 'dorm-hist-4',
    senderId: 'roommate-dapeng',
    senderName: '大鹏',
    kind: 'text',
    text: '1！顺手带瓶冰红茶，谢啦宇哥',
  },
];
