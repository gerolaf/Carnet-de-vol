const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'cache-control': 'no-store',
};

const MAX_FLIGHTS = 5000;
const MAX_TOMBSTONES = 5000;

function flightTime(f) {
  const t = Date.parse(f && f.fetchedAt ? f.fetchedAt : '');
  return Number.isFinite(t) ? t : 0;
}

function tombstoneTime(t) {
  const at = Date.parse(t && t.at ? t.at : '');
  return Number.isFinite(at) ? at : 0;
}

function mergeFlights(a, b) {
  const map = new Map();
  for (const f of [...a, ...b]) {
    if (!f || !f.id || !Array.isArray(f.path)) continue;
    const cur = map.get(f.id);
    if (!cur || flightTime(f) > flightTime(cur)) map.set(f.id, f);
  }
  return [...map.values()];
}

function mergeTombstones(a, b) {
  const map = new Map();
  for (const t of [...a, ...b]) {
    if (!t || !t.id) continue;
    const cur = map.get(t.id);
    if (!cur || tombstoneTime(t) > tombstoneTime(cur)) map.set(t.id, t);
  }
  return [...map.values()];
}

async function readStore(store, key) {
  const value = await store.get(key, { type: 'json' });
  return Array.isArray(value) ? value : [];
}

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  let blobs;
  try {
    blobs = await import('@netlify/blobs');
  } catch {
    return Response.json({ error: 'stockage serveur indisponible' }, { status: 500, headers: CORS });
  }

  let store;
  try {
    store = blobs.getStore({ name: 'carnet-de-vol', consistency: 'strong' });
  } catch {
    return Response.json({ error: 'stockage serveur indisponible' }, { status: 500, headers: CORS });
  }

  if (req.method === 'GET') {
    try {
      const [flights, deleted] = await Promise.all([readStore(store, 'flights'), readStore(store, 'deleted')]);
      return Response.json({ flights, deleted }, { headers: CORS });
    } catch {
      return Response.json({ error: 'lecture impossible' }, { status: 500, headers: CORS });
    }
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'methode non autorisee' }, { status: 405, headers: CORS });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'corps de requete invalide' }, { status: 400, headers: CORS });
  }

  const incomingFlights = Array.isArray(body && body.flights) ? body.flights : [];
  const incomingDeleted = Array.isArray(body && body.deleted) ? body.deleted : [];

  try {
    const [storedFlights, storedDeleted] = await Promise.all([readStore(store, 'flights'), readStore(store, 'deleted')]);
    const deleted = mergeTombstones(storedDeleted, incomingDeleted).sort((a, b) => tombstoneTime(b) - tombstoneTime(a)).slice(0, MAX_TOMBSTONES);
    const tombstones = new Map(deleted.map((t) => [t.id, tombstoneTime(t)]));
    const flights = mergeFlights(storedFlights, incomingFlights)
      .filter((f) => {
        const tomb = tombstones.get(f.id);
        return !(tomb !== undefined && tomb >= flightTime(f));
      })
      .sort((a, b) => ((b.date || '') + (b.firstSeen || '')).localeCompare((a.date || '') + (a.firstSeen || '')))
      .slice(0, MAX_FLIGHTS);
    await store.setJSON('flights', flights);
    await store.setJSON('deleted', deleted);
    return Response.json({ flights, deleted }, { headers: CORS });
  } catch {
    return Response.json({ error: 'enregistrement impossible' }, { status: 500, headers: CORS });
  }
};
