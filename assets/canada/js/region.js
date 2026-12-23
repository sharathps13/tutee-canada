/* Regional version (v144): UAE visitors see the UAE version of the page, India and the rest of the
 * world see the India version.
 *
 * How the region is decided, first match wins:
 *   1. address /ae (or /ae/)                       → UAE   (shareable UAE address, like the other country pages)
 *   2. ?region=ae | ?region=in                      → that region (testing)
 *   3. "See our UAE / India page" click this session → that region (sessionStorage tc-region-pick)
 *   4. Netlify geolocation from /api/geo            → AE = UAE, anything else = India
 *      (arrives a moment after load; a UAE visitor on "/" gets the address switched to /ae)
 *   5. until /api/geo answers: last answer this browser saw (localStorage tc-region-geo),
 *      else time zone Asia/Dubai → UAE, else India.
 * The page marks <html data-region="in|ae">; CSS shows [data-only="in"] / [data-only="ae"] to match. */
(function () {
  'use strict';
  var d = document.documentElement, path = location.pathname.replace(/\/+$/, '');
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function put(store, k, v) { try { window[store].setItem(k, v); } catch (e) { /* storage off */ } }
  var q = (location.search.match(/[?&]region=(ae|in)\b/) || [])[1];
  var onAe = /\/ae$/.test(path);
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* old browser */ }
  var fixed = onAe ? 'ae' : q || get('sessionStorage', 'tc-region-pick');
  var region = fixed || get('localStorage', 'tc-region-geo') || (tz === 'Asia/Dubai' ? 'ae' : 'in');
  d.setAttribute('data-region', region);
  window.TC_REGION = region;

  var NAP = {
    in: { tel: '+917358364959', show: '+91 73583 64959' },
    ae: { tel: '+971553799068', show: '+971 55 379 9068' }
  };
  var SITES = { // footer country pills: each country's own Tutee Connect page
    sg: 'https://sgtutee.netlify.app/', us: 'https://usatutee.netlify.app/', gb: 'https://uktutee.netlify.app/',
    au: 'https://australiatutee.netlify.app/', nz: 'https://nztutee.netlify.app/', ie: 'https://irelandtutee.netlify.app/',
    de: 'https://tuteegermany.netlify.app/', fr: 'https://francetutee.netlify.app/', fi: 'https://finlandtutee.netlify.app/',
    pl: 'https://polandtutee.netlify.app/', my: 'https://malaysiatutee.netlify.app/', ae: 'https://uaetutee.netlify.app/',
    mu: 'https://mauritiustutee.netlify.app/'
  };

  function apply(r) {
    region = r; window.TC_REGION = r; d.setAttribute('data-region', r);
    var ae = r === 'ae';
    // the main "Call" number follows the region (WhatsApp stays on the India number for both, like the UAE page)
    [].forEach.call(document.querySelectorAll('[data-call-main]'), function (a) {
      var n = NAP[r]; a.href = 'tel:' + n.tel; if (a.hasAttribute('data-call-text')) a.textContent = n.show;
      if (a.hasAttribute('aria-label')) a.setAttribute('aria-label', 'Call ' + n.show);
    });
    // footer country pills: UAE visitors go to each country's /ae page (the UAE site itself has none)
    [].forEach.call(document.querySelectorAll('[data-site]'), function (a) {
      var k = a.getAttribute('data-site'), u = SITES[k]; if (!u) return;
      a.href = ae && k !== 'ae' ? u + 'ae' : u;
    });
    // lead forms: phone code, the region tag the sheet uses, and the state / emirate list order
    [].forEach.call(document.querySelectorAll('form [name=country_code]'), function (s) {
      if (s.getAttribute('data-touched')) return;
      var want = ae ? '+971' : '+91';
      if ([].some.call(s.options, function (o) { return o.value === want; })) { s.value = want; s.dispatchEvent(new Event('change', { bubbles: true })); }
    });
    [].forEach.call(document.querySelectorAll('input[name=region]'), function (i) { i.value = ae ? 'UAE' : 'India'; });
    var st = document.getElementById('l-state');
    if (st) {
      var gIn = st.querySelector('optgroup[label=India]'), gAe = st.querySelector('optgroup[label=UAE]');
      if (gIn && gAe) { if (ae) st.insertBefore(gAe, gIn); else st.insertBefore(gIn, gAe); }
      var first = st.options[0]; if (first && !first.value) first.textContent = ae ? 'Your emirate' : 'Your state';
      var lab = document.querySelector('label[for=l-state]'); if (lab) lab.textContent = ae ? 'Emirate' : 'State';
    }
  }

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(function () {
    apply(region);
    document.querySelectorAll('select[name=country_code]').forEach(function (s) {
      s.addEventListener('change', function (e) { if (e.isTrusted) s.setAttribute('data-touched', '1'); });
    });
    // "See our UAE page" / "See our India page" in the footer
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-region-go]'); if (!a) return;
      var r = a.getAttribute('data-region-go'); put('sessionStorage', 'tc-region-pick', r);
    });
    if (onAe || q) return; // the address decides; no lookup needed
    fetch('/api/geo', { headers: { accept: 'application/json' } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (g) {
        if (!g || !g.country) return;
        var r = g.country === 'AE' ? 'ae' : 'in';
        put('localStorage', 'tc-region-geo', r);
        if (get('sessionStorage', 'tc-region-pick')) return; // the visitor chose a version this session
        if (r !== region) apply(r);
        if (r === 'ae' && !/\/ae$/.test(location.pathname.replace(/\/+$/, ''))) history.replaceState(null, '', '/ae' + location.search + location.hash);
      })
      .catch(function () { /* offline or local preview: keep the guess */ });
  });
})();
