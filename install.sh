#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
PLUGINS_ROOT="$HOME/.gemini/config/plugins"
SKILLS_ROOT="$HOME/.gemini/config/skills"
PLUGIN_DEST="$PLUGINS_ROOT/longform-studio"
SKILL_DEST="$SKILLS_ROOT/feis-longform"

if ! command -v node >/dev/null 2>&1; then
  echo "未检测到 Node.js，请先安装 Node.js 20+" >&2
  exit 1
fi

PY_BIN=""
for cand in "/usr/local/opt/python@3.13/bin/python3.13" "/opt/homebrew/bin/python3" "$(command -v python3 || true)" "$(command -v python || true)"; do
  if [ -n "$cand" ] && [ -x "$cand" ]; then
    if "$cand" -c "import playwright" >/dev/null 2>&1; then
      PY_BIN="$cand"
      break
    fi
    if [ -z "$PY_BIN" ]; then
      PY_BIN="$cand"
    fi
  fi
done

if [ -z "$PY_BIN" ]; then
  echo "未检测到 Python 3，请先安装 Python 3.10+ 与 playwright" >&2
  exit 1
fi

mkdir -p "$PLUGIN_DEST/fonts/local" "$PLUGIN_DEST/fonts/custom" "$PLUGIN_DEST/assets" "$PLUGIN_DEST/src" "$PLUGIN_DEST/sidecars" "$PLUGIN_DEST/skills"

cp -f "$REPO_ROOT/plugin.json" "$PLUGIN_DEST/"
cp -f "$REPO_ROOT/assets/logo.svg" "$PLUGIN_DEST/assets/"
cp -Rf "$REPO_ROOT/sidecars/panel" "$PLUGIN_DEST/sidecars/"
cp -Rf "$REPO_ROOT/src/"* "$PLUGIN_DEST/src/"
cp -Rf "$REPO_ROOT/skills/longform-studio" "$PLUGIN_DEST/skills/"

# 仅同步开源英文字体，严格保护用户本机已有的 fonts/local 与 fonts/custom
cp -f "$REPO_ROOT/fonts/"*.ttf "$PLUGIN_DEST/fonts/"
cp -f "$REPO_ROOT/fonts/OFL-NOTICE.md" "$PLUGIN_DEST/fonts/"
chmod +x "$PLUGIN_DEST/src/export_1080.py"

# 同步安装配套全局技能 feis-longform（不覆盖用户自定义脚本与字体）
mkdir -p "$SKILL_DEST"
cp -f "$REPO_ROOT/skills/feis-longform/SKILL.md" "$SKILL_DEST/SKILL.md"

# 将检测到的 Python 路径写入 sidecar.json 环境变量
"$PY_BIN" - "$PLUGIN_DEST/sidecars/panel/sidecar.json" "$PY_BIN" <<'PY'
import json, sys
from pathlib import Path
p = Path(sys.argv[1])
cfg = json.loads(p.read_text(encoding="utf-8"))
env = cfg.get("env") or {}
env["PYTHONUTF8"] = "1"
env["LONGFORM_PYTHON"] = sys.argv[2]
cfg["env"] = env
p.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
PY

echo "安装完成："
echo "  插件目录 -> $PLUGIN_DEST"
echo "  配套技能 -> $SKILL_DEST"
echo "  Python   -> $PY_BIN"
if ! "$PY_BIN" -c "import playwright" >/dev/null 2>&1; then
  echo ""
  echo "提示：检测到当前 Python 尚未安装 playwright，导出 1080px 长图前请执行："
  echo "  $PY_BIN -m pip install playwright"
fi
echo ""
echo "请重启或刷新 Antigravity，在右侧栏打开「长图文积木台」即可使用。"
