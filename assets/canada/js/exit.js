/* Exit-intent box (royal.css v141).
 * Browsers never let a page restyle or replace their own "Leave site?" dialog (beforeunload), so this
 * box appears just BEFORE the visitor leaves instead:
 *   desktop — the pointer heads out through the top of the window (towards the tab bar / close button)
 *   phones  — a quick scroll back up after reading a good part of the page
 * Shown at most once per visit, never after an enquiry is sent, never while the form is in use. */
(function () {
  'use strict';
  var box = document.querySelector('[data-xit]'); if (!box) return;
  var KEY = 'tc-xit-seen', t0 = Date.now(), last = null, shown = false;
  function seen() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return shown; } }
  function mark() { shown = true; try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }
  function sent() { var ok = document.querySelector('#counselling-form [data-ok]'); return ok && ok.classList.contains('show'); }
  function busy() { var a = document.activeElement; return a && a.closest && a.closest('form, [data-qz].open, .drawer.open'); }
  function show() {
    if (shown || seen() || sent() || busy() || Date.now() - t0 < 5000) return;
    if (document.querySelector('[data-qz].open, .drawer.open')) return;
    mark(); last = document.activeElement; box.hidden = false;
    requestAnimationFrame(function () { box.classList.add('on'); });
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { var c = box.querySelector('.xit-card'); if (c) c.focus({ preventScroll: true }); }, 60);
  }
  function hide() {
    box.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(function () { box.hidden = true; }, 260);
    if (last && last.focus) last.focus({ preventScroll: true });
  }
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.closest('[data-xit-close]')) return hide();
    if (e.target.closest('[data-xit-go]')) { last = null; hide(); }  // the site's own anchor handler scrolls to the form
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') return hide();
    if (e.key !== 'Tab') return;
    var f = box.querySelectorAll('a,button'), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  // desktop: pointer leaves through the top edge
  if (matchMedia('(pointer:fine)').matches) {
    document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 8) show(); });
  } else {
    // touch: fast upward scroll after reading at least 40% of the page and 20 s on it
    var y0 = scrollY, ts = performance.now(), max = 0;
    addEventListener('scroll', function () {
      var y = scrollY, now = performance.now(), h = document.documentElement.scrollHeight - innerHeight;
      max = Math.max(max, h > 0 ? y / h : 0);
      if (now - ts > 180) {
        var v = (y0 - y) / (now - ts); // px per ms, positive = upwards
        if (v > 2.2 && max > .4 && now > 20000 && y > innerHeight) show();
        y0 = y; ts = now;
      }
    }, { passive: true });
  }
})();

/* Footer (v141): the flight rail fades out while the light footer is on screen, so it never sits on the contact cards. */
(function () {
  var f = document.getElementById('site-footer'); if (!f || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { document.documentElement.classList.toggle('at-footer', es[0].isIntersecting); }, { threshold: .15 }).observe(f);
})();
