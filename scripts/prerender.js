/**
 * Runs after `vite build`. Writes every page as finished HTML, so search engines and shared
 * links get the full text without running any code, and prepares the folder for AWS Amplify.
 *
 *   deploy/dist           the website
 *   deploy/amplify.jsonc  old addresses and the page for unknown ones
 */
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const at = (...parts) => path.join(root, ...parts);
const DIST = at('build');
const DEPLOY = at('deploy');
const SERVER = at('node_modules', '.prerender');

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Inside a script tag only "<" can end the tag early.
const escapeJson = (text) => text.replace(/</g, '\\u003c');

// Pictures from earlier designs are still in the public folder. They are not published.
const OLD_FOLDERS = ['logos', 'images', 'assets'];
const removeOldPictures = async () => {
  const code = (await Promise.all((await readdir(path.join(DIST, 'assets'))).filter((name) => /\.(js|css)$/.test(name)).map((name) => readFile(path.join(DIST, 'assets', name), 'utf8')))).join('');
  const page = await readFile(path.join(DIST, 'index.html'), 'utf8');
  const isUsed = (name) => code.includes(name) || page.includes(name);
  for (const { name } of (await readdir(at('public'), { withFileTypes: true })).filter((entry) => entry.isFile())) {
    if (!isUsed(name) && name !== 'robots.txt' && name !== 'sitemap.xml') await rm(path.join(DIST, name));
  }
  for (const folder of OLD_FOLDERS) {
    for (const name of await readdir(at('public', folder))) {
      if (!isUsed(`/${folder}/${name}`)) await rm(path.join(DIST, folder, name), { recursive: true, force: true });
    }
  }
};

const tagHtml = ([tag, attributes]) => `<${tag} ${Object.entries(attributes).map(([name, value]) => `${name}="${escapeHtml(value)}"`).join(' ')} />`;

/** The styles travel inside the page, and the main font starts early. Both save a trip before anything shows. */
const withStyles = async (template) => {
  const assets = await readdir(path.join(DIST, 'assets'));
  const font = assets.find((name) => /^libre-franklin-latin-wght-normal-.*\.woff2$/.test(name));
  const [link, file] = template.match(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/) ?? [];
  if (!font || !link) throw new Error('The styles or the main font were not found in the build.');
  const css = (await readFile(path.join(DIST, file), 'utf8')).trim();
  return template.replace(link, () => `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />\n    <style>${css}</style>`);
};

const emptyShell = (template) => template
  .replace(/\s*<title>[\s\S]*?<\/title>/, '')
  .replace(/\s*<meta (?:name="description"|property="og:(?:title|description|url|image)")[^>]*>/g, '');

/**
 * The sitemap tells Google when the words of a page last changed. A new build alone is no change,
 * so the date of every page is kept in scripts/page-dates.json together with a print of its words.
 */
const datesFor = async (words) => {
  const file = at('scripts', 'page-dates.json');
  const before = JSON.parse(await readFile(file, 'utf8').catch(() => '{}'));
  const today = new Date().toISOString().slice(0, 10);
  const dates = Object.fromEntries(Object.entries(words).map(([address, text]) => {
    const print = createHash('sha256').update(text).digest('hex').slice(0, 16);
    return [address, before[address]?.print === print ? before[address] : { print, date: today }];
  }));
  await writeFile(file, `${JSON.stringify(dates, null, 2)}\n`);
  return dates;
};

const main = async () => {
  await build({ root, logLevel: 'warn', build: { ssr: at('src/entry-server.jsx'), outDir: SERVER, emptyOutDir: true, copyPublicDir: false } });
  const { ACCOUNT, fetchSaved, headTags, listPages, oldPaths, putSavedContent, renderPage, site } = await import(pathToFileURL(path.join(SERVER, 'entry-server.js')));

  const content = await fetchSaved();
  if (content === null) throw new Error('The texts from the admin panel could not be read. No pages were written.');
  putSavedContent(content);
  const shell = emptyShell(await withStyles(await readFile(path.join(DIST, 'index.html'), 'utf8')));

  const words = {};
  const pageHtml = (address) => {
    const { html, head } = renderPage(address);
    words[address] = [head.title, head.description, html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ')].join(' ');
    if (head.robots === 'noindex' && address !== ACCOUNT) throw new Error(`${address} is an unknown page`);
    const tags = [
      `<title>${escapeHtml(head.title)}</title>`,
      ...headTags(head).map(tagHtml),
      `<script type="application/ld+json" id="page-data">${escapeJson(JSON.stringify(head.graph))}</script>`,
      `<script type="application/json" id="built-content" data-path="${address}">${escapeJson(content)}</script>`,
    ];
    // React adds hints for pictures that belong in the head. The pictures themselves are found just as early.
    const body = html.replace(/^(?:<link rel="preload"[^>]*>)+/, '');
    return shell.replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  };

  const { main: pages, others } = listPages();
  for (const address of [...pages, ...others]) {
    const folder = path.join(DIST, address);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, 'index.html'), pageHtml(address));
  }
  await writeFile(path.join(DIST, 'fallback.html'), shell.replace('</head>', '  <title>Policy Perfect Insurance</title>\n    <meta name="robots" content="noindex" />\n  </head>'));

  await removeOldPictures();
  const dates = await datesFor(Object.fromEntries(pages.map((address) => [address, words[address]])));
  const urls = pages.map((address) => `  <url><loc>${site.url}${address}</loc><lastmod>${dates[address].date}</lastmod></url>`);
  await writeFile(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

  // Amplify serves /car-insurance from car-insurance/index.html by itself. It accepts at most 100 routes.
  const routes = Object.fromEntries(Object.entries(oldPaths).map(([from, to]) => [from, { status: 301, to }]));
  await rm(DEPLOY, { recursive: true, force: true });
  await mkdir(DEPLOY);
  await cp(DIST, path.join(DEPLOY, 'dist'), { recursive: true });
  await writeFile(path.join(DEPLOY, 'amplify.jsonc'), JSON.stringify({
    name: 'policyperfect-site',
    deploy: { install: 'echo ready', build: 'echo ready', output_directory: 'dist' },
    routes,
    spa_fallback: '/fallback.html',
  }, null, 2));
  console.log(`${pages.length} pages and ${others.length} other pages written, ${Object.keys(oldPaths).length} old addresses redirected`);
};

await main();
