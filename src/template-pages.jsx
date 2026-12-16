import { paperTemplates, templateFor } from './paper-templates.js';
import { templateSizes, templateFile, customizeTemplate, templatePaper } from './template-data.js';
import { PAPER_SIZES, getMusicLayout, getPageCount, getChineseLayout } from './paper-engine.js';
import { pinyin } from 'pinyin-pro';
import { spacingText } from './spacing.js';

export const templatesMeta = {
  title: 'Free Printable Paper Templates – PDF Downloads | MakePaperFast',
  description: 'Download graph paper, lined paper, dot grid paper, and more as free PDFs. Choose A4, US Letter, or A5 and print.',
};
const linkStyle = 'inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-colors';

function TemplateHeader() {
  return <header className="border-b border-[#dfe5d8] bg-[#fafbf8]">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
      <a href="/" className="text-xl font-semibold tracking-tight">MakePaperFast<span className="text-[#7f8d77]">.</span></a>
      <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm">
        <a href="/templates" className="font-semibold text-[#425a3d]">Templates</a>
        <a href="/" className="text-muted hover:text-ink">Paper generator <span aria-hidden="true">↗</span></a>
      </nav>
    </div>
  </header>;
}

function Preview({ path, template, compact = false }) {
  const fullSheet = template.type === 'coordinate' || template.type === 'chinese';
  return <div className={'relative flex justify-center overflow-hidden rounded-2xl bg-[#e9ede5] ' + (compact ? 'h-80 items-start px-5 pt-5' : 'min-h-[380px] items-center px-8 py-10 sm:min-h-[590px] sm:px-14')}>
    <img src={templateFile(path, 'preview.svg') + '?v=3'} alt={template.name + ' printable sheet preview'}
      width={PAPER_SIZES[template.settings.size].width} height={PAPER_SIZES[template.settings.size].height}
      loading={compact ? 'lazy' : 'eager'}
      className={compact
        ? (fullSheet ? 'h-[280px] w-auto max-w-full' : 'h-auto w-full max-w-[300px]') + ' bg-white shadow-[0_8px_22px_#28362218]'
        : 'h-auto max-h-[520px] w-full max-w-[365px] bg-white shadow-[0_12px_32px_#2836221c]'} />
    {compact && <span className="absolute bottom-3 right-3 rounded-md border border-[#dfe5d8] bg-white/95 px-2 py-1 text-[10px] font-medium text-[#52634b]">{template.type === 'chinese' ? 'First page' : fullSheet ? 'Full sheet' : 'Enlarged detail'}</span>}
  </div>;
}

function TemplateCards({ entries }) {
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {entries.map(([path, template]) => <a key={path} href={path} className="group rounded-2xl border border-[#dfe5d8] bg-[#fafbf8] p-3 transition-colors hover:border-[#8c9f80]">
      <Preview {...{ path, template }} compact />
      <div className="px-2 pt-5 pb-3">
        <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-muted">{templateSizes(template).map(size => PAPER_SIZES[size].label).join(' / ')} · Free PDF</p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight group-hover:text-[#425a3d]">{template.name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{template.description}</p>
        <span className="mt-4 inline-block text-sm font-semibold text-[#425a3d]">View template <span aria-hidden="true">→</span></span>
      </div>
    </a>)}
  </div>;
}

export function TemplateIndex() {
  return <><TemplateHeader /><main className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
    <section className="max-w-2xl py-12 sm:py-16">
      <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">Free Printable Paper Templates</h1>
      <p className="mt-5 text-lg leading-relaxed text-muted">Download graph paper, lined paper, dot grid paper, and more as free PDFs. Choose A4, US Letter, or A5 and print.</p>
      <p className="mt-5 text-sm text-[#52634b]">No account needed · True-size vector PDFs · A4, Letter & A5</p>
    </section>
    <nav aria-label="Template categories" className="mb-8 flex flex-wrap gap-3 text-sm font-semibold text-[#425a3d]"><a href="#chinese-templates" className="rounded-full border border-[#dfe5d8] px-4 py-2 hover:bg-[#f0f4eb]">Chinese learning · 12 themes</a><a href="#paper-templates" className="rounded-full border border-[#dfe5d8] px-4 py-2 hover:bg-[#f0f4eb]">Paper &amp; music</a></nav>
    <section id="chinese-templates" aria-labelledby="chinese-templates-heading" className="scroll-mt-8">
      <h2 id="chinese-templates-heading" className="text-2xl font-semibold tracking-tight">Chinese worksheets for beginners</h2>
      <p className="mt-3 mb-6 max-w-2xl text-sm leading-relaxed text-muted">Start with a familiar theme. Every set includes simplified characters, pinyin, stroke-order guides, HSK recognition levels, and large squares to trace and write. Each PDF includes the whole set.</p>
      <TemplateCards entries={Object.entries(paperTemplates).filter(([, template]) => template.type === 'chinese')} />
    </section>
    <section id="paper-templates" aria-labelledby="paper-templates-heading" className="mt-14 scroll-mt-8"><h2 id="paper-templates-heading" className="mb-6 text-2xl font-semibold tracking-tight">Paper &amp; music templates</h2><TemplateCards entries={Object.entries(paperTemplates).filter(([, template]) => template.type !== 'chinese')} /></section>
    <aside className="mt-12 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-[#dfe5d8] p-6 sm:p-8">
      <div><h2 className="text-xl font-semibold">Need a different spacing or layout?</h2><p className="mt-2 text-sm text-muted">Adjust grid spacing, line colors, margins, and paper size in the generator.</p></div>
      <a href="/" className={linkStyle + ' bg-[#344832] text-white hover:bg-[#263725]'}>Open paper generator <span className="ml-3" aria-hidden="true">↗</span></a>
    </aside>
  </main></>;
}

export function TemplatePage({ path }) {
  const template = templateFor(path);
  const paper = templatePaper(path);
  const sizes = templateSizes(template);
  const related = Object.entries(paperTemplates).filter(([p]) => p !== path).sort(([, a], [, b]) => Number(b.type === template.type) - Number(a.type === template.type)).slice(0, 3);
  const specification = template.type === 'music' ? `${getMusicLayout(paper).count} grand-staff systems`
    : template.type === 'chinese' ? `${getChineseLayout(paper).characters.length} characters · Large Tian zi ge`
    : template.type === 'coordinate' ? 'Both axes: −10 to 10'
    : template.type === 'lined' ? (paper.spacingUnit === 'in'
      ? `${spacingText(paper.spacing, 'in')} inch (${paper.spacing.toFixed(2)} mm) ruling`
      : `${paper.spacing} mm ruling`)
    : template.type === 'graph' && paper.spacing === 6.35 ? '¼ inch · 4 squares per inch' : `${paper.spacing} mm ${template.type === 'dot' ? 'dot spacing' : 'squares'}`;
  return <><TemplateHeader /><main className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
    <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 py-6 text-xs text-muted"><a href="/templates" className="hover:underline">Paper templates</a><span aria-hidden="true">/</span><span aria-current="page">{template.name}</span></nav>
    <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
      <div className="order-2 lg:order-1"><Preview {...{ path, template }} /><p className="mt-3 text-center text-xs text-muted">{PAPER_SIZES[template.settings.size].label} preview{template.topic ? ' · First page of ' + getPageCount(paper) : ''} · {specification} · Contrast enhanced for screen</p></div>
      <section className="order-1 lg:order-2 lg:pt-5">
        <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#697d60]">Free printable template</p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">{template.name}</h1>
        <p className="mt-5 text-base leading-relaxed text-muted">{template.intro}</p>
        <dl className="mt-7 grid grid-cols-2 gap-5 border-y border-[#dfe5d8] py-5 text-sm">
          <div><dt className="text-xs text-muted">Layout</dt><dd className="mt-1.5 font-medium">{specification}</dd></div>
          <div><dt className="text-xs text-muted">Format</dt><dd className="mt-1.5 font-medium">PDF · {getPageCount(paper)} {getPageCount(paper) === 1 ? 'page' : 'pages'} · Portrait</dd></div>
        </dl>
        <div className="mt-7" id="downloads"><h2 className="text-base font-semibold">Download printable PDF</h2><p className="mt-2 text-sm text-muted">Choose the size that matches your printer paper.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            {sizes.map(size => <a key={size} href={templateFile(path, size + '.pdf')} download className={linkStyle + ' flex-1 gap-3 bg-[#344832] text-white hover:bg-[#263725]'}>
              <svg viewBox="0 0 20 20" className="size-4 shrink-0" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" /></svg>
              {PAPER_SIZES[size].label} PDF{template.topic ? ` · ${getPageCount(templatePaper(path, size))} pages` : ''}
            </a>)}
          </div>
          <p className="mt-3 text-xs text-muted">Free download. No sign-up or watermark.</p>
        </div>
        <div className="mt-7 border-t border-[#dfe5d8] pt-5"><a href={customizeTemplate(path)} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#425a3d] hover:underline">Customize this template <span aria-hidden="true">↗</span></a><p className="text-xs leading-relaxed text-muted">Opens the generator with this template’s settings.</p></div>
      </section>
    </div>
    {template.topic && <section className="mt-12" aria-labelledby="word-list-heading">
      <h2 id="word-list-heading" className="text-2xl font-semibold tracking-tight">Words to practice · <span lang="zh-Hans">{template.topic.chinese}</span></h2>
      <p className="mt-3 text-sm text-muted">Read each complete word aloud. The worksheet gives each unique character its own practice row.</p>
      <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{template.topic.words.map(([word, meaning]) => <div key={word} className="rounded-xl border border-[#dfe5d8] px-5 py-4">
        <dt><span lang="zh-Hans" className="text-2xl">{word}</span><span className="ml-3 text-sm text-[#697d60]">{pinyin(word)}</span></dt><dd className="mt-2 text-sm text-muted">{meaning}</dd>
      </div>)}</dl>
    </section>}
    <section className="mt-14 rounded-2xl border border-[#dfe5d8] bg-[#fafbf8] p-6 sm:p-8" aria-labelledby="print-heading">
      <h2 id="print-heading" className="text-xl font-semibold tracking-tight">How to print this template</h2>
      <ol className="mt-6 grid gap-6 text-sm sm:grid-cols-3">
        {[
          ['01', 'Select the paper size', 'Download the PDF size that matches the sheet in your printer.'],
          ['02', 'Print at 100% scale', 'Print at Actual Size or 100%. Turn off Fit to page to preserve the template dimensions.'],
          ['03', 'Print a test copy', 'Print one copy first. Check the spacing and margins before printing more.'],
        ].map(([step, title, text]) => <li key={step}><span className="text-xs font-semibold text-[#829378]">{step}</span><h3 className="mt-2 font-semibold">{title}</h3><p className="mt-2 leading-relaxed text-muted">{text}</p></li>)}
      </ol>
    </section>
    <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.7fr]"><h2 className="text-2xl font-semibold tracking-tight">Usage and customization tips</h2><div className="space-y-6"><p className="text-sm leading-relaxed text-muted">The downloads above are ready to print. For the optional layout changes below, choose <a href={customizeTemplate(path)} className="font-medium underline">Customize this template</a> to open the generator.</p>{template.details.map(([title, text]) => <div key={title}><h3 className="text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{text}</p></div>)}</div></section>
    <section className="mt-12 border-t border-[#dfe5d8] pt-8"><h2 className="text-xl font-semibold">Questions about this template</h2>{template.faq.map(([question, answer]) => <details key={question} className="mt-4 border-b border-[#dfe5d8] pb-4"><summary className="cursor-pointer text-sm font-semibold">{question}</summary><p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{answer}</p></details>)}</section>
    <section className="mt-14"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold tracking-tight">Related paper templates</h2><a href="/templates" className="text-sm font-semibold text-[#425a3d] hover:underline">All templates →</a></div><TemplateCards entries={related} /></section>
  </main></>;
}
