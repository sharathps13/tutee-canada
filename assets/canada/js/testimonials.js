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

  /* v176 · Seven student stories supplied by Tutee Connect (28 Dec 2026).
   * source 'google' = copied word for word from the Google Business Profile (shortened with "…", never reworded);
   * source 'direct' = the student's feedback given straight to Tutee Connect — never label these as Google reviews.
   * stars = the rating the student gave (5 for the direct ones, confirmed by Tutee Connect on 28 Dec 2026; Saigayathri's
   * public Google rating is 4, Esmiralda's and Fouzia's 5). Leave stars out for a student who gave no rating: the board then says "Story".
   * The portraits are illustrations, not photos of the students (the page says so under the reviews). */
  var GOOGLE = 'https://maps.google.com/?cid=12091049584855982803';
  var STORIES = [
    { name: 'Saigayathri', source: 'google', stars: 4, when: 'a month ago', img: './assets/img/students/saigayathri-portrait.webp', fromCode: 'TC', from: 'Tutee Connect', to: 'Canada', toCode: 'CAN', prog: 'PERMIT', programme: 'Canada study permit',
      quote: 'I would like to express my heartfelt gratitude to the entire team for their constant support and guidance throughout my Canada study permit journey. … My sincere appreciation to Karthikeyan for helping me with college selection, the application process, and education loan assistance. … I\'m extremely happy to have received my passport submission request from IRCC, and I\'m grateful to everyone who played a part in making this journey possible.' },
    { name: 'Jude Morris', source: 'direct', stars: 5, img: './assets/img/students/jude-morris-portrait.webp', fromCode: 'TC', from: 'Tutee Connect', to: 'Vancouver, Canada', toCode: 'CAN', prog: 'LEADERSHIP', programme: 'MA in Leadership (Healthcare), Vancouver',
      quote: 'Having already completed my master\'s in the UK, pursuing another master\'s in Canada was quite challenging. The Tutee Connect team understood my situation and handled my application with great care. A special thanks to Sasi Kumar, Kaniska and Rojashree for their constant support. I\'m genuinely grateful to the entire team for helping me prepare for my next chapter in Vancouver.' },
    { name: 'Esmiralda Ann Clement', source: 'google', stars: 5, when: 'a year ago', img: './assets/img/students/esmiralda-clement-portrait.webp', fromCode: 'TC', from: 'Tutee Connect', to: 'Vancouver, Canada', toCode: 'CAN', prog: 'UNIVERSITY', programme: 'University application, Vancouver',
      quote: 'I\'m so grateful to this amazing team for helping me with my university application to Vancouver, Canada, and making my profile strong for the visa. At 35, I knew it wouldn\'t be easy, but with their guidance and effort, my application was successful. A very special thanks to Sasi Kumar (Manager), who was so patient with me at every stage. … This team truly cares, and I couldn\'t have done it without them!' },
    { name: 'Fouzia Niwas', source: 'google', stars: 5, when: '2 years ago', img: './assets/img/students/fouzia-niwas-portrait.webp', fromCode: 'TC', from: 'Tutee Connect', to: 'Canada', toCode: 'CAN', prog: 'STUDY', programme: 'Study in Canada',
      quote: 'Thanks to Mr Karthik and Mr Sasi for guiding me and supporting me in all my endeavors. … There is a magic in Mr Karthik words because I was the person with full of negativity who changes all things in positive. And today am in Canada and very happy to inform in public. They have helped me a lot … and they are the stepping stones for success in every student dreaming abroad. Thank you once again guys.' },
    { name: 'Aditya', source: 'direct', stars: 5, img: './assets/img/students/aditya.webp', fromCode: 'TC', from: 'Tutee Connect', to: 'Canada', toCode: 'CAN', prog: 'DATA SCI', programme: 'Master\'s in Data Science, Canada',
      quote: 'Initially, I was very confused about choosing the right university in Canada. What I liked about Tutee Connect was that they took the time to understand my academic background and career interests before suggesting programmes. The team was friendly, patient and always ready to clear my doubts. I really appreciated their personalised approach.' },
    { name: 'Nandhini', source: 'direct', stars: 5, img: './assets/img/students/nandhini.webp', fromCode: 'TC', from: 'Tutee Connect', to: 'Canada', toCode: 'CAN', prog: 'BUSINESS', programme: 'Postgraduate studies in Business Management, Canada',
      quote: 'My biggest concern about studying in Canada was arranging the finances. The Tutee Connect team patiently explained the education loan process and available funding options. They made everything much easier to understand. I\'m really thankful for their guidance and the way they addressed my concerns without putting any pressure on me.' },
    { name: 'Rahul', source: 'direct', stars: 5, img: './assets/img/students/rahul.webp', fromCode: 'TC', from: 'Tutee Connect', to: 'Canada', toCode: 'CAN', prog: 'COMP SCI', programme: 'Master\'s in Computer Science, Canada',
      quote: 'Planning to study abroad for the first time was quite overwhelming for me. Tutee Connect helped me understand everything from university applications and documentation to study permit preparation and accommodation. I particularly liked how approachable the team was throughout the process. I\'m really grateful for their time, patience and guidance.' }
  ];
  window.__STORIES = STORIES; // mobile.js v177 sizes the phone text to the longest story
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
      '<img class="fb-face" src="' + s.img + '" alt="" width="190" height="190" loading="lazy" decoding="async">' +
      '<span class="fb-c">' + cells(s.toCode, 3) + '</span>' +
      '<span class="fb-c">' + cells(r ? 'YOU' : s.name.split(' ')[0], 11) + '</span>' +
      '<span class="fb-c hide-s">' + cells(s.prog, 10) + '</span>' +
      '<span class="fb-st"><i></i>' + (r ? 'Open seat' : s.stars ? '★ ' + s.stars + '.0' : 'Story') + '</span></button>';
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
    av.innerHTML = r ? '?' : '<img src="' + s.img + '" alt="" width="190" height="190">';
    root.querySelector('[data-fb-name]').textContent = r ? 'This seat could be yours' : s.name;
    root.querySelector('[data-fb-meta]').textContent = r ? s.pl + ' · ' + s.to + ' · Sep 2027 intake' : [s.programme, s.source === 'google' ? 'Google review · ' + s.when : 'Shared with Tutee Connect'].filter(Boolean).join('\n');
    root.querySelector('[data-fb-stamp]').innerHTML = r ? 'Seat open' : (s.stars ? '★★★★★'.slice(0, s.stars) + ' ' : '') + (s.source === 'google' ? '<a href="' + GOOGLE + '" target="_blank" rel="noopener" style="color:inherit">Google</a>' : 'Student story');
  }
  details(0);
  /* v176: keep the quote box as tall as the longest story, so the card never grows or shrinks while it types */
  function reserve() {
    if (!q.clientWidth) return;
    var g = q.cloneNode(false), h = 0; g.removeAttribute('data-fb-q'); g.classList.add('done');
    g.style.cssText = 'position:absolute;visibility:hidden;min-height:0;box-sizing:border-box;left:0;top:0;width:' + q.offsetWidth + 'px'; gate.appendChild(g);
    STORIES.forEach(function (s) { g.textContent = s.quote || ''; h = Math.max(h, g.offsetHeight); });
    g.remove(); q.style.minHeight = h + 'px';
  }
  reserve(); addEventListener('resize', reserve); if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
  function open(i) {
    if (i === cur) return; cur = i; var s = STORIES[i], r = !!s.reserved;
    rows.forEach(function (row, k) { row.classList.toggle('on', k === i); row.setAttribute('aria-pressed', k === i); });
    gate.classList.remove('swap'); void gate.offsetWidth; gate.classList.add('swap');
    details(i);
    if (!reduce && innerWidth <= 760) flap(rows[i], 0); // phones show only the chosen flight's letters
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
