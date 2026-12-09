const ALLOWED_HOSTS = ['opensky-network.org', 'auth.opensky-network.org'];

function cors(response) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  return response;
}

function jsonError(message, status) {
  return cors(new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  }));
}

export default async (request) => {
  if (request.method === 'OPTIONS') {
    return cors(new Response(null, { status: 204 }));
  }
  const url = new URL(request.url);
  const target = url.searchParams.get('target');
  if (!target) return jsonError('parametre target manquant', 400);
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return jsonError('target invalide', 400);
  }
  if (!ALLOWED_HOSTS.includes(parsed.hostname)) return jsonError('hote non autorise', 403);

  const headers = {};
  const auth = request.headers.get('authorization');
  if (auth) headers['Authorization'] = auth;
  let body;
  if (request.method === 'POST') {
    headers['Content-Type'] = request.headers.get('content-type') || 'application/x-www-form-urlencoded';
    body = await request.text();
  }
  try {
    const upstream = await fetch(parsed.toString(), { method: request.method, headers, body });
    const cleanHeaders = new Headers();
    const contentType = upstream.headers.get('content-type');
    if (contentType) cleanHeaders.set('Content-Type', contentType);
    return cors(new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: cleanHeaders,
    }));
  } catch {
    return jsonError('OpenSky injoignable depuis le serveur', 502);
  }
};
