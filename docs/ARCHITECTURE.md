# 架构说明（ARCHITECTURE）

## 1. 分层与依赖规则

项目按严格单向依赖拆分，禁止跨层循环引用与关卡互引：

```text
app/ ──▶ features/ ──▶ core/ ──▶ ui/
               └──▶ levels/* ──▶ core/ + ui/ + shells/
```

- **`src/core/`**：引擎与契约层。管理关卡自动注册（`registry.ts`）、统一流水线（`LevelHost`：Intro → Playing → Outcome → Debrief → Transition）、破绽系统（`Clue` / `ClueToast` / `useIdleHint`）、进度存储（`store.ts`）、纯函数评分评级（`scoring.ts` / `grading.ts`）、音频与 WebAudio 合成音效。`core` 不包含任何单关业务代码。
- **`src/shells/`**：高仿真通用交互外壳（`PhoneFrame`、`ChatApp`、`DesktopOS`、`Browser`、`VideoCall`、`MeetingApp`）。所有外壳完全数据驱动，不写死任何剧情文案，通过渲染插槽把 `<Clue>` 挂载权交给关卡层。
- **`src/levels/<id>/`**：完全独立的关卡插件。每关自有 `index.ts`（元数据 + 懒加载入口）、`clues.ts`（5 条破绽）、`script.ts`（剧情与台词）、`Level.tsx`、`Level.module.css` 及 `media.json`。各关代码按需分包懒加载，互不 import。
- **`src/content/cases/`**：每篇案例为独立 `.ts` 文件，由 `index.ts` 通过 `import.meta.glob` 自动聚合。
- **`scripts/generate-media.mjs`**：构建外媒体管线，扫描所有 `src/levels/*/media.json`，按“图片 → 语音 → 视频”顺序通过 `execFileSync` 直接调用 `mmx.mjs` 生成静态资产并用 `sharp` 输出压缩 `.webp`。

## 2. 关键不变量（自动化测试保护）

`src/core/levels/registry.test.ts`、`scoring.test.ts` 与 `grading.test.ts` 在每次 CI / 提交前自动断言：

1. 注册表恰好存在 7 关，且 `order` 严格为 `1..7`；
2. 每关恰好定义 5 个不重复的破绽 ID 及合法结果类型（`safe | partial | scammed`）；
3. 每关关联的所有 `caseIds` 都能在案例库中解析；
4. 所有 `media.json` 声明的输出媒体在 `public/` 目录下真实存在；
5. 评分公式与等级边界（90 / 78 / 62 / 45）与通关固定寄语逐字一致。
