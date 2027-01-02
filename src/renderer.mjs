// longform-studio · 积木长图文 HTML 渲染器（用于真 1080px 导出，与前端预览像素级同构）
// 严格执行 Cuvii 中文排印规范 + 9 套高定杂志风格预设 + 35 种积木版式变体

import { pathToFileURL } from 'node:url';

export const STYLE_PRESETS = {
  'linen-eastern': {
    id: 'linen-eastern',
    name: '01 亚麻东方志',
    desc: '粗亚麻画布 · 明暗摄影硬切 · 朱砂篆变',
    bg: '#EFECE4',
    surface: 'rgba(44, 41, 36, 0.045)',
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
    layoutProfile: {
      hero: 'cinema',
      ink: 'right-branch',
      chapter: 'split',
      prose: 'narrow-left',
      quote: 'italic-right',
      cinema: 'bottom-copy',
      colophon: 'ink-mountain',
    },
  },
  'cotton-ink': {
    id: 'cotton-ink',
    name: '02 棉纸素墨',
    desc: '暖灰棉纸 · 非对称错落 · 灰蓝极细线',
    bg: '#F3F2ED',
    surface: 'rgba(34, 34, 32, 0.04)',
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
    layoutProfile: {
      hero: 'overlap',
      ink: 'left-branch',
      chapter: 'split',
      prose: 'offset-left',
      quote: 'left-tick',
      cinema: 'framed-gallery',
      colophon: 'clean',
    },
  },
  'cold-math': {
    id: 'cold-math',
    name: '03 冷纸科学刊',
    desc: '冷矿纸白 · 暗朱砂标尺 · 冷静思辨期刊',
    bg: '#F1F2EE',
    surface: 'rgba(25, 27, 30, 0.045)',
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
    layoutProfile: {
      hero: 'rail',
      ink: 'right-branch',
      chapter: 'overline-rule',
      prose: 'narrow-left',
      quote: 'center-red',
      cinema: 'top-copy',
      colophon: 'rule-colophon',
    },
  },
  'night-ink': {
    id: 'night-ink',
    name: '04 夜读炭纸',
    desc: '深炭纸面 · 暖灰白墨 · 暗调沉浸画报',
    bg: '#181817',
    surface: 'rgba(234, 232, 225, 0.055)',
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
    layoutProfile: {
      hero: 'cinema',
      ink: 'center-scroll',
      chapter: 'center',
      prose: 'narrow-left',
      quote: 'hairline-margin',
      cinema: 'bottom-copy',
      colophon: 'ink-mountain',
    },
  },
  'cuvii-minimal': {
    id: 'cuvii-minimal',
    name: '05 素白极简志',
    desc: 'Cuvii 纯黑白灰密度 · 内紧外松 · 无多余装饰',
    bg: '#FAFAF8',
    surface: 'rgba(24, 24, 27, 0.035)',
    texture: 'cotton',
    ink: '#18181B',
    inkBody: '#3F3F46',
    muted: '#71717A',
    accent: '#18181B',
    rule: 'rgba(24, 24, 27, 0.14)',
    defaults: {
      titleFont: 'BWCKKT Light',
      subtitleFont: 'BWCKKT',
      bodyFont: 'PingFang SC',
      enSerifFont: 'Jost',
      enScriptFont: 'Cormorant Garamond',
      enSansFont: 'Jost',
      quoteFont: 'Songti SC',
    },
    layoutProfile: {
      hero: 'editorial-frame',
      ink: 'center-scroll',
      chapter: 'margin-eyebrow',
      prose: 'wide-margin',
      quote: 'hairline-margin',
      cinema: 'framed-gallery',
      colophon: 'clean',
    },
  },
  'pine-folio': {
    id: 'pine-folio',
    name: '06 松烟书院',
    desc: '陈年宣纸 · 松石青绿 · 东方竖排书脊',
    bg: '#EDE6D6',
    surface: 'rgba(45, 90, 71, 0.055)',
    texture: 'linen',
    ink: '#23201B',
    inkBody: '#3E382F',
    muted: '#7B7263',
    accent: '#2D5A47',
    rule: 'rgba(35, 32, 27, 0.18)',
    defaults: {
      titleFont: 'Baiwuchang Zhuanbian',
      subtitleFont: 'Songti SC',
      bodyFont: 'Songti SC',
      enSerifFont: 'Cormorant Garamond',
      enScriptFont: 'La Belle Aurore',
      enSansFont: 'Jost',
      quoteFont: 'Songti SC',
    },
    layoutProfile: {
      hero: 'vertical-crest',
      ink: 'right-branch',
      chapter: 'seal-index',
      prose: 'wide-margin',
      quote: 'paper-inset',
      cinema: 'offset-caption',
      colophon: 'seal-footer',
    },
  },
  'swiss-grid': {
    id: 'swiss-grid',
    name: '07 瑞士网格报',
    desc: '冷灰雪花纸 · 瑞士朱红标尺 · 粗黑构成主义',
    bg: '#F4F4F0',
    surface: 'rgba(17, 17, 17, 0.04)',
    texture: 'cotton',
    ink: '#111111',
    inkBody: '#2E2E2E',
    muted: '#6B6B6B',
    accent: '#C83E2B',
    rule: 'rgba(17, 17, 17, 0.22)',
    defaults: {
      titleFont: 'BWCKKT Bold',
      subtitleFont: 'BWCKKT',
      bodyFont: 'Hiragino Sans GB',
      enSerifFont: 'Jost',
      enScriptFont: 'Jost',
      enSansFont: 'Jost',
      quoteFont: 'BWCKKT',
    },
    layoutProfile: {
      hero: 'split-poster',
      ink: 'left-branch',
      chapter: 'overline-rule',
      prose: 'offset-right',
      quote: 'big-quote-mark',
      cinema: 'framed-gallery',
      colophon: 'rule-colophon',
    },
  },
  'terracotta-warm': {
    id: 'terracotta-warm',
    name: '08 陶土暖刊',
    desc: '燕麦暖纸 · 赭石赤陶 · 首字下沉生活志',
    bg: '#F2EAE1',
    surface: 'rgba(168, 74, 40, 0.06)',
    texture: 'linen',
    ink: '#2B211B',
    inkBody: '#4A3C33',
    muted: '#857266',
    accent: '#A84A28',
    rule: 'rgba(43, 33, 27, 0.16)',
    defaults: {
      titleFont: 'BWCKKT',
      subtitleFont: 'BWCKKT Light',
      bodyFont: 'PingFang SC',
      enSerifFont: 'Cormorant Garamond',
      enScriptFont: 'La Belle Aurore',
      enSansFont: 'Jost',
      quoteFont: 'Songti SC',
    },
    layoutProfile: {
      hero: 'editorial-frame',
      ink: 'right-branch',
      chapter: 'center',
      prose: 'drop-cap',
      quote: 'paper-inset',
      cinema: 'offset-caption',
      colophon: 'seal-footer',
    },
  },
  'indigo-press': {
    id: 'indigo-press',
    name: '09 深海蓝印',
    desc: '午夜靛蓝蓝晒 · 哑金点睛 · 沉静夜读画册',
    bg: '#131B24',
    surface: 'rgba(234, 239, 245, 0.055)',
    texture: 'cotton',
    ink: '#EAEFF5',
    inkBody: '#C5D0DC',
    muted: '#7E91A6',
    accent: '#D4A36A',
    rule: 'rgba(234, 239, 245, 0.18)',
    defaults: {
      titleFont: 'Songti SC',
      subtitleFont: 'BWCKKT Light',
      bodyFont: 'PingFang SC',
      enSerifFont: 'Cinzel',
      enScriptFont: 'Cormorant Garamond',
      enSansFont: 'Jost',
      quoteFont: 'Songti SC',
    },
    layoutProfile: {
      hero: 'split-poster',
      ink: 'center-scroll',
      chapter: 'margin-eyebrow',
      prose: 'narrow-left',
      quote: 'big-quote-mark',
      cinema: 'top-copy',
      colophon: 'rule-colophon',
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
    --surface: ${preset.surface || 'rgba(44, 41, 36, 0.045)'};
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
  .em-ink { font-weight: 500; color: var(--ink); }
  .punct-hang { display: inline-block; width: 0; overflow: visible; }

  /* ---------- 1. HERO (6 variants) ---------- */
  .hero-cinema { position: relative; width: 360px; height: 552px; overflow: hidden; background: #141615; }
  .hero-cinema img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 42%; filter: brightness(0.84) contrast(1.06) saturate(0.92); }
  .hero-cinema::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(16,17,15,.30) 0%, rgba(16,17,15,.08) 28%, rgba(16,17,15,.26) 56%, rgba(12,13,11,.74) 100%); pointer-events: none; }
  .hero-cinema-inner { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; justify-content: space-between; padding: 28px 24px 32px; color: #F7F5EF; }
  .hero-brand { font-family: var(--f-en-sans); font-size: 11.5px; letter-spacing: 0.22em; color: rgba(247,245,239,0.88); }
  .hero-stack { margin-top: auto; margin-bottom: 30px; text-align: center; }
  .hero-zh { font-family: var(--f-title); font-size: 29px; font-weight: 400; line-height: 1.38; letter-spacing: 0.08em; color: #FAF8F2; text-wrap: balance; text-shadow: 0 2px 16px rgba(0,0,0,0.36); }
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
  .rail-title { font-family: var(--f-title); font-size: 27px; font-weight: 400; line-height: 1.34; letter-spacing: 0.03em; color: var(--ink); text-wrap: balance; }
  .rail-title span { display: block; }
  .rail-en { margin-top: 14px; font-family: var(--f-en-serif); font-style: italic; font-size: 15px; letter-spacing: 0.03em; color: var(--muted); }
  .rail-photo { margin-top: 24px; margin-left: 16px; }
  .rail-photo img { display: block; width: 100%; aspect-ratio: 4/3; object-fit: cover; }

  .hero-overlap { padding: 30px 28px 18px; }
  .hero-overlap .brand-plain { font-family: var(--f-en-sans); font-size: 11.5px; letter-spacing: 0.16em; color: var(--muted); margin-bottom: 24px; }
  .overlap-stage { position: relative; min-height: 316px; }
  .overlap-photo { width: 220px; margin-left: auto; padding-top: 44px; }
  .overlap-photo img { display: block; width: 100%; aspect-ratio: 4/5; object-fit: cover; filter: grayscale(100%) contrast(0.96) brightness(1.04); }
  .overlap-title { position: absolute; top: 0; left: 0; width: 266px; font-family: var(--f-title); font-size: 26.5px; font-weight: 400; line-height: 1.34; color: var(--ink); z-index: 3; text-wrap: balance; text-shadow: 0 0 12px var(--bg); }
  .overlap-title span { display: block; }

  /* 4. Editorial Frame (Cuvii proximity + gallery margin) */
  .hero-editorial-frame { padding: 30px 28px 22px; }
  .ef-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 18px; }
  .ef-brand { font-family: var(--f-en-sans); font-size: 11px; letter-spacing: 0.18em; color: var(--muted); }
  .ef-foot { font-family: var(--f-en-serif); font-size: 10.5px; letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; }
  .ef-photo { width: 100%; margin-bottom: 24px; background: var(--surface); }
  .ef-photo img { display: block; width: 100%; aspect-ratio: 4/4.3; object-fit: cover; }
  .ef-title { font-family: var(--f-title); font-size: 26px; font-weight: 400; line-height: 1.36; letter-spacing: 0.04em; color: var(--ink); text-wrap: balance; }
  .ef-title span { display: block; }
  .ef-en { margin-top: 10px; font-family: var(--f-en-serif); font-size: 12.5px; letter-spacing: 0.06em; color: var(--muted); text-transform: uppercase; line-height: 1.5; }
  .ef-en span { display: block; }

  /* 5. Split Poster (Swiss grid structural masthead) */
  .hero-split-poster { padding: 30px 28px 0; }
  .sp-brand { font-family: var(--f-en-sans); font-size: 11px; letter-spacing: 0.2em; color: var(--accent); margin-bottom: 18px; }
  .sp-title { font-family: var(--f-title); font-size: 28px; font-weight: 400; line-height: 1.3; letter-spacing: 0.02em; color: var(--ink); text-wrap: balance; }
  .sp-title span { display: block; }
  .sp-meta { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--rule); display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .sp-en { font-family: var(--f-en-serif); font-size: 11px; letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; }
  .sp-zh-sub { font-family: var(--f-quote); font-size: 11px; letter-spacing: 0.14em; color: var(--muted); white-space: nowrap; }
  .sp-photo { margin: 20px -28px 0; }
  .sp-photo img { display: block; width: 100%; aspect-ratio: 4/3.2; object-fit: cover; }

  /* 6. Vertical Crest (East Asian literary folio spine) */
  .hero-vertical-crest { padding: 30px 28px 22px; }
  .vc-brand { font-family: var(--f-en-sans); font-size: 11px; letter-spacing: 0.18em; color: var(--muted); margin-bottom: 22px; }
  .vc-grid { display: flex; gap: 18px; align-items: stretch; }
  .vc-photo { flex: 1 1 0; min-width: 0; }
  .vc-photo img { display: block; width: 100%; height: 330px; object-fit: cover; }
  .vc-spine { flex: 0 0 auto; display: flex; flex-direction: row-reverse; align-items: flex-start; gap: 10px; padding-top: 4px; }
  .vc-title { writing-mode: vertical-rl; font-family: var(--f-title); font-size: 23px; font-weight: 400; line-height: 1.48; letter-spacing: 0.14em; color: var(--ink); max-height: 330px; }
  .vc-title span { display: inline-block; margin-left: 6px; }
  .vc-en { margin-top: 16px; font-family: var(--f-en-serif); font-style: italic; font-size: 13px; letter-spacing: 0.04em; color: var(--muted); }

  /* ---------- 2. INK OPENING (3 variants) ---------- */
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
  .ink-center { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 36px 28px; height: auto; min-height: 310px; }
  .ink-center .ink-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.14; top: 0; }
  .ink-center .ink-c-vert { position: relative; z-index: 2; font-family: var(--f-title); font-size: 26px; letter-spacing: 0.24em; color: var(--ink); }
  .ink-center .ink-c-script { position: relative; z-index: 2; margin-top: 6px; font-family: var(--f-en-script); font-size: 15.5px; color: var(--muted); }
  .ink-center .ink-c-mid { position: relative; z-index: 2; margin-top: 18px; font-family: var(--f-sub); font-size: 16px; letter-spacing: 0.12em; line-height: 1.85; color: var(--ink); }
  .ink-center .ink-c-mid span { display: block; }
  .ink-center .ink-c-focal { position: relative; z-index: 2; margin-top: 18px; font-family: var(--f-title); font-size: 42px; color: var(--accent); line-height: 1; }

  /* ---------- 3. CHAPTER (5 variants, Cuvii proximity: outer-loose / inner-tight) ---------- */
  .ch-split { display: flex; justify-content: space-between; align-items: baseline; padding: 40px 28px 6px; gap: 12px; }
  .ch-center { text-align: center; padding: 44px 28px 8px; }
  .ch-zh { font-family: var(--f-sub); font-size: 21px; letter-spacing: 0.14em; color: var(--ink); text-wrap: balance; }
  .ch-en { font-family: var(--f-en-serif); font-size: 12px; letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; }
  .ch-center .ch-en { display: block; margin-top: 4px; }
  .ch-overline { padding: 42px 28px 6px; }
  .ch-overline-inner { border-top: 1px solid var(--rule); padding-top: 14px; display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .ch-eyebrow { padding: 44px 28px 4px; }
  .ch-eyebrow .ch-en { display: block; font-size: 10.5px; letter-spacing: 0.14em; color: var(--accent); margin-bottom: 5px; }
  .ch-eyebrow .ch-zh { display: block; font-size: 22px; letter-spacing: 0.08em; }
  .ch-seal { padding: 42px 28px 6px; display: flex; align-items: center; gap: 10px; }
  .ch-seal-dot { width: 7px; height: 7px; background: var(--accent); flex-shrink: 0; }
  .ch-seal .ch-zh { font-size: 20px; letter-spacing: 0.12em; }
  .ch-seal .ch-en { margin-left: auto; font-size: 11px; }

  /* ---------- 4. PROSE (6 variants, Cuvii measure-leading harmony) ---------- */
  .prose-narrow-left { padding: 24px 66px 8px 52px; }
  .prose-offset-left { padding: 24px 76px 8px 28px; }
  .prose-offset-right { padding: 24px 28px 8px 76px; }
  .prose-standard { padding: 24px 28px 8px 28px; }
  .prose-wide-margin { padding: 24px 44px 8px 44px; }
  .prose-drop-cap { padding: 24px 32px 8px 32px; }
  .body-p { font-family: var(--f-body); font-size: 14px; font-weight: 300; line-height: 1.92; letter-spacing: 0.03em; color: var(--ink-body); text-align: left; text-wrap: pretty; line-break: strict; text-autospace: normal; }
  .prose-wide-margin .body-p { line-height: 2.02; font-size: 13.8px; letter-spacing: 0.035em; }
  .prose-standard .body-p { line-height: 1.96; }
  .prose-drop-cap .body-p:first-child::first-letter { float: left; font-family: var(--f-title); font-size: 38px; line-height: 0.94; padding: 4px 8px 2px 0; color: var(--accent); font-weight: 400; }
  .body-p + .body-p { margin-top: 20px; }

  /* ---------- 5. QUOTE (6 variants) ---------- */
  .q-italic-right { padding: 28px 34px 26px 76px; text-align: right; }
  .q-italic-right .q-inner { display: inline-block; text-align: left; font-family: var(--f-quote); font-size: 15.5px; line-height: 1.85; letter-spacing: 0.05em; color: var(--ink); transform: skewX(-10deg); }
  .q-center-red { padding: 38px 30px 30px; text-align: center; }
  .q-red-mark { width: 26px; height: 1px; background: var(--accent); margin: 0 auto 22px; }
  .q-center-red .q-inner { font-family: var(--f-quote); font-size: 18px; line-height: 1.72; letter-spacing: 0.03em; color: var(--ink); }
  .q-left-tick { padding: 30px 40px 26px 46px; }
  .q-left-tick .q-inner { border-left: 1px solid var(--accent); padding-left: 14px; font-family: var(--f-quote); font-size: 16px; line-height: 1.8; color: var(--ink); }
  .q-hairline { padding: 36px 36px 34px; text-align: center; }
  .q-hairline-rule { width: 42px; height: 1px; background: var(--rule); margin: 0 auto; }
  .q-hairline .q-inner { padding: 18px 0; font-family: var(--f-quote); font-size: 16.5px; line-height: 1.82; letter-spacing: 0.04em; color: var(--ink); }
  .q-big-mark { padding: 28px 32px 26px 36px; position: relative; }
  .q-big-glyph { font-family: var(--f-en-serif); font-size: 56px; line-height: 0.65; color: var(--accent); opacity: 0.42; margin-bottom: 6px; user-select: none; }
  .q-big-mark .q-inner { font-family: var(--f-quote); font-size: 17px; line-height: 1.78; letter-spacing: 0.03em; color: var(--ink); }
  .q-paper-inset { padding: 24px 28px; }
  .q-paper-card { background: var(--surface); border-left: 2px solid var(--accent); padding: 20px 20px 20px 18px; }
  .q-paper-card .q-inner { font-family: var(--f-quote); font-size: 15.5px; line-height: 1.84; letter-spacing: 0.03em; color: var(--ink); }
  .q-inner > span { display: block; }
  .q-inner .hl { display: inline; color: var(--accent); }

  /* ---------- 6. CINEMA CUT (5 variants) ---------- */
  .cinema-cut { position: relative; width: 360px; height: 356px; overflow: hidden; background: #141615; margin-top: 30px; }
  .cinema-cut img { display: block; width: 100%; height: 100%; object-fit: cover; filter: brightness(0.8) contrast(1.06); }
  .cinema-cut::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(12,15,18,.42) 0%, rgba(12,15,18,.12) 48%, rgba(10,12,14,.68) 100%); pointer-events: none; }
  .cinema-copy { position: absolute; left: 24px; right: 24px; z-index: 2; text-align: center; color: #F7F5EF; }
  .cinema-bottom .cinema-copy { bottom: 32px; }
  .cinema-top .cinema-copy { top: 42px; }
  .cinema-zh { font-family: var(--f-title); font-size: 26px; letter-spacing: 0.12em; line-height: 1.4; text-wrap: balance; text-shadow: 0 2px 14px rgba(0,0,0,0.42); }
  .cinema-en { margin-top: 6px; font-family: var(--f-en-serif); font-size: 13px; letter-spacing: 0.06em; color: rgba(247,245,239,0.88); text-transform: uppercase; }
  .cinema-framed { padding: 30px 28px 18px; }
  .cinema-framed-pic { width: 100%; overflow: hidden; background: var(--surface); }
  .cinema-framed-pic img { display: block; width: 100%; aspect-ratio: 4/3; object-fit: cover; }
  .cinema-framed-cap { margin-top: 12px; display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .cinema-framed-zh { font-family: var(--f-sub); font-size: 14px; letter-spacing: 0.08em; color: var(--ink); }
  .cinema-framed-en { font-family: var(--f-en-serif); font-size: 11px; letter-spacing: 0.07em; color: var(--muted); text-transform: uppercase; }
  .cinema-offset { padding: 30px 28px 18px 64px; }
  .cinema-offset-pic { width: 100%; overflow: hidden; background: var(--surface); }
  .cinema-offset-pic img { display: block; width: 100%; aspect-ratio: 4/4.2; object-fit: cover; }
  .cinema-offset-cap { margin-top: 10px; border-left: 1px solid var(--accent); padding-left: 10px; }
  .cinema-offset-zh { font-family: var(--f-sub); font-size: 14px; letter-spacing: 0.08em; color: var(--ink); }
  .cinema-offset-en { margin-top: 2px; font-family: var(--f-en-serif); font-size: 10.5px; letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; }

  /* ---------- 7. COLOPHON (4 variants) ---------- */
  .colophon-ink { position: relative; width: 360px; height: 214px; overflow: hidden; background: #171918; margin-top: 42px; }
  .colophon-ink img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 62%; filter: invert(100%) contrast(0.75) brightness(0.26); opacity: 0.85; }
  .colophon-ink-inner { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; background: radial-gradient(circle at center, rgba(20,22,21,.15) 0%, rgba(16,18,17,.65) 100%); }
  .colophon-brand { font-family: var(--f-en-sans); font-size: 17px; letter-spacing: 0.24em; color: rgba(246,244,238,0.92); }
  .colophon-line { width: 24px; height: 1px; background: rgba(246,244,238,0.28); margin: 14px 0; }
  .colophon-sub { font-family: var(--f-quote); font-size: 11px; letter-spacing: 0.24em; color: rgba(246,244,238,0.58); }
  .colophon-clean { padding: 54px 28px 36px; display: flex; justify-content: space-between; align-items: baseline; }
  .colophon-clean .cb { font-family: var(--f-en-sans); font-size: 12px; letter-spacing: 0.16em; color: var(--muted); }
  .colophon-clean .cs { font-family: var(--f-quote); font-size: 11px; letter-spacing: 0.18em; color: var(--muted); opacity: 0.78; }
  .colophon-rule { padding: 48px 28px 36px; }
  .colophon-rule-inner { border-top: 1px solid var(--rule); padding-top: 16px; display: flex; justify-content: space-between; align-items: baseline; }
  .colophon-rule .cb { font-family: var(--f-en-sans); font-size: 12px; letter-spacing: 0.16em; color: var(--ink); }
  .colophon-rule .cs { font-family: var(--f-quote); font-size: 11px; letter-spacing: 0.18em; color: var(--muted); }
  .colophon-seal { padding: 52px 28px 40px; text-align: center; }
  .colophon-seal-mark { width: 6px; height: 6px; background: var(--accent); margin: 0 auto 14px; }
  .colophon-seal .cb { font-family: var(--f-en-sans); font-size: 12.5px; letter-spacing: 0.22em; color: var(--ink); }
  .colophon-seal .cs { margin-top: 6px; font-family: var(--f-quote); font-size: 11px; letter-spacing: 0.2em; color: var(--muted); }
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
    if (v === 'editorial-frame') {
      return `<section class="hero-editorial-frame no-cut" data-slice-unit="1"${ov}>
        <div class="ef-top">
          <span class="ef-brand">${ctx.brand}</span>
          ${b.footEn ? `<span class="ef-foot">${esc(b.footEn)}</span>` : ''}
        </div>
        ${img ? `<div class="ef-photo"><img src="${img}" alt=""/></div>` : ''}
        <h1 class="ef-title">${titleLines.map((l) => `<span>${esc(l)}</span>`).join('')}</h1>
        ${enLines.length ? `<div class="ef-en">${enLines.map((l) => `<span>${esc(l)}</span>`).join('')}</div>` : ''}
      </section>`;
    }
    if (v === 'split-poster') {
      return `<section class="hero-split-poster no-cut" data-slice-unit="1"${ov}>
        <div class="sp-brand">${ctx.brand}</div>
        <h1 class="sp-title">${titleLines.map((l) => `<span>${esc(l)}</span>`).join('')}</h1>
        <div class="sp-meta">
          <span class="sp-en">${esc(enLines[0] || b.footEn || '')}</span>
          ${b.footZh ? `<span class="sp-zh-sub">${esc(b.footZh)}</span>` : ''}
        </div>
        ${img ? `<div class="sp-photo"><img src="${img}" alt=""/></div>` : ''}
      </section>`;
    }
    if (v === 'vertical-crest') {
      return `<section class="hero-vertical-crest no-cut" data-slice-unit="1"${ov}>
        <div class="vc-brand">${ctx.brand}</div>
        <div class="vc-grid">
          ${img ? `<div class="vc-photo"><img src="${img}" alt=""/></div>` : ''}
          <div class="vc-spine">
            <h1 class="vc-title">${titleLines.map((l) => `<span>${esc(l)}</span>`).join('')}</h1>
          </div>
        </div>
        ${enLines.length ? `<div class="vc-en">${esc(enLines.join(' / '))}</div>` : ''}
      </section>`;
    }
    // 默认 cinema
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
    const midLines = (b.midLines || []).filter(Boolean);
    if (v === 'center-scroll') {
      return `<section class="ink-blk ink-center no-cut" data-slice-unit="1"${ov}>
        ${img ? `<img class="ink-art" src="${img}" alt=""/>` : ''}
        ${b.vertText ? `<div class="ink-c-vert">${esc(b.vertText)}</div>` : ''}
        ${b.scriptA ? `<div class="ink-c-script">${esc(b.scriptA)}</div>` : ''}
        <div class="ink-c-mid">${midLines.map((l) => `<span>${esc(l)}</span>`).join('')}</div>
        ${b.focalChar ? `<div class="ink-c-focal">${esc(b.focalChar)}</div>` : ''}
      </section>`;
    }
    const cls = v === 'left-branch' ? 'ink-left' : 'ink-right';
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
    if (v === 'overline-rule') {
      return `<section class="ch-overline no-cut" data-slice-unit="1"${ov}>
        <div class="ch-overline-inner">
          <span class="ch-zh">${esc(b.zh || '')}</span>
          <span class="ch-en">${esc(b.en || '')}</span>
        </div>
      </section>`;
    }
    if (v === 'margin-eyebrow') {
      return `<section class="ch-eyebrow no-cut" data-slice-unit="1"${ov}>
        ${b.en ? `<span class="ch-en">${esc(b.en)}</span>` : ''}
        <span class="ch-zh">${esc(b.zh || '')}</span>
      </section>`;
    }
    if (v === 'seal-index') {
      return `<section class="ch-seal no-cut" data-slice-unit="1"${ov}>
        <span class="ch-seal-dot"></span>
        <span class="ch-zh">${esc(b.zh || '')}</span>
        <span class="ch-en">${esc(b.en || '')}</span>
      </section>`;
    }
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
    const isCenter = v === 'center-red' || v === 'hairline-margin';
    const inner = lines
      .map((l) => {
        if (isCenter) {
          const base = formatCenteredLine(l);
          return `<span>${hl ? base.replace(esc(hl), `<span class="hl">${esc(hl)}</span>`) : base}</span>`;
        }
        return `<span>${highlightWord(l, hl)}</span>`;
      })
      .join('');
    if (v === 'hairline-margin') {
      return `<section class="q-hairline no-cut" data-slice-unit="1"${ov}>
        <div class="q-hairline-rule"></div>
        <div class="q-inner">${inner}</div>
        <div class="q-hairline-rule"></div>
      </section>`;
    }
    if (v === 'big-quote-mark') {
      return `<section class="q-big-mark no-cut" data-slice-unit="1"${ov}>
        <div class="q-big-glyph">&ldquo;</div>
        <div class="q-inner">${inner}</div>
      </section>`;
    }
    if (v === 'paper-inset') {
      return `<section class="q-paper-inset no-cut" data-slice-unit="1"${ov}>
        <div class="q-paper-card"><div class="q-inner">${inner}</div></div>
      </section>`;
    }
    const cls = v === 'center-red' ? 'q-center-red' : v === 'left-tick' ? 'q-left-tick' : 'q-italic-right';
    return `<section class="${cls} no-cut" data-slice-unit="1"${ov}>
      ${v === 'center-red' ? '<div class="q-red-mark"></div>' : ''}
      <div class="q-inner">${inner}</div>
    </section>`;
  }

  if (b.type === 'cinema') {
    const img = imgSrcForExport(b.image);
    if (v === 'framed-gallery') {
      return `<section class="cinema-framed no-cut" data-slice-unit="1"${ov}>
        ${img ? `<div class="cinema-framed-pic"><img src="${img}" alt=""/></div>` : ''}
        ${b.zh || b.en ? `<div class="cinema-framed-cap">
          ${b.zh ? `<span class="cinema-framed-zh">${esc(b.zh)}</span>` : ''}
          ${b.en ? `<span class="cinema-framed-en">${esc(b.en)}</span>` : ''}
        </div>` : ''}
      </section>`;
    }
    if (v === 'offset-caption') {
      return `<section class="cinema-offset no-cut" data-slice-unit="1"${ov}>
        ${img ? `<div class="cinema-offset-pic"><img src="${img}" alt=""/></div>` : ''}
        ${b.zh || b.en ? `<div class="cinema-offset-cap">
          ${b.zh ? `<div class="cinema-offset-zh">${esc(b.zh)}</div>` : ''}
          ${b.en ? `<div class="cinema-offset-en">${esc(b.en)}</div>` : ''}
        </div>` : ''}
      </section>`;
    }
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
    if (v === 'rule-colophon') {
      return `<footer class="colophon-rule no-cut" data-slice-unit="1"${ov}>
        <div class="colophon-rule-inner">
          <span class="cb">${ctx.brand}</span>
          ${b.sub ? `<span class="cs">${esc(b.sub)}</span>` : ''}
        </div>
      </footer>`;
    }
    if (v === 'seal-footer') {
      return `<footer class="colophon-seal no-cut" data-slice-unit="1"${ov}>
        <div class="colophon-seal-mark"></div>
        <div class="cb">${ctx.brand}</div>
        ${b.sub ? `<div class="cs">${esc(b.sub)}</div>` : ''}
      </footer>`;
    }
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
