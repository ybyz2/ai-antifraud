import type { BrowserTab } from '../../shells/browser';
import type { ExplorerFileItem } from '../../shells/desktop';

export const MEDIA_BASE = './media/l2-fake-site';

export type PageTabId = 'search' | 'fake-1' | 'fake-2' | 'official' | 'news';

export const SEARCH_QUERY = '灵析AI 下载 电脑版';

export const BROWSER_TABS_MAP: Record<PageTabId, BrowserTab> = {
  search: {
    id: 'search',
    title: '灵析AI 下载 电脑版 - 寻知搜索',
    url: 'https://so.xunzhi.cn/s?q=灵析AI+下载+电脑版',
    secure: true,
    siteInfo: {
      domain: 'so.xunzhi.cn',
      certStatus: '有效（HTTPS 加密传输）',
      registeredAge: '已注册 11 年（2015-04-18）',
      icpRecord: '京ICP备15004281号',
    },
  },
  'fake-1': {
    id: 'fake-1',
    title: '灵析AI官方下载 - 永久免费会员版',
    url: 'http://lingxi-ai.download-cn.top/dl',
    secure: false,
    siteInfo: {
      domain: 'lingxi-ai.download-cn.top',
      certStatus: '无 HTTPS 证书（不安全明文连接）',
      registeredAge: '仅注册 3 天（2026-11-26）',
      icpRecord: '未备案（无工信部 ICP 记录）',
      warning:
        '该域名注册时间极短且使用非官方后缀 .top，未取得企业备案与安全证书，存在仿冒挂马高风险。',
    },
  },
  'fake-2': {
    id: 'fake-2',
    title: '灵析AI 破解版 免登录 无限次数',
    url: 'http://www.lingxl-ai.com',
    secure: false,
    siteInfo: {
      domain: 'www.lingxl-ai.com',
      certStatus: '无有效 SSL 证书（连接不安全）',
      registeredAge: '仅注册 3 天（2026-11-26）',
      icpRecord: '未备案（无工信部 ICP 记录）',
      warning:
        '视觉仿冒域名警告！域名将字母 i 替换为小写 l（lingxl 而非 lingxi），且无备案记录。',
    },
  },
  official: {
    id: 'official',
    title: '灵析AI - 官方网站',
    url: 'https://lingxi.ai',
    secure: true,
    siteInfo: {
      domain: 'lingxi.ai',
      certStatus: '有效（OV 组织验证 · 灵析科技（杭州）有限公司）',
      registeredAge: '已注册 4 年（2022-08-14）',
      icpRecord: '浙ICP备2024019822号',
    },
  },
  news: {
    id: 'news',
    title: '警惕！近期出现大量假冒“灵析AI”官网传播远控木马',
    url: 'https://sec.campus-net.edu.cn/alerts/2026-11-lingxi-trojan',
    secure: true,
    siteInfo: {
      domain: 'sec.campus-net.edu.cn',
      certStatus: '有效（高校网络安全中心权威证书）',
      registeredAge: '已注册 9 年（2017-03-09）',
      icpRecord: '京ICP备17021093号',
    },
  },
};

export const FAKE_ZIP_FILE: ExplorerFileItem = {
  id: 'fake-zip',
  name: '灵析AI_Setup.zip',
  kind: 'zip',
  size: '1.8 MB',
  date: '今天 21:29',
  note: '来自 http://lingxi-ai.download-cn.top/dl',
};

export const FAKE_EXE_FILE: ExplorerFileItem = {
  id: 'fake-exe',
  name: '灵析AI-安装程序.exe',
  kind: 'exe',
  size: '1.8 MB',
  date: '今天 21:29',
  note: '解压自 灵析AI_Setup.zip · 无数字签名',
};

export const OFFICIAL_EXE_FILE: ExplorerFileItem = {
  id: 'official-exe',
  name: '灵析AI_v2.4_Setup.exe',
  kind: 'exe',
  size: '126 MB',
  date: '今天 21:30',
  note: '来自 https://lingxi.ai · 灵析科技（杭州）有限公司',
};

export const OFFICIAL_SHA256 =
  '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';
