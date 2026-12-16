import svgpath from 'svgpath';

export const STROKE_DATA_URL = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/';

// Convert Hanzi Writer's outlines to the same M/L/C/Z commands used by both exporters.
export function prepareStrokeData(data) {
  if (!Array.isArray(data?.strokes) || !data.strokes.length || data.strokes.length > 64) throw new Error('Invalid stroke data');
  return data.strokes.map(d => {
    if (typeof d !== 'string' || d.length > 30000) throw new Error('Invalid stroke path');
    const path = svgpath(d).abs().unshort().unarc();
    if (path.err) throw new Error('Invalid stroke path');
    const commands = [];
    path.iterate(([op, ...coords], index, x, y) => {
      if (!coords.every(n => Number.isFinite(n) && Math.abs(n) <= 10000)) throw new Error('Invalid stroke coordinates');
      if (op === 'Q') {
        const [cx, cy, ex, ey] = coords;
        commands.push(['C', x + (cx - x) * 2 / 3, y + (cy - y) * 2 / 3,
          ex + (cx - ex) * 2 / 3, ey + (cy - ey) * 2 / 3, ex, ey]);
      } else if (op === 'H') commands.push(['L', coords[0], y]);
      else if (op === 'V') commands.push(['L', x, coords[0]]);
      else if (['M', 'L', 'C', 'Z'].includes(op.toUpperCase())) commands.push([op.toUpperCase(), ...coords]);
      else throw new Error('Unsupported stroke path');
    });
    if (!commands.length) throw new Error('Empty stroke path');
    return commands;
  });
}

export async function loadStrokeData(character, signal, fetcher = fetch) {
  const response = await fetcher(STROKE_DATA_URL + encodeURIComponent(character) + '.json', { signal });
  if (!response.ok) throw new Error('Stroke data unavailable');
  return prepareStrokeData(await response.json());
}

export function strokeFrameEnds(count) {
  const frames = Math.min(count, 8);
  return Array.from({ length: frames }, (_, i) => Math.ceil((i + 1) * count / frames));
}

export function drawStrokeGlyph(shapes, strokes, x, y, size, color, end = strokes.length, highlight = null) {
  const scale = size / 1024;
  for (let i = 0; i < end; i++) {
    shapes.push({ kind: 'filledPath', color: highlight && i === end - 1 ? highlight : color,
      commands: strokes[i].map(([op, ...coords]) => [op,
        ...coords.map((v, axis) => axis % 2 ? y + (900 - v) * scale : x + v * scale)]),
    });
  }
}
