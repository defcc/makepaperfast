import { hskCharacterLabel } from './chinese-hsk.js';
import { drawPinyin } from './chinese-pinyin.js';
import { drawStrokeGlyph, strokeFrameEnds } from './chinese-strokes.js';
import { pinyin } from 'pinyin-pro';

export const CHINESE_DEFAULTS = {
  chineseText: '山海故事 学习中文', chineseGrid: 'tian', chineseMode: 'progressive',
  chinesePinyin: true, chineseRowGap: 5, chineseTitle: 'Chinese Writing Practice',
  chineseGridSize: 'medium', chineseStrokeOrder: true, chineseHsk: true,
};
export const CHINESE_FIELDS = Object.keys(CHINESE_DEFAULTS);
export const MAX_CHINESE_CHARACTERS = 24;
export const CHINESE_FONT = 'Kaiti SC, STKaiti, KaiTi, Noto Serif CJK SC, serif';
export const chineseGrids = [
  { value: 'tian', label: 'Tian zi ge · 田字格' },
  { value: 'mi', label: 'Mi zi ge · 米字格' },
  { value: 'square', label: 'Square · 方格' },
];
export const chineseSizes = [
  { value: 'large', label: 'Large · beginner', columns: 6 },
  { value: 'medium', label: 'Medium · standard', columns: 8 },
  { value: 'compact', label: 'Compact · more practice', columns: 10 },
  { value: 'custom', label: 'Custom cell size' },
];
export const chineseModes = [
  { value: 'progressive', label: 'Model → trace → write' },
  { value: 'tracing', label: 'Tracing' },
  { value: 'writing', label: 'Model + blank cells' },
];

export function chineseSettings(input = {}) {
  const gap = Number(input.chineseRowGap);
  return {
    chineseTitle: String(input.chineseTitle ?? CHINESE_DEFAULTS.chineseTitle).replace(/[\r\n\t]/g, ' ').slice(0, 64),
    chineseGridSize: chineseSizes.some(o => o.value === input.chineseGridSize) ? input.chineseGridSize : input.spacing != null ? 'custom' : 'medium',
    chineseStrokeOrder: String(input.chineseStrokeOrder) !== 'false',
    chineseHsk: String(input.chineseHsk) !== 'false',
    chineseText: String(input.chineseText ?? CHINESE_DEFAULTS.chineseText).slice(0, 500),
    chineseGrid: chineseGrids.some(o => o.value === input.chineseGrid) ? input.chineseGrid : 'tian',
    chineseMode: chineseModes.some(o => o.value === input.chineseMode) ? input.chineseMode : 'progressive',
    chinesePinyin: String(input.chinesePinyin) !== 'false',
    chineseRowGap: input.chineseRowGap != null && Number.isFinite(gap) ? Math.max(0, Math.min(15, gap)) : 5,
  };
}

export function chineseCharacters(text) {
  // Keep word context for polyphonic characters before deduplicating the rows.
  const characters = Array.from(String(text).slice(0, 500));
  const pronunciations = pinyin(characters.join(''), { type: 'array', toneType: 'symbol' });
  const seen = new Set();
  return characters.flatMap((character, index) => {
    if (!/\p{Script=Han}/u.test(character) || seen.has(character)) return [];
    seen.add(character);
    const pronunciation = pronunciations[index] ?? '';
    return [{ character, pronunciation: pronunciation === character ? '' : pronunciation }];
  });
}

export function chineseLayout(state, { left, top, areaWidth, areaHeight }) {
  const preset = chineseSizes.find(option => option.value === state.chineseGridSize);
  const cell = preset?.columns ? areaWidth / preset.columns : state.spacing;
  const columns = preset?.columns ?? Math.max(0, Math.floor((areaWidth + 1e-9) / cell));
  const allCharacters = chineseCharacters(state.chineseText);
  const characters = allCharacters.slice(0, MAX_CHINESE_CHARACTERS);
  const hskBelow = state.chineseHsk && areaWidth < 70;
  const characterHeadingHeight = Math.max(9, Math.min(14, cell * 0.65));
  const headingHeight = characters.length ? characterHeadingHeight + (hskBelow ? 5 : 0) : 0;
  const strokeSize = Math.min(15, cell * 0.72, (areaWidth - 7 * 1.5) / 8);
  const strokeHeight = characters.length && state.chineseStrokeOrder ? strokeSize + 5 : 0;
  const titleHeight = state.chineseTitle.trim() ? 17 : 0;
  const pitch = headingHeight + strokeHeight + cell + state.chineseRowGap;
  const hskFooterHeight = state.chineseHsk && characters.length ? 4 : 0;
  const rows = Math.max(0, Math.floor((areaHeight - titleHeight - hskFooterHeight + state.chineseRowGap + 1e-9) / pitch));
  const pages = rows && columns ? Math.max(1, Math.ceil(characters.length / rows)) : 1;
  return { cell, headingHeight, characterHeadingHeight, hskBelow, strokeSize, strokeHeight, titleHeight, pitch, columns, rows, characters, pages,
    totalCharacters: allCharacters.length, left: left + (areaWidth - columns * cell) / 2, top: top + titleHeight };
}

export function drawChinese(state, bounds, { line, shapes, mix }, pageIndex = 0) {
  const layout = chineseLayout(state, bounds);
  const { cell, columns, rows, left, top, pitch, headingHeight, characterHeadingHeight, hskBelow, strokeHeight, strokeSize, titleHeight, characters, pages } = layout;
  if (!columns || !rows) return;
  const page = Math.max(0, Math.floor(Number(pageIndex) || 0)) % pages;
  const ink = '#303832', accent = '#c65343';
  const guide = mix(state.color, state.background, 0.35);
  const right = left + columns * cell;
  const text = (x, y, value, size, color = ink, extra = {}) => shapes.push({ kind: 'text', x, y, value: String(value), size, color, anchor: 'start', ...extra });
  const glyph = (item, strokes, x, y, size, color) => {
    if (strokes?.length) drawStrokeGlyph(shapes, strokes, x, y, size, color);
    else text(x + size / 2, y + size * 0.82, item.character, size, color, { anchor: 'middle', fontFamily: CHINESE_FONT });
  };
  if (titleHeight) {
    const title = state.chineseTitle.trim();
    // Use conservative character widths so CJK and long titles stay within the page.
    const ems = Array.from(title).reduce((sum, c) => sum + (/[^\u0000-\u00ff]/u.test(c) ? 1 : 0.65), 0);
    text(left, bounds.top + 5, title, Math.min(5, (right - left) / Math.max(1, ems)), ink, { bold: true });
    text(left, bounds.top + 10.5, right - left < 90 ? `${characters.length} characters` : `${characters.length} characters · ${state.chineseGrid === 'tian' ? 'Tian zi ge' : state.chineseGrid === 'mi' ? 'Mi zi ge' : 'Square grid'}`, right - left < 60 ? 1.8 : 2.4);
    text(right, bounds.top + 10.5, `Page ${page + 1} / ${pages}`, 2.4, ink, { anchor: 'end' });
    line(left, bounds.top + 13, right, bounds.top + 13);
  }
  if (state.chineseHsk && characters.length) text(left, bounds.top + bounds.areaHeight - 0.5, 'HSK 3.0 (2025) · Recognition characters', Math.min(1.8, (right - left) / 24));
  for (let row = 0; row < rows; row++) {
    const item = characters[page * rows + row];
    // Text worksheets contain one section per selected character; blank sheets fill the page.
    if (characters.length && !item) break;
    const strokes = item && state.chineseStrokes?.[item.character];
    const rowTop = top + row * pitch;
    const y = rowTop + headingHeight + strokeHeight;
    if (item) {
      const headingSize = characterHeadingHeight * 0.78;
      text(left, rowTop + characterHeadingHeight * 0.64, String(page * rows + row + 1).padStart(2, '0'), 2.3, accent);
      glyph(item, strokes, left + 7, rowTop, headingSize, ink);
      if (state.chinesePinyin && item.pronunciation) drawPinyin(shapes, item.pronunciation, left + 10 + headingSize, rowTop + characterHeadingHeight * 0.64, 3, accent);
      if (state.chineseHsk) {
        const badgeWidth = 22;
        const badgeX = hskBelow ? left : right - badgeWidth;
        const badgeY = hskBelow ? rowTop + characterHeadingHeight : rowTop + characterHeadingHeight * 0.64 - 3.5;
        text(badgeX + badgeWidth / 2, badgeY + 3.4, hskCharacterLabel(item.character), 2.4, ink, { anchor: 'middle', bold: true });
      }
      if (state.chineseStrokeOrder) {
        const sy = rowTop + headingHeight;
        if (strokes?.length) {
          strokeFrameEnds(strokes.length).forEach((end, index) => {
            const x = left + index * (strokeSize + 1.5);
            line(x, sy, x + strokeSize, sy, guide);
            line(x, sy + strokeSize, x + strokeSize, sy + strokeSize, guide);
            line(x, sy, x, sy + strokeSize, guide);
            line(x + strokeSize, sy, x + strokeSize, sy + strokeSize, guide);
            drawStrokeGlyph(shapes, strokes, x + strokeSize * 0.08, sy + strokeSize * 0.08, strokeSize * 0.84, ink, end, accent);
            text(x + strokeSize / 2, sy + strokeSize + 2.6, end, 1.8, ink, { anchor: 'middle' });
          });
        } else text(left, sy + strokeSize * 0.55, strokes === null ? 'Stroke data unavailable' : 'Loading stroke order…', 2.4);
      }
    }
    line(left, y, right, y);
    line(left, y + cell, right, y + cell);
    for (let col = 0; col <= columns; col++) line(left + col * cell, y, left + col * cell, y + cell);
    for (let col = 0; col < columns; col++) {
      const x = left + col * cell;
      if (state.chineseGrid !== 'square') {
        line(x + cell / 2, y, x + cell / 2, y + cell, guide, state.lineWeight * 0.65, 'dashed');
        line(x, y + cell / 2, x + cell, y + cell / 2, guide, state.lineWeight * 0.65, 'dashed');
      }
      if (state.chineseGrid === 'mi') {
        line(x, y, x + cell, y + cell, guide, state.lineWeight * 0.65, 'dashed');
        line(x + cell, y, x, y + cell, guide, state.lineWeight * 0.65, 'dashed');
      }
      if (!item) continue;
      const opacity = state.chineseMode === 'tracing' ? 0.18 : col === 0 ? 1
        : state.chineseMode === 'progressive' && col < 3 ? (col === 1 ? 0.42 : 0.18) : 0;
      if (opacity) glyph(item, strokes, x + cell * 0.12, y + cell * 0.12, cell * 0.76, mix(ink, state.background, 1 - opacity));
    }
  }
}
