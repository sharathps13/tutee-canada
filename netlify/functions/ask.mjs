/**
 * POST /api/ask — AI answers for the "Ask Tutee" FAQ chat (Netlify Functions v2).
 *
 * Only used when a typed question doesn't closely match a vetted FAQ answer.
 * The model is told to answer ONLY from the FAQ text and to send anything
 * personal or uncertain to a counsellor. With no key set it returns 503 and the
 * page falls back to its built-in answers — the chat still works.
 *
 * Abuse controls (each one fails closed into the page's built-in answers):
 *   * Grounding text comes from the server, never the request. The FAQ is read
 *     from this site's own published home page — the same `.qa` markup ask.js
 *     builds its knowledge base from — and cached for 10 minutes. A caller can
 *     no longer supply their own "facts" or use the endpoint as a general model.
 *   * Netlify rate limiting: at most 8 questions a minute per visitor IP.
 *   * Only browser requests from this site's own pages are served (Origin check).
 *   * Bounded request size, question length, output tokens and upstream time.
 *   Also set a monthly spend limit on the API key in the Anthropic Console.
 *
 * Environment variables (Netlify → Site settings → Environment variables):
 *   ANTHROPIC_API_KEY   required to enable AI answers. Server-side only.
 *   ANTHROPIC_MODEL     optional, defaults to claude-haiku-4-5
 */
export const config = {
  path: '/api/ask',
  rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};

const SYSTEM = `You are "Ask Tutee", the assistant on Tutee Connect's Study in Canada page.
Answer ONLY using the FAQ facts provided. If they don't cover the question, say so briefly and suggest booking free counselling with Tutee Connect.
Rules: never guarantee admission, a study permit, a job or permanent residence; never invent fees, rankings, dates or statistics; you are not a licensed immigration consultant, so personal immigration questions go to a counsellor or canada.ca.
Style: warm, plain English, at most 90 words, no markdown, no lists.`;

const MAX_BODY = 16 * 1024;          // older cached copies of ask.js still send the FAQ too (ignored)
const MAX_QUESTION = 400;
const FAQ_TTL_MS = 10 * 60 * 1000;
const FAQ_FETCH_TIMEOUT_MS = 4000;
const UPSTREAM_TIMEOUT_MS = 9000;    // Netlify ends synchronous functions at 10 s by default
const MIN_FAQ_ENTRIES = 5;           // fewer means the markup changed: refuse rather than guess
const MAX_FAQ_CHARS = 12000;

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/* ------------------------------------------------------------- the FAQ text */
// One `.qa` block per question, exactly as in index.html:
// <div class="qa" …><button …>Question<span class="pm"…></span></button><div class="ans"><div>Answer…<span class="badge …">…</span></div></div></div>
const QA_RE = /<div class=["']qa["'][^>]*>\s*<button[^>]*>([\s\S]*?)<\/button>\s*<div class=["']ans["']>\s*<div>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/gi;
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…' };
const codePoint = (n) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ');

export function toText(html) {
  return String(html || '')
    .replace(/<span class=["']badge[\s\S]*?<\/span>/gi, ' ')   // "General guidance" labels are not facts
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => codePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => codePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractFaq(html) {
  const out = [];
  for (const m of String(html || '').matchAll(QA_RE)) {
    const q = toText(m[1]);
    const a = toText(m[2]);
    if (q && a) out.push(`Q: ${q}\nA: ${a}`);
  }
  return out;
}

let faqCache = { at: 0, base: '', text: '' };

/** The site's own address, from Netlify rather than from anything the caller sent. */
function siteBase(req, context) {
  let fromRequest = '';
  try { fromRequest = new URL(req.url).origin; } catch { /* ignore */ }
  const candidates = [context?.site?.url, process.env.URL, fromRequest];
  for (const c of candidates) {
    try {
      const u = new URL(c);
      if (u.protocol === 'https:' || u.hostname === 'localhost') return u.origin;
    } catch { /* try the next one */ }
  }
  return '';
}

async function loadFaq(base) {
  if (!base) return '';
  if (faqCache.text && faqCache.base === base && Date.now() - faqCache.at < FAQ_TTL_MS) return faqCache.text;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), FAQ_FETCH_TIMEOUT_MS);
  try {
    const r = await fetch(base + '/', { signal: ctl.signal, headers: { accept: 'text/html' } });
    if (!r.ok) return faqCache.text;                     // keep serving the last good copy
    const entries = extractFaq(await r.text());
    if (entries.length < MIN_FAQ_ENTRIES) return faqCache.text;
    faqCache = { at: Date.now(), base, text: entries.join('\n\n').slice(0, MAX_FAQ_CHARS) };
    return faqCache.text;
  } catch {
    return faqCache.text;
  } finally {
    clearTimeout(timer);
  }
}

/* --------------------------------------------------------------- the caller */
/** Browsers always send Origin on a POST; serve only pages of this same site. */
export function fromThisSite(req) {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  let host;
  try { host = new URL(origin).host; } catch { return false; }
  const own = [req.headers.get('x-forwarded-host'), req.headers.get('host')];
  try { own.push(new URL(req.url).host); } catch { /* ignore */ }
  return own.filter(Boolean).some((h) => h.toLowerCase() === host.toLowerCase());
}

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!fromThisSite(req)) return json(403, { error: 'forbidden' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return json(503, { error: 'not configured' });

  if (Number(req.headers.get('content-length') || 0) > MAX_BODY) return json(413, { error: 'too large' });
  let raw;
  try { raw = await req.text(); } catch { return json(400, { error: 'bad body' }); }
  if (raw.length > MAX_BODY) return json(413, { error: 'too large' });
  let body;
  try { body = JSON.parse(raw); } catch { return json(400, { error: 'bad json' }); }
  // Any `context` field in the body is deliberately ignored.
  const question = String(body?.question || '').replace(/\s+/g, ' ').trim().slice(0, MAX_QUESTION);
  if (!question) return json(400, { error: 'empty' });

  const faq = await loadFaq(siteBase(req, context));
  if (!faq) return json(503, { error: 'faq unavailable' });

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5',
        max_tokens: 300,
        system: `${SYSTEM}\n\nFAQ facts:\n${faq}`,
        messages: [{ role: 'user', content: question }],
      }),
    });
    if (!r.ok) return json(502, { error: 'upstream' });
    const d = await r.json();
    const answer = (d.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    return answer ? json(200, { answer }) : json(502, { error: 'empty' });
  } catch {
    return json(502, { error: 'upstream' });
  } finally {
    clearTimeout(timer);
  }
};
