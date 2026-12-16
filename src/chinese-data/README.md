# HSK character levels

`hsk-2025-characters.json` contains the 3,088 recognition characters from the **2025 HSK 3.0 examination syllabus**, printed pages 353–373 (PDF pages 356–376).

Source: [Chinese Test official syllabus](https://download.chinesetest.cn/newhsk-site/Syllabus/H_DG_1110.pdf). The dataset records the source SHA-256 and per-level counts. Levels are taken directly from the character-recognition tables, not inferred from vocabulary words or the separate handwriting requirements.

Lookup uses the exact simplified character. Unlisted characters, including traditional forms absent from the table, return no level; the UI displays `HSK —`.

Regenerate with Poppler installed:

```sh
python3 scripts/import-hsk-characters.py /path/to/H_DG_1110.pdf
```

The importer verifies every row ID, all seven per-level counts, and character uniqueness before writing the compact dataset. It does not modify the source PDF.

## Beginner topic stroke outlines

`topic-strokes.json` contains only the characters used by `src/chinese-topics.js`, from the pinned [Hanzi Writer Data 2.0.1](https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/) dataset. Original stroke paths are retained without modification; unused medians are omitted. See `ARPHICPL.TXT` for the Arphic Public License. These outlines are bundled only into the server, so ready-to-print topic downloads work without runtime CDN calls or local fonts.

Regenerate with `node scripts/import-chinese-topic-strokes.mjs`. The importer validates every character before replacing the dataset. Pinyin outlines reuse the bundled ABeeZee font under `src/practice-font/OFL.txt`.
