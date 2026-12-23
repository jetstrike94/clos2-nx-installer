#!/usr/bin/env python3
"""da2-nx-installer (2026-12-23): are the page's shader tools the port's? The page has its own copies: py/ (tools/
sync_from_base.py), wasm/renut_hlsl and wasm/uam (built from the port's app/thirdparty). This port's first release had the
template's, two weeks older than the port's: the page's package started and played, with whole materials in wrong colours
(pink rock and wood in Kirkwall), and no check said so.

  python tools/tool_sources.py --port ../da2-nx            says what is out of date (exit code 1)
  python tools/tool_sources.py --port ../da2-nx --stamp    after both build scripts ran with BANJO_NX=<port>: writes
                                                           wasm/sources.json (the sources' SHA-256)
tools/make_release.py stops when a tool is out of date.
"""
import argparse
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sync_from_base import PY  # noqa: E402

STAMP = os.path.join(HERE, 'wasm', 'sources.json')
XENOS = 'app/thirdparty/reblue-XenosRecomp/XenosRecomp'
CODE = ('.c', '.cc', '.cpp', '.h', '.hpp', '.inc', '.y', '.yy', '.l', '.ll', '.txt', '.patch', '.py')


def digest(paths, root):
    h = hashlib.sha256()
    for p in sorted(paths):
        h.update(os.path.relpath(p, root).replace('\\', '/').encode() + b'\0')
        h.update(open(p, 'rb').read().replace(b'\r\n', b'\n') + b'\0')
    return h.hexdigest()


def tree(root):
    return [os.path.join(d, f) for d, _, files in os.walk(root) for f in files if f.lower().endswith(CODE)]


def sources(port):
    x = os.path.join(port, XENOS)
    uam = os.path.join(port, 'app', 'thirdparty', 'uam')
    files = [f for f in tree(x) if os.path.basename(f) != 'main.cpp']  # the page's front end replaces main.cpp
    return {'renut_hlsl': digest(files, x), 'uam': digest(tree(uam), uam)}


def stale(port):
    out = []
    for n in PY:
        a, b = os.path.join(port, 'tools', n), os.path.join(HERE, 'py', n)
        if not os.path.exists(b) or open(a, 'rb').read().replace(b'\r\n', b'\n') != open(b, 'rb').read().replace(b'\r\n', b'\n'):
            out.append(f'py/{n} is not the port\'s (tools/sync_from_base.py --base {port})')
    have = json.load(open(STAMP, encoding='utf-8')) if os.path.exists(STAMP) else {}
    for name, h in sources(port).items():
        wasm = hashlib.sha256(open(os.path.join(HERE, 'wasm', name + '.wasm'), 'rb').read()).hexdigest()
        if have.get(name) != {'sources': h, 'wasm': wasm}:
            out.append(f'wasm/{name}.wasm was not built from the port\'s sources (its build script in wasm/src, then --stamp)')
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', required=True)
    ap.add_argument('--stamp', action='store_true')
    a = ap.parse_args()
    if a.stamp:
        s = {n: {'sources': h, 'wasm': hashlib.sha256(open(os.path.join(HERE, 'wasm', n + '.wasm'), 'rb').read()).hexdigest()}
             for n, h in sources(a.port).items()}
        json.dump(s, open(STAMP, 'w', encoding='utf-8', newline='\n'), indent=1)
    bad = stale(a.port)
    print('\n'.join(bad) if bad else 'the page\'s shader tools are the port\'s')
    sys.exit(1 if bad else 0)
