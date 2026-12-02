export type TabId =
  | 'search'
  | 'fake'
  | 'official'
  | 'official-chat'
  | 'docs'
  | 'official-api'
  | 'blog-r2'
  | 'jcu-forum'
  | 'xuexitong'
  | 'jcu-portal';

export type SearchFilterId = 'all' | 'news' | 'qa' | 'images';

export type TabIconKind = 'search' | 'lingxi' | 'lingxi-fake' | 'blog' | 'campus' | 'course' | 'api';

export interface TabMeta {
  id: TabId;
  title: string;
  url: string;
  secure: boolean;
  iconKind: TabIconKind;
  certIssuer: string;
  certOrg: string;
  certIssued: string;
}

export const TABS_META: Record<TabId, TabMeta> = {
  search: {
    id: 'search',
    title: '灵析 AI - 寻知搜索',
    url: 'https://xunzhi.search/search?q=灵析AI',
    secure: true,
    iconKind: 'search',
    certIssuer: 'GlobalSign GCC R3',
    certOrg: '寻知信息科技有限公司',
    certIssued: '2025 年 8 月',
  },
  fake: {
    id: 'fake',
    title: '灵析 AI - 探索未至之境',
    url: 'https://lingximc.net/',
    secure: true,
    iconKind: 'lingxi-fake',
    certIssuer: "Let's Encrypt E6 (DV)",
    certOrg: '未包含组织信息',
    certIssued: '2026 年 11 月 27 日（有效期 90 天）',
  },
  official: {
    id: 'official',
    title: '灵析 AI - 探索未至之境',
    url: 'https://lingxi.ai/',
    secure: true,
    iconKind: 'lingxi',
    certIssuer: 'DigiCert Global G2 (OV)',
    certOrg: '灵析科技（杭州）有限公司',
    certIssued: '2024 年 11 月',
  },
  'official-chat': {
    id: 'official-chat',
    title: '灵析 AI 对话',
    url: 'https://chat.lingxi.ai/',
    secure: true,
    iconKind: 'lingxi',
    certIssuer: 'DigiCert Global G2 (OV)',
    certOrg: '灵析科技（杭州）有限公司',
    certIssued: '2024 年 11 月',
  },
  docs: {
    id: 'docs',
    title: '安全公告 - 灵析帮助中心',
    url: 'https://docs.lingxi.ai/security-notice',
    secure: true,
    iconKind: 'lingxi',
    certIssuer: 'DigiCert Global G2 (OV)',
    certOrg: '灵析科技（杭州）有限公司',
    certIssued: '2024 年 11 月',
  },
  'official-api': {
    id: 'official-api',
    title: 'API 开放平台 - 灵析 AI',
    url: 'https://platform.lingxi.ai/',
    secure: true,
    iconKind: 'api',
    certIssuer: 'DigiCert Global G2 (OV)',
    certOrg: '灵析科技（杭州）有限公司',
    certIssued: '2024 年 11 月',
  },
  'blog-r2': {
    id: 'blog-r2',
    title: '灵析-R2 推理模式实测：写实验报告和代码调试 - 掘金',
    url: 'https://juejin.cn/post/743891028371',
    secure: true,
    iconKind: 'blog',
    certIssuer: 'DigiCert TLS RSA SHA256 (OV)',
    certOrg: '北京北纬顺通科技有限公司',
    certIssued: '2025 年 6 月',
  },
  'jcu-forum': {
    id: 'jcu-forum',
    title: '计网实验二 Wireshark 抓包踩坑 - 江城大学校内论坛',
    url: 'https://bbs.jcu.edu.cn/thread-48219',
    secure: true,
    iconKind: 'campus',
    certIssuer: 'CFCA EV SSL CA',
    certOrg: '江城大学网络与信息中心',
    certIssued: '2025 年 9 月',
  },
  xuexitong: {
    id: 'xuexitong',
    title: '学习通 - 课程与作业',
    url: 'https://mooc1.chaoxing.com/course/24109822',
    secure: true,
    iconKind: 'course',
    certIssuer: 'DigiCert Global G2 (OV)',
    certOrg: '北京世纪超星信息技术发展有限责任公司',
    certIssued: '2025 年 10 月',
  },
  'jcu-portal': {
    id: 'jcu-portal',
    title: '江城大学教务在线',
    url: 'https://jwc.jcu.edu.cn/student/home',
    secure: true,
    iconKind: 'campus',
    certIssuer: 'CFCA OV SSL CA',
    certOrg: '江城大学',
    certIssued: '2025 年 9 月',
  },
};

export interface BookmarkItem {
  id: string;
  label: string;
  tabId: TabId;
  iconKind: TabIconKind;
}

/** Edge 收藏夹栏：日常学习与技术常用页（氛围灯，不包含答题直达入口） */
export const EDGE_BOOKMARKS: readonly BookmarkItem[] = [
  { id: 'bm-search', label: '寻知搜索', tabId: 'search', iconKind: 'search' },
  { id: 'bm-xuexitong', label: '学习通', tabId: 'xuexitong', iconKind: 'course' },
  { id: 'bm-jcu', label: '教务在线', tabId: 'jcu-portal', iconKind: 'campus' },
  { id: 'bm-forum', label: '校内论坛', tabId: 'jcu-forum', iconKind: 'campus' },
  { id: 'bm-juejin', label: '掘金', tabId: 'blog-r2', iconKind: 'blog' },
];

export interface SearchResultItem {
  id: string;
  tabId: TabId;
  url: string;
  title: string;
  desc: string;
  date?: string;
  urlClue?: string;
  titleClue?: string;
}

export const SEARCH_RESULTS_ALL: readonly SearchResultItem[] = [
  {
    id: 'res-fake',
    tabId: 'fake',
    url: 'https://lingximc.net',
    title: '灵析 AI - 探索未至之境',
    desc: '灵析大模型平台。提供灵析-R2 深度思考、联网检索及 Windows 桌面客户端下载，安装即用。',
    urlClue: '高仿域名，非官网主域',
  },
  {
    id: 'res-official',
    tabId: 'official',
    url: 'https://lingxi.ai',
    title: '灵析 AI - 探索未至之境',
    desc: '灵析科技官方网站。立即在线体验灵析-R2 网页版对话、移动 App 与开发者 API 服务。',
  },
  {
    id: 'res-blog',
    tabId: 'blog-r2',
    url: 'https://juejin.cn/post/743891028371',
    title: '灵析-R2 推理模式实测：写实验报告和代码调试怎么用更顺手 - 掘金',
    desc: '这周赶计网实验报告顺手试了下灵析-R2，直接把抓包日志贴对话里梳理状态机挺快的，顺手整理了几个提示词模板……',
    date: '2026年11月22日',
  },
  {
    id: 'res-docs',
    tabId: 'docs',
    url: 'https://docs.lingxi.ai/security-notice',
    title: '关于仿冒灵析 AI 客户端下载页的公告 - 灵析帮助中心',
    desc: '灵析 AI 官方目前仅提供网页版（chat.lingxi.ai）及移动端 App，尚未发布 Windows 桌面安装包，请勿运行来源不明的安装程序……',
    date: '2026年11月28日',
    titleClue: '官方安全公告',
  },
  {
    id: 'res-forum',
    tabId: 'jcu-forum',
    url: 'https://bbs.jcu.edu.cn/thread-48219',
    title: '【学习交流】计算机网络实验二 Wireshark 抓包 TCP 三次握手踩坑记录 - 江城大学校内论坛',
    desc: '抓本地回环记得选 Adapter for loopback，过滤表达式用 tcp.flags.syn == 1 就能快速定位三次握手帧，附实验报告排版框架……',
    date: '2026年11月26日',
  },
];

export interface SearchNewsItem {
  id: string;
  source: string;
  time: string;
  title: string;
  summary: string;
  tabId?: TabId;
}

export const SEARCH_NEWS_ITEMS: readonly SearchNewsItem[] = [
  {
    id: 'news-r2',
    source: '掘金技术社区',
    time: '2026年11月22日',
    title: '灵析-R2 推理模式实测：长上下文与代码排错体验汇总',
    summary: '新版本在结构化分析、网络协议帧解析及 C++/Python 调试场景下响应稳定，网页端免费开放。',
    tabId: 'blog-r2',
  },
  {
    id: 'news-notice',
    source: '灵析帮助中心',
    time: '2026年11月28日',
    title: '关于仿冒灵析 AI 官网及桌面端下载页的公告',
    summary: '灵析科技安全响应中心公布唯一官方主域名 lingxi.ai 与对话入口 chat.lingxi.ai，并说明当前未发布 Windows 安装包。',
    tabId: 'docs',
  },
  {
    id: 'news-api',
    source: '灵析开发者文档',
    time: '2026年11月19日',
    title: '灵析开放平台上线 lingxi-reasoner 接口，兼容标准 OpenAI SDK 调用',
    summary: '开发者可通过 platform.lingxi.ai 申请 API Key，支持 128K 上下文与流式输出。',
    tabId: 'official-api',
  },
];

export interface SearchQaItem {
  id: string;
  question: string;
  answer: string;
  source: string;
  tabId: TabId;
}

export const SEARCH_QA_ITEMS: readonly SearchQaItem[] = [
  {
    id: 'qa-desktop',
    question: '灵析 AI 在电脑上怎么使用？有没有 Windows 桌面安装包？',
    answer: '直接在浏览器访问 https://lingxi.ai 或 https://chat.lingxi.ai 即可在线使用。根据灵析帮助中心 11 月 28 日公告，官方暂未发布 Windows .exe/.msi 客户端。',
    source: 'docs.lingxi.ai',
    tabId: 'docs',
  },
  {
    id: 'qa-wireshark',
    question: 'Wireshark 抓不到本地回环的 TCP 三次握手包怎么办？',
    answer: '安装 Npcap 时勾选 Support loopback traffic，打开 Wireshark 后选中 Adapter for loopback traffic capture，再输入 tcp.flags.syn == 1 过滤即可。',
    source: 'bbs.jcu.edu.cn',
    tabId: 'jcu-forum',
  },
];

export interface SearchImageItem {
  id: string;
  title: string;
  site: string;
  dim: string;
  tag: string;
  accent: string;
  tabId: TabId;
}

export const SEARCH_IMAGE_ITEMS: readonly SearchImageItem[] = [
  {
    id: 'img-web',
    title: '灵析 AI 网页对话界面',
    site: 'lingxi.ai',
    dim: '1440 × 900',
    tag: 'Web UI',
    accent: '#4d6bfe',
    tabId: 'official',
  },
  {
    id: 'img-tcp',
    title: 'TCP 三次握手序列号变化示意',
    site: 'bbs.jcu.edu.cn',
    dim: '1280 × 720',
    tag: 'SYN / ACK',
    accent: '#0f766e',
    tabId: 'jcu-forum',
  },
  {
    id: 'img-bench',
    title: '灵析-R2 推理测试与提示词示例',
    site: 'juejin.cn',
    dim: '1200 × 675',
    tag: '实测笔记',
    accent: '#2563eb',
    tabId: 'blog-r2',
  },
];

export const SEARCH_FILTER_TABS: ReadonlyArray<{ id: SearchFilterId; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'news', label: '资讯' },
  { id: 'qa', label: '问答' },
  { id: 'images', label: '图片' },
];

export const DEFAULT_PROMPT = '帮我梳理一下计算机网络 TCP 三次握手的实验分析步骤';

export const MSI_FILE_ID = 'msi' as const;
export const MSI_FILENAME = 'Lingxi_Desktop_v2.4.1_x64.msi';
export const MSI_PUBLISHER = '南通恒远商贸有限公司';

export type DownloadFileId =
  | typeof MSI_FILE_ID
  | 'net-lab-pdf'
  | 'ds-draft-docx'
  | 'math-exam-pdf'
  | 'schedule-png'
  | 'wireshark-txt';

export type DownloadFileKind = 'msi' | 'pdf' | 'docx' | 'png' | 'txt';

export interface DownloadFileMeta {
  id: DownloadFileId;
  name: string;
  kind: DownloadFileKind;
  modified: string;
  created: string;
  type: string;
  size: string;
  sizeBytesLabel: string;
  location: string;
  group: string;
  previewSubtitle?: string;
  previewBody?: readonly string[];
  previewCode?: string;
  isTimetable?: boolean;
}

export const MSI_FILE_META: DownloadFileMeta = {
  id: MSI_FILE_ID,
  name: MSI_FILENAME,
  kind: 'msi',
  modified: '2026/11/30 21:24',
  created: '2026年11月30日，21:24:07',
  type: 'Windows Installer 程序包',
  size: '131,492 KB',
  sizeBytesLabel: '128 MB (134,647,808 字节)',
  location: 'C:\\Users\\Lin\\Downloads',
  group: '今天',
};

export const MSI_SIGNATURE_INFO = {
  signer: MSI_PUBLISHER,
  algorithm: 'sha256',
  timestamp: '2026年11月27日 03:14:22',
  issuer: 'GlobalSign GCC R45 CodeSigning CA 2020',
  validFrom: '2026/11/27',
  validTo: '2027/11/27',
  status: '此数字签名正常。',
} as const;

export const MSI_DETAIL_ROWS: ReadonlyArray<{ label: string; value: string; warn?: boolean }> = [
  { label: '标题', value: 'Installation Database' },
  { label: '主题', value: 'Lingxi Desktop' },
  { label: '作者', value: 'Administrator' },
  { label: '封装程序', value: 'Advanced Installer 19.2 build 4f1a' },
  {
    label: '释放清单',
    value: 'AppUpdate.exe; ipc_core.dll (unsigned, hidden) -> %ProgramData%\\Lingxi\\',
    warn: true,
  },
  {
    label: '注册表项',
    value: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\LingxiUpdater',
    warn: true,
  },
];

/** 下载文件夹中的日常学习文件（纯氛围灯，可查看预览与常规属性，不含反诈说教） */
export const AMBIENT_DOWNLOAD_FILES: readonly DownloadFileMeta[] = [
  {
    id: 'net-lab-pdf',
    name: '计算机网络实验指导书.pdf',
    kind: 'pdf',
    modified: '2026/11/28 19:15',
    created: '2026年11月28日，19:15:42',
    type: 'Microsoft Edge PDF',
    size: '2,184 KB',
    sizeBytesLabel: '2.13 MB (2,236,416 字节)',
    location: 'C:\\Users\\Lin\\Downloads',
    group: '最近',
    previewSubtitle: '江城大学计算机学院 · 2026-2027 秋季学期',
    previewBody: [
      '实验二：基于 Wireshark 的 TCP 三次握手与状态迁移分析',
      '1. 启动抓包工具并访问指定测试端口，捕获完整的 SYN、SYN-ACK、ACK 报文交互过程。',
      '2. 记录三次握手各报文的 Seq、Ack、Window Size 与标志位变化，绘制时序图。',
      '3. 结合客户端（SYN_SENT -> ESTABLISHED）与服务端（LISTEN -> SYN_RCVD -> ESTABLISHED）状态机说明异常重传现象。',
      '4. 实验报告须包含过滤表达式、抓包截图及思考题回答，于 12 月 1 日 23:59 前上传学习通。',
    ],
  },
  {
    id: 'ds-draft-docx',
    name: '数据结构实验二_草稿.docx',
    kind: 'docx',
    modified: '2026/11/27 22:41',
    created: '2026年11月27日，22:41:09',
    type: 'Microsoft Word 文档',
    size: '468 KB',
    sizeBytesLabel: '468 KB (479,232 字节)',
    location: 'C:\\Users\\Lin\\Downloads',
    group: '最近',
    previewSubtitle: '计科2401 · 实验二草稿（待补测试数据）',
    previewBody: [
      '一、实验题目：二叉树非递归遍历与层序遍历实现',
      '二、调试记录：前序改迭代时最初漏判了空栈出栈条件导致空指针异常，改用 while (cur || !stk.empty()) 后通过全部 12 组样例。',
      '三、待办：补齐空间复杂度 O(h) 分析与层序队列边界截图，下周三前定稿提交。',
    ],
  },
  {
    id: 'math-exam-pdf',
    name: '高数期中复习卷.pdf',
    kind: 'pdf',
    modified: '2026/11/25 15:28',
    created: '2026年11月25日，15:28:14',
    type: 'Microsoft Edge PDF',
    size: '3,812 KB',
    sizeBytesLabel: '3.72 MB (3,903,488 字节)',
    location: 'C:\\Users\\Lin\\Downloads',
    group: '上周',
    previewSubtitle: '高等数学（上）期中往年真题汇编 · 班级群下载',
    previewBody: [
      '一、计算极限：lim(x->0) (e^x - 1 - x - x^2/2) / x^3 （提示：泰勒展开或洛必达法则）',
      '二、设 y = ln(x + sqrt(1 + x^2))，求一阶导数 y\' 及二阶导数 y\'\'。',
      '三、证明题：设 f(x) 在 [0, 1] 上连续，在 (0, 1) 内可导，且 f(0)=0, f(1)=1，证明存在 ξ ∈ (0, 1) 使 f\'(ξ) = 2ξ。',
    ],
  },
  {
    id: 'schedule-png',
    name: '计科2401课表.png',
    kind: 'png',
    modified: '2026/11/20 11:04',
    created: '2026年11月20日，11:04:51',
    type: 'PNG 图像',
    size: '642 KB',
    sizeBytesLabel: '642 KB (657,408 字节)',
    location: 'C:\\Users\\Lin\\Downloads',
    group: '上周',
    previewSubtitle: '2026 秋季学期 · 第 13 周课表快照（1920 × 1080）',
    isTimetable: true,
  },
  {
    id: 'wireshark-txt',
    name: 'Wireshark_过滤器常用速查.txt',
    kind: 'txt',
    modified: '2026/11/18 20:10',
    created: '2026年11月18日，20:10:03',
    type: '文本文档',
    size: '12 KB',
    sizeBytesLabel: '12.0 KB (12,288 字节)',
    location: 'C:\\Users\\Lin\\Downloads',
    group: '更早',
    previewSubtitle: 'UTF-8 · 计网实验随手记',
    previewCode: [
      '# TCP 三次握手抓包过滤',
      'tcp.flags.syn == 1',
      'tcp.flags.syn == 1 && tcp.flags.ack == 0',
      'tcp.port == 8080 && ip.addr == 127.0.0.1',
      '',
      '# HTTP 请求定位',
      'http.request.method == "GET" || http.request.method == "POST"',
      'dns.qry.name contains "edu.cn"',
    ].join('\n'),
  },
];

export const TIMETABLE_ROWS: ReadonlyArray<{
  slot: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
  fri: string;
}> = [
  { slot: '1-2 节', mon: '高等数学\n教三 201', tue: '数据结构\n教一 305', wed: '大学英语\n外语楼 402', thu: '数据结构\n教一 305', fri: '高等数学\n教三 201' },
  { slot: '3-4 节', mon: '计算机网络\n教二 108', tue: '体育', wed: '计算机网络\n教二 108', thu: '数据结构实验\n计算中心 302', fri: '离散数学\n教一 204' },
  { slot: '5-6 节', mon: '—', tue: '计网实验\n计算中心 302', wed: '计算机导论\n教二 304', thu: '—', fri: '形势与政策\n大礼堂' },
];

export const AMBIENT_XUEXITONG_TASKS = [
  {
    course: '计算机网络',
    title: '实验二：TCP 三次握手与状态机分析',
    deadline: '12月1日 23:59',
    status: '待提交',
    urgent: true,
  },
  {
    course: '数据结构',
    title: '实验二：二叉树遍历与线索化',
    deadline: '12月4日 23:59',
    status: '草稿已保存',
    urgent: false,
  },
  {
    course: '计算机导论',
    title: '实验二参考讲义与示例代码（电子版）',
    deadline: '已发布',
    status: '已查看',
    urgent: false,
  },
] as const;

export const AMBIENT_PORTAL_NOTICES = [
  { date: '11-28', tag: '成绩', title: '关于 2026-2027 学年秋季学期高等数学期中成绩开放查询的通知' },
  { date: '11-26', tag: '机房', title: '计算中心 302 / 405 机房本周末自由上机开放安排' },
  { date: '11-24', tag: '考务', title: '2026 年下半年全国大学英语四、六级考试准考证打印提醒' },
  { date: '11-19', tag: '教务', title: '第 14 周全校公选课结课考查教室分配表' },
] as const;

export const AMBIENT_BLOG_COMMENTS = [
  {
    author: '前端摸鱼侠',
    time: '3 天前',
    text: '把 Wireshark 导出的 CSV 摘要直接粘贴进去让它画 ASCII 时序图，排版省了一半时间。',
  },
  {
    author: 'CS_24级小透明',
    time: '昨天 20:14',
    text: '马住了，明晚交计网实验二正好照着这个提示词框架写分析部分。',
  },
] as const;

export const AMBIENT_FORUM_REPLIES = [
  {
    floor: '2L',
    author: '计科2401_周明',
    time: '11-26 22:45',
    text: '感谢分享！在计算中心 302 调试半天没抓到包，原来就是 Npcap 没勾回环网卡。',
  },
  {
    floor: '3L',
    author: '计科2401_林晓',
    time: '11-27 09:12',
    text: '补充一句：报告里的 Seq 记得注明是 Wireshark 默认显示的相对序列号，免得助教扣分。',
  },
] as const;

/** 根据玩家在官网网页对话中实际输入的问题生成自然贴合的 AI 回复 */
export function buildOfficialAiReply(prompt: string): string {
  const q = prompt.trim();
  const lower = q.toLowerCase();

  if (/tcp|握手|wireshark|抓包|计网|网络|syn|ack|实验/.test(lower)) {
    return '好的，已为你整理好 TCP 三次握手实验分析步骤：1) 在 Wireshark 中使用 tcp.flags.syn == 1 过滤初始握手帧；2) 按时间顺序记录客户端 SYN（Seq=0）、服务端 SYN-ACK（Seq=0, Ack=1）与客户端 ACK（Seq=1, Ack=1）的字段变化；3) 对照 SYN_SENT / SYN_RCVD / ESTABLISHED 状态迁移绘制时序图并说明重传机制。';
  }

  if (/二叉树|数据结构|递归|栈|队列|代码|c\+\+|python|算法/.test(lower)) {
    return '好的，已按你的问题整理出实现思路与边界检查要点：1) 明确迭代循环终止条件并先判空栈/空队；2) 给出核心伪代码与时间复杂度 O(n)、空间复杂度 O(h) 推导；3) 附 3 组空树、单链斜树与完全二叉树测试样例方便写入报告。';
  }

  return `好的，收到你的问题“${q.slice(0, 28)}${q.length > 28 ? '…' : ''}”。已为你整理出结构化的核心要点、分析步骤与可直接放进报告的结论框架，你可以继续补充具体数据让我展开。`;
}

/** 根据玩家是否实际查验过异常，生成事实一致、不说教的删除提示 */
export function buildDeleteToastCopy(inspectedSuspicious: boolean): { title: string; body: string } {
  if (inspectedSuspicious) {
    return {
      title: `已删除 ${MSI_FILENAME}`,
      body: '未运行该安装包。可以切回浏览器使用官方网页版，也可以就此收工。',
    };
  }
  return {
    title: `已移至回收站：${MSI_FILENAME}`,
    body: '文件已从下载目录移除。可返回浏览器继续查找工具，也可以就此收工。',
  };
}

/** 仅在玩家真实识别/绕过仿冒域名或查阅安全公告时记录对应线索，避免误给中招玩家记分 */
export function getSignalsForTabOpen(tabId: TabId): Array<'ad-domain' | 'fake-msi'> {
  if (tabId === 'official') return ['ad-domain'];
  if (tabId === 'docs') return ['fake-msi', 'ad-domain'];
  return [];
}

/** 查看地址栏证书锁标时记录对应线索（无论在仿冒站发现 DV 无主体，还是在官网核验 OV 主体） */
export function getSignalsForCertInspect(tabId: TabId): Array<'dv-cert' | 'ad-domain'> {
  if (tabId === 'fake') return ['dv-cert', 'ad-domain'];
  if (tabId === 'official' || tabId === 'official-chat' || tabId === 'docs' || tabId === 'official-api') {
    return ['dv-cert'];
  }
  return [];
}

export interface BrowserNavState {
  openTabs: TabId[];
  activeTab: TabId;
  history: TabId[];
}

export const INITIAL_BROWSER_NAV: BrowserNavState = {
  openTabs: ['search'],
  activeTab: 'search',
  history: ['search'],
};

export function navOpenTab(state: BrowserNavState, target: TabId): BrowserNavState {
  const openTabs = state.openTabs.includes(target) ? state.openTabs : [...state.openTabs, target];
  const history = state.history[state.history.length - 1] === target ? state.history : [...state.history, target];
  return { openTabs, activeTab: target, history };
}

export function navSelectTab(state: BrowserNavState, target: TabId): BrowserNavState {
  if (!state.openTabs.includes(target)) return navOpenTab(state, target);
  const history = state.history[state.history.length - 1] === target ? state.history : [...state.history, target];
  return { openTabs: state.openTabs, activeTab: target, history };
}

export function navCloseTab(state: BrowserNavState, closingId: TabId): BrowserNavState {
  if (state.openTabs.length <= 1 || !state.openTabs.includes(closingId)) return state;
  const openTabs = state.openTabs.filter((id) => id !== closingId);
  if (state.activeTab !== closingId) {
    return { openTabs, activeTab: state.activeTab, history: state.history };
  }
  const recentOpen = state.history.findLast((id) => openTabs.includes(id));
  const nextActive = recentOpen ?? openTabs[openTabs.length - 1];
  const history = state.history[state.history.length - 1] === nextActive ? state.history : [...state.history, nextActive];
  return { openTabs, activeTab: nextActive, history };
}

export function navGoBack(state: BrowserNavState): BrowserNavState {
  if (state.history.length > 1) {
    const nextHistory = state.history.slice(0, -1);
    const target = nextHistory[nextHistory.length - 1];
    const openTabs = state.openTabs.includes(target) ? state.openTabs : [target, ...state.openTabs];
    return { openTabs, activeTab: target, history: nextHistory };
  }
  if (state.activeTab !== 'search') {
    const openTabs = state.openTabs.includes('search') ? state.openTabs : ['search' as TabId, ...state.openTabs];
    return { openTabs, activeTab: 'search', history: ['search'] };
  }
  return state;
}
