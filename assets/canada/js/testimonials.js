/* Student testimonials as an airport departures board with split-flap letters.
 * Click (or arrow through) a flight to open its "gate" card with the student's story.
 *
 * HOW TO ADD A REAL STORY — only with the student's written consent to their words,
 * name and photo. Replace a `reserved` entry with:
 *   { name: 'First Last', from: 'Chennai', fromCode: 'MAA', to: 'Toronto', toCode: 'YYZ',
 *     programme: 'MSc Computer Science', institution: 'University name', intake: 'Sep 2026',
 *     photo: './assets/img/students/first-last.webp',   // optional
 *     quote: 'The student\'s own words, exactly as approved.' }
 */
(function () {
  'use strict';

  /* Real Google reviews of Tutee Connect (Google Maps, copied word for word on 21 Dec 2026; long reviews
   * are shortened with "…" but never reworded). Route and programme come only from what each reviewer wrote. */
  var GOOGLE = 'https://maps.google.com/?cid=12091049584855982803';
  var STORIES = [
    { name: 'Saigayathri', stars: 4, when: 'a month ago', fromCode: 'TC', from: 'Tutee Connect', to: 'Canada', toCode: 'CAN', prog: 'STUDY PERMIT', programme: 'Canada study permit',
      quote: 'I would like to express my heartfelt gratitude to the entire team for their constant support and guidance throughout my Canada study permit journey. … My sincere appreciation to Karthikeyan for helping me with college selection, the application process, and education loan assistance. … I\'m extremely happy to have received my passport submission request from IRCC, and I\'m grateful to everyone who played a part in making this journey possible.' },
    { name: 'Hariprakash Palanisamy', stars: 5, when: 'a week ago', fromCode: 'TC', from: 'Tutee Connect', to: 'United Kingdom', toCode: 'UK', prog: 'MSC ATM', programme: 'MSc Air Transport Management · Coventry University',
      quote: 'From day one, their team provided dependable, stress-free support and handled every stage of the process seamlessly. … What I appreciate most is that their support did not stop once I received my visa. Even after arriving in the UK, they still answer my calls promptly and continue to guide me whenever I need help.' },
    { name: 'Dhanush Sivakumar', stars: 5, when: '2 months ago', fromCode: 'TC', from: 'Tutee Connect', to: 'United Kingdom', toCode: 'UK', prog: 'MSC MED', programme: 'MSc Medical Imaging · Nottingham Trent University (offer)',
      quote: 'They provided excellent counselling and guidance in choosing the right course and university based on my interests and career plans. Even after receiving the offer, they continued to support me with the next steps and connected me with their bank teams for the education loan process, accommodation and  flight ticket bookings.' },
    { name: 'Navin', stars: 5, when: '2 months ago', fromCode: 'TC', from: 'Tutee Connect', to: 'United Kingdom', toCode: 'UK', prog: 'CARDIFF', programme: 'Cardiff University',
      quote: 'What truly sets Tutee Connect apart is how far they go for their students. They didn\'t just stop at getting me admitted and securing my visa; they helped me lock down my accommodation, book my flight tickets, and even arranged a SIM card so I was connected the moment I landed.' },
    { name: 'Baktho', stars: 5, when: '3 weeks ago', fromCode: 'TC', from: 'Tutee Connect', to: 'United Kingdom', toCode: 'UK', prog: 'RUSSELL', programme: 'Russell Group university',
      quote: 'Unlike other consultancies tutee does not have country and uniwise restrictions. … they even had their members conduct mock interviews for any visa related interviews that might happen. … From the start of it all till i got my visa and even further beyond, tutee was absolutely worth the investment for me.' }
  ];
  window.__STORIES = STORIES; // phones (mobile.js v164) build the one-card layout from these
  var RESERVED = 'This seat is reserved for a Tutee Connect student now studying in Canada. Their story boards here only once they approve every word.';

  /* sealed promises below the board */
  document.querySelectorAll('[data-seals] .seal').forEach(function (s) {
    s.addEventListener('click', function () {
      var open = s.getAttribute('aria-expanded') !== 'true';
      s.setAttribute('aria-expanded', open); s.classList.toggle('open', open);
    });
  });

  var root = document.querySelector('[data-fb]');
  if (!root || !STORIES.length) return;
  var rowsEl = root.querySelector('[data-fb-rows]'), gate = root.querySelector('[data-fb-gate]'), q = root.querySelector('[data-fb-q]');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·', cur = -1, typer = 0, auto = 0, interacted = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function plain(s) { return String(s || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function cells(text, len) { text = plain(text).slice(0, len); while (text.length < len) text += ' '; return text.split('').map(function (c) { return '<b data-c="' + esc(c) + '"> </b>'; }).join(''); }

  rowsEl.innerHTML = STORIES.map(function (s, i) {
    var r = !!s.reserved;
    return '<button type="button" class="fb-row' + (r ? ' reserved' : '') + '" role="listitem" data-i="' + i + '" aria-label="' + esc(s.from) + ' to ' + esc(s.to) + (r ? ', reserved' : ', ' + esc(s.name)) + '">' +
      '<span class="fb-c">' + cells(s.fromCode, 3) + '</span>' +
      '<span class="fb-c">' + cells(s.toCode, 3) + '</span>' +
      '<span class="fb-c">' + cells(r ? 'YOU' : s.name.split(' ')[0], 6) + '</span>' +
      '<span class="fb-c hide-s">' + cells(s.prog, 8) + '</span>' +
      '<span class="fb-st"><i></i>' + (r ? 'Open seat' : '★ ' + s.stars + '.0') + '</span></button>';
  }).join('');
  var rows = rowsEl.querySelectorAll('.fb-row');

  /* Split-flap: each tile cycles through letters before landing on its own. One shared
   * animation loop updates every spinning tile in the same frame (no per-tile timers and no
   * forced reflows); each flip is a short Web Animations API animation. */
  var spinning = [], spinRaf = 0, FLIP = [{ transform: 'rotateX(-80deg)', filter: 'brightness(1.6)' }, { transform: 'none', filter: 'none' }];
  function flipTile(t) { if (t.animate) t.animate(FLIP, { duration: 120, easing: 'ease-in' }); }
  function spinLoop(now) {
    spinRaf = 0;
    for (var i = spinning.length - 1; i >= 0; i--) {
      var s = spinning[i]; if (now < s.next) continue;
      flipTile(s.t);
      if (s.n < s.spins) { s.t.textContent = CH[Math.floor(Math.random() * CH.length)]; s.n++; s.next = now + 55; }
      else { s.t.textContent = s.target; spinning.splice(i, 1); }
    }
    if (spinning.length) spinRaf = requestAnimationFrame(spinLoop);
  }
  function flap(row, delay) {
    var now = performance.now();
    row.querySelectorAll('b[data-c]').forEach(function (t, k) {
      var target = t.getAttribute('data-c');
      if (reduce) { t.textContent = target; return; }
      spinning = spinning.filter(function (s) { return s.t !== t; });
      spinning.push({ t: t, target: target, spins: 4 + Math.floor(Math.random() * 6), n: 0, next: now + delay + k * 22 });
    });
    if (!spinRaf && spinning.length) spinRaf = requestAnimationFrame(spinLoop);
  }

  /* Gate details: filled straight away for the first flight so the board never changes height. */
  function details(i) {
    var s = STORIES[i], r = !!s.reserved;
    gate.classList.toggle('reserved', r);
    root.querySelector('[data-fb-gate-no]').textContent = 'Gate ' + (i < 9 ? '0' : '') + (i + 1);
    root.querySelector('[data-fb-route]').innerHTML = '<div><b>' + esc(s.fromCode) + '</b><small>' + esc(s.from) + '</small></div><i aria-hidden="true"><span>✈</span></i><div><b>' + esc(s.toCode) + '</b><small>' + esc(s.to) + '</small></div>';
    var av = root.querySelector('[data-fb-av]');
    av.innerHTML = r ? '?' : esc(s.name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase());
    root.querySelector('[data-fb-name]').textContent = r ? 'This seat could be yours' : s.name;
    root.querySelector('[data-fb-meta]').textContent = r ? s.pl + ' · ' + s.to + ' · Sep 2027 intake' : [s.programme, 'Google review · ' + s.when].filter(Boolean).join(' · ');
    root.querySelector('[data-fb-stamp]').innerHTML = r ? 'Seat open' : '<a href="' + GOOGLE + '" target="_blank" rel="noopener" style="color:inherit">' + '★★★★★'.slice(0, s.stars) + ' Google</a>';
  }
  details(0);
  function open(i) {
    if (i === cur) return; cur = i; var s = STORIES[i], r = !!s.reserved;
    rows.forEach(function (row, k) { row.classList.toggle('on', k === i); row.setAttribute('aria-pressed', k === i); });
    gate.classList.remove('swap'); void gate.offsetWidth; gate.classList.add('swap');
    details(i);
    var text = r ? 'Fly from ' + s.from + ' to ' + s.to + ' for ' + s.pl + '. Seats for the September 2027 intake are open now — book a free counselling call and your story could board here next.' : s.quote; clearTimeout(typer);
    if (reduce) { q.textContent = text; return; }
    q.textContent = ''; q.classList.remove('done'); var k = 0;
    (function t() { k += 2; q.textContent = text.slice(0, k); if (k < text.length) typer = setTimeout(t, 15); else q.classList.add('done'); })();
  }
  function stop() { interacted = true; clearInterval(auto); }
  rows.forEach(function (row, i) {
    row.addEventListener('click', function () { stop(); open(i); });
    row.addEventListener('mouseenter', function () { if (!reduce) flap(row, 0); });
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); stop(); open((cur + 1) % rows.length); rows[cur].focus(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); stop(); open((cur - 1 + rows.length) % rows.length); rows[cur].focus(); }
  });

  /* Live clock in the board's corner (visitor's local time). */
  var clock = root.querySelector('[data-fb-clock]');
  function tick() { var d = new Date(); clock.textContent = ('0' + d.getHours()).slice(-2) + (d.getSeconds() % 2 ? ' ' : ':') + ('0' + d.getMinutes()).slice(-2); }
  tick(); setInterval(tick, 1000);

  /* When the board comes into view: flap every row in, then cycle the flights. */
  var started = false;
  function start() {
    if (started) return; started = true;
    rows.forEach(function (row, i) { flap(row, i * 160); });
    setTimeout(function () { open(0); }, reduce ? 0 : 900);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      clearInterval(auto);
      if (en[0].isIntersecting) {
        start();
        if (!interacted && !reduce) auto = setInterval(function () { open((cur + 1) % rows.length); flap(rows[cur], 0); }, 9000);
      }
    }, { threshold: .3 }).observe(root);
  } else start();
  root.addEventListener('pointerenter', function () { clearInterval(auto); });
})();
