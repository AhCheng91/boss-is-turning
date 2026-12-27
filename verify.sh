#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

echo '1/4 逻辑和音效单测'
node --test tests/*.test.mjs

echo '2/4 浏览器验收与截图'
node scripts/capture.mjs

python3 - <<'PY'
from pathlib import Path
import re
import struct
import zlib

print('3/4 检查 PNG 格式、完整性和尺寸')
for name in ['01-home', '02-slack-spicy', '03-boss-red', '04-caught', '05-victory']:
    path = Path('screenshots', name + '.png')
    data = path.read_bytes()
    if not data.startswith(bytes.fromhex('89504e470d0a1a0a')) or data[12:16] != b'IHDR':
        raise SystemExit(f'{path} 格式错误')
    if struct.unpack('>II', data[16:24]) != (780, 1688):
        raise SystemExit(f'{path} 尺寸错误')
    pos = 8
    chunks = []
    while pos + 12 <= len(data):
        length, kind = struct.unpack_from('>I4s', data, pos)
        end = pos + 8 + length
        if end + 4 > len(data) or zlib.crc32(data[pos+4:end]) != struct.unpack_from('>I', data, end)[0]:
            raise SystemExit(f'{path} 数据损坏')
        chunks.append(kind)
        pos = end + 4
    if pos != len(data) or b'IDAT' not in chunks or chunks[-1:] != [b'IEND']:
        raise SystemExit(f'{path} 图片不完整')
    print(f'  {path} 780×1688')

print('4/4 扫描项目文本中的禁用片段与外链')
blocked = ['s'+'k-', 'api_'+'key', 'sec'+'ret', 'to'+'ken', 'bea'+'rer ', 'pri'+'vate key', 'pass'+'word']
remote = re.compile(r'''(?:(?:https?|wss?|ftp):|(?:src|href)\s*=\s*['"]?|url\(\s*['"]?)//(?!127\.0\.0\.1(?:[:/]|$))''', re.I)

def sources(folder):
    for item in folder.iterdir():
        if item.name.startswith('.') or item.is_symlink():
            continue
        if item.is_dir():
            yield from sources(item)
        elif item.is_file() and item.suffix.lower() != '.png':
            yield item

count = 0
for path in sources(Path('.')):
    count += 1
    for i, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        if any(part in line.lower() for part in blocked) or remote.search(line):
            raise SystemExit(f'{path} 第 {i} 行未通过文本检查')
print(f'  已扫描 {count} 个文本文件，禁用片段 0，外链 0')
PY
echo '全部检查通过'
