# AI 幻局（AI ILLUSION）

> 湖北大学第三届“创艺杯”网页设计大赛参赛作品  
> 在线体验：[https://ybyz2.github.io/ai-antifraud/](https://ybyz2.github.io/ai-antifraud/)

一个围绕 AI 时代新型诈骗与网络攻击打造的**情景交互体验站**。不靠“看题选 A/B/C”，而是把 7 个真实高发骗局还原为高仿真的微信班级群、桌面浏览器与安装器、社交兼职私信、带货直播间、云端视频面试、克隆语音求助与实时换脸视频来电，在动手查证中练出防骗直觉。

## 关卡主线

1. **「王老师」的收款码** — 班级群冒充老师发红头通知收费
2. **第一条搜索结果** — 仿冒 AI 工具官网 × “银狐”远控木马
3. **日结三百的兼职** — 假执照、P 图流水与“兼转培”消费分期
4. **插电就能赚钱的主机** — 老旧低配主机伪造算力收益与远控隐患
5. **一场云端面试** — 钓鱼邮箱、AI 假面试官与屏幕共享窃取验证码
6. **他的声音** — AI 语音克隆冒充室友急借钱（真假同一声线）
7. **爸爸的视频电话** — AI 实时换脸视频来电（真假同一声线与人脸画面）

全部 7 关完成后进入能力结算页并解锁 **16 篇权威反诈案例库**。

## 技术栈

- **前端**：Vite 6 + React 19 + TypeScript 5.8 + React Router v7（Hash 路由适配静态托管）
- **状态与动效**：Zustand v5（本地持久化）+ Motion + Canvas2D 粒子字标
- **排版与样式**：CSS Modules + CSS Custom Properties + `@fontsource/noto-serif-sc` / `@fontsource/instrument-serif` / `@fontsource/jetbrains-mono`
- **质量保障**：Vitest + oxlint + GitHub Actions 自动部署 GitHub Pages
- **多媒体生成**：MiniMax CLI（`mmx-cli`）生成角色插画、语音 TTS 与视频素材，经 `sharp` 压缩为 `.webp`

## 本地运行

```bash
npm install
npm run dev
```

常用脚本：

```bash
npm run typecheck   # TypeScript 类型检查
npm run lint        # oxlint 静态检查
npm run test        # Vitest 单元测试与关卡完整性校验
npm run build       # 生产构建（输出至 dist/）
npm run preview     # 本地预览构建产物
npm run media       # 按各关 media.json 增量生成音图视频素材
```

## 解耦架构

```mermaid
flowchart TB
  App["App & HashRouter"] --> Landing["LandingPage"]
  App --> Host["LevelHost 关卡流水线"]
  App --> Result["ResultPage 结算"]
  App --> Cases["CasesPage 案例库"]

  Host --> Registry["registry.ts (import.meta.glob 自动发现)"]
  Host --> Clues["Clue 破绽系统"]
  Host --> Store["progress/store + scoring + grading"]
  Host --> Audio["audioManager + WebAudio SFX"]

  Registry -.-> L1["levels/l1-class-group"]
  Registry -.-> L2["levels/l2-fake-site"]
  Registry -.-> L7["levels/l7-deepfake-call"]

  L1 & L2 & L7 --> Shells["shells/* (PhoneFrame / ChatApp / DesktopOS / Browser / VideoCall / MeetingApp)"]
  L1 & L2 & L7 --> Clues
```

### 如何新增一关

项目全程解耦：**无需修改路由、商店或核心代码**，只需新建目录 `src/levels/<level-id>/` 并默认导出符合 `LevelDefinition` 契约的 `index.ts`（及可选 `media.json`），`src/core/levels/registry.ts` 会通过 `import.meta.glob` 自动发现、按 `order` 排序并接入关卡流水线、评分系统与完整性测试。

## 媒体生成管线

每关的音图视频需求声明在 `src/levels/<level-id>/media.json`。本机通过 `mmx auth login` 完成认证后（密钥保存在用户目录 `~/.mmx/config.json`，**不进入代码仓库**），执行：

```bash
npm run media                      # 增量生成全部缺失素材
node scripts/generate-media.mjs --only l1-class-group
node scripts/generate-media.mjs --dry-run
```

## 答辩快捷演示

为方便现场 8 分钟答辩演示，在首页按下 **`Ctrl + Shift + K`**（macOS 为 `Cmd + Shift + K`）或访问 `#/?demo=1` 可打开隐藏演示控制台：支持一键直达任意关卡、填入示例成绩查看结算页、或直接解锁案例库。

## AI 使用声明

> AI技术日益发展，为我们带来便利的同时也给坏人可乘之机。随着AI的发展，我设计的关卡中的漏洞可能会越来越少，也需要我们更好的辨别能力。  
> 本游戏借助AI制作
