/* Tutee AI — floating button (like the Germany page) that opens the page's own "Ask Tutee" chat
 * in a floating window. The chat itself is moved (not copied) into the window, so it keeps its
 * history and answers; closing puts it back in the FAQ section. */
(function () {
  'use strict';
  var ask = document.querySelector('[data-ask]');
  if (!ask) return;

  var mk = document.querySelector('.brand-mark');
  var logo = mk ? mk.getAttribute('src') : './assets/img/tc-mark.webp';
  var box = document.createElement('div');
  box.className = 'tai';
  box.innerHTML =
    '<div class="tai-panel" role="dialog" aria-label="Ask Tutee AI" hidden>' +
      '<button type="button" class="tai-x" aria-label="Close chat">×</button>' +
      '<div class="tai-slot"></div>' +
    '</div>' +
    '<span class="tai-tip" aria-hidden="true">Ask Tutee AI</span>' +
    '<button type="button" class="tai-fab" aria-label="Ask Tutee AI" aria-expanded="false">' +
      '<img src="' + logo + '" alt="" width="96" height="96" decoding="async">' +
    '</button>';
  document.body.appendChild(box);

  var fab = box.querySelector('.tai-fab'), panel = box.querySelector('.tai-panel'), slot = box.querySelector('.tai-slot');
  var home = document.createComment('ask-tutee-home');
  var isOpen = false;

  function nudge() { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }

  function open() {
    if (isOpen) return; isOpen = true;
    ask.parentNode.insertBefore(home, ask);
    slot.appendChild(ask);
    ask.classList.add('in-tai');
    panel.hidden = false; box.classList.add('open');
    fab.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () { panel.classList.add('on'); nudge(); fit(); });
    var inp = ask.querySelector('[data-ask-input]');
    if (inp && matchMedia('(pointer:fine)').matches) setTimeout(function () { inp.focus({ preventScroll: true }); }, 250);
  }
  function close() {
    if (!isOpen) return; isOpen = false;
    panel.classList.remove('on'); box.classList.remove('open');
    fab.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    ask.classList.remove('in-tai');
    if (home.parentNode) { home.parentNode.insertBefore(ask, home); home.parentNode.removeChild(home); }
    nudge();
    fab.focus({ preventScroll: true });
  }

  fab.addEventListener('click', function () { isOpen ? close() : open(); });
  box.querySelector('.tai-x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) close(); });
  // the "Ask Tutee" FAQ link / any link to the chat while it is in the window: just keep the window open
  window.TCAskOpen = open;
  window.TCAskToggle = function () { isOpen ? close() : open(); };

  // phones: while the keyboard is open, keep the chat window inside the visible area above it
  var vv = window.visualViewport;
  function fit() {
    if (!isOpen || !vv || !matchMedia('(max-width:760px)').matches) { panel.style.top = panel.style.bottom = panel.style.height = ''; return; }
    if (vv.height < window.innerHeight - 120) {
      panel.style.top = (vv.offsetTop + 8) + 'px'; panel.style.bottom = 'auto'; panel.style.height = (vv.height - 16) + 'px';
    } else { panel.style.top = panel.style.bottom = panel.style.height = ''; }
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }

  setTimeout(function () { box.classList.add('on'); }, 900);
})();
