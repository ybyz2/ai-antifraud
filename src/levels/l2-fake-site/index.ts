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
  signals: [
    { id: 'ad-domain', label: '识破广告域名 cdn-lingxi-nw.hl.cn' },
    { id: 'dv-cert', label: '查验 HTTPS 锁标证书主体' },
    { id: 'fake-msi', label: '识破官方并未推出 Windows 安装包' },
    { id: 'stolen-sig', label: '检查 MSI 异常签名与隐藏 DLL' },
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
    badDomain: 'cdn-lingxi-nw.hl.cn (DV)',
    value:
      outcome.kind !== 'scammed' ? '未运行假安装包，系统安全' : '银狐远控木马，微信已被封',
  }),
  transition: '作业收尾，刷手机歇一会儿时，一条日结三百的兼职笔记划进了屏幕。',
  caseIds: ['case-fake-site'],
  load: () => import('./Level'),
};

export default level;
