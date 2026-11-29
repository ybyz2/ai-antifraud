# 「AI 幻局 · AI ILLUSION」项目设计规格书

> 本文档为 M1 阶段落档的设计与工程契约，涵盖技术栈、视觉规范、解耦架构、通用仿真外壳、媒体管线与 7 关详细设计。

---

## 1. 核心定位与设计原则

- **项目名称**：AI 幻局（英文字标：`AI ILLUSION`）
- **核心形态**：入口 → 7 关连贯情景交互体验 → 结算页（等级 + 评语 + 建议 + 固定寄语） → 案例库（通关解锁）
- **体验原则**：
  1. **让布局自己说话**：不堆砌次要描述、装饰性标签胶囊、大段说明书式文字；靠贴近真实场景的界面与视觉层级表达信息。
  2. **克制引导**：每关开局仅一句简短指引；可互动、可检视的破绽在 12 秒无操作时给予微弱呼吸提示，不破坏真实感。
  3. **难度友好**：破绽清晰可辨，让普通用户与评委均能顺畅体验并建立防骗直觉。
- **虚构品牌规范**：关卡内一律使用虚构品牌（江城大学、灵析 AI、寻知搜索、星海科技、星耀智创等），真实案例仅在关卡复盘（Debrief）与案例库（Cases）中呈现并标注权威来源。
- **通关固定寄语（逐字保留）**：
  ```
  AI技术日益发展，为我们带来便利的同时也给坏人可乘之机。随着AI的发展，我设计的关卡中的漏洞可能会越来越少，也需要我们更好的辨别能力。
  本游戏借助AI制作
  ```

---

## 2. 技术栈与目录结构

- **技术栈**：Vite 6 + React 19 + TypeScript 5.8 + React Router v7 (`createHashRouter`) + Zustand v5 (`persist`) + Motion (`motion/react`) + Lucide React + `@fontsource-variable/inter` + `@fontsource/jetbrains-mono` + Vitest + oxlint。
- **目录解耦**：
  - `src/app/`：`App.tsx`, `router.tsx`（路由：`/`、`/play/:levelId`、`/result`、`/cases`、`/cases/:caseId`）
  - `src/core/levels/`：契约 `types.ts`、`registry.ts`（`import.meta.glob('../../levels/*/index.ts', { eager: true })` 自动发现，绝不手写列表）、`LevelHost.tsx`、`LevelIntro.tsx`、`OutcomeReveal.tsx`、`Debrief.tsx`、`Transition.tsx`、`LevelContext.ts`、`Hud.tsx`
  - `src/core/progress/`：`store.ts`（key `ai-huanju:v1`）、`scoring.ts`、`grading.ts`
  - `src/core/clues/`：`Clue.tsx`、`ClueToast.tsx`、`useIdleHint.ts`
  - `src/core/audio/`：`audioManager.ts`（媒体语音/静音控制）、`sfx.ts`（WebAudio 合成音效）
  - `src/core/demo/`：`DemoPanel.tsx`（`Ctrl+Shift+K` 或 `#/?demo=1`）
  - `src/ui/`：基础组件（Button、原生 `<dialog>` 封装、Sheet、Toast、GlitchText、Typewriter、ProgressDots）
  - `src/shells/`：通用数据驱动仿真外壳（PhoneFrame、ChatApp、DesktopOS、Browser、VideoCall、MeetingApp）
  - `src/levels/<id>/`：各关卡独立目录，互不 import，只依赖 core/ui/shells
  - `src/features/`：`landing/`、`result/`、`cases/`
  - `src/content/cases/`：案例库数据文件（每篇独立模块 + `index.ts`）
  - `public/media/<levelId>/`：MiniMax CLI 生成的静态音视频与图片资源
  - `scripts/generate-media.mjs`：媒体管线脚本

---

## 3. 视觉系统与响应式规范

- **外壳配色**：深色电影感暗场，与关卡内部高仿真实浅色 App 形成强烈虚实反差。
  - `--bg: #07080C`、`--surface: #0F1118`、`--surface-2: #161924`、`--line: rgba(255,255,255,.08)`
  - `--text: #ECEEF3`、`--text-dim: #8A90A2`
  - `--truth: #3DF5C8`（识破/安全）、`--scam: #FF4D5E`（被骗/高危）、`--clue: #FFB547`（破绽提示）
  - 标题渐变：`linear-gradient(135deg, #3DF5C8, #7B6CFF)`
- **字体**：中文系统栈 `"PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif`；拉丁字母/数字用 `Inter Variable`；代码/单号/时间戳用 `JetBrains Mono`。
- **响应式**：
  - `PhoneFrame`：视口宽 ≥ 600px 时内部 390×844，ResizeObserver 计算 `scale = Math.min(1, availH/844, availW/390)` 缩放居中并包裹手机机身，背景为模糊场景图；视口宽 < 600px 时去机身全屏 `100vw × 100dvh`。
  - `DesktopOS`：桌面端铺满 HUD 以下区域，窗口可拖拽，尺寸百分比自适应；窄屏时窗口化为全屏页，任务栏移至底部。

---

## 4. 关卡契约、评分与破绽机制

- **关卡流水线**：`LevelIntro`（序号+标题+开局一句话+开始） → 懒加载 `Level` 组件 → `finish(outcomeId)` → `OutcomeReveal`（被骗红色故障+损失 / 识破青绿 / 部分琥珀） → `Debrief`（5 条破绽命中清单、真实案例与来源、核心要点、重玩/继续，同时预加载下一关媒体） → `Transition`（黑屏打字机衔接句，约 3s，点击可跳过） → 下一关（第 7 关后进 `/result`）。
- **单关评分**（`scoring.ts`）：`clamp(0, 100, Math.round(base + 40 * found / total))`，`safe=60`、`partial=30`、`scammed=0`。总分为 7 关均值；阶段 1（L1–2）、阶段 2（L3–5）、阶段 3（L6–7）分别计算均值。
- **等级划分**（`grading.ts`）：`S ≥ 90` 火眼金睛、`A ≥ 78` 反诈达人、`B ≥ 62` 稳中有防、`C ≥ 45` 仍需警惕、`D < 45` 高危体质。

---

## 5. 七关概览与衔接主线

| 关 | 名称 | 阶段 | 外壳 | 5 个破绽 ID | 结果 ID |
| :-: | :--- | :-: | :--- | :--- | :--- |
| 1 | 「王老师」的收款码 | 1 | PhoneFrame + ChatApp | `dup-name`, `profile`, `personal-qr`, `urgency`, `shill` | `verified`(safe), `ignored`(partial), `paid`(scammed) |
| 2 | 第一条搜索结果 | 1 | DesktopOS + Browser | `ad-label`, `fake-domain`, `too-good`, `tiny-size`, `unknown-publisher` | `official`(safe), `stopped`(partial), `infected`(scammed) |
| 3 | 日结三百的兼职 | 2 | PhoneFrame(Feed+ChatApp) | `license`, `fake-income`, `small-reward`, `deposit`, `contract` | `refused`(safe), `deposit-paid`(scammed), `loan`(scammed) |
| 4 | 插电就能赚钱的主机 | 2 | PhoneFrame(Live+Shop) | `vague-spec`, `fake-dashboard`, `bait-payout`, `old-hardware`, `remote-control` | `reported`(safe), `left`(partial), `bought`(scammed), `upgraded`(scammed) |
| 5 | 一场云端面试 | 2 | DesktopOS(Mail+Meeting) | `mail-domain`, `ai-face`, `screen-share`, `code-request`, `plugin` | `refused`(safe), `half-shared`(partial), `code-leaked`(scammed), `malware`(scammed) |
| 6 | 他的声音 | 3 | PhoneFrame + ChatApp | `new-account`, `refuse-video`, `evade-question`, `third-party-account`, `secrecy` | `verified`(safe), `blocked`(partial), `transferred`(scammed) |
| 7 | 爸爸的视频电话 | 3 | PhoneFrame(Video+Chat+Phone) | `short-call`, `face-glitch`, `transfer-stranger`, `secrecy`, `unusual-channel` | `verified`(safe), `ignored`(partial), `transferred`(scammed) |

---

## 6. 选定音色与媒体预算

- 音色池（均来自 `mmx speech voices` 实测清单）：
  - 成熟女声（L1 老师）：`Chinese (Mandarin)_Wise_Women`
  - 年轻男声（L6 室友真假同一音色）：`male-qn-daxuesheng`
  - 职业女声（L5 面试官）：`Chinese (Mandarin)_Reliable_Executive`
  - 中年男声（L7 父亲真假同一音色）：`Chinese (Mandarin)_Sincere_Adult`
- 资源输出至 `public/media/<levelId>/`，图片统一用 `sharp` 转为 `.webp`（头像 256×256，场景与插图最长边 1600px），视频使用 `--download` 直接保存 `.mp4`（若额度或生成异常，自动降级为肖像图+CSS 呼吸与微抖动动效）。
