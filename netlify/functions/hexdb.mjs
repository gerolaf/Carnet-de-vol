export default async (req) => {
  const cors = {
    'access-control-allow-origin': '*',
    'cache-control': 'no-store',
  };
  const url = new URL(req.url);
  const reg = (url.searchParams.get('reg') || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!reg) {
    return Response.json({ error: 'immatriculation manquante' }, { status: 400, headers: cors });
  }
  let upstream;
  try {
    upstream = await fetch('https://hexdb.io/api/v2/aircraft?registration=' + encodeURIComponent(reg), {
      headers: { accept: 'application/json' },
    });
  } catch {
    return Response.json({ error: 'hexdb injoignable' }, { status: 502, headers: cors });
  }
  if (!upstream.ok) {
    return Response.json({ error: 'hexdb indisponible', status: upstream.status }, { status: 502, headers: cors });
  }
  try {
    const data = await upstream.json();
    return Response.json(data, { headers: cors });
  } catch {
    return Response.json({ error: 'reponse hexdb invalide' }, { status: 502, headers: cors });
  }
};
