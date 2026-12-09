'use strict';

const ADSBDB_URL = 'https://api.adsbdb.com/v0/callsign/';
const ADSBDB_REGISTRATION_URL = 'https://api.adsbdb.com/v0/registration/';
const ADSBLOL_TRACE_URL = 'https://api.adsb.lol/1/trace/full/';
const OPENSKY_URL = 'https://opensky-network.org/api';
const OPENSKY_TOKEN_URL =
  'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token';

const AIRPORTS = [
  { icao: 'LFPG', iata: 'CDG', name: 'Paris-Charles-de-Gaulle' },
  { icao: 'LFPO', iata: 'ORY', name: 'Paris-Orly' },
  { icao: 'LFLL', iata: 'LYS', name: 'Lyon-Saint-Exupéry' },
  { icao: 'LFMN', iata: 'NCE', name: 'Nice-Côte-d\'Azur' },
  { icao: 'LFML', iata: 'MRS', name: 'Marseille-Provence' },
  { icao: 'LFTL', iata: 'TLN', name: 'Toulon-Hyères' },
  { icao: 'LFMT', iata: 'MPL', name: 'Montpellier-Méditerranée' },
  { icao: 'LFRB', iata: 'BES', name: 'Brest-Bretagne' },
  { icao: 'LFKB', iata: 'BIA', name: 'Bastia-Poretta' },
  { icao: 'LFKJ', iata: 'AJA', name: 'Ajaccio-Napoléon Bonaparte' },
  { icao: 'LFSB', iata: 'BSL', name: 'Bâle-Mulhouse' },
  { icao: 'EDDF', iata: 'FRA', name: 'Francfort' },
  { icao: 'EDDM', iata: 'MUC', name: 'Munich' },
  { icao: 'EDDB', iata: 'BER', name: 'Berlin-Brandebourg' },
  { icao: 'EDDL', iata: 'DUS', name: 'Düsseldorf' },
  { icao: 'EDDS', iata: 'STR', name: 'Stuttgart' },
  { icao: 'EHAM', iata: 'AMS', name: 'Amsterdam-Schiphol' },
  { icao: 'EBBR', iata: 'BRU', name: 'Bruxelles' },
  { icao: 'EGLL', iata: 'LHR', name: 'Londres-Heathrow' },
  { icao: 'EGKK', iata: 'LGW', name: 'Londres-Gatwick' },
  { icao: 'EGCC', iata: 'MAN', name: 'Manchester' },
  { icao: 'EIDW', iata: 'DUB', name: 'Dublin' },
  { icao: 'LEBL', iata: 'BCN', name: 'Barcelone' },
  { icao: 'LEMD', iata: 'MAD', name: 'Madrid-Barajas' },
  { icao: 'LEPA', iata: 'PMI', name: 'Palma de Majorque' },
  { icao: 'LEMG', iata: 'AGP', name: 'Malaga' },
  { icao: 'LEAL', iata: 'ALC', name: 'Alicante' },
  { icao: 'LPPT', iata: 'LIS', name: 'Lisbonne' },
  { icao: 'LPFR', iata: 'FAO', name: 'Faro' },
  { icao: 'LIRF', iata: 'FCO', name: 'Rome-Fiumicino' },
  { icao: 'LIMC', iata: 'MXP', name: 'Milan-Malpensa' },
  { icao: 'LSZH', iata: 'ZRH', name: 'Zurich' },
  { icao: 'LSGG', iata: 'GVA', name: 'Genève' },
  { icao: 'LOWW', iata: 'VIE', name: 'Vienne' },
  { icao: 'LKPR', iata: 'PRG', name: 'Prague' },
  { icao: 'EPWA', iata: 'WAW', name: 'Varsovie' },
  { icao: 'LHBP', iata: 'BUD', name: 'Budapest' },
  { icao: 'LGAV', iata: 'ATH', name: 'Athènes' },
  { icao: 'LCLK', iata: 'LCA', name: 'Larnaca' },
  { icao: 'EKCH', iata: 'CPH', name: 'Copenhague' },
  { icao: 'ESSA', iata: 'ARN', name: 'Stockholm-Arlanda' },
  { icao: 'ENGM', iata: 'OSL', name: 'Oslo-Gardermoen' },
  { icao: 'EFHK', iata: 'HEL', name: 'Helsinki' },
  { icao: 'UUEE', iata: 'SVO', name: 'Moscou-Cheremetievo' },
  { icao: 'LTFM', iata: 'IST', name: 'Istanbul' },
  { icao: 'LLBG', iata: 'TLV', name: 'Tel-Aviv' },
  { icao: 'HECA', iata: 'CAI', name: 'Le Caire' },
  { icao: 'GMMN', iata: 'CMN', name: 'Casablanca-Mohammed V' },
  { icao: 'OMDB', iata: 'DXB', name: 'Dubaï' },
  { icao: 'OTHH', iata: 'DOH', name: 'Doha-Hamad' },
  { icao: 'KJFK', iata: 'JFK', name: 'New York-JFK' },
  { icao: 'KEWR', iata: 'EWR', name: 'New York-Newark' },
  { icao: 'KBOS', iata: 'BOS', name: 'Boston' },
  { icao: 'KIAD', iata: 'IAD', name: 'Washington-Dulles' },
  { icao: 'KATL', iata: 'ATL', name: 'Atlanta' },
  { icao: 'KMIA', iata: 'MIA', name: 'Miami' },
  { icao: 'KORD', iata: 'ORD', name: 'Chicago-O\'Hare' },
  { icao: 'KDFW', iata: 'DFW', name: 'Dallas-Fort Worth' },
  { icao: 'KLAX', iata: 'LAX', name: 'Los Angeles' },
  { icao: 'KSFO', iata: 'SFO', name: 'San Francisco' },
  { icao: 'KSEA', iata: 'SEA', name: 'Seattle' },
  { icao: 'CYYZ', iata: 'YYZ', name: 'Toronto' },
  { icao: 'CYUL', iata: 'YUL', name: 'Montréal' },
  { icao: 'MMMX', iata: 'MEX', name: 'Mexico' },
  { icao: 'SBGR', iata: 'GRU', name: 'São Paulo-Guarulhos' },
  { icao: 'SAEZ', iata: 'EZE', name: 'Buenos Aires-Ezeiza' },
  { icao: 'SCEL', iata: 'SCL', name: 'Santiago' },
  { icao: 'SKBO', iata: 'BOG', name: 'Bogota' },
  { icao: 'VIDP', iata: 'DEL', name: 'Delhi' },
  { icao: 'VABB', iata: 'BOM', name: 'Mumbai' },
  { icao: 'VTBS', iata: 'BKK', name: 'Bangkok-Suvarnabhumi' },
  { icao: 'WSSS', iata: 'SIN', name: 'Singapour-Changi' },
  { icao: 'WMKK', iata: 'KUL', name: 'Kuala Lumpur' },
  { icao: 'VHHH', iata: 'HKG', name: 'Hong Kong' },
  { icao: 'ZBAA', iata: 'PEK', name: 'Pékin' },
  { icao: 'ZSPD', iata: 'PVG', name: 'Shanghai-Pudong' },
  { icao: 'RJTT', iata: 'HND', name: 'Tokyo-Haneda' },
  { icao: 'RJAA', iata: 'NRT', name: 'Tokyo-Narita' },
  { icao: 'RKSI', iata: 'ICN', name: 'Séoul-Incheon' },
  { icao: 'YSSY', iata: 'SYD', name: 'Sydney' },
  { icao: 'NZAA', iata: 'AKL', name: 'Auckland' },
];

const airportByIcao = new Map(AIRPORTS.map((a) => [a.icao, a]));
const airportByIata = new Map(AIRPORTS.filter((a) => a.iata).map((a) => [a.iata, a]));
const FLIGHT_COLORS = [
  '#e6194b', '#3cb44b', '#4363d8', '#f58231', '#911eb4',
  '#008080', '#9a6324', '#800000', '#000075', '#0a85d1',
];

const DB_NAME = 'carnet-de-vol';
const STORE = 'flights';
const VISIBLE_KEY = 'carnet-de-vol.visible';

let flights = [];
let visibleIds = new Set();
let map = null;
let traceLayer = null;
let heatLayer = null;
let pendingCandidates = null;

const els = {
  form: document.getElementById('search-form'),
  callsign: document.getElementById('callsign'),
  date: document.getElementById('date'),
  reg: document.getElementById('reg'),
  hex: document.getElementById('hex'),
  dep: document.getElementById('dep'),
  arr: document.getElementById('arr'),
  status: document.getElementById('status'),
  btnSearch: document.getElementById('btn-search'),
  list: document.getElementById('flight-list'),
  empty: document.getElementById('empty-message'),
  count: document.getElementById('flight-count'),
  heatToggle: document.getElementById('heat-toggle'),
  airportsDatalist: document.getElementById('airports'),
  chooserOverlay: document.getElementById('chooser-overlay'),
  chooserTitle: document.getElementById('chooser-title'),
  chooserNote: document.getElementById('chooser-note'),
  chooserList: document.getElementById('chooser-list'),
  chooserCancel: document.getElementById('chooser-cancel'),
  settingsOverlay: document.getElementById('settings-overlay'),
  settingsRelay: document.getElementById('osky-relay'),
  settingsClientId: document.getElementById('osky-client-id'),
  settingsClientSecret: document.getElementById('osky-client-secret'),
  settingsSave: document.getElementById('settings-save'),
  settingsClear: document.getElementById('settings-clear'),
  settingsCancel: document.getElementById('settings-cancel'),
  btnSettings: document.getElementById('btn-settings'),
  btnExport: document.getElementById('btn-export'),
  importFile: document.getElementById('import-file'),
};

function setStatus(message, kind = 'info') {
  els.status.textContent = message || '';
  els.status.className = kind;
}

function normalizeCallsign(value) {
  return (value || '').trim().toUpperCase().replace(/[\s\-_.]/g, '');
}

function toIcao(code) {
  const c = (code || '').trim().toUpperCase();
  if (!c) return '';
  if (airportByIcao.has(c)) return c;
  if (airportByIata.has(c)) return airportByIata.get(c).icao;
  return c;
}

function toIataOrIcao(code) {
  const c = (code || '').trim().toUpperCase();
  const a = airportByIcao.get(c) || airportByIata.get(c);
  return a && a.iata ? a.iata : c;
}

function computeWindow(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayStart = Date.UTC(y, m - 1, d);
  return { begin: Math.floor(dayStart / 1000) - 6 * 3600, end: Math.floor(dayStart / 1000) + 36 * 3600 };
}

function formatTime(unixSeconds) {
  if (!unixSeconds) return '?';
  return new Date(unixSeconds * 1000).toISOString().slice(11, 16) + ' UTC';
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbAll() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function dbPutMany(records) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    for (const r of records) store.put(r);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbDelete(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function saveVisible() {
  localStorage.setItem(VISIBLE_KEY, JSON.stringify([...visibleIds]));
}

function loadVisible() {
  try {
    const raw = JSON.parse(localStorage.getItem(VISIBLE_KEY) || '[]');
    const ids = flights.map((f) => f.id);
    const kept = raw.filter((id) => ids.includes(id));
    return new Set(kept.length ? kept : ids);
  } catch {
    return new Set(flights.map((f) => f.id));
  }
}

const CORS_RELAYS = [
  (url) => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(url),
  (url) => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url),
  (url) => 'https://proxy.cors.dev/' + url,
];

let relayUsed = null;

function fetchWithTimeout(url, options, ms = 25000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

function getRelayBase() {
  const raw = (localStorage.getItem('opensky_relay_url') || '').trim().replace(/\/+$/, '');
  return raw.startsWith('https://') ? raw : '';
}

async function getOpenSkyHeaders() {
  let creds = null;
  try { creds = JSON.parse(localStorage.getItem('opensky_credentials') || 'null'); } catch { /* ignore */ }
  if (!creds || !creds.clientId || !creds.clientSecret) return {};
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem('opensky_token') || 'null'); } catch { /* ignore */ }
  if (cached && cached.expiresAt > Date.now() + 30000) {
    return { Authorization: 'Bearer ' + cached.token };
  }
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: creds.clientId,
    client_secret: creds.clientSecret,
  });
  const relayBase = getRelayBase();
  const tokenUrls = [];
  if (relayBase) tokenUrls.push(relayBase + '?target=' + encodeURIComponent(OPENSKY_TOKEN_URL));
  tokenUrls.push(OPENSKY_TOKEN_URL);
  tokenUrls.push('/api/opensky?target=' + encodeURIComponent(OPENSKY_TOKEN_URL));
  tokenUrls.push('https://api.allorigins.win/raw?url=' + encodeURIComponent(OPENSKY_TOKEN_URL));
  tokenUrls.push('https://proxy.cors.dev/' + OPENSKY_TOKEN_URL);
  const tokenUrlLabels = new Map();
  if (relayBase) tokenUrlLabels.set(relayBase + '?target=' + encodeURIComponent(OPENSKY_TOKEN_URL), 'relais personnel');
  tokenUrlLabels.set(OPENSKY_TOKEN_URL, 'direct');
  tokenUrlLabels.set('/api/opensky?target=' + encodeURIComponent(OPENSKY_TOKEN_URL), 'serveur intégré');
  tokenUrlLabels.set('https://api.allorigins.win/raw?url=' + encodeURIComponent(OPENSKY_TOKEN_URL), 'relais public');
  tokenUrlLabels.set('https://proxy.cors.dev/' + OPENSKY_TOKEN_URL, 'relais public');
  const problems = [];
  for (const tokenUrl of tokenUrls) {
    const label = tokenUrlLabels.get(tokenUrl) || 'relais';
    let res;
    try {
      res = await fetch(tokenUrl, { method: 'POST', body });
    } catch (err) {
      problems.push(label + ' : ' + (err && err.message ? err.message : 'réseau'));
      continue;
    }
    if (!res.ok) {
      let detail = '';
      try {
        const text = await res.text();
        try {
          const j = JSON.parse(text);
          detail = j.error_description || j.error || '';
        } catch {
          detail = text.replace(/<[^>]*>/g, ' ').trim().slice(0, 100);
        }
      } catch { /* ignore */ }
      if (res.status === 400 || res.status === 401) {
        if (/invalid_client|invalid_grant|unauthorized_client/i.test(detail)) {
          throw new Error('Identifiants OpenSky refusés par OpenSky même (raison : ' + detail +
            '). Recopiez la valeur de clientId dans Client ID et celle de clientSecret dans Client Secret, sans les guillemets.');
        }
        problems.push(label + ' : relais indisponible (code ' + res.status +
          (detail ? ' — ' + detail : '') + ')');
        continue;
      }
      problems.push(label + ' : code ' + res.status + (detail ? ' — ' + detail : ''));
      continue;
    }
    const data = await res.json();
    const token = {
      token: data.access_token,
      expiresAt: Date.now() + (data.expires_in || 1800) * 1000,
    };
    localStorage.setItem('opensky_token', JSON.stringify(token));
    return { Authorization: 'Bearer ' + token.token };
  }
  throw new Error('Authentification OpenSky impossible depuis ce navigateur et ce serveur (' +
    problems.join(' | ') + '). Réessayez plus tard.');
}

function describeOpenSkyStatus(status) {
  if (status === 429) return 'Quota OpenSky atteint. Réessayez plus tard, ou créez un compte gratuit sur opensky-network.org et ajoutez vos identifiants dans Réglages.';
  if (status === 401 || status === 403) return 'OpenSky refuse la requête (authentification). Créez un compte et ajoutez vos identifiants dans Réglages.';
  return 'Erreur renvoyée par OpenSky (code ' + status + ').';
}

async function jsonFetch(url) {
  const headers = await getOpenSkyHeaders();
  const hasCreds = Object.prototype.hasOwnProperty.call(headers, 'Authorization');
  const relayBase = getRelayBase();
  const attempts = [];
  attempts.push({ url: '/api/opensky?target=' + encodeURIComponent(url), label: 'serveur intégré' });
  if (relayBase) {
    attempts.push({ url: relayBase + '?target=' + encodeURIComponent(url), label: 'relais personnel' });
  }
  attempts.push({ url: url, label: 'direct' });
  if (!hasCreds && !relayBase) {
    for (const mk of CORS_RELAYS) attempts.push({ url: mk(url), label: 'relais public' });
  }
  let lastError = null;
  for (const attempt of attempts) {
    try {
      const res = await fetchWithTimeout(attempt.url, { headers });
      if (res.ok) {
        relayUsed = attempt.label !== 'direct' ? attempt.label : null;
        return res.json();
      }
      if (res.status === 404) return null;
      lastError = new Error(describeOpenSkyStatus(res.status));
    } catch (err) {
      lastError = new Error('Impossible de joindre OpenSky (' + attempt.label + ') : ' +
        (err && err.message ? err.message : 'réseau'));
    }
  }
  if (lastError) throw lastError;
  throw new Error('OpenSky est injoignable.');
}

async function lookupRoute(callsign) {
  try {
    const res = await fetch(ADSBDB_URL + encodeURIComponent(callsign));
    if (!res.ok) return null;
    const data = await res.json();
    const r = data && data.response;
    if (!r || !r.flightroute) return null;
    return {
      callsignIcao: r.callsign_icao || (r.flightroute && r.flightroute.callsign_icao) || null,
      origin: r.flightroute.origin || null,
      destination: r.flightroute.destination || null,
      aircraft: r.aircraft || null,
    };
  } catch {
    return null;
  }
}

async function searchCandidates(depIcao, arrIcao, win) {
  const urls = [];
  if (depIcao) {
    urls.push(OPENSKY_URL + '/flights/departure?airport=' + encodeURIComponent(depIcao) +
      '&begin=' + win.begin + '&end=' + win.end);
  }
  if (arrIcao) {
    urls.push(OPENSKY_URL + '/flights/arrival?airport=' + encodeURIComponent(arrIcao) +
      '&begin=' + win.begin + '&end=' + win.end);
  }
  const results = await Promise.allSettled(urls.map(jsonFetch));
  const merged = new Map();
  const errors = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) {
      for (const f of r.value) {
        const key = f.icao24 + '|' + f.firstSeen;
        if (!merged.has(key)) merged.set(key, f);
      }
    } else if (r.status === 'rejected') {
      errors.push(r.reason && r.reason.message ? r.reason.message : String(r.reason));
    }
  }
  return {
    candidates: [...merged.values()].sort((a, b) => (a.firstSeen || 0) - (b.firstSeen || 0)),
    errors,
  };
}

async function fetchTrack(icao24, firstSeen) {
  const data = await jsonFetch(OPENSKY_URL + '/tracks/all?icao24=' + encodeURIComponent(icao24) +
    '&time=' + Math.floor(firstSeen));
  if (!data || !Array.isArray(data.path) || data.path.length < 2) return null;
  return data.path;
}

async function confirmAndSave(candidate, meta) {
  setStatus('Téléchargement de la trace GPS…', 'info');
  let path = null;
  try {
    path = await fetchTrack(candidate.icao24, candidate.firstSeen);
  } catch (err) {
    setStatus(err.message, 'error');
    return;
  }
  if (!path) {
    setStatus('Trace indisponible pour ce vol : les traces détaillées d\'OpenSky ne couvrent que les vols récents (environ 30 jours).', 'error');
    return;
  }
  const record = {
    id: normalizeCallsign(candidate.callsign || '') + '-' + meta.dateStr + '-' + candidate.icao24 + '-' + candidate.firstSeen,
    callsign: (meta.callsignInput || candidate.callsign || '').trim().toUpperCase(),
    callsignIcao: normalizeCallsign(candidate.callsign || ''),
    date: meta.dateStr,
    icao24: candidate.icao24,
    registration: (meta.aircraft && meta.aircraft.registration) || null,
    origin: {
      icao: meta.depIcao,
      iata: toIataOrIcao(meta.depIcao),
      lat: meta.originLat,
      lon: meta.originLon,
    },
    destination: {
      icao: meta.arrIcao,
      iata: toIataOrIcao(meta.arrIcao),
      lat: meta.destLat,
      lon: meta.destLon,
    },
    firstSeen: candidate.firstSeen,
    lastSeen: candidate.lastSeen,
    path,
    fetchedAt: new Date().toISOString(),
  };
  try {
    await dbPutMany([record]);
  } catch (err) {
    setStatus('Impossible d\'enregistrer le vol localement : ' + err, 'error');
    return;
  }
  visibleIds.add(record.id);
  saveVisible();
  await reloadFlights();
  setStatus('Vol ' + record.callsign + ' du ' + record.date + ' enregistré (' + path.length + ' points GPS' +
    (relayUsed ? ', via ' + relayUsed : '') + ').', 'success');
}

function openChooser(candidates, meta, manualMode) {
  pendingCandidates = candidates.map((c) => ({ c, meta }));
  els.chooserTitle.textContent = candidates.length === 1 ? 'Confirmer le vol' : 'Plusieurs vols possibles';
  els.chooserNote.textContent = manualMode
    ? 'Aucun vol avec ce numéro dans la fenêtre : voici les autres vols trouvés sur ces aéroports à cette date. Choisissez le bon.'
    : 'Plusieurs vols correspondent. Choisissez celui de votre carnet.';
  els.chooserList.innerHTML = '';
  for (const c of candidates.slice(0, 30)) {
    const li = document.createElement('li');
    const from = c.estDepartureAirport || meta.depIcao || '?';
    const to = c.estArrivalAirport || meta.arrIcao || '?';
    li.textContent = formatTime(c.firstSeen) + ' — ' + from + ' → ' + to +
      ' (avion ' + (c.icao24 || '').toUpperCase() + ', ' + (c.callsign || '').trim() + ')';
    li.addEventListener('click', () => {
      els.chooserOverlay.classList.add('hidden');
      confirmAndSave(c, meta);
    });
    els.chooserList.appendChild(li);
  }
  els.chooserOverlay.classList.remove('hidden');
}

function normalizeHex(value) {
  return String(value || '').toLowerCase().replace(/[^0-9a-f]/g, '');
}

function getRegHexMap() {
  try {
    return JSON.parse(localStorage.getItem('reg_hex_map') || '{}');
  } catch {
    return {};
  }
}

function cacheRegHex(reg, hex) {
  const map = getRegHexMap();
  map[String(reg).trim().toUpperCase()] = hex;
  localStorage.setItem('reg_hex_map', JSON.stringify(map));
}

function regCandidates(reg) {
  return [reg.trim().toUpperCase(), reg.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')]
    .filter((v, i, arr) => v && arr.indexOf(v) === i);
}

async function lookupHexByRegistration(reg) {
  const map = getRegHexMap();
  const cached = map[reg.trim().toUpperCase()];
  if (cached && normalizeHex(cached).length === 6) {
    return { hex: normalizeHex(cached), registration: reg.trim().toUpperCase() };
  }
  for (const candidate of regCandidates(reg)) {
    try {
      const res = await fetchWithTimeout(ADSBDB_REGISTRATION_URL + encodeURIComponent(candidate), {});
      if (!res.ok) continue;
      const data = await res.json();
      const r = data && data.response;
      const hex = r ? normalizeHex(r.mode_s) : '';
      if (hex && hex.length === 6) {
        cacheRegHex(reg, hex);
        return { hex, registration: r.registration || candidate };
      }
    } catch {
      continue;
    }
  }
  return null;
}

async function lookupHexByLiveReg(reg) {
  for (const candidate of regCandidates(reg)) {
    for (const base of ['https://api.adsb.lol/v2/reg/', 'https://api.airplanes.live/v2/reg/']) {
      try {
        const res = await fetchWithTimeout(base + encodeURIComponent(candidate), {});
        if (!res.ok) continue;
        const data = await res.json();
        const ac = Array.isArray(data && data.ac) ? data.ac : [];
        const withHex = ac.filter((a) => normalizeHex(a && a.hex).length === 6);
        if (withHex.length) {
          const a = withHex[0];
          const hex = normalizeHex(a.hex);
          cacheRegHex(reg, hex);
          return { hex, registration: a.r || candidate };
        }
      } catch {
        continue;
      }
    }
  }
  return null;
}

async function lookupHexByLiveCallsign(callsigns) {
  for (const cs of callsigns) {
    for (const base of ['https://api.adsb.lol/v2/callsign/', 'https://api.airplanes.live/v2/callsign/']) {
      try {
        const res = await fetchWithTimeout(base + encodeURIComponent(cs), {});
        if (!res.ok) continue;
        const data = await res.json();
        const ac = Array.isArray(data && data.ac) ? data.ac : [];
        const withHex = ac.filter((a) => a && normalizeHex(a.hex).length === 6);
        if (withHex.length) {
          const a = withHex[0];
          return { hex: normalizeHex(a.hex), registration: a.r || null };
        }
      } catch {
        continue;
      }
    }
  }
  return null;
}

async function fetchAdsbLolTrace(hex) {
  const url = ADSBLOL_TRACE_URL + encodeURIComponent(String(hex).toLowerCase().replace(/[^0-9a-f]/g, ''));
  let res;
  try {
    res = await fetchWithTimeout(url, {});
  } catch {
    return null;
  }
  if (!res.ok) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function parseAdsbLolPoints(data) {
  if (!data || !Array.isArray(data.trace) || !Number.isFinite(data.timestamp)) return [];
  const base = data.timestamp;
  const points = [];
  for (const e of data.trace) {
    if (!Array.isArray(e) || !Number.isFinite(e[1]) || !Number.isFinite(e[2])) continue;
    const elapsed = Number.isFinite(e[0]) ? e[0] : 0;
    points.push({
      t: base + elapsed,
      lat: e[1],
      lon: e[2],
      alt: typeof e[3] === 'number' ? e[3] : null,
    });
  }
  points.sort((a, b) => a.t - b.t);
  const nowSec = Date.now() / 1000;
  if (points.length && points[points.length - 1].t > nowSec + 600) {
    for (const p of points) p.t = 2 * base - p.t;
    points.sort((a, b) => a.t - b.t);
  }
  return points;
}

function segmentLegs(points) {
  const legs = [];
  let current = [];
  for (const p of points) {
    if (current.length && p.t - current[current.length - 1].t > 15 * 60) {
      legs.push(current);
      current = [];
    }
    current.push(p);
  }
  if (current.length) legs.push(current);
  return legs
    .map((pts) => ({ start: pts[0].t, end: pts[pts.length - 1].t, points: pts }))
    .filter((leg) => leg.end - leg.start >= 10 * 60 && leg.points.length >= 20)
    .sort((a, b) => a.start - b.start);
}

function utcDayStart(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 1000);
}

async function saveLegAsFlight(leg, meta) {
  const record = {
    id: meta.norm + '-' + meta.dateStr + '-' + meta.hex + '-' + Math.round(leg.start),
    callsign: meta.callsignInput,
    callsignIcao: meta.norm,
    date: meta.dateStr,
    icao24: meta.hex,
    registration: meta.registration,
    origin: { icao: meta.depIcao, iata: toIataOrIcao(meta.depIcao), lat: meta.originLat, lon: meta.originLon },
    destination: { icao: meta.arrIcao, iata: toIataOrIcao(meta.arrIcao), lat: meta.destLat, lon: meta.destLon },
    firstSeen: Math.round(leg.start),
    lastSeen: Math.round(leg.end),
    path: leg.points.map((p) => [Math.round(p.t), p.lat, p.lon, p.alt, 0, false]),
    source: 'adsb.lol',
    fetchedAt: new Date().toISOString(),
  };
  try {
    await dbPutMany([record]);
  } catch (err) {
    setStatus('Impossible d\'enregistrer le vol localement : ' + err, 'error');
    return;
  }
  visibleIds.add(record.id);
  saveVisible();
  await reloadFlights();
  setStatus('Vol ' + record.callsign + ' du ' + record.date + ' enregistré (' + record.path.length + ' points GPS).', 'success');
}

function openLegChooser(legs, meta, fallbackNote) {
  els.chooserTitle.textContent = 'Plusieurs vols possibles';
  els.chooserNote.textContent = fallbackNote
    ? 'Aucun vol le ' + meta.dateStr + ' dans la trace. Voici les vols récents disponibles pour cet avion — ne choisissez que le vôtre.'
    : 'Plusieurs vols trouvés pour cet avion. Choisissez celui de votre carnet.';
  els.chooserList.innerHTML = '';
  for (const leg of legs) {
    const li = document.createElement('li');
    li.textContent = formatTime(leg.start) + ' → ' + formatTime(leg.end) +
      ' · ' + leg.points.length + ' points GPS';
    li.addEventListener('click', () => {
      els.chooserOverlay.classList.add('hidden');
      saveLegAsFlight(leg, meta);
    });
    els.chooserList.appendChild(li);
  }
  els.chooserOverlay.classList.remove('hidden');
}

async function handleSearch(event) {
  event.preventDefault();
  const callsignInput = els.callsign.value.trim();
  const dateStr = els.date.value;
  if (!callsignInput || !dateStr) return;
  const norm = normalizeCallsign(callsignInput);
  els.btnSearch.disabled = true;
  try {
    setStatus('Consultation de la base des numéros de vol (adsbdb)…', 'info');
    const route = await lookupRoute(norm);
    const hexDirect = route && route.aircraft && route.aircraft.mode_s
      ? normalizeHex(route.aircraft.mode_s)
      : '';
    const meta = {
      callsignInput: callsignInput.toUpperCase(),
      norm,
      dateStr,
      hex: hexDirect,
      registration: route && route.aircraft ? route.aircraft.registration : null,
      depIcao: toIcao(els.dep.value) || (route && route.origin && route.origin.icao_code) || '',
      arrIcao: toIcao(els.arr.value) || (route && route.destination && route.destination.icao_code) || '',
      originLat: route && route.origin ? route.origin.latitude : null,
      originLon: route && route.origin ? route.origin.longitude : null,
      destLat: route && route.destination ? route.destination.latitude : null,
      destLon: route && route.destination ? route.destination.longitude : null,
    };
    const regInput = els.reg.value.trim();
    const manualHex = normalizeHex(els.hex.value);
    const liveCandidates = [norm];
    if (route && route.callsignIcao) liveCandidates.push(normalizeCallsign(route.callsignIcao));

    if (meta.hex) {
      setStatus('Avion identifié via le numéro de vol.', 'info');
    }
    if (!meta.hex && manualHex.length === 6) {
      meta.hex = manualHex;
      if (regInput) cacheRegHex(regInput, manualHex);
      setStatus('Avion identifié via le code hex saisi.', 'info');
    }
    if (!meta.hex && regInput) {
      setStatus('Recherche de l\'avion par immatriculation…', 'info');
      const found = await lookupHexByRegistration(regInput);
      if (found) {
        meta.hex = found.hex;
        meta.registration = found.registration;
        setStatus('Avion identifié : ' + found.registration + '.', 'info');
      }
    }
    if (!meta.hex && regInput) {
      setStatus('Recherche de l\'avion en direct par immatriculation…', 'info');
      const found = await lookupHexByLiveReg(regInput);
      if (found) {
        meta.hex = found.hex;
        meta.registration = found.registration;
        setStatus('Avion identifié en direct : ' + found.registration + '.', 'info');
      }
    }
    if (!meta.hex) {
      setStatus('Recherche de l\'avion en vol (données en direct)…', 'info');
      const found = await lookupHexByLiveCallsign(liveCandidates);
      if (found) {
        meta.hex = found.hex;
        if (found.registration) meta.registration = found.registration;
        setStatus('Avion identifié en direct : ' + (found.registration || meta.hex.toUpperCase()) + '.', 'info');
      }
    }
    if (!meta.hex) {
      if (regInput || manualHex) {
        setStatus('Avion introuvable : immatriculation ou code hex non reconnu, et aucun avion en vol avec ce numéro. Vérifiez le code hex sur Flightradar24 (page data de l\'avion, « ICAO 24-bit address ») et réessayez.', 'error');
      } else {
        setStatus('adsbdb ne connaît pas l\'avion de ce numéro de vol. Ajoutez son immatriculation (ex. F-HTUX) ou son code hex (Options avancées) et relancez.', 'error');
      }
      return;
    }
    setStatus('Avion ' + meta.hex.toUpperCase() + (meta.registration ? ' (' + meta.registration + ')' : '') + '. Téléchargement de la trace (adsb.lol)…', 'info');
    const data = await fetchAdsbLolTrace(hex);
    const points = parseAdsbLolPoints(data);
    if (!points.length) {
      setStatus('Pas de trace disponible pour cet avion. adsb.lol conserve les vols très récents : récupérez la trace le soir même ou le lendemain du vol.', 'error');
      return;
    }
    const legs = segmentLegs(points);
    const dayStart = utcDayStart(dateStr);
    const dayLegs = legs.filter((leg) => leg.start >= dayStart && leg.start < dayStart + 86400);
    if (dayLegs.length === 1) {
      await saveLegAsFlight(dayLegs[0], meta);
    } else if (dayLegs.length > 1) {
      openLegChooser(dayLegs, meta, false);
    } else if (legs.length) {
      openLegChooser(legs, meta, true);
    } else {
      setStatus('Trace disponible mais trop courte pour identifier un vol complet. Réessayez après l\'atterrissage.', 'error');
    }
  } catch (err) {
    setStatus(err.message || 'Erreur inattendue pendant la recherche.', 'error');
  } finally {
    els.btnSearch.disabled = false;
  }
}

function colorFor(index) {
  return FLIGHT_COLORS[index % FLIGHT_COLORS.length];
}

function renderList() {
  els.list.innerHTML = '';
  els.count.textContent = flights.length ? '(' + flights.length + ')' : '';
  els.empty.classList.toggle('hidden', flights.length > 0);
  flights.forEach((f, i) => {
    const li = document.createElement('li');
    li.className = visibleIds.has(f.id) ? '' : 'hidden-flight';

    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = colorFor(i);

    const info = document.createElement('div');
    info.className = 'flight-info';
    const title = document.createElement('div');
    title.textContent = f.callsign + ' — ' + f.date + ', ' + formatTime(f.firstSeen);
    const route = document.createElement('div');
    route.className = 'route';
    const from = f.origin && (f.origin.iata || f.origin.icao) || '?';
    const to = f.destination && (f.destination.iata || f.destination.icao) || '?';
    route.textContent = from + ' → ' + to + ' · ' + f.path.length + ' points';
    info.appendChild(title);
    info.appendChild(route);

    const actions = document.createElement('div');
    actions.className = 'flight-actions';
    const eye = document.createElement('button');
    eye.type = 'button';
    eye.textContent = visibleIds.has(f.id) ? '👁' : '🚫';
    eye.title = visibleIds.has(f.id) ? 'Masquer cette trace' : 'Afficher cette trace';
    eye.addEventListener('click', () => {
      if (visibleIds.has(f.id)) visibleIds.delete(f.id); else visibleIds.add(f.id);
      saveVisible();
      renderList();
      drawMap();
    });
    const del = document.createElement('button');
    del.type = 'button';
    del.textContent = '🗑';
    del.title = 'Supprimer ce vol';
    del.addEventListener('click', async () => {
      if (!confirm('Supprimer le vol ' + f.callsign + ' du ' + f.date + ' ?')) return;
      visibleIds.delete(f.id);
      saveVisible();
      await dbDelete(f.id);
      await reloadFlights();
      setStatus('Vol supprimé.', 'success');
    });
    actions.appendChild(eye);
    actions.appendChild(del);

    li.appendChild(dot);
    li.appendChild(info);
    li.appendChild(actions);
    els.list.appendChild(li);
  });
}

function pathPoints(flight) {
  return flight.path
    .filter((p) => Array.isArray(p) && Number.isFinite(p[1]) && Number.isFinite(p[2]))
    .map((p) => [p[1], p[2]]);
}

function initMap() {
  map = L.map('map').setView([46.6, 2.4], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);
  traceLayer = L.layerGroup().addTo(map);
  els.heatToggle.addEventListener('change', drawMap);
}

function drawMap() {
  traceLayer.clearLayers();
  if (heatLayer) {
    map.removeLayer(heatLayer);
    heatLayer = null;
  }

  const shown = flights.filter((f) => visibleIds.has(f.id));
  const allPoints = [];
  const bounds = [];

  shown.forEach((f) => {
    const i = flights.indexOf(f);
    const pts = pathPoints(f);
    allPoints.push(...pts.map((p) => [p[0], p[1], 1]));
    if (pts.length) bounds.push(...pts);
    L.polyline(pts, { color: colorFor(i), weight: 3, opacity: 0.85 })
      .bindTooltip(f.callsign + ' · ' + f.date)
      .addTo(traceLayer);
    [[f.origin, 'Départ'], [f.destination, 'Arrivée']].forEach(([place, label]) => {
      if (place && Number.isFinite(place.lat) && Number.isFinite(place.lon)) {
        L.circleMarker([place.lat, place.lon], {
          radius: 5,
          color: colorFor(i),
          fillOpacity: 0.9,
        }).bindTooltip(label + ' ' + (place.iata || place.icao)).addTo(traceLayer);
      }
    });
  });

  if (els.heatToggle.checked && allPoints.length) {
    heatLayer = L.heatLayer(allPoints, {
      radius: 12,
      blur: 20,
      maxZoom: 8,
      minOpacity: 0.3,
    }).addTo(map);
  }

  if (bounds.length) {
    map.fitBounds(L.latLngBounds(bounds).pad(0.05));
  }
}

async function reloadFlights() {
  flights = (await dbAll()).sort((a, b) => (b.date + (b.firstSeen || '')).localeCompare(a.date + (a.firstSeen || '')));
  visibleIds = loadVisible();
  renderList();
  drawMap();
}

function exportJson() {
  const payload = {
    app: 'carnet-de-vol',
    version: 1,
    exportedAt: new Date().toISOString(),
    flights,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'carnet-de-vol.json';
  a.click();
  URL.revokeObjectURL(url);
  setStatus('Carnet exporté (' + flights.length + ' vols).', 'success');
}

async function importJson(file) {
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const incoming = Array.isArray(data) ? data : data.flights;
    if (!Array.isArray(incoming)) throw new Error('format inattendu');
    const valid = incoming.filter((f) => f && f.id && Array.isArray(f.path));
    if (!valid.length) throw new Error('aucun vol valide dans le fichier');
    await dbPutMany(valid);
    await reloadFlights();
    setStatus('Import réussi : ' + valid.length + ' vols.', 'success');
  } catch (err) {
    setStatus('Import impossible : ' + err.message, 'error');
  }
}

function openSettings() {
  let creds = null;
  try { creds = JSON.parse(localStorage.getItem('opensky_credentials') || 'null'); } catch { /* ignore */ }
  els.settingsRelay.value = localStorage.getItem('opensky_relay_url') || '';
  els.settingsClientId.value = creds && creds.clientId ? creds.clientId : '';
  els.settingsClientSecret.value = '';
  els.settingsOverlay.classList.remove('hidden');
}

function initDatalist() {
  for (const a of AIRPORTS) {
    const opt = document.createElement('option');
    opt.value = a.icao;
    opt.label = a.name + (a.iata ? ' (' + a.iata + ')' : '');
    els.airportsDatalist.appendChild(opt);
  }
}

function init() {
  els.date.value = new Date().toISOString().slice(0, 10);
  initDatalist();
  initMap();
  els.form.addEventListener('submit', handleSearch);
  els.chooserCancel.addEventListener('click', () => els.chooserOverlay.classList.add('hidden'));
  els.btnSettings.addEventListener('click', openSettings);
  els.settingsCancel.addEventListener('click', () => els.settingsOverlay.classList.add('hidden'));
  els.settingsSave.addEventListener('click', () => {
    const relayUrl = els.settingsRelay.value.trim().replace(/\/+$/, '');
    if (relayUrl.startsWith('https://')) {
      localStorage.setItem('opensky_relay_url', relayUrl);
    } else {
      localStorage.removeItem('opensky_relay_url');
    }
    const clientId = els.settingsClientId.value.trim();
    const clientSecret = els.settingsClientSecret.value.trim();
    if (clientId && clientSecret) {
      localStorage.setItem('opensky_credentials', JSON.stringify({ clientId, clientSecret }));
      setStatus('Réglages enregistrés dans ce navigateur.', 'success');
    } else {
      localStorage.removeItem('opensky_credentials');
      setStatus(relayUrl ? 'Relais enregistré, mode anonyme OpenSky.' : 'Aucun réglage : mode anonyme OpenSky.', 'info');
    }
    els.settingsOverlay.classList.add('hidden');
  });
  els.settingsClear.addEventListener('click', () => {
    localStorage.removeItem('opensky_relay_url');
    localStorage.removeItem('opensky_credentials');
    localStorage.removeItem('opensky_token');
    els.settingsRelay.value = '';
    els.settingsClientId.value = '';
    els.settingsClientSecret.value = '';
    setStatus('Réglages effacés : mode anonyme OpenSky.', 'info');
  });
  els.btnExport.addEventListener('click', exportJson);
  els.importFile.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) importJson(e.target.files[0]);
    e.target.value = '';
  });
  reloadFlights();
}

init();
