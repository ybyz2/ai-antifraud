import type { BrowserTab } from '../../shells/browser';

export const MEDIA_BASE = './media/l5-fake-interview';

export const MEDIA_PATHS = {
  wallpaper: `${MEDIA_BASE}/wallpaper.webp`,
  portrait: `${MEDIA_BASE}/interviewer-portrait.webp`,
  video: `${MEDIA_BASE}/interviewer.mp4`,
  q1Voice: `${MEDIA_BASE}/q1-intro.mp3`,
  q2Voice: `${MEDIA_BASE}/q2-offer.mp3`,
  q3Voice: `${MEDIA_BASE}/q3-share.mp3`,
  q4Voice: `${MEDIA_BASE}/q4-bank.mp3`,
} as const;

export const MEETING_META = {
  title: '星海科技 · AI产品实习生一面',
  code: '886-419-203',
  hostName: '周经理',
  pluginFileName: '星海会议助手_v1.2.exe',
  pluginSize: '18.4 MB',
} as const;

export const INTERVIEW_LINES = {
  q1Subtitle: '你好，我是星海科技的招聘官，欢迎参加面试。先简单介绍一下你自己吧。',
  q2Subtitle:
    '很好，你的背景很匹配。这个岗位日薪六百，今天面完就能直接发录用通知。接下来进入实操环境测试。',
  q3Subtitle: '请点击下方共享屏幕，选择“整个屏幕”，我们需要确认你的电脑和网络环境。',
  q4Subtitle:
    '为了提前录入入职薪资发放账户，麻烦打开一下你的手机银行，你会收到一条确认验证码，念给我就行。',
  q4WindowSubtitle:
    '只共享单个窗口我们没法完整核验。先录入入职薪资发放账户吧，麻烦打开一下你的手机银行，你会收到一条确认验证码，念给我就行。',
  leakedSubtitle: '好的，验证码我看到了，谢谢配合。',
} as const;

export const BANK_SMS = {
  appName: '短信 · 手机通知同步',
  title: '【江城银行】登录安全验证码',
  body: '【江城银行】验证码 384912，您正在登录手机银行，任何人索要验证码都是诈骗！',
} as const;

export const CAREERS_TABS: BrowserTab[] = [
  {
    id: 'xinghai-careers',
    title: '星海科技 · 官方招聘中心',
    url: 'https://xinghaitech.com/careers',
    secure: true,
    siteInfo: {
      domain: 'xinghaitech.com',
      certStatus: '有效（DigiCert EV 企业认证）',
      registeredAge: '已注册 9 年（2017 年至今）',
      icpRecord: '沪ICP备17042819号-1 · 星海智能科技有限公司',
    },
  },
];

export interface OfficialJob {
  id: string;
  title: string;
  department: string;
  location: string;
  salary: string;
  tag: string;
}

export const OFFICIAL_JOBS: OfficialJob[] = [
  {
    id: 'job-ai-pm',
    title: 'AI 产品实习生',
    department: '智能应用产品部',
    location: '上海 / 可申请混合办公',
    salary: '¥260 - ¥320 / 天',
    tag: '2026 春招',
  },
  {
    id: 'job-eval',
    title: '大模型评测实习生',
    department: '基础模型评测中心',
    location: '上海 · 张江科学城',
    salary: '¥280 - ¥340 / 天',
    tag: '校招实习',
  },
  {
    id: 'job-fe',
    title: '前端工程实习生',
    department: '开发者平台部',
    location: '上海 / 武汉',
    salary: '¥280 - ¥350 / 天',
    tag: '可转正',
  },
];

export interface DeepfakeHotspot {
  id: 'eyes' | 'jaw' | 'lips';
  index: string;
  shortLabel: string;
  title: string;
  metric: string;
  detail: string;
  topPct: number;
  leftPct: number;
}

export const DEEPFAKE_HOTSPOTS: DeepfakeHotspot[] = [
  {
    id: 'eyes',
    index: '01',
    shortLabel: '眼部无眨眼',
    title: '眼部 15 秒无眨眼',
    metric: '眨眼频率 0 次 / 15s',
    detail:
      '连续观测 15 秒未出现自然眨眼与微扫视，角膜反光点完全锁死，偏离真人正常眨眼节律。',
    topPct: 33,
    leftPct: 50,
  },
  {
    id: 'jaw',
    index: '02',
    shortLabel: '下颌边缘闪烁',
    title: '下颌边缘锯齿闪烁变形',
    metric: '轮廓抖动置信度 97%',
    detail:
      '人物微幅点头时，下颌线与衣领背景交界处出现明显锯齿闪烁与贴图漂移，属实时换脸融合伪影。',
    topPct: 64,
    leftPct: 40,
  },
  {
    id: 'lips',
    index: '03',
    shortLabel: '口型语音延迟',
    title: '口型与语音不同步',
    metric: '音画滞后约 320 ms',
    detail:
      '唇部开合节奏生硬单一且持续滞后于实际人声，发闭唇音节时口腔边界仍未自然闭合。',
    topPct: 52,
    leftPct: 53,
  },
];
