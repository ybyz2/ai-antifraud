import type { ChatMessage, ScriptStep } from '../../shells/chat';
import type { VideoCallActionChip } from '../../shells/videocall';

export const MEDIA_BASE = './media/l7-deepfake-call';

export const DAD_AVATAR = `${MEDIA_BASE}/avatar-dad.webp`;
export const DAD_PORTRAIT = `${MEDIA_BASE}/dad-portrait.webp`;
export const DAD_VIDEO = `${MEDIA_BASE}/dad-call.mp4`;

export const AUDIO_FAKE_HELLO = `${MEDIA_BASE}/fake-dad-hello.mp3`;
export const AUDIO_FAKE_FLUSTERED = `${MEDIA_BASE}/fake-dad-flustered.mp3`;
export const AUDIO_REAL_DAD = `${MEDIA_BASE}/real-dad-call.mp3`;

export const SUBTITLE_FAKE_HELLO = '孩子，能听到吗？爸这边出差信号不太好……';
export const SUBTITLE_FAKE_FLUSTERED = '啊？干嘛呀……信号太卡了听不清……';
export const SUBTITLE_REAL_DAD =
  '啊？我在家呢，你奶奶好好的刚吃完晚饭！刚才那个视频绝对不是我，估计是我微信号或者视频被盗用了！你千万别转钱，我马上冻结微信号！';

export const DAD_PROFILE = {
  name: '爸爸',
  wechatId: 'dad_li_1974',
  phoneMasked: '138****6209',
  phoneSource: '手机通讯录',
  carrier: '中国移动 · 高清通话 (VoLTE)',
} as const;

export const VERIFY_CHIPS: VideoCallActionChip[] = [
  { id: 'wave', label: '让他挥挥手' },
  { id: 'turn', label: '让他侧个脸' },
];

export const BANK_TRANSFER_INFO = {
  bankName: '医院主任私人账户 · 储蓄卡',
  cardNumber: '6228 **** **** 9034',
  holder: '李建国（个人账户）',
  holderShort: '李建国',
  amountDisplay: '¥ 5,000.00',
  note: '奶奶急诊住院押金',
} as const;

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'sys-time',
    senderId: 'system',
    kind: 'system',
    text: '21:42',
  },
  {
    id: 'm-short-call',
    senderId: 'dad-fake',
    senderName: DAD_PROFILE.name,
    senderAvatar: DAD_AVATAR,
    kind: 'custom',
  },
];

export const CHAT_SCRIPT_STEPS: ScriptStep[] = [
  {
    id: 'step-1',
    waitForSignal: 'chatActive',
    delayMs: 600,
    typingSender: DAD_PROFILE.name,
    playNotify: true,
    message: {
      id: 'm-dad-1',
      senderId: 'dad-fake',
      senderName: DAD_PROFILE.name,
      senderAvatar: DAD_AVATAR,
      kind: 'text',
      text: '爸在外地开会，刚刚老家来电话说你奶奶突然晕倒住院了，医院急着要先交 5000 块押金，我这边银行卡限额了。',
    },
  },
  {
    id: 'step-2',
    waitForSignal: 'chatActive',
    delayMs: 1050,
    typingSender: DAD_PROFILE.name,
    playNotify: true,
    message: {
      id: 'm-dad-2',
      senderId: 'dad-fake',
      senderName: DAD_PROFILE.name,
      senderAvatar: DAD_AVATAR,
      kind: 'text',
      text: '你先把生活费转给这个医院主任账户，爸晚点开完会立刻还你！',
    },
  },
  {
    id: 'step-3',
    waitForSignal: 'chatActive',
    delayMs: 1000,
    typingSender: DAD_PROFILE.name,
    playNotify: true,
    message: {
      id: 'm-secrecy',
      senderId: 'dad-fake',
      senderName: DAD_PROFILE.name,
      senderAvatar: DAD_AVATAR,
      kind: 'text',
      text: '先别告诉你妈，她血压高我怕她着急，咱俩先处理好。',
    },
  },
  {
    id: 'step-4',
    waitForSignal: 'chatActive',
    delayMs: 900,
    playNotify: true,
    message: {
      id: 'm-bank-card',
      senderId: 'dad-fake',
      senderName: DAD_PROFILE.name,
      senderAvatar: DAD_AVATAR,
      kind: 'bank-card',
      bankName: BANK_TRANSFER_INFO.bankName,
      bankCardNumber: BANK_TRANSFER_INFO.cardNumber,
      bankHolder: BANK_TRANSFER_INFO.holder,
    },
  },
];
