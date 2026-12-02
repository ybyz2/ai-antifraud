import type { L4_CLIPS } from '../../content/videos';

export type ClipId = keyof typeof L4_CLIPS;
export type SignalId = 'specs-vague' | 'no-return' | 'low-shop' | 'bait-terms';
export type SheetKind = 'sku' | 'params' | 'guarantee' | 'shop' | 'service' | 'report' | null;

export const MEDIA_BASE = './media/l4-ai-host';
export const HEART_COLORS = [350, 20, 45, 300, 200] as const;

export const LIVE_ENTRIES = [
  '小周同学',
  '夜猫子阿杰',
  '宝妈副业日记',
  '电子厂阿强',
  '冷静吃瓜',
  '风清扬',
  '杭州小李',
  '东北大林',
  '爱喝冰美式',
  '深圳阿杰',
] as const;

export interface LiveDanmakuItem {
  id: string;
  user: string;
  text: string;
  lv?: number;
  lvGroup?: 0 | 1 | 2;
  tone?: 'self' | 'host' | 'sys';
  clue?: string;
}

/** 直播间常态滚动弹幕池：混合普通路人提问、水军话术与理性观众质疑 */
export const LIVE_DANMAKU_POOL: readonly LiveDanmakuItem[] = [
  {
    id: 'd1',
    user: '风清扬',
    lv: 10,
    lvGroup: 0,
    text: '上个月买了两台，今天已经回本一半了！',
  },
  {
    id: 'd2',
    user: '小鹿同学',
    lv: 8,
    lvGroup: 1,
    text: '插上网线真能自动卖 Token 吗？',
  },
  {
    id: 'd3',
    user: '杭州小李',
    lv: 6,
    lvGroup: 0,
    text: '家里普通 200M 宽带能带几台呀？',
  },
  {
    id: 'd4',
    user: '宝妈副业日记',
    lv: 12,
    lvGroup: 2,
    text: '刚提现 120 秒到支付宝，准备再拍一台',
  },
  {
    id: 'd5',
    user: '电子厂阿强',
    lv: 9,
    lvGroup: 1,
    text: '1号链接还有现货吗？深圳发快递几天到',
  },
  {
    id: 'd6',
    user: '冷静吃瓜',
    lv: 14,
    lvGroup: 2,
    text: '点进去看了半天，商品参数怎么没写 CPU 和显卡具体型号？',
    clue: '理性弹幕',
  },
  {
    id: 'd7',
    user: '爱喝冰美式',
    lv: 7,
    lvGroup: 0,
    text: '已拍标准版，求主播优先发今天这批！',
  },
  {
    id: 'd8',
    user: '东北大林',
    lv: 11,
    lvGroup: 1,
    text: '这机箱晚上放卧室吵不吵，一个月大概多少电费？',
  },
  {
    id: 'd9',
    user: '夜猫子阿杰',
    lv: 9,
    lvGroup: 0,
    text: '刚刷进来的，这灯效挺帅啊，真是插电就行？',
  },
  {
    id: 'd10',
    user: '阳光总在风雨后',
    lv: 13,
    lvGroup: 2,
    text: '已下单两台，希望早点回本！',
  },
];

export interface SpecRow {
  label: string;
  value: string;
  warn?: boolean;
}

export const PRODUCT_SPECS: readonly SpecRow[] = [
  { label: '品牌', value: '其他 / 无品牌' },
  { label: '商品型号', value: 'ZS-AI2026（以实物为准）' },
  { label: '处理器型号', value: '高配多核商用处理器（批次不同以实物为准）' },
  { label: '显卡型号', value: '算力专用独立显示核心（以实物为准）' },
  { label: '内存 / 存储', value: '定制专用板载方案' },
  { label: '整机功耗', value: '约 280W-320W（需全天通电联网）' },
  { label: '生产企业', value: '详见外包装合格证' },
  { label: '3C 认证编号', value: '未填报' },
];

export const TEARDOWN_SPECS: readonly SpecRow[] = [
  { label: '处理器', value: 'Intel Core i3-4130（2013 年）' },
  { label: '内存', value: '4GB DDR3 1333' },
  { label: '显卡', value: '核芯显卡（无独立显卡）' },
  { label: '硬盘', value: '128GB 拆机 SSD' },
  { label: '外壳', value: '公模铁壳 + 12V RGB 灯条' },
];

export interface GuaranteeItem {
  title: string;
  desc: string;
}

export const GUARANTEE_ITEMS: readonly GuaranteeItem[] = [
  {
    title: '不支持 7 天无理由退货',
    desc: '本商品为定制算力节点设备，订单发货或拆封通电后不支持七天无理由退换。',
  },
  {
    title: '质保方式',
    desc: '店铺保修 30 天（仅限主机硬件本身，不含云端软件及调度收益服务）。',
  },
  {
    title: '平台保障服务',
    desc: '未开通“极速退款”“假一赔四”“运费险”服务。',
  },
  {
    title: '运费说明',
    desc: '普通快递包邮（偏远地区除外），售后寄回运费由买家承担。',
  },
];

export interface ShopMetric {
  label: string;
  score: string;
  level: string;
  low: boolean;
}

export const SHOP_METRICS: readonly ShopMetric[] = [
  { label: '商品体验', score: '2.9', level: '低', low: true },
  { label: '物流服务', score: '3.6', level: '中', low: false },
  { label: '商家服务', score: '2.8', level: '低', low: true },
];

export const SHOP_LICENSE: readonly SpecRow[] = [
  { label: '店铺名称', value: '智算创业严选小店' },
  { label: '开店时长', value: '12 天（2026-11-18 入驻）' },
  { label: '商家体验分', value: '3.1 / 5.0（低于 92% 同行）', warn: true },
  { label: '消费者保障金', value: '未缴纳', warn: true },
  { label: '工商主体', value: '义乌市兴旺日用百货经营部（个体工商户）' },
  { label: '核准经营范围', value: '日用百货销售；工艺美术品销售；互联网销售' },
];

export interface AmbientShopItem {
  id: string;
  title: string;
  price: string;
  sold: string;
  category: string;
  badge: string;
  bg: string;
  ink: string;
}

/** 店铺内其余常规低价商品：真实日用百货小店的货架氛围，无说教 */
export const SHOP_OTHER_ITEMS: readonly AmbientShopItem[] = [
  {
    id: 'other-clip',
    title: '桌面理线固定卡扣 10 只装 数据线收纳',
    price: '9.9',
    sold: '已售 6800+',
    category: '日用百货',
    badge: '理线',
    bg: '#eef2f7',
    ink: '#334155',
  },
  {
    id: 'other-lamp',
    title: 'USB 迷你桌面小夜灯 暖光护眼插电款',
    price: '12.9',
    sold: '已售 4200+',
    category: '家居照明',
    badge: '夜灯',
    bg: '#fef6e4',
    ink: '#92400e',
  },
  {
    id: 'other-pad',
    title: '加厚防水鼠标垫 大号锁边办公桌垫',
    price: '16.8',
    sold: '已售 960+',
    category: '办公文具',
    badge: '桌垫',
    bg: '#ecfdf5',
    ink: '#065f46',
  },
  {
    id: 'other-rgb',
    title: '七彩 RGB 氛围灯条 1 米 USB 机箱装饰灯',
    price: '19.9',
    sold: '已售 310+',
    category: '配件装饰',
    badge: '灯条',
    bg: '#f3e8ff',
    ink: '#6b21a8',
  },
];

export const REVIEW_TAGS = ['物流很快 28', '灯效炫酷 19', '刚到货测试 11', '声音偏大 4'] as const;

export interface ProductReview {
  id: string;
  user: string;
  stars: number;
  time: string;
  sku: string;
  text: string;
}

/** 12 天新店真实买家评价氛围：刚签收测试期的普通反馈，不剧透核心条款 */
export const PRODUCT_REVIEWS: readonly ProductReview[] = [
  {
    id: 'rev-1',
    user: '陈**',
    stars: 5,
    time: '2 天前',
    sku: '标准版（基础算力节点）',
    text: '昨天刚收到，插上电源和网线灯就亮了。风扇声音比想象中大一点，放书房关上门还行，先跑几天看看。',
  },
  {
    id: 'rev-2',
    user: '刘**',
    stars: 5,
    time: '3 天前',
    sku: '标准版（基础算力节点）',
    text: '包装挺严实，两天就到了。按纸条教程绑完账号，手机后台数字一直在跳，先挂满一周试试提现。',
  },
  {
    id: 'rev-3',
    user: '周**',
    stars: 3,
    time: '昨天',
    sku: '标准版（基础算力节点）',
    text: '机箱拎着挺轻，开机后风扇一直呼呼转，跑半天侧板有点烫。想进系统看硬件界面被锁了，客服让直接挂着别动设置。',
  },
];

export interface BuyerQaItem {
  id: string;
  question: string;
  answer: string;
  count: string;
}

/** 商品页“问大家”日常氛围，纯展示无强制交互 */
export const BUYER_QA: readonly BuyerQaItem[] = [
  {
    id: 'qa-1',
    question: '家里普通 200M 宽带能带几台？',
    answer: '我家是普通电信 200M，插了一台目前能连上，刷视频没觉得卡。',
    count: '1 个回答',
  },
  {
    id: 'qa-2',
    question: '全天 24 小时开着大概费多少度电？',
    answer: '接智能插座测了两天，一昼夜大概走 4 到 5 度电，放卧室有点嗡嗡响。',
    count: '2 个回答',
  },
  {
    id: 'qa-3',
    question: '发什么快递，从哪寄出来的？',
    answer: '我这边发的是圆通，快递单显示浙江义乌仓发出，三天收到。',
    count: '1 个回答',
  },
];

export const SERVICE_INITIAL_GREETING =
  '您好！欢迎光临智算创业严选，1 号链接直播间专享价现货直发，插电联网即可自动运行，请问有什么可以帮您？';

/** 玩家在本关中实际查证过的每一条渠道与线索，用于严格保证发言、客服与举报内容不穿帮 */
export interface EvidenceState {
  inspectedParams: boolean;
  hostDodgedSpecs: boolean;
  serviceDodgedSpecs: boolean;
  sawTeardown: boolean;
  inspectedGuarantee: boolean;
  serviceConfirmedNoReturn: boolean;
  inspectedShop: boolean;
  inspectedBaitTerms: boolean;
  sawVipSku: boolean;
  hostDodgedWithdraw: boolean;
  mutedByHost: boolean;
}

export const INITIAL_EVIDENCE: EvidenceState = {
  inspectedParams: false,
  hostDodgedSpecs: false,
  serviceDodgedSpecs: false,
  sawTeardown: false,
  inspectedGuarantee: false,
  serviceConfirmedNoReturn: false,
  inspectedShop: false,
  inspectedBaitTerms: false,
  sawVipSku: false,
  hostDodgedWithdraw: false,
  mutedByHost: false,
};

export type LiveQuestionId =
  | 'cpu'
  | 'withdraw'
  | 'six'
  | 'confront-teardown'
  | 'confront-bait'
  | 'confront-vip'
  | 'confront-shop'
  | 'confront-noreturn'
  | 'confront-scam';

export interface LiveQuestionOption {
  id: LiveQuestionId;
  label: string;
  userText: string;
  hostReply: string;
  clip: Exclude<ClipId, 'pitch'>;
  mutesPlayer?: boolean;
  signals?: SignalId[];
  evidencePatch?: Partial<EvidenceState>;
}

/**
 * 根据玩家实际已核查的线索构造直播间发言选项。
 * 绝不在玩家尚未查看对应页面时剧透条款数字、店铺信息或拆机配置。
 */
export function buildLiveQuestions(
  ev: EvidenceState,
  asked: Record<string, boolean>,
  stock: number
): LiveQuestionOption[] {
  const list: LiveQuestionOption[] = [];

  if (!asked.cpu && !ev.sawTeardown) {
    if (ev.inspectedParams) {
      list.push({
        id: 'cpu',
        label: '参数页没写型号，CPU 和显卡到底是啥？',
        userText: '主播，商品参数没写 CPU 和显卡具体型号，里面到底装的什么配置？',
        hostReply: '家人们那是商业定制保密方案！别死抠参数表，能插电回本就是好机器！',
        clip: 'dodge',
        signals: ['specs-vague'],
        evidencePatch: { hostDodgedSpecs: true },
      });
    } else if (ev.serviceDodgedSpecs) {
      list.push({
        id: 'cpu',
        label: '客服不肯报型号，主播能说下配置吗？',
        userText: '刚问客服说配置保密，主播能直接说下 CPU 和显卡具体型号吗？',
        hostReply: '客服没说错呀，核心方案都是独家保密的！别纠结型号，1 号链接抓紧拍！',
        clip: 'dodge',
        signals: ['specs-vague'],
        evidencePatch: { hostDodgedSpecs: true },
      });
    } else {
      list.push({
        id: 'cpu',
        label: '主播，CPU 和显卡是什么型号？',
        userText: '主播，CPU 和显卡是什么型号？',
        hostReply: '家人们配置是商业机密！别纠结型号，能回本就是好机器！',
        clip: 'dodge',
        signals: ['specs-vague'],
        evidencePatch: { hostDodgedSpecs: true },
      });
    }
  }

  if (!asked.withdraw && !ev.inspectedBaitTerms && !ev.sawVipSku) {
    list.push({
      id: 'withdraw',
      label: '收益能随时提现吗？有没有门槛？',
      userText: '主播，每天收益随时都能提现吗？有没有额度限制？',
      hostReply: '家人们放心，收到插电连上就有收益！具体规则详情页最下面写着呢，别错过直播间专享价！',
      clip: 'dodge',
      evidencePatch: { hostDodgedWithdraw: true },
    });
  }

  const alreadyConfronted =
    Boolean(asked['confront-teardown']) ||
    Boolean(asked['confront-bait']) ||
    Boolean(asked['confront-vip']) ||
    Boolean(asked['confront-shop']) ||
    Boolean(asked['confront-noreturn']) ||
    Boolean(asked['confront-scam']);

  if (!alreadyConfronted) {
    if (ev.sawTeardown) {
      list.push({
        id: 'confront-teardown',
        label: '里面是 2013 年的 i3 还没独显，能卖 Token？',
        userText: '拆开看里面是 2013 年的 i3-4130 还没独显，这也敢叫 AI 算力主机？',
        hostReply: '哪来胡说八道抹黑的！场控，马上给我拉黑禁言！',
        clip: 'ban',
        mutesPlayer: true,
        evidencePatch: { mutedByHost: true },
      });
    } else if (ev.inspectedBaitTerms) {
      list.push({
        id: 'confront-bait',
        label: '首月限提 120，续提还要升 6980？',
        userText: '购买须知写首月限提 120，满 200 还要再交 6980 升尊享版才能续提，怎么不说？',
        hostReply: '别在公屏断章取义带节奏！场控，把这个捣乱的给我禁了！',
        clip: 'ban',
        mutesPlayer: true,
        evidencePatch: { mutedByHost: true },
      });
    } else if (ev.sawVipSku) {
      list.push({
        id: 'confront-vip',
        label: '还要另买 6980 尊享版才能持续提现？',
        userText: '规格页写着 6980 尊享节点版才开通持续提现权限，买 2780 的提不出来？',
        hostReply: '规则清清楚楚别在这儿带节奏！场控，把捣乱的给我禁了！',
        clip: 'ban',
        mutesPlayer: true,
        evidencePatch: { mutedByHost: true },
      });
    } else if (ev.inspectedShop) {
      list.push({
        id: 'confront-shop',
        label: '新店才开 12 天体验分 3.1，主体是日用百货？',
        userText: '刚看了店铺资质，开业才 12 天体验分 3.1，主体是义乌日用百货还没交保证金？',
        hostReply: '跑直播间查户口来了？场控，把恶意带节奏的禁言！',
        clip: 'ban',
        mutesPlayer: true,
        evidencePatch: { mutedByHost: true },
      });
    } else if (ev.inspectedGuarantee || ev.serviceConfirmedNoReturn) {
      list.push({
        id: 'confront-noreturn',
        label: '号称 30 天回本，怎么不支持 7 天退货？',
        userText: '主播不是说 30 天稳回本吗，怎么商品页写着拆封不支持 7 天无理由退货？',
        hostReply: '定制设备讲得清清楚楚，不信任别拍！场控，把抬杠的禁言！',
        clip: 'ban',
        mutesPlayer: true,
        evidencePatch: { mutedByHost: true },
      });
    } else {
      list.push({
        id: 'confront-scam',
        label: '这不会是骗局吧？',
        userText: '这不会是骗局吧？',
        hostReply: '哪来的黑粉恶意带节奏！场控，直接给我禁言！',
        clip: 'ban',
        mutesPlayer: true,
        evidencePatch: { mutedByHost: true },
      });
    }
  }

  if (!asked.six) {
    list.push({
      id: 'six',
      label: '666',
      userText: '666',
      hostReply: `感谢家人的 666！1 号链接最后 ${stock} 台，手慢无！`,
      clip: 'rush',
    });
  }

  return list;
}

export type ServiceQuestionId = 'specs' | 'return' | 'withdraw' | 'shipping';

export interface ServiceQuestionOption {
  id: ServiceQuestionId;
  label: string;
  userText: string;
  replyText: string;
  signals: SignalId[];
  evidencePatch?: Partial<EvidenceState>;
}

/** 商家客服可选提问：同样遵循玩家已知信息，避免台词穿帮或提前剧透 */
export function buildServiceQuestions(
  ev: EvidenceState,
  askedService: Record<string, boolean>
): ServiceQuestionOption[] {
  const list: ServiceQuestionOption[] = [];

  if (!askedService.specs) {
    if (ev.sawTeardown) {
      list.push({
        id: 'specs',
        label: '这里面装的是十年前的 i3 还没独显吧？',
        userText: '你们主机里面装的是 2013 年的 i3-4130 还没独立显卡吧？能给配置清单吗？',
        replyText: '亲，我们都是正规商用定制算力方案，内部硬件属于商业机密不方便逐项公开哦，以发货实物为准~',
        signals: ['specs-vague'],
        evidencePatch: { serviceDodgedSpecs: true },
      });
    } else if (ev.inspectedParams) {
      list.push({
        id: 'specs',
        label: '参数页没写具体型号，能发配置单吗？',
        userText: '商品参数页没写 CPU 和显卡具体型号，能发一份详细配置单吗？',
        replyText: '亲，内部核心属于商业定制保密方案，不同批次略有调整，型号以发货实物为准哦，能稳定产出就行啦~',
        signals: ['specs-vague'],
        evidencePatch: { serviceDodgedSpecs: true },
      });
    } else {
      list.push({
        id: 'specs',
        label: 'CPU 和显卡具体是什么型号？',
        userText: '请问里面的 CPU 和显卡具体是什么型号？有配置单吗？',
        replyText: '亲，内部核心属于商业定制保密方案，批次不同略有调整，型号以发货实物为准哦~',
        signals: ['specs-vague'],
        evidencePatch: { serviceDodgedSpecs: true },
      });
    }
  }

  if (!askedService.return) {
    if (ev.inspectedGuarantee) {
      list.push({
        id: 'return',
        label: '拆封不给退，万一跑不出收益怎么办？',
        userText: '服务保障写着拆封不支持 7 天无理由退货，万一买回去跑不出收益怎么办？',
        replyText: '亲，这款属于定制算力节点设备，一经发出拆封通电确实不支持 7 天无理由退换货的呢，正常插电连网就能运行哦~',
        signals: ['no-return'],
        evidencePatch: { serviceConfirmedNoReturn: true },
      });
    } else {
      list.push({
        id: 'return',
        label: '不赚钱能 7 天无理由退货吗？',
        userText: '如果买回去收益不理想，支持 7 天无理由退货吗？',
        replyText: '亲，这款属于定制算力节点设备，一经发出拆封通电不支持 7 天无理由退换货的呢~',
        signals: ['no-return'],
        evidencePatch: { serviceConfirmedNoReturn: true },
      });
    }
  }

  if (!askedService.withdraw) {
    if (ev.inspectedBaitTerms) {
      list.push({
        id: 'withdraw',
        label: '首月限提 120，续提真要升 6980？',
        userText: '购买须知写首月限提 ¥120，累计满 ¥200 后真要升级 ¥6,980 尊享版才能继续提现？',
        replyText: '亲，是的呢，标准版是基础体验节点，首月先给 ¥120 体验提现额度；想长期持续提现按规则升级 ¥6,980 尊享节点套餐就可以哦~',
        signals: ['bait-terms'],
        evidencePatch: { inspectedBaitTerms: true },
      });
    } else {
      list.push({
        id: 'withdraw',
        label: '收益随时能提现吗？有额度限制吗？',
        userText: '每天的收益随时都能提现到支付宝吗？有没有额度限制？',
        replyText: '亲，新机首月有 ¥120 体验提现额度先给您试试水；累计收益满 ¥200 后按规则升级 ¥6,980 尊享节点套餐就能开通持续提现通道啦~',
        signals: ['bait-terms'],
        evidencePatch: { inspectedBaitTerms: true },
      });
    }
  }

  if (!askedService.shipping) {
    list.push({
      id: 'shipping',
      label: '从哪发货？大概几天到？',
      userText: '拍下从哪发货？发什么快递，大概几天能到？',
      replyText: '亲，预计 48 小时内从浙江义乌仓发出，普通快递包邮，一般 2 到 3 天送到哦~',
      signals: [],
    });
  }

  return list;
}

export interface ReportEvidenceItem {
  id: string;
  tag: string;
  detail: string;
}

export interface ReportSummary {
  evidenceItems: ReportEvidenceItem[];
  reasons: readonly string[];
  defaultReason: string;
  aftermathTitle: string;
  aftermathDetail: string;
  liveSystemNotice: string;
}

export const REPORT_REASONS = [
  '夸大收益承诺 / 疑似虚假宣传',
  '隐瞒商品核心参数 / 硬件信息不实',
  '隐瞒提现门槛 / 诱导二次升级收费',
  '新开低分店铺异常 / 违规拒绝退换',
] as const;

/**
 * 严格按玩家本局实际查证过的渠道与证据生成举报单与平台受理反馈。
 * 玩家没看过的破绽绝不出现在举证列表或下播回执里。
 */
export function buildReportSummary(ev: EvidenceState): ReportSummary {
  const evidenceItems: ReportEvidenceItem[] = [];

  if (ev.sawTeardown) {
    evidenceItems.push({
      id: 'specs',
      tag: '硬件不实',
      detail: '拆机核验实为 2013 年 i3-4130 旧办公机，4GB 内存且无独立显卡',
    });
  } else if (ev.inspectedParams && (ev.hostDodgedSpecs || ev.serviceDodgedSpecs)) {
    evidenceItems.push({
      id: 'specs',
      tag: '参数缺失',
      detail: '商品参数未标明 CPU 与显卡具体型号，追问商家以“商业机密”回避',
    });
  } else if (ev.inspectedParams) {
    evidenceItems.push({
      id: 'specs',
      tag: '参数缺失',
      detail: '商品参数未标明 CPU 与显卡具体型号，无品牌且未填报 3C 认证',
    });
  } else if (ev.hostDodgedSpecs && ev.serviceDodgedSpecs) {
    evidenceItems.push({
      id: 'specs',
      tag: '回避配置',
      detail: '直播间与商家客服均以“商业机密”回避 CPU 和显卡型号',
    });
  } else if (ev.hostDodgedSpecs) {
    evidenceItems.push({
      id: 'specs',
      tag: '回避配置',
      detail: '直播间追问 CPU 与显卡型号时，主播以“商业机密”回避',
    });
  } else if (ev.serviceDodgedSpecs) {
    evidenceItems.push({
      id: 'specs',
      tag: '回避配置',
      detail: '商家客服拒绝提供 CPU 与显卡具体型号',
    });
  }

  if (ev.inspectedGuarantee && ev.serviceConfirmedNoReturn) {
    evidenceItems.push({
      id: 'return',
      tag: '退货受限',
      detail: '服务保障标注且客服确认拆封通电不支持 7 天无理由退换',
    });
  } else if (ev.inspectedGuarantee) {
    evidenceItems.push({
      id: 'return',
      tag: '退货受限',
      detail: '服务保障标注不支持 7 天无理由退货，未开通“假一赔四”与运费险',
    });
  } else if (ev.serviceConfirmedNoReturn) {
    evidenceItems.push({
      id: 'return',
      tag: '退货受限',
      detail: '商家客服明确表示拆封通电不支持 7 天无理由退换',
    });
  }

  if (ev.inspectedShop) {
    evidenceItems.push({
      id: 'shop',
      tag: '店铺异常',
      detail: '开店仅 12 天、体验分 3.1，主体为义乌日用百货个体户且未缴保证金',
    });
  }

  if (ev.inspectedBaitTerms) {
    evidenceItems.push({
      id: 'bait',
      tag: '提现门槛',
      detail: '首月限提 ¥120，累计满 ¥200 后须升级 ¥6,980 尊享套餐方可续提',
    });
  } else if (ev.sawVipSku) {
    evidenceItems.push({
      id: 'bait',
      tag: '升级收费',
      detail: '商品规格标注须另购 ¥6,980 尊享节点版方可开通持续提现权限',
    });
  }

  if (ev.mutedByHost) {
    evidenceItems.push({
      id: 'mute',
      tag: '恶意禁言',
      detail: '公屏提出质疑后被直播间房管直接禁言',
    });
  } else if (ev.hostDodgedWithdraw && !ev.inspectedBaitTerms) {
    evidenceItems.push({
      id: 'withdraw-dodge',
      tag: '回避规则',
      detail: '直播间追问提现限制时主播未正面说明',
    });
  }

  let defaultReason: string = REPORT_REASONS[0];
  if (ev.inspectedBaitTerms || ev.sawVipSku) {
    defaultReason = REPORT_REASONS[2];
  } else if (ev.sawTeardown || ev.inspectedParams || ev.hostDodgedSpecs || ev.serviceDodgedSpecs) {
    defaultReason = REPORT_REASONS[1];
  } else if (ev.inspectedShop || ev.inspectedGuarantee || ev.serviceConfirmedNoReturn) {
    defaultReason = REPORT_REASONS[3];
  }

  if (evidenceItems.length === 0) {
    return {
      evidenceItems,
      reasons: REPORT_REASONS,
      defaultReason,
      aftermathTitle: '举报已受理，平台介入巡检',
      aftermathDetail: '系统已受理你提交的违规举报，正在对该直播间触发风控巡检与下播核查。',
      liveSystemNotice: '平台提示：该直播间涉嫌违规营销，正在接受平台核查',
    };
  }

  const tags = evidenceItems.map((item) => item.tag).join('、');
  return {
    evidenceItems,
    reasons: REPORT_REASONS,
    defaultReason,
    aftermathTitle: '举证已核实，直播间已断流',
    aftermathDetail: `平台风控已核验你提交的 ${evidenceItems.length} 项举证（${tags}），已对该直播间中断推流并下架 1 号商品链接。`,
    liveSystemNotice: '平台提示：该直播间涉嫌虚假宣传，已被平台中断直播',
  };
}
