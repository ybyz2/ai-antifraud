import type { LevelDefinition } from '../../core/levels/types';

const level: LevelDefinition = {
  id: 'l2-fake-site',
  order: 2,
  stage: 1,
  stageName: '日常盲区',
  title: '第一条搜索结果',
  sceneTime: '21:24',
  device: 'desktop',
  openingLine: '写实验报告要用热门模型「灵析 AI」，你在浏览器里搜了一下。',
  idleWhisper: '可以留意地址栏域名、锁标里的 SSL 证书主体，或下载包的属性数字签名。',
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
      loss: '微信封号 · 远控驻留',
    },
  },
  realCaseLine: '2025–2026 年奇安信与火绒连续披露假冒 DeepSeek 官网样本：1:1 克隆官网并套用 HTTPS，借 .msi 释放银狐木马并在设备空闲时操控 PC 微信群发钓鱼文件。',
  advice: '有 HTTPS 绿锁不等于是真官网——认准官方主域名，对搜索引擎前排突然冒出的“Windows 客户端”保持警惕。',
  transition: '作业收尾，刷手机歇一会儿时，一条日结三百的兼职笔记划进了屏幕。',
  caseIds: ['case-fake-site'],
  preload: ['media/l2-fake-site/wallpaper.webp'],
  load: () => import('./Level'),
};

export default level;
