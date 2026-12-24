#!/usr/bin/env python3
"""
天机网页版：内网 / 局域网测试用的静态服务器（Python 3.7+，不需要 root、不需要装任何依赖）。

行为与线上托管一致：
- 真实文件优先；其他地址一律返回 index.html（单页应用，/chart/xxx 这类地址刷新也能打开）；
  脚本、图片、字体目录里有 404.html，那里找不到文件就返回 404
- 响应头按网站目录里的 _headers 加（安全头、CSP、带哈希文件的长期缓存）；页面本身不缓存
- 浏览器支持 gzip 时，文本文件压缩后发送

用法：python3 serve-lan.py <网站目录> [端口，默认 8080]
正式上线请用 docs/DEPLOY.md 里的托管平台或 Nginx，这个脚本只用于测试。
"""
import gzip
import http.server
import os
import sys
from urllib.parse import unquote, urlsplit

ROOT = os.path.realpath(sys.argv[1] if len(sys.argv) > 1 else 'dist')
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8080

TYPES = {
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
    '.apk': 'application/vnd.android.package-archive',
}
COMPRESS = {'.html', '.js', '.css', '.json', '.webmanifest', '.svg', '.txt', '.ttf', '.otf'}


def load_header_rules():
    """_headers：不缩进的行是路径规则（结尾 * 为前缀匹配），缩进的行是「名称: 值」"""
    rules, cur = [], None
    try:
        with open(os.path.join(ROOT, '_headers'), encoding='utf-8') as f:
            for line in f:
                line = line.rstrip('\r\n')
                if not line.strip() or line.strip().startswith('#'):
                    continue
                if not line[0].isspace():
                    cur = (line.strip(), [])
                    rules.append(cur)
                elif cur is not None and ':' in line:
                    name, value = line.split(':', 1)
                    cur[1].append((name.strip(), value.strip()))
    except OSError:
        pass
    return rules


RULES = load_header_rules()
_gzip_cache = {}


def gzipped(path, body):
    key = (path, os.path.getmtime(path))
    if key not in _gzip_cache:
        _gzip_cache[key] = gzip.compress(body, 6)
    return _gzip_cache[key]


class Handler(http.server.BaseHTTPRequestHandler):
    server_version = 'tianji-lan'
    sys_version = ''

    def do_GET(self):
        self.serve(head=False)

    def do_HEAD(self):
        self.serve(head=True)

    def serve(self, head):
        url_path = unquote(urlsplit(self.path).path)
        file = os.path.realpath(os.path.join(ROOT, url_path.lstrip('/')))
        missing = False
        if not file.startswith(ROOT + os.sep) or not os.path.isfile(file):
            not_found = os.path.realpath(os.path.join(ROOT, url_path.lstrip('/').split('/')[0], '404.html'))
            missing = not_found.startswith(ROOT + os.sep) and os.path.isfile(not_found)
            file = not_found if missing else os.path.join(ROOT, 'index.html')
        ext = os.path.splitext(file)[1].lower()
        with open(file, 'rb') as f:
            body = f.read()
        use_gzip = ext in COMPRESS and 'gzip' in self.headers.get('Accept-Encoding', '')
        if use_gzip:
            body = gzipped(file, body)

        self.send_response(404 if missing else 200)
        self.send_header('Content-Type', TYPES.get(ext, 'application/octet-stream'))
        self.send_header('Content-Length', str(len(body)))
        if use_gzip:
            self.send_header('Content-Encoding', 'gzip')
            self.send_header('Vary', 'Accept-Encoding')
        for pattern, headers in RULES:
            if (pattern.endswith('*') and url_path.startswith(pattern[:-1])) or url_path == pattern:
                for name, value in headers:
                    if not (missing and name.lower() == 'cache-control'):
                        self.send_header(name, value)
        if ext == '.html':
            self.send_header('Cache-Control', 'no-store' if missing else 'no-cache')
        self.end_headers()
        if not head:
            self.wfile.write(body)

    def log_message(self, fmt, *args):
        # 不逐条记录访问日志，避免日志文件无限增长
        pass


if __name__ == '__main__':
    if not os.path.isfile(os.path.join(ROOT, 'index.html')):
        sys.exit(f'找不到 {os.path.join(ROOT, "index.html")}：请先把 apps/app/dist 的内容上传到这个目录')
    server = http.server.ThreadingHTTPServer(('0.0.0.0', PORT), Handler)
    server.daemon_threads = True
    print(f'天机网页版测试服务器：http://0.0.0.0:{PORT}（目录 {ROOT}）', flush=True)
    server.serve_forever()
