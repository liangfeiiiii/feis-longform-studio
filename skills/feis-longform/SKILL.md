---
name: feis-longform
description: 公众号排版长图文版（feis-longform，人文杂志感高清长图文技能）：专为纯观点文章、思维模型与人文随笔设计（不做教程类代码/步骤排版）。与 Antigravity 右侧栏插件长图文积木台（longform-studio）及 Pinterest 灵感库（pinterest-board）协同工作：AI 只负责审稿、搜图与产出极短积木清单，用户在右侧栏零 Token 自由切换 9 套风格预设与 35 种积木版式、全维随机灵感骰子、拖入新字体热插拔、插件内置持久化图池（assets/pool），以及真 1080px 无损高清导出贴进公众号。
---

# 公众号排版长图文版（feis-longform）

本技能专为纯文章（认知模型、商业观察、读书随笔、人物与观点长文，**不做软件教程、代码框或步骤条**）设计。核心分工为 **AI 负责审美策展与搜图，右侧栏插件 `longform-studio` 负责零 Token 积木调优与真 1080px 高清导出**。

- **配套右侧栏插件**：`~/.gemini/config/plugins/longform-studio/`（打开链接：`[长图文积木台](sidecar://longform-studio/panel/)`）
- **可选搜图插件**：`~/.gemini/config/plugins/pinterest-board/`
- **版面洁癖红线**：页首与刊尾仅留极轻品牌署名，**严禁期号、栏目分类、阅读时长、装饰分隔横线**。
- **清晰度硬红线**：所有导出切片锁定 **真 `1080px` 宽（3x 视网膜精度）+ JPEG Q92 / 无损 PNG**，严禁降档压糊。

---

## 一、标准省 Token 协作流程

当用户丢来一篇纯文章要求做成杂志长图文时，按以下 4 步执行（无需手写大段 HTML/CSS）：

1. **搜图并人工挑图（可选配图）**
   - 如已安装 `pinterest-board`，调用其 CLI 搜索 3 到 5 组契合文章情绪的高清图（如自然光影摄影、留白水墨枝干、暗纹山水），下载后先亲眼排查，剔除带水印、他人印章或伪透明棋盘格的次品。
2. **产出极短积木清单 JSON（约 30 到 50 行）**
   - 保留用户原文不删改，按节奏拆分 7 种积木：`hero`（封面）、`ink`（留白水墨开篇）、`chapter`（双语章眉）、`prose`（正文）、`quote`（金句）、`cinema`（摄影硬切幕）、`colophon`（刊尾落款）。
   - 选用初始风格预设（9 套）：`linen-eastern`（01 亚麻东方志）、`cotton-ink`（02 棉纸素墨）、`cold-math`（03 冷纸科学刊）、`night-ink`（04 夜读炭纸）、`cuvii-minimal`（05 素白极简志）、`pine-folio`（06 松烟书院）、`swiss-grid`（07 瑞士网格报）、`terracotta-warm`（08 陶土暖刊）、`indigo-press`（09 深海蓝印）。
   - **插件持久化图池**：保存文档时外部图片会自动归档进插件目录 `assets/pool/`，防止清理下载目录导致丢图。
   - **英文配字比例**：封面与章眉英文控制在每行 3 到 6 个词，交由高挑衬线 `Cormorant Garamond` 或 `Cinzel` 以中文约 55% 高度紧字距排布，水墨留白手写英文字采用 `La Belle Aurore`。
3. **写入右侧栏积木台交给用户把玩**
   ```bash
   node ~/.gemini/config/plugins/longform-studio/src/cli.mjs --tool save_doc --args-file "<doc_payload.json>"
   ```
   - 在回复中给出 `[打开长图文积木台](sidecar://longform-studio/panel/?doc=<id>)`，后续换风格、单块换版式与字体、点随机骰子、拖入本地新字体、改错字换图以及导出复制，全部在右侧栏零 Token 完成。
4. **需要直接导出成片时**
   ```bash
   node ~/.gemini/config/plugins/longform-studio/src/cli.mjs --tool export_longform --args '{"docId":"<id>","quality":92}'
   ```

---

## 二、内置字体与 Cuvii 中文排印规范

- **内置可商用中文字体**：`白无常篆变`（`Baiwuchang Zhuanbian`，附 5040 字表缺字提醒）、`白无常可可体`（细 `BWCKKT Light` / 常规 `BWCKKT` / 粗 `BWCKKT Bold`）。
- **内置开源英文字体（SIL OFL 1.1）**：`Cormorant Garamond`、`Cinzel`、`La Belle Aurore`、`Jost`。
- **系统字体与热插拔**：默认同时支持系统宋体与细黑体；可在右侧栏字体库随时拖入你本机拥有合法授权的 `.ttf` / `.otf` / `.woff2` 中英文字体热插拔，即拖即用。
- **Cuvii 排印预处理**：中西文自动四分留白；数值与单位绑定不断行；译名中圆点 `·` 绝不落行首；自动锁定段尾防孤字；居中金句末尾标点自动做视觉悬挂补偿。
