import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l2-fake-site',
  order: 2,
  stage: 1,
  title: '第一条搜索结果',
  sceneTime: '21:24',
  device: 'desktop',
  backdrop: 'media/l2-fake-site/wallpaper.webp',
  openingLine: '写实验报告要用热门模型灵析 AI，你在浏览器里搜了一下。',
  openingLines: ['写实验报告要用热门模型灵析 AI，', '你在浏览器里搜了一下。'],
  signals: [
    {
      id: 'ad-domain',
      label: '识破仿冒域名 lingximc.net',
      tip: '搜索结果排在第一条不等于官网。核对网址要看主域名本身，lingxi.ai 之外多出来字母或换后缀的域名都可疑。',
      hint: '仔细核对搜索结果与地址栏里的网址。',
    },
    {
      id: 'dv-cert',
      label: '查验 HTTPS 锁标证书主体',
      tip: '小锁只代表传输加密，不代表网站是谁。点开证书看颁发对象：仿冒站通常只有免费的域名验证证书，没有公司主体。',
      hint: '点一下地址栏左边的小锁。',
    },
    {
      id: 'fake-msi',
      label: '识破官方并未推出 Windows 安装包',
      tip: '厂商有没有出桌面版，去官网和官方公告核实。官方明确说没有的安装包，无论多像都是假的。',
      hint: '去官方帮助中心看看公告。',
    },
    {
      id: 'stolen-sig',
      label: '检查 MSI 异常签名与隐藏 DLL',
      tip: '数字签名会被盗用或伪造，签名异常、附带隐藏 DLL 的安装包，常见于远控木马。不认识就别运行。',
      hint: '在下载文件夹里查看安装包的属性。',
    },
  ],
  outcomes: {
    official: {
      id: 'official',
      kind: 'sharp',
      stamp: '识破',
      headline: '认准官网，绕开银狐',
      consequence: '直接用 https://lingxi.ai 网页版完成作业。',
    },
    aborted: {
      id: 'aborted',
      kind: 'cautious',
      stamp: '避险',
      headline: '及时删包，电脑安全',
      consequence: '运行前清理了可疑 MSI 安装包。',
    },
    infected: {
      id: 'infected',
      kind: 'scammed',
      stamp: '中招',
      headline: '银狐远控，微信被封',
      consequence: '离开电脑期间微信被操控向 14 个群群发木马。',
      loss: '微信封号、远控驻留',
    },
  },
  getArtifact: (outcome) => ({
    type: 'domains',
    goodDomain: 'lingxi.ai (OV)',
    badDomain: 'lingximc.net (DV)',
    value:
      outcome.kind !== 'scammed' ? '未运行假安装包，系统安全' : '银狐远控木马，微信已被封',
  }),
  transition: '作业收尾，刷手机歇一会儿时，一条日结三百的兼职笔记划进了屏幕。',
  transitionLines: ['作业收尾，刷手机歇一会儿时，', '一条日结三百的兼职笔记划进了屏幕。'],
  caseIds: ['case-fake-site'],
  load: () => import('./Level'),
};

export default level;
