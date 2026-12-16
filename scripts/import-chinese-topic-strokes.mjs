import { writeFile } from 'node:fs/promises';
import { chineseTopics, chineseTopicSettings } from '../src/chinese-topics.js';
import { STROKE_DATA_URL, prepareStrokeData } from '../src/chinese-strokes.js';

const characters = [...new Set(chineseTopics.flatMap(topic => Array.from(chineseTopicSettings(topic).chineseText).filter(c => /\p{Script=Han}/u.test(c))))].sort();
const strokes = {};
// All data is vendored at development time. Template requests need no CDN calls.
for (let start = 0; start < characters.length; start += 6) {
  await Promise.all(characters.slice(start, start + 6).map(async character => {
    const response = await fetch(STROKE_DATA_URL + encodeURIComponent(character) + '.json', { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`Cannot load ${character}: ${response.status}`);
    const data = await response.json();
    prepareStrokeData(data); // Validate before writing any output.
    strokes[character] = { strokes: data.strokes };
  }));
}
const data = Object.fromEntries(characters.map(c => [c, strokes[c]]));
await writeFile(new URL('../src/chinese-data/topic-strokes.json', import.meta.url), JSON.stringify(data) + '\n');
console.log(`Saved stroke data for ${characters.length} topic characters.`);
