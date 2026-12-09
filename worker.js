// Relais Cloudflare Worker pour l'app Carnet de vol.
// Copiez TOUT ce fichier dans le code de votre Worker Cloudflare (voir README).

const ALLOWED_HOSTS = ['opensky-network.org', 'auth.opensky-network.org'];

function cors(response) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  return response;
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return cors(new Response(null, { status: 204 }));
    }
    const url = new URL(request.url);
    const target = url.searchParams.get('target');
    if (!target) {
      return cors(new Response(JSON.stringify({ error: 'parametre target manquant' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }));
    }
    let parsed;
    try {
      parsed = new URL(target);
    } catch {
      return cors(new Response(JSON.stringify({ error: 'target invalide' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }));
    }
    if (!ALLOWED_HOSTS.includes(parsed.hostname)) {
      return cors(new Response(JSON.stringify({ error: 'hote non autorise' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }));
    }
    const headers = {};
    const auth = request.headers.get('authorization');
    if (auth) headers['Authorization'] = auth;
    let body;
    if (request.method === 'POST') {
      headers['Content-Type'] = request.headers.get('content-type') || 'application/x-www-form-urlencoded';
      body = await request.text();
    }
    const upstream = await fetch(parsed.toString(), { method: request.method, headers, body });
    const cleanHeaders = new Headers();
    const contentType = upstream.headers.get('content-type');
    if (contentType) cleanHeaders.set('Content-Type', contentType);
    return cors(new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: cleanHeaders,
    }));
  },
};
