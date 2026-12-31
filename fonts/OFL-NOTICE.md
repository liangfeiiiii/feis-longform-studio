# 字体版权与扩展说明

本仓库 `fonts/` 根目录随附的 4 套英文字体均采用 **SIL Open Font License 1.1（OFL-1.1）** 开源授权，可自由用于个人与商业出版项目：

| 字体文件 | 家族名 | 适用位置 | 授权协议 |
| :--- | :--- | :--- | :--- |
| `CormorantGaramond.ttf` / `CormorantGaramond-Italic.ttf` | Cormorant Garamond | 封面高挑古典英文、章眉副标 | SIL OFL 1.1 |
| `Cinzel.ttf` | Cinzel | 罗马铭文全大写英文 | SIL OFL 1.1 |
| `LaBelleAurore.ttf` | La Belle Aurore | 留白水墨页单线钢笔手写字 | SIL OFL 1.1 |
| `Jost.ttf` | Jost | 几何人文无衬线品牌标 | SIL OFL 1.1 |

## 如何加入你自己的中英文字体

本仓库不包含任何第三方非开源中文字体二进制文件。你可以通过两种方式无痛接入自己拥有授权的字体：

1. **右侧栏拖入热插拔（推荐）**：打开 Antigravity 右侧栏「长图文积木台」→ 点击顶栏「字体」抽屉 → 将任意 `.ttf` / `.otf` / `.woff2` 字体文件拖入上传区，立即注册进全局与单块字体选择器，实时渲染并在导出 1080px 时自动嵌入。
2. **放入本地字体目录**：将本机授权字体放入已安装插件目录的 `fonts/custom/` 下，重启或刷新面板即可识别。

> 本仓库 `.gitignore` 已默认屏蔽 `fonts/local/` 与 `fonts/custom/` 下的所有字体二进制文件，防止二次开发提交时误推受版权保护的个人字体。
