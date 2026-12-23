/* Phone layouts (v145) — the designs picked from the "Canada phone layouts" options page:
 *   1B hero full-screen photo · 2B trust 2×2 · 4C news top list · 5B city postcards + slide-up dossier
 *   6A universities swipe cards (unchanged) · 7A pathway one question at a time · 8A callback (tighter)
 *   9C admissions two tabs · 10B journey swipe cards · 11A work figures (unchanged) · 13B permit vertical steps
 *   14B careers swipe cards · 15A family accordion · 16A seasons (unchanged) · 17A FAQ chat first
 *   18C one review with arrows · 20A card first (unchanged) · footer: Germany design (v146)
 * Sections 3, 12 and 19 keep their earlier design. Phones only (≤760px); tablet and desktop are untouched.
 * Styles: the "v145 phones" block at the end of royal.css. */
(function () {
  'use strict';
  var mq = matchMedia('(max-width: 760px)');
  if (!mq.matches) return;                         // built once, for phones; a phone stays a phone
  var d = document, html = d.documentElement;
  html.classList.add('m145');
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, htmlStr) { var e = d.createElement(tag); if (cls) e.className = cls; if (htmlStr != null) e.innerHTML = htmlStr; return e; }
  function dots(box, n) { box.innerHTML = Array.apply(null, Array(n)).map(function () { return '<i></i>'; }).join(''); return box; }
  function setDot(box, i) { $$('i', box).forEach(function (x, k) { x.classList.toggle('on', k === i); }); }
  function trackSwipe(row, box) { // light the dot of the card nearest the left edge
    var q = 0; row.addEventListener('scroll', function () { if (q) return; q = requestAnimationFrame(function () { q = 0;
      var kids = [].slice.call(row.children), x = row.scrollLeft, best = 0, bd = 1e9;
      kids.forEach(function (k, i) { var dd = Math.abs(k.offsetLeft - row.offsetLeft - x - parseFloat(getComputedStyle(row).paddingLeft || 0)); if (dd < bd) { bd = dd; best = i; } });
      setDot(box, best); }); }, { passive: true });
  }

  /* 1B · hero: the trust list leaves the photo screen and sits right under it */
  var hero = $('[data-hero]'), trust = $('.hx-trust', hero);
  if (hero && trust) hero.parentNode.insertBefore(el('div', 'm-trust-wrap'), hero.nextSibling).appendChild(trust);

  /* 5B · cities: postcards first; tapping a postcard or a city chip slides the dossier up */
  var dos = $('[data-dossier]'), cpc = $('[data-cpc]'), chipsBox = $('[data-city-chips]');
  if (dos && cpc) {
    var head = $('.cpc-h'); if (head) head.querySelector('small') && (head.querySelector('small').textContent = 'Tap a city to open its dossier');
    if (chipsBox) { cpc.parentNode.insertBefore(chipsBox, cpc.nextSibling); chipsBox.classList.add('m-chips'); }
    var veil = el('div', 'm-veil'); d.body.appendChild(veil);
    var x = el('button', 'm-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close the city dossier');
    // the dossier redraws its own contents, so the sheet is a wrapper around it
    var shell = el('div', 'm-sheet dossier-shell'); shell.setAttribute('role', 'dialog'); shell.setAttribute('aria-label', 'City dossier');
    shell.appendChild(el('span', 'm-grab')); shell.appendChild(x); shell.appendChild(dos);
    d.body.appendChild(shell); // out of the animated section so position:fixed is relative to the screen
    var last = null;
    var open = function () { last = d.activeElement; shell.classList.add('m-open'); veil.classList.add('m-open'); html.classList.add('m-lock'); setTimeout(function () { x.focus({ preventScroll: true }); }, 50); };
    var close = function () { shell.classList.remove('m-open'); veil.classList.remove('m-open'); html.classList.remove('m-lock'); if (last && last.focus) last.focus({ preventScroll: true }); };
    cpc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      e.stopPropagation(); // replaces the desktop "scroll to the dossier"
      var chip = $('[data-city-chips] .chip[data-id="' + b.getAttribute('data-c') + '"]'); if (chip) chip.click();
      open();
    }, true);
    if (chipsBox) chipsBox.addEventListener('click', function (e) { if (e.target.closest('.chip')) open(); });
    var hg = $('[data-hx-go]'); if (hg) hg.addEventListener('click', function () { setTimeout(open, 600); });
    x.addEventListener('click', close); veil.addEventListener('click', close);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && shell.classList.contains('m-open')) close(); });
    dos.addEventListener('click', function (e) { if (e.target.closest('[data-city-go],[data-city-enquire]')) close(); });
    var y0 = null; // swipe the sheet down to close
    shell.addEventListener('touchstart', function (e) { y0 = shell.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    shell.addEventListener('touchmove', function (e) { if (y0 !== null && e.touches[0].clientY - y0 > 70) { y0 = null; close(); } }, { passive: true });
  }

  /* 7A · pathway: one question at a time, then the ticket */
  var bld = $('[data-builder]'), res = $('[data-result]');
  if (bld && res) {
    var steps = $$('.b-step', bld), at = 0;
    var nav = el('div', 'm-bnav'), back = el('button', 'm-back', '← Back'), next = el('button', 'btn m-next', 'Next');
    back.type = next.type = 'button'; var bd = dots(el('div', 'm-dots'), steps.length + 1);
    nav.appendChild(back); nav.appendChild(bd); nav.appendChild(next); bld.appendChild(nav);
    var again = el('button', 'tlink m-again', 'Change my answers'); again.type = 'button';
    res.parentNode.insertBefore(again, res);
    var NEXT = ['Next: study area →', 'Next: region →', 'See my pathway →'];
    var go = function (i) {
      at = i; var done = i >= steps.length;
      steps.forEach(function (s, k) { s.classList.toggle('m-on', k === i); });
      bld.classList.toggle('m-done', done); res.classList.toggle('m-show', done); again.classList.toggle('m-show', done);
      back.style.visibility = i > 0 && !done ? 'visible' : 'hidden'; next.textContent = NEXT[Math.min(i, 2)];
      setDot(bd, i);
      if (done) res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    };
    steps.forEach(function (s, k) { s.addEventListener('click', function (e) { if (e.target.closest('[data-v]')) setTimeout(function () { go(k + 1); }, reduce ? 0 : 280); }); });
    next.addEventListener('click', function () { go(at + 1); });
    back.addEventListener('click', function () { go(Math.max(0, at - 1)); });
    again.addEventListener('click', function () { go(0); bld.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    go(0);
  }

  /* 9C · admissions: two tabs — "What they ask" | "When to start" */
  var ag = $('.adm-grid');
  if (ag) {
    var seg = el('div', 'm-seg'); seg.setAttribute('role', 'tablist'); seg.setAttribute('aria-label', 'Admissions');
    seg.innerHTML = '<button type="button" role="tab" aria-selected="true" data-p="req">What they ask</button><button type="button" role="tab" aria-selected="false" data-p="plan">When to start</button>';
    ag.parentNode.insertBefore(seg, ag);
    var show = function (p) { ag.setAttribute('data-m-p', p); $$('button', seg).forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-p') === p); }); };
    seg.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) show(b.getAttribute('data-p')); });
    show('req');
  }

  /* 10B · journey: swipe step cards with dots */
  var jr = $('[data-jr]');
  if (jr) { var jd = dots(el('div', 'm-dots m-jd'), $$('.jr-step', jr).length); jr.parentNode.insertBefore(jd, jr.nextSibling); setDot(jd, 0); trackSwipe(jr, jd); }

  /* 13B · permit: the six steps as a vertical list (the same text the stepper shows) */
  var stp = $('[data-stepper]'), plist = $('[data-seo-permit]');
  if (stp && plist) { plist.classList.add('m-permit'); stp.parentNode.insertBefore(plist, stp); }

  /* 14B · careers: each stage on its own swipe card */
  var cr = $('[data-cr]');
  if (cr) {
    var tabs = $$('[data-cr-i]', cr), panel = $('[data-cr-panel]', cr), row = el('div', 'm-crsw');
    tabs.forEach(function (t, i) {
      t.click();
      var c = el('article', 'm-crc', '<span class="m-crn">' + (i + 1) + '</span><small>' + (t.querySelector('small') || {}).textContent + '</small><h3>' + (t.querySelector('b') || {}).textContent + '</h3>' + panel.innerHTML);
      row.appendChild(c);
    });
    tabs[0].click();
    cr.appendChild(row); var cd = dots(el('div', 'm-dots'), tabs.length); cr.appendChild(cd); setDot(cd, 0); trackSwipe(row, cd);
  }

  /* 15A · family: accordion, first card open */
  $$('.fam-card').forEach(function (c, i) {
    var h = $('h3', c); if (!h) return;
    var b = el('button', 'm-acc', h.innerHTML); b.type = 'button'; b.setAttribute('aria-expanded', i === 0);
    h.innerHTML = ''; h.appendChild(b); c.classList.toggle('m-open', i === 0);
    b.addEventListener('click', function () {
      var on = !c.classList.contains('m-open');
      $$('.fam-card').forEach(function (o) { o.classList.remove('m-open'); var ob = $('.m-acc', o); if (ob) ob.setAttribute('aria-expanded', 'false'); });
      c.classList.toggle('m-open', on); b.setAttribute('aria-expanded', on);
    });
  });

  /* 17A · questions: Ask Tutee first, then the answers; "at a glance" folds below them */
  var faq = $('#faq'), gl = $('#canada-at-a-glance'), ask = $('[data-ask]', faq), grid = $('.faq-grid', faq);
  if (faq && gl && ask && grid) {
    var src = $('.src', faq); grid.parentNode.insertBefore(gl, src || grid.nextSibling);
    var gh = $('.glance-h', gl), gb = el('button', 'm-acc', gh.innerHTML); gb.type = 'button'; gb.setAttribute('aria-expanded', 'false');
    gh.innerHTML = ''; gh.appendChild(gb); gl.classList.add('m-fold');
    gb.addEventListener('click', function () { var on = gl.classList.toggle('m-open'); gb.setAttribute('aria-expanded', on); });
  }

  /* 18C · reviews: one review at a time with arrows and dots */
  var fb = $('[data-fb]');
  if (fb) {
    var gate = $('[data-fb-gate]', fb), rows = function () { return $$('.fb-row', fb); };
    var bar = el('div', 'm-rv'), pv = el('button', 'm-arw', '←'), nx = el('button', 'm-arw', '→');
    pv.type = nx.type = 'button'; pv.setAttribute('aria-label', 'Previous review'); nx.setAttribute('aria-label', 'Next review');
    var rd = el('div', 'm-dots'); bar.appendChild(pv); bar.appendChild(rd); bar.appendChild(nx); gate.parentNode.insertBefore(bar, gate.nextSibling);
    var cur = function () { var r = rows(); for (var i = 0; i < r.length; i++) if (r[i].classList.contains('on')) return i; return 0; };
    var sync = function () { if (!rd.children.length && rows().length) dots(rd, rows().length); setDot(rd, cur()); };
    var step = function (k) { var r = rows(); if (!r.length) return; r[(cur() + k + r.length) % r.length].click(); sync(); };
    pv.addEventListener('click', function () { step(-1); }); nx.addEventListener('click', function () { step(1); });
    new MutationObserver(sync).observe(fb, { attributes: true, subtree: true, attributeFilter: ['class'] });
    var gx = null; // swipe the review card sideways
    gate.addEventListener('touchstart', function (e) { gx = e.touches[0].clientX; }, { passive: true });
    gate.addEventListener('touchend', function (e) { if (gx === null) return; var dx = e.changedTouches[0].clientX - gx; gx = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }, { passive: true });
    sync();
  }

  /* footer: phone layout is CSS only (v146, same as the Germany page footer) */
})();
