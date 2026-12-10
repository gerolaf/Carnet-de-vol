export default async (req) => {
  const cors = {
    'access-control-allow-origin': '*',
    'cache-control': 'no-store',
  };
  const url = new URL(req.url);
  const hex = (url.searchParams.get('hex') || '').toLowerCase().replace(/[^0-9a-f]/g, '');
  if (!/^[0-9a-f]{6}$/.test(hex)) {
    return Response.json({ error: 'hex invalide' }, { status: 400, headers: cors });
  }
  let upstream;
  try {
    upstream = await fetch('https://api.adsb.lol/1/trace/full/' + hex, {
      headers: { accept: 'application/json' },
    });
  } catch {
    return Response.json({ error: 'adsb.lol injoignable' }, { status: 502, headers: cors });
  }
  if (!upstream.ok) {
    return Response.json({ error: 'trace indisponible', status: upstream.status }, { status: 502, headers: cors });
  }
  try {
    const data = await upstream.json();
    return Response.json(data, { headers: cors });
  } catch {
    return Response.json({ error: 'reponse adsb.lol invalide' }, { status: 502, headers: cors });
  }
};
