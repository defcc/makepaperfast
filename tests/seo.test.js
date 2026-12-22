import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import worker from '../src/worker.jsx';
import { paperTemplates } from '../src/paper-templates.js';
import { templatePaper, templateSizes, templateFile, customizeTemplate } from '../src/template-data.js';
import { infoPages } from '../src/site-info.jsx';
import { initialPaper, paths } from '../src/paper-state.js';
import { getDimensions, getMusicLayout, getPageCount, getChineseLayout } from '../src/paper-engine.js';
import { chineseTopics, chineseTopicPath } from '../src/chinese-topics.js';

const origin = 'https://makepaperfast.com';
const request = (path, method = 'GET') => worker.fetch(new Request(new URL(path, origin), { method }));

// Shared sheet URLs can contain text entered by the visitor.
const shared = new URL('/handwriting-paper?practiceText=private#preview', origin);
for (const path of [shared.href, '/templates', '/5mm-graph-paper', '/privacy']) {
  const html = await (await request(path)).text();
  const tags = [...html.matchAll(/src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=(G-[A-Z0-9]+)"/g)];
  assert.equal(tags.length, 1, path);
  const script = html.match(/<script>([^<]*gtag\([^<]*)<\/script>/)[1];
  const location = new URL(path, origin);
  const context = { location, URL, document: { referrer: shared.href } };
  context.window = context;
  runInNewContext(script, context);
  const configs = context.dataLayer.filter(args => args[0] === 'config');
  assert.equal(configs.length, 1);
  const [, id, options] = configs[0];
  assert.equal(id, tags[0][1]);
  assert.equal(options.page_location, origin + location.pathname);
  assert.equal(options.page_referrer, origin);
}
for (const url of ['http://localhost:8787/', 'https://preview.workers.dev/templates']) {
  assert.doesNotMatch(await (await request(url)).text(), /googletagmanager|gtag\(/);
}

const saved = { type: 'music', common: { size: 'poster', orientation: 'landscape', color: '#ff0000' }, perType: { graph: { spacing: 20 }, music: { staves: [{ clef: 'none' }] } } };
for (const [path, template] of Object.entries(paperTemplates)) {
  const paper = templatePaper(path);
  assert.equal(paper.type, template.type);
  assert.equal(paper.size, template.settings.size);
  if (template.settings.spacing) assert.equal(paper.spacing, template.settings.spacing);
  const customize = customizeTemplate(path);
  assert.equal(new URL(customize, origin).pathname, paths[template.type]);
  assert.deepEqual(initialPaper(new URL(customize, origin), saved), paper, `Generator handoff: ${path}`);
  const response = await request(path + '?size=poster&spacing=20');
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`));
  assert.ok(html.includes(template.name.replaceAll('&', '&amp;')));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(!html.includes('id="editor"'));
  assert.ok(!html.includes('src="/app.js"'));
  assert.ok(html.includes('Customize this template'));
  const downloadSectionEnd = html.indexOf('</section>', html.indexOf('id="downloads"'));
  assert.ok(downloadSectionEnd > html.indexOf('Customize this template'), path);
  assert.ok(!html.slice(0, downloadSectionEnd).includes('<figure'), path);
  const preview = await request(templateFile(path, 'preview.svg'));
  assert.equal(preview.status, 200);
  assert.ok(preview.headers.get('Content-Type').startsWith('image/svg+xml'));
  const svg = await preview.text();
  assert.ok(svg.includes('<svg') && !svg.includes('NaN'));
  if (template.type === 'chinese') {
    const layout = getChineseLayout(paper);
    assert.ok(layout.characters.length > 0 && layout.characters.length <= 24);
    assert.ok(!svg.includes('Loading stroke') && !svg.includes('unavailable'));
    assert.ok(svg.includes('<path'));
    assert.ok(!/<text[^>]*>[^<]*\p{Script=Han}/u.test(svg), 'Chinese glyphs must use portable outlines');
    assert.ok(html.includes('Words to practice'));
    assert.ok(html.includes(`First page of ${getPageCount(paper)}`));
    for (const [word, meaning] of template.topic.words) {
      assert.ok(html.includes(word));
      assert.ok(html.includes(meaning));
    }
  }
  for (const size of templateSizes(template)) {
    const download = templateFile(path, size + '.pdf');
    assert.ok(html.includes(download));
    const r = await request(download);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('Content-Type'), 'application/pdf');
    assert.equal(r.headers.get('X-Robots-Tag'), 'noindex');
    assert.ok(r.headers.get('Content-Disposition').startsWith('attachment;'));
    const pdf = await r.text();
    assert.ok(pdf.startsWith('%PDF-'));
    assert.equal(Number(/\/Type \/Pages[^\n]*?\/Count (\d+)/.exec(pdf)?.[1]), getPageCount(templatePaper(path, size)), `Complete page count: ${download}`);
    if (template.type === 'chinese') {
      assert.ok(!pdf.includes('Loading stroke') && !pdf.includes('unavailable'));
      assert.ok(!pdf.includes('(?)'), 'No replacement characters in topic PDFs');
    }
    const box = /\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/.exec(pdf);
    const dimensions = getDimensions(templatePaper(path, size));
    assert.ok(Math.abs(Number(box[1]) - dimensions.width * 72 / 25.4) < 0.01);
    assert.ok(Math.abs(Number(box[2]) - dimensions.height * 72 / 25.4) < 0.01);
    assert.equal(await (await request(download, 'HEAD')).text(), '');
  }
}
for (const [path, ruling] of [['/wide-ruled-paper', '11/32 inch (8.73 mm)'], ['/college-ruled-paper', '9/32 inch (7.14 mm)']]) {
  const html = await (await request(path)).text();
  assert.ok(html.includes(ruling + ' ruling'), path);
}
const dotPath = '/a4-dot-grid-paper';
assert.equal(templatePaper(dotPath).size, 'a4');
for (const [size, columns, rows] of [['a4', 36, 54], ['letter', 38, 50]]) {
  const paper = templatePaper(dotPath, size);
  assert.equal(paper.dotLayout, 'square');
  assert.equal(paper.dotSize, 0.4);
  assert.equal(paper.spacing, 5);
  assert.equal(paper.margin, 15);
  const pdf = await (await request(templateFile(dotPath, size + '.pdf'))).text();
  const dots = [...pdf.matchAll(/^([\d.]+) ([\d.]+) m$/gm)];
  assert.equal(dots.length, columns * rows);
  const pitch = 5 * 72 / 25.4;
  assert.ok(Math.abs(dots[1][1] - dots[0][1] - pitch) < 0.001);
  assert.ok(Math.abs(dots[0][2] - dots[columns][2] - pitch) < 0.001);
}

const cornellPath = '/cornell-notes-template';
const cornellHtml = await (await request(cornellPath)).text();
assert.ok(cornellHtml.includes('25% cues · 8 mm ruling · 40 mm summary'));
assert.doesNotMatch(cornellHtml, /\$\s*\d|\b(?:prices?|costs?|calculations)\b/i);
assert.match(cornellHtml, /<section aria-labelledby="example-heading"[^>]*>[\s\S]*?What can you record in Cornell notes\?[\s\S]*?The water cycle/);
assert.ok(cornellHtml.includes('How do clouds form?'));
for (const [size, count] of [['a4', 25], ['letter', 23]]) {
  const pdf = await (await request(templateFile(cornellPath, size + '.pdf'))).text();
  assert.deepEqual([...pdf.matchAll(/\(([^()]*)\) Tj/g)].map(m => m[1]),
    ['Course', 'Topic', 'Date', 'Cues', 'Notes', 'Summary']);
  // PDF coordinates start at the bottom left. Convert the divider positions to mm.
  const [header, cue, summary, ...rules] = [...pdf.matchAll(/^([\d.]+) ([\d.]+) m ([\d.]+) ([\d.]+) l S$/gm)]
    .map(m => m.slice(1).map(pt => Number(pt) * 25.4 / 72));
  const [left, top, right] = header;
  assert.ok(Math.abs(cue[0] - left - (right - left) / 4) < 0.001);
  assert.deepEqual(cue, [cue[0], top, cue[0], summary[1]]);
  assert.deepEqual(summary, [left, summary[1], right, summary[1]]);
  assert.ok(Math.abs(summary[1] - left - 40) < 0.001); // Equal left and bottom margins.
  assert.equal(rules.length, count);
  rules.forEach(([x, y, end, y2], i) => {
    assert.ok(x > cue[0] && y > summary[1] && y < top && end === right && y === y2);
    if (i) assert.ok(Math.abs(rules[i - 1][1] - y - 8) < 0.001);
  });
}

const primaryPath = '/primary-writing-paper';
const primary = templatePaper(primaryPath);
assert.equal(primary.practiceRuling, 'three');
assert.equal(primary.practiceText, '');
assert.equal(primary.baselineColor, '#c56b72');
const primaryHtml = await (await request(primaryPath)).text();
assert.ok(primaryHtml.includes('12.7 mm letter height · 6 mm row gap'));
assert.ok(primaryHtml.includes('Letter placement example'));
for (const [size, rows] of [['a4', 14], ['letter', 13]]) {
  const pdf = await (await request(templateFile(primaryPath, size + '.pdf'))).text();
  const lines = [...pdf.matchAll(/^[\d.]+ ([\d.]+) m [\d.]+ \1 l S$/gm)].map(match => Number(match[1]));
  assert.equal(lines.length, rows * 3);
  assert.equal((pdf.match(/^\[[\d. ]+\] 0 d$/gm) || []).length, rows);
  for (let i = 0; i < lines.length; i += 3) {
    // Half an inch is 36 PDF points, split equally by the dashed midline.
    assert.ok(Math.abs(lines[i] - lines[i + 1] - 18) < 0.001);
    assert.ok(Math.abs(lines[i] - lines[i + 2] - 36) < 0.001);
    if (i > 0) assert.ok(Math.abs((lines[i - 1] - lines[i]) * 25.4 / 72 - 6) < 0.001);
  }
}

const centimeter = templatePaper('/1cm-graph-paper');
assert.equal(centimeter.spacing, 10);
assert.equal(centimeter.majorEvery, 0);
for (const size of ['a4', 'letter']) {
  const pdf = await (await request(templateFile('/1cm-graph-paper', size + '.pdf'))).text();
  const vertical = [...pdf.matchAll(/^([\d.]+) [\d.]+ m \1 [\d.]+ l S$/gm)];
  const horizontal = [...pdf.matchAll(/^[\d.]+ ([\d.]+) m [\d.]+ \1 l S$/gm)];
  for (const lines of [vertical, horizontal]) {
    assert.ok(lines.length >= 5);
    const fourSquaresMm = Math.abs(Number(lines[4][1]) - Number(lines[0][1])) * 25.4 / 72;
    assert.ok(Math.abs(fourSquaresMm - 40) < 0.001, size + ' grid scale');
  }
}

const wide = templatePaper('/wide-ruled-paper');
assert.equal(wide.spacing, 8.73125);
assert.equal(wide.ruleMargin, 32);
assert.equal(wide.headingSpace, 32);
for (const [size, count] of [['letter', 29], ['a4', 31]]) {
  const pdf = await (await request(templateFile('/wide-ruled-paper', size + '.pdf'))).text();
  const lines = [...pdf.matchAll(/^[\d.]+ ([\d.]+) m [\d.]+ \1 l S$/gm)];
  assert.equal(lines.length, count);
  // PDF coordinates use 72 points per inch.
  const tenSpaces = Number(lines[0][1]) - Number(lines[10][1]);
  assert.ok(Math.abs(tenSpaces - 10 * 72 * 11 / 32) < 0.0001);
}

const piano = templatePaper('/blank-piano-sheet-music');
assert.deepEqual(piano.staves.map(s => s.clef), ['treble', 'bass']);
assert.ok(getMusicLayout(piano).count > 0);
const guitarPath = '/blank-guitar-tab';
const guitarHtml = await (await request(guitarPath)).text();
assert.ok(guitarHtml.includes('8 TAB rows · 2.5 mm spacing'));
assert.ok(!guitarHtml.includes('grand-staff systems'));
for (const size of ['a4', 'letter']) {
  const paper = templatePaper(guitarPath, size);
  assert.deepEqual(paper.staves.map(s => [s.clef, s.lines]), [['tab', 6]]);
  assert.equal(getMusicLayout(paper).count, 8);
  const pdf = await (await request(templateFile(guitarPath, size + '.pdf'))).text();
  const labels = [...pdf.matchAll(/\((.)\) Tj/g)].map(m => m[1]).join('');
  assert.equal(labels, 'TAB'.repeat(8));
  assert.doesNotMatch(pdf, /^([\d.]+) [\d.]+ m \1 [\d.]+ l S$/m);
  const lines = [...pdf.matchAll(/^[\d.]+ ([\d.]+) m [\d.]+ \1 l S$/gm)].map(m => Number(m[1]) * 25.4 / 72);
  assert.equal(lines.length, 48);
  assert.ok(lines[0] <= getDimensions(paper).height - paper.margin && lines.at(-1) >= paper.margin);
  for (let i = 1; i < lines.length; i++) {
    const gap = lines[i - 1] - lines[i];
    assert.ok(i % 6 === 0 ? gap > 2.5 : Math.abs(gap - 2.5) < 0.001);
  }
}
const plane = templatePaper('/coordinate-plane-10');
assert.deepEqual([plane.xMin, plane.axisRange, plane.yMin, plane.yRange], [-10, 10, -10, 10]);
for (const base of ['http://makepaperfast.com', 'http://www.makepaperfast.com', 'https://www.makepaperfast.com']) {
  const r = await request(base + '/5mm-graph-paper');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('Location'), origin + '/5mm-graph-paper');
}
assert.equal((await request('/templates/')).headers.get('Location'), origin + '/templates');
for (const path of ['/missing', '/toString', '/template-files/a5-dot-grid-paper/letter.pdf', '/template-files/5mm-graph-paper/anything.pdf']) assert.equal((await request(path)).status, 404);
assert.equal((await request('/', 'POST')).status, 405);
for (const path of Object.values(paths)) {
  const r = await request(path);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes('id="editor"'));
  assert.ok(!html.includes('Quick paper settings'));
}
const index = await (await request('/templates')).text();
assert.equal(chineseTopics.length, 12);
for (const topic of chineseTopics) assert.ok(paperTemplates[chineseTopicPath(topic)]);
assert.ok(!index.includes('id="editor"'));
for (const path of Object.keys(paperTemplates)) assert.ok(index.includes(`href="${path}"`));
const sitemap = await (await request('/sitemap.xml')).text();
assert.equal((sitemap.match(/<loc>/g) || []).length, Object.keys(paths).length + Object.keys(infoPages).length + Object.keys(paperTemplates).length + 1);
assert.ok(sitemap.includes('<loc>' + origin + '/chinese-worksheet-paper</loc>'));
console.log(`Passed: ${Object.keys(paperTemplates).length} template pages and SVG previews, ${Object.values(paperTemplates).reduce((sum, template) => sum + templateSizes(template).length, 0)} complete PDF downloads and dimensions, word lists, generator handoff, original editor routes, canonical and sitemap.`);
// React's browser server renderer keeps its MessageChannel alive in Node.
process.exit(0);
