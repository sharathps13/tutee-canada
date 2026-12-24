/* Phone layouts (v145) — the designs picked from the "Canada phone layouts" options page:
 *   1B hero full-screen photo · 2B trust 2×2 · 4C → v153 news lead story + wire (one screen) · 5B city postcards + slide-up dossier
 *   5B → v150 postcard deck (one screen) · 6A → v154 universities map & list (one screen) · 7A pathway one question at a time · 8A callback (tighter)
 *   9C → v158 admissions two swipe cards (one screen) · 10B → v160 journey stepper & detail · 11A work figures (unchanged) · 13B permit vertical steps
 *   14B careers swipe cards · 15A family accordion · 16A seasons (unchanged) · 17A FAQ chat first
 *   18C one review with arrows · 20A card first (unchanged) · footer: Germany design (v146)
 * Sections 3 and 19 keep their earlier design; 12 (scholarships) → v160 roman-numeral tabs. Phones only (≤760px); tablet and desktop are untouched.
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

  /* v150 · Destinations = "B · Postcard deck": the section fits one screen; one postcard per city (all 8), swiped
   * sideways; tapping a postcard opens the same dossier sheet. Cities without a photo show a close-up of the map. */
  var dsec = $('#destinations'), CI = window.__CITIES || [];
  if (dsec && dos && CI.length && window.__selectCity) {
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
    uwrap.appendChild(ucue); uwrap.appendChild(uopen); uwrap.appendChild(umore);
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
      jcard.innerHTML = '<span class="m-jbig" aria-hidden="true">' + $('.n', li).textContent + '</span><span class="m-jof">Stage ' + $('.n', li).textContent + ' of 0' + jn + '</span><h3>' + $('h3', li).innerHTML + '</h3><p>' + $('p', li).innerHTML + '</p><div class="m-jsp"></div>' + $('.jr-tags', li).outerHTML;
      $$('button', jbar).forEach(function (b, k) { b.className = k < jat ? 'done' : (k === jat ? 'on' : ''); b.setAttribute('aria-current', k === jat ? 'step' : 'false'); });
      jfill.style.width = 'calc((100% - 30px) * ' + (jat / (jn - 1)) + ')';
      $('small', jnav).textContent = jat < jn - 1 ? 'Next: ' + $('h3', jsteps[jat + 1]).textContent : 'Your new chapter begins';
      $('[data-jb="-1"]', jnav).disabled = jat === 0; $('[data-jb="1"]', jnav).disabled = jat === jn - 1;
    };
    jbar.addEventListener('click', function (e) { var b = e.target.closest('[data-j]'); if (b) jshow(+b.getAttribute('data-j')); });
    jnav.addEventListener('click', function (e) { var b = e.target.closest('[data-jb]'); if (b) jshow(jat + +b.getAttribute('data-jb')); });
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
    };
    stabs.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) sshow(+b.getAttribute('data-s')); });
    sshow(0);
  }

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
