export const infoPages = {
  '/about': {
    heading: 'About MakePaperFast',
    title: 'About MakePaperFast | Free Printable Paper Templates and Generator',
    description: 'Download free printable paper templates or customize graph, lined, dot grid, handwriting, and music staff paper with live previews.',
    intro: 'MakePaperFast provides free printable paper templates and a paper generator. Download a preset PDF or customize a sheet before downloading. No account is required.',
    sections: [
      ['Printable paper templates', 'The template pages offer graph paper, college ruled paper, A5 dot grid paper, piano sheet music, and coordinate planes. Each page includes a preview, available paper sizes, PDF download links, and printing instructions.'],
      ['Paper generator with live preview', 'The generator displays a preview of your sheet as you change its settings. Adjust grid spacing, paper size, margins, line colors, and other options for the selected paper type.'],
      ['Custom paper settings', 'For example, a quarter-inch grid has four squares per inch. Add a bold line every four squares to mark one-inch blocks, or change the line color to leave pencil marks easier to read.'],
      ['PDF downloads and printing', 'Download a preset PDF from a template page. In the generator, choose a page count for your PDF, print from your browser, or export a single sheet as SVG. Print at Actual Size or 100% to preserve the dimensions.'],
    ],
  },
  '/privacy': {
    heading: 'Privacy',
    title: 'Privacy | MakePaperFast',
    description: 'Learn how MakePaperFast handles paper settings, downloads, shared links, and website requests.',
    intro: 'You can use the paper generators without an account. Here is what happens to your settings when you make, download, or share a sheet.',
    sections: [
      ['Settings saved in your browser', 'MakePaperFast uses local storage to remember your paper settings and saved colors on this device. You can remove those preferences by clearing the site data for MakePaperFast.com in your browser settings.'],
      ['Downloads and printing', 'The generator creates custom PDF and SVG files in your browser. Template download links request a preset PDF from the website. Downloaded copies stay wherever you save them. Clearing site data does not delete those files.'],
      ['Settings in links', 'As you customize a sheet, its settings become part of the page address. This can include handwriting practice text or a custom music part name. Anyone you give that link to can see those settings. Opening or reloading the address also sends it to the website.'],
      ['Website analytics', 'We use Google Analytics to see which pages people visit and how they find MakePaperFast. Google Analytics uses cookies to distinguish visits. We exclude paper settings and practice text from the page and referral addresses we report. You can block or clear cookies in your browser settings.'],
      ['Chinese stroke-order guides', 'When stroke-order guides are enabled, your browser requests the selected characters individually from the jsDelivr CDN using Hanzi Writer Data. The worksheet title and full input text are not sent to that service.'],
      ['Hosting and request logs', 'MakePaperFast runs on Cloudflare. Cloudflare processes requests to deliver the site, and request logs can include the requested URL and technical details used to diagnose errors.'],
    ],
  },
};

export function SiteInfo({ page }) {
  return (
    <>
      <header className="border-b border-[#dfe5d8] bg-desk print:hidden">
        <div className="mx-auto max-w-4xl px-5 py-5 sm:px-10">
          <a href="/" className="text-xl font-semibold tracking-tight">MakePaperFast.com</a>
        </div>
      </header>
      <main className="bg-[#fafbf8]">
        <article className="mx-auto max-w-4xl px-5 py-12 sm:px-10 sm:py-16">
          <h1 className="text-3xl font-semibold tracking-tight">{page.heading}</h1>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-muted">{page.intro}</p>
          {page.sections.map(([heading, body]) => (
            <section key={heading} className="mt-8 max-w-prose">
              <h2 className="text-lg font-semibold">{heading}</h2>
              <p className="mt-2 text-base leading-relaxed text-muted">{body}</p>
            </section>
          ))}
        </article>
      </main>
    </>
  );
}
