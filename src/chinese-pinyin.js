import glyphs from './practice-font/glyphs.json' with { type: 'json' };

// Reuse the bundled OFL font outlines so tone marks survive SVG/PDF export
// without depending on system fonts or a browser canvas on the server.
const tones = { '\u0304': '¯', '\u0301': '´', '\u030c': 'ˇ', '\u0300': '̀' };
export function drawPinyin(shapes, value, x, baseline, size, color) {
  const scale = size / 1000;
  const draw = (glyph, left, rise = 0) => {
    if (glyph[3].length) shapes.push({ kind: 'filledPath', color,
      commands: glyph[3].map(([op, ...coords]) => [op, ...coords.map((v, i) => i % 2 ? baseline - (v + rise) * scale : left + v * scale)]) });
  };
  for (const letter of value) {
    const direct = glyphs[letter];
    if (direct) { draw(direct, x); x += direct[0] * scale; continue; }
    const parts = Array.from(letter.normalize('NFD'));
    const tone = parts.find(part => tones[part]);
    const umlaut = parts.includes('\u0308');
    const base = glyphs[umlaut ? 'ü' : parts[0] === 'i' && tone ? 'ı' : parts[0]];
    if (!base) continue;
    draw(base, x);
    if (tone) {
      const accent = glyphs[tones[tone]];
      draw(accent, x + (base[0] - accent[0]) * scale / 2, umlaut ? 220 : 0);
    }
    x += base[0] * scale;
  }
}
