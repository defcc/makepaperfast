import { TemplateIndex, TemplatePage, templatesMeta } from './template-pages.jsx';
import { templatePaper, templateSizes } from './template-data.js';
import { prepareChineseTemplate } from './chinese-template-renderer.js';
import { buildPDF, renderSVG } from './paper-engine.js';
import { paperTemplates, templateFor } from './paper-templates.js';

import { renderToReadableStream } from 'react-dom/server.browser';
import { Editor } from './editor.jsx';
import { SiteFooter } from './site-footer.jsx';
import { infoPages, SiteInfo } from './site-info.jsx';
import { pageMeta } from './page-meta.js';
import { hasType, paths, pageType } from './paper-state.js';

const siteOrigin = 'https://makepaperfast.com';
const measurementId = 'G-X162KCMSE4';

function Analytics() {
  // Paper settings live in the query string. Keep history-based page views
  // disabled in the GA4 stream so editing a sheet doesn't count as navigation.
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} />
      <script>{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${measurementId}', {
          page_location: location.origin + location.pathname,
          page_referrer: document.referrer ? new URL(document.referrer).origin : '',
          allow_google_signals: false,
          allow_ad_personalization_signals: false
        });
      `}</script>
    </>
  );
}

const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='8' y='4' width='25' height='32' rx='4' fill='%232a302c'/%3E%3Cpath d='M14 13h13M14 20h13M14 27h8' stroke='%23fff' stroke-width='2'/%3E%3C/svg%3E";

function Document({ url, type, info }) {
  const template = templateFor(url.pathname);
  const templateIndex = url.pathname === '/templates';
  const isEditor = !info && !template && !templateIndex;
  const { title, description } = templateIndex ? templatesMeta : info ?? pageMeta(type, url.pathname);
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#f4f5f1" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={siteOrigin + url.pathname} />
        <link rel="icon" href={favicon} />
        <link rel="stylesheet" href="/styles.css" />
        {url.origin === siteOrigin && <Analytics />}
      </head>
      <body>
        {templateIndex ? <TemplateIndex /> : template ? <TemplatePage path={url.pathname} /> : info ? <SiteInfo page={info} /> : <div id="editor">
          <Editor url={url} />
        </div>}
        <SiteFooter pathname={url.pathname} />
        {isEditor && <noscript>
          <p className="fixed inset-x-5 bottom-5 rounded-xl border border-[#dce5d1] bg-white p-5 text-center text-sm print:hidden">Enable JavaScript to customize your paper and download a PDF.</p>
        </noscript>}
        {isEditor && <script type="module" src="/app.js"></script>}
      </body>
    </html>
  );
}

export default {
  async fetch(request) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const url = new URL(request.url);
    if (['makepaperfast.com', 'www.makepaperfast.com'].includes(url.hostname) && url.origin !== siteOrigin) {
      return Response.redirect(siteOrigin + url.pathname + url.search, 301);
    }
    if (url.pathname !== '/' && url.pathname.endsWith('/')) {
      const clean = url.pathname.replace(/\/+$/, '');
      if (pageType(clean) || templateFor(clean) || clean === '/templates' || Object.hasOwn(infoPages, clean)) return Response.redirect(url.origin + clean + url.search, 301);
    }
    const respond = (body, contentType, status = 200) =>
      new Response(request.method === 'HEAD' ? null : body, {
        status,
        headers: { 'Content-Type': contentType + '; charset=utf-8' },
      });
    if (url.pathname === '/robots.txt') {
      return respond(`User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`, 'text/plain');
    }
    if (url.pathname === '/sitemap.xml') {
      const entries = [...Object.values(paths), ...Object.keys(infoPages), ...Object.keys(paperTemplates), '/templates']
        .map((path) => `<url><loc>${siteOrigin}${path}</loc></url>`)
        .join('');
      return respond(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`,
        'application/xml',
      );
    }
    // Only the small, curated set of template files can be generated here.
    const file = /^\/template-files(\/[^/]+)\/(preview\.svg|a4\.pdf|letter\.pdf|a5\.pdf)$/.exec(url.pathname);
    if (file) {
      const [, path, filename] = file;
      const template = templateFor(path);
      const svg = filename === 'preview.svg';
      const size = svg ? template?.settings.size : filename.replace('.pdf', '');
      if (!template || !templateSizes(template).includes(size)) return respond('File not found', 'text/plain', 404);
      const paper = prepareChineseTemplate(templatePaper(path, size));
      // Screen-only contrast compensates for downsampling thin printable lines.
      const previewPaper = svg ? { ...paper, color: '#607569', lineWeightPt: Math.max(paper.lineWeightPt, 0.85), dotSize: Math.max(paper.dotSize, 0.6), marginColor: '#b66c74' } : paper;
      return new Response(request.method === 'HEAD' ? null : svg ? renderSVG(previewPaper) : buildPDF(paper), {
        headers: {
          'Content-Type': svg ? 'image/svg+xml; charset=utf-8' : 'application/pdf',
          'Cache-Control': 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
          ...(!svg && { 'Content-Disposition': `attachment; filename="makepaperfast${path.replaceAll('/', '-')}-${size}.pdf"`, 'X-Robots-Tag': 'noindex' }),
        },
      });
    }
    const legacy = url.searchParams.get('paper');
    if (url.pathname === '/graph-paper' || url.pathname === '/graph-paper/') {
      url.pathname = paths.graph;
      url.searchParams.delete('paper');
      return Response.redirect(url.href, 301);
    }
    if (url.pathname === '/index.html' || (url.pathname === '/' && hasType(legacy))) {
      url.pathname = hasType(legacy) ? paths[legacy] : '/';
      url.searchParams.delete('paper');
      return Response.redirect(url.href, 301);
    }
    const type = pageType(url.pathname);
    const info = Object.hasOwn(infoPages, url.pathname) ? infoPages[url.pathname] : undefined;
    if (!type && !info && !templateFor(url.pathname) && url.pathname !== '/templates') return respond('Page not found', 'text/plain', 404);
    const stream =
      request.method === 'HEAD' ? null : await renderToReadableStream(<Document url={url} type={type} info={info} />);
    return respond(stream, 'text/html');
  },
};
