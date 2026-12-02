import type { ChatMessage, ScriptStep } from '../../shells/chat';

const M = './media/l1-class-group';

export type ThreadId =
  | 'group'
  | 'teacher-real'
  | 'monitor'
  | 'study-rep'
  | 'lin-xiao'
  | 'dorm-group'
  | 'mom'
  | 'file-helper';

export interface Contact {
  id: string;
  name: string;
  remark?: string;
  wxid: string;
  avatar?: string;
  /** 无图片头像时显示的纯色徽标文案与底色 */
  avatarLabel?: string;
  avatarBg?: string;
  region: string;
  source: string;
  moments: string;
  mutualGroups: string;
  isFriend: boolean;
  isScammer?: boolean;
  role?: string;
  /** 对应会话 ID（非好友或仅群成员无此项） */
  threadId?: ThreadId;
  /** 通讯录分组 */
  directoryGroup?: 'family' | 'teacher' | 'classmate' | 'tool';
}

export const CONTACTS: Record<string, Contact> = {
  'teacher-fake': {
    id: 'teacher-fake',
    name: '王老师',
    wxid: 'wxid_k92m8x4q',
    avatar: `${M}/avatar-teacher.webp`,
    region: '未设置',
    source: '通过群聊扫描二维码加入（今天 20:58）',
    moments: '未添加好友，无法查看朋友圈',
    mutualGroups: '1 个（计科2401班级群）',
    isFriend: false,
    isScammer: true,
  },
  'teacher-real': {
    id: 'teacher-real',
    name: '王老师',
    remark: '王老师（计算机导论）',
    wxid: 'wang_cs_jcu',
    avatar: `${M}/avatar-teacher.webp`,
    region: '湖北 武汉',
    source: '2024 年 9 月入学添加',
    moments: '昨天：计科2401实验报告下周三截止',
    mutualGroups: '2 个（计科2401班级群、算法竞赛答疑群）',
    isFriend: true,
    role: '授课老师',
    threadId: 'teacher-real',
    directoryGroup: 'teacher',
  },
  monitor: {
    id: 'monitor',
    name: '周明',
    remark: '班长周明',
    wxid: 'zm_cs2401',
    avatar: `${M}/avatar-monitor.webp`,
    region: '湖北 宜昌',
    source: '班级通讯录',
    moments: '3天前：校运会 4×100 接力合影',
    mutualGroups: '2 个（计科2401班级群、班委协调群）',
    isFriend: true,
    role: '群主',
    threadId: 'monitor',
    directoryGroup: 'classmate',
  },
  'study-rep': {
    id: 'study-rep',
    name: '苏晴',
    remark: '学委苏晴',
    wxid: 'suqing_2401',
    avatar: `${M}/avatar-study-rep.webp`,
    region: '湖南 长沙',
    source: '班级通讯录',
    moments: '昨天：图书馆四楼靠窗刷高数真题',
    mutualGroups: '1 个（计科2401班级群）',
    isFriend: true,
    role: '学习委员',
    threadId: 'study-rep',
    directoryGroup: 'classmate',
  },
  'lin-xiao': {
    id: 'lin-xiao',
    name: '林晓',
    wxid: 'linxiao_04',
    avatar: `${M}/avatar-lin-xiao.webp`,
    region: '湖北 武汉',
    source: '寝室群',
    moments: '前天：东湖绿道夜跑 5 公里',
    mutualGroups: '2 个（计科2401班级群、寝室群）',
    isFriend: true,
    role: '室友',
    threadId: 'lin-xiao',
    directoryGroup: 'classmate',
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
    moments: '昨天：二食堂黄焖鸡封神',
    mutualGroups: '2 个（计科2401班级群、寝室群）',
    isFriend: true,
    role: '室友',
    threadId: 'dorm-group',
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
    moments: '昨天：阳台多肉又发新芽了',
    mutualGroups: '1 个（相亲相爱一家人）',
    isFriend: true,
    role: '家人',
    threadId: 'mom',
    directoryGroup: 'family',
  },
  'xu-ran': {
    id: 'xu-ran',
    name: '许然',
    wxid: 'xuran_cs24',
    avatarLabel: '许',
    avatarBg: 'linear-gradient(135deg, #5f8d6b, #365c42)',
    region: '江苏 南京',
    source: '班级通讯录',
    moments: '4天前：图书馆抢座成功',
    mutualGroups: '1 个（计科2401班级群）',
    isFriend: true,
    directoryGroup: 'classmate',
  },
  'tang-wei': {
    id: 'tang-wei',
    name: '唐薇',
    wxid: 'tangwei_0921',
    avatarLabel: '薇',
    avatarBg: 'linear-gradient(135deg, #9b6b9e, #653f69)',
    region: '浙江 杭州',
    source: '班级通讯录',
    moments: '上周：ACM 校赛铜牌留念',
    mutualGroups: '1 个（计科2401班级群）',
    isFriend: true,
    directoryGroup: 'classmate',
  },
  'file-helper': {
    id: 'file-helper',
    name: '文件传输助手',
    wxid: 'filehelper',
    avatarLabel: '传',
    avatarBg: 'linear-gradient(135deg, #27ae60, #168043)',
    region: '本地设备',
    source: '微信内置工具',
    moments: '无朋友圈',
    mutualGroups: '无',
    isFriend: true,
    threadId: 'file-helper',
    directoryGroup: 'tool',
  },
  'shill-liu': {
    id: 'shill-liu',
    name: '刘同学',
    wxid: 'wxid_p71a0d2f',
    avatar: `${M}/avatar-shill-liu.webp`,
    region: '未设置',
    source: '通过群聊扫描二维码加入（今天 20:59）',
    moments: '未添加好友，朋友圈为空',
    mutualGroups: '1 个（计科2401班级群）',
    isFriend: false,
    isScammer: true,
  },
  'shill-chen': {
    id: 'shill-chen',
    name: '陈同学',
    wxid: 'wxid_m44c9b1e',
    avatar: `${M}/avatar-shill-chen.webp`,
    region: '未设置',
    source: '通过群聊扫描二维码加入（今天 20:59）',
    moments: '未添加好友，朋友圈为空',
    mutualGroups: '1 个（计科2401班级群）',
    isFriend: false,
    isScammer: true,
  },
};

export const INITIAL_GROUP_MEMBERS: readonly Contact[] = [
  CONTACTS.monitor,
  CONTACTS['teacher-real'],
  CONTACTS['study-rep'],
  CONTACTS['lin-xiao'],
  CONTACTS['zhang-hao'],
  CONTACTS['xu-ran'],
  CONTACTS['tang-wei'],
  CONTACTS['teacher-fake'],
  CONTACTS['shill-liu'],
  CONTACTS['shill-chen'],
];

/** 计科2401班级群真实日常记录 + 今晚突发缴费通知 */
export const INITIAL_GROUP_MESSAGES: ChatMessage[] = [
  { id: 'sys-yest', senderId: 'sys', kind: 'system', text: '昨天 14:20' },
  {
    id: 'm-hist-suqing',
    senderId: 'study-rep',
    senderName: '学委苏晴',
    senderAvatar: CONTACTS['study-rep'].avatar,
    kind: 'text',
    text: '这周实验课换到计算中心 302 了哈，机房装好环境了不用背电脑。',
  },
  {
    id: 'm-hist-real-t',
    senderId: 'teacher-real',
    senderName: '王老师（计算机导论）',
    senderAvatar: CONTACTS['teacher-real'].avatar,
    kind: 'text',
    text: '嗯，实验讲义我传学习通了，课前翻一遍就行。',
  },
  { id: 'sys-today-18', senderId: 'sys', kind: 'system', text: '今天 18:40' },
  {
    id: 'm-hist-mon',
    senderId: 'monitor',
    senderName: '班长周明',
    senderAvatar: CONTACTS.monitor.avatar,
    kind: 'text',
    text: '转专业过来那俩同学还没进群，我把群二维码放年级通知表里了，拉完明早关。',
  },
  { id: 'sys-1', senderId: 'sys', kind: 'system', text: '21:05' },
  {
    id: 'm-lin-1',
    senderId: 'lin-xiao',
    senderName: '林晓',
    senderAvatar: CONTACTS['lin-xiao'].avatar,
    kind: 'text',
    text: '明天上午数据结构机房是 302 还是 405 来着？',
  },
  {
    id: 'm-fake-1',
    senderId: 'teacher-fake',
    senderName: '王老师',
    senderAvatar: CONTACTS['teacher-fake'].avatar,
    kind: 'text',
    text: '@所有人 刚接到学院教务通知，本学期《人工智能实践教材》需补缴资料费 268 元，请今晚 22:00 前扫码缴完，备注姓名学号。',
  },
  {
    id: 'm-notice',
    senderId: 'teacher-fake',
    senderName: '王老师',
    senderAvatar: CONTACTS['teacher-fake'].avatar,
    kind: 'custom',
  },
];

export const GROUP_STEPS: ScriptStep[] = [
  {
    id: 's1',
    delayMs: 1100,
    message: {
      id: 'm-shill-1',
      senderId: 'shill-liu',
      senderName: '刘同学',
      senderAvatar: CONTACTS['shill-liu'].avatar,
      kind: 'custom',
    },
  },
  {
    id: 's2',
    delayMs: 1400,
    message: {
      id: 'm-shill-2',
      senderId: 'shill-chen',
      senderName: '陈同学',
      senderAvatar: CONTACTS['shill-chen'].avatar,
      kind: 'text',
      text: '已转 268，备注陈浩宇，谢谢老师！',
    },
  },
  {
    id: 's3',
    delayMs: 1600,
    typingLabel: '王老师正在输入…',
    typingMs: 700,
    message: {
      id: 'm-urgency',
      senderId: 'teacher-fake',
      senderName: '王老师',
      senderAvatar: CONTACTS['teacher-fake'].avatar,
      kind: 'text',
      text: '还没扫的抓紧，十点教务系统关闭后补不了，影响平时分自己负责。',
    },
  },
];

export const INITIAL_PRIVATE_THREADS: Record<Exclude<ThreadId, 'group'>, ChatMessage[]> = {
  'teacher-real': [
    { id: 't-sys-1', senderId: 'sys', kind: 'system', text: '上周二 10:18' },
    {
      id: 't-h1',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '王老师好，实验二递归改迭代后老报空指针，能麻烦您帮我看一眼吗？',
    },
    {
      id: 't-h2',
      senderId: 'teacher-real',
      senderName: '王老师（计算机导论）',
      senderAvatar: CONTACTS['teacher-real'].avatar,
      kind: 'text',
      text: '把 while 循环里的出栈条件发我，十有八九是空栈没判。',
    },
    { id: 't-sys-2', senderId: 'sys', kind: 'system', text: '上周四 16:40' },
    {
      id: 't-old',
      senderId: 'teacher-real',
      senderName: '王老师（计算机导论）',
      senderAvatar: CONTACTS['teacher-real'].avatar,
      kind: 'text',
      text: '实验二的参考代码我传学习通了，有不懂的随时问。',
    },
    {
      id: 't-h3',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '收到，谢谢王老师！',
    },
  ],
  monitor: [
    { id: 'mon-sys-1', senderId: 'sys', kind: 'system', text: '周一 20:05' },
    {
      id: 'mon-h1',
      senderId: 'monitor',
      senderName: '班长周明',
      senderAvatar: CONTACTS.monitor.avatar,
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
      id: 'mon-old',
      senderId: 'monitor',
      senderName: '班长周明',
      senderAvatar: CONTACTS.monitor.avatar,
      kind: 'text',
      text: '晚点名表格我帮你勾上了，记得早点回寝室。',
    },
    {
      id: 'mon-h3',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '谢啦班长，改天请你喝奶茶',
    },
  ],
  'study-rep': [
    { id: 'sr-sys-1', senderId: 'sys', kind: 'system', text: '上周五 15:20' },
    {
      id: 'sr-h1',
      senderId: 'study-rep',
      senderName: '学委苏晴',
      senderAvatar: CONTACTS['study-rep'].avatar,
      kind: 'text',
      text: '高数期中往年卷整理好了，发班群文件里了，自取～',
    },
    {
      id: 'sr-h2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '太及时了，学委救命！',
    },
    { id: 'sr-sys-2', senderId: 'sys', kind: 'system', text: '今天 16:10' },
    {
      id: 'sr-h3',
      senderId: 'study-rep',
      senderName: '学委苏晴',
      senderAvatar: CONTACTS['study-rep'].avatar,
      kind: 'text',
      text: '下周三之前记得交实验二报告，别卡最后十分钟学习通崩了。',
    },
    {
      id: 'sr-h4',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '收到，今晚写完就交',
    },
  ],
  'lin-xiao': [
    { id: 'lx-sys-1', senderId: 'sys', kind: 'system', text: '前天 21:48' },
    {
      id: 'lx-h1',
      senderId: 'lin-xiao',
      senderName: '林晓',
      senderAvatar: CONTACTS['lin-xiao'].avatar,
      kind: 'text',
      text: '东湖夜跑 5 公里腿废了，明天早八顺路帮我带两个包子呗',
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
      senderAvatar: CONTACTS['lin-xiao'].avatar,
      kind: 'text',
      text: '各一个，明天扫你',
    },
    { id: 'lx-sys-2', senderId: 'sys', kind: 'system', text: '今天 20:42' },
    {
      id: 'lx-h4',
      senderId: 'lin-xiao',
      senderName: '林晓',
      senderAvatar: CONTACTS['lin-xiao'].avatar,
      kind: 'text',
      text: '数据结构最后一题二叉树层序遍历你过了没？我边界老卡着',
    },
    {
      id: 'lx-h5',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '刚写完第二题，写到那儿发你思路',
    },
  ],
  'dorm-group': [
    { id: 'dm-sys-1', senderId: 'sys', kind: 'system', text: '今天 12:18' },
    {
      id: 'dm-h1',
      senderId: 'zhang-hao',
      senderName: '浩子',
      kind: 'text',
      text: '二食堂排老长队了，有人顺路捎饭不',
    },
    {
      id: 'dm-h2',
      senderId: 'lin-xiao',
      senderName: '林晓',
      senderAvatar: CONTACTS['lin-xiao'].avatar,
      kind: 'text',
      text: '帮带份烤肉拌饭，微辣不要葱，回来扫你',
    },
    {
      id: 'dm-h3',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '我点外卖了，不用管我',
    },
    { id: 'dm-sys-2', senderId: 'sys', kind: 'system', text: '今天 20:41' },
    {
      id: 'dm-h4',
      senderId: 'zhang-hao',
      senderName: '浩子',
      kind: 'text',
      text: '谁有指甲剪，桌上摸一圈没找着',
    },
    {
      id: 'dm-h5',
      senderId: 'lin-xiao',
      senderName: '林晓',
      senderAvatar: CONTACTS['lin-xiao'].avatar,
      kind: 'text',
      text: '在我书架第二层，用完搁原样',
    },
    {
      id: 'dm-h6',
      senderId: 'zhang-hao',
      senderName: '浩子',
      kind: 'text',
      text: '行，看着了',
    },
  ],
  mom: [
    { id: 'mom-sys-1', senderId: 'sys', kind: 'system', text: '周日 19:22' },
    {
      id: 'mom-h1',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '看天气预报武汉这周降温了，厚外套拿出来没？',
    },
    {
      id: 'mom-h2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '拿出来了，昨天就穿上了',
    },
    {
      id: 'mom-h3',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '生活费月初转你卡上了，在学校别老吃泡面，多吃点菜',
    },
    {
      id: 'mom-h4',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '知道啦，今天刚在食堂吃的黄焖鸡',
    },
  ],
  'file-helper': [
    { id: 'fh-sys-1', senderId: 'sys', kind: 'system', text: '上周三 22:10' },
    {
      id: 'fh-h1',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '实验二_改3_最终版.cpp',
    },
    { id: 'fh-sys-2', senderId: 'sys', kind: 'system', text: '昨天 11:04' },
    {
      id: 'fh-h2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '计科2401秋课表.png',
    },
    { id: 'fh-sys-3', senderId: 'sys', kind: 'system', text: '今天 18:15' },
    {
      id: 'fh-h3',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '寝室十月电费AA：每人 38.5',
    },
  ],
};

export interface SessionMetaInfo {
  id: ThreadId;
  title: string;
  headerTitle: string;
  defaultTime: string;
  avatar?: string;
  avatarLabel?: string;
  avatarBg?: string;
  isGroup?: boolean;
  /** X光高亮标记 */
  clue?: string;
}

export const SESSION_LIST: readonly SessionMetaInfo[] = [
  {
    id: 'group',
    title: '计科2401班级群',
    headerTitle: '计科2401班级群',
    defaultTime: '21:06',
    isGroup: true,
  },
  {
    id: 'teacher-real',
    title: '王老师（计算机导论）',
    headerTitle: '王老师（计算机导论）',
    defaultTime: '上周四',
    avatar: CONTACTS['teacher-real'].avatar,
    clue: '联系真老师',
  },
  {
    id: 'monitor',
    title: '班长周明',
    headerTitle: '班长周明',
    defaultTime: '昨天',
    avatar: CONTACTS.monitor.avatar,
  },
  {
    id: 'study-rep',
    title: '学委苏晴',
    headerTitle: '学委苏晴',
    defaultTime: '16:14',
    avatar: CONTACTS['study-rep'].avatar,
  },
  {
    id: 'lin-xiao',
    title: '林晓',
    headerTitle: '林晓',
    defaultTime: '20:46',
    avatar: CONTACTS['lin-xiao'].avatar,
  },
  {
    id: 'dorm-group',
    title: '寝室群',
    headerTitle: '寝室群 (4)',
    defaultTime: '20:43',
    avatarLabel: '寝',
    avatarBg: 'linear-gradient(135deg, #4b6584, #2d3e50)',
    isGroup: true,
  },
  {
    id: 'mom',
    title: '妈',
    headerTitle: '妈',
    defaultTime: '周日',
    avatarLabel: CONTACTS.mom.avatarLabel,
    avatarBg: CONTACTS.mom.avatarBg,
  },
  {
    id: 'file-helper',
    title: '文件传输助手',
    headerTitle: '文件传输助手',
    defaultTime: '18:15',
    avatarLabel: CONTACTS['file-helper'].avatarLabel,
    avatarBg: CONTACTS['file-helper'].avatarBg,
  },
];

export interface EvidenceState {
  teacherTextConfirmed: boolean;
  teacherCallConfirmed: boolean;
  monitorConfirmed: boolean;
  studyRepConfirmed: boolean;
  sawDupTeacher: boolean;
  sawFakeProfile: boolean;
  sawPersonalQr: boolean;
  sawFakeSeal: boolean;
}

export type ExposeChannel =
  | 'teacher-and-monitor'
  | 'teacher-call'
  | 'teacher-text'
  | 'monitor'
  | 'study-rep'
  | 'seal-and-qr'
  | 'personal-qr'
  | 'fake-seal'
  | 'dup-teacher'
  | 'fake-profile';

export interface ExposeOption {
  channel: ExposeChannel;
  chipLabel: string;
  sentText: string;
  /** 群内按顺序回应的消息列表 */
  followups: Array<{
    delayMs: number;
    message: ChatMessage;
  }>;
  extraSignal?: 'dup-teacher' | 'personal-qr' | 'fake-profile';
}

/**
 * 按玩家实际完成过的核实途径与查证线索，生成完全贴合上下文的拆穿选项与群内回应。
 * 绝不出现“只问了班长却说问过老师”的台词穿帮。
 */
export function buildExposeOptions(ev: EvidenceState): ExposeOption[] {
  const options: ExposeOption[] = [];
  const teacherConfirmed = ev.teacherTextConfirmed || ev.teacherCallConfirmed;

  if (teacherConfirmed && ev.monitorConfirmed) {
    options.push({
      channel: 'teacher-and-monitor',
      chipLabel: '刚跟真王老师和班长都核实了，这是混进来的假号，别扫！',
      sentText:
        '刚跟真王老师和班长周明都核实过了，老师压根没收教材费，发码这几个号是 20:58 扫码混进群的骗子，大家千万别扫！',
      followups: [
        {
          delayMs: 650,
          message: {
            id: 'real-t-warn',
            senderId: 'teacher-real',
            senderName: '王老师（计算机导论）',
            senderAvatar: CONTACTS['teacher-real'].avatar,
            kind: 'text',
            text: '各位同学千万别转！我从来没在群里收过教材费，刚才有人盗用我的头像和昵称！',
          },
        },
        {
          delayMs: 1200,
          message: {
            id: 'mon-kick',
            senderId: 'monitor',
            senderName: '班长周明',
            senderAvatar: CONTACTS.monitor.avatar,
            kind: 'text',
            text: '核对完入群记录了！我这就把冒牌“王老师”和那俩水军全踢出去，群聊已关闭扫码进群！',
          },
        },
      ],
    });
  } else if (ev.teacherCallConfirmed) {
    options.push({
      channel: 'teacher-call',
      chipLabel: '刚给真王老师打了语音，根本没收这笔费，别扫！',
      sentText:
        '刚给通讯录里的真王老师打了语音电话，老师亲口说没收过教材费！发码的是冒牌号，大家千万别扫！',
      followups: [
        {
          delayMs: 650,
          message: {
            id: 'real-t-warn',
            senderId: 'teacher-real',
            senderName: '王老师（计算机导论）',
            senderAvatar: CONTACTS['teacher-real'].avatar,
            kind: 'text',
            text: '大家别扫！我刚接到语音才知道有人冒充我发收款码，电子讲义免费，没有任何收费！',
          },
        },
        {
          delayMs: 1250,
          message: {
            id: 'mon-kick',
            senderId: 'monitor',
            senderName: '班长周明',
            senderAvatar: CONTACTS.monitor.avatar,
            kind: 'text',
            text: '还好及时核实！我刚查到这仨号是 20:58 扫码混进来的，马上移出群聊并开启进群审批！',
          },
        },
      ],
    });
  } else if (ev.teacherTextConfirmed) {
    options.push({
      channel: 'teacher-text',
      chipLabel: '刚私聊问了真王老师，根本没收这笔费，别扫！',
      sentText:
        '刚找通讯录里的真王老师核实了，老师压根没收教材费！这个发码的号是冒充的骗子，大家千万别扫！',
      followups: [
        {
          delayMs: 650,
          message: {
            id: 'real-t-warn',
            senderId: 'teacher-real',
            senderName: '王老师（计算机导论）',
            senderAvatar: CONTACTS['teacher-real'].avatar,
            kind: 'text',
            text: '各位同学别信！我刚看到私聊才发现群里混进了冒充我的号，这学期不收教材费！',
          },
        },
        {
          delayMs: 1250,
          message: {
            id: 'mon-kick',
            senderId: 'monitor',
            senderName: '班长周明',
            senderAvatar: CONTACTS.monitor.avatar,
            kind: 'text',
            text: '太及时了！我刚查了入群记录，这几个号都是 20:58 扫码混进来的，马上踢出去并开启审批！',
          },
        },
      ],
    });
  }

  if (ev.monitorConfirmed && !teacherConfirmed) {
    options.push({
      channel: 'monitor',
      chipLabel: '刚问过班长周明了，这几个号是 20:58 扫码混进来的，别扫！',
      sentText:
        '刚私聊班长周明核对完入群记录，发码的“王老师”和那俩秒付的号都是 20:58 扫码混进群的假号，大家千万别扫！',
      followups: [
        {
          delayMs: 700,
          message: {
            id: 'mon-kick',
            senderId: 'monitor',
            senderName: '班长周明',
            senderAvatar: CONTACTS.monitor.avatar,
            kind: 'text',
            text: '对！刚翻了后台入群记录，这三个号都是 20:58 扫旧二维码进来的！我这就全踢出去并开启进群审批！',
          },
        },
      ],
    });
  }

  if (ev.studyRepConfirmed) {
    options.push({
      channel: 'study-rep',
      chipLabel: '刚问过学委苏晴了，教务处没发过这笔教材费，别扫！',
      sentText:
        '刚问过学委苏晴了，教务处和学委群根本没发过 268 教材费通知，这门课讲义在学习通免费下，发码的是假号！@班长',
      followups: [
        {
          delayMs: 650,
          message: {
            id: 'sr-confirm-grp',
            senderId: 'study-rep',
            senderName: '学委苏晴',
            senderAvatar: CONTACTS['study-rep'].avatar,
            kind: 'text',
            text: '是的！我刚又核对了教务处通知，压根没有这笔收费，大家千万别扫码！',
          },
        },
        {
          delayMs: 1250,
          message: {
            id: 'mon-kick',
            senderId: 'monitor',
            senderName: '班长周明',
            senderAvatar: CONTACTS.monitor.avatar,
            kind: 'text',
            text: '我刚查入群记录，发码那位和两个已付款的号都是 20:58 扫码混进来的，马上全踢出去！',
          },
        },
      ],
    });
  }

  const hasOfficialVerify = teacherConfirmed || ev.monitorConfirmed || ev.studyRepConfirmed;

  if (!hasOfficialVerify) {
    if (ev.sawFakeSeal && ev.sawPersonalQr) {
      options.push({
        channel: 'seal-and-qr',
        chipLabel: '公章把“大学”刻成了“大字”，收款方还是个人“*辉”，假通知！@班长',
        sentText:
          '等等！这通知公章把“江城大学”刻成了“江城大字”，扫码收款方还是个人账号“*辉”，绝对是骗子伪造的！@班长',
        extraSignal: 'personal-qr',
        followups: [
          {
            delayMs: 700,
            message: {
              id: 'mon-kick',
              senderId: 'monitor',
              senderName: '班长周明',
              senderAvatar: CONTACTS.monitor.avatar,
              kind: 'text',
              text: '卧槽真眼尖！我刚查了入群记录，这仨号都是 20:58 扫码混进来的，马上全踢出去并开启审批！',
            },
          },
        ],
      });
    } else if (ev.sawPersonalQr) {
      options.push({
        channel: 'personal-qr',
        chipLabel: '这二维码收款方是个人“*辉”，不是学校缴费平台，别扫！@班长',
        sentText:
          '等等，大家先别付！这个二维码收款方是个人用户“*辉”，根本不是学校收费，肯定是骗子！@班长',
        extraSignal: 'personal-qr',
        followups: [
          {
            delayMs: 700,
            message: {
              id: 'mon-kick',
              senderId: 'monitor',
              senderName: '班长周明',
              senderAvatar: CONTACTS.monitor.avatar,
              kind: 'text',
              text: '还好你留心看了收款方！我刚查到这仨号是 20:58 扫码混进来的，马上把假号和水军踢出去！',
            },
          },
        ],
      });
    } else if (ev.sawFakeSeal) {
      options.push({
        channel: 'fake-seal',
        chipLabel: '这通知公章把“大学”刻成了“大字”，是假通知！@班长',
        sentText:
          '等等！大家放大看看这个红头文件，公章把“江城大学”刻成了“江城大字”，绝对是伪造的假通知！@班长',
        followups: [
          {
            delayMs: 700,
            message: {
              id: 'mon-kick',
              senderId: 'monitor',
              senderName: '班长周明',
              senderAvatar: CONTACTS.monitor.avatar,
              kind: 'text',
              text: '卧槽真细心！我刚查了入群记录，发码的和那俩水军都是 20:58 扫码混进来的，马上全踢出去！',
            },
          },
        ],
      });
    }

    if (ev.sawDupTeacher) {
      options.push({
        channel: 'dup-teacher',
        chipLabel: '等等，群里怎么有两个王老师？发码这个 20:58 刚进群！@班长',
        sentText: '等等，群成员里怎么有两个王老师？发码的这个号 20:58 才刚扫码进群！@班长',
        extraSignal: 'dup-teacher',
        followups: [
          {
            delayMs: 700,
            message: {
              id: 'mon-kick',
              senderId: 'monitor',
              senderName: '班长周明',
              senderAvatar: CONTACTS.monitor.avatar,
              kind: 'text',
              text: '还好眼尖！我马上把冒牌号和那俩水军踢出去，群聊已开启进群审批！',
            },
          },
        ],
      });
    } else if (ev.sawFakeProfile) {
      options.push({
        channel: 'fake-profile',
        chipLabel: '发码这个“王老师”根本不是好友，20:58 刚扫码进群！@班长',
        sentText:
          '等等，发码这个“王老师”压根不在我好友里，资料显示今天 20:58 才扫码进群、朋友圈全空，是假号！@班长',
        extraSignal: 'fake-profile',
        followups: [
          {
            delayMs: 700,
            message: {
              id: 'mon-kick',
              senderId: 'monitor',
              senderName: '班长周明',
              senderAvatar: CONTACTS.monitor.avatar,
              kind: 'text',
              text: '还好你点开资料看了！我马上把冒牌号和那俩水军移出群聊，并关闭二维码进群！',
            },
          },
        ],
      });
    }
  }

  return options;
}

export function getLastMessagePreview(messages: ChatMessage[], isGroup = false): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (!m) continue;
    if (m.id === 'm-notice') return '王老师：[图片] 教务缴费通知';
    if (m.id === 'm-shill-1') return '刘同学：[图片] 支付成功 ¥268.00';
    if (m.kind === 'system') return m.text ?? '';
    if (m.text) {
      const prefix =
        isGroup && !m.isSelf && m.senderName ? `${m.senderName.replace(/（.*）/, '')}：` : '';
      return `${prefix}${m.text}`;
    }
  }
  return '';
}
