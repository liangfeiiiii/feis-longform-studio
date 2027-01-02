// longform-studio · 积木长图文 HTML 渲染器（用于真 1080px 导出，与前端预览像素级同构）
// 严格执行 Cuvii 中文排印规范 + 对标「無山」紧咬高挑英文字体比例 + 四套高定风格预设

import { pathToFileURL } from 'node:url';

export const STYLE_PRESETS = {
  'linen-eastern': {
    id: 'linen-eastern',
    name: '01 亚麻东方志',
    desc: '粗亚麻画布 · 明暗摄影硬切 · 正黑配斜宋',
    bg: '#EFECE4',
    texture: 'linen',
    ink: '#2C2924',
    inkBody: '#3A3731',
    muted: '#767066',
    accent: '#9E3427',
    rule: 'rgba(44, 41, 36, 0.18)',
    defaults: {
      titleFont: 'Baiwuchang Zhuanbian',
      subtitleFont: 'BWCKKT',
      bodyFont: 'PingFang SC',
      enSerifFont: 'Cormorant Garamond',
      enScriptFont: 'La Belle Aurore',
      enSansFont: 'Jost',
      quoteFont: 'Songti SC',
    },
  },
  'cotton-ink': {
    id: 'cotton-ink',
    name: '02 棉纸素墨',
    desc: '暖灰棉纸 · 非对称错落 · 灰蓝极细线',
    bg: '#F3F2ED',
    texture: 'cotton',
    ink: '#222220',
    inkBody: '#3A3A37',
    muted: '#72716B',
    accent: '#2F4054',
    rule: 'rgba(34, 34, 32, 0.2)',
    defaults: {
      titleFont: 'Songti SC',
      subtitleFont: 'BWCKKT',
      bodyFont: 'Hiragino Sans GB',
      enSerifFont: 'Cormorant Garamond',
      enScriptFont: 'La Belle Aurore',
      enSansFont: 'Jost',
      quoteFont: 'Songti SC',
    },
  },
  'cold-math': {
    id: 'cold-math',
    name: '03 冷纸科学刊',
    desc: '冷矿纸白 · 暗朱砂标尺 · 冷静思辨期刊',
    bg: '#F1F2EE',
    texture: 'cotton',
    ink: '#191B1E',
    inkBody: '#31353B',
    muted: '#697078',
    accent: '#A6342A',
    rule: 'rgba(25, 27, 30, 0.18)',
    defaults: {
      titleFont: 'BWCKKT',
      subtitleFont: 'Songti SC',
      bodyFont: 'Hiragino Sans GB',
      enSerifFont: 'Cinzel',
      enScriptFont: 'Cormorant Garamond',
      enSansFont: 'Jost',
      quoteFont: 'Songti SC',
    },
  },
  'night-ink': {
    id: 'night-ink',
    name: '04 夜读炭纸',
    desc: '深炭纸面 · 暖灰白墨 · 暗调沉浸画报',
    bg: '#181817',
    texture: 'cotton',
    ink: '#EAE8E1',
    inkBody: '#CFCDC4',
    muted: '#8D8B83',
    accent: '#C46352',
    rule: 'rgba(234, 232, 225, 0.2)',
    defaults: {
      titleFont: 'Baiwuchang Zhuanbian',
      subtitleFont: 'BWCKKT',
      bodyFont: 'PingFang SC',
      enSerifFont: 'Cormorant Garamond',
      enScriptFont: 'La Belle Aurore',
      enSansFont: 'Jost',
      quoteFont: 'Songti SC',
    },
  },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Cuvii 中文排版预处理器（防行首中圆点、中西文四分留白、数值单位不断行、防段尾孤字）
export function applyCuviiText(text, { emphasis = [], preventRunt = true } = {}) {
  let s = esc(String(text || '').trim());
  const stashed = [];
  const stash = (frag) => {
    const k = `\x00P${stashed.length}\x00`;
    stashed.push(frag);
    return k;
  };

  for (const em of emphasis || []) {
    const e = esc(em);
    if (e && s.includes(e)) {
      s = s.replace(e, stash(`<strong class="em-ink">${applyCuviiInner(e)}</strong>`));
    }
  }

  if (preventRunt && s.length > 12) {
    s = s.replace(/([\u4e00-\u9fff]{3,4}[。？！…」”]?)$/, (m) => stash(`<span class="nowrap">${m}</span>`));
  }

  s = applyCuviiInner(s);
  stashed.forEach((frag, idx) => {
    s = s.replace(`\x00P${idx}\x00`, frag);
  });
  return s;
}

function applyCuviiInner(s) {
  const toks = [];
  const hold = (frag) => {
    const k = `\x01T${toks.length}\x01`;
    toks.push(frag);
    return k;
  };

  // 中文译名中圆点防落行首
  while (/([\u4e00-\u9fffA-Za-z0-9])(·[\u4e00-\u9fffA-Za-z0-9])/.test(s)) {
    s = s.replace(
      /([\u4e00-\u9fffA-Za-z0-9])(·[\u4e00-\u9fffA-Za-z0-9])/,
      (_, a, b) => hold(`<span class="nowrap">${a}${b}</span>`),
    );
  }

  // 数值 + 单位锁定不断行
  s = s.replace(
    /(\d+(?:\.\d+)?)\s*(年|月|日|天|小时|分钟|秒|倍|成|%|万|亿|吨|张|条|段|版|种|组|个|次|px|KB|MB|GB)/g,
    (_, num, unit) => {
      if (unit === '%') return hold(`<span class="nowrap num">${num}%</span>`);
      const gap = unit.charCodeAt(0) > 127 ? '<span class="cjk-gap"></span>' : '';
      return hold(`<span class="nowrap"><span class="num">${num}</span>${gap}${unit}</span>`);
    },
  );

  // 短书名号不断行
  s = s.replace(/(《[^》]{1,10}》)/g, (m) => hold(`<span class="nowrap">${m}</span>`));

  // 中西文四分留白
  s = s.replace(/([\u4e00-\u9fff])[ \t]+([A-Za-z0-9])/g, '$1<span class="cjk-gap"></span>$2');
  s = s.replace(/([A-Za-z0-9%])[ \t]+([\u4e00-\u9fff])/g, '$1<span class="cjk-gap"></span>$2');
  s = s.replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, '$1<span class="cjk-gap"></span>$2');
  s = s.replace(/([A-Za-z0-9%])([\u4e00-\u9fff])/g, '$1<span class="cjk-gap"></span>$2');

  toks.forEach((frag, idx) => {
    s = s.replace(`\x01T${idx}\x01`, frag);
  });
  return s;
}

function formatCenteredLine(line) {
  const t = String(line || '').trim();
  if (t && '。？！，、；：'.includes(t[t.length - 1])) {
    return `${applyCuviiInner(esc(t.slice(0, -1)))}<span class="punct-hang">${esc(t[t.length - 1])}</span>`;
  }
  return applyCuviiInner(esc(t));
}

function buildTextureUri(kind, bgHex) {
  const encBg = encodeURIComponent(bgHex);
  if (kind === 'linen') {
    return (
      'data:image/svg+xml;utf8,' +
      `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'>` +
      `<defs>` +
      `<filter id='w1'><feTurbulence type='fractalNoise' baseFrequency='0.85 0.06' numOctaves='2' seed='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter>` +
      `<filter id='w2'><feTurbulence type='fractalNoise' baseFrequency='0.06 0.85' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter>` +
      `<filter id='g1'><feTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='2' seed='11' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter>` +
      `</defs>` +
      `<rect width='180' height='180' fill='${encBg}'/>` +
      `<rect width='180' height='180' filter='url(%23w1)' opacity='0.14'/>` +
      `<rect width='180' height='180' filter='url(%23w2)' opacity='0.13'/>` +
      `<rect width='180' height='180' filter='url(%23g1)' opacity='0.045'/>` +
      `</svg>`
    );
  }
  return (
    'data:image/svg+xml;utf8,' +
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>` +
    `<defs><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter></defs>` +
    `<rect width='200' height='200' fill='${encBg}'/>` +
    `<rect width='200' height='200' filter='url(%23n)' opacity='0.035'/>` +
    `</svg>`
  );
}

function imgSrcForExport(src) {
  if (!src) return '';
  if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://') || src.startsWith('file://')) {
    return src;
  }
  return pathToFileURL(src).href;
}

function fontStack(family, fallback) {
  if (!family) return fallback;
  return `"${family}", ${fallback}`;
}

export function buildExportHtml(doc, fontFiles = []) {
  const preset = STYLE_PRESETS[doc.style] || STYLE_PRESETS['linen-eastern'];
  const fonts = { ...preset.defaults, ...(doc.fonts || {}) };
  const brand = esc(doc.brand || 'WantUKnow');
  const textureUri = buildTextureUri(preset.texture, preset.bg);

  const fontFaceCss = fontFiles
    .map((f) => {
      const uri = pathToFileURL(f.path).href;
      const fmt = f.ext === '.otf' ? 'opentype' : f.ext === '.woff2' ? 'woff2' : 'truetype';
      const weight = f.weight || 400;
      const style = f.italic ? 'italic' : 'normal';
      return `@font-face { font-family: "${f.family}"; src: url("${uri}") format("${fmt}"); font-weight: ${weight}; font-style: ${style}; font-display: block; }`;
    })
    .join('\n');

  const blocksHtml = (doc.blocks || []).map((b) => renderBlock(b, { preset, fonts, brand })).join('\n');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${esc(doc.title || brand)}</title>
<style>
${fontFaceCss}
  :root {
    --bg: ${preset.bg};
    --ink: ${preset.ink};
    --ink-body: ${preset.inkBody};
    --muted: ${preset.muted};
    --accent: ${preset.accent};
    --rule: ${preset.rule};
    --f-title: ${fontStack(fonts.titleFont, '"Songti SC", "STSong", serif')};
    --f-sub: ${fontStack(fonts.subtitleFont, '"Songti SC", serif')};
    --f-body: ${fontStack(fonts.bodyFont, '"PingFang SC", "Hiragino Sans GB", sans-serif')};
    --f-en-serif: ${fontStack(fonts.enSerifFont, '"Cormorant Garamond", "Baskerville", Georgia, serif')};
    --f-en-script: ${fontStack(fonts.enScriptFont, '"La Belle Aurore", "Snell Roundhand", cursive')};
    --f-en-sans: ${fontStack(fonts.enSansFont, '"Jost", "Optima", "Helvetica Neue", sans-serif')};
    --f-quote: ${fontStack(fonts.quoteFont, '"Songti SC", "STSong", serif')};
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 360px;
    background: var(--bg);
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }
  .page {
    position: relative;
    width: 360px;
    background-color: var(--bg);
    background-image: url("${textureUri}");
    background-repeat: repeat;
    background-size: 180px 180px;
    overflow: hidden;
  }
  .cjk-gap { display: inline-block; width: 0.2em; }
  .nowrap { white-space: nowrap; }
  .num { font-variant-numeric: tabular-nums; }
  .em-ink { font-weight: 400; color: var(--ink); }
  .punct-hang { display: inline-block; width: 0; overflow: visible; }

  /* ---------- 1. HERO ---------- */
  .hero-cinema { position: relative; width: 360px; height: 552px; overflow: hidden; background: #141615; }
  .hero-cinema img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 42%; filter: brightness(0.84) contrast(1.06) saturate(0.92); }
  .hero-cinema::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(16,17,15,.30) 0%, rgba(16,17,15,.08) 28%, rgba(16,17,15,.26) 56%, rgba(12,13,11,.74) 100%); pointer-events: none; }
  .hero-cinema-inner { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; justify-content: space-between; padding: 28px 24px 32px; color: #F7F5EF; }
  .hero-brand { font-family: var(--f-en-sans); font-size: 11.5px; letter-spacing: 0.22em; color: rgba(247,245,239,0.88); }
  /* 紧咬高挑诗阵（彻底解决英文碎小低端感） */
  .hero-stack { margin-top: auto; margin-bottom: 30px; text-align: center; }
  .hero-zh { font-family: var(--f-title); font-size: 29px; font-weight: 400; line-height: 1.38; letter-spacing: 0.08em; color: #FAF8F2; text-shadow: 0 2px 16px rgba(0,0,0,0.36); }
  .hero-zh span { display: block; }
  .hero-en { margin: 8px 0; font-family: var(--f-en-serif); font-size: 14.5px; font-weight: 400; letter-spacing: 0.04em; line-height: 1.36; color: rgba(250,248,242,0.92); text-transform: uppercase; text-shadow: 0 1px 12px rgba(0,0,0,0.35); }
  .hero-en span { display: block; }
  .hero-foot { text-align: center; }
  .hero-foot-zh { font-family: var(--f-quote); font-size: 11.5px; letter-spacing: 0.22em; color: rgba(247,245,239,0.84); }
  .hero-foot-en { margin-top: 3px; font-family: var(--f-en-serif); font-size: 10.5px; letter-spacing: 0.08em; color: rgba(247,245,239,0.62); text-transform: uppercase; }

  .hero-rail { padding: 32px 28px 16px; }
  .hero-rail .brand-plain { font-family: var(--f-en-sans); font-size: 11.5px; letter-spacing: 0.16em; color: var(--muted); margin-bottom: 32px; }
  .rail-box { position: relative; padding-left: 16px; }
  .rail-box::before { content: ""; position: absolute; left: 0; top: 6px; bottom: 6px; width: 1px; background: var(--rule); }
  .rail-box::after { content: ""; position: absolute; left: -1.5px; top: 5px; width: 4px; height: 4px; border-radius: 50%; background: var(--accent); }
  .rail-title { font-family: var(--f-title); font-size: 27px; font-weight: 400; line-height: 1.34; letter-spacing: 0.03em; color: var(--ink); }
  .rail-title span { display: block; }
  .rail-en { margin-top: 14px; font-family: var(--f-en-serif); font-style: italic; font-size: 15px; letter-spacing: 0.03em; color: var(--muted); }
  .rail-photo { margin-top: 24px; margin-left: 16px; }
  .rail-photo img { display: block; width: 100%; aspect-ratio: 4/3; object-fit: cover; }

  .hero-overlap { padding: 30px 28px 18px; }
  .hero-overlap .brand-plain { font-family: var(--f-en-sans); font-size: 11.5px; letter-spacing: 0.16em; color: var(--muted); margin-bottom: 24px; }
  .overlap-stage { position: relative; min-height: 316px; }
  .overlap-photo { width: 220px; margin-left: auto; padding-top: 44px; }
  .overlap-photo img { display: block; width: 100%; aspect-ratio: 4/5; object-fit: cover; filter: grayscale(100%) contrast(0.96) brightness(1.04); }
  .overlap-title { position: absolute; top: 0; left: 0; width: 266px; font-family: var(--f-title); font-size: 26.5px; font-weight: 400; line-height: 1.34; color: var(--ink); z-index: 3; text-shadow: 0 0 12px var(--bg); }
  .overlap-title span { display: block; }

  /* ---------- 2. INK OPENING ---------- */
  .ink-blk { position: relative; height: 396px; overflow: hidden; }
  .ink-art { position: absolute; top: 10px; width: 244px; height: auto; filter: contrast(1.22) brightness(1.09); mix-blend-mode: multiply; opacity: 0.94; pointer-events: none; }
  .ink-right .ink-art { right: -12px; -webkit-mask-image: linear-gradient(to left, #000 72%, transparent 100%), linear-gradient(to bottom, #000 82%, transparent 100%); -webkit-mask-composite: source-in; mask-image: linear-gradient(to left, #000 72%, transparent 100%), linear-gradient(to bottom, #000 82%, transparent 100%); mask-composite: intersect; }
  .ink-left .ink-art { left: -12px; transform: scaleX(-1); -webkit-mask-image: linear-gradient(to right, #000 72%, transparent 100%), linear-gradient(to bottom, #000 82%, transparent 100%); -webkit-mask-composite: source-in; mask-image: linear-gradient(to right, #000 72%, transparent 100%), linear-gradient(to bottom, #000 82%, transparent 100%); mask-composite: intersect; }
  .ink-vert { position: absolute; top: 42px; writing-mode: vertical-rl; font-family: var(--f-title); font-size: 27px; letter-spacing: 0.24em; line-height: 1.5; color: var(--ink); }
  .ink-right .ink-vert { left: 48px; }
  .ink-left .ink-vert { right: 48px; }
  .ink-script-a { position: absolute; top: 196px; font-family: var(--f-en-script); font-size: 16px; color: var(--muted); transform: rotate(-2.5deg); }
  .ink-right .ink-script-a { left: 36px; }
  .ink-left .ink-script-a { right: 36px; }
  .ink-mid { position: absolute; top: 238px; font-family: var(--f-sub); font-size: 17.5px; letter-spacing: 0.14em; line-height: 1.82; color: var(--ink); }
  .ink-right .ink-mid { left: 52px; }
  .ink-left .ink-mid { right: 52px; text-align: right; }
  .ink-mid span { display: block; }
  .ink-script-b { margin-top: 2px; font-family: var(--f-en-script); font-size: 14.5px; letter-spacing: 0.02em; color: var(--muted); }
  .ink-focal { position: absolute; bottom: 24px; text-align: center; }
  .ink-right .ink-focal { right: 64px; }
  .ink-left .ink-focal { left: 64px; }
  .ink-focal-char { font-family: var(--f-title); font-size: 46px; line-height: 1.1; color: var(--accent); }
  .ink-focal-en { margin-top: 2px; font-family: var(--f-en-script); font-size: 14px; color: var(--muted); }

  /* ---------- 3. CHAPTER ---------- */
  .ch-split { display: flex; justify-content: space-between; align-items: baseline; padding: 34px 28px 6px; }
  .ch-center { text-align: center; padding: 38px 28px 8px; }
  .ch-zh { font-family: var(--f-sub); font-size: 21px; letter-spacing: 0.14em; color: var(--ink); }
  .ch-en { font-family: var(--f-en-serif); font-size: 12px; letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; }
  .ch-center .ch-en { display: block; margin-top: 4px; }

  /* ---------- 4. PROSE ---------- */
  .prose-narrow-left { padding: 26px 68px 8px 54px; }
  .prose-offset-left { padding: 28px 78px 8px 28px; }
  .prose-offset-right { padding: 28px 28px 8px 78px; }
  .prose-standard { padding: 28px 28px 8px 28px; }
  .body-p { font-family: var(--f-body); font-size: 14px; font-weight: 300; line-height: 1.92; letter-spacing: 0.03em; color: var(--ink-body); text-align: left; text-wrap: pretty; line-break: strict; text-autospace: normal; }
  .body-p + .body-p { margin-top: 20px; }

  /* ---------- 5. QUOTE ---------- */
  .q-italic-right { padding: 28px 34px 26px 76px; text-align: right; }
  .q-italic-right .q-inner { display: inline-block; text-align: left; font-family: var(--f-quote); font-size: 15.5px; line-height: 1.85; letter-spacing: 0.05em; color: var(--ink); transform: skewX(-10deg); }
  .q-center-red { padding: 38px 30px 30px; text-align: center; }
  .q-red-mark { width: 26px; height: 1px; background: var(--accent); margin: 0 auto 22px; }
  .q-center-red .q-inner { font-family: var(--f-quote); font-size: 18px; line-height: 1.72; letter-spacing: 0.03em; color: var(--ink); }
  .q-left-tick { padding: 30px 40px 26px 46px; }
  .q-left-tick .q-inner { border-left: 1px solid var(--accent); padding-left: 14px; font-family: var(--f-quote); font-size: 16px; line-height: 1.8; color: var(--ink); }
  .q-inner > span { display: block; }
  .q-inner .hl { display: inline; color: var(--accent); }

  /* ---------- 6. CINEMA CUT ---------- */
  .cinema-cut { position: relative; width: 360px; height: 356px; overflow: hidden; background: #141615; margin-top: 30px; }
  .cinema-cut img { display: block; width: 100%; height: 100%; object-fit: cover; filter: brightness(0.8) contrast(1.06); }
  .cinema-cut::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(12,15,18,.42) 0%, rgba(12,15,18,.12) 48%, rgba(10,12,14,.68) 100%); pointer-events: none; }
  .cinema-copy { position: absolute; left: 24px; right: 24px; z-index: 2; text-align: center; color: #F7F5EF; }
  .cinema-bottom .cinema-copy { bottom: 32px; }
  .cinema-top .cinema-copy { top: 42px; }
  .cinema-zh { font-family: var(--f-title); font-size: 26px; letter-spacing: 0.12em; line-height: 1.4; text-shadow: 0 2px 14px rgba(0,0,0,0.42); }
  .cinema-en { margin-top: 6px; font-family: var(--f-en-serif); font-size: 13px; letter-spacing: 0.06em; color: rgba(247,245,239,0.88); text-transform: uppercase; }

  /* ---------- 7. COLOPHON ---------- */
  .colophon-ink { position: relative; width: 360px; height: 214px; overflow: hidden; background: #171918; margin-top: 42px; }
  .colophon-ink img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 62%; filter: invert(100%) contrast(0.75) brightness(0.26); opacity: 0.85; }
  .colophon-ink-inner { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; background: radial-gradient(circle at center, rgba(20,22,21,.15) 0%, rgba(16,18,17,.65) 100%); }
  .colophon-brand { font-family: var(--f-en-sans); font-size: 17px; letter-spacing: 0.24em; color: rgba(246,244,238,0.92); }
  .colophon-line { width: 24px; height: 1px; background: rgba(246,244,238,0.28); margin: 14px 0; }
  .colophon-sub { font-family: var(--f-quote); font-size: 11px; letter-spacing: 0.24em; color: rgba(246,244,238,0.58); }
  .colophon-clean { padding: 54px 28px 36px; display: flex; justify-content: space-between; align-items: baseline; }
  .colophon-clean .cb { font-family: var(--f-en-sans); font-size: 12px; letter-spacing: 0.16em; color: var(--muted); }
  .colophon-clean .cs { font-family: var(--f-quote); font-size: 11px; letter-spacing: 0.18em; color: var(--muted); opacity: 0.78; }
</style>
</head>
<body>
  <article class="page" id="editorial-page">
    ${blocksHtml}
  </article>
</body>
</html>`;
}

function cssFont(name) {
  return `'${String(name || '').replace(/['"\\]/g, '')}'`;
}

function inlineStyleOverride(block) {
  const parts = [];
  if (block.fontOverride?.title) parts.push(`--f-title:${cssFont(block.fontOverride.title)},'Songti SC',serif`);
  if (block.fontOverride?.sub) parts.push(`--f-sub:${cssFont(block.fontOverride.sub)},'Songti SC',serif`);
  if (block.fontOverride?.body) parts.push(`--f-body:${cssFont(block.fontOverride.body)},'PingFang SC',sans-serif`);
  if (block.fontOverride?.enSerif) parts.push(`--f-en-serif:${cssFont(block.fontOverride.enSerif)},'Cormorant Garamond',serif`);
  if (block.fontOverride?.enScript) parts.push(`--f-en-script:${cssFont(block.fontOverride.enScript)},'La Belle Aurore',cursive`);
  if (block.fontOverride?.quote) parts.push(`--f-quote:${cssFont(block.fontOverride.quote)},'Songti SC',serif`);
  return parts.length ? ` style="${parts.join(';')}"` : '';
}

function highlightWord(line, hl) {
  const escaped = esc(line);
  if (!hl) return escaped;
  const eh = esc(hl);
  if (!escaped.includes(eh)) return escaped;
  return escaped.replace(eh, `<span class="hl">${eh}</span>`);
}

function renderBlock(b, ctx) {
  const ov = inlineStyleOverride(b);
  const v = b.variant || '';

  if (b.type === 'hero') {
    const titleLines = (b.titleLines || []).filter(Boolean);
    const enLines = (b.enLines || []).filter(Boolean);
    const img = imgSrcForExport(b.image);
    if (v === 'rail') {
      return `<section class="hero-rail no-cut" data-slice-unit="1"${ov}>
        <div class="brand-plain">${ctx.brand}</div>
        <div class="rail-box">
          <h1 class="rail-title">${titleLines.map((l) => `<span>${esc(l)}</span>`).join('')}</h1>
        </div>
        ${enLines.length ? `<div class="rail-en">${esc(enLines.join(' · '))}</div>` : ''}
        ${img ? `<div class="rail-photo"><img src="${img}" alt=""/></div>` : ''}
      </section>`;
    }
    if (v === 'overlap') {
      return `<section class="hero-overlap no-cut" data-slice-unit="1"${ov}>
        <div class="brand-plain">${ctx.brand}</div>
        <div class="overlap-stage">
          ${img ? `<div class="overlap-photo"><img src="${img}" alt=""/></div>` : ''}
          <h1 class="overlap-title">${titleLines.map((l) => `<span>${esc(l)}</span>`).join('')}</h1>
        </div>
      </section>`;
    }
    // 默认 cinema：对标「無山」中英紧咬诗阵
    const topZh = titleLines.slice(0, 1);
    const botZh = titleLines.slice(1);
    return `<section class="hero-cinema no-cut" data-slice-unit="1"${ov}>
      ${img ? `<img src="${img}" alt=""/>` : ''}
      <div class="hero-cinema-inner">
        <div class="hero-brand">${ctx.brand}</div>
        <div class="hero-stack">
          <h1 class="hero-zh">${topZh.map((l) => `<span>${esc(l)}</span>`).join('')}</h1>
          ${enLines.length ? `<div class="hero-en">${enLines.map((l) => `<span>${esc(l)}</span>`).join('')}</div>` : ''}
          ${botZh.length ? `<div class="hero-zh">${botZh.map((l) => `<span>${esc(l)}</span>`).join('')}</div>` : ''}
        </div>
        <div class="hero-foot">
          ${b.footZh ? `<div class="hero-foot-zh">${esc(b.footZh)}</div>` : ''}
          ${b.footEn ? `<div class="hero-foot-en">${esc(b.footEn)}</div>` : ''}
        </div>
      </div>
    </section>`;
  }

  if (b.type === 'ink') {
    const img = imgSrcForExport(b.image);
    const cls = v === 'left-branch' ? 'ink-left' : 'ink-right';
    const midLines = (b.midLines || []).filter(Boolean);
    return `<section class="ink-blk ${cls} no-cut" data-slice-unit="1"${ov}>
      ${img ? `<img class="ink-art" src="${img}" alt=""/>` : ''}
      ${b.vertText ? `<div class="ink-vert">${esc(b.vertText)}</div>` : ''}
      ${b.scriptA ? `<div class="ink-script-a">${esc(b.scriptA)}</div>` : ''}
      <div class="ink-mid">
        ${midLines.map((l) => `<span>${esc(l)}</span>`).join('')}
        ${b.scriptB ? `<div class="ink-script-b">${esc(b.scriptB)}</div>` : ''}
      </div>
      ${b.focalChar ? `<div class="ink-focal"><div class="ink-focal-char">${esc(b.focalChar)}</div>${b.focalEn ? `<div class="ink-focal-en">${esc(b.focalEn)}</div>` : ''}</div>` : ''}
    </section>`;
  }

  if (b.type === 'chapter') {
    const cls = v === 'center' ? 'ch-center' : 'ch-split';
    return `<section class="${cls} no-cut" data-slice-unit="1"${ov}>
      <span class="ch-zh">${esc(b.zh || '')}</span>
      <span class="ch-en">${esc(b.en || '')}</span>
    </section>`;
  }

  if (b.type === 'prose') {
    const cls = `prose-${v || 'narrow-left'}`;
    const paras = Array.isArray(b.paragraphs) ? b.paragraphs : [b.text || ''];
    return `<section class="${cls}" data-slice-unit="1"${ov}>
      ${paras.filter(Boolean).map((t) => `<p class="body-p">${applyCuviiText(t, { emphasis: b.emphasis || [] })}</p>`).join('')}
    </section>`;
  }

  if (b.type === 'quote') {
    const lines = (b.lines || []).filter(Boolean);
    const hl = b.highlight || '';
    const isCenter = v === 'center-red';
    const cls = isCenter ? 'q-center-red' : v === 'left-tick' ? 'q-left-tick' : 'q-italic-right';
    const inner = lines
      .map((l) => {
        if (isCenter) {
          const base = formatCenteredLine(l);
          return `<span>${hl ? base.replace(esc(hl), `<span class="hl">${esc(hl)}</span>`) : base}</span>`;
        }
        return `<span>${highlightWord(l, hl)}</span>`;
      })
      .join('');
    return `<section class="${cls} no-cut" data-slice-unit="1"${ov}>
      ${isCenter ? '<div class="q-red-mark"></div>' : ''}
      <div class="q-inner">${inner}</div>
    </section>`;
  }

  if (b.type === 'cinema') {
    const img = imgSrcForExport(b.image);
    const cls = v === 'top-copy' ? 'cinema-top' : 'cinema-bottom';
    return `<section class="cinema-cut ${cls} no-cut" data-slice-unit="1"${ov}>
      ${img ? `<img src="${img}" alt=""/>` : ''}
      ${v === 'pure' ? '' : `<div class="cinema-copy">
        ${b.zh ? `<div class="cinema-zh">${esc(b.zh)}</div>` : ''}
        ${b.en ? `<div class="cinema-en">${esc(b.en)}</div>` : ''}
      </div>`}
    </section>`;
  }

  if (b.type === 'colophon') {
    const img = imgSrcForExport(b.image);
    if (v === 'clean' || !img) {
      return `<footer class="colophon-clean no-cut" data-slice-unit="1"${ov}>
        <span class="cb">${ctx.brand}</span>
        ${b.sub ? `<span class="cs">${esc(b.sub)}</span>` : ''}
      </footer>`;
    }
    return `<footer class="colophon-ink no-cut" data-slice-unit="1"${ov}>
      <img src="${img}" alt=""/>
      <div class="colophon-ink-inner">
        <div class="colophon-brand">${ctx.brand}</div>
        <div class="colophon-line"></div>
        ${b.sub ? `<div class="colophon-sub">${esc(b.sub)}</div>` : ''}
      </div>
    </footer>`;
  }

  return '';
}
