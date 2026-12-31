/** Run after npm run build. Exercise both settings without touching the remote CMS. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { accountPath, listPages, putSavedContent, renderPage, site } from '../node_modules/.prerender/entry-server.js';

const setAccountOption = on => putSavedContent(JSON.stringify({ 'page.account': JSON.stringify({ on }) }));

test('account stays available to the application but outside search with either CMS setting', () => {
  for (const on of [true, false]) {
    setAccountOption(on);
    const { main, others } = listPages();
    assert.ok(!main.includes(accountPath));
    assert.equal(others.filter(p => p === accountPath).length, 1);
    const { head, html } = renderPage(accountPath);
    assert.equal(head.robots, 'noindex');
    assert.equal(head.graph, null);
    assert.equal(html.includes('name="email"'), on);
  }
});

test('canonical pages have distinct metadata and quote variants point to the product', () => {
  setAccountOption(true);
  const { main, others } = listPages();
  const titles = new Set();
  const descriptions = new Set();
  for (const path of main) {
    const { head } = renderPage(path);
    assert.equal(head.url, site.url + path);
    assert.ok(head.title.trim() && head.description.trim());
    assert.ok(!head.description.includes('{line}'));
    assert.match(head.robots, /^index/);
    const graph = head.graph['@graph'];
    const page = graph.find(node => node['@id'] === head.url + '#page');
    assert.equal(page.url, head.url);
    for (const ref of [page.breadcrumb, page.isPartOf, page.mainEntity].filter(Boolean)) {
      assert.ok(graph.some(n => n['@id'] === ref['@id']));
    }
    titles.add(head.title);
    descriptions.add(head.description);
  }
  assert.equal(titles.size, main.length);
  assert.equal(descriptions.size, main.length);
  for (const path of others.filter(p => p.startsWith('/get-quote/'))) {
    const product = path.slice('/get-quote'.length);
    assert.ok(main.includes(product));
    assert.equal(renderPage(path).head.url, site.url + product);
  }
  assert.equal(renderPage('/not-a-real-route').head.robots, 'noindex');
});

test('fallback sitemap matches default public routes and leaves dates unset', async () => {
  putSavedContent('{}');
  const xml = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  assert.doesNotMatch(xml, /<lastmod>/);
  assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]),
    listPages().main.map(path => site.url + path));
});

test('Ahmedabad is the motor service area and the office remains in Mahesana', () => {
  putSavedContent('{}');
  const path = '/motor-insurance-ahmedabad';
  const { head, html } = renderPage(path);
  const graph = head.graph['@graph'];
  const node = kind => graph.find(entry => entry['@type'] === kind);
  assert.equal(node('InsuranceAgency').address.addressLocality, 'Mahesana');
  assert.equal(node('Service').areaServed.name, 'Ahmedabad');
  assert.ok(listPages().main.includes(path));
  assert.ok(html.includes('lang="gu"'));
  for (const q of node('FAQPage').mainEntity) {
    assert.ok(html.includes(q.name));
    assert.ok(html.includes(q.acceptedAnswer.text));
  }
  for (const route of ['/contact-us', '/car-insurance', '/bike-insurance', '/commercial-vehicle-insurance']) {
    assert.ok(renderPage(route).html.includes(`href="${path}"`));
  }
});

test('a closed menu still has crawlable links and defers the icon downloads', () => {
  putSavedContent('{}');
  const { html } = renderPage('/');
  const menu = html.split('id="product-list"')[1].split('</nav>')[0];
  assert.ok(menu.includes('href="/commercial-vehicle-insurance"'));
  assert.ok(!menu.includes('<img'));
  assert.ok(html.includes('/small-icons/car.webp 192w'));
  assert.ok(html.includes('src="/hero.webp"'));
});

test('CMS branding and descriptions override bundled defaults', () => {
  putSavedContent(JSON.stringify({
    site: JSON.stringify({ logo: '/custom.webp' }),
    'page.product': JSON.stringify({ seoDescription: 'Custom text for {insurance}' }),
  }));
  const { html, head } = renderPage('/car-insurance');
  assert.ok(html.includes('src="/custom.webp"'));
  assert.equal(head.description, 'Custom text for Car insurance');
  assert.equal(head.graph['@graph'][0].logo, site.url + '/custom.webp');
  putSavedContent('{}');
});
