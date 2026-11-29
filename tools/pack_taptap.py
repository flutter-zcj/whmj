#!/usr/bin/env python3
"""生成 TapTap H5 小游戏包。

TapTap 要求：zip 根目录有且仅有一个游戏文件夹，入口 index.html 在该文件夹内；
小游戏包体不超过 20MB。默认的 uni-app 产物使用 /whmj/ 绝对路径且联机走同域，
上传后资源会 404、WebSocket 连到 TapTap 域名，所以这里做两件事：
  1. 构建时临时把 publicPath / router.base 改成相对路径 ./，构建后恢复配置；
  2. 在 index.html 注入后端网关地址（默认占位，可用 --backend 指定）。

用法：
  python3 tools/pack_taptap.py --backend https://your-gateway.example.com
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, 'web')
MANIFEST = os.path.join(WEB, 'src', 'manifest.json')
DIST = os.path.join(WEB, 'dist', 'build', 'h5')
OUT_DIR = os.path.join(ROOT, 'taptap')
PKG_DIR = os.path.join(OUT_DIR, 'whmj')
ZIP_PATH = os.path.join(OUT_DIR, 'whmj-h5.zip')
PLACEHOLDER = 'https://YOUR-GATEWAY.example.com'


def build_relative():
    """临时改成相对路径构建，结束后无论成功失败都恢复 manifest。

    构建产物会先备份原 dist，构建完把相对路径版本单独拷到 PKG_DIR，
    再把原 dist 还原，避免污染线上部署用的产物（线上必须是 /whmj/ 绝对路径）。
    """
    with open(MANIFEST, 'r', encoding='utf-8') as fh:
        original = fh.read()
    # manifest.json 带注释，不能按 JSON 解析，只替换目标字符串
    patched = re.sub(r'("publicPath"\s*:\s*)"[^"]*"', r'\1"./"', original, count=1)
    patched = re.sub(r'("base"\s*:\s*)"/whmj/"', r'\1"./"', patched, count=1)
    if patched == original:
        raise SystemExit('未找到 publicPath / router.base 配置，请检查 manifest.json')

    backup = DIST + '_normal_backup'
    had_dist = os.path.isdir(DIST)
    if had_dist:
        if os.path.isdir(backup):
            shutil.rmtree(backup)
        shutil.move(DIST, backup)

    built = False
    try:
        with open(MANIFEST, 'w', encoding='utf-8') as fh:
            fh.write(patched)
        print('临时构建配置：publicPath=./, router.base=./', flush=True)
        result = subprocess.run(['npm', 'run', 'build:h5'], cwd=WEB, shell=False)
        if result.returncode != 0:
            raise SystemExit('构建失败，manifest 与 dist 将恢复')
        if not os.path.isdir(DIST):
            raise SystemExit('构建未产出 dist，manifest 与 dist 将恢复')
        built = True
    finally:
        with open(MANIFEST, 'w', encoding='utf-8') as fh:
            fh.write(original)
        print('manifest 已恢复', flush=True)

    if built:
        # 先把相对路径产物留在 PKG_DIR，供 pack() 打包
        if os.path.isdir(PKG_DIR):
            shutil.rmtree(PKG_DIR)
        shutil.copytree(DIST, PKG_DIR)

    # 还原线上用的绝对路径产物
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    if had_dist:
        shutil.move(backup, DIST)
        print('原 dist（绝对路径产物）已还原', flush=True)


def inject_backend(backend):
    """入口页写入后端地址与横屏声明"""
    html = os.path.join(PKG_DIR, 'index.html')
    with open(html, 'r', encoding='utf-8') as fh:
        text = fh.read()

    # 去掉可能残留的绝对路径前缀（相对构建理论上没有，兜底）
    text = text.replace('href="/whmj/', 'href="./').replace('src="/whmj/', 'src="./')

    inject = (
        '<meta name="screen-orientation" content="landscape" />\n'
        '    <script>window.__BACKEND_ORIGIN__ = ' + json.dumps(backend) + ';</script>\n'
    )
    if '<head>' in text:
        text = text.replace('<head>', '<head>\n    ' + inject, 1)
    else:
        text = inject + text

    with open(html, 'w', encoding='utf-8') as fh:
        fh.write(text)


def pack(backend):
    if not os.path.isdir(PKG_DIR):
        raise SystemExit('未找到相对路径产物，请先执行 build_relative()')

    inject_backend(backend)

    with zipfile.ZipFile(ZIP_PATH, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for base, dirs, files in os.walk(PKG_DIR):
            dirs.sort()
            for name in sorted(files):
                path = os.path.join(base, name)
                zf.write(path, os.path.relpath(path, OUT_DIR))

    size = os.path.getsize(ZIP_PATH)
    print('包体:', ZIP_PATH, '大小: %.2f MB' % (size / 1024 / 1024), flush=True)
    if size > 20 * 1024 * 1024:
        print('警告：超过 TapTap 小游戏包体 20MB 限制，需要精简资源', file=sys.stderr)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--backend', default=PLACEHOLDER,
                        help='公网 HTTPS 网关地址，形如 https://game.example.com')
    args = parser.parse_args()

    if args.backend != PLACEHOLDER:
        if not re.match(r'^https://', args.backend):
            raise SystemExit('后端地址必须是 https:// 开头，否则浏览器不会升级为 wss')
        args.backend = args.backend.rstrip('/')

    build_relative()
    pack(args.backend)
    print('后端地址:', args.backend, flush=True)
    if args.backend == PLACEHOLDER:
        print('注意：当前是占位地址，上传前必须替换成你自己的 HTTPS 网关', file=sys.stderr)


if __name__ == '__main__':
    main()
