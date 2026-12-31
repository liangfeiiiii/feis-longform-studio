import fs from 'node:fs/promises';
import { dispatchTool } from './core.mjs';

async function readStdin() {
  let buf = '';
  for await (const chunk of process.stdin) buf += chunk.toString('utf8');
  return buf.trim();
}

async function main() {
  const argv = process.argv.slice(2);
  let toolName = '';
  let argsRaw = null;
  let argsFile = null;
  let useStdin = false;

  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === '--tool' && i + 1 < argv.length) toolName = argv[++i];
    else if (tok === '--args' && i + 1 < argv.length) argsRaw = argv[++i];
    else if (tok === '--args-file' && i + 1 < argv.length) argsFile = argv[++i];
    else if (tok === '--stdin') useStdin = true;
  }

  if (!toolName) {
    console.log(JSON.stringify({ ok: false, error: '缺少 --tool <name> 参数' }));
    process.exit(2);
  }

  try {
    let args = {};
    if (argsFile) {
      const text = await fs.readFile(argsFile, 'utf8');
      args = JSON.parse(text.replace(/^\uFEFF/, ''));
    } else if (useStdin) {
      const raw = await readStdin();
      if (raw) args = JSON.parse(raw);
    } else if (argsRaw !== null) {
      args = JSON.parse(argsRaw);
    }
    const data = await dispatchTool(toolName, args);
    console.log(JSON.stringify({ ok: true, data }));
  } catch (err) {
    console.log(JSON.stringify({ ok: false, error: err?.message || String(err) }));
    process.exit(1);
  }
}

main();
