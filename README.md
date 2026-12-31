<div align="center">

# 长图文积木台 · feis-longform-studio

> **面向 Antigravity 的人文杂志感公众号长图文插件**
> 把「AI 审美策展与找图」和「本地零 Token 积木微调、换字热插拔、真 1080px 无损导出」拆开来做，支持 macOS 与 Windows 双端运行

[![Antigravity Plugin](https://img.shields.io/badge/Antigravity-Sidecar%20%2B%20CLI%20Plugin-1D1D1F)](#macOS-安装)
[![Platform](https://img.shields.io/badge/平台支持-macOS%20%7C%20Windows-0071E3)](#Windows-安装)
[![Zero Node Deps](https://img.shields.io/badge/Node.js-零第三方依赖-30D158)](#环境要求)
[![License](https://img.shields.io/badge/License-MIT-FF8C00)](LICENSE)

<br>

**克隆这一个仓库，直接带走两样东西：Antigravity 原生右侧栏插件 `longform-studio` 和配套排版技能 `feis-longform`。**

面向纯观点文章、思维模型与人文随笔，不做软件教程代码块或步骤条，全部内容与导出流程均在本机运行。

[界面预览](#界面预览) · [四套风格](#四套风格) · [为什么做这个](#为什么做这个) · [核心能力](#核心能力) · [目录结构](#目录结构) · [环境要求](#环境要求) · [安装方式](#macOS-安装) · [配合 AI 使用](#配合-ai-使用) · [许可证](#许可证)

</div>

---

## 界面预览

<p align="center">
  <img src="assets/panel-preview.png" alt="长图文积木台 · Antigravity 原生右侧栏工作台预览" width="100%" />
</p>

左侧是长卷精修视图，鼠标滚轮顺滑浏览整篇长文，点击任意积木即可在右侧面板调版式、换字体、改字或换图，悬停积木边缘可随时在任意位置插入新块。右侧是智能分页灯箱视图，按完整积木边界自动分页铺开，顶栏一键在「长卷」与「分页」之间切换。

---

## 四套风格

<p align="center">
  <img src="assets/styles-preview.png" alt="长图文积木台 · 四套高定杂志风格对比预览" width="100%" />
</p>

| 编号 | 风格预设 | 纸面与色彩 | 适用文章 |
| :--- | :--- | :--- | :--- |
| **01** | **亚麻东方志** | 双向粗亚麻画布 + 明暗摄影硬切 + 朱砂点题 | 认知随笔、美学观察、情绪叙事长文 |
| **02** | **棉纸素墨** | 暖灰棉纸 + 非对称叠压构图 + 灰蓝细线 | 读书笔记、人物访谈、温和观点长文 |
| **03** | **冷纸科学刊** | 冷矿纸白 + 左竖标尺 + 暗朱砂强调 | 思维模型、商业复盘、理性思辨文章 |
| **04** | **夜读炭纸** | 深炭纸面 + 暖灰白墨 + 暗调水墨留白 | 深夜随笔、摄影画报、极简短章 |

原创工作流与画廊示例署名 **非叔的AIGC**。

---

## 为什么做这个

以前让 AI 帮着做公众号杂志长图文，很快会撞上三面墙。

第一面墙是烧 Token。每次排一篇长文，AI 都要从头吐几百行 HTML 和 CSS。你要是想把封面换个版式，或者把某一段金句换成斜体，又得把整篇上下文再发回去返工一遍。

第二面墙是成图发糊。不少旧工具为了迁就插件里 1MB 的体积红线，会把整篇切片降档压到 648px 宽。发到现在的手机屏幕上再经过微信二次压缩，中文字边缘全是毛刺。其实粘贴进公众号后台时，每张切片会单独上传到微信图床，根本不需要把整图压糊。

第三面墙是改不了字，英文也容易显得碎。网页默认字体配出来的英文往往太小、字距太散，看着像页脚小字。成图一旦生成，想临时换个新收集的好看字体就得全盘重来。

干脆把整套活拆成两半。AI 只负责看文章、配图和吐出一份 30 到 50 行的极简积木清单，省掉九成以上的输出 Token。剩下的换风格、换单块版式、随机抽搭配、拖新字体、改错字和真 1080px 无损切片，全部搬进 Antigravity 右侧栏本地零 Token 完成。

---

## 核心能力

- **AI 极简出积木，右侧栏零 Token 精修**：7 种独立积木（开篇封面 `hero`、留白水墨 `ink`、双语章眉 `chapter`、正文段落 `prose`、金句落版 `quote`、摄影硬切 `cinema`、刊尾落款 `colophon`），每块均可单独换版式、换字体、上下调序或增删。
- **随机灵感骰子**：卡在审美选择困难时，点一下顶栏随机按钮，自动在当前风格下重排各积木变体与字库组合，帮创作者撞出意料之外的版面火花。
- **真 1080px 视网膜高清无损导出**：导出器固定逻辑宽 `360px × 3x = 1080px` 真高清宽度，结合动态规划避开文字和图块防腰斩切片，同时产出无损 PNG 切片、完整 `full.png`、本地 `preview.html`，以及 JPEG Q92 零白边富文本剪贴板，点一下直接去公众号正文 `⌘V` / `Ctrl+V` 粘贴。
- **高定开源英文字体开箱自带**：随仓附带 4 套 SIL OFL 1.1 开源英文字体，分别是高挑古典衬线 `Cormorant Garamond`、罗马铭文 `Cinzel`、单线钢笔手写 `La Belle Aurore` 和几何无衬线 `Jost`，按中文 55% 高度紧字距排布，告别碎小廉价感。
- **本地新字体拖入热插拔**：看到喜欢的中英文字体，把 `.ttf` / `.otf` / `.woff2` 直接拖进右侧栏字库抽屉，立刻注册进全局与单块选择器并在导出 1080px 时自动嵌入。
- **严格内置 Cuvii 中文排印预处理**：中西文自动加四分留白，数值与单位绑定不断行，中文译名中圆点 `·` 绝不落行首，段尾自动锁定防孤字，居中金句末尾标点自动做视觉悬挂补偿。
- **直连 Pinterest 原图池**：如本机已安装配套的 [antigrative-pinterest-board](https://github.com/liangfeiiiii/antigrative-pinterest-board) 插件，下载过的高清原图会自动出现在积木换图池里，点一下就能换上画布。

---

## 目录结构

```text
feis-longform-studio/
├── plugin.json                      # Antigravity 插件清单
├── assets/
│   ├── logo.svg                     # 插件矢量图标
│   ├── panel-preview.png            # 右侧栏工作台实机预览图
│   └── styles-preview.png           # 四套风格 1080px 对比展图
├── sidecars/
│   └── panel/
│       ├── sidecar.json             # Antigravity Sidecar 右侧栏配置
│       └── main.mjs                 # Sidecar + 本地独立浏览器双模式服务
├── src/
│   ├── core.mjs                     # 文档存储、字体热插拔、图池直连与导出调度
│   ├── renderer.mjs                 # 4 套风格预设、7 种积木与 Cuvii 排印引擎
│   ├── cli.mjs                      # 供 AI Agent 调用的极简 Node CLI
│   ├── export_1080.py               # 真 1080px（3x）无损防腰斩切片导出器
│   └── ui/
│       └── app.html                 # 单文件自包含右侧栏积木工作台前端
├── fonts/
│   ├── CormorantGaramond*.ttf       # SIL OFL 1.1 高挑古典英文字体
│   ├── Cinzel.ttf                   # SIL OFL 1.1 罗马铭文英文字体
│   ├── LaBelleAurore.ttf            # SIL OFL 1.1 单线钢笔手写体
│   ├── Jost.ttf                     # SIL OFL 1.1 几何无衬线体
│   ├── OFL-NOTICE.md                # 开源字体授权与本地字体导入说明
│   ├── local/                       # 留空目录，可放本地授权字体（已加入 .gitignore）
│   └── custom/                      # 面板拖入自定义字体存储目录（已加入 .gitignore）
├── skills/
│   ├── longform-studio/SKILL.md     # 插件内置操作与 CLI 技能
│   └── feis-longform/SKILL.md       # 配套纯文章人文长图文策展技能
├── install.sh                       # macOS / Linux 一键安装脚本
├── install.ps1                      # Windows PowerShell 一键安装脚本
├── LICENSE
└── README.md
```

---

## 环境要求

1. **Antigravity 桌面端** 与 **Node.js 20+**（插件后端零外部 npm 依赖，无需 `npm install`）。
2. **Python 3.10+** 与 **Playwright**（用于真 `1080px` 无损渲染与防腰斩切图）：
   ```bash
   pip install playwright
   ```
   导出器会自动调用本机已安装的 Google Chrome 或 Microsoft Edge，一般无需再单独下载 Chromium 内核。
3. **可选搭档**：安装 [antigrative-pinterest-board](https://github.com/liangfeiiiii/antigrative-pinterest-board) 后，可由 AI 直接免登录搜索并下载高清 Pinterest 原图无缝送入本插件。

---

## macOS 安装

```bash
git clone https://github.com/liangfeiiiii/feis-longform-studio.git
cd feis-longform-studio
chmod +x install.sh && ./install.sh
```

脚本会自动安装插件至 `~/.gemini/config/plugins/longform-studio/`，同步安装配套全局技能 `feis-longform`，并自动保留你本机已放进 `fonts/local/` 和 `fonts/custom/` 的所有自定义字体。重启或刷新 Antigravity 即可在右侧栏看到 **长图文积木台**。

---

## Windows 安装

打开 PowerShell，依次执行：

```powershell
git clone https://github.com/liangfeiiiii/feis-longform-studio.git
cd feis-longform-studio
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

脚本会自动探测本机 Python 3.10+ 并写入 `sidecar.json` 环境变量。若需要自定义导出根目录，可追加 `-OutputRoot "D:\Longform"` 参数。重启 Antigravity 后在右侧栏打开 **长图文积木台** 即可使用。

---

## 配合 AI 使用

安装完成后，在 Antigravity 对话里直接把纯文章正文丢给 AI，套用下面任意一句即可：

```text
用 feis-longform 帮我把这篇文章排成亚麻东方志风格的长图文，配几张干净的氛围图后直接导入长图文积木台。
```

```text
打开长图文积木台，我想换一套字体和版式自己微调。
```

AI 会把文章整理成几十行积木清单写入插件并弹出右侧栏入口。之后切换 4 套风格、点单块改版式或字体、摇随机骰子、拖入本地新字体，以及一键复制真 `1080px` 无缝长图文贴进微信公众号，全都零 Token 在本机完成。

### 独立浏览器调试模式

如果想在普通浏览器里大屏调试前端，直接在插件目录启动即可（默认监听 `127.0.0.1:17896`）：

```bash
node ~/.gemini/config/plugins/longform-studio/sidecars/panel/main.mjs
```

---

## 字体与版权说明

本仓库随附的 4 款英文字体（`Cormorant Garamond`、`Cinzel`、`La Belle Aurore`、`Jost`）均为 **SIL Open Font License 1.1** 开源字体，详细清单见 [fonts/OFL-NOTICE.md](fonts/OFL-NOTICE.md)。

仓库不包含任何第三方非开源商业中文字体文件。你可以将自己已获合法授权的 `.ttf` / `.otf` / `.woff2` 字体直接拖入右侧栏「字体」抽屉热插拔使用，`.gitignore` 已默认隔离 `fonts/local/` 与 `fonts/custom/` 下的全部字体二进制文件，避免提交代码时意外外泄。

---

## 许可证

本项目基于 [MIT License](LICENSE) 开源，允许自由使用、修改和分发（包括商业用途），前提是保留原始版权声明与许可声明。完整条款请参阅 [LICENSE](LICENSE) 文件。

Copyright © 2026 FEIS DESIGN
