/* Phone layouts (v145) — the designs picked from the "Canada phone layouts" options page:
 *   1B hero full-screen photo → v172 heading & city card · 2B trust 2×2 · 4C → v153 news lead story + wire (one screen) · 5B city postcards + slide-up dossier
 *   5B → v150 postcard deck (one screen) · 6A → v154 universities map & list (one screen) · 7A pathway one question at a time · 8A callback (tighter)
 *   9C → v158 admissions two swipe cards (one screen) · 10B → v160 journey stepper & detail · 11A work figures (unchanged) · 13B → v161 permit numbered steps & card
 *   14B → v161 careers stage list · 15A → v161 family topic tabs · 16A seasons → v162 season panel & topic sheet · 17A FAQ chat first → v163 one screen + answers sheet
 *   18C → v164 one plain review card · 20A card first → v166 one-screen card that flips to a compact form · footer: Germany design (v146)
 * Sections 3 and 19 keep their earlier design (19 promises → v165 2×2 envelopes & letter); 12 (scholarships) → v160 roman-numeral tabs. Phones only (≤760px); tablet and desktop are untouched.
 * Styles: the "v145 phones" block at the end of royal.css. */
(function () {
  'use strict';
  var mq = matchMedia('(max-width: 760px)');
  // The phone layout is built when the page loads. If the window is then resized across the phone width
  // (desktop browser made narrow, or the dev-tools phone view switched on without reloading), reload so the
  // right layout is built — otherwise the desktop layout would stay squeezed into a phone-sized window.
  var rq = 0, onCross = function () { clearTimeout(rq); rq = setTimeout(function () { location.reload(); }, 300); };
  if (mq.addEventListener) mq.addEventListener('change', onCross); else if (mq.addListener) mq.addListener(onCross);
  if (!mq.matches) return;                         // built once, for phones; a phone stays a phone
  var d = document, html = d.documentElement;
  html.classList.add('m145');
  // v175: the phone hero is dark — let the header switch to its dark look now (royal.js checked before m145 existed)
  requestAnimationFrame(function () { window.dispatchEvent(new Event('scroll')); });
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
  /* v172 · Hero = option B "Heading & city card" (picked on the "Canada hero — iPhone 16 one-screen layouts" artifact):
   * heading at the top, the rotating city photo as a rounded card in the middle (progress bars, city, line, two
   * universities, → to its dossier; swipe it for the next city), the two buttons underneath. One screen. */
  if (hero) {
    hero.classList.add('m-hxB');
    var hcard = $('[data-hx-card]', hero), htabs = $$('[data-city]', hero);
    if (hcard && htabs.length) {
      var hx0 = null;
      hcard.addEventListener('touchstart', function (e) { hx0 = e.touches[0].clientX; }, { passive: true });
      hcard.addEventListener('touchend', function (e) {
        if (hx0 === null) return; var dx = e.changedTouches[0].clientX - hx0; hx0 = null; if (Math.abs(dx) < 50) return;
        var cur = 0; htabs.forEach(function (b, k) { if (b.getAttribute('aria-selected') === 'true') cur = k; });
        htabs[(cur + (dx < 0 ? 1 : -1) + htabs.length) % htabs.length].click();
      }, { passive: true });
    }
  }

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

  /* v150 · Destinations = "B · Postcard deck": the section fits one screen; one postcard per city (all 8), swiped
   * sideways; tapping a postcard opens the same dossier sheet. Cities without a photo show a close-up of the map. */
  var dsec = $('#destinations'), CI = window.__CITIES || [];
  // v170: phones show only the cities that have a photo (Edmonton, Waterloo and Halifax had only a map close-up)
  if (typeof cpc !== 'undefined' && cpc) CI = CI.filter(function (c) { return !!$('.cpc-' + c.id + ' > i', cpc); });
  if (dsec && dos && CI.length && window.__selectCity) {
    var NUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
    $$('h2 .ln span, h2', dsec).forEach(function (n) { if (!n.children.length && /\bEight cities\b/.test(n.textContent)) n.textContent = n.textContent.replace('Eight cities', (NUM[CI.length] || CI.length) + ' cities'); });
    var dwrap = $('.wrap', dsec), dhead = $('.head', dsec), mapImg = $('.map-art img', dsec);
    var deck = el('div', 'm-deck'), ddots = dots(el('div', 'm-dots m-deck-dots'), CI.length);
    var cue = el('p', 'm-deck-cue', '← Swipe for all ' + CI.length + ' cities →');
    var esc2 = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    CI.forEach(function (c, i) {
      var art = d.getElementById('city-' + c.id), txt = art ? art.textContent : '';
      var m = txt.match(/(\d+) institutions in [^;]*;\s*(\d+) are listed/), p1 = art && art.querySelector('p');
      var blurb = p1 ? ((p1.textContent.match(/^.*?[.!?](\s|$)/) || [p1.textContent])[0]).trim() : '';
      var card = el('button', 'm-pc'); card.type = 'button'; card.setAttribute('data-c', c.id);
      card.setAttribute('aria-label', 'Open the ' + c.name + ' dossier — ' + c.prov);
      var photo = $('.cpc-' + c.id + ' > i', cpc);
      if (photo) { var ph = el('span', 'm-pc-ph cpc-' + c.id); ph.appendChild(photo.cloneNode(false)); card.appendChild(ph); }
      else if (mapImg) {
        var mf = el('span', 'm-pc-map'), mi = el('span', 'm-pc-mapin');
        var im = mapImg.cloneNode(false); im.removeAttribute('alt'); im.setAttribute('aria-hidden', 'true'); im.removeAttribute('loading');
        mi.appendChild(im); mi.appendChild(el('span', 'm-pc-pin')); mi.lastChild.style.left = c.x + '%'; mi.lastChild.style.top = c.y + '%';
        mf.appendChild(mi); mf.setAttribute('data-x', c.x); mf.setAttribute('data-y', c.y); card.appendChild(mf); card.classList.add('nophoto');
      }
      card.insertAdjacentHTML('beforeend',
        '<span class="m-pc-n"><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b> / ' + (CI.length < 10 ? '0' : '') + CI.length + '</span>' +
        '<span class="m-pc-tag">' + esc2(c.prov) + '</span>' +
        '<span class="m-pc-b"><small>' + esc2(c.prov) + (photo ? '' : '<em>map view</em>') + '</small><strong>' + esc2(c.name) + '</strong>' +
        '<span class="m-pc-p">' + esc2(blurb) + '</span>' +
        (m ? '<span class="m-pc-st"><span><b>' + m[1] + '</b>on the DLI list</span><span><b>' + m[2] + '</b>PGWP-eligible</span></span>' : '') +
        '<span class="m-pc-go">Open dossier <i aria-hidden="true">↑</i></span></span>');
      deck.appendChild(card);
    });
    dhead.parentNode.insertBefore(deck, dhead.nextSibling);
    deck.parentNode.insertBefore(ddots, deck.nextSibling); ddots.parentNode.insertBefore(cue, ddots.nextSibling);
    setDot(ddots, 0); trackSwipe(deck, ddots);
    dsec.classList.add('m-deck-on');
    deck.addEventListener('click', function (e) {
      var b = e.target.closest('.m-pc'); if (!b) return;
      window.__selectCity(b.getAttribute('data-c')); open();
    });
    // map close-ups: zoom the real map onto the city (markers come from the same coordinates as the desktop atlas)
    var fitMaps = function () {
      $$('.m-pc-map', deck).forEach(function (mf) {
        var W = mf.clientWidth, H = mf.clientHeight, s = Math.max(W / 560, H / 470), x = +mf.getAttribute('data-x'), y = +mf.getAttribute('data-y');
        mf.firstChild.style.transform = 'translate(' + (W / 2 - x * 10 * s) + 'px,' + (H * 0.36 - y * 7.6 * s) + 'px) scale(' + s + ')';
        mf.querySelector('.m-pc-pin').style.transform = 'scale(' + (1 / s) + ')';
      });
    };
    requestAnimationFrame(fitMaps); addEventListener('resize', fitMaps);
  }

  /* v150 · Tutee AI sits in the bottom bar on phones (as on the Germany page), so it never covers a section */
  var mbar = $('[data-mbar]'), mbw = mbar && $('.mb-w', mbar), mk = $('.brand-mark');
  if (mbar && mbw) {
    var ai = el('button', 'mb-ai'); ai.type = 'button'; ai.setAttribute('aria-label', 'Ask Tutee AI');
    ai.innerHTML = '<img src="' + (mk ? mk.getAttribute('src') : './assets/img/tc-mark.webp') + '" alt="" width="96" height="96">';
    ai.addEventListener('click', function () { if (window.TCAskToggle) window.TCAskToggle(); });
    mbar.insertBefore(ai, mbw);
  }

  /* v153 · "Canada today" = option A: lead story card (rotates every 7 s) + the wire as one-line headlines, all in one
   * screen. Tapping a wire line puts that story in the lead card; lines that don't fit are left out (the red band
   * below still runs every headline). The long source note is replaced by a short one on phones. */
  var nws = $('#news'), nwire = nws && $('[data-nw-wire]', nws), nlead = nws && $('[data-nw-lead]', nws);
  if (nws && nwire && nlead) {
    var srcm = el('p', 'm-nw-src', 'Immigration and study news only: <a href="https://www.canada.ca/en/immigration-refugees-citizenship/news.html" target="_blank" rel="noopener">IRCC news releases</a> and the <a href="https://www.canada.ca/en/news.html" target="_blank" rel="noopener">Government of Canada news centre</a> (incl. <a href="https://www.educanada.ca/" target="_blank" rel="noopener">EduCanada</a>). Stories open on the publisher’s site.');
    nws.appendChild(srcm);
    var fitWire = function () {
      var rows = $$('li', nwire); rows.forEach(function (r) { r.classList.remove('m-gone'); });
      var grid = nwire.parentNode, room = grid.clientHeight - nlead.offsetHeight - parseFloat(getComputedStyle(grid).rowGap || 0);
      for (var i = rows.length - 1; i >= 0 && nwire.scrollHeight > room + 1; i--) rows[i].classList.add('m-gone');
    };
    var fq = 0, refit = function () { if (!fq) fq = requestAnimationFrame(function () { fq = 0; fitWire(); }); };
    new MutationObserver(refit).observe(nwire, { childList: true });
    new MutationObserver(refit).observe(nlead, { childList: true });
    addEventListener('resize', refit); addEventListener('load', refit); refit();
    nwire.addEventListener('click', function (e) {
      var li = e.target.closest('li'); if (!li) return;
      var go = $('[data-go="' + $$('li', nwire).indexOf(li) + '"]', nlead);
      if (go) { e.preventDefault(); go.click(); }   // stories 1–5: show in the lead card; others open on canada.ca
    });
  }

  /* v154 · Top universities = option C "Map & list": the whole section fits one screen. Study-area chips, the university
   * map (zoomed onto the campuses, with the All Canada / Ontario–Québec switch), a two-row list that swipes sideways,
   * and an "Open … profile" button that slides the profile card up as a sheet. */
  var usec = $('#universities'), uList2 = usec && $('[data-u-list]', usec), uProf = usec && $('[data-profile]', usec), uMap = usec && $('.u-map', usec);
  if (usec && uList2 && uProf && uMap) {
    usec.classList.add('m-uc');
    var uwrap = $('.wrap', usec);
    var ucue = el('p', 'm-u-cue', '→ Swipe the list for all universities');
    var uopen = el('button', 'm-u-open', '<span></span><i aria-hidden="true">↑</i>'); uopen.type = 'button';
    var umore = el('a', 'm-u-more', '<span><b>1,135</b>Search every designated institution</span><i aria-hidden="true">↗</i>'); umore.href = './explore-universities.html';
    uwrap.appendChild(ucue); uwrap.appendChild(uopen); // v171: the full "1,135 · Explore universities" banner sits under the box instead of umore
    // profile card → bottom sheet (same pattern as the city dossier)
    var uveil = el('div', 'm-veil'); d.body.appendChild(uveil);
    var ux = el('button', 'm-x', '×'); ux.type = 'button'; ux.setAttribute('aria-label', 'Close the university profile');
    var ushell = el('div', 'm-sheet u-shell'); ushell.setAttribute('role', 'dialog'); ushell.setAttribute('aria-label', 'University profile');
    ushell.appendChild(el('span', 'm-grab')); ushell.appendChild(ux); ushell.appendChild(uProf); d.body.appendChild(ushell);
    var ulast = null;
    var uOpenSheet = function () { ulast = d.activeElement; ushell.classList.add('m-open'); uveil.classList.add('m-open'); html.classList.add('m-lock'); setTimeout(function () { ux.focus({ preventScroll: true }); }, 50); };
    var uClose = function () { ushell.classList.remove('m-open'); uveil.classList.remove('m-open'); html.classList.remove('m-lock'); if (ulast && ulast.focus) ulast.focus({ preventScroll: true }); };
    uopen.addEventListener('click', uOpenSheet); ux.addEventListener('click', uClose); uveil.addEventListener('click', uClose);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ushell.classList.contains('m-open')) uClose(); });
    uProf.addEventListener('click', function (e) { if (e.target.closest('[data-u-enquire]')) uClose(); });
    var uy0 = null;
    ushell.addEventListener('touchstart', function (e) { uy0 = ushell.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    ushell.addEventListener('touchmove', function (e) { if (uy0 !== null && e.touches[0].clientY - uy0 > 70) { uy0 = null; uClose(); } }, { passive: true });
    var uLabel = function () { var h = $('h3', uProf); uopen.firstChild.textContent = h ? 'Open ' + h.textContent.replace('University of ', 'U of ') + ' profile' : 'Open profile'; };
    new MutationObserver(uLabel).observe(uProf, { childList: true, subtree: true }); uLabel();
    // zoom the map onto southern Canada, where every campus is (markers keep their size)
    var umapEl = $('[data-map=unis]', uMap);
    var fitU = function () {
      if (!umapEl) return;
      var W2 = uMap.clientWidth, H2 = uMap.clientHeight, mw = W2, mh = W2 * .76;
      var bw = .84 * mw, bh = .34 * mh, s = Math.min(W2 / bw, H2 / bh), cx = .47 * mw, cy = .805 * mh;
      // a tall box: zoom in until the map fills it top to bottom, as long as every campus (Vancouver → Halifax) stays in view
      if (mh * s < H2) s = Math.min(H2 / mh, (W2 - 28) / (.73 * mw));
      var tx = W2 / 2 - .485 * mw * s, ty = Math.min(0, Math.max(H2 - mh * s, H2 / 2 - cy * s));
      umapEl.style.width = mw + 'px';
      umapEl.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      umapEl.style.setProperty('--ms', (1 / s).toFixed(3));
    };
    requestAnimationFrame(fitU); addEventListener('resize', fitU); addEventListener('load', fitU);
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
    var NEXT = ['Next: study area', 'Next: region', 'See my pathway']; // v171: arrow in the same circle as every other button
    var go = function (i) {
      at = i; var done = i >= steps.length;
      steps.forEach(function (s, k) { s.classList.toggle('m-on', k === i); });
      bld.classList.toggle('m-done', done); res.classList.toggle('m-show', done); again.classList.toggle('m-show', done);
      back.style.visibility = 'visible'; back.classList.toggle('m-hide', !(i > 0 && !done)); next.innerHTML = NEXT[Math.min(i, 2)] + ' <span class="ar" aria-hidden="true">→</span>';
      setDot(bd, i);
      if (done) res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    };
    steps.forEach(function (s, k) { s.addEventListener('click', function (e) { if (e.target.closest('[data-v]')) setTimeout(function () { go(k + 1); }, reduce ? 0 : 280); }); });
    next.addEventListener('click', function () { go(at + 1); });
    back.addEventListener('click', function () { go(Math.max(0, at - 1)); });
    again.addEventListener('click', function () { go(0); bld.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    go(0);
  }

  /* v158 · Admissions = option B "Two swipe cards": "What they ask" and "When to start" side by side, one screen */
  var ag = $('.adm-grid'), adm = $('#admissions');
  if (ag && adm) {
    adm.classList.add('m-adm');
    var areq = $('.adm-req', ag), aplan = $('.adm-plan', ag);
    areq.insertBefore(el('p', 'm-adm-lbl', 'What they ask <span>1 / 2</span>'), areq.firstChild);
    aplan.insertBefore(el('p', 'm-adm-lbl', 'When to start <span>2 / 2</span>'), aplan.firstChild);
    [areq, aplan].forEach(function (c) { var sp = el('div', 'm-adm-sp'); var btn = $('.btn', c); if (btn) c.insertBefore(sp, btn.closest('.adm-ask') || btn); });
    var adots = el('div', 'm-dots m-adm-dots', '<i class="on" data-to="0"></i><i data-to="1"></i>');
    var aflag = el('p', 'm-adm-flag', '<b>General guidance.</b> Requirements are set by each institution and change by intake.');
    ag.parentNode.insertBefore(adots, ag.nextSibling); adots.parentNode.insertBefore(aflag, adots.nextSibling);
    var aAt = function () { var w = areq.offsetWidth + 10; return Math.round(ag.scrollLeft / w); };
    ag.addEventListener('scroll', function () { var i = aAt(); $$('i', adots).forEach(function (x, k) { x.classList.toggle('on', k === i); }); }, { passive: true });
    adots.addEventListener('click', function (e) { var t = e.target.closest('[data-to]'); if (t) ag.scrollTo({ left: +t.getAttribute('data-to') * (areq.offsetWidth + 10), behavior: reduce ? 'auto' : 'smooth' }); });
  }

  /* v169 · Admissions cards fill their space: start with every line shown and the text grown (up to 1.3×); only if
   * that doesn't fit, shrink back and clamp the lines (4 → 1), then drop the "Watch for" note. Re-fits when the level,
   * intake or year changes. */
  $$('#admissions.m-adm .adm-req, #admissions.m-adm .adm-plan').forEach(function (card) {
    card.classList.add('m-fit');
    var over = function () { return card.scrollHeight > card.clientHeight + 4; }; // a few px is only the card's own bottom padding
    var busy = false;
    var fit = function () {
      if (busy || !card.clientHeight) return; busy = true;
      card.style.setProperty('--af', 1);
      // full lines + "Watch for" → full lines without it → fewer lines per point
      var tries = [[99, 1, 1], [99, 0, 1], [99, 0, .95], [99, 0, .9], [3, 0, .95], [2, 0, 1], [2, 0, .92], [1, 0, 1], [1, 0, .9], [1, 0, .85]], k = 0;
      for (; k < tries.length; k++) {
        card.style.setProperty('--cl', tries[k][0]); card.style.setProperty('--af', tries[k][2]);
        card.classList.toggle('m-now', !!tries[k][1]); card.classList.toggle('m-nowatch', !tries[k][1]);
        if (!over()) break;
      }
      if (k <= 1 && !over()) {
        var f = 1; while (f < 1.3) { card.style.setProperty('--af', (f + .03).toFixed(2)); if (over()) break; f += .03; }
        card.style.setProperty('--af', f.toFixed(2));
      }
      setTimeout(function () { busy = false; }, 0);
    };
    var q = 0, later = function () { if (!q) q = requestAnimationFrame(function () { q = 0; fit(); }); };
    new MutationObserver(later).observe(card, { childList: true, subtree: true, characterData: true });
    addEventListener('resize', later); if (d.fonts && d.fonts.ready) d.fonts.ready.then(later);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) later(); }).observe(card);
    later();
  });

  /* v160 · Journey = option B "Stepper & detail": the eight stages as numbered dots on a line (finished ones lit),
   * one stage explained in the card below, ← → to move. One screen. */
  var jr = $('[data-jr]'), jsec = $('#journey');
  if (jr && jsec) {
    jsec.classList.add('m-jrB');
    var jsteps = $$('.jr-step', jr), jn = jsteps.length, jat = 0;
    var jbar = el('div', 'm-jstp'), jfill = el('span', 'm-jfill'); jbar.appendChild(jfill);
    jsteps.forEach(function (li, i) { var b = el('button', '', $('.n', li).textContent); b.type = 'button'; b.setAttribute('data-j', i); b.setAttribute('aria-label', 'Stage ' + (i + 1) + ': ' + $('h3', li).textContent); jbar.appendChild(b); });
    var jends = el('div', 'm-jends', '<span>First call</span><span>First snowfall</span>');
    var jcard = el('article', 'm-jcard'); jcard.setAttribute('aria-live', 'polite');
    var jnav = el('div', 'm-jnav', '<small></small><span><button type="button" data-jb="-1" aria-label="Previous stage">←</button><button type="button" class="nx" data-jb="1" aria-label="Next stage">→</button></span>');
    var jwrap = jr.parentNode; jwrap.insertBefore(jbar, jr); jwrap.insertBefore(jends, jr); jwrap.insertBefore(jcard, jr); jwrap.insertBefore(jnav, jr);
    var jshow = function (i) {
      jat = Math.max(0, Math.min(jn - 1, i)); var li = jsteps[jat];
      jcard.innerHTML = '<span class="m-jbig" aria-hidden="true">' + $('.n', li).textContent + '</span><span class="m-jof">Stage ' + $('.n', li).textContent + ' of 0' + jn + '</span><h3>' + $('h3', li).innerHTML + '</h3><p>' + $('p', li).innerHTML + '</p>' + $('.jr-tags', li).outerHTML + '<div class="m-jsp"></div>' +
        // v168: the lower part of the card previews the next stage (or, on the last one, the free counselling call)
        (jat < jn - 1
          ? '<button type="button" class="m-jnext" data-jb="1"><small>Up next · Stage ' + $('.n', jsteps[jat + 1]).textContent + '</small><b>' + $('h3', jsteps[jat + 1]).innerHTML + '</b><span>' + $('p', jsteps[jat + 1]).innerHTML + '</span><i aria-hidden="true">→</i></button>'
          : '<a class="m-jnext" href="#counselling-form"><small>Your new chapter begins</small><b>Start with a free counselling call</b><span>Tell us where you are now — we’ll map every stage with you.</span><i aria-hidden="true">→</i></a>');
      $$('button', jbar).forEach(function (b, k) { b.className = k < jat ? 'done' : (k === jat ? 'on' : ''); b.setAttribute('aria-current', k === jat ? 'step' : 'false'); });
      jfill.style.width = 'calc((100% - 30px) * ' + (jat / (jn - 1)) + ')';
      $('small', jnav).textContent = 'Stage ' + (jat + 1) + ' of ' + jn + ' · swipe or tap →';
      $('[data-jb="-1"]', jnav).disabled = jat === 0; $('[data-jb="1"]', jnav).disabled = jat === jn - 1;
      jfit();
    };
    // v168: grow the text until the card is full (up to 1.4×); if even normal-size text doesn't leave room, drop the "Up next" strip
    var jover = function () { return jcard.scrollHeight > jcard.clientHeight + 1; };
    var jfit = function () {
      if (!jcard.clientHeight) return;
      // the "Up next" strip shows on every stage or on none: only when the card is tall enough for it
      jcard.classList.toggle('m-nonext', jcard.clientHeight < 400); jcard.style.setProperty('--jf', 1);
      if (jover()) jcard.classList.add('m-nonext');
      var f = 1;
      if (jover()) { while (f > .86 && jover()) { f -= .02; jcard.style.setProperty('--jf', f.toFixed(2)); } return; } // small phones: shrink a little, then the card scrolls
      while (f < 1.4) { jcard.style.setProperty('--jf', (f + .04).toFixed(2)); if (jover()) break; f += .04; }
      jcard.style.setProperty('--jf', f.toFixed(2));
    };
    addEventListener('resize', function () { jfit(); }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(jfit);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) jfit(); }).observe(jsec);
    jbar.addEventListener('click', function (e) { var b = e.target.closest('[data-j]'); if (b) jshow(+b.getAttribute('data-j')); });
    jnav.addEventListener('click', function (e) { var b = e.target.closest('[data-jb]'); if (b) jshow(jat + +b.getAttribute('data-jb')); });
    jcard.addEventListener('click', function (e) { var b = e.target.closest('button[data-jb]'); if (b) jshow(jat + +b.getAttribute('data-jb')); });
    var jx = null; jcard.addEventListener('touchstart', function (e) { jx = e.touches[0].clientX; }, { passive: true });
    jcard.addEventListener('touchend', function (e) { if (jx === null) return; var dx = e.changedTouches[0].clientX - jx; jx = null; if (Math.abs(dx) > 50) jshow(jat + (dx < 0 ? 1 : -1)); }, { passive: true });
    jshow(0);
  }

  /* v160 · Scholarships = option C "Roman-numeral tabs": tabs i–v, the chosen funding source shown in full in one
   * card (its own scroll if long), tuition note and the Compare button below. One screen. */
  var lad = $('[data-ladder]'), ssec = $('#scholarships');
  if (lad && ssec) {
    ssec.classList.add('m-schC');
    var rungs = $$('.rung', lad);
    var stabs = el('div', 'm-stabs'); stabs.setAttribute('role', 'tablist'); stabs.setAttribute('aria-label', 'Funding sources');
    rungs.forEach(function (r, i) { var b = el('button', '', $('.rn', r).textContent); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('data-s', i); b.setAttribute('aria-label', $('.rt', r).textContent); stabs.appendChild(b); });
    lad.parentNode.insertBefore(stabs, lad);
    var tnote = el('p', 'm-tuit', '<b>Indicative international tuition</b> C$18,000–C$45,000+ a year. We don’t publish award amounts — they change every intake.');
    var fs = $('.fund-strip', ssec); if (fs) fs.parentNode.insertBefore(tnote, fs);
    var sshow = function (i) {
      rungs.forEach(function (r, k) { var on = k === i; r.classList.toggle('m-on', on); r.classList.toggle('open', on); var b = $('button', r); if (b) b.setAttribute('aria-expanded', on); });
      $$('button', stabs).forEach(function (b, k) { b.setAttribute('aria-selected', k === i); });
      var rb = $('.rb', rungs[i]); if (rb) rb.scrollTop = 0;
      sfit();
    };
    // v168: grow the funding text until the card is full (up to 1.35×); long ones keep normal size and scroll inside
    var sfit = function () {
      var rb = $('.rung.m-on .rb', lad); if (!rb || !rb.clientHeight) return;
      var over = function () { return rb.scrollHeight > rb.clientHeight + 1; };
      lad.style.setProperty('--sx', '0px'); lad.style.setProperty('--sf', 1); if (over()) return;
      var f = 1; while (f < 1.35) { lad.style.setProperty('--sf', (f + .02).toFixed(2)); if (over()) break; f += .02; }
      lad.style.setProperty('--sf', f.toFixed(2));
      // whatever room is left goes between the points, so the card never ends in an empty block
      var inner = rb.firstElementChild, gaps = $$('p,li', rb).length || 1;
      if (inner) {
        var sx = Math.min(16, (rb.clientHeight - inner.getBoundingClientRect().height - 4) / gaps);
        while (sx > .5) { lad.style.setProperty('--sx', sx.toFixed(1) + 'px'); if (!over()) break; sx /= 2; }
        if (sx <= .5) lad.style.setProperty('--sx', '0px');
      }
    };
    addEventListener('resize', function () { sfit(); }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(sfit);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) sfit(); }).observe(ssec);
    stabs.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) sshow(+b.getAttribute('data-s')); });
    sshow(0);
  }

  /* v161 · Permit = option A "Numbered steps & card": buttons 1–6 (finished ones tinted), the chosen step's summary,
   * checklist and official source in one card (its own scroll if long), ← → and the "Review" button. One screen. */
  var psec = $('#permit'), plist = $('[data-seo-permit]');
  if (psec && plist) {
    psec.classList.add('m-pmA');
    var psteps = $$(':scope>li', plist).map(function (li) {
      var h = $('h4', li).textContent, m = h.match(/^(\d+)\s*·\s*(.*?)\s*—\s*(.*)$/) || [0, '', h, h], a = $('a', li);
      return { n: m[1], short: m[2], title: m[3], p: $('p', li).innerHTML, li: $$('ul li', li).map(function (x) { return x.innerHTML; }),
        src: a ? '<a class="m-psrc" href="' + a.getAttribute('href') + '" target="_blank" rel="noopener">Official source: ' + a.textContent + ' ↗</a>' : '' };
    });
    var pn = psteps.length, pat = 0, pwrap = $('.wrap', psec), pstp = $('[data-stepper]', psec);
    var ptabs = el('div', 'm-ptabs'); ptabs.setAttribute('role', 'tablist'); ptabs.setAttribute('aria-label', 'Study permit steps');
    psteps.forEach(function (s, i) { var b = el('button', '', String(i + 1)); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('data-p', i); b.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + s.short); ptabs.appendChild(b); });
    var pcard = el('article', 'm-pcard'); pcard.setAttribute('role', 'tabpanel'); pcard.setAttribute('aria-live', 'polite');
    var pnav = el('div', 'm-jnav m-pnav', '<small></small><span><button type="button" data-pb="-1" aria-label="Previous step">←</button><button type="button" class="nx" data-pb="1" aria-label="Next step">→</button></span>');
    pwrap.insertBefore(ptabs, pstp); pwrap.insertBefore(pcard, pstp); pwrap.insertBefore(pnav, pstp);
    var pshow = function (i) {
      pat = Math.max(0, Math.min(pn - 1, i)); var s = psteps[pat];
      pcard.innerHTML = '<span class="m-pk">Step ' + s.n + ' of 0' + pn + ' · ' + s.short + '</span><h3>' + s.title + '</h3><div class="m-pscr"><p>' + s.p + '</p><ul>' + s.li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + s.src + '</div>';
      $$('button', ptabs).forEach(function (b, k) { b.className = k < pat ? 'done' : ''; b.setAttribute('aria-selected', k === pat); });
      $('small', pnav).textContent = pat < pn - 1 ? 'Next: ' + psteps[pat + 1].short : 'Last step';
      $('[data-pb="-1"]', pnav).disabled = pat === 0; $('[data-pb="1"]', pnav).disabled = pat === pn - 1;
    };
    ptabs.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) pshow(+b.getAttribute('data-p')); });
    pnav.addEventListener('click', function (e) { var b = e.target.closest('[data-pb]'); if (b) pshow(pat + +b.getAttribute('data-pb')); });
    var px = null; pcard.addEventListener('touchstart', function (e) { px = e.touches[0].clientX; }, { passive: true });
    pcard.addEventListener('touchend', function (e) { if (px === null) return; var dx = e.changedTouches[0].clientX - px; px = null; if (Math.abs(dx) > 60) pshow(pat + (dx < 0 ? 1 : -1)); }, { passive: true });
    pshow(0);
    var pmc = $('.mini-cta p', psec); if (pmc) pmc.textContent = 'Not sure which documents apply to you? We review them with you.';
  }

  /* v161 · Careers = option C "Stage list": the four stages as a list, one open at a time with its rules and source
   * (its own scroll if long); the family link and "Map my career route" below. One screen. */
  var cr = $('[data-cr]'), csec = $('#careers');
  if (cr && csec) {
    csec.classList.add('m-crC');
    var ctabs = $$('[data-cr-i]', cr), cpanel = $('[data-cr-panel]', cr), cacc = el('ol', 'm-cacc');
    ctabs.forEach(function (t, i) {
      t.click();
      var li = el('li', '', '<button type="button" aria-expanded="false"><span class="m-cn">' + (i + 1) + '</span><b>' + ($('b', t) || {}).textContent + '</b><small>' + ($('small', t) || {}).textContent + '</small><span class="m-cpm" aria-hidden="true">+</span></button><div class="m-cex">' + cpanel.innerHTML + '</div>');
      cacc.appendChild(li);
    });
    ctabs[0].click();
    cr.parentNode.insertBefore(cacc, cr);
    var cmc = $('.mini-cta p', csec); if (cmc) cmc.textContent = 'We map the PGWP and work-experience points before you apply.';
    cacc.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.parentNode.parentNode !== cacc) return;
      var li = b.parentNode, on = !li.classList.contains('m-open');
      $$(':scope>li', cacc).forEach(function (o) { o.classList.remove('m-open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      if (on) { li.classList.add('m-open'); b.setAttribute('aria-expanded', 'true'); $('.m-cex', li).scrollTop = 0; }
    });
  }

  /* v161 · Family = option B "Topic tabs": Spouse · Children · Money · Checklist; the chosen topic in full in one card
   * (its own scroll if long). The checklist tab holds "Plan my family move" and the IRCC link. One screen. */
  var fsec = $('#family');
  if (fsec) {
    var fcards = $$('.fam-card', fsec), fchk = $('.fam-check', fsec), fgrid = $('.fam-grid', fsec);
    if (fcards.length && fchk && fgrid) {
      fsec.classList.add('m-fmB');
      var fpanes = fcards.concat([fchk]), fnames = ['Spouse', 'Children', 'Money', 'Checklist'];
      var ftabs = el('div', 'm-ftabs'); ftabs.setAttribute('role', 'tablist'); ftabs.setAttribute('aria-label', 'Family topics');
      fpanes.forEach(function (p, i) { var b = el('button', '', fnames[i] || ('Topic ' + (i + 1))); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('data-f', i); ftabs.appendChild(b); });
      var fone = el('div', 'm-fone'); fone.setAttribute('role', 'tabpanel'); fone.setAttribute('aria-live', 'polite');
      fgrid.parentNode.insertBefore(ftabs, fgrid); fgrid.parentNode.insertBefore(fone, fgrid);
      fpanes.forEach(function (p) { fone.appendChild(p); });
      fone.parentNode.insertBefore(el('p', 'm-fnote', 'General guidance. Family permit rules change often — confirm on canada.ca.'), fone.nextSibling);
      var fshow = function (i) {
        fpanes.forEach(function (p, k) { p.classList.toggle('m-on', k === i); if (k === i) p.scrollTop = 0; });
        $$('button', ftabs).forEach(function (b, k) { b.setAttribute('aria-selected', k === i); });
      };
      ftabs.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) fshow(+b.getAttribute('data-f')); });
      fshow(0);
    }
  }

  /* v162 · Life in Canada = option C "Season panel & topic sheet": the seasons photo panel fills the screen under the
   * heading (tabs on the photo, still rotating every 3 s until tapped); five round topic buttons under it open the
   * topic as a bottom sheet (same pattern as the city dossier), with ← → between topics. One screen. */
  var lsec = $('#life'), lsb = $('[data-seasons]'), ltl = $('[data-topics]'), ltc = $('[data-topic-card]');
  if (lsec && lsb && ltl && ltc) {
    var ltb = $$('[role=tab]', ltl);
    if (ltb.length) {
      lsec.classList.add('m-lfC');
      var lshort = { 'Accommodation': 'Housing', 'Public transit': 'Transit', 'Campus life': 'Campus', 'Budgeting': 'Budget', 'Community': 'Community' };
      var ltop = ltb.map(function (b) { b.click(); var im = $('img', ltc); return { k: b.textContent, html: ltc.innerHTML, src: im ? im.getAttribute('src') : '', srcset: im ? im.getAttribute('srcset') : '' }; });
      ltb[0].click();
      var lg = el('div', 'm-ltg', '<p>Student life · tap a topic</p><div></div>'), lgr = $('div', lg);
      ltop.forEach(function (t, i) {
        var b = el('button', '', (t.src ? '<img src="' + t.src + '"' + (t.srcset ? ' srcset="' + t.srcset + '" sizes="44px"' : '') + ' alt="" loading="lazy" decoding="async">' : '') + '<span>' + (lshort[t.k] || t.k) + '</span>');
        b.type = 'button'; b.setAttribute('data-lt', i); b.setAttribute('aria-label', t.k); lgr.appendChild(b);
      });
      lsb.parentNode.insertBefore(lg, lsb.nextSibling);
      var lveil = el('div', 'm-veil'); d.body.appendChild(lveil);
      var lx = el('button', 'm-x', '×'); lx.type = 'button'; lx.setAttribute('aria-label', 'Close');
      var lbody = el('div', 'm-lbody');
      var lshell = el('div', 'm-sheet l-shell'); lshell.setAttribute('role', 'dialog'); lshell.setAttribute('aria-label', 'Student life in Canada');
      lshell.appendChild(el('span', 'm-grab')); lshell.appendChild(lx); lshell.appendChild(lbody); d.body.appendChild(lshell);
      var lat = 0, llast = null, ln = ltop.length;
      var lfill = function (i) {
        lat = (i + ln) % ln; var t = ltop[lat];
        lbody.innerHTML = '<div class="topic-card m-lcard">' + t.html + '</div><h3>' + t.k + '</h3><div class="m-lnav"><button type="button" data-lb="-1">← ' + ltop[(lat + ln - 1) % ln].k + '</button><button type="button" data-lb="1">' + ltop[(lat + 1) % ln].k + ' →</button></div>';
        var h = $('h3', lbody), txt = $('.topic-txt', lbody); if (txt) txt.parentNode.insertBefore(h, txt);
        lshell.scrollTop = 0;
      };
      var lOpen = function (i) { llast = d.activeElement; lfill(i); lshell.classList.add('m-open'); lveil.classList.add('m-open'); html.classList.add('m-lock'); setTimeout(function () { lx.focus({ preventScroll: true }); }, 50); };
      var lClose = function () { lshell.classList.remove('m-open'); lveil.classList.remove('m-open'); html.classList.remove('m-lock'); if (llast && llast.focus) llast.focus({ preventScroll: true }); };
      lgr.addEventListener('click', function (e) { var b = e.target.closest('[data-lt]'); if (b) lOpen(+b.getAttribute('data-lt')); });
      lbody.addEventListener('click', function (e) { var b = e.target.closest('[data-lb]'); if (b) lfill(lat + +b.getAttribute('data-lb')); });
      lx.addEventListener('click', lClose); lveil.addEventListener('click', lClose);
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lshell.classList.contains('m-open')) lClose(); });
      var ly0 = null;
      lshell.addEventListener('touchstart', function (e) { ly0 = lshell.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
      lshell.addEventListener('touchmove', function (e) { if (ly0 !== null && e.touches[0].clientY - ly0 > 70) { ly0 = null; lClose(); } }, { passive: true });
    }
  }

  /* 17A · questions: Ask Tutee first, then the answers; "at a glance" folds below them */
  var faq = $('#faq'), gl = $('#canada-at-a-glance'), ask = $('[data-ask]', faq), grid = $('.faq-grid', faq);
  if (faq && gl && ask && grid) {
    var src = $('.src', faq); grid.parentNode.insertBefore(gl, src || grid.nextSibling);
    var gh = $('.glance-h', gl), gb = el('button', 'm-acc', gh.innerHTML); gb.type = 'button'; gb.setAttribute('aria-expanded', 'false');
    gh.innerHTML = ''; gh.appendChild(gb); gl.classList.add('m-fold');
    gb.addEventListener('click', function () { var on = gl.classList.toggle('m-open'); gb.setAttribute('aria-expanded', on); });
  }

  /* v163 · Questions in one screen: heading, the Ask Tutee chat filling the screen (its log scrolls inside), and an
   * "Or browse every answer" button that opens the answers, "at a glance" table and sources in a bottom sheet. */
  var fq = $('#faq'), fqask = $('[data-ask]', fq), fqgrid = fq && $('.faq-grid', fq);
  if (fq && fqask && fqgrid) {
    fq.classList.add('m-fqA');
    var fqn = $$('[data-faq] .qa', fq).length;
    var fqopen = el('button', 'm-fq-open', '<span><b>Or browse every answer</b><small>' + (fqn ? fqn + ' questions · ' : '') + 'Canada at a glance · official sources</small></span><i aria-hidden="true">↑</i>');
    fqopen.type = 'button'; fqask.parentNode.insertBefore(fqopen, fqask.nextSibling);
    var fqveil = el('div', 'm-veil'); d.body.appendChild(fqveil);
    var fqx = el('button', 'm-x', '×'); fqx.type = 'button'; fqx.setAttribute('aria-label', 'Close the answers');
    var fqbody = el('div', 'm-fqbody');
    var fqshell = el('div', 'm-sheet fq-shell'); fqshell.setAttribute('role', 'dialog'); fqshell.setAttribute('aria-label', 'Every answer');
    fqshell.appendChild(el('span', 'm-grab')); fqshell.appendChild(fqx); fqshell.appendChild(fqbody); d.body.appendChild(fqshell);
    [$('.faq-browse', fq), fqgrid, $('#canada-at-a-glance'), $('.src', fq)].forEach(function (n) { if (n) fqbody.appendChild(n); });
    var fqlast = null;
    var fqOpen = function () { fqlast = d.activeElement; fqshell.classList.add('m-open'); fqveil.classList.add('m-open'); html.classList.add('m-lock'); setTimeout(function () { fqx.focus({ preventScroll: true }); }, 50); };
    var fqClose = function () { fqshell.classList.remove('m-open'); fqveil.classList.remove('m-open'); html.classList.remove('m-lock'); if (fqlast && fqlast.focus) fqlast.focus({ preventScroll: true }); };
    fqopen.addEventListener('click', fqOpen); fqx.addEventListener('click', fqClose); fqveil.addEventListener('click', fqClose);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fqshell.classList.contains('m-open')) fqClose(); });
    var fqy0 = null;
    fqshell.addEventListener('touchstart', function (e) { fqy0 = fqshell.scrollTop <= 0 && !e.target.closest('.fq-nav,.glance-scroll') ? e.touches[0].clientY : null; }, { passive: true });
    fqshell.addEventListener('touchmove', function (e) { if (fqy0 !== null && e.touches[0].clientY - fqy0 > 70) { fqy0 = null; fqClose(); } }, { passive: true });
    // links to an answer (#…) from elsewhere on the page open the sheet and scroll to it
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a || a.closest('.fq-shell')) return;
      var id = a.getAttribute('href').slice(1), tg = id && d.getElementById(id);
      if (tg && fqshell.contains(tg)) { e.preventDefault(); fqOpen(); setTimeout(function () { tg.scrollIntoView({ block: 'start' }); }, 400); }
    });
  }

  /* v164 · Student reviews = option A "One review card" (picked on the "Canada student reviews — simple designs"
   * artifact): one plain card per story (quote mark, the student's words, portrait, name, programme, stars if given, where it came from),
   * ← → / swipe / dots, changes on its own every 8 s until touched. Same card size for every review. One screen. */
  var rsec = $('#testimonials'), RV = window.__STORIES;
  if (rsec && RV && RV.length) {
    rsec.classList.add('m-rvA');
    var rhead = $('.head', rsec), rfoot = $('.pc-foot', rsec), gl = $('.fb-foot a', rsec);
    var rrate = el('p', 'm-rrate', '<b><i aria-hidden="true">★</i> 4.8</b> from 99 Google reviews · Dec 2026');
    rhead.parentNode.insertBefore(rrate, rhead.nextSibling);
    var rcard = el('article', 'm-rcard'); rcard.setAttribute('aria-live', 'polite'); rcard.setAttribute('aria-roledescription', 'review');
    var rnav = el('div', 'm-rnav', '<button type="button" data-rv="-1" aria-label="Previous review">←</button><div class="m-dots"></div><button type="button" class="nx" data-rv="1" aria-label="Next review">→</button>');
    var rdots = dots($('.m-dots', rnav), RV.length);
    var fbEl = $('[data-fb]', rsec); fbEl.parentNode.insertBefore(rcard, fbEl); fbEl.parentNode.insertBefore(rnav, fbEl);
    if (rfoot && gl) { var ga = gl.cloneNode(true); ga.removeAttribute('style'); ga.textContent = 'Read our Google reviews ↗'; rfoot.appendChild(d.createTextNode(' ')); rfoot.appendChild(ga); }
    var resc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var rstars = function (n) { n = Math.max(0, Math.min(5, n | 0)); return '<span class="m-rst" aria-label="' + n + ' out of 5 stars">' + '★'.repeat(n) + '<span>' + '★'.repeat(5 - n) + '</span></span>'; };
    var rat = 0, rheld = false, rtimer = 0, rin = false;
    var rshow = function (i) {
      rat = (i + RV.length) % RV.length; var s = RV[rat];
      rcard.innerHTML = '<span class="m-rqm" aria-hidden="true">“</span><blockquote class="m-rtx">' + resc(s.quote) + '</blockquote>' +
        '<div class="m-rft"><div class="m-rwho"><img class="m-rface" src="' + s.img + '" alt="" width="190" height="190" decoding="async"><div><b>' + resc(s.name) + '</b><small>' + resc(s.programme) + '</small></div></div>' +
        '<div class="m-rg">' + (s.stars ? rstars(s.stars) : '') + '<small>' + (s.source === 'google' ? 'Google · ' + resc(s.when) : 'Student story') + '</small></div></div>';
      setDot(rdots, rat);
    };
    var rstop = function () { rheld = true; clearInterval(rtimer); };
    rnav.addEventListener('click', function (e) { var b = e.target.closest('[data-rv]'); if (b) { rstop(); rshow(rat + +b.getAttribute('data-rv')); } });
    rdots.addEventListener('click', function (e) { var k = $$('i', rdots).indexOf(e.target); if (k > -1) { rstop(); rshow(k); } });
    var rx = null;
    rcard.addEventListener('touchstart', function (e) { rx = e.touches[0].clientX; rstop(); }, { passive: true });
    rcard.addEventListener('touchend', function (e) { if (rx === null) return; var dx = e.changedTouches[0].clientX - rx; rx = null; if (Math.abs(dx) > 50) rshow(rat + (dx < 0 ? 1 : -1)); }, { passive: true });
    if (!reduce && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
      rin = es[0].isIntersecting; clearInterval(rtimer);
      if (rin && !rheld) rtimer = setInterval(function () { rshow(rat + 1); }, 8000);
    }, { threshold: .5 }).observe(rcard);
    rshow(0);
  }

  /* v165 · Our promises = option A "Four envelopes & letter": the four sealed envelopes as a 2×2 grid filling the
   * screen; tapping a seal slides a letter up over the grid with that promise, "× Close" and "Next promise →". */
  var psc = $('#promises'), pseals = psc && $('[data-seals]', psc);
  if (pseals) {
    var pls = $$('.seal', pseals);
    if (pls.length) {
      psc.classList.add('m-prA');
      var plede = $('.head .lede', psc); if (plede) plede.textContent = 'What you can expect from Tutee Connect. Tap a seal to open it.';
      var plet = el('div', 'm-pletter'); plet.setAttribute('role', 'dialog'); plet.setAttribute('aria-modal', 'false'); plet.hidden = true;
      pseals.appendChild(plet);
      var pat = 0, plast = null;
      var pfill = function (i) {
        pat = (i + pls.length) % pls.length; var s = pls[pat];
        plet.setAttribute('aria-label', 'Promise ' + $('.wax', s).textContent + ': ' + $('b', s).textContent);
        plet.innerHTML = '<span class="wax" aria-hidden="true">' + $('.wax', s).textContent + '</span><h3>' + $('b', s).innerHTML + '</h3><p>' + $('.seal-body', s).innerHTML + '</p>' +
          '<div class="m-plnav"><button type="button" class="cl" data-pl="x">× Close</button><button type="button" data-pl="n">Next promise →</button></div>';
        pls.forEach(function (o, k) { o.setAttribute('aria-expanded', k === pat); });
      };
      var popen = function (i) { plast = pls[i]; pfill(i); plet.hidden = false; requestAnimationFrame(function () { plet.classList.add('m-on'); var c = $('[data-pl="x"]', plet); if (c) c.focus({ preventScroll: true }); }); };
      var pclose = function () { plet.classList.remove('m-on'); pls.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); }); setTimeout(function () { if (!plet.classList.contains('m-on')) plet.hidden = true; }, reduce ? 0 : 450); if (plast) plast.focus({ preventScroll: true }); };
      // take the tap before the desktop "open in place" handler (testimonials.js) sees it
      pseals.addEventListener('click', function (e) {
        var s = e.target.closest('.seal'); if (!s || !pseals.contains(s)) return;
        e.stopPropagation(); e.preventDefault(); popen(pls.indexOf(s));
      }, true);
      plet.addEventListener('click', function (e) { var b = e.target.closest('[data-pl]'); if (!b) return; if (b.getAttribute('data-pl') === 'x') pclose(); else pfill(pat + 1); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && plet.classList.contains('m-on')) pclose(); });
    }
  }

  /* v166 · Contact = option A "Card, then flip to form": heading, one short line, Call · Email · WhatsApp buttons,
   * and the free counselling card filling the rest of the screen; tapping it flips it (journeycard.js) into a compact
   * form with the same fields, "Start my Canada journey" and a short privacy line (full text one tap away). */
  var csec2 = $('#contact'), cform = csec2 && $('[data-jc]', csec2);
  if (cform && !cform.classList.contains('jc-inline')) {
    csec2.classList.add('m-ctA');
    var clede = $('.lede', csec2); if (clede) clede.textContent = 'A Tutee Connect counsellor turns everything on this page into a plan for you — free, with no obligation.';
    var clines = $('.contact-lines', csec2);
    var ctel = function (k) { var a = $('a[data-nap="' + k + '"]', clines); return a ? a.getAttribute('href') : '#'; };
    var cmail = $('a[href^="mailto:"]', clines), cwa = $('a[data-nap-wa]', clines);
    var cp = el('div', 'm-cpills',
      '<a data-only="in" href="' + ctel('chennai') + '"><i aria-hidden="true">✆</i>Call</a><a data-only="ae" href="' + ctel('dubai') + '"><i aria-hidden="true">✆</i>Call</a>' +
      '<a href="' + (cmail ? cmail.getAttribute('href') : 'mailto:info@tuteeconnect.com') + '"><i aria-hidden="true">✉</i>Email</a>' +
      '<a class="m-cwa" href="' + (cwa ? cwa.getAttribute('href') : 'https://wa.me/917358364959') + '" target="_blank" rel="noopener"><i aria-hidden="true">●</i>WhatsApp</a>');
    if (clines) clines.parentNode.insertBefore(cp, clines.nextSibling);
    var cfine = $('.fine', cform);
    if (cfine) {
      cfine.id = cfine.id || 'm-cfine-full';
      var cshort = el('p', 'm-cfine', 'A counselling card, not a government document. We use these details only to contact you about studying in Canada. <button type="button" aria-expanded="false" aria-controls="' + cfine.id + '">How we use them</button>');
      cfine.parentNode.insertBefore(cshort, cfine);
      $('button', cshort).addEventListener('click', function () { var on = cform.classList.toggle('m-fine-on'); this.setAttribute('aria-expanded', on); this.textContent = on ? 'Hide details' : 'How we use them'; });
    }
  }

  /* v171 · "Explore universities" banner and "Build my shortlist" strip come back on phones, under the one-screen
   * universities box (they were hidden to keep that box on one screen). */
  var usec2 = $('#universities'), udir = usec2 && $('.dir-cta', usec2);
  if (udir) {
    var uafter = el('div', 'm-u-after'), umini = $('.mini-cta', usec2);
    uafter.appendChild(udir); if (umini) uafter.appendChild(umini);
    usec2.appendChild(uafter);
  }

  /* v171 · Arrows: the arrow inside every round button/circle is drawn as the same SVG (text arrows "→ ↑ ↗ ←" sat
   * off-centre and at different weights, especially on iPhone). Runs again when cards re-render. */
  var ARW = { '→': 'M5 12h14M13 6l6 6-6 6', '↑': 'M12 19V5M6 11l6-6 6 6', '↗': 'M7 17L17 7M9 7h8v8', '←': 'M19 12H5M11 6l-6 6 6 6', '↓': 'M12 5v14M6 13l6 6 6-6' };
  var arrowSel = '.ar:not(.btn .ar), .ht-ar, .m-pc-go i, .m-u-open i, .m-u-more i, .m-fq-open i, .m-jnext i, .m-rnav button, .m-jnav button, .m-pnav button, .wdots button, .m-arw-box, .jc-tap i, .hx-cta i, .hdr-arr, .chkbar i, .m-ltg + .x';
  var svgArrows = function (root) {
    $$(arrowSel, root || d).forEach(function (n) {
      if (n.querySelector('svg') || n.closest('.btn')) return; // .btn arrows are drawn by CSS (royal.css .btn .ar)
      var ch = (n.textContent || '').trim(); if (!ARW[ch]) return;
      n.innerHTML = '<svg class="m-arw" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ARW[ch] + '"/></svg>';
      n.classList.add('m-arwbox');
    });
  };
  svgArrows();
  var aq = 0; new MutationObserver(function () { if (!aq) aq = requestAnimationFrame(function () { aq = 0; svgArrows(); }); }).observe(d.body, { childList: true, subtree: true });

  /* footer: phone layout is CSS only (v146, same as the Germany page footer) */
})();
