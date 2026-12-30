/* Hero, computers only (v187): the three "What we help with" cards on the left drive a photo panel under the city tabs.
 * Pointing at a card (or tabbing to it) shows its photo and details; a click goes to that section, as before. The panel
 * changes by itself every 6 s until a card is used. Below 1000px the panel is not shown and its photos never load. */
(function () {
  'use strict';
  var box = document.querySelector('[data-hxp]'), list = document.querySelector('[data-hero] .hx-trust'), wide = matchMedia('(min-width: 1000px)');
  if (!box || !list) return;
  var cards = [].slice.call(list.querySelectorAll('a')), imgs = [].slice.call(box.querySelectorAll('img')), txt = [].slice.call(box.querySelectorAll('.hxp-c'));
  var at = 0, held = matchMedia('(prefers-reduced-motion: reduce)').matches, timer = 0, seen = false;
  function load() { if (wide.matches) imgs.forEach(function (m) { if (!m.getAttribute('src')) m.src = m.getAttribute('data-src'); }); }
  function show(i) {
    at = (i + cards.length) % cards.length;
    [cards, imgs, txt].forEach(function (g) { g.forEach(function (n, k) { n.classList.toggle('on', k === at); }); });
  }
  function run() { clearInterval(timer); if (!held && seen && wide.matches) timer = setInterval(function () { if (!document.hidden) show(at + 1); }, 6000); }
  function hold(i) { held = true; run(); if (i !== at) show(i); }
  cards.forEach(function (a, i) {
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && wide.matches) hold(i); });
    a.addEventListener('focus', function () { if (wide.matches && a.matches(':focus-visible')) hold(i); });
    // touch screens have no hover: the first tap shows the card in the panel, the second one goes there
    a.addEventListener('click', function (e) { if (wide.matches && i !== at) { e.preventDefault(); e.stopPropagation(); hold(i); } });
  });
  box.addEventListener('pointerenter', function () { held = true; run(); });
  show(0);
  if (document.readyState === 'complete') load(); else addEventListener('load', load);
  if (wide.addEventListener) wide.addEventListener('change', function () { load(); run(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; run(); }, { threshold: .4 }).observe(box);
  // the floating "Your Canada plan" bar waits until the panel has been passed, so it never covers it
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { document.documentElement.classList.toggle('at-hxp', es[0].isIntersecting); }).observe(box);
})();
