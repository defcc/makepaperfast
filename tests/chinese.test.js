import { hskCharacterLevel, hskCharacterLabel } from '../src/chinese-hsk.js';
import { readFileSync } from 'node:fs';
import { prepareStrokeData, strokeFrameEnds, loadStrokeData } from '../src/chinese-strokes.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chineseCharacters } from '../src/chinese-paper.js';
import { drawPinyin } from '../src/chinese-pinyin.js';
import { initialPaper, sharePath } from '../src/paper-state.js';
import { getChineseLayout, getPageCount, renderSVG, buildPDF } from '../src/paper-engine.js';

const origin = 'https://makepaperfast.com';
const paper = { ...initialPaper(new URL('/chinese-worksheet-paper', origin)), chineseTitle: '', chineseStrokeOrder: false, chineseGridSize: 'custom' };
const characters = '一二三四五六七八九十天地人日月水火木金土山川风雨';
const textValues = svg => [...svg.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m => m[1]);

test('all pinyin vowel tones have portable, distinct outlines including ü and dotless i', () => {
  for (const letters of ['aāáǎà', 'eēéěè', 'iīíǐì', 'oōóǒò', 'uūúǔù', 'üǖǘǚǜ']) {
    const outlines = Array.from(letters, letter => {
      const shapes = [];
      drawPinyin(shapes, letter, 10, 20, 3, '#000000');
      assert.ok(shapes.length > 0);
      for (const shape of shapes) for (const [, ...coords] of shape.commands) assert.ok(coords.every(Number.isFinite));
      return JSON.stringify(shapes);
    });
    assert.equal(new Set(outlines).size, 5);
  }
  const dotted = [], toned = [];
  drawPinyin(dotted, 'i', 0, 0, 1, '#000000');
  drawPinyin(toned, 'ǐ', 0, 0, 1, '#000000');
  assert.equal(toned.length, 2); // Dotless base + separate caron.
  assert.notDeepEqual(toned[0], dotted[0]);
});

test('Chinese routes and shared settings preserve an intentionally blank worksheet', () => {
  const custom = { ...paper, chineseText: '', chineseGrid: 'mi', chineseMode: 'writing',
    chinesePinyin: false, chineseRowGap: 0, spacing: 23, pageCount: 3 };
  const restored = initialPaper(new URL(sharePath(custom), origin));
  assert.deepEqual(restored, custom);
  assert.equal(textValues(renderSVG(restored)).length, 0);
  assert.equal(getPageCount(restored), 3);
});

test('Han characters are deduplicated after contextual pinyin, ignoring other text', () => {
  assert.deepEqual(chineseCharacters('hi! 重庆，重庆 学中文'), [
    { character: '重', pronunciation: 'chóng' }, { character: '庆', pronunciation: 'qìng' },
    { character: '学', pronunciation: 'xué' }, { character: '中', pronunciation: 'zhōng' },
    { character: '文', pronunciation: 'wén' },
  ]);
  assert.equal(chineseCharacters('hello 123!').length, 0);
});

test('all entered characters reach a page across page sizes and orientations', () => {
  for (const size of ['a4', 'letter', 'a5', 'custom']) for (const orientation of ['portrait', 'landscape']) {
    const settings = { ...paper, size, customWidth: 90, customHeight: 100, orientation,
      spacing: 30, chineseText: characters, chineseMode: 'writing', chinesePinyin: false };
    const layout = getChineseLayout(settings);
    assert.ok(layout.rows && layout.columns);
    const printed = Array.from({ length: getPageCount(settings) }, (_, pageIndex) =>
      textValues(renderSVG({ ...settings, pageIndex })).filter(v => /^\p{Script=Han}$/u.test(v)).filter((_, i) => i % 2 === 0)).flat();
    assert.deepEqual(printed, Array.from(characters));
  }
});

test('grid and practice modes change the printed guides and examples', () => {
  const settings = { ...paper, chineseText: '山', chinesePinyin: false };
  const glyphs = input => textValues(renderSVG(input)).filter(v => v === '山');
  assert.equal(glyphs({ ...settings, chineseMode: 'writing' }).length, 2);
  assert.equal(glyphs(settings).length, 4);
  assert.equal(glyphs({ ...settings, chineseMode: 'tracing' }).length, getChineseLayout(settings).columns + 1);
  const count = grid => (renderSVG({ ...settings, chineseGrid: grid }).match(/stroke-dasharray/g) || []).length;
  assert.equal(count('square'), 0);
  assert.equal(count('mi'), 2 * count('tian'));
  assert.ok(count('tian') > 0);
});

test('PDF pages reference distinct streams, repeat the sequence, and preserve every character', async () => {
  const seen = new Set();
  const settings = { ...paper, spacing: 30, chineseText: characters, pageCount: 7 };
  const pdf = await buildPDF(settings, shape => {
    seen.add(shape.value);
    return { w: 1, h: 1, left: 0, ascent: 1, scale: 1, hex: '80' };
  }).text();
  for (const c of characters) assert.ok(seen.has(c), c);
  const refs = [...pdf.matchAll(/\/Contents (\d+) 0 R/g)].map(m => m[1]);
  assert.equal(refs.length, 7);
  assert.equal(new Set(refs).size, getChineseLayout(settings).pages);
  assert.equal(refs[0], refs[getChineseLayout(settings).pages]);
  for (const ref of refs) assert.ok(pdf.includes(`\n${ref} 0 obj\n<< /Length`));
  assert.ok(!pdf.includes('NaN'));
  assert.throws(() => buildPDF(settings), /character renderer/);
});

test('invalid shared settings are bounded and user text never becomes SVG markup', () => {
  const bad = initialPaper(new URL('/chinese-worksheet-paper?spacing=0&chineseRowGap=-5&chineseGrid=bad&chineseMode=bad&chineseText=%3Cscript%3E你好%3C/script%3E', origin));
  assert.equal(bad.spacing, 10);
  assert.equal(bad.chineseRowGap, 0);
  assert.equal(bad.chineseGrid, 'tian');
  assert.equal(bad.chineseMode, 'progressive');
  assert.ok(!renderSVG(bad).includes('<script>'));
});

// Unmodified 爱 data from hanzi-writer-data@2.0.1; see src/chinese-data/ARPHICPL.TXT.
const aiData = JSON.parse(readFileSync(new URL('./fixtures/chinese-ai.json', import.meta.url), 'utf8'));

test('full worksheet settings survive share links, including title and both display toggles', () => {
  const custom = { ...paper, chineseText: '爱人', chineseTitle: '每日练习 · 爱人', chineseGridSize: 'compact',
    chineseGrid: 'mi', chineseMode: 'tracing', chineseStrokeOrder: true, chinesePinyin: false, size: 'letter', orientation: 'landscape' };
  const restored = initialPaper(new URL(sharePath(custom), origin));
  assert.deepEqual(restored, custom);
  assert.ok(renderSVG(restored).includes('每日练习 · 爱人'));
  assert.ok(!textValues(renderSVG(restored)).includes('ài'));
});

test('presets use 6, 8, or 10 cells and stroke guides reserve space on every page', () => {
  for (const [chineseGridSize, columns] of [['large', 6], ['medium', 8], ['compact', 10]]) {
    const settings = { ...paper, chineseGridSize, chineseText: characters, chineseTitle: 'Practice' };
    const without = getChineseLayout(settings);
    const withStrokes = getChineseLayout({ ...settings, chineseStrokeOrder: true });
    assert.equal(without.columns, columns);
    assert.ok(withStrokes.rows < without.rows);
    assert.ok(withStrokes.pages >= without.pages);
    assert.ok(withStrokes.top + withStrokes.rows * withStrokes.pitch - settings.chineseRowGap <= 297 - settings.margin);
  }
});

test('real stroke outlines, highlighted stages, and tracing examples export as vector paths', async () => {
  const strokes = prepareStrokeData(aiData);
  assert.equal(strokes.length, 10);
  assert.equal(strokeFrameEnds(strokes.length).length, 8);
  assert.equal(strokeFrameEnds(strokes.length).at(-1), 10);
  assert.ok(strokes.flat().every(command => ['M', 'L', 'C', 'Z'].includes(command[0])));
  const settings = { ...paper, chineseText: '爱', chinesePinyin: false, chineseStrokeOrder: true, chineseStrokes: { '爱': strokes } };
  const svg = renderSVG(settings);
  assert.equal((svg.match(/<path [^>]*fill="#c65343"/g) || []).length, 8);
  assert.ok(!svg.includes('Loading stroke order'));
  assert.ok(!textValues(svg).includes('爱'));
  const pdf = await buildPDF(settings).text();
  assert.ok(pdf.includes(' c\n'));
  assert.ok(!pdf.includes('BI /W')); // No raster fallback for stroke outlines.
  assert.ok(!pdf.includes('NaN'));
  const off = renderSVG({ ...settings, chineseStrokeOrder: false });
  assert.ok(!off.includes('fill="#c65343" d='));
  assert.ok((off.match(/<path /g) || []).length < (svg.match(/<path /g) || []).length);
});

test('stroke loading handles unavailable and invalid data explicitly', async () => {
  await assert.rejects(loadStrokeData('爱', undefined, async () => ({ ok: false })), /unavailable/);
  assert.throws(() => prepareStrokeData({ strokes: ['<script>'] }), /Invalid/);
  assert.throws(() => prepareStrokeData({ strokes: [] }), /Invalid/);
  const svg = renderSVG({ ...paper, chineseText: '爱', chineseStrokeOrder: true, chineseStrokes: { '爱': null } });
  assert.ok(svg.includes('Stroke data unavailable'));
  assert.ok(textValues(svg).includes('爱'));
});


test('HSK uses the official character levels, with explicit unlisted fallback', () => {
  assert.equal(hskCharacterLevel('爱'), 1);
  assert.equal(hskCharacterLevel('人'), 1);
  assert.equal(hskCharacterLevel('啊'), 2);
  assert.equal(hskCharacterLevel('琢'), '7-9');
  assert.equal(hskCharacterLevel('龘'), null);
  assert.equal(hskCharacterLevel('愛'), null);
  assert.equal(hskCharacterLabel('琢'), 'HSK 7–9');
  assert.equal(hskCharacterLabel('龘'), 'HSK —');
});

test('HSK labels appear in SVG and PDF, independently of pinyin and stroke order', async () => {
  const settings = { ...paper, chineseText: '爱啊琢龘', chinesePinyin: false, chineseStrokeOrder: false, chineseHsk: true };
  const svg = renderSVG(settings);
  for (const label of ['HSK 1', 'HSK 2', 'HSK 7–9', 'HSK —']) assert.ok(svg.includes(label), label);
  assert.ok(svg.includes('HSK 3.0 (2025)'));
  const pdf = await buildPDF(settings, () => ({ w: 1, h: 1, left: 0, ascent: 1, scale: 1, hex: '80' })).text();
  assert.ok(pdf.includes('(HSK 1)') && pdf.includes('(HSK 2)'));
  const hidden = { ...settings, chineseHsk: false };
  assert.ok(!renderSVG(hidden).includes('HSK'));
  const restored = initialPaper(new URL(sharePath(hidden), origin));
  assert.equal(restored.chineseHsk, false);
  assert.equal(initialPaper(new URL('/chinese-worksheet-paper', origin)).chineseHsk, true);
});
