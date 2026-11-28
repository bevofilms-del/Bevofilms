// Cloudflare Worker: read-only NocoDB catalog proxy for BevoFilms.
// Configure secrets/vars in Worker Settings, never in GitHub:
//   NOCODB_TOKEN =nc_pat_zthgolqRVgEXL0yRBYl8CaihHtZ7bUIpDwKeRuOW
//   NOCODB_BASE_ID = 3f456672-b8a8-4b4a-a0a4-0c4ab1237f9a
//   NOCODB_TABLE_ID = m2zly3kwhim6n8l
export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=60'
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'GET') return new Response(JSON.stringify({ error: 'Read-only endpoint' }), { status: 405, headers: cors });
    if (!env.NOCODB_TOKEN || !env.NOCODB_BASE_ID || !env.NOCODB_TABLE_ID) return new Response(JSON.stringify({ error: 'Proxy not configured' }), { status: 503, headers: cors });
    const url = `https://app.nocodb.com/api/v3/data/${encodeURIComponent(env.NOCODB_BASE_ID)}/${encodeURIComponent(env.NOCODB_TABLE_ID)}/records?pageSize=100`;
    try {
      const upstream = await fetch(url, { headers: { 'xc-token': env.NOCODB_TOKEN } });
      if (!upstream.ok) return new Response(JSON.stringify({ error: 'Catalog upstream failed' }), { status: 502, headers: cors });
      const data = await upstream.json();
      const records = (data.records || []).filter(r => {
        const f = r.fields || {};
        return f.Published === true || f.Published === 'true' || f.Published === 1;
      });
      return new Response(JSON.stringify({ records }), { status: 200, headers: cors });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Catalog unavailable' }), { status: 502, headers: cors });
    }
  }
};
