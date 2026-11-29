import type { ClueDef } from '../../core/levels/types';

export const L2_CLUES: ClueDef[] = [
  {
    id: 'ad-label',
    title: '搜索结果前排带有灰色“广告”标记',
    detail: '排在最前面的下载链接均标注了灰色“广告”推广字样，说明是付费竞价投放位，并不代表官方认证网站。',
  },
  {
    id: 'fake-domain',
    title: '仿冒域名且连接不安全、未备案',
    detail: '域名为 lingxi-ai.download-cn.top 或用字母 l 冒充 i 的 www.lingxl-ai.com，点开地址栏“不安全”可见仅注册 3 天且无 ICP 备案。',
  },
  {
    id: 'too-good',
    title: '“永久免费会员版 / 破解版免登录”反常诱饵',
    detail: '正规 AI 工具官网不会宣传“永久免费会员版”或“破解版免登录无限次数”，这是钓鱼站吸引点击的典型诱饵文案。',
  },
  {
    id: 'tiny-size',
    title: '解压后安装包仅 1.8 MB，体积异常偏小',
    detail: '官网桌面客户端标注为 126 MB，而假压缩包解压出的“灵析AI-安装程序.exe”仅 1.8 MB，实为轻量级木马释放器。',
  },
  {
    id: 'unknown-publisher',
    title: '运行安装程序时 UAC 显示“未知发布者”',
    detail: '正规企业软件具备可验证数字签名，弹出黄色警告并提示“未知发布者”说明该程序来历不明，极可能携带远控木马。',
  },
];
