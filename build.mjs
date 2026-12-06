// build.mjs — يبني صفحات الموقع من data/site.json
// بدون أي مكتبات خارجية: node build.mjs فقط
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const site = JSON.parse(readFileSync(join(HERE, 'data', 'site.json'), 'utf8'));
const { checked, offices, procedures, timeShort, landing, track } = site;

/* ---------- helpers ---------- */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n) => Number(n).toLocaleString('en-US');
const egp = (n) => `${num(n)} جنيه`;
const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
const minGov = (p) => Math.min(...p.variants.map((v) => v.gov));
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderOffice, renderProc } from './_pages-guide.mjs';
import { renderCalculator, renderPrices, renderFaq, renderTrack, render404 } from './_pages-tools.mjs';
import { renderPitch, renderPitchEn } from './_pages-pitch.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const site = JSON.parse(readFileSync(join(HERE, 'data', 'site.json'), 'utf8'));

let procedures;
try {
  procedures = JSON.parse(readFileSync(join(HERE, 'data', 'procedures.json'), 'utf8'));
} catch (e) {
  procedures = site.procedures || [];
}
const timeShort = site.timeShort || {};
procedures = procedures.map((p) => ({ ...p, timeShort: timeShort[p.id] || '' }));

const categories = site.categories || [];
const faq = site.faq || [];
const offices = site.offices || [];
const siteUrl = site.siteUrl || 'https://aliweekaa.github.io/khallesha/';
const checked = site.checked || '';
const landing = site.landing || '';

const write = (path, html) => {
  const full = join(HERE, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html, 'utf8');
  return [path, Buffer.byteLength(html, 'utf8')];
};

const pDir = join(HERE, 'p');
if (existsSync(pDir)) rmSync(pDir, { recursive: true, force: true });

const out = [];
const first = offices[0];

out.push(write('index.html', renderOffice(first, {
  off: `./p/${first.slug}/`, site: './', procedures, categories, checked, siteUrl, isRoot: true, faq,
})));
out.push(write('lil-makatib/index.html', renderPitch(first, { site: '../', siteUrl, checked, procedures, landing })));
out.push(write('en/index.html', renderPitchEn(first, { site: '../', siteUrl, checked, procedures, landing })));
out.push(write('404.html', render404(first, procedures, { off: `${siteUrl}p/${first.slug}/`, site: siteUrl, checked })));
out.push(write('.nojekyll', ''));

for (const office of offices) {
  const base = `p/${office.slug}`;
  out.push(write(`${base}/index.html`, renderOffice(office, {
    off: './', site: '../../', procedures, categories, checked, siteUrl, isRoot: false, faq,
  })));
  for (const proc of procedures) {
    out.push(write(`${base}/${proc.id}/index.html`, renderProc(office, proc, {
      off: '../', site: '../../../', procedures, categories, checked, siteUrl,
    })));
  }
  out.push(write(`${base}/calc/index.html`, renderCalculator(office, procedures, { off: '../', site: '../../../', checked, siteUrl })));
  out.push(write(`${base}/prices/index.html`, renderPrices(office, procedures, { off: '../', site: '../../../', checked, siteUrl })));
  out.push(write(`${base}/faq/index.html`, renderFaq(office, procedures, faq, { off: '../', site: '../../../', checked, siteUrl })));
  out.push(write(`${base}/track/index.html`, renderTrack(office, { off: '../', site: '../../../', checked, siteUrl })));
}

// sitemap + robots
const urls = [siteUrl];
for (const office of offices) {
  const b = `${siteUrl}p/${office.slug}/`;
  urls.push(b, `${b}calc/`, `${b}prices/`, `${b}faq/`, `${b}track/`);
  for (const proc of procedures) urls.push(`${b}${proc.id}/`);
}
urls.push(`${siteUrl}lil-makatib/`, `${siteUrl}en/`);
const lastmod = site.updated || new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
out.push(write('sitemap.xml', sitemap));
out.push(write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`));

const totalBytes = out.reduce((a, [, b]) => a + b, 0);
console.log(`${out.length} ملف، ${(totalBytes / 1024).toFixed(1)} كيلوبايت`);
for (const [p, b] of out) console.log(`  ${p}  ${(b / 1024).toFixed(1)}KB`);
