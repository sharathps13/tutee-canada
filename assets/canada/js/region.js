/* Region and office (v179). One setting decides everything a visitor sees and where their enquiry goes:
 *   in → Chennai office, +91      ae → Dubai office, +971        (numbers and hours: contacts.js)
 *
 * How the region is decided, first match wins:
 *   1. address /in or /uae (v193)                  → that office. Netlify sends "/" there by country (_redirects):
 *                                                    UAE visitors → /uae, everyone else → /in, ad tags kept
 *   2. ?region=ae | ?region=in                     → that region (on /in or /uae it opens the other page)
 * The rest only matters on pages without a region in the address (university explorer, preview files):
 *   3. ad click (gclid, utm_…) without a region    → India
 *   4. "See our UAE / India page" click this session (sessionStorage tc-region-pick)
 *   5. Netlify geolocation from /api/geo           → AE = UAE, anything else = India
 *   6. until /api/geo answers: last answer this browser saw, else time zone Asia/Dubai → UAE, else India.
 *
 * The student's own phone country code never changes the office.
 * Marks <html data-region="in|ae">; CSS shows [data-only="in"] / [data-only="ae"] to match.
 *   a[data-wa="placement"]  WhatsApp link of the office, message filled in      a[data-call-main]  call link of the office
 *   [data-office="city|phone|hours|callback-hours"]  text      select[data-slots]  callback slots of the office */
(function () {
  'use strict';
  var d = document.documentElement, OFF = window.TC_CONTACTS.offices, path = location.pathname.replace(/\/+$/, '');
  var KEYS = { ae: 'dubai', in: 'chennai' };
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function put(store, k, v) { try { window[store].setItem(k, v); } catch (e) { /* storage off */ } }

  /* ------------------------------------------------------------ campaign tags */
  var TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid', 'gbraid', 'wbraid', 'gad_source', 'gad_campaignid'];
  var qs = new URLSearchParams(location.search), found = [];
  TAGS.forEach(function (k) {
    var v = (qs.get(k) || '').replace(/[^\w .,|:+~\-]/g, '').trim().slice(0, 160);
    if (v && !/@|%40/i.test(qs.get(k))) found.push(k + '=' + v); // anything holding an email address is dropped
  });
  var campaign = found.join(' | ').slice(0, 900);
  if (campaign) put('sessionStorage', 'tc-campaign', campaign); else campaign = get('sessionStorage', 'tc-campaign') || '';

  /* ------------------------------------------------------------ region */
  var q = (qs.get('region') || '').toLowerCase(); if (q !== 'ae' && q !== 'in') q = '';
  var web = /^http/.test(location.protocol), HOME = { in: '/in', ae: '/uae' };
  var at = /^\/(uae|ae)(\/|$)|\/canada-uae(\.html)?$/.test(path) ? 'ae' : /^\/in(\/|$)|\/canada-india(\.html)?$/.test(path) ? 'in' : '';
  if (web && at && q && q !== at) { // e.g. /in?region=ae: open the UAE page, keep every other parameter
    qs.delete('region'); at = q;
    location.replace(HOME[q] + (String(qs) ? '?' + qs : '') + location.hash);
  }
  var fromLink = at || q || (found.length ? 'in' : '');
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* old browser */ }
  var fixed = fromLink || get('sessionStorage', 'tc-region-pick');
  var region = fixed || get('localStorage', 'tc-region-geo') || (tz === 'Asia/Dubai' ? 'ae' : 'in');
  if (region !== 'ae') region = 'in';
  d.setAttribute('data-region', region);
  window.TC_REGION = region;

  function office() { return OFF[KEYS[region]]; }
  function waUrl() {
    var o = office();
    return 'https://wa.me/' + o.whatsapp + '?text=' + encodeURIComponent('Hi Tutee Connect ' + o.city + ', I’m interested in studying in Canada. Could you help me check my options?');
  }
  function tel() { return 'tel:' + office().phone.replace(/[^+\d]/g, ''); }
  function days() { var x = office().weeklyDayOff; return ', six days a week' + (x ? ', closed on ' + x : ''); }
  function hours() { var o = office(); return o.hours + ' ' + o.zone + days(); }
  function callbackHours() { var o = office(); return o.callbackHours + ' ' + o.zone + days(); }

  /* ------------------------------------------------------------ measurement
   * Clicks and successful forms are different events. Never put names, numbers or emails in here. */
  function track(event, extra) {
    var e = { event: event, office: office().city, destination: 'Canada' };
    Object.keys(extra || {}).forEach(function (k) { e[k] = extra[k]; });
    (window.dataLayer = window.dataLayer || []).push(e);
  }

  var SITES = { // footer country pills: [India page, UAE page] of each country, checked live 31 Dec 2026
    sg: ['https://sgtutee.netlify.app/', 'uae'], us: ['https://usatutee.netlify.app/', 'ae'], nz: ['https://nztutee.netlify.app/', 'uae'],
    ie: ['https://irelandtutee.netlify.app/', 'uae'], de: ['https://tuteegermany.netlify.app/', 'uae'], fr: ['https://francetutee.netlify.app/', 'uae'],
    fi: ['https://finlandtutee.netlify.app/', 'uae'], pl: ['https://polandtutee.netlify.app/', 'uae'],
    au: ['https://australiatutee.netlify.app/', ''], my: ['https://malaysiatutee.netlify.app/', ''], mu: ['https://mauritiustutee.netlify.app/', ''], // no UAE page yet
    ae: ['https://uaetutee.netlify.app/', '']
  };
  function site(k, ae) { return k === 'gb' ? 'https://uk.tuteeconnect.com/' + (ae ? 'uae' : 'in') : SITES[k] && SITES[k][0] + (ae ? SITES[k][1] : ''); }
  function each(sel, fn) { [].forEach.call(document.querySelectorAll(sel), fn); }
  var ours = false; // true while this script changes a phone code itself

  function phoneDefault(s) {
    if (s.getAttribute('data-touched')) return; // the student chose a code: keep it
    var want = office().phoneCode;
    if ([].some.call(s.options, function (o) { return o.value === want; })) { ours = true; s.value = want; s.dispatchEvent(new Event('change', { bubbles: true })); ours = false; }
  }
  function slots(s) {
    var o = office(), old = s.value;
    s.innerHTML = '<option value="">Any time</option>' + o.callbackSlots.map(function (t) { return '<option value="' + t + ' ' + o.zone + '">' + t + ' ' + o.zone + '</option>'; }).join('');
    s.value = old; if (s.selectedIndex < 0) s.selectedIndex = 0;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function wa(a) {
    a.href = waUrl();
    if (a.hasAttribute('aria-label')) a.setAttribute('aria-label', 'Message our expert counsellor on WhatsApp');
  }

  function apply(r) {
    region = r; window.TC_REGION = r; d.setAttribute('data-region', r);
    var ae = r === 'ae', o = office();
    each('a[data-wa]', wa);
    each('a[data-call-main]', function (a) {
      a.href = tel(); if (a.hasAttribute('data-call-text')) a.textContent = o.phone;
      if (a.hasAttribute('aria-label')) a.setAttribute('aria-label', 'Call our ' + o.city + ' office, ' + o.phone);
    });
    each('[data-office]', function (n) {
      var k = n.getAttribute('data-office');
      n.textContent = k === 'hours' ? hours() : k === 'callback-hours' ? callbackHours() : o[k] || '';
    });
    each('[data-site]', function (a) { var u = site(a.getAttribute('data-site'), ae); if (u) a.href = u; });
    // our own pages keep the region, so moving to the university explorer and back never changes the office
    if (web) each('a[href*="index.html"]', function (a) { // explorer → /in or /uae
      var m = a.getAttribute('href').match(/^\.?\/?index\.html(#.*)?$/); if (m) { a.setAttribute('data-home', m[1] || ''); }
    });
    if (web) each('a[data-home]', function (a) { a.setAttribute('href', HOME[r] + a.getAttribute('data-home')); });
    if (ae || fixed) each('a[href*="explore-universities.html"]', function (a) {
      var m = a.getAttribute('href').match(/^((?:https:\/\/canadatutee\.netlify\.app)?\.?\/?explore-universities\.html)(?:\?[^#]*)?(#.*)?$/);
      if (m) a.setAttribute('href', (web ? '/explore-universities.html' : m[1]) + '?region=' + r + (m[2] || ''));
    });
    // forms: phone code, callback slots, the tags the sheet uses, and the state / emirate list order
    each('form [name=country_code]', phoneDefault);
    each('select[data-slots]', slots);
    each('form[data-lead-form]', reach);
    each('input[name=region]', function (i) { i.value = o.leadRegion; });
    var st = document.getElementById('l-state');
    if (st) {
      var gIn = st.querySelector('optgroup[label=India]'), gAe = st.querySelector('optgroup[label=UAE]');
      if (gIn && gAe) { if (ae) st.insertBefore(gAe, gIn); else st.insertBefore(gIn, gAe); }
      var first = st.options[0]; if (first && !first.value) first.textContent = ae ? 'Your emirate' : 'Your state';
      var lab = document.querySelector('label[for=l-state]'); if (lab) lab.textContent = ae ? 'Emirate' : 'State';
    }
  }

  /* "How should our counsellor reach you?" — the call time is asked only for a direct call; Botim is a UAE choice */
  function reach(form) {
    var box = form.querySelector('[data-reach]'); if (!box) return;
    var c = box.querySelector('input:checked');
    if (c && c.value === 'Botim' && region !== 'ae') { c.checked = false; c = null; }
    var call = !!c && c.value === 'Phone call', t = form.querySelector('[data-reach-time]'), u = form.querySelector('[data-reach-uni]'), s = t && t.querySelector('select');
    if (t) t.hidden = !call; if (u) u.classList.toggle('wide', !call); // time and university share one row, so the card keeps its height
    if (!call && s && s.value) { s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); }
  }

  /* ------------------------------------------------------------ shared by both forms (royal.js, lux.js) */
  window.TCOffice = {
    get: office, waUrl: waUrl, track: track,
    /** Fields every enquiry carries, whichever form it came from. */
    lead: function () { var o = office(); return { country: 'Canada', office: o.city, region: o.leadRegion, campaign: campaign }; },
    /** POST to /api/enquiry. Resolves only when the server confirms it saved or emailed the enquiry. */
    send: function (data) {
      var ctl = window.AbortController ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 30000);
      return fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ctl ? ctl.signal : undefined })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (res) {
            if (r.ok && res && res.success === true) return res;
            var e = new Error('refused'); e.say = r.status === 400 && res && res.message; throw e;
          });
        })
        .then(function (res) { clearTimeout(t); return res; }, function (e) { clearTimeout(t); throw e; });
    },
    thanks: function (method, time) {
      var o = office(), how = { 'Phone call': 'call you', WhatsApp: 'message you on WhatsApp', Botim: 'message you on Botim', Email: 'email you' }[method] || 'contact you';
      return 'Thank you — your Canada enquiry has reached our ' + o.city + ' team. A counsellor will ' + how + '.' +
        (time ? ' You asked for ' + time + '.' : '') + ' ' + (method === 'Phone call' ? 'Calling hours: ' + callbackHours() : 'Contact hours: ' + hours()) + '.';
    },
    /** Error text plus the office's WhatsApp link; the form itself is left exactly as the student filled it in. */
    failed: function (box, e) {
      box.textContent = (e && e.say) || 'Sorry, your enquiry was not sent. Your details are still in the form, so you can try again, or ';
      if (e && e.say) return;
      var a = document.createElement('a'); a.setAttribute('data-wa', 'form_error'); a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'color:inherit;font-weight:700;text-decoration:underline';
      a.textContent = 'message our expert counsellor on WhatsApp'; wa(a); box.appendChild(a); box.appendChild(document.createTextNode('.'));
    }
  };

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(function () {
    apply(region);
    document.addEventListener('change', function (e) {
      if (!ours && e.target.name === 'country_code') e.target.setAttribute('data-touched', '1');
      if (e.target.name === 'contact_method' && e.target.form) reach(e.target.form);
    }, true);
    // a cleared form goes back to the office's phone code, not to +91
    document.addEventListener('reset', function (e) {
      var s = e.target.querySelector && e.target.querySelector('[name=country_code]');
      if (s) setTimeout(function () { s.removeAttribute('data-touched'); phoneDefault(s); reach(e.target); }, 0);
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      var a = e.target.closest('a[data-wa]');
      if (a) { wa(a); track('whatsapp_click', { placement: a.getAttribute('data-wa') }); return; }
      if (e.target.closest('a[href^="tel:"]')) { track('phone_click'); return; }
      var g = e.target.closest('[data-region-go]'); // "See our UAE page" / "See our India page" in the footer
      if (!g) return;
      var to = g.getAttribute('data-region-go'); put('sessionStorage', 'tc-region-pick', to);
      // page opened as a file on a computer (preview): there is no /uae address, so switch the version in place
      if (location.protocol === 'file:') { e.preventDefault(); fixed = to; apply(to); window.scrollTo(0, 0); }
    }, true);
    if (fromLink) return; // the link decides; no lookup needed
    fetch('/api/geo', { headers: { accept: 'application/json' } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (g) {
        if (!g || !g.country) return;
        var r = g.country === 'AE' ? 'ae' : 'in';
        put('localStorage', 'tc-region-geo', r);
        if (get('sessionStorage', 'tc-region-pick')) return; // the visitor chose a version this session
        if (r !== region) apply(r);
      })
      .catch(function () { /* offline or local preview: keep the guess */ });
  });
})();
