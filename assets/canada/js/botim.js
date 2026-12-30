/* Botim (v181): round button in the bottom-left corner (phones: also first in the bottom bar) and a centred card with
 * the office number, a ready message and "Open Botim". Shown only for an office with a `botim` number in contacts.js
 * (Dubai). Botim has no documented web link that opens a chat with a number, so the card copies the message and the
 * student finds our number in the app. */
(function () {
  'use strict';
  var O = window.TCOffice, D = window.TC_CONTACTS.offices.dubai; if (!O || !D || !D.botim) return;
  var LOGO = './assets/img/logo/botim-192.webp', last = null, timer = 0;
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

  var fab = el('<div class="btm"><button type="button" class="btm-fab" aria-label="Chat with us on Botim" aria-haspopup="dialog"><img src="' + LOGO + '" alt="" width="192" height="192" decoding="async"></button><span class="btm-tip" aria-hidden="true">Chat with us on Botim</span></div>');
  document.body.appendChild(fab);
  var bar = document.querySelector('[data-mbar]'), mini = null;
  if (bar) { mini = el('<button type="button" class="mb-b" aria-label="Chat with us on Botim" aria-haspopup="dialog"><img src="' + LOGO + '" alt="" width="192" height="192" decoding="async"></button>'); bar.insertBefore(mini, bar.firstChild); }

  var card = el('<dialog class="btc" aria-labelledby="btc-t">' +
    '<div class="btc-in"><button type="button" class="btc-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<img class="btc-logo" src="' + LOGO + '" alt="" width="192" height="192">' +
    '<h2 id="btc-t">Chat with us on Botim</h2><p class="btc-s" role="status"></p>' +
    '<div class="btc-r"><div><b>1. Our number</b><strong data-n></strong></div><button type="button" class="btc-c" data-copy="n" aria-label="Copy our number">Copy</button></div>' +
    '<div class="btc-r"><b>2. Your message</b><button type="button" class="btc-c" data-copy="m" aria-label="Copy your message">Copy</button></div>' +
    '<p class="btc-m" data-m tabindex="0"></p>' +
    '<a class="btc-go" href="https://botim.me/" target="_blank" rel="noopener">Open Botim</a></div></dialog>');
  document.body.appendChild(card);
  var say = card.querySelector('.btc-s'), msg = card.querySelector('[data-m]'), num = card.querySelector('[data-n]');
  num.textContent = D.botim;

  function message() {
    var picks = []; try { picks = JSON.parse(localStorage.getItem('tc-shortlist') || '[]'); } catch (e) { /* storage off */ }
    var names = (Array.isArray(picks) ? picks : []).map(function (p) { return typeof p === 'string' ? p : p && (p.name || p.n); }).filter(Boolean);
    var st = document.getElementById('l-state'), live = st && /, UAE$/.test(st.value) ? st.value : 'UAE';
    return 'Hi Tutee Connect Dubai, I’d like to study in Canada and talk to a counsellor.\n\n• Study destination: Canada\n• Shortlisted universities: ' +
      (names.length ? names.join(', ') : 'none yet') + '\n• I live in: ' + live + '\n\nSent from your Canada page (Dubai office)';
  }
  function copy(text) {
    function old() { // browsers without the clipboard API, or when it is refused
      var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
      var f = document.activeElement; card.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* refused */ }
      t.remove(); if (f && f.focus) f.focus({ preventScroll: true }); return ok;
    }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, old);
    return Promise.resolve(old());
  }
  function open(from) {
    last = document.activeElement; msg.textContent = message();
    say.textContent = 'Copy your message, find our number in Botim, then paste it.';
    card.classList.remove('bye');
    if (card.showModal) card.showModal(); else card.setAttribute('open', '');
    card.querySelector('.btc-in').scrollTop = 0; document.documentElement.classList.add('btc-lock');
    copy(msg.textContent).then(function (ok) { if (ok) say.textContent = 'Your message is copied. Find our number in Botim, then paste it.'; });
    O.track('botim_click', { placement: from });
  }
  function done() { clearTimeout(timer); if (card.close) card.close(); else card.removeAttribute('open'); card.classList.remove('bye'); document.documentElement.classList.remove('btc-lock'); if (last && last.focus) last.focus({ preventScroll: true }); }
  function close() {
    if (card.classList.contains('bye')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    card.classList.add('bye'); timer = setTimeout(done, 170);
  }
  fab.querySelector('button').addEventListener('click', function () { open('floating'); });
  if (mini) mini.addEventListener('click', function () { open('bottom_bar'); });
  card.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  card.addEventListener('click', function (e) {
    if (e.target === card || e.target.closest('.btc-x')) return close();
    if (e.target.closest('.btc-go')) return O.track('botim_open');
    var b = e.target.closest('[data-copy]'); if (!b) return;
    copy(b.getAttribute('data-copy') === 'n' ? num.textContent.replace(/\s/g, '') : msg.textContent).then(function (ok) {
      b.textContent = ok ? 'Copied' : 'Select'; b.classList.toggle('ok', ok); clearTimeout(b._t);
      if (!ok) { var r = document.createRange(); r.selectNodeContents(b.getAttribute('data-copy') === 'n' ? num : msg); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      b._t = setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1800);
    });
  });
  // the card's two fonts, before the first tap
  addEventListener('load', function () { setTimeout(function () { if (window.TC_REGION === 'ae' && document.fonts) ['700 22px "Bricolage Grotesque"', '400 15px "Plus Jakarta Sans"', '600 15px "Plus Jakarta Sans"', '700 15px "Plus Jakarta Sans"'].forEach(function (f) { document.fonts.load(f); }); }, 2500); });
})();
