import data from './chinese-data/topic-strokes.json' with { type: 'json' };
import { prepareStrokeData } from './chinese-strokes.js';
import { chineseCharacters } from './chinese-paper.js';

// Server-only immutable outlines: neither editor state nor share URLs include them.
const outlines = Object.fromEntries(Object.entries(data).map(([character, raw]) => [character, prepareStrokeData(raw)]));
export function prepareChineseTemplate(paper) {
  if (paper.type !== 'chinese') return paper;
  const chineseStrokes = Object.fromEntries(chineseCharacters(paper.chineseText).map(({ character }) => {
    if (!outlines[character]) throw new Error(`Missing bundled topic character: ${character}`);
    return [character, outlines[character]];
  }));
  return { ...paper, chineseStrokes };
}
