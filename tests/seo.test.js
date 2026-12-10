import assert from 'node:assert/strict';
import worker from '../src/worker.jsx';
import { paperTemplates } from '../src/paper-templates.js';
import { templatePaper, templateSizes, templateFile, customizeTemplate } from '../src/template-data.js';
import { initialPaper, paths } from '../src/paper-state.js';
import { getDimensions, getMusicLayout } from '../src/paper-engine.js';

const origin = 'https://makepaperfast.com';
const request = (path, method = 'GET') => worker.fetch(new Request(new URL(path, origin), { method }));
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
  assert.ok(html.includes(template.name));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.ok(!html.includes('id="editor"'));
  assert.ok(!html.includes('src="/app.js"'));
  assert.ok(html.includes('Customize this template'));
  const preview = await request(templateFile(path, 'preview.svg'));
  assert.equal(preview.status, 200);
  assert.ok(preview.headers.get('Content-Type').startsWith('image/svg+xml'));
  const svg = await preview.text();
  assert.ok(svg.includes('<svg') && !svg.includes('NaN'));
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
    const box = /\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/.exec(pdf);
    const dimensions = getDimensions(templatePaper(path, size));
    assert.ok(Math.abs(Number(box[1]) - dimensions.width * 72 / 25.4) < 0.01);
    assert.ok(Math.abs(Number(box[2]) - dimensions.height * 72 / 25.4) < 0.01);
    assert.equal(await (await request(download, 'HEAD')).text(), '');
  }
}
const piano = templatePaper('/blank-piano-sheet-music');
assert.deepEqual(piano.staves.map(s => s.clef), ['treble', 'bass']);
assert.ok(getMusicLayout(piano).count > 0);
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
assert.ok(!index.includes('id="editor"'));
for (const path of Object.keys(paperTemplates)) assert.ok(index.includes(`href="${path}"`));
const sitemap = await (await request('/sitemap.xml')).text();
assert.equal((sitemap.match(/<loc>/g) || []).length, 19);
console.log('Passed: independent template pages, library, 11 PDF downloads and dimensions, 6 SVG previews, generator handoff, original editor routes, canonical and sitemap.');
// React's browser server renderer keeps its MessageChannel alive in Node.
process.exit(0);
