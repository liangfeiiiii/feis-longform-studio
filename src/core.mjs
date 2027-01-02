import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { STYLE_PRESETS, buildExportHtml } from './renderer.mjs';

const execFileAsync = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(HERE, '..');
const FONTS_ROOT = path.join(PLUGIN_ROOT, 'fonts');
const LOCAL_FONTS_DIR = path.join(FONTS_ROOT, 'local');
const CUSTOM_FONTS_DIR = path.join(FONTS_ROOT, 'custom');
const POOL_DIR = path.join(PLUGIN_ROOT, 'assets', 'pool');
const DATA_DIR = path.join(os.homedir(), '.gemini', 'antigravity', 'plugin_data', 'longform-studio');
const DOCS_DIR = path.join(DATA_DIR, 'docs');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const META_PATH = path.join(DATA_DIR, 'meta.json');
const PINTEREST_STATE = path.join(os.homedir(), '.gemini', 'antigravity', 'plugin_data', 'pinterest-board', 'state.json');

const BUILTIN_FONTS = [
  { id: 'zhuanbian', label: '白无常篆变', family: 'Baiwuchang Zhuanbian', role: 'title', file: 'BaiwuchangZhuanbian-Regular.ttf', legacyFile: 'local/BaiwuchangZhuanbian-Regular.ttf', weight: 400, charsetFile: 'BaiwuchangZhuanbian-charset.txt' },
  { id: 'keke-reg', label: '白无常可可体 常规', family: 'BWCKKT', role: 'title', file: '白无常可可体常规.ttf', legacyFile: 'local/白无常可可体常规.ttf', weight: 400 },
  { id: 'keke-light', label: '白无常可可体 细', family: 'BWCKKT Light', role: 'title', file: '白无常可可体细.ttf', legacyFile: 'local/白无常可可体细.ttf', weight: 300 },
  { id: 'keke-bold', label: '白无常可可体 粗', family: 'BWCKKT Bold', role: 'title', file: '白无常可可体粗.ttf', legacyFile: 'local/白无常可可体粗.ttf', weight: 700 },
  { id: 'cormorant', label: 'Cormorant Garamond（古典衬线）', family: 'Cormorant Garamond', role: 'en-serif', file: 'CormorantGaramond.ttf', weight: 400 },
  { id: 'cormorant-it', label: 'Cormorant Garamond Italic', family: 'Cormorant Garamond', role: 'en-serif', file: 'CormorantGaramond-Italic.ttf', weight: 400, italic: true, hiddenInPicker: true },
  { id: 'cinzel', label: 'Cinzel（罗马铭文）', family: 'Cinzel', role: 'en-serif', file: 'Cinzel.ttf', weight: 400 },
  { id: 'labelle', label: 'La Belle Aurore（钢笔手写）', family: 'La Belle Aurore', role: 'en-script', file: 'LaBelleAurore.ttf', weight: 400 },
  { id: 'jost', label: 'Jost（几何无衬线）', family: 'Jost', role: 'en-sans', file: 'Jost.ttf', weight: 400 },
];

const SYSTEM_FONTS = [
  { id: 'sys-songti', label: '宋体-简（经典细宋）', family: 'Songti SC', role: 'title', system: true },
  { id: 'sys-pingfang', label: '苹方极细（系统正文）', family: 'PingFang SC', role: 'body', system: true },
  { id: 'sys-hiragino', label: '冬青黑体 W3（清透正文）', family: 'Hiragino Sans GB', role: 'body', system: true },
  { id: 'sys-songti-body', label: '宋体-简（文学正文）', family: 'Songti SC', role: 'body', system: true },
  { id: 'sys-baskerville', label: 'Baskerville（经典西文）', family: 'Baskerville', role: 'en-serif', system: true },
];

async function ensureDirs() {
  await fs.mkdir(DOCS_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.mkdir(POOL_DIR, { recursive: true });
  await fs.mkdir(CUSTOM_FONTS_DIR, { recursive: true });
}

async function readMeta() {
  try {
    return JSON.parse(await fs.readFile(META_PATH, 'utf8'));
  } catch {
    return { customFonts: [], activeDocId: '' };
  }
}

async function writeMeta(meta) {
  await ensureDirs();
  await fs.writeFile(META_PATH, JSON.stringify(meta, null, 2), 'utf8');
}

function resolveFontFile(f) {
  const primary = path.join(FONTS_ROOT, f.file);
  if (existsSync(primary)) return primary;
  if (f.legacyFile) {
    const legacy = path.join(FONTS_ROOT, f.legacyFile);
    if (existsSync(legacy)) return legacy;
  }
  return '';
}

async function listAllFonts() {
  await ensureDirs();
  const meta = await readMeta();
  const list = [];

  for (const f of BUILTIN_FONTS) {
    const abs = resolveFontFile(f);
    if (abs) {
      list.push({
        ...f,
        path: abs,
        ext: path.extname(abs).toLowerCase(),
        installed: true,
        custom: false,
      });
    }
  }

  // 扫描 custom 文件夹 + 同步元数据（支持拖入新字体热插拔）
  const customMap = new Map((meta.customFonts || []).map((c) => [c.fileName, c]));
  const files = await fs.readdir(CUSTOM_FONTS_DIR).catch(() => []);
  for (const fname of files) {
    const ext = path.extname(fname).toLowerCase();
    if (!['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) continue;
    const abs = path.join(CUSTOM_FONTS_DIR, fname);
    const saved = customMap.get(fname);
    const stem = path.basename(fname, ext);
    list.push({
      id: `custom-${stem}`,
      label: saved?.label || stem,
      family: saved?.family || stem,
      role: saved?.role || 'title',
      fileName: fname,
      path: abs,
      ext,
      weight: 400,
      installed: true,
      custom: true,
    });
  }

  return [...list, ...SYSTEM_FONTS];
}

function extractTtfCharset(buf) {
  try {
    const numTables = buf.readUInt16BE(4);
    let cmapOffset = 0;
    for (let i = 0; i < numTables; i++) {
      const off = 12 + i * 16;
      if (buf.toString('ascii', off, off + 4) === 'cmap') {
        cmapOffset = buf.readUInt32BE(off + 8);
        break;
      }
    }
    if (!cmapOffset) return '';
    const numSub = buf.readUInt16BE(cmapOffset + 2);
    const chars = new Set();
    for (let i = 0; i < numSub; i++) {
      const subOff = cmapOffset + buf.readUInt32BE(cmapOffset + 4 + i * 8 + 4);
      const fmt = buf.readUInt16BE(subOff);
      if (fmt === 4) {
        const segCount = buf.readUInt16BE(subOff + 6) / 2;
        const endOff = subOff + 14;
        const startOff = endOff + segCount * 2 + 2;
        for (let s = 0; s < segCount; s++) {
          const end = buf.readUInt16BE(endOff + s * 2);
          const start = buf.readUInt16BE(startOff + s * 2);
          if (start === 0xffff && end === 0xffff) break;
          for (let cp = start; cp <= end; cp++) chars.add(String.fromCodePoint(cp));
        }
      } else if (fmt === 12) {
        const nGroups = buf.readUInt32BE(subOff + 12);
        for (let g = 0; g < nGroups; g++) {
          const gOff = subOff + 16 + g * 12;
          const start = buf.readUInt32BE(gOff);
          const end = buf.readUInt32BE(gOff + 4);
          for (let cp = start; cp <= end; cp++) chars.add(String.fromCodePoint(cp));
        }
      }
    }
    return Array.from(chars).join('');
  } catch {
    return '';
  }
}

async function getZhuanbianCharset() {
  for (const p of [
    path.join(FONTS_ROOT, 'BaiwuchangZhuanbian-charset.txt'),
    path.join(LOCAL_FONTS_DIR, 'BaiwuchangZhuanbian-charset.txt'),
  ]) {
    if (existsSync(p)) {
      try {
        return await fs.readFile(p, 'utf8');
      } catch {}
    }
  }
  const ttf = resolveFontFile(BUILTIN_FONTS[0]);
  if (ttf) {
    try {
      const buf = await fs.readFile(ttf);
      return extractTtfCharset(buf);
    } catch {}
  }
  return '';
}

function isInsideDir(dir, targetPath) {
  const rel = path.relative(path.resolve(dir), path.resolve(targetPath));
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

async function archiveImageToPool(srcPath) {
  const p = String(srcPath || '').trim();
  if (!p || p.startsWith('data:') || p.startsWith('http://') || p.startsWith('https://') || p.startsWith('file://')) {
    return p;
  }
  if (!existsSync(p)) return p;
  if (isInsideDir(POOL_DIR, p)) return p;
  try {
    await fs.mkdir(POOL_DIR, { recursive: true });
    const base = path.basename(p).replace(/[\\/:*?"<>|]/g, '_');
    const dest = path.join(POOL_DIR, base);
    if (existsSync(dest)) {
      const [s1, s2] = await Promise.all([fs.stat(p), fs.stat(dest)]);
      if (s1.size === s2.size) return dest;
      const ext = path.extname(base);
      const stem = path.basename(base, ext);
      const alt = path.join(POOL_DIR, `${stem}-${s1.size}${ext}`);
      if (!existsSync(alt)) await fs.copyFile(p, alt);
      return alt;
    }
    await fs.copyFile(p, dest);
    return dest;
  } catch {
    return p;
  }
}

async function getImagePool() {
  const items = [];
  const seenNames = new Set();
  const seenPaths = new Set();

  // 1. 优先读取插件内置持久化图池（assets/pool），按最近修改时间排序
  try {
    const poolFiles = await fs.readdir(POOL_DIR);
    const stats = [];
    for (const f of poolFiles) {
      if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
      const full = path.join(POOL_DIR, f);
      try {
        const st = await fs.stat(full);
        stats.push({ path: full, name: f, mtime: st.mtimeMs });
      } catch {}
    }
    stats.sort((a, b) => b.mtime - a.mtime);
    for (const s of stats) {
      seenPaths.add(path.resolve(s.path).toLowerCase());
      seenNames.add(s.name.toLowerCase());
      items.push({ path: s.path, title: s.name, source: 'pool' });
    }
  } catch {}

  // 2. 兼容读取历史上传目录
  try {
    const up = await fs.readdir(UPLOADS_DIR);
    for (const f of up) {
      if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
      const full = path.join(UPLOADS_DIR, f);
      const key = path.resolve(full).toLowerCase();
      if (seenPaths.has(key) || seenNames.has(f.toLowerCase())) continue;
      seenPaths.add(key);
      seenNames.add(f.toLowerCase());
      items.push({ path: full, title: f, source: 'upload' });
    }
  } catch {}

  // 3. 补充 pinterest-board 最近下载的原图（点选后保存时自动归档进插件图池）
  try {
    const raw = JSON.parse(await fs.readFile(PINTEREST_STATE, 'utf8'));
    for (const d of raw.downloads || []) {
      if (!d.localPath || !existsSync(d.localPath)) continue;
      const base = path.basename(d.localPath).toLowerCase();
      const key = path.resolve(d.localPath).toLowerCase();
      if (seenPaths.has(key) || seenNames.has(base)) continue;
      seenPaths.add(key);
      seenNames.add(base);
      items.push({ path: d.localPath, title: d.title || path.basename(d.localPath), source: 'pinterest' });
    }
  } catch {}

  return items.slice(0, 60);
}

function buildSeedDoc() {
  return {
    id: 'demo-editorial-essay',
    title: '大脑从来不是照相机，你看到的现实其实是猜出来的',
    brand: 'WantUKnow',
    style: 'linen-eastern',
    fonts: { ...STYLE_PRESETS['linen-eastern'].defaults },
    updatedAt: new Date().toISOString(),
    blocks: [
      {
        id: 'b1',
        type: 'hero',
        variant: 'rail',
        image: '',
        titleLines: ['大脑从来不是照相机', '你看到的现实其实是猜出来的'],
        enLines: ['REALITY IS NOT CAPTURED', 'IT IS GUESSED BEFORE YOU SEE'],
        footZh: '先有预判　再见世界',
        footEn: 'THE PREDICTIVE MIND',
      },
      {
        id: 'b2',
        type: 'prose',
        variant: 'narrow-left',
        paragraphs: [
          '如果你把一张卓别林面具翻过来，盯着它凹进去的背面看，会发生一件极其诡异的事。不管你离得多近，也不管你心里多清楚这只是一个向内凹陷的空壳，你的眼睛依然会死死把它看成一张向外凸起的正常人脸。哪怕你伸手摸到了凹槽，退后两步，大脑还是会毫不客气地把它重新掰成凸的。',
          '这个在神经科学里著名的空心面具错觉，直接推翻了我们对人类感知的传统理解。过去大家一直以为，大脑就像一台精密的照相机，眼睛负责收集光线，神经把像素传给大脑，大脑再老老实实把画面拼出来。但近二十年兴起的预测加工理论指出，这套流程其实是完全反过来的。大脑根本不是被动接收信号的照相机，而是一台为了省电、疯狂做预判的猜测机器。',
        ],
        emphasis: ['预测加工理论'],
      },
      {
        id: 'b3',
        type: 'quote',
        variant: 'italic-right',
        lines: ['眼见未必为实', '大脑先猜，眼睛再证'],
        highlight: '猜',
      },
      {
        id: 'b4',
        type: 'chapter',
        variant: 'split',
        zh: '预期撞碎',
        en: 'PREDICTION ERROR',
      },
      {
        id: 'b5',
        type: 'prose',
        variant: 'narrow-left',
        paragraphs: [
          '为了不在海量感官信息里耗尽能量，大脑每时每刻都在根据过往经验，主动生成一套关于眼前世界的预测画面。眼睛和耳朵传上来的真实信号，并不是用来从头画图的，而是用来做差值比对的。如果现实和大脑的猜测一致，信号就会被直接忽略，大脑继续省电。',
          '只有当现实狠狠撞碎了预期，产生所谓的预测误差，大脑才会惊醒过来，真正去处理眼前的原始信息。想让别人真正听进去，靠的不是堆砌更多文字，而是把新旧规则最尖锐的冲突直接摆在第一行，人为制造一个无法被忽略的预测误差。',
        ],
        emphasis: ['预测误差'],
      },
      {
        id: 'b6',
        type: 'quote',
        variant: 'center-red',
        lines: ['真正抓人的表达，是在九成极其熟悉的日常里，', '精准埋进一成违背常识的微小异样。'],
        highlight: '一成',
      },
      {
        id: 'b7',
        type: 'colophon',
        variant: 'clean',
        image: '',
        sub: '先有预判　再见世界',
      },
    ],
  };
}

function resolvePythonBin() {
  if (process.env.LONGFORM_PYTHON && existsSync(process.env.LONGFORM_PYTHON)) {
    return process.env.LONGFORM_PYTHON;
  }
  const candidates = process.platform === 'win32'
    ? ['python', 'python3']
    : ['/usr/local/opt/python@3.13/bin/python3.13', '/opt/homebrew/bin/python3', 'python3', 'python'];
  for (const c of candidates) {
    if (!c.includes(path.sep) || existsSync(c)) return c;
  }
  return 'python3';
}

async function listDocs() {
  await ensureDirs();
  const files = await fs.readdir(DOCS_DIR).catch(() => []);
  const docs = [];
  for (const f of files) {
    if (!f.endsWith('.json')) continue;
    try {
      const obj = JSON.parse(await fs.readFile(path.join(DOCS_DIR, f), 'utf8'));
      docs.push({ id: obj.id, title: obj.title, style: obj.style, updatedAt: obj.updatedAt || '' });
    } catch {}
  }
  if (docs.length === 0) {
    const seed = buildSeedDoc();
    await fs.writeFile(path.join(DOCS_DIR, `${seed.id}.json`), JSON.stringify(seed, null, 2), 'utf8');
    docs.push({ id: seed.id, title: seed.title, style: seed.style, updatedAt: seed.updatedAt });
  }
  docs.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return docs;
}

async function readDoc(id) {
  const list = await listDocs();
  const targetId = id || list[0].id;
  const fp = path.join(DOCS_DIR, `${targetId}.json`);
  if (!existsSync(fp)) {
    return JSON.parse(await fs.readFile(path.join(DOCS_DIR, `${list[0].id}.json`), 'utf8'));
  }
  return JSON.parse(await fs.readFile(fp, 'utf8'));
}

function guessMime(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  return 'image/jpeg';
}

function safeId(raw) {
  const cleaned = String(raw || '').replace(/[^a-zA-Z0-9_\u4e00-\u9fff-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return cleaned.slice(0, 48) || `doc-${Date.now()}`;
}

export async function dispatchTool(name, args = {}) {
  await ensureDirs();

  switch (name) {
    case 'get_state': {
      const docs = await listDocs();
      const meta = await readMeta();
      const activeDoc = await readDoc(args.docId || meta.activeDocId || docs[0]?.id);
      const fonts = await listAllFonts();
      const zhuanCharset = await getZhuanbianCharset();
      const imagePool = await getImagePool();
      return {
        docs,
        activeDoc,
        styles: Object.values(STYLE_PRESETS),
        fonts: fonts.map(({ path: _p, ...rest }) => rest),
        zhuanCharset,
        imagePool,
        poolDir: POOL_DIR,
      };
    }

    case 'save_doc': {
      const doc = args.doc;
      if (!doc || !Array.isArray(doc.blocks)) throw new Error('无效的积木文档结构');
      const id = safeId(doc.id || doc.title || `doc-${Date.now()}`);
      const fp = path.join(DOCS_DIR, `${id}.json`);
      let prevOutputRoot = '';
      if (existsSync(fp)) {
        try {
          const prev = JSON.parse(await fs.readFile(fp, 'utf8'));
          prevOutputRoot = prev.outputRoot || prev.workspaceDir || '';
        } catch {}
      }
      const archivedBlocks = await Promise.all(
        doc.blocks.map(async (b) => {
          if (!b?.image) return b;
          const pooled = await archiveImageToPool(b.image);
          return pooled === b.image ? b : { ...b, image: pooled };
        }),
      );
      const outputRoot = doc.outputRoot || doc.workspaceDir || args.outputRoot || prevOutputRoot || '';
      const next = {
        ...doc,
        id,
        blocks: archivedBlocks,
        ...(outputRoot ? { outputRoot } : {}),
        updatedAt: new Date().toISOString(),
      };
      await fs.writeFile(fp, JSON.stringify(next, null, 2), 'utf8');
      const meta = await readMeta();
      meta.activeDocId = id;
      await writeMeta(meta);
      const docs = await listDocs();
      return { doc: next, docs, imagePool: await getImagePool() };
    }

    case 'load_doc': {
      const doc = await readDoc(args.docId);
      const meta = await readMeta();
      meta.activeDocId = doc.id;
      await writeMeta(meta);
      return { doc };
    }

    case 'delete_doc': {
      const id = safeId(args.docId);
      await fs.unlink(path.join(DOCS_DIR, `${id}.json`)).catch(() => {});
      const docs = await listDocs();
      const activeDoc = await readDoc(docs[0]?.id);
      return { docs, activeDoc };
    }

    case 'fetch_font': {
      const fonts = await listAllFonts();
      const hit = fonts.find((f) => f.id === args.fontId && f.path);
      if (!hit) throw new Error(`找不到字体：${args.fontId}`);
      const buf = await fs.readFile(hit.path);
      const mime = hit.ext === '.otf' ? 'font/otf' : hit.ext === '.woff2' ? 'font/woff2' : 'font/ttf';
      return {
        id: hit.id,
        family: hit.family,
        weight: hit.weight || 400,
        italic: Boolean(hit.italic),
        dataUrl: `data:${mime};base64,${buf.toString('base64')}`,
      };
    }

    case 'upload_font': {
      const fileName = path.basename(String(args.fileName || 'custom.ttf')).replace(/[\\/:*?"<>|]/g, '_');
      const ext = path.extname(fileName).toLowerCase();
      if (!['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) {
        throw new Error('仅支持 .ttf / .otf / .woff / .woff2 字体文件');
      }
      const b64 = String(args.base64 || '').replace(/^data:[^;]+;base64,/, '');
      if (!b64) throw new Error('缺少字体文件内容');
      const dest = path.join(CUSTOM_FONTS_DIR, fileName);
      await fs.writeFile(dest, Buffer.from(b64, 'base64'));
      const stem = path.basename(fileName, ext);
      const meta = await readMeta();
      const list = (meta.customFonts || []).filter((c) => c.fileName !== fileName);
      list.unshift({
        fileName,
        label: String(args.label || stem).trim(),
        family: String(args.family || stem).trim(),
        role: args.role || 'title',
      });
      meta.customFonts = list;
      await writeMeta(meta);
      const fonts = await listAllFonts();
      return { fonts: fonts.map(({ path: _p, ...rest }) => rest), installedId: `custom-${stem}` };
    }

    case 'delete_font': {
      const fonts = await listAllFonts();
      const hit = fonts.find((f) => f.id === args.fontId && f.custom);
      if (!hit) throw new Error('只能删除用户自行安装的自定义字体');
      await fs.unlink(hit.path).catch(() => {});
      const meta = await readMeta();
      meta.customFonts = (meta.customFonts || []).filter((c) => c.fileName !== hit.fileName);
      await writeMeta(meta);
      const next = await listAllFonts();
      return { fonts: next.map(({ path: _p, ...rest }) => rest) };
    }

    case 'fetch_image': {
      const p = String(args.path || '');
      if (!p || !existsSync(p)) throw new Error('图片文件不存在');
      const buf = await fs.readFile(p);
      return { path: p, dataUrl: `data:${guessMime(p)};base64,${buf.toString('base64')}` };
    }

    case 'upload_image': {
      const rawName = path.basename(String(args.fileName || `img-${Date.now()}.jpg`)).replace(/[\\/:*?"<>|]/g, '_');
      const b64 = String(args.base64 || '').replace(/^data:[^;]+;base64,/, '');
      if (!b64) throw new Error('缺少图片数据');
      const dest = path.join(POOL_DIR, `${Date.now()}-${rawName}`);
      await fs.writeFile(dest, Buffer.from(b64, 'base64'));
      return { path: dest, dataUrl: `data:${guessMime(dest)};base64,${b64}`, imagePool: await getImagePool() };
    }

    case 'export_longform': {
      const doc = args.doc || (await readDoc(args.docId));
      let savedOutputRoot = '';
      if (doc?.id) {
        const fp = path.join(DOCS_DIR, `${safeId(doc.id)}.json`);
        if (existsSync(fp)) {
          try {
            const saved = JSON.parse(await fs.readFile(fp, 'utf8'));
            savedOutputRoot = saved.outputRoot || saved.workspaceDir || '';
          } catch {}
        }
      }
      const fonts = (await listAllFonts()).filter((f) => f.path);
      const htmlStr = buildExportHtml(doc, fonts);
      const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const safeTitle = String(doc.title || 'Longform').replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().slice(0, 50) || 'Longform';
      const defaultRoot =
        args.outputRoot ||
        doc.outputRoot ||
        doc.workspaceDir ||
        savedOutputRoot ||
        process.env.LONGFORM_OUTPUT_ROOT ||
        path.join(os.homedir(), 'Downloads', 'Longform-Studio');
      const outDir = args.outDir
        ? path.resolve(args.outDir)
        : path.join(defaultRoot, `${dateTag}-${safeTitle}`);
      await fs.mkdir(outDir, { recursive: true });
      const srcHtml = path.join(outDir, 'source.html');
      await fs.writeFile(srcHtml, htmlStr, 'utf8');

      const preset = STYLE_PRESETS[doc.style] || STYLE_PRESETS['linen-eastern'];
      const pyBin = resolvePythonBin();
      const exporter = path.join(HERE, 'export_1080.py');
      const quality = Number(args.quality) || 92;

      const { stdout } = await execFileAsync(
        pyBin,
        [exporter, '--html', srcHtml, '--out', outDir, '--title', doc.title || 'Longform', '--bg', preset.bg, '--quality', String(quality)],
        { maxBuffer: 64 * 1024 * 1024 },
      );
      const parsed = JSON.parse(stdout.trim());
      return parsed;
    }

    case 'open_folder': {
      const target = String(args.path || '');
      if (!target || !existsSync(target)) throw new Error('目录不存在');
      if (process.platform === 'darwin') {
        await execFileAsync('open', [target]);
      } else if (process.platform === 'win32') {
        await execFileAsync('explorer', [target]);
      } else {
        await execFileAsync('xdg-open', [target]);
      }
      return { opened: target };
    }

    default:
      throw new Error(`未知工具：${name}`);
  }
}
