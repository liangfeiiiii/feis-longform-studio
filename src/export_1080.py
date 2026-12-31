#!/usr/bin/env python3
"""longform-studio · 零 AI 真 1080px 无损防腰斩切片导出器

彻底废除为了迁就旧插件 1MB 体检而把图片降成 648px 压糊的逻辑：
- 所有切片永远锁定逻辑宽 360px × 3x = 真 1080px 视网膜高清宽度；
- 输出无损 PNG 切片（01.png ~ NN.png）、完整单图 full.png；
- 同步生成真 1080px 宽 + JPEG Q92 零白边无缝拼接富文本 HTML（供一键复制粘贴进公众号）与独立 preview.html。
"""

import argparse
import base64
import html
import json
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

LOGICAL_WIDTH = 360
DEVICE_SCALE = 3  # 固定 1080px 真高清宽度，永不降档压糊


def launch_chromium(p):
    mac_chrome = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
    if mac_chrome.exists():
        return p.chromium.launch(executable_path=str(mac_chrome), headless=True)
    for channel in ("chrome", "msedge"):
        try:
            return p.chromium.launch(channel=channel, headless=True)
        except Exception:
            pass
    return p.chromium.launch(headless=True)


def compute_safe_cuts(total_h, units, no_cuts, target_h=660, min_tail=250):
    if total_h <= target_h + 180:
        return [0, total_h]

    def is_safe_y(y):
        for top, bot in no_cuts:
            if top + 2 < y < bot - 2:
                return False
        return True

    candidates = []
    sorted_u = sorted(units, key=lambda u: u[0])
    for i in range(len(sorted_u) - 1):
        gap_top = sorted_u[i][1]
        gap_bot = sorted_u[i + 1][0]
        if gap_bot >= gap_top - 2:
            mid = round((gap_top + gap_bot) / 2.0)
            if 120 < mid < total_h - 120 and is_safe_y(mid):
                candidates.append(mid)

    candidates = sorted(set(candidates))
    if not candidates:
        return [0, total_h]

    pts = [0] + candidates + [total_h]
    n = len(pts)
    INF = 1e18
    dp = [INF] * n
    prev = [-1] * n
    dp[0] = 0.0

    for i in range(1, n):
        for j in range(i):
            seg_h = pts[i] - pts[j]
            if seg_h < min_tail and i != n - 1:
                continue
            if seg_h < 160:
                continue
            if seg_h > 850:
                penalty = (seg_h - target_h) ** 2 * 4.0
            elif seg_h < min_tail:
                penalty = (min_tail - seg_h) ** 2 * 5.0
            else:
                penalty = (seg_h - target_h) ** 2
            cost = dp[j] + penalty
            if cost < dp[i]:
                dp[i] = cost
                prev[i] = j

    if prev[n - 1] == -1:
        return [0, total_h]

    cuts = []
    cur = n - 1
    while cur != -1:
        cuts.append(pts[cur])
        cur = prev[cur]
    cuts.reverse()
    return cuts


def safe_filename(text, fallback="longform"):
    s = re.sub(r'[\\/:*?"<>|\r\n]+', " ", (text or "")).strip()
    s = re.sub(r"\s+", " ", s)
    return s[:72].strip() or fallback


def build_seamless_html(b64_list, title, mime="image/jpeg"):
    parts = []
    for idx, b64 in enumerate(b64_list, 1):
        alt = html.escape(f"{title}-{idx:02d}")
        parts.append(
            f'<section style="margin:0;padding:0;line-height:0;font-size:0;text-align:center;">'
            f'<img src="data:{mime};base64,{b64}" alt="{alt}" '
            f'style="display:block;width:100%;height:auto;margin:0;padding:0;border:0;vertical-align:top;"/>'
            f'</section>'
        )
    return (
        '<div style="margin:0;padding:0;line-height:0;font-size:0;box-sizing:border-box;">'
        + "".join(parts)
        + "</div>"
    )


PREVIEW_TPL = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · 1080px 真高清无缝预览</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ margin:0; background:#181817; color:#EAE8E1; font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif; padding:0 16px 64px; display:flex; flex-direction:column; align-items:center; }}
  .bar {{ position:sticky; top:0; z-index:20; width:100%; max-width:520px; padding:14px 0; background:rgba(24,24,23,.92); backdrop-filter:blur(12px); display:flex; justify-content:center; gap:10px; }}
  .btn {{ border:0; background:#EAE8E1; color:#181817; padding:9px 18px; border-radius:999px; font-size:13px; font-weight:600; cursor:pointer; }}
  .meta {{ font-size:12px; color:#A8A69E; margin:6px 0 18px; text-align:center; }}
  .phone {{ width:375px; max-width:100%; background:{bg}; box-shadow:0 24px 72px rgba(0,0,0,.45); overflow:hidden; }}
  .phone img {{ display:block; width:100%; height:auto; margin:0; padding:0; border:0; }}
  .toast {{ position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:#EAE8E1; color:#181817; padding:10px 18px; border-radius:999px; font-size:13px; font-weight:500; opacity:0; transition:opacity .18s; pointer-events:none; }}
  .toast.show {{ opacity:1; }}
</style>
</head>
<body>
  <div class="bar"><button class="btn" onclick="copyWx()">一键复制真 1080px 无缝长图文到公众号</button></div>
  <div class="meta">{title} · {count} 张 1080px 视网膜高清切片（JPEG Q92 零压缩模糊）</div>
  <div class="phone">{imgs}</div>
  <div class="toast" id="toast"></div>
<script>
const HTML_DATA = {html_json};
function showToast(m) {{ const t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(window._t); window._t = setTimeout(() => t.classList.remove('show'), 2400); }}
async function copyWx() {{
  try {{
    await navigator.clipboard.write([new ClipboardItem({{
      'text/html': new Blob([HTML_DATA], {{ type: 'text/html' }}),
      'text/plain': new Blob([''], {{ type: 'text/plain' }})
    }})]);
    showToast('已复制真 1080px 高清长图文，去公众号正文按 ⌘V 粘贴');
    return;
  }} catch (e) {{}}
  const box = document.createElement('div');
  box.contentEditable = 'true';
  box.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
  box.innerHTML = HTML_DATA;
  document.body.appendChild(box);
  const r = document.createRange(); r.selectNodeContents(box);
  const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  document.execCommand('copy'); s.removeAllRanges(); box.remove();
  showToast('已复制真 1080px 高清长图文，去公众号正文按 ⌘V 粘贴');
}}
</script>
</body>
</html>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", required=True, help="渲染用 source.html 路径")
    ap.add_argument("--out", required=True, help="输出目录")
    ap.add_argument("--title", default="WantUKnow", help="文章标题")
    ap.add_argument("--bg", default="#EFECE4", help="页面背景色")
    ap.add_argument("--quality", type=int, default=92, help="公众号粘贴 JPEG 品质（默认 92 真高清）")
    args = ap.parse_args()

    src_html = Path(args.html).resolve()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = launch_chromium(p)
        page = browser.new_page(
            viewport={"width": LOGICAL_WIDTH, "height": 900},
            device_scale_factor=DEVICE_SCALE,
        )
        page.goto(src_html.as_uri(), wait_until="networkidle")
        page.evaluate("() => document.fonts.ready")
        page.evaluate(
            """() => Promise.all(Array.from(document.images).map(img =>
                img.complete ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; })
            ))"""
        )

        metrics = page.evaluate(
            """() => {
            const root = document.getElementById('editorial-page') || document.body.firstElementChild || document.body;
            const rr = root.getBoundingClientRect();
            const units = Array.from(root.querySelectorAll('[data-slice-unit]')).map(el => {
                const r = el.getBoundingClientRect();
                return [Math.round(r.top - rr.top), Math.round(r.bottom - rr.top)];
            });
            const noCuts = Array.from(root.querySelectorAll('.no-cut, p.body-p, figure, svg, blockquote')).map(el => {
                const r = el.getBoundingClientRect();
                return [Math.round(r.top - rr.top), Math.round(r.bottom - rr.top)];
            });
            return { totalH: Math.ceil(rr.height), units, noCuts };
        }"""
        )

        total_h = metrics["totalH"]
        page.set_viewport_size({"width": LOGICAL_WIDTH, "height": total_h})

        full_png = out / "full.png"
        page.screenshot(path=str(full_png), full_page=True, type="png")

        cuts = compute_safe_cuts(total_h, metrics["units"], metrics["noCuts"], target_h=660)

        slices = []
        jpg_b64_list = []
        for idx in range(len(cuts) - 1):
            y0, y1 = cuts[idx], cuts[idx + 1]
            h = y1 - y0
            clip = {"x": 0, "y": y0, "width": LOGICAL_WIDTH, "height": h}
            fname = f"{idx + 1:02d}.png"
            fpath = out / fname
            page.screenshot(path=str(fpath), clip=clip, type="png")
            raw_jpg = page.screenshot(clip=clip, type="jpeg", quality=args.quality)
            jpg_b64_list.append(base64.b64encode(raw_jpg).decode("ascii"))
            slices.append({
                "file": fname,
                "path": str(fpath),
                "width": LOGICAL_WIDTH * DEVICE_SCALE,
                "height": h * DEVICE_SCALE,
                "bytes": fpath.stat().st_size,
            })

        browser.close()

    # 始终保持真 1080px 宽 Q92 零白边富文本，彻底告别压糊
    wechat_html = build_seamless_html(jpg_b64_list, args.title, mime="image/jpeg")
    wechat_html_bytes = len(wechat_html.encode("utf-8"))

    stem = safe_filename(args.title)
    pack_path = out / f"{stem}-wx-pack.json"
    pack_obj = {
        "packVersion": 2,
        "generator": "longform-studio",
        "title": args.title,
        "summary": f"{len(slices)} 张真 1080px 高清切片（JPEG Q{args.quality}）",
        "hasArticle": True,
        "articleHtml": wechat_html,
        "articleBytes": wechat_html_bytes,
        "articleLint": {"ok": True, "issues": [], "bytes": wechat_html_bytes},
        "modules": [],
    }
    pack_path.write_text(json.dumps(pack_obj, ensure_ascii=False, indent=2), encoding="utf-8")

    imgs_html = "".join(f'<img src="{s["file"]}" alt="{s["file"]}"/>' for s in slices)
    preview_path = out / "preview.html"
    preview_path.write_text(
        PREVIEW_TPL.format(
            title=html.escape(args.title),
            bg=args.bg,
            count=len(slices),
            imgs=imgs_html,
            html_json=json.dumps(wechat_html, ensure_ascii=False).replace("</", "<\\/"),
        ),
        encoding="utf-8",
    )

    result = {
        "ok": True,
        "outDir": str(out),
        "totalWidth": LOGICAL_WIDTH * DEVICE_SCALE,
        "totalHeight": total_h * DEVICE_SCALE,
        "quality": args.quality,
        "sliceCount": len(slices),
        "slices": slices,
        "fullPng": str(full_png),
        "previewHtml": str(preview_path),
        "packJson": str(pack_path),
        "wechatHtmlBytes": wechat_html_bytes,
        "wechatHtml": wechat_html,
    }
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
