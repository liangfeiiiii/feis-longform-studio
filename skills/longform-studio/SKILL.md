---
name: longform-studio
description: 打开长图文积木台右侧栏面板（Sidecar + CLI），用于纯文章的公众号人文长图文积木式排版、一键换风格预设、单块换字体与版式、随机抽卡激发灵感、拖拽安装本地新字体以及真 1080px 高清导出。
---

# 长图文积木台（longform-studio）

本插件采用 **Antigravity 原生 Sidecar 右侧栏 + 本地 Node CLI** 运行，零外部 npm 依赖，与 `pinterest-board` 协同闭环。

## 打开右侧面板

- 直接打开面板：[长图文积木台](sidecar://longform-studio/panel/)
- 打开指定文章：`[打开长图文积木台](sidecar://longform-studio/panel/?doc=<文档ID>)`

## AI 极简省 Token 写入积木清单（推荐工作流）

AI 不再手写大段 HTML/CSS，只需：
1. 调用 `pinterest-board` CLI 搜索并下载 3 到 5 张高清原图；
2. 通读文章，按 7 种积木（`hero`、`ink`、`chapter`、`prose`、`quote`、`cinema`、`colophon`）组织极短 JSON，通过 CLI 写入积木台：
   ```bash
   node ~/.gemini/config/plugins/longform-studio/src/cli.mjs --tool save_doc --args-file "<积木清单.json>"
   ```
3. 在对话中给出 `[打开长图文积木台](sidecar://longform-studio/panel/?doc=<id>)`，后续换风格、换字体、随机骰子、改字换图与真 `1080px` 高清导出全部在右侧栏零 Token 本地完成。
