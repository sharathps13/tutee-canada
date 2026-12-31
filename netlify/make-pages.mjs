/* Makes canada-india.html (served at /in) and canada-uae.html (served at /uae) from index.html.
 * index.html is the only page to edit. After every edit run, in the site folder:
 *     node netlify/make-pages.mjs
 * and push index.html together with the two pages.
 *
 * When a custom domain goes live (for example canada.tuteeconnect.com), change SITE here and in index.html
 * and sitemap.xml, then run this again. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const SITE = 'https://canadatutee.netlify.app';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'index.html'), 'utf8');

const box = { window: {} };
vm.runInNewContext(readFileSync(join(root, 'assets/canada/js/contacts.js'), 'utf8'), box);
const { chennai, dubai } = box.window.TC_CONTACTS.offices;
const tel = (o) => 'tel:' + o.phone.replace(/[^+\d]/g, '');
const days = (o) => ', six days a week' + (o.weeklyDayOff ? ', closed on ' + o.weeklyDayOff : '');

const PAGES = [
  { file: 'canada-india.html', path: '/in', region: 'in', lang: 'en-IN', locale: 'en_IN', from: 'India', office: chennai },
  { file: 'canada-uae.html', path: '/uae', region: 'ae', lang: 'en-AE', locale: 'en_GB', from: 'the UAE', office: dubai }
];

for (const p of PAGES) {
  let h = src;
  const o = p.office;
  /** Replace, and stop if the text is no longer in index.html, so a page is never published half-changed. */
  const swap = (re, to, min = 1) => {
    let n = 0;
    h = h.replace(re, (...m) => { n++; return typeof to === 'function' ? to(...m) : to; });
    if (n < min) throw new Error(p.file + ': nothing matched ' + re);
  };
  swap(/<html lang="en-IN">/, `<html lang="${p.lang}" data-region="${p.region}">`);
  swap(/Study in Canada from India &amp; UAE/g, `Study in Canada from ${p.from}`, 2);
  swap(/\(Chennai &amp; Dubai\)/g, `(${o.city})`, 2);
  swap(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}${p.path}">`);
  swap(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${SITE}${p.path}">`);
  swap(/(<meta property="og:locale" content=")[^"]*/, (m, a) => a + p.locale);
  swap(/https:\/\/tuteeconnect\.com\/study-in-canada/g, SITE + p.path);
  // the office's own number and hours in the page itself, not only after the script has run
  swap(/<a [^>]*data-wa="[^>]*>/g, (m) => m.replace(/wa\.me\/\d+/, 'wa.me/' + o.whatsapp));
  swap(/<a [^>]*data-call-main[^>]*>(?:\+[\d ]+)?/g, (m) => m.replace(/tel:\+\d+/, tel(o)).replace(/\+\d[\d ]+(?="|$)/g, (n, i, s) => s.slice(i - 4, i) === 'tel:' ? n : o.phone));
  swap(/(data-office="hours">)[^<]*/g, (m, a) => a + o.hours + ' ' + o.zone + days(o));
  swap(/(data-office="callback-hours">)[^<]*/g, (m, a) => a + o.callbackHours + ' ' + o.zone + days(o));
  swap(/(data-office="phone">)[^<]*/g, (m, a) => a + o.phone);
  swap(/(<input type="hidden" name="region" value=")[^"]*/g, (m, a) => a + o.leadRegion);
  writeFileSync(join(root, p.file), h);
  console.log(p.file, '→', p.path);
}
