/* v175 · Phones open on the dark hero, so the header starts in its dark look (round logo badge, white menu) from the
 * first paint. Without this it showed the white bar for a moment until royal.js ran. Loaded right after <header>. */
(function () {
  if (!window.matchMedia || !matchMedia('(max-width: 760px)').matches || (window.scrollY || 0) > 50) return;
  var h = document.querySelector('[data-hdr]') || document.querySelector('.hdr');
  if (h) h.classList.add('on-dark');
  document.documentElement.classList.add('m145');
})();
