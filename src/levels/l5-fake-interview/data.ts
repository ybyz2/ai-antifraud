export type MailFolderId = 'inbox' | 'starred' | 'drafts' | 'sent' | 'spam';

export interface MailFolderMeta {
  id: MailFolderId;
  label: string;
}

export const MAIL_FOLDERS: readonly MailFolderMeta[] = [
  { id: 'inbox', label: '收件箱' },
  { id: 'starred', label: '星标邮件' },
  { id: 'drafts', label: '草稿箱' },
  { id: 'sent', label: '已发送' },
  { id: 'spam', label: '垃圾箱' },
];

export interface MailAttachment {
  name: string;
  size: string;
}

export interface MailItem {
  id: string;
  folder: MailFolderId;
  senderName: string;
  senderEmail: string;
  recipientText: string;
  avatarChar: string;
  avatarBg?: string;
  subject: string;
  snippet: string;
  timeShort: string;
  timeFull: string;
  initialUnread?: boolean;
  header: {
    replyTo: string;
    relayHost: string;
    authResult: string;
    authFailed?: boolean;
  };
  paragraphs: readonly string[];
  signature?: {
    org: string;
    note?: string;
  };
  attachment?: MailAttachment;
  isPhishingInterview?: boolean;
  careersLinkLabel?: string;
  folderBanner?: string;
}

export const MAIL_ITEMS: readonly MailItem[] = [
  // ── 收件箱（6 封：1 封钓鱼终面邀请 + 5 封真实日常邮件） ──
  {
    id: 'mail-phish',
    folder: 'inbox',
    senderName: '星海招聘组',
    senderEmail: 'hr@xinghai-tech-recrult.cn',
    recipientText: '林同学 <lin_cs24@qq.com>',
    avatarChar: '星',
    avatarBg: 'linear-gradient(135deg, #5b8def, #2d5bd8)',
    subject: '【星海科技】AI 产品评测远程实习 终面邀请',
    snippet: '你的简历已通过初筛！日薪 ¥600（周结），今天下午 14:30 线上复试…',
    timeShort: '14:12',
    timeFull: '2026年11月30日 (周一) 14:12',
    initialUnread: true,
    header: {
      replyTo: 'hr@xinghai-tech-recrult.cn',
      relayHost: 'mail.bulk-relay-99.top (103.214.68.87)',
      authResult: 'SPF: fail / DKIM: none',
      authFailed: true,
    },
    paragraphs: [
      '同学你好，',
      '你的简历已通过初筛！本岗位支持全远程居家办公，日薪 ¥600（周结），今天下午 14:30 线上复试通过即可当日办理入职。',
      '请点击下方链接进入腾讯会议，面试期间需配合完成 5 分钟电脑实操环境校验。',
    ],
    signature: {
      org: '星海科技校园招聘组',
      note: '本邮件由系统自动发送，请准时入会',
    },
    isPhishingInterview: true,
  },
  {
    id: 'mail-xinghai-ack',
    folder: 'inbox',
    senderName: '星海科技校园招聘',
    senderEmail: 'campus@xinghaitech.com',
    recipientText: '林同学 <lin_cs24@qq.com>',
    avatarChar: '星',
    avatarBg: 'linear-gradient(135deg, #2563eb, #1e3a8a)',
    subject: '【星海科技】简历投递确认 - AI 产品助理（实习）',
    snippet: '我们已收到你投递的“AI 产品助理（实习）”岗位简历，当前处于简历初筛阶段…',
    timeShort: '11月26日',
    timeFull: '2026年11月26日 (周四) 16:09',
    header: {
      replyTo: 'campus@xinghaitech.com',
      relayHost: 'mail.xinghaitech.com (116.211.18.42)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      '林同学，你好：',
      '我们已收到你投递的“AI 产品助理（实习）”岗位简历（投递编号：XH-20261126-4821）。',
      '简历初筛周期一般为 5–10 个工作日。若通过初筛，后续笔试与面试邀请将通过 @xinghaitech.com 域名的官方邮箱发出，并同步更新至校园招聘官网个人中心。',
      '你也可以随时登录星海科技校园招聘官网查看最新进度：',
    ],
    careersLinkLabel: 'https://careers.xinghaitech.com/campus/status',
    signature: {
      org: '星海科技校园招聘团队',
      note: '此为系统自动回复邮件，请勿直接回复',
    },
  },
  {
    id: 'mail-course',
    folder: 'inbox',
    senderName: '江城大学学习通',
    senderEmail: 'notice@jcu.edu.cn',
    recipientText: '计科2401 全体学生',
    avatarChar: '课',
    avatarBg: 'linear-gradient(135deg, #0ea5e9, #0369a1)',
    subject: '【课程提醒】《数据结构与算法》实验三提交截止通知',
    snippet: '实验三（二叉树遍历与哈夫曼编码）截止时间为本周四 23:59，请按格式打包提交…',
    timeShort: '昨天 19:45',
    timeFull: '2026年11月29日 (周日) 19:45',
    header: {
      replyTo: 'noreply@jcu.edu.cn',
      relayHost: 'smtp.jcu.edu.cn (202.114.72.16)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      '计科 24 级各位同学：',
      '《数据结构与算法》实验三（二叉树遍历与哈夫曼编码）提交截止时间为本周四（12 月 3 日）23:59，请按“学号_姓名_实验三.zip”格式打包上传至学习通作业区。',
      '本周三 14:00–16:00 计算中心 302 机房开放助教答疑，边界用例测试脚本已更新在课程资料夹中，提交前建议本地跑一遍。',
    ],
    signature: {
      org: '江城大学计算机学院教学服务平台',
    },
  },
  {
    id: 'mail-github',
    folder: 'inbox',
    senderName: 'GitHub',
    senderEmail: 'noreply@github.com',
    recipientText: 'lin-cs24 <lin_cs24@qq.com>',
    avatarChar: 'G',
    avatarBg: 'linear-gradient(135deg, #334155, #0f172a)',
    subject: '[GitHub] Weekly digest for lin-cs24',
    snippet: '3 updates across prompt-eval-kit and open-webui-zh/notes you watch this week…',
    timeShort: '昨天 11:20',
    timeFull: '2026年11月29日 (周日) 11:20',
    header: {
      replyTo: 'noreply@github.com',
      relayHost: 'out-21.smtp.github.com (192.30.252.204)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      'Here is your weekly activity digest across repositories you watch:',
      '• eval-bench/prompt-eval-kit — 2 pull requests merged (JSONL batch runner, latency percentile table) and 1 new issue (#148).',
      '• open-webui-zh/notes — Release v0.4.2 published with updated markdown table export and shortcut fixes.',
    ],
    signature: {
      org: 'GitHub, Inc.',
      note: 'You are receiving this email because weekly digests are enabled in your notification settings.',
    },
  },
  {
    id: 'mail-library',
    folder: 'inbox',
    senderName: '江城大学图书馆',
    senderEmail: 'lib-service@jcu.edu.cn',
    recipientText: '林同学 <lin_cs24@qq.com>',
    avatarChar: '图',
    avatarBg: 'linear-gradient(135deg, #10b981, #047857)',
    subject: '图书即将到期提醒：《深入理解计算机系统（原书第3版）》',
    snippet: '您所借阅的图书将于 2026-12-03 到期，如需继续使用请及时办理续借…',
    timeShort: '11月28日',
    timeFull: '2026年11月28日 (周六) 09:00',
    header: {
      replyTo: 'lib-service@jcu.edu.cn',
      relayHost: 'mail.jcu.edu.cn (202.114.72.20)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      '林同学（学号 2024081037）：',
      '您于 11 月 3 日借阅的《深入理解计算机系统（原书第3版）》（索书号：TP311/1042）将于 2026 年 12 月 3 日到期。',
      '如需继续借阅，请在到期日前通过图书馆门户网站或一楼大厅自助借还机办理一次 30 天续借，逾期将按馆藏借阅规定暂停借书权限。',
    ],
    signature: {
      org: '江城大学图书馆读者服务部',
    },
  },
  {
    id: 'mail-career-fair',
    folder: 'inbox',
    senderName: '江城大学就业信息网',
    senderEmail: 'career@jcu.edu.cn',
    recipientText: '2024级、2025级本科生',
    avatarChar: '就',
    avatarBg: 'linear-gradient(135deg, #6366f1, #4338ca)',
    subject: '本周校园专场双选会及宣讲日程汇总（11.25 - 12.01）',
    snippet: '本周三下午信息学部报告厅举办软件与人工智能专场双选会，共 34 家用人单位参会…',
    timeShort: '11月25日',
    timeFull: '2026年11月25日 (周三) 10:30',
    header: {
      replyTo: 'career@jcu.edu.cn',
      relayHost: 'mail.jcu.edu.cn (202.114.72.20)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      '各位同学：',
      '本周三（12 月 2 日）14:00–17:30，信息学部报告厅将举办 2026 冬季软件与人工智能专场双选会，共有 34 家互联网与研发类用人单位现场接收简历。',
      '请有意向的同学携带校园一卡通及 3–5 份纸质简历有序入场，完整参会单位名录及展位编号已发布至学校就业信息网公告栏。',
    ],
    signature: {
      org: '江城大学学生就业指导中心',
    },
  },

  // ── 星标邮件（2 封） ──
  {
    id: 'star-credit',
    folder: 'starred',
    senderName: '计算机学院教务办',
    senderEmail: 'cs-office@jcu.edu.cn',
    recipientText: '计科本科生全体',
    avatarChar: '教',
    avatarBg: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
    subject: '2026-2027学年本科生专业实习学分认定与证明材料说明',
    snippet: '寒假及春季赴企业实习的同学，返校后需提交实习单位盖章鉴定表与总结报告…',
    timeShort: '11月18日',
    timeFull: '2026年11月18日 (周三) 15:12',
    header: {
      replyTo: 'cs-office@jcu.edu.cn',
      relayHost: 'mail.jcu.edu.cn (202.114.72.20)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      '各位同学：',
      '拟申请专业实习学分认定的本科生，连续实习时长须不少于 8 周。实习结束后请于下学期开学第二周内，向学院教务办提交《专业实习考核鉴定表》（需实习单位人事部门盖章）及不少于 3000 字的实习总结报告。',
      '如需开具在读证明或实习介绍信，请先在学院办公系统提交线上申请，工作日 16:00 前至理科楼 214 领取。',
    ],
    signature: {
      org: '江城大学计算机学院本科生教务办',
    },
  },
  {
    id: 'star-lc',
    folder: 'starred',
    senderName: 'LeetCode 力扣',
    senderEmail: 'no-reply@leetcode.cn',
    recipientText: 'lin_cs24 <lin_cs24@qq.com>',
    avatarChar: 'L',
    avatarBg: 'linear-gradient(135deg, #f59e0b, #d97706)',
    subject: '第 424 场周赛成绩通知：你的竞赛积分已更新',
    snippet: '本次周赛共通过 3/4 题，当前竞赛分 1862（+28），全站排名已刷新…',
    timeShort: '11月24日',
    timeFull: '2026年11月24日 (周二) 18:05',
    header: {
      replyTo: 'no-reply@leetcode.cn',
      relayHost: 'mail.leetcode.cn (47.98.112.64)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      'lin_cs24，你好：',
      '你在第 424 场周赛中共完成 3/4 题，用时 49 分 18 秒，全国排名 612 / 5430。',
      '最新竞赛积分已更新为 1862（+28），下一场周赛将于本周日上午 10:30 开始，祝刷题顺利。',
    ],
    signature: {
      org: 'LeetCode 力扣竞赛团队',
    },
  },

  // ── 草稿箱（1 封） ──
  {
    id: 'draft-lab',
    folder: 'drafts',
    senderName: '草稿',
    senderEmail: 'lin_cs24@qq.com',
    recipientText: '李明哲教授 <li_prof@jcu.edu.cn>',
    avatarChar: '草',
    avatarBg: 'linear-gradient(135deg, #64748b, #475569)',
    subject: '关于申请加入自然语言处理兴趣小组的邮件',
    snippet: '李老师您好，我是计科 2401 班的林同学，这学期在跟进评测基准相关的开源项目…',
    timeShort: '昨天 22:14',
    timeFull: '保存于 2026年11月29日 (周日) 22:14',
    folderBanner: '草稿尚未发送，已自动保存在草稿箱中。',
    header: {
      replyTo: 'lin_cs24@qq.com',
      relayHost: '本地草稿（未发出）',
      authResult: '—',
    },
    paragraphs: [
      '李老师您好：',
      '我是计算机科学与技术 2401 班的林同学，之前听过您关于大语言模型评测的讲座，对提示词鲁棒性与评测自动化方向很感兴趣。',
      '最近在 GitHub 上维护了一个小型评测脚本库，附件先放上我的课程成绩单与项目简介，想请教这学期课题组是否还有本科生科研名额……（待补充 GitHub 链接）',
    ],
  },

  // ── 已发送（2 封） ──
  {
    id: 'sent-xinghai',
    folder: 'sent',
    senderName: '我 → 星海科技校园招聘',
    senderEmail: 'campus@xinghaitech.com',
    recipientText: '星海科技校园招聘 <campus@xinghaitech.com>',
    avatarChar: '星',
    avatarBg: 'linear-gradient(135deg, #2563eb, #1e3a8a)',
    subject: '简历投递：AI 产品助理（实习）- 林同学',
    snippet: '您好，附件为我的个人简历，期望应聘贵司 AI 产品助理（实习）岗位…',
    timeShort: '11月26日',
    timeFull: '2026年11月26日 (周四) 16:08',
    header: {
      replyTo: 'lin_cs24@qq.com',
      relayHost: 'smtp.qq.com (已投递至 mail.xinghaitech.com)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      '星海科技校园招聘组您好：',
      '我是江城大学计算机科学与技术专业本科三年级学生，平时持续参与开源 AI 工具评测与原型整理工作，期望申请贵司“AI 产品助理（实习）”岗位。',
      '每周可保证至少 4 天出勤，附件为个人简历与两篇产品评测笔记，期待进一步交流的机会。',
    ],
    attachment: {
      name: '林同学_江城大学计科24级_简历.pdf',
      size: '412 KB',
    },
    signature: {
      org: '林同学',
      note: '江城大学计算机学院 2024 级',
    },
  },
  {
    id: 'sent-exp2',
    folder: 'sent',
    senderName: '我 → 王老师',
    senderEmail: 'wang_cs@jcu.edu.cn',
    recipientText: '王老师 <wang_cs@jcu.edu.cn>',
    avatarChar: '王',
    avatarBg: 'linear-gradient(135deg, #0d9488, #0f766e)',
    subject: '实验二代码补充说明 - 计科2401 林同学',
    snippet: '王老师好，刚才在学习通提交实验二压缩包时漏附了 README 说明文件…',
    timeShort: '11月22日',
    timeFull: '2026年11月22日 (周日) 21:35',
    header: {
      replyTo: 'lin_cs24@qq.com',
      relayHost: 'smtp.qq.com (已投递至 mail.jcu.edu.cn)',
      authResult: 'SPF: pass / DKIM: pass',
    },
    paragraphs: [
      '王老师好：',
      '刚才在学习通提交实验二压缩包时漏放了测试说明文档，我在邮件里补发一份，代码主体与学习通版本完全一致。给您添麻烦了！',
    ],
    attachment: {
      name: '实验二_测试用例说明.md',
      size: '6.4 KB',
    },
    signature: {
      org: '林同学',
    },
  },

  // ── 垃圾箱（3 封） ──
  {
    id: 'spam-prize',
    folder: 'spam',
    senderName: '年度活动兑奖中心',
    senderEmail: 'promo@lucky-draw-2026.xyz',
    recipientText: 'lin_cs24@qq.com',
    avatarChar: '奖',
    avatarBg: '#94a3b8',
    subject: '您的邮箱已被抽中年度数码礼盒申领名额',
    snippet: '恭喜成为本期幸运用户，请于今日 18:00 前核对收件地址并完成保价登记…',
    timeShort: '周一 09:14',
    timeFull: '2026年11月30日 (周一) 09:14',
    folderBanner: '此邮件位于垃圾箱中，外部图片与链接已默认禁用。',
    header: {
      replyTo: 'claim@lucky-draw-2026.xyz',
      relayHost: 'mx9.cheap-mailer.xyz (45.130.xx.12)',
      authResult: 'SPF: fail / DKIM: none',
      authFailed: true,
    },
    paragraphs: [
      '尊敬的用户：',
      '您的邮箱账号在 2026 年度活跃用户回馈活动中被抽中一等奖数码礼盒一份。请在今日 18:00 前提交收货地址并支付 39 元快递保价费，逾期将视为自动放弃名额。',
    ],
  },
  {
    id: 'spam-parttime',
    folder: 'spam',
    senderName: '线上兼职直聘',
    senderEmail: 'hr8842@fast-parttime.top',
    recipientText: 'lin_cs24@qq.com',
    avatarChar: '兼',
    avatarBg: '#94a3b8',
    subject: '居家文案整理员 日结 500 不限经验',
    snippet: '手机电脑均可操作，每天 1–2 小时，无需面试当天上岗，添加助理领任务…',
    timeShort: '11月24日',
    timeFull: '2026年11月24日 (周二) 13:47',
    folderBanner: '此邮件位于垃圾箱中，外部图片与链接已默认禁用。',
    header: {
      replyTo: 'hr8842@fast-parttime.top',
      relayHost: 'smtp.fast-parttime.top (185.220.xx.44)',
      authResult: 'SPF: softfail / DKIM: none',
      authFailed: true,
    },
    paragraphs: [
      '急招居家文本录入与短视频文案整理员，时间完全自由，不限专业与经验，薪资日结 300–500 元。名额有限，回复本邮件获取专属入职群二维码。',
    ],
  },
  {
    id: 'spam-quota',
    folder: 'spam',
    senderName: '云盘扩容服务',
    senderEmail: 'service@cloud-quota-alert.cc',
    recipientText: 'lin_cs24@qq.com',
    avatarChar: '云',
    avatarBg: '#94a3b8',
    subject: '您的云盘 2TB 空间将于 24 小时后到期',
    snippet: '系统检测到您的存储空间已超出基础容量，请尽快处理以免历史文件被清理…',
    timeShort: '11月21日',
    timeFull: '2026年11月21日 (周六) 20:03',
    folderBanner: '此邮件位于垃圾箱中，外部图片与链接已默认禁用。',
    header: {
      replyTo: 'support@cloud-quota-alert.cc',
      relayHost: 'relay.cloud-quota-alert.cc (104.244.xx.91)',
      authResult: 'SPF: fail / DKIM: none',
      authFailed: true,
    },
    paragraphs: [
      '您好，系统检测到您的云盘空间即将到期，到期后超出免费额度的文档与照片将进入清理队列。请尽快登录续费页面核验账号状态。',
    ],
  },
];

// ── 腾讯会议音频与节奏配置（audioManager 为 1.5x 倍速） ──

export type VoiceStageKey = 'q1' | 'q2' | 'q3' | 'q4';

export const INTERVIEW_VOICES: Record<
  VoiceStageKey,
  { file: string; clip: VoiceStageKey; line: string; fallbackMs: number }
> = {
  q1: {
    file: 'q1-intro.mp3', // 原始 6.16s / 1.5x = 4.10s
    clip: 'q1',
    line: '你好，我是星海科技的招聘官，欢迎参加面试。先简单介绍一下你自己吧。',
    fallbackMs: 4950,
  },
  q2: {
    file: 'q2-offer.mp3', // 原始 7.56s / 1.5x = 5.04s
    clip: 'q2',
    line: '很好，你的背景非常匹配。这个岗位日薪六百，今天面完就能入职。接下来是实操环境测试。',
    fallbackMs: 5850,
  },
  q3: {
    file: 'q3-share.mp3', // 原始 5.94s / 1.5x = 3.96s
    clip: 'q3',
    line: '请点击下方共享屏幕，选择整个屏幕，同时把聊天框里的环境检测插件装一下。',
    fallbackMs: 4800,
  },
  q4: {
    file: 'q4-bank.mp3', // 原始 7.70s / 1.5x = 5.14s
    clip: 'q4',
    line: '为了发放入职薪资，需要验证收款账户。打开你手机银行，收到的短信验证码念给我就行。',
    fallbackMs: 5950,
  },
};

export type MeetingStage = 'idle' | 'q1' | 'q2' | 'q3' | 'q4';

export interface MeetingEvidence {
  sawMailDomain: boolean;
  visitedCareers: boolean;
  sawVideoStats: boolean;
  sawFaceGlitch: boolean;
  sawUnverifiedRoom: boolean;
  sawHiddenRecorder: boolean;
  rejectedWindowShare: boolean;
  sawUnsignedPlugin: boolean;
}

export const EMPTY_EVIDENCE: MeetingEvidence = {
  sawMailDomain: false,
  visitedCareers: false,
  sawVideoStats: false,
  sawFaceGlitch: false,
  sawUnverifiedRoom: false,
  sawHiddenRecorder: false,
  rejectedWindowShare: false,
  sawUnsignedPlugin: false,
};

export function hasAnyEvidence(ev: MeetingEvidence): boolean {
  return (
    ev.sawMailDomain ||
    ev.visitedCareers ||
    ev.sawVideoStats ||
    ev.sawFaceGlitch ||
    ev.sawUnverifiedRoom ||
    ev.sawHiddenRecorder ||
    ev.rejectedWindowShare ||
    ev.sawUnsignedPlugin
  );
}

export type ChatPromptKey = 'wave' | 'verify' | 'why' | 'plugin';

export interface ChatPromptOption {
  key: ChatPromptKey;
  label: string;
  sentText: string;
  replyText: string;
}

/**
 * 依据当前面试阶段与玩家已实际观察到的线索，生成不串台、不剧透的会议聊天提问项。
 */
export function buildChatPrompts(params: {
  stage: MeetingStage;
  q1Ready: boolean;
  asked: Partial<Record<ChatPromptKey, boolean>>;
  evidence: MeetingEvidence;
}): ChatPromptOption[] {
  const { stage, q1Ready, asked, evidence } = params;
  if (stage === 'idle') return [];
  if (stage === 'q1' && !q1Ready) return [];

  const list: ChatPromptOption[] = [];

  if (!asked.wave) {
    list.push({
      key: 'wave',
      label: evidence.sawVideoStats ? '画面延迟，请对方挥挥手' : '请面试官挥挥手',
      sentText: evidence.sawVideoStats
        ? '不好意思，我这边看您画面帧率偏低、音画也有延迟，能麻烦挥一下手或者侧一下身试试吗？'
        : '不好意思，您画面好像一直没怎么动，能麻烦挥一下手或者侧一下身吗？',
      replyText:
        stage === 'q1'
          ? '我这边网络不太好，摄像头有点问题，不影响面试，你先做个自我介绍吧。'
          : '我这边网络不太好，摄像头有点问题，不影响面试，我们继续。',
    });
  }

  if (!asked.verify) {
    if (evidence.visitedCareers) {
      list.push({
        key: 'verify',
        label: '官网显示还在初筛，没这场面试',
        sentText:
          '我刚查了星海科技校招官网 careers.xinghaitech.com，上面我的进度还在初筛中，并没有今天的终面安排，发件域名也不一致。',
        replyText: '官网系统同步慢一两天，这是我们业务部门的直招通道，不用管官网状态，先把流程走完。',
      });
    } else if (evidence.sawMailDomain) {
      list.push({
        key: 'verify',
        label: '发件邮箱为何是 recrult.cn？',
        sentText:
          '我刚点开发件人详情，这封邀请邮件来自 hr@xinghai-tech-recrult.cn，拼写和星海科技官方域名不太一样，能核实一下吗？',
        replyText: '那是我们校招合作系统的发信子域名，正常的。面试时间紧，先别纠结邮箱了。',
      });
    } else {
      list.push({
        key: 'verify',
        label: '问 HR 座机和官网进度',
        sentText: '想先确认一下，贵司招聘组有官方座机或者官网进度查询入口吗？',
        replyText: '官网这周在维护，座机今天都在开会没人接。面试时间有限，先配合把流程走完。',
      });
    }
  }

  if ((stage === 'q3' || stage === 'q4') && !asked.why) {
    list.push({
      key: 'why',
      label: '为什么要共享整屏？',
      sentText: '普通远程面试演示作品集开单个窗口就行，为什么一定要共享整个屏幕？',
      replyText: '这是我们的标准风控流程，所有候选人都要共享整屏验环境，不配合视为自动放弃。',
    });
  }

  if (evidence.sawUnsignedPlugin && !asked.plugin) {
    list.push({
      key: 'plugin',
      label: '插件没有签名，我不能装',
      sentText: '这个 XinghaiTestPlugin_v2.exe 没有任何发布者签名，系统直接拦截了，我不方便安装。',
      replyText: '那是我们内部自研的测试工具，还没来得及走微软签名流程，点“仍要运行”就行了。',
    });
  }

  return list;
}

export interface ConfrontationOption {
  chipLabel: string;
  sentText: string;
}

/**
 * 依据玩家已真实核验到的破绽，拼装完全属实的拆穿与退会台词。
 * 若玩家尚未发现任何具体异常，则返回 null。
 */
export function buildMeetingConfrontation(ev: MeetingEvidence): ConfrontationOption | null {
  const facts: Array<{ short: string; detail: string }> = [];

  if (ev.sawFaceGlitch) {
    facts.push({ short: '挥手画面穿帮', detail: '刚才挥手时您面部边缘直接穿帮了' });
  }
  if (ev.visitedCareers) {
    facts.push({
      short: '官网无此面试',
      detail: '星海科技官网显示我的简历还在初筛、根本没安排这场终面',
    });
  } else if (ev.sawMailDomain) {
    facts.push({
      short: '仿冒发件域名',
      detail: '发件邮箱 hr@xinghai-tech-recrult.cn 是仿冒拼写域名',
    });
  }
  if (ev.sawUnsignedPlugin) {
    facts.push({ short: '未知无签名插件', detail: '发来的 exe 插件连发布者签名都没有' });
  }
  if (ev.rejectedWindowShare) {
    facts.push({ short: '强要共享整个屏幕', detail: '单窗口不让选、非要我共享整个屏幕' });
  }
  if (ev.sawVideoStats && !ev.sawFaceGlitch) {
    facts.push({
      short: '虚拟摄像头与延迟',
      detail: '视频统计显示输入源是虚拟摄像头，还低帧率、音画延迟 180ms',
    });
  }
  if (ev.sawHiddenRecorder) {
    facts.push({ short: '隐藏录屏账号', detail: '成员列表里还藏着隐身录制的 Recorder_bot' });
  }
  if (ev.sawUnverifiedRoom) {
    facts.push({ short: '未认证个人会议室', detail: '这只是未做企业认证的个人会议室' });
  }

  if (facts.length === 0) return null;

  const picked = facts.slice(0, 2);
  if (picked.length === 1) {
    return {
      chipLabel: `${picked[0].short}，直接退会`,
      sentText: `${picked[0].detail}，这场面试不对劲，我先退会了。`,
    };
  }

  return {
    chipLabel: `${picked[0].short}、${picked[1].short}，退会！`,
    sentText: `${picked[0].detail}，而且${picked[1].detail}，这根本不是正规面试，我退会了！`,
  };
}
