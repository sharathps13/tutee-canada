/* University explorer · shortlist (v173)
 * Every institution row gets a "Shortlist" toggle. Picks are kept on this device (localStorage, up to 12) and shown
 * in a "My shortlist" bar at the bottom; from its panel the student can remove picks or send the whole list to a
 * counsellor — the list goes into the counselling form's enquiry line (royal.js handles a[data-dest]). */
(function () {
  'use strict';
  var list = document.querySelector('[data-d-list]');
  if (!list) return;
  var KEY = 'tc-shortlist', MAX = 12, S = [];
  try { S = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(S)) S = []; } catch (e) { S = []; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: keep it for this visit */ } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var has = function (n) { for (var i = 0; i < S.length; i++) if (S[i].n === n) return i; return -1; };
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>';

  /* toggles on the rows */
  var decorate = function () {
    Array.prototype.forEach.call(list.querySelectorAll('.d-row'), function (row) {
      var enq = row.querySelector('[data-d-enq]'); if (!enq) return;
      var n = enq.getAttribute('data-d-enq'), b = row.querySelector('.sl-add');
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'sl-add'; b.setAttribute('data-sl', n);
        var acts = document.createElement('span'); acts.className = 'sl-acts';
        enq.parentNode.insertBefore(acts, enq); acts.appendChild(b); acts.appendChild(enq);
      }
      var on = has(n) > -1;
      b.setAttribute('aria-pressed', on); b.classList.toggle('on', on);
      b.innerHTML = STAR + '<span>' + (on ? 'Shortlisted' : 'Shortlist') + '</span>';
      b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + n + (on ? ' from' : ' to') + ' my shortlist');
    });
  };
  new MutationObserver(decorate).observe(list, { childList: true });
  decorate();

  /* bottom bar + panel */
  var bar = document.createElement('div'); bar.className = 'sl-bar'; bar.hidden = true;
  bar.innerHTML = '<button type="button" class="sl-open" aria-haspopup="dialog">' + STAR + '<span>My shortlist</span><b data-sl-n>0</b></button>';
  var veil = document.createElement('div'); veil.className = 'sl-veil';
  var panel = document.createElement('div'); panel.className = 'sl-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'My shortlist'); panel.setAttribute('aria-modal', 'true');
  document.body.appendChild(bar); document.body.appendChild(veil); document.body.appendChild(panel);
  var last = null;
  var render = function () {
    bar.hidden = !S.length; bar.querySelector('[data-sl-n]').textContent = S.length;
    var names = S.map(function (x) { return x.n; }).join('; ');
    panel.innerHTML = '<div class="sl-hd"><div><small>Your picks · saved on this device</small><h3>My shortlist <em>' + S.length + '</em></h3></div><button type="button" class="sl-x" aria-label="Close">×</button></div>' +
      (S.length ? '<ol class="sl-list">' + S.map(function (x) { return '<li><span><b>' + esc(x.n) + '</b><small>' + esc(x.l) + '</small></span><button type="button" data-sl-rm="' + esc(x.n) + '" aria-label="Remove ' + esc(x.n) + '">×</button></li>'; }).join('') + '</ol>'
        : '<p class="sl-empty">Tap “Shortlist” on any institution to add it here.</p>') +
      '<p class="sl-note">A counsellor sorts your picks into ambitious, target and safe — and checks each programme’s PGWP eligibility. Up to ' + MAX + ' picks.</p>' +
      '<div class="sl-foot">' + (S.length ? '<a class="btn sm sl-send" href="#contact" data-dest="' + esc(('Canada — shortlist: ' + names).slice(0, 500)) + '">' + (innerWidth < 480 ? 'Send to a counsellor' : 'Send my shortlist to a counsellor') + ' <span class="ar">→</span></a><button type="button" class="tlink sl-clear">Clear all</button>' : '') + '</div>';
    decorate();
  };
  var open = function () { last = document.activeElement; Array.prototype.forEach.call(document.querySelectorAll('.sl-toast'), function (x) { x.remove(); }); render(); panel.classList.add('on'); veil.classList.add('on'); var x = panel.querySelector('.sl-x'); if (x) x.focus({ preventScroll: true }); };
  var close = function () { panel.classList.remove('on'); veil.classList.remove('on'); if (last && last.focus) last.focus({ preventScroll: true }); };
  var toast = function (t) { var el = document.createElement('div'); el.className = 'sl-toast'; el.setAttribute('role', 'status'); el.textContent = t; document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add('on'); }); setTimeout(function () { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 300); }, 1800); };

  list.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sl]'); if (!b) return;
    var n = b.getAttribute('data-sl'), i = has(n);
    if (i > -1) { S.splice(i, 1); toast('Removed from your shortlist'); }
    else {
      if (S.length >= MAX) { toast('Your shortlist is full (' + MAX + '). Remove one to add another.'); return; }
      var row = b.closest('.d-row'), sm = row && row.querySelector('small');
      S.push({ n: n, l: sm ? sm.textContent : '' }); toast('Added to your shortlist');
      bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump');
    }
    save(); render();
  });
  bar.addEventListener('click', function (e) { if (e.target.closest('.sl-open')) open(); });
  veil.addEventListener('click', close);
  panel.addEventListener('click', function (e) {
    if (e.target.closest('.sl-x')) { close(); return; }
    var rm = e.target.closest('[data-sl-rm]'); if (rm) { var i = has(rm.getAttribute('data-sl-rm')); if (i > -1) S.splice(i, 1); save(); render(); if (!S.length) close(); return; }
    if (e.target.closest('.sl-clear')) { S = []; save(); render(); close(); return; }
    if (e.target.closest('.sl-send')) { close(); setTimeout(function () { var n = document.getElementById('l-name'); if (n) n.focus({ preventScroll: true }); }, 900); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('on')) close(); });
  render();
})();
