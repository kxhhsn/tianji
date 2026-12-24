#!/usr/bin/env node
/**
 * 本地预览网页版的正式构建（npm run preview:web）。
 *
 * 行为与线上托管一致：真实文件优先；其他地址一律返回 index.html（单页应用），
 * 但脚本、图片、字体目录里有 404.html，那里找不到文件就返回 404；
 * 响应头按 apps/app/dist/_headers 加（含 CSP），所以这里能用的线上也能用。
 * 用法：npm run build:web && npm run preview:web   →   http://localhost:8080
 *       node scripts/serve-web.mjs [目录] [端口]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv[2] ?? path.join(here, '../apps/app/dist'));
const port = Number(process.argv[3] ?? process.env.PORT ?? 8080);
if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error(`找不到 ${path.join(root, 'index.html')}，请先运行 npm run build:web`);
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

// _headers：不缩进的行是路径规则（结尾 * 为前缀匹配），缩进的行是「名称: 值」
const rules = [];
try {
  let cur = null;
  for (const line of fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) rules.push((cur = { pattern: line.trim(), headers: [] }));
    else if (cur && line.includes(':')) {
      const i = line.indexOf(':');
      cur.headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
    }
  }
} catch {
  // 没有 _headers 就不加
}
const headersFor = (urlPath) =>
  Object.fromEntries(
    rules
      .filter((r) => (r.pattern.endsWith('*') ? urlPath.startsWith(r.pattern.slice(0, -1)) : urlPath === r.pattern))
      .flatMap((r) => r.headers),
  );

const fileAt = (urlPath) => {
  const file = path.join(root, urlPath);
  if (!file.startsWith(root)) return null;
  try {
    return fs.statSync(file).isFile() ? file : null;
  } catch {
    return null;
  }
};

http
  .createServer((req, res) => {
    let urlPath;
    try {
      urlPath = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    const found = fileAt(urlPath);
    const missing = found ? null : fileAt(`/${urlPath.split('/')[1]}/404.html`);
    const file = found ?? missing ?? path.join(root, 'index.html');
    res.writeHead(missing ? 404 : 200, {
      ...headersFor(urlPath),
      ...(missing ? { 'Cache-Control': 'no-store' } : {}),
      'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream',
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`网页版预览：http://localhost:${port}  （目录 ${root}，Ctrl+C 结束）`));
