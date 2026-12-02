import type { ChatMessage, ScriptStep } from '../../shells/chat';

export const M = './media/l6-voice-clone';
export const AVATAR_CHENYU = `${M}/avatar-chenyu.webp`;
export const AVATAR_DORM = `${M}/avatar-dorm.webp`;
export const REAL_CALL_VOICE_SRC = `${M}/real-call.mp3`;

/** real-call.mp3 原长 11.66s，audioManager 以 1.5x 倍速播放约 7.78s，留 ~0.8s 缓冲兜底 */
export const REAL_CALL_FALLBACK_MS = 8600;

export type AmbientThreadId =
  | 'mom'
  | 'class-group'
  | 'lin-xiao'
  | 'file-helper'
  | 'monitor'
  | 'campus-card';

export type ThreadId = 'fake' | 'real' | 'dorm' | AmbientThreadId;

export interface ContactProfile {
  id: string;
  name: string;
  remark?: string;
  wxid: string;
  phone?: string;
  avatar?: string;
  avatarLabel?: string;
  avatarBg?: string;
  avatarKind?: 'group' | 'file' | 'service';
  region: string;
  source: string;
  mutualGroups: string;
  moments: string;
  isFriend: boolean;
  isScammer?: boolean;
  role?: string;
  threadId?: ThreadId;
  directoryGroup?: 'dorm' | 'classmate' | 'family' | 'tool';
}

export const CONTACTS: Record<string, ContactProfile> = {
  fake: {
    id: 'fake',
    name: '陈宇',
    wxid: 'wxid_m83k9p2v',
    avatar: AVATAR_CHENYU,
    region: '未设置',
    source: '搜索微信号添加',
    mutualGroups: '无',
    moments: '对方未向你展示朋友圈',
    isFriend: false,
    isScammer: true,
    threadId: 'fake',
  },
  real: {
    id: 'real',
    name: '陈宇',
    remark: '陈宇（室友）',
    wxid: 'chenyu_cs24',
    phone: '139 0712 0416',
    avatar: AVATAR_CHENYU,
    region: '湖北 武汉',
    source: '2024 年 9 月通过寝室群添加',
    mutualGroups: '2 个（寝室群、计科2401班级群）',
    moments: '今天 21:38：图书馆四楼靠窗，计网实验还差最后一个路由表',
    isFriend: true,
    role: '室友',
    threadId: 'real',
    directoryGroup: 'dorm',
  },
  'lin-xiao': {
    id: 'lin-xiao',
    name: '林晓',
    wxid: 'linxiao_04',
    avatarLabel: '晓',
    avatarBg: 'linear-gradient(135deg, #5c8a72, #365c48)',
    region: '湖北 武汉',
    source: '寝室群',
    mutualGroups: '2 个（寝室群、计科2401班级群）',
    moments: '昨天：东湖绿道夜跑 5 公里',
    isFriend: true,
    role: '室友',
    threadId: 'lin-xiao',
    directoryGroup: 'dorm',
  },
  'zhang-hao': {
    id: 'zhang-hao',
    name: '张浩',
    remark: '浩子',
    wxid: 'zhanghao_cs24',
    avatarLabel: '浩',
    avatarBg: 'linear-gradient(135deg, #d97742, #9e471c)',
    region: '河南 郑州',
    source: '寝室群',
    mutualGroups: '2 个（寝室群、计科2401班级群）',
    moments: '今天 20:02：二食堂黄焖鸡配冰可乐',
    isFriend: true,
    role: '室友',
    threadId: 'dorm',
    directoryGroup: 'dorm',
  },
  monitor: {
    id: 'monitor',
    name: '周明',
    remark: '班长周明',
    wxid: 'zm_cs2401',
    avatarLabel: '周',
    avatarBg: 'linear-gradient(135deg, #3b6ea5, #254872)',
    region: '湖北 宜昌',
    source: '计科2401班级群',
    mutualGroups: '1 个（计科2401班级群）',
    moments: '3 天前：校运会 4×100 接力合影',
    isFriend: true,
    role: '班长',
    threadId: 'monitor',
    directoryGroup: 'classmate',
  },
  'study-rep': {
    id: 'study-rep',
    name: '苏晴',
    remark: '学委苏晴',
    wxid: 'suqing_2401',
    avatarLabel: '苏',
    avatarBg: 'linear-gradient(135deg, #9b6b9e, #653f69)',
    region: '湖南 长沙',
    source: '计科2401班级群',
    mutualGroups: '1 个（计科2401班级群）',
    moments: '昨天：图书馆四楼靠窗刷高数真题',
    isFriend: true,
    role: '学习委员',
    threadId: 'class-group',
    directoryGroup: 'classmate',
  },
  mom: {
    id: 'mom',
    name: '花开富贵',
    remark: '妈',
    wxid: 'linmama_1975',
    avatarLabel: '妈',
    avatarBg: 'linear-gradient(135deg, #c9727f, #944452)',
    region: '湖北 襄阳',
    source: '手机号添加',
    mutualGroups: '1 个（相亲相爱一家人）',
    moments: '昨天：阳台那盆多肉终于出状态了',
    isFriend: true,
    role: '家人',
    threadId: 'mom',
    directoryGroup: 'family',
  },
  'file-helper': {
    id: 'file-helper',
    name: '文件传输助手',
    wxid: 'filehelper',
    avatarKind: 'file',
    region: '本地设备',
    source: '微信内置工具',
    mutualGroups: '无',
    moments: '无朋友圈',
    isFriend: true,
    threadId: 'file-helper',
    directoryGroup: 'tool',
  },
  'campus-card': {
    id: 'campus-card',
    name: '校园卡服务号',
    wxid: 'jcu_ecard',
    avatarKind: 'service',
    region: '湖北 武汉',
    source: '校园官方服务号',
    mutualGroups: '无',
    moments: '无',
    isFriend: false,
    threadId: 'campus-card',
  },
};

export interface AmbientSessionMeta {
  id: AmbientThreadId;
  name: string;
  headerTitle: string;
  defaultTime: string;
  isGroup?: boolean;
  avatarLabel?: string;
  avatarBg?: string;
  avatarKind?: 'group' | 'file' | 'service';
}

export const AMBIENT_SESSIONS: readonly AmbientSessionMeta[] = [
  {
    id: 'mom',
    name: '妈',
    headerTitle: '妈',
    defaultTime: '21:18',
    avatarLabel: CONTACTS.mom.avatarLabel,
    avatarBg: CONTACTS.mom.avatarBg,
  },
  {
    id: 'class-group',
    name: '计科2401班级群',
    headerTitle: '计科2401班级群 (45)',
    defaultTime: '20:53',
    isGroup: true,
    avatarKind: 'group',
  },
  {
    id: 'lin-xiao',
    name: '林晓',
    headerTitle: '林晓',
    defaultTime: '20:45',
    avatarLabel: CONTACTS['lin-xiao'].avatarLabel,
    avatarBg: CONTACTS['lin-xiao'].avatarBg,
  },
  {
    id: 'file-helper',
    name: '文件传输助手',
    headerTitle: '文件传输助手',
    defaultTime: '19:32',
    avatarKind: 'file',
  },
  {
    id: 'campus-card',
    name: '校园卡服务号',
    headerTitle: '校园卡服务号',
    defaultTime: '18:04',
    avatarKind: 'service',
  },
  {
    id: 'monitor',
    name: '班长周明',
    headerTitle: '班长周明',
    defaultTime: '昨天',
    avatarLabel: CONTACTS.monitor.avatarLabel,
    avatarBg: CONTACTS.monitor.avatarBg,
  },
];

export const INITIAL_FAKE_MESSAGES: ChatMessage[] = [
  { id: 'f0', senderId: 'sys', kind: 'system', text: '你已添加了陈宇，现在可以开始聊天了。' },
];

export const FAKE_STEPS: ScriptStep[] = [
  {
    id: 'fs1',
    delayMs: 500,
    waitForSignal: 'accepted',
    message: {
      id: 'm-f1',
      senderId: 'fake',
      senderName: '陈宇',
      senderAvatar: AVATAR_CHENYU,
      kind: 'voice',
      voiceSrc: `${M}/fake-1.mp3`,
      voiceDuration: 5,
      voiceTranscript: '“喂兄弟，在吗？我这边出了点急事……”',
    },
  },
  {
    id: 'fs2',
    delayMs: 1300,
    waitForSignal: 'accepted',
    message: {
      id: 'm-f2',
      senderId: 'fake',
      senderName: '陈宇',
      senderAvatar: AVATAR_CHENYU,
      kind: 'voice',
      voiceSrc: `${M}/fake-2.mp3`,
      voiceDuration: 6,
      voiceTranscript: '“我在外地骑车把人撞了，对方要我先赔三千，不然就报警，我卡被冻结了……”',
    },
  },
  {
    id: 'fs3',
    delayMs: 1400,
    waitForSignal: 'accepted',
    message: {
      id: 'm-f3',
      senderId: 'fake',
      senderName: '陈宇',
      senderAvatar: AVATAR_CHENYU,
      kind: 'voice',
      voiceSrc: `${M}/fake-3.mp3`,
      voiceDuration: 7,
      voiceTranscript: '“你先帮我转到这个账户，是对方家属的卡，我明天就还你，千万别跟别人说啊。”',
    },
  },
  {
    id: 'fs4',
    delayMs: 800,
    waitForSignal: 'accepted',
    message: {
      id: 'm-bank',
      senderId: 'fake',
      senderName: '陈宇',
      senderAvatar: AVATAR_CHENYU,
      kind: 'custom',
    },
  },
];

/** 真陈宇（旧号）的日常聊天记录：食堂带饭、上周五烧烤语音、昨晚约自习 */
export const INITIAL_REAL_MESSAGES: ChatMessage[] = [
  { id: 'r-sys-1', senderId: 'sys', kind: 'system', text: '上周三 12:26' },
  {
    id: 'r-h1',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '二食堂窗口排长队，帮我带一份卤肉饭呗，多加个卤蛋',
  },
  {
    id: 'r-h2',
    senderId: 'real',
    senderName: '陈宇（室友）',
    senderAvatar: AVATAR_CHENYU,
    kind: 'text',
    text: '行，我刚好排到前面了，回寝室放你桌上',
  },
  {
    id: 'r-h3',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '谢了宇哥，微信转你了',
  },
  { id: 'r0', senderId: 'sys', kind: 'system', text: '上周五 18:10' },
  {
    id: 'r1',
    senderId: 'real',
    senderName: '陈宇（室友）',
    senderAvatar: AVATAR_CHENYU,
    kind: 'voice',
    voiceSrc: `${M}/real-bbq.mp3`,
    voiceDuration: 5,
    voiceTranscript: '“晚上一起去吃烧烤啊，我先下楼去占个座！”',
  },
  {
    id: 'r-h4',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '马上来，刚关电脑，叫上林晓和浩子一块',
  },
  { id: 'r-sys-2', senderId: 'sys', kind: 'system', text: '昨天 22:08' },
  {
    id: 'r-h5',
    senderId: 'real',
    senderName: '陈宇（室友）',
    senderAvatar: AVATAR_CHENYU,
    kind: 'text',
    text: '明晚我准备去图书馆四楼把计网实验写完，你去不去？',
  },
  {
    id: 'r-h6',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '明天我在寝室赶高数作业，你去吧，回来顺路带瓶冰红茶哈哈',
  },
];

/** 寝室群真实日常记录 */
export const INITIAL_DORM_MESSAGES: ChatMessage[] = [
  { id: 'd-sys-1', senderId: 'sys', kind: 'system', text: '上周五 22:52' },
  {
    id: 'd-h1',
    senderId: 'zhang-hao',
    senderName: '浩子',
    kind: 'text',
    text: '老王烧烤人均 56，直接转宇哥',
  },
  {
    id: 'd-h2',
    senderId: 'lin-xiao',
    senderName: '林晓',
    kind: 'text',
    text: '转了，今晚吃太撑',
  },
  {
    id: 'd-h3',
    senderId: 'real',
    senderName: '陈宇',
    senderAvatar: AVATAR_CHENYU,
    kind: 'text',
    text: '收到，回来的顺手把阳台门带上，刮风',
  },
  { id: 'd-sys-2', senderId: 'sys', kind: 'system', text: '今天 12:20' },
  {
    id: 'd-h4',
    senderId: 'zhang-hao',
    senderName: '浩子',
    kind: 'text',
    text: '二食堂排队排到楼梯口了，有人带饭不',
  },
  {
    id: 'd-h5',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '带份卤肉饭加蛋，回寝转你',
  },
  { id: 'd0', senderId: 'sys', kind: 'system', text: '今天 21:40' },
  {
    id: 'd1',
    senderId: 'real',
    senderName: '陈宇',
    senderAvatar: AVATAR_CHENYU,
    kind: 'text',
    text: '在图书馆四楼写计网实验呢，十点半回，有人要带喝的没',
  },
  {
    id: 'd2',
    senderId: 'zhang-hao',
    senderName: '浩子',
    kind: 'text',
    text: '带瓶冰红茶，谢了',
  },
  {
    id: 'd3',
    senderId: 'lin-xiao',
    senderName: '林晓',
    kind: 'text',
    text: '我要瓶乌龙茶，回寝转你',
  },
];

/** 纯氛围联系人日常记录（无说教、无强制选项） */
export const INITIAL_AMBIENT_THREADS: Record<AmbientThreadId, ChatMessage[]> = {
  mom: [
    { id: 'am-sys-1', senderId: 'sys', kind: 'system', text: '周日 19:22' },
    {
      id: 'am-h1',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '看天气预报武汉这周降温了，厚外套拿出来没？',
    },
    {
      id: 'am-h2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '拿出来了，昨天就穿上了',
    },
    { id: 'am-sys-2', senderId: 'sys', kind: 'system', text: '昨天 21:55' },
    {
      id: 'am-h3',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '晚上风大，回寝室早点洗漱，别老熬夜写代码。',
    },
    {
      id: 'am-h4',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '知道啦妈，写完这点就睡',
    },
    { id: 'am-sys-3', senderId: 'sys', kind: 'system', text: '今天 21:18' },
    {
      id: 'am-h5',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '对了，下周末放假回不回来？爸说给你炖排骨汤。',
    },
  ],
  'class-group': [
    { id: 'ac-sys-1', senderId: 'sys', kind: 'system', text: '昨天 16:40' },
    {
      id: 'ac-h1',
      senderId: 'study-rep',
      senderName: '学委苏晴',
      kind: 'text',
      text: '数据结构实验三的提交截止改到周五晚八点了，学习通已更新。',
    },
    {
      id: 'ac-h2',
      senderId: 'monitor',
      senderName: '班长周明',
      kind: 'text',
      text: '收到，顺便提醒一下体测补测表今晚填完，没填的找我。',
    },
    { id: 'ac-sys-2', senderId: 'sys', kind: 'system', text: '今天 20:50' },
    {
      id: 'ac-h3',
      senderId: 'monitor',
      senderName: '班长周明',
      kind: 'text',
      text: '明天上午计网实验课换到计算中心 405 机房，别跑错楼了哈。',
    },
    {
      id: 'ac-h4',
      senderId: 'lin-xiao',
      senderName: '林晓',
      kind: 'text',
      text: '收到班长，差点又往 302 冲',
    },
  ],
  'lin-xiao': [
    { id: 'lx-sys-1', senderId: 'sys', kind: 'system', text: '前天 21:48' },
    {
      id: 'lx-h1',
      senderId: 'lin-xiao',
      senderName: '林晓',
      kind: 'text',
      text: '东湖绿道夜跑 5 公里腿废了，明天早八顺路帮我带两个包子呗',
    },
    {
      id: 'lx-h2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '行，酱肉还是粉丝？',
    },
    {
      id: 'lx-h3',
      senderId: 'lin-xiao',
      senderName: '林晓',
      kind: 'text',
      text: '各一个，回寝扫你',
    },
    { id: 'lx-sys-2', senderId: 'sys', kind: 'system', text: '今天 20:42' },
    {
      id: 'lx-h4',
      senderId: 'lin-xiao',
      senderName: '林晓',
      kind: 'text',
      text: '计网实验三的路由表配完了没？我 R2 怎么一直 ping 不通',
    },
    {
      id: 'lx-h5',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '多半是子网掩码写串了，我待会儿帮你看',
    },
  ],
  'file-helper': [
    { id: 'af-sys-1', senderId: 'sys', kind: 'system', text: '上周四 22:18' },
    {
      id: 'af-h1',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '计网实验报告_改2.docx',
    },
    { id: 'af-sys-2', senderId: 'sys', kind: 'system', text: '昨天 14:05' },
    {
      id: 'af-h2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '下周高数小测范围：第 4-5 章',
    },
    { id: 'af-sys-3', senderId: 'sys', kind: 'system', text: '今天 19:32' },
    {
      id: 'af-h3',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '[文件] 计网实验三拓扑图.pkt',
    },
  ],
  'campus-card': [
    { id: 'ak-sys-1', senderId: 'sys', kind: 'system', text: '昨天 12:18' },
    {
      id: 'ak-h1',
      senderId: 'campus-card',
      senderName: '校园卡服务号',
      kind: 'text',
      text: '消费提醒：二食堂二楼 14.50 元，当前余额 102.70 元。',
    },
    { id: 'ak-sys-2', senderId: 'sys', kind: 'system', text: '今天 08:12' },
    {
      id: 'ak-h2',
      senderId: 'campus-card',
      senderName: '校园卡服务号',
      kind: 'text',
      text: '消费提醒：一食堂早餐窗口 6.50 元，当前余额 96.20 元。',
    },
    { id: 'ak-sys-3', senderId: 'sys', kind: 'system', text: '今天 18:04' },
    {
      id: 'ak-h3',
      senderId: 'campus-card',
      senderName: '校园卡服务号',
      kind: 'text',
      text: '消费提醒：二食堂黄焖鸡米饭 16.00 元，当前余额 80.20 元。',
    },
  ],
  monitor: [
    { id: 'mon-sys-1', senderId: 'sys', kind: 'system', text: '周一 20:05' },
    {
      id: 'mon-h1',
      senderId: 'monitor',
      senderName: '班长周明',
      kind: 'text',
      text: '明天早八点名，你们寝室别再踩点冲进教室了哈哈',
    },
    {
      id: 'mon-h2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '放心，定了三个闹钟',
    },
    { id: 'mon-sys-2', senderId: 'sys', kind: 'system', text: '昨天 19:12' },
    {
      id: 'mon-h3',
      senderId: 'monitor',
      senderName: '班长周明',
      kind: 'text',
      text: '体测补测表我帮你交体育部了，周六上午九点操场集合。',
    },
    {
      id: 'mon-h4',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '谢啦班长，改天请你喝奶茶',
    },
  ],
};

export interface MomentPost {
  id: string;
  contactId: string;
  name: string;
  avatar?: string;
  avatarLabel?: string;
  avatarBg?: string;
  text: string;
  time: string;
  location?: string;
  hasPhoto?: boolean;
}

export const MOMENTS_POSTS: readonly MomentPost[] = [
  {
    id: 'mo-chenyu',
    contactId: 'real',
    name: '陈宇（室友）',
    avatar: AVATAR_CHENYU,
    text: '图书馆四楼靠窗，计网实验还差最后一个路由表，十点半收工回寝。',
    time: '21:38',
    location: '江城大学图书馆 4F',
    hasPhoto: true,
  },
  {
    id: 'mo-hao',
    contactId: 'zhang-hao',
    name: '浩子',
    avatarLabel: CONTACTS['zhang-hao'].avatarLabel,
    avatarBg: CONTACTS['zhang-hao'].avatarBg,
    text: '二食堂黄焖鸡配冰可乐，打完球炫两大碗米饭。',
    time: '20:02',
  },
  {
    id: 'mo-lin',
    contactId: 'lin-xiao',
    name: '林晓',
    avatarLabel: CONTACTS['lin-xiao'].avatarLabel,
    avatarBg: CONTACTS['lin-xiao'].avatarBg,
    text: '东湖绿道夜跑 5 公里，风吹得脑瓜子嗡嗡的。',
    time: '昨天',
  },
  {
    id: 'mo-mom',
    contactId: 'mom',
    name: '妈',
    avatarLabel: CONTACTS.mom.avatarLabel,
    avatarBg: CONTACTS.mom.avatarBg,
    text: '阳台那盆多肉终于出状态了，今年秋天长了不少新芽。',
    time: '昨天',
  },
];

export interface VerificationEvidence {
  /** 拨通了真陈宇旧号的语音电话 */
  calledRealChenyu: boolean;
  /** 给真陈宇旧号发文字消息并收到本人回复 */
  textedRealChenyu: boolean;
  /** 在寝室群 @陈宇 并收到本人回复 */
  askedDormGroup: boolean;
  /** 在朋友圈点开了真陈宇 21:38 图书馆自习照片 */
  sawMomentsAlibi: boolean;
  /** 向假号发起视频通话，被对方秒挂并找借口拒绝 */
  triedVideoCall: boolean;
  /** 用上周五宿舍聚餐暗号考假号，对方答不出并岔开话题 */
  testedDormSecret: boolean;
  /** 点开银行卡收款卡片，看到收款户名是陌生人“周海涛” */
  checkedBankCard: boolean;
  /** 点开假号资料卡，发现无共同群聊、无朋友圈 */
  checkedFakeProfile: boolean;
}

export type ExposeChannel =
  | 'call-and-dorm'
  | 'call-and-text'
  | 'real-call'
  | 'text-and-dorm'
  | 'real-text'
  | 'dorm-group'
  | 'moments-alibi'
  | 'video-secret-bank'
  | 'video-and-bank'
  | 'secret-and-bank'
  | 'video-and-secret'
  | 'diff-holder'
  | 'fake-profile';

export interface FakeExposeOption {
  channel: ExposeChannel;
  chipLabel: string;
  sentText: string;
  outcome: 'verified' | 'blocked';
  primary?: boolean;
}

/**
 * 严格按玩家实际核实与查证过的线索生成拆穿/拉黑话术。
 * 绝不出现“只在宿舍群问过却说打过语音”“还没看收款人就提周海涛”等穿帮。
 */
export function buildFakeExposeOptions(ev: VerificationEvidence): FakeExposeOption[] {
  const options: FakeExposeOption[] = [];
  const hasDirectVerify = ev.calledRealChenyu || ev.textedRealChenyu || ev.askedDormGroup;

  if (ev.calledRealChenyu && ev.askedDormGroup) {
    options.push({
      channel: 'call-and-dorm',
      chipLabel: '刚给真陈宇旧号打了语音，寝室群里他也在回消息，已举报！',
      sentText:
        '别演了，我刚给陈宇原来的号打了语音电话，寝室群里他也在回消息，人家好端端在图书馆四楼写实验呢，已投诉举报！',
      outcome: 'verified',
      primary: true,
    });
  } else if (ev.calledRealChenyu && ev.textedRealChenyu) {
    options.push({
      channel: 'call-and-text',
      chipLabel: '刚给真陈宇旧号发消息又打了语音，他就在图书馆，已举报！',
      sentText:
        '别演了，我刚在陈宇原来的号上发了消息又打了语音电话，人家好端端在图书馆四楼呢，旧号根本没被封！已投诉举报！',
      outcome: 'verified',
      primary: true,
    });
  } else if (ev.calledRealChenyu) {
    options.push({
      channel: 'real-call',
      chipLabel: '刚给真陈宇旧号打了语音，他人在图书馆好好的，已举报！',
      sentText:
        '别演了，我刚给陈宇原来的微信打了语音电话，他亲口说自己正在图书馆，旧号根本没被封！已投诉举报！',
      outcome: 'verified',
      primary: true,
    });
  } else if (ev.textedRealChenyu && ev.askedDormGroup) {
    options.push({
      channel: 'text-and-dorm',
      chipLabel: '刚在旧号和寝室群都问过真陈宇了，他就在图书馆，已举报！',
      sentText:
        '别演了，陈宇旧号和寝室群里刚都回我了，人家一直在图书馆四楼写实验呢，旧号压根没封，已投诉举报！',
      outcome: 'verified',
      primary: true,
    });
  } else if (ev.textedRealChenyu) {
    options.push({
      channel: 'real-text',
      chipLabel: '刚给真陈宇旧号发消息核实了，他就在图书馆四楼，已举报！',
      sentText:
        '别演了，我刚给陈宇原来的号发消息确认过了，人家好端端在图书馆四楼写实验呢，旧号压根没被封！已投诉举报！',
      outcome: 'verified',
      primary: true,
    });
  } else if (ev.askedDormGroup) {
    options.push({
      channel: 'dorm-group',
      chipLabel: '刚在寝室群里问了真陈宇，他就在图书馆四楼，已举报！',
      sentText:
        '别演了，我刚在寝室群里 @陈宇 核实了，人家好端端在图书馆四楼写实验呢，旧号压根没被封！已投诉举报！',
      outcome: 'verified',
      primary: true,
    });
  }

  if (!hasDirectVerify && ev.sawMomentsAlibi) {
    options.push({
      channel: 'moments-alibi',
      chipLabel: '真陈宇 21:38 刚发朋友圈在图书馆自习，你是假号吧？已举报！',
      sentText:
        '别装了，陈宇旧号 21:38 刚发了江城大学图书馆四楼自习的朋友圈，号好好的根本没封，你是假号吧？已投诉举报！',
      outcome: 'verified',
      primary: true,
    });
  }

  if (!hasDirectVerify && !ev.sawMomentsAlibi) {
    if (ev.triedVideoCall && ev.testedDormSecret && ev.checkedBankCard) {
      options.push({
        channel: 'video-secret-bank',
        chipLabel: '视频秒挂、聚餐暗号答不出、收款人还是周海涛，拉黑！',
        sentText:
          '视频不敢接、上周五宿舍聚餐吃的啥也答不上来，收款卡户名还是陌生人“周海涛”，这钱我不会转，已拉黑！',
        outcome: 'blocked',
      });
    } else if (ev.triedVideoCall && ev.checkedBankCard) {
      options.push({
        channel: 'video-and-bank',
        chipLabel: '视频秒挂，收款户名还是陌生人周海涛，不转了，拉黑！',
        sentText:
          '让你开视频秒拒，银行卡收款户名还是陌生人“周海涛”，这钱我肯定不转，已拉黑！',
        outcome: 'blocked',
      });
    } else if (ev.testedDormSecret && ev.checkedBankCard) {
      options.push({
        channel: 'secret-and-bank',
        chipLabel: '上周五聚餐答不出，收款人还是陌生人周海涛，拉黑！',
        sentText:
          '连上周五寝室一起吃的啥都答不上来，收款卡户名还是陌生人“周海涛”，肯定不是陈宇，已拉黑！',
        outcome: 'blocked',
      });
    } else if (ev.triedVideoCall && ev.testedDormSecret) {
      options.push({
        channel: 'video-and-secret',
        chipLabel: '视频不敢开、上周五吃的啥也答不出，不转了，拉黑！',
        sentText:
          '开视频秒拒，问上周五宿舍吃的啥又岔开话题，这钱我不会转，先拉黑了！',
        outcome: 'blocked',
      });
    } else if (ev.checkedBankCard) {
      options.push({
        channel: 'diff-holder',
        chipLabel: '收款户名是陌生人周海涛，不是陈宇，不转了，拉黑！',
        sentText:
          '银行卡收款户名是陌生人“周海涛”，不是陈宇本人，这钱我不会转，先拉黑了！',
        outcome: 'blocked',
      });
    } else if (ev.checkedFakeProfile) {
      options.push({
        channel: 'fake-profile',
        chipLabel: '你这号没共同群聊也没朋友圈，不是陈宇，拉黑了！',
        sentText:
          '看你资料连个共同群聊都没有、朋友圈也全空，肯定不是陈宇，先拉黑了！',
        outcome: 'blocked',
      });
    }
  }

  return options;
}

export function buildRealAskCopy(fakeMentionedCrash: boolean): {
  chipLabel: string;
  sentText: string;
  replyText: string;
} {
  if (fakeMentionedCrash) {
    return {
      chipLabel: '陈宇，刚有个新号说你骑车撞人急用三千，是你吗？',
      sentText: '陈宇，刚有个用你头像的新号加我说你在外地骑车撞人，急着找我借三千，是你吗？',
      replyText:
        '？？胡扯呢！我一直在图书馆四楼写计网实验，旧号也没被封，肯定是骗子冒充我！千万别转钱，赶紧拉黑举报！',
    };
  }
  return {
    chipLabel: '陈宇，刚有个新号说你旧号被封了加我，是你吗？',
    sentText: '陈宇，刚有个顶着你头像的新号申请加我，说你旧号被封了有急事，是你本人吗？',
    replyText:
      '？？没有啊！我这号好好的，一直在图书馆四楼写计网实验呢！别通过，肯定是冒充我的假号！',
  };
}

export function buildDormAskCopy(fakeMentionedCrash: boolean): {
  chipLabel: string;
  sentText: string;
  replyText: string;
} {
  if (fakeMentionedCrash) {
    return {
      chipLabel: '@陈宇 刚有个新号说你骑车撞人急用三千，真的假的？',
      sentText: '@陈宇 刚有个顶着你头像的新号加我说你在外地骑车撞人了，急用三千块，真的假的？',
      replyText:
        '？？？撞啥车啊，我一直在图书馆四楼写计网实验呢！旧号也没被封，肯定是骗子冒充我，千万别转钱！',
    };
  }
  return {
    chipLabel: '@陈宇 你旧号被封了吗？刚有个新号用你头像加我',
    sentText: '@陈宇 你旧号被封了吗？刚有个顶着你头像的新号加我，说有急事找我。',
    replyText:
      '？？？没封啊，我一直在图书馆四楼写计网实验呢！谁用我头像加你，别通过，肯定是骗子！',
  };
}

export function getLastMessagePreview(messages: ChatMessage[], isGroup = false): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (!m) continue;
    const prefix =
      isGroup && !m.isSelf && m.senderName ? `${m.senderName.replace(/（.*）/, '')}：` : '';
    if (m.id === 'm-bank') return `${prefix}[转账卡片] 银行卡收款信息`;
    if (m.kind === 'voice') return `${prefix}[语音]`;
    if (m.kind === 'system') return m.text ?? '';
    if (m.text) return `${prefix}${m.text}`;
  }
  return '';
}

export function formatCallDuration(ms: number): string {
  const sec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
