const PAGE_KEY = 'homepage';

function getAllowedOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return null;
  if (
    origin === 'https://changyiwu.github.io' ||
    /^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/i.test(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    return origin;
  }
  return null;
}

function buildHeaders(request, extra = {}) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extra,
  });
  const allowedOrigin = getAllowedOrigin(request);
  if (allowedOrigin) {
    headers.set('Access-Control-Allow-Origin', allowedOrigin);
    headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
    headers.set('Vary', 'Origin');
  }
  return headers;
}

function jsonResponse(request, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: buildHeaders(request),
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/views') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: buildHeaders(request) });
      }

      try {
        if (request.method === 'GET') {
          const row = await env.DB.prepare(
            'SELECT count FROM page_views WHERE page_key = ?'
          )
            .bind(PAGE_KEY)
            .first();
          return jsonResponse(request, { count: row ? Number(row.count) : 0 });
        }

        if (request.method === 'POST') {
          await env.DB.prepare(
            'INSERT INTO page_views (page_key, count, updated_at) VALUES (?, 1, CURRENT_TIMESTAMP) ON CONFLICT(page_key) DO UPDATE SET count = count + 1, updated_at = CURRENT_TIMESTAMP'
          )
            .bind(PAGE_KEY)
            .run();

          const row = await env.DB.prepare(
            'SELECT count FROM page_views WHERE page_key = ?'
          )
            .bind(PAGE_KEY)
            .first();
          return jsonResponse(request, { count: row ? Number(row.count) : 0 });
        }

        return jsonResponse(request, { error: 'Method not allowed' }, 405);
      } catch (err) {
        return jsonResponse(request, { error: 'Database error' }, 500);
      }
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse(request, { error: 'Not found' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
