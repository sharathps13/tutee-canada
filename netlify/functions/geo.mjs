/**
 * GET /api/geo — the visitor's country from Netlify's edge geolocation, for the regional
 * (India / UAE) version of the page (assets/canada/js/region.js). Returns only the two-letter
 * country code; no IP address or city is sent back or stored.
 */
export const config = { path: '/api/geo' };

export default async (req, context) => {
  const country = (context && context.geo && context.geo.country && context.geo.country.code) || '';
  return new Response(JSON.stringify({ country }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store', vary: 'x-nf-geo' }
  });
};
