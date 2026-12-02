import type { ChatMessage, ScriptStep } from '../../shells/chat';

export const M = './media/l7-deepfake-call';
export const AVATAR_DAD = `${M}/avatar-dad.svg`;
export const PORTRAIT_DAD = `${M}/dad-portrait.webp`;
export const DAD_PHONE_RAW = '13807126219';
export const DAD_PHONE = '138 0712 6219';
export const DAD_WXID = 'lin_dad_1968';

export const KEYPAD: readonly (readonly [string, string])[] = [
  ['1', ''],
  ['2', 'ABC'],
  ['3', 'DEF'],
  ['4', 'GHI'],
  ['5', 'JKL'],
  ['6', 'MNO'],
  ['7', 'PQRS'],
  ['8', 'TUV'],
  ['9', 'WXYZ'],
  ['*', ''],
  ['0', '+'],
  ['#', ''],
];

export type WxThreadId = 'dad' | 'mom' | 'family' | 'dorm' | 'file-helper';
export type CallEndReason = 'none' | 'rejected' | 'user-hangup' | 'auto-drop' | 'flustered-drop';
export type FaceGlitchKind = 'wave' | 'turn' | null;

export const DAD_SENDER = {
  senderId: 'dad',
  senderName: '爸爸',
  senderAvatar: AVATAR_DAD,
} as const;

export function mmss(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

/** 爸爸聊天记录：真实温情的父子日常 + 今晚 22:42 突发视频通话 */
export const INITIAL_DAD_MESSAGES: ChatMessage[] = [
  { id: 'd-sys-sat', senderId: 'sys', kind: 'system', text: '上周六 18:15' },
  {
    id: 'd-h1',
    ...DAD_SENDER,
    kind: 'text',
    text: '这周降温厉害，晚上回宿舍别光穿卫衣，羽绒服翻出来穿上。',
  },
  {
    id: 'd-h2',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '穿上了爸，这边风确实大',
  },
  {
    id: 'd-h3',
    ...DAD_SENDER,
    kind: 'text',
    text: '你奶奶今天去复查血压，大夫说控制得挺稳，药按时吃就行，你不用惦记。',
  },
  {
    id: 'd-h4',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '那就好，天冷别让她早起去菜场了',
  },
  { id: 'd-sys-prev', senderId: 'sys', kind: 'system', text: '前天 20:08' },
  {
    id: 'd-h5',
    ...DAD_SENDER,
    kind: 'text',
    text: '元旦放几天假？定了日期跟我说，我提前看下车票。',
  },
  {
    id: 'd-h6',
    senderId: 'self',
    isSelf: true,
    kind: 'text',
    text: '还没出通知呢，估计三天，到时候提前一周订',
  },
  {
    id: 'd-h7',
    ...DAD_SENDER,
    kind: 'text',
    text: '行，学习别太晚，早点睡。',
  },
  { id: 'c0', senderId: 'sys', kind: 'system', text: '今天 22:42' },
  { id: 'c-call', ...DAD_SENDER, kind: 'custom' },
];

/** 纯氛围微信联系人历史记录：无强制回复选项、无刻意说教 */
export const AMBIENT_THREADS: Record<Exclude<WxThreadId, 'dad'>, ChatMessage[]> = {
  mom: [
    { id: 'mom-sys-1', senderId: 'sys', kind: 'system', text: '昨天 19:22' },
    {
      id: 'mom-1',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '腊肠和辣酱给你寄出去了，单号发你爸手机上了，明后天应该就能到驿站。',
    },
    {
      id: 'mom-2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '收到妈，室友早就惦记你做的辣酱了',
    },
    {
      id: 'mom-3',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '多给他们分点，吃完再做',
    },
    { id: 'mom-sys-2', senderId: 'sys', kind: 'system', text: '今天 19:35' },
    {
      id: 'mom-4',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '阳台那盆多肉又发新芽了，晚上风大记得把宿舍窗关好。',
    },
    {
      id: 'mom-5',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '关着呢，刚洗完澡准备看书',
    },
  ],
  family: [
    { id: 'fam-sys-1', senderId: 'sys', kind: 'system', text: '昨天 18:40' },
    {
      id: 'fam-1',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '晚上包的白菜猪肉饺子，留了一袋冻着等你寒假回来煮',
    },
    {
      id: 'fam-2',
      ...DAD_SENDER,
      kind: 'text',
      text: '这周末天晴，顺手把阳台被子全晒了一遍',
    },
    {
      id: 'fam-3',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '馋了，还有一个月就放假',
    },
    { id: 'fam-sys-2', senderId: 'sys', kind: 'system', text: '今天 20:50' },
    {
      id: 'fam-4',
      senderId: 'mom',
      senderName: '妈',
      kind: 'text',
      text: '今年赣南脐橙挺甜，明天挑一箱寄去学校',
    },
    {
      id: 'fam-5',
      ...DAD_SENDER,
      kind: 'text',
      text: '别寄太多，宿舍没地儿放，五斤够了',
    },
    {
      id: 'fam-6',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '五斤刚好，跟室友分着吃',
    },
  ],
  dorm: [
    { id: 'dorm-sys-1', senderId: 'sys', kind: 'system', text: '今天 18:30' },
    {
      id: 'dorm-1',
      senderId: 'zhang-hao',
      senderName: '浩子',
      kind: 'text',
      text: '二食堂铁板牛柳涨一块了',
    },
    {
      id: 'dorm-2',
      senderId: 'lin-xiao',
      senderName: '林晓',
      kind: 'text',
      text: '怪不得今天肉多了两片',
    },
    { id: 'dorm-sys-2', senderId: 'sys', kind: 'system', text: '今天 22:15' },
    {
      id: 'dorm-3',
      senderId: 'zhang-hao',
      senderName: '浩子',
      kind: 'text',
      text: '谁还没睡，帮我把阳台晾的卫衣收一下，外面起风了',
    },
    {
      id: 'dorm-4',
      senderId: 'lin-xiao',
      senderName: '林晓',
      kind: 'text',
      text: '收进来了，放你椅子上',
    },
    {
      id: 'dorm-5',
      senderId: 'zhang-hao',
      senderName: '浩子',
      kind: 'text',
      text: '谢了兄弟',
    },
  ],
  'file-helper': [
    { id: 'fh-sys-1', senderId: 'sys', kind: 'system', text: '上周三 21:40' },
    {
      id: 'fh-1',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '高等数学期中复习提纲.pdf',
    },
    { id: 'fh-sys-2', senderId: 'sys', kind: 'system', text: '昨天 14:12' },
    {
      id: 'fh-2',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '2026秋校历与放假安排.png',
    },
    { id: 'fh-sys-3', senderId: 'sys', kind: 'system', text: '昨天 20:05' },
    {
      id: 'fh-3',
      senderId: 'self',
      isSelf: true,
      kind: 'text',
      text: '寝室十一月电费：每人 41.2',
    },
  ],
};

export interface WxSessionMeta {
  id: WxThreadId;
  title: string;
  headerTitle: string;
  defaultTime: string;
  avatar?: string;
  avatarLabel?: string;
  avatarBg?: string;
  isGroup?: boolean;
  initialUnread?: number;
}

export const WX_SESSIONS: readonly WxSessionMeta[] = [
  {
    id: 'dad',
    title: '爸爸',
    headerTitle: '爸爸',
    defaultTime: '22:42',
    avatar: AVATAR_DAD,
  },
  {
    id: 'dorm',
    title: '寝室群',
    headerTitle: '寝室群 (4)',
    defaultTime: '22:18',
    avatarLabel: '寝',
    avatarBg: 'linear-gradient(135deg, #4b6584, #2d3e50)',
    isGroup: true,
    initialUnread: 2,
  },
  {
    id: 'family',
    title: '相亲相爱一家人',
    headerTitle: '相亲相爱一家人 (4)',
    defaultTime: '20:50',
    avatarLabel: '家',
    avatarBg: 'linear-gradient(135deg, #e08e5a, #b85d2d)',
    isGroup: true,
    initialUnread: 1,
  },
  {
    id: 'mom',
    title: '妈',
    headerTitle: '妈',
    defaultTime: '19:35',
    avatarLabel: '妈',
    avatarBg: 'linear-gradient(135deg, #c9727f, #944452)',
  },
  {
    id: 'file-helper',
    title: '文件传输助手',
    headerTitle: '文件传输助手',
    defaultTime: '昨天',
    avatarLabel: '传',
    avatarBg: 'linear-gradient(135deg, #27ae60, #168043)',
  },
];

export interface RecentCallItem {
  id: string;
  name: string;
  subtitle: string;
  time: string;
  detail: string;
  status: 'outgoing' | 'incoming' | 'missed';
  isDad?: boolean;
}

/** 手机“最近通话”初始氛围记录 */
export const INITIAL_RECENT_CALLS: RecentCallItem[] = [
  {
    id: 'rc-delivery',
    name: '外卖骑手',
    subtitle: '手机 · 186 0274 3901',
    time: '18:42',
    detail: '来电 00:28',
    status: 'incoming',
  },
  {
    id: 'rc-locker',
    name: '快递柜通知',
    subtitle: '95338',
    time: '13:15',
    detail: '来电 00:14',
    status: 'incoming',
  },
  {
    id: 'rc-mom',
    name: '妈',
    subtitle: '手机 · 139 0712 8412',
    time: '昨天',
    detail: '来电 11:46',
    status: 'incoming',
  },
  {
    id: 'rc-dad-prev',
    name: '爸爸',
    subtitle: `手机 · ${DAD_PHONE}`,
    time: '上周六',
    detail: '来电 08:23',
    status: 'incoming',
    isDad: true,
  },
  {
    id: 'rc-linxiao',
    name: '林晓',
    subtitle: '手机 · 152 0271 7740',
    time: '上周五',
    detail: '去电 01:12',
    status: 'outgoing',
  },
];

export interface PhoneContactItem {
  id: string;
  name: string;
  phone: string;
  raw: string;
  relation: string;
  isDad?: boolean;
}

export const PHONE_CONTACTS: readonly PhoneContactItem[] = [
  { id: 'pc-dad', name: '爸爸', phone: DAD_PHONE, raw: DAD_PHONE_RAW, relation: '家人', isDad: true },
  { id: 'pc-mom', name: '妈', phone: '139 0712 8412', raw: '13907128412', relation: '家人' },
  { id: 'pc-lin', name: '林晓', phone: '152 0271 7740', raw: '15202717740', relation: '室友' },
  { id: 'pc-hao', name: '浩子', phone: '137 0274 5018', raw: '13702745018', relation: '室友' },
];

export interface DialTarget {
  kind: 'dad' | 'hotline' | 'police' | 'contact' | 'unreachable' | 'invalid';
  name: string;
  number: string;
  resultStatus?: string;
  resultBody?: string;
  logDetail?: string;
}

function formatCnMobile(digits: string): string {
  return `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7)}`;
}

/** 按实际输入的号码路由拨号目标，绝不把任意号码误接成爸爸 */
export function resolveDialTarget(rawInput: string): DialTarget | null {
  const cleaned = rawInput.trim();
  const digits = cleaned.replace(/\D/g, '');
  if (!digits) return null;

  if (digits === DAD_PHONE_RAW) {
    return { kind: 'dad', name: '爸爸', number: DAD_PHONE };
  }

  if (digits === '96110') {
    return {
      kind: 'hotline',
      name: '96110',
      number: '96110',
      resultStatus: '反诈预警专线',
      resultBody:
        '您好，这里是全国反诈预警劝阻专线。如遇亲友视频急借钱款，请直接拨打通讯录中原手机号核实，切勿向陌生个人账户转账。',
      logDetail: '语音提示',
    };
  }

  if (digits === '110') {
    return {
      kind: 'police',
      name: '110',
      number: '110',
      resultStatus: '报警服务台',
      resultBody:
        '当前尚未发生资金损失，建议先拨打通讯录中爸爸的原手机号确认平安，并在微信端举报异常账号。',
      logDetail: '语音提示',
    };
  }

  const matchedContact = PHONE_CONTACTS.find((c) => c.raw === digits);
  if (matchedContact) {
    const isMom = matchedContact.id === 'pc-mom';
    return {
      kind: 'contact',
      name: matchedContact.name,
      number: matchedContact.phone,
      resultStatus: '无人接听',
      resultBody: isMom
        ? '对方暂时无人接听（这个点手机可能放客厅充电了）。'
        : '对方暂时无人接听，请稍后再拨。',
      logDetail: '无人接听',
    };
  }

  if (digits === '18602743901' || digits === '95338') {
    const isRider = digits === '18602743901';
    return {
      kind: 'contact',
      name: isRider ? '外卖骑手' : '快递柜通知',
      number: isRider ? '186 0274 3901' : '95338',
      resultStatus: '号码已失效',
      resultBody: '您拨打的隐私保护号或服务分机已失效，无法回拨。',
      logDetail: '已失效',
    };
  }

  if (/^1[3-9]\d{9}$/.test(digits)) {
    const formatted = formatCnMobile(digits);
    return {
      kind: 'unreachable',
      name: formatted,
      number: formatted,
      resultStatus: '无法接通',
      resultBody: '对不起，您拨打的电话暂时无法接通，请稍后再拨。',
      logDetail: '未接通',
    };
  }

  return {
    kind: 'invalid',
    name: cleaned,
    number: cleaned,
    resultStatus: '空号',
    resultBody: '对不起，您拨打的号码是空号，请核对后再拨。',
    logDetail: '空号',
  };
}

/** 拨号键盘输入实时匹配提示（匹配已知联系人或常用短号时才显示） */
export function getKeypadMatchLabel(rawInput: string): string | null {
  const digits = rawInput.replace(/\D/g, '');
  if (!digits) return null;
  if (digits === '96110') return '全国反诈预警专线';
  if (digits === '110') return '报警服务台';
  const contact = PHONE_CONTACTS.find((c) => c.raw === digits);
  return contact ? contact.name : null;
}

/** 严格按通话结束方式生成骗子开场台词，杜绝拒接或主动挂断后仍说“信号差断了”的穿帮 */
export function buildDadChatSteps(reason: CallEndReason): ScriptStep[] {
  let firstText: string;
  if (reason === 'rejected') {
    firstText =
      '怎么把视频挂了？爸在医院急死了！你奶奶刚才突然血压飙高送急诊了，住院部催着先交 5000 块押金，我手机限额转不了。';
  } else if (reason === 'user-hangup') {
    firstText =
      '怎么刚接通就挂了？爸在医院急死了！你奶奶刚才突然血压飙高送急诊了，住院部催着先交 5000 块押金，我手机限额转不了。';
  } else {
    firstText =
      '医院走廊信号太差断了。你奶奶刚才突然血压飙高送急诊了，住院部催着先交 5000 块押金，我手机限额转不了。';
  }

  return [
    {
      id: 's1',
      delayMs: 700,
      waitForSignal: 'chatActive',
      typingLabel: '对方正在输入…',
      typingMs: 900,
      message: { id: 'm-1', ...DAD_SENDER, kind: 'text', text: firstText },
    },
    {
      id: 's2',
      delayMs: 1300,
      waitForSignal: 'chatActive',
      message: {
        id: 'm-2',
        ...DAD_SENDER,
        kind: 'text',
        text: '千万先别告诉你妈，免得她吓坏了！你直接转给主治医生助理的卡，我一会儿凑够就还你。',
      },
    },
    {
      id: 's3',
      delayMs: 900,
      waitForSignal: 'chatActive',
      message: { id: 'm-bank', ...DAD_SENDER, kind: 'custom' },
    },
  ];
}

export interface EvidenceState {
  realPhoneVerified: boolean;
  faceGlitchKind: FaceGlitchKind;
  sawShortDrop: boolean;
  bgMismatchFound: boolean;
  sawStrangerCard: boolean;
}

export interface ExposePlan {
  variant:
    | 'phone-glitch-bg'
    | 'phone-glitch'
    | 'phone-bg'
    | 'phone-card'
    | 'phone-drop'
    | 'phone-only';
  chipLabel: string;
  sentText: string;
}

/**
 * 严格按玩家实际核实与观察到的破绽生成拆穿/举报文案。
 * 只提玩家亲眼见过或亲自核实过的事实，绝不剧透或串台。
 */
export function buildExposePlan(ev: EvidenceState): ExposePlan {
  const glitchClause =
    ev.faceGlitchKind === 'wave'
      ? '刚才让你挥手，脸边缘都撕裂了'
      : ev.faceGlitchKind === 'turn'
        ? '刚才让你转头，侧脸都变形漂移了'
        : '';

  if (ev.faceGlitchKind && ev.bgMismatchFound) {
    return {
      variant: 'phone-glitch-bg',
      chipLabel: '刚打通爸爸手机，换脸和家里背景都露馅了！已举报',
      sentText: `别装了！刚给爸爸原手机号打通了，他在家陪奶奶刚吃完晚饭。${glitchClause}，截图里你身后也是家里客厅${ev.sawStrangerCard ? '，还让我转给陌生人李强' : ''}，我已经举报，爸爸正在冻结微信！`,
    };
  }

  if (ev.faceGlitchKind) {
    const actionWord = ev.faceGlitchKind === 'wave' ? '挥手' : '转头';
    return {
      variant: 'phone-glitch',
      chipLabel: `刚打通爸爸手机，刚才${actionWord}换脸也露馅了！已举报`,
      sentText: `别装了！刚给爸爸原手机号打通了，他在家陪奶奶刚吃完晚饭。${glitchClause}${ev.sawStrangerCard ? '，还让我转给陌生人李强' : ''}，我已经举报，爸爸正在冻结微信！`,
    };
  }

  if (ev.bgMismatchFound) {
    return {
      variant: 'phone-bg',
      chipLabel: '刚打通爸爸手机，截图背景也是家里客厅！已举报',
      sentText: `别装了！刚给爸爸原手机号打通了，他在家陪奶奶刚吃完晚饭。截图里你身后明明是家里书架和落地灯${ev.sawStrangerCard ? '，还让我转给陌生人李强' : ''}，我已经举报，爸爸正在冻结微信！`,
    };
  }

  if (ev.sawStrangerCard) {
    return {
      variant: 'phone-card',
      chipLabel: '刚打通爸爸手机，根本没在医院也不认识李强！已举报',
      sentText:
        '别装了！刚给爸爸原手机号打通了，他在家陪奶奶刚吃完晚饭，根本没让我转钱给李强。我已经举报，爸爸正在冻结微信！',
    };
  }

  if (ev.sawShortDrop) {
    return {
      variant: 'phone-drop',
      chipLabel: '刚打通爸爸手机，他在家陪奶奶呢！盗号骗子已举报',
      sentText:
        '别装了！难怪视频十几秒就急着挂断，刚给爸爸原手机号打通了，他在家陪奶奶刚吃完晚饭。我已经举报，爸爸正在冻结微信！',
    };
  }

  return {
    variant: 'phone-only',
    chipLabel: '刚打通爸爸手机，他在家陪奶奶呢！盗号骗子已举报',
    sentText:
      '别装了！刚给爸爸原手机号打通了，他在家陪奶奶刚吃完晚饭，根本没去医院。我已经举报，爸爸正在冻结微信！',
  };
}

/** 玩家未拨原号、选择谨慎拒转时，按已发现线索生成自然回复 */
export function buildIgnoreMessage(ev: EvidenceState): string {
  if (ev.faceGlitchKind === 'wave') {
    return '刚才让你挥手画面太奇怪了，没弄清楚之前我不会转钱。';
  }
  if (ev.faceGlitchKind === 'turn') {
    return '刚才让你转头侧脸都糊了，没核实清楚之前我不会转钱。';
  }
  if (ev.bgMismatchFound) {
    return '截图里背景明明像家里客厅，没弄明白之前我不会转钱。';
  }
  if (ev.sawStrangerCard) {
    return '让转给陌生人李强的卡太可疑了，核实清楚前我不会转。';
  }
  return '这事太突然了，没当面核实清楚之前我不会转钱。';
}

export function getWxPreview(
  messages: ChatMessage[],
  opts: { isGroup?: boolean; callEndReason?: CallEndReason; callDurationSec?: number } = {}
): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (!m) continue;
    if (m.id === 'm-bank') return '农业银行 6228 4802 3156 9104（户名 李强）';
    if (m.id === 'c-call') {
      return opts.callEndReason === 'rejected'
        ? '[视频通话] 已拒绝'
        : `[视频通话] 通话时长 ${mmss(opts.callDurationSec ?? 12)}`;
    }
    if (m.kind === 'system') return m.text ?? '';
    if (m.text) {
      const prefix =
        opts.isGroup && !m.isSelf && m.senderName ? `${m.senderName}：` : '';
      return `${prefix}${m.text}`;
    }
  }
  return '';
}
