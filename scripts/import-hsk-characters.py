#!/usr/bin/env python3
"""Extract the 2025 HSK recognition-character tables, verifying every row ID."""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

SOURCE = 'https://download.chinesetest.cn/newhsk-site/Syllabus/H_DG_1110.pdf'
BANDS = {'一': '1', '二': '2', '三': '3', '四': '4', '五': '5', '六': '6', '七—九': '7-9'}
COUNTS = {'1': 246, '2': 125, '3': 284, '4': 441, '5': 431, '6': 413, '7-9': 1148}

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('pdf', type=Path)
parser.add_argument('--pdftotext', default='pdftotext')
parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1] / 'src/chinese-data/hsk-2025-characters.json')
args = parser.parse_args()
# PDF pages 356–376 correspond to printed recognition-character pages 353–373.
raw = subprocess.check_output([args.pdftotext, '-raw', '-f', '356', '-l', '376', str(args.pdf), '-'], text=True)
entries = {level: {} for level in COUNTS}
level = None
for line in raw.splitlines():
    heading = re.fullmatch(r'HSK（(.+)级）认读字', line.strip())
    if heading:
        level = BANDS[heading[1]]
        continue
    match = re.fullmatch(r'\s*(\d+)\.\s*([\u3400-\u9fff])\s*', line)
    if level and match:
        index, character = int(match[1]), match[2]
        if index in entries[level]:
            raise ValueError(f'Duplicate row: {level}/{index}')
        entries[level][index] = character
levels = {}
for level, expected in COUNTS.items():
    if set(entries[level]) != set(range(1, expected + 1)):
        raise ValueError(f'Unexpected IDs in HSK {level}: {len(entries[level])}, expected {expected}')
    for index in sorted(entries[level]):
        character = entries[level][index]
        if character in levels:
            raise ValueError(f'Duplicate character: {character}')
        levels[character] = int(level) if level != '7-9' else level
payload = {
    'framework': 'HSK 3.0 (2025 examination syllabus)',
    'kind': 'recognition characters; exact simplified forms, not vocabulary or handwriting levels',
    'source': {'url': SOURCE, 'title': 'HSK 考试大纲 · HSK 汉字大纲 · 认读字',
               'printedPages': '353–373', 'sha256': hashlib.sha256(args.pdf.read_bytes()).hexdigest()},
    'counts': COUNTS,
    'levels': levels,
}
args.output.write_text(json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + '\n')
print(f'Validated {len(levels)} unique recognition characters: {COUNTS}')
