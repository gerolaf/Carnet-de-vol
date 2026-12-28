'use strict';

const ADSBDB_URL = 'https://api.adsbdb.com/v0/callsign/';
const ADSBDB_REGISTRATION_URL = 'https://api.adsbdb.com/v0/registration/';
const ADSBLOL_TRACE_URL = 'https://api.adsb.lol/1/trace/full/';
const HEXDB_REGISTRATION_URL = 'https://hexdb.io/api/v2/aircraft?registration=';
const TAR1090_DB_URL = 'https://raw.githubusercontent.com/wiedehopf/tar1090-db/csv/aircraft.csv.gz';
const RELAY_BASE = location.hostname.indexOf('netlify') >= 0 ? '' : 'https://carnet-de-vol3d.netlify.app';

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
  { icao: 'DAAG', iata: 'ALG', name: 'Alger-Houari-Boumédiène' },
  { icao: 'DAOO', iata: 'ORN', name: 'Oran-Ahmed Ben Bella' },
  { icao: 'DABB', iata: 'AAE', name: 'Annaba-Rabah Bitat' },
  { icao: 'DAAE', iata: 'BJA', name: 'Béjaïa-Soummam' },
  { icao: 'DTTA', iata: 'TUN', name: 'Tunis-Carthage' },
  { icao: 'GMMX', iata: 'RAK', name: 'Marrakech-Ménara' },
  { icao: 'GMTT', iata: 'TNG', name: 'Tanger-Ibn Battouta' },
  { icao: 'GMAD', iata: 'AGA', name: 'Agadir-Al Massira' },
  { icao: 'GCLP', iata: 'LPA', name: 'Grande Canarie' },
  { icao: 'LPMA', iata: 'FNC', name: 'Funchal-Madeira' },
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

const DB_NAME = 'carnet-de-vol';
const STORE = 'flights';
const VISIBLE_KEY = 'carnet-de-vol.visible';
const DELETED_KEY = 'carnet-de-vol.deleted';
const LAST_EXPORT_KEY = 'carnet-de-vol.lastExport';
const SHOW_ALL_KEY = 'carnet-de-vol.show-all';
const BACKUP_DAYS = 7;

let flights = [];
let visibleIds = new Set();
let deletedIds = new Map();
let map = null;
let traceLayer = null;
let heatLayer = null;
let legendEl = null;
let airportZoomSave = null;
let showAllFlights = false;

const els = {
  form: document.getElementById('search-form'),
  dlToggle: document.getElementById('dl-toggle'),
  filtersToggle: document.getElementById('filters-toggle'),
  callsign: document.getElementById('callsign'),
  date: document.getElementById('date'),
  reg: document.getElementById('reg'),
  status: document.getElementById('status'),
  btnSearch: document.getElementById('btn-search'),
  list: document.getElementById('flight-list'),
  empty: document.getElementById('empty-message'),
  count: document.getElementById('flight-count'),
  heatToggle: document.getElementById('heat-toggle'),
  directToggle: document.getElementById('direct-toggle'),
  map: document.getElementById('map'),
  chooserOverlay: document.getElementById('chooser-overlay'),
  chooserTitle: document.getElementById('chooser-title'),
  chooserNote: document.getElementById('chooser-note'),
  chooserList: document.getElementById('chooser-list'),
  filterFrom: document.getElementById('filter-from'),
  filterTo: document.getElementById('filter-to'),
  filterDateFrom: document.getElementById('filter-date-from'),
  filterDateTo: document.getElementById('filter-date-to'),
  filterReset: document.getElementById('filter-reset'),
  filterReg: document.getElementById('filter-reg'),
  filterAirline: document.getElementById('filter-airline'),
  filterType: document.getElementById('filter-type'),
  filterRwyDep: document.getElementById('filter-rwy-dep'),
  filterRwyArr: document.getElementById('filter-rwy-arr'),
  rwyDep: document.getElementById('rwy-dep'),
  rwyArr: document.getElementById('rwy-arr'),
  completeBtn: document.getElementById('complete-btn'),
  statsToggle: document.getElementById('stats-toggle'),
  statsAirport: document.getElementById('stats-airport'),
  statsChartDep: document.getElementById('stats-chart-dep'),
  statsChartArr: document.getElementById('stats-chart-arr'),
  statsLegendDep: document.getElementById('stats-legend-dep'),
  statsLegendArr: document.getElementById('stats-legend-arr'),
  statsDepNone: document.getElementById('stats-dep-none'),
  statsArrNone: document.getElementById('stats-arr-none'),
  statsRoutes: document.getElementById('stats-routes'),
  statAvions: document.getElementById('stat-avions'),
  statRoutes: document.getElementById('stat-routes'),
  statAeroports: document.getElementById('stat-aeroports'),
  statPays: document.getElementById('stat-pays'),
  statHeuresBloc: document.getElementById('stat-heures-bloc'),
  statHeuresVol: document.getElementById('stat-heures-vol'),
  statDetail: document.getElementById('stats-detail'),
  filterMonth: document.getElementById('filter-month'),
  filterYear: document.getElementById('filter-year'),
  filterComplete: document.getElementById('filter-complete'),
  showAllBtn: document.getElementById('show-all-btn'),
  sortKey: document.getElementById('sort-key'),
  sortDir: document.getElementById('sort-dir'),
  airportDialog: document.getElementById('airport-dialog'),
  airportTitle: document.getElementById('airport-title'),
  airportNote: document.getElementById('airport-note'),
  airportSearch: document.getElementById('airport-search'),
  airportList: document.getElementById('airport-list'),
  airportCancel: document.getElementById('airport-cancel'),
  chartOverlay: document.getElementById('chart-overlay'),
  chartTitle: document.getElementById('chart-title'),
  chartCanvas: document.getElementById('chart-canvas'),
  chartNote: document.getElementById('chart-note'),
  chartClose: document.getElementById('chart-close'),
  searchFrom: document.getElementById('search-from'),
  searchTo: document.getElementById('search-to'),
  searchSwap: document.getElementById('search-swap'),
  shadeMode: document.getElementById('shade-mode'),
  btnExport: document.getElementById('btn-export'),
  btnSync: document.getElementById('btn-sync'),
  importFile: document.getElementById('import-file'),
};

function setStatus(message, kind = 'info') {
  els.status.textContent = message || '';
  els.status.className = kind;
}

function updateBackupReminder() {
  const el = document.getElementById('backup-reminder');
  if (!el) return;
  const last = Number(localStorage.getItem(LAST_EXPORT_KEY) || 0);
  const due = flights.length > 0 && (!last || Date.now() - last > BACKUP_DAYS * 86400000);
  el.classList.toggle('hidden', !due);
  if (due) {
    el.textContent = last
      ? '💡 Dernière sauvegarde il y a plus d\'une semaine : appuyez sur « Exporter » pour mettre à jour votre fichier de sécurité.'
      : '💡 Pensez à appuyer sur « Exporter » : ce fichier est la sauvegarde de sécurité de votre carnet.';
  }
}

function normalizeCallsign(value) {
  return (value || '').trim().toUpperCase().replace(/[\s\-_.]/g, '');
}

function toIataOrIcao(code) {
  const c = (code || '').trim().toUpperCase();
  const a = airportByIcao.get(c) || airportByIata.get(c);
  if (a && a.iata) return a.iata;
  if (iataDb && c.length === 4 && iataDb[c]) return iataDb[c][0];
  return c;
}

function nearestAirport(lat, lon, maxKm) {
  if (!iataDb || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  let bestSched = null;
  let bestSchedD = maxKm;
  let bestAny = null;
  let bestAnyD = maxKm;
  for (const code in iataDb) {
    const v = iataDb[code];
    if (!Array.isArray(v) || !Number.isFinite(v[2]) || !Number.isFinite(v[3])) continue;
    const d = haversineKm(lat, lon, v[2], v[3]);
    if (v[4] && d < bestSchedD) {
      bestSchedD = d;
      bestSched = { icao: v[1], iata: v[0], lat: v[2], lon: v[3] };
    }
    if (d < bestAnyD) {
      bestAnyD = d;
      bestAny = { icao: v[1], iata: v[0], lat: v[2], lon: v[3] };
    }
  }
  return bestSched || bestAny;
}

const AIRPORT_CONFIRM_KM = 40;

function airportCandidates(endpoint, query) {
  const q = (query || '').trim().toUpperCase();
  const unique = new Map();
  if (iataDb) {
    for (const code in iataDb) {
      const v = iataDb[code];
      if (!Array.isArray(v)) continue;
      if (unique.has(v[1])) continue;
      unique.set(v[1], { icao: v[1], iata: v[0], lat: v[2], lon: v[3], name: v[5] || '' });
    }
  }
  let list = [...unique.values()];
  if (endpoint && Number.isFinite(endpoint.lat) && Number.isFinite(endpoint.lon)) {
    for (const a of list) a.distKm = haversineKm(endpoint.lat, endpoint.lon, a.lat, a.lon);
  }
  if (q) {
    list = list.filter((a) =>
      a.iata.toUpperCase() === q || a.icao.toUpperCase() === q ||
      a.iata.toUpperCase().includes(q) || a.icao.toUpperCase().includes(q) ||
      a.name.toUpperCase().includes(q));
    list.sort((a, b) => {
      const pa = a.iata.toUpperCase() === q || a.icao.toUpperCase() === q ? 0 : 1;
      const pb = b.iata.toUpperCase() === q || b.icao.toUpperCase() === q ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return (a.distKm || 0) - (b.distKm || 0) || a.iata.localeCompare(b.iata);
    });
  } else {
    list.sort((a, b) => (a.distKm || 0) - (b.distKm || 0) || a.iata.localeCompare(b.iata));
  }
  return list.slice(0, 12);
}

function askAirport(role, endpoint, suggestion) {
  return new Promise((resolve) => {
    els.airportTitle.textContent = role === 'dep' ? "Confirmez l'aéroport de départ" : "Confirmez l'aéroport d'arrivée";
    const where = endpoint && Number.isFinite(endpoint.lat) && Number.isFinite(endpoint.lon)
      ? 'Fin de la trace enregistrée : ' + endpoint.lat.toFixed(2) + '°, ' + endpoint.lon.toFixed(2) + '°.'
      : '';
    els.airportNote.textContent = (where ? where + ' ' : '')
      + "La couverture ADS-B s'arrête parfois loin de l'aéroport réel : touchez l'aéroport dans la liste, ou tapez son code (ex. KTT, LFPO) puis « Utiliser ce code ».";
    const render = (query) => {
      els.airportList.innerHTML = '';
      const q = (query || '').trim().toUpperCase();
      if (q.length >= 3 && /^[A-Z0-9]{3,4}$/.test(q)) {
        const exact = airportCandidates(endpoint, q).find((a) => a.iata.toUpperCase() === q || a.icao.toUpperCase() === q);
        const useLi = document.createElement('li');
        useLi.className = 'suggested';
        useLi.textContent = '✈️ Utiliser ce code : ' + q + (exact && exact.name ? ' — ' + exact.name : '');
        useLi.addEventListener('click', () => {
          els.airportDialog.classList.add('hidden');
          if (exact) {
            resolve({ icao: exact.icao, iata: exact.iata, lat: exact.lat, lon: exact.lon });
          } else {
            resolve({ icao: q.length === 4 ? q : '', iata: q.length === 3 ? q : '', lat: null, lon: null });
          }
        });
        els.airportList.appendChild(useLi);
      }
      for (const a of airportCandidates(endpoint, query)) {
        const li = document.createElement('li');
        if (suggestion && suggestion.icao && a.icao === suggestion.icao) li.className = 'suggested';
        const dist = Number.isFinite(a.distKm) ? ' · à ' + Math.round(a.distKm) + ' km de la trace' : '';
        li.textContent = (a.iata || a.icao) + ' — ' + a.name + ' (' + a.icao + ')' + dist;
        li.addEventListener('click', () => {
          els.airportDialog.classList.add('hidden');
          resolve(a);
        });
        els.airportList.appendChild(li);
      }
    };
    render('');
    els.airportSearch.value = '';
    const onSearch = () => render(els.airportSearch.value);
    const onCancel = () => {
      els.airportSearch.removeEventListener('input', onSearch);
      els.airportCancel.removeEventListener('click', onCancel);
      els.airportDialog.classList.add('hidden');
      resolve(null);
    };
    els.airportSearch.removeEventListener('input', onSearch);
    els.airportCancel.removeEventListener('click', onCancel);
    els.airportSearch.addEventListener('input', onSearch);
    els.airportCancel.addEventListener('click', onCancel);
    els.airportDialog.classList.remove('hidden');
  });
}

async function resolveEndpointAirport(routePlace, endpoint, role) {
  if (routePlace && Number.isFinite(routePlace.lat) && Number.isFinite(routePlace.lon)
    && Number.isFinite(endpoint.lat) && Number.isFinite(endpoint.lon)
    && haversineKm(routePlace.lat, routePlace.lon, endpoint.lat, endpoint.lon) < AIRPORT_CONFIRM_KM) {
    return routePlace;
  }
  const near = nearestAirport(endpoint.lat, endpoint.lon, AIRPORT_CONFIRM_KM);
  if (near) return near;
  const chosen = await askAirport(role, endpoint, routePlace);
  return chosen || routePlace || null;
}

const IATA_DB_URL = 'https://davidmegginson.github.io/ourairports-data/airports.csv';
const IATA_DB_KEY = 'carnet-de-vol.iata-db';
const IATA_DB_VERSION = '3';
let iataDb = null;
let iataDbPromise = null;

function parseIataRows(text) {
  const map = {};
  let row = [];
  let field = '';
  let inQuotes = false;
  const endField = () => { row.push(field); field = ''; };
  const endRow = () => {
    endField();
    if (row.length > 13) {
      const iata = row[13].trim().toUpperCase();
      if (/^[A-Z0-9]{3}$/.test(iata)) {
        const lat = parseFloat(row[4]);
        const lon = parseFloat(row[5]);
        const sched = row[11].trim() === 'yes' ? 1 : 0;
        const name = row[3].trim();
        const ident = row[1].trim().toUpperCase();
        const gps = row[12].trim().toUpperCase();
        if (/^[A-Z0-9]{4}$/.test(ident)) map[ident] = [iata, ident, lat, lon, sched, name];
        if (/^[A-Z0-9]{4}$/.test(gps) && gps !== ident) map[gps] = [iata, gps, lat, lon, sched, name];
      }
    }
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') endField();
    else if (ch === '\n') endRow();
    else if (ch !== '\r') field += ch;
  }
  if (field || row.length) endRow();
  return map;
}

function loadIataDb() {
  if (iataDbPromise) return iataDbPromise;
  iataDbPromise = (async () => {
    try {
      const cached = JSON.parse(localStorage.getItem(IATA_DB_KEY) || 'null');
      if (cached && cached.version === IATA_DB_VERSION && cached.map) {
        iataDb = cached.map;
        return;
      }
    } catch {}
    try {
      const res = await fetchWithTimeout(IATA_DB_URL, {}, 30000);
      if (!res.ok) return;
      const map = parseIataRows(await res.text());
      if (Object.keys(map).length > 1000) {
        iataDb = map;
        try {
          localStorage.setItem(IATA_DB_KEY, JSON.stringify({ version: IATA_DB_VERSION, map }));
        } catch {}
      }
    } catch {}
  })();
  return iataDbPromise;
}

function snapPlace(place) {
  if (!place) return place;
  const db = (iataDb && place.icao && iataDb[place.icao.toUpperCase()]) || null;
  if (db && Number.isFinite(db[2]) && Number.isFinite(db[3])) {
    return Object.assign({}, place, { lat: db[2], lon: db[3] });
  }
  return place;
}

function normAircraftType(raw) {
  if (!raw) return raw;
  const orig = String(raw).trim();
  if (!orig) return orig;
  let s = orig.toUpperCase().replace(/[\s._\-]/g, '');
  if (/^[A-Z0-9]{2,4}$/.test(s) && /\d/.test(s) && /[A-Z]/.test(s)) return s;
  s = s.replace(/^(BOEING|AIRBUS|EMBRAER|BOMBARDIER|CANADAIR|DEHAVILLAND|GULFSTREAM|DASSAULT|CESSNA)/, '');
  const rules = [
    [/^B?737MAX10/, 'B3XM'],
    [/^B?737MAX9/, 'B39M'],
    [/^B?737MAX8/, 'B38M'],
    [/^B?7376/, 'B736'],
    [/^B?7377/, 'B737'],
    [/^B?7378/, 'B738'],
    [/^B?7379/, 'B739'],
    [/^B?737$/, 'B737'],
    [/^B?78710/, 'B78X'],
    [/^B?7879/, 'B789'],
    [/^B?7878/, 'B788'],
    [/^B?777300/, 'B77W'],
    [/^B?777200LR/, 'B77L'],
    [/^B?777200/, 'B772'],
    [/^B?7674/, 'B764'],
    [/^B?7673/, 'B763'],
    [/^B?7672/, 'B762'],
    [/^B?7573/, 'B753'],
    [/^B?7572/, 'B752'],
    [/^B?7478/, 'B748'],
    [/^B?7474/, 'B744'],
    [/^A320NEO/, 'A20N'],
    [/^A320/, 'A320'],
    [/^A321NEO/, 'A21N'],
    [/^A321/, 'A321'],
    [/^A319NEO/, 'A19N'],
    [/^A319/, 'A319'],
    [/^A318/, 'A318'],
    [/^A330900/, 'A339'],
    [/^A330800/, 'A338'],
    [/^A330300/, 'A333'],
    [/^A330200/, 'A332'],
    [/^A330/, 'A332'],
    [/^A340600/, 'A346'],
    [/^A340500/, 'A345'],
    [/^A340300/, 'A343'],
    [/^A340200/, 'A342'],
    [/^A340/, 'A343'],
    [/^A3501000/, 'A35K'],
    [/^A350900/, 'A359'],
    [/^A350/, 'A359'],
    [/^A380/, 'A388'],
    [/^A220300/, 'BCS3'],
    [/^A220100/, 'BCS1'],
    [/^A220/, 'BCS3'],
    [/^E195E2/, 'E295'],
    [/^E190E2/, 'E290'],
    [/^E175E2/, 'E275'],
    [/^E195/, 'E195'],
    [/^E190/, 'E190'],
    [/^E175/, 'E175'],
    [/^E170/, 'E170'],
    [/^E145/, 'E145'],
    [/^ATR72600/, 'AT76'],
    [/^ATR72500/, 'AT75'],
    [/^ATR72/, 'AT7'],
    [/^ATR42600/, 'AT6'],
    [/^ATR42500/, 'AT5'],
    [/^ATR42/, 'AT4'],
    [/^DHC8400|^DASH8400|^Q400/, 'DH4D'],
    [/^CRJ1000/, 'CRJX'],
    [/^CRJ900/, 'CRJ9'],
    [/^CRJ700/, 'CR7'],
    [/^CRJ200/, 'CRJ2'],
    [/^CRJ100/, 'CRJ1'],
  ];
  for (const [re, code] of rules) {
    if (re.test(s)) return code;
  }
  return orig;
}

function airportLabel(place) {
  if (!place) return '?';
  const iata = place.iata || '';
  const icao = place.icao || '';
  if (iata.length === 3) return iata.toUpperCase();
  const a = airportByIcao.get(icao.toUpperCase()) || airportByIata.get(iata.toUpperCase());
  if (a && a.iata) return a.iata;
  if (iataDb) {
    if (icao.length === 4 && iataDb[icao.toUpperCase()]) return iataDb[icao.toUpperCase()][0];
    if (iata.length === 4 && iataDb[iata.toUpperCase()]) return iataDb[iata.toUpperCase()][0];
  }
  return iata || icao || '?';
}

function formatTime(unixSeconds) {
  if (!unixSeconds) return '?';
  return new Date(unixSeconds * 1000).toISOString().slice(11, 16) + ' UTC';
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '?';
  const minutes = Math.round(seconds / 60);
  return Math.floor(minutes / 60) + ' h ' + String(minutes % 60).padStart(2, '0');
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

function loadDeleted() {
  try {
    const raw = JSON.parse(localStorage.getItem(DELETED_KEY) || '[]');
    deletedIds = new Map(raw.filter((t) => t && t.id).map((t) => [t.id, t.at || '1970-01-01T00:00:00.000Z']));
  } catch {
    deletedIds = new Map();
  }
}

function saveDeleted() {
  localStorage.setItem(DELETED_KEY, JSON.stringify([...deletedIds].map(([id, at]) => ({ id, at }))));
}

async function syncFlights(silent) {
  try {
    const res = await fetch(RELAY_BASE + '/.netlify/functions/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        flights,
        deleted: [...deletedIds].map(([id, at]) => ({ id, at })),
      }),
    });
    if (!res.ok) {
      if (silent) return;
      throw new Error(res.status === 404
        ? 'la synchronisation n\'est pas encore active sur le serveur (elle le sera au prochain déploiement Netlify)'
        : 'erreur serveur ' + res.status);
    }
    const data = await res.json();
    if (!data || !Array.isArray(data.flights)) throw new Error('réponse inattendue du serveur');
    for (const t of data.deleted || []) {
      if (!t || !t.id) continue;
      deletedIds.set(t.id, t.at || '1970-01-01T00:00:00.000Z');
      if (flights.some((f) => f.id === t.id)) await dbDelete(t.id);
    }
    saveDeleted();
    await dbPutMany(data.flights);
    await reloadFlights();
    if (!silent) setStatus('Synchronisation réussie : ' + data.flights.length + ' vols dans le carnet commun.', 'success');
  } catch (err) {
    if (!silent) setStatus('Synchronisation impossible : ' + err.message, 'error');
  }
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

function fetchWithTimeout(url, options, ms = 25000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(timer));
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

let hexDiag = [];

async function lookupHexByRegistration(reg) {
  hexDiag = [];
  const map = getRegHexMap();
  const cached = map[reg.trim().toUpperCase()];
  if (cached && normalizeHex(cached).length === 6) {
    return { hex: normalizeHex(cached), registration: reg.trim().toUpperCase() };
  }
  for (const candidate of regCandidates(reg)) {
    try {
      const res = await fetchWithTimeout(ADSBDB_REGISTRATION_URL + encodeURIComponent(candidate), {});
      if (!res.ok) {
        hexDiag.push('adsbdb-http' + res.status);
        continue;
      }
      const data = await res.json();
      const r = data && data.response;
      const hex = r ? normalizeHex(r.mode_s) : '';
      if (hex && hex.length === 6) {
        cacheRegHex(reg, hex);
        return { hex, registration: r.registration || candidate, typeCode: r.type || null };
      }
      hexDiag.push('adsbdb-sans-hex');
    } catch {
      hexDiag.push('adsbdb-reseau');
      continue;
    }
  }
  for (const candidate of regCandidates(reg)) {
    const viaFunction = await fetchHexdbRegistration(candidate, 'hexdb-serveur', RELAY_BASE + '/.netlify/functions/hexdb?reg=' + encodeURIComponent(candidate));
    if (viaFunction) {
      cacheRegHex(reg, normalizeHex(viaFunction.hex));
      return { hex: normalizeHex(viaFunction.hex), registration: viaFunction.registration || candidate };
    }
    const direct = await fetchHexdbRegistration(candidate, 'hexdb');
    if (direct) {
      cacheRegHex(reg, normalizeHex(direct.hex));
      return { hex: normalizeHex(direct.hex), registration: direct.registration || candidate };
    }
    for (const relay of HEXDB_RELAYS) {
      const viaRelay = await fetchHexdbRegistration(candidate, 'relais', relay + encodeURIComponent('https://hexdb.io/api/v2/aircraft?registration=' + candidate));
      if (viaRelay) {
        cacheRegHex(reg, normalizeHex(viaRelay.hex));
        return { hex: normalizeHex(viaRelay.hex), registration: viaRelay.registration || candidate };
      }
    }
  }
  return lookupHexInStaticDb(reg);
}

const HEXDB_RELAYS = [
  'https://api.allorigins.win/raw?url=',
  'https://api.codetabs.com/v1/proxy?quest=',
  'https://r.jina.ai/',
];

async function fetchHexdbRegistration(candidate, label, url) {
  const target = url || (HEXDB_REGISTRATION_URL + encodeURIComponent(candidate));
  try {
    const res = await fetchWithTimeout(target, {});
    if (!res.ok) {
      hexDiag.push(label + '-http' + res.status);
      return null;
    }
    const text = await res.text();
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start < 0 || end <= start) {
      hexDiag.push(label + '-reponse-invalide');
      return null;
    }
    const data = JSON.parse(text.slice(start, end + 1));
    const results = Array.isArray(data && data.results) ? data.results : [];
    const hit = results.find((a) => a && normalizeHex(a.hex).length === 6);
    if (!hit) {
      hexDiag.push(label + '-absent');
      return null;
    }
    return { hex: normalizeHex(hit.hex), registration: hit.registration || candidate };
  } catch {
    hexDiag.push(label + '-bloque');
    return null;
  }
}

async function lookupHexInStaticDb(reg) {
  if (typeof DecompressionStream === 'undefined') {
    hexDiag.push('base-non-supportee');
    return null;
  }
  const candidates = new Set(regCandidates(reg));
  setStatus('Consultation de la base mondiale des avions (peut prendre quelques secondes)…', 'info');
  let res;
  try {
    res = await fetchWithTimeout(TAR1090_DB_URL, {}, 120000);
  } catch {
    hexDiag.push('base-reseau');
    return null;
  }
  if (!res.ok || !res.body) {
    hexDiag.push('base-http' + res.status);
    return null;
  }
  try {
    const reader = res.body.pipeThrough(new DecompressionStream('gzip')).getReader();
    const decoder = new TextDecoder();
    let buf = '';
    let linesRead = 0;
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      buf += decoder.decode(chunk.value, { stream: true });
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);
        linesRead += 1;
        const cols = line.split(',');
        const limit = Math.min(cols.length, 8);
        let regPos = -1;
        for (let i = 0; i < limit; i++) {
          if (candidates.has((cols[i] || '').trim().toUpperCase())) {
            regPos = i;
            break;
          }
        }
        if (regPos < 0) continue;
        for (let i = 0; i < limit; i++) {
          if (i === regPos) continue;
          const hex = normalizeHex(cols[i]);
          if (hex.length === 6) {
            cacheRegHex(reg, hex);
            hexDiag.push('base-trouve');
            return { hex, registration: (cols[regPos] || '').trim().toUpperCase() };
          }
        }
      }
    }
    hexDiag.push('base-absent-' + linesRead + 'lignes');
  } catch {
    hexDiag.push('base-lecture');
    return null;
  }
  return null;
}

async function lookupHexByLiveReg(reg) {
  for (const candidate of regCandidates(reg)) {
    for (const base of ['https://api.adsb.lol/v2/reg/', 'https://api.adsb.fi/v2/reg/', 'https://api.airplanes.live/v2/reg/']) {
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
          return { hex, registration: a.r || candidate, typeCode: a.t || null };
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
          return { hex: normalizeHex(a.hex), registration: a.r || null, typeCode: a.t || null };
        }
      } catch {
        continue;
      }
    }
  }
  return null;
}

let traceDiag = [];

const TRACE_RELAYS = [
  'https://api.allorigins.win/raw?url=',
  'https://api.codetabs.com/v1/proxy?quest=',
  'https://r.jina.ai/',
];

async function fetchAdsbLolTrace(hex) {
  traceDiag = [];
  const clean = String(hex).toLowerCase().replace(/[^0-9a-f]/g, '');
  const directUrl = ADSBLOL_TRACE_URL + encodeURIComponent(clean);
  const urls = [
    RELAY_BASE + '/.netlify/functions/trace?hex=' + encodeURIComponent(clean),
    directUrl,
  ];
  for (const relay of TRACE_RELAYS) urls.push(relay + encodeURIComponent(directUrl));
  for (const url of urls) {
    let res;
    try {
      res = await fetchWithTimeout(url, {}, 30000);
    } catch {
      traceDiag.push('reseau');
      continue;
    }
    if (!res.ok) {
      traceDiag.push('http' + res.status);
      continue;
    }
    try {
      const text = await res.text();
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start < 0 || end <= start) {
        traceDiag.push('reponse-invalide');
        continue;
      }
      const data = JSON.parse(text.slice(start, end + 1));
      if (!data || !Array.isArray(data.trace)) {
        traceDiag.push('sans-trace');
        continue;
      }
      traceDiag.push('ok');
      return data;
    } catch {
      traceDiag.push('reponse-invalide');
    }
  }
  return null;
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

const AIRBORNE_FT = 300;

function segmentLegs(points) {
  const legs = [];
  let current = [];
  for (const p of points) {
    if (current.length) {
      const q = current[current.length - 1];
      const gap = p.t - q.t;
      if (gap > 15 * 60) {
        const airborneBoth = q.alt !== null && q.alt > AIRBORNE_FT && p.alt !== null && p.alt > AIRBORNE_FT;
        const movedKm = haversineKm(q.lat, q.lon, p.lat, p.lon);
        if (!airborneBoth || movedKm < 80) {
          legs.push(current);
          current = [];
        }
      }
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
  return Math.floor(new Date(y, m - 1, d).getTime() / 1000);
}

async function saveLegAsFlight(leg, meta) {
  const startPt = leg.points[0];
  const endPt = leg.points[leg.points.length - 1];
  const airPts = leg.points.filter((p) => Number.isFinite(p[3]) && p[3] > 150);
  const routeOrigin = { icao: meta.depIcao, iata: (meta.depIata || '').length === 3 ? meta.depIata : toIataOrIcao(meta.depIcao), lat: meta.originLat, lon: meta.originLon };
  const routeDest = { icao: meta.arrIcao, iata: (meta.arrIata || '').length === 3 ? meta.arrIata : toIataOrIcao(meta.arrIcao), lat: meta.destLat, lon: meta.destLon };
  let origin;
  let destination;
  if (meta.userRoute && meta.userOrigin && meta.userDest) {
    origin = meta.userOrigin;
    destination = meta.userDest;
  } else {
    origin = (await resolveEndpointAirport(routeOrigin, startPt, 'dep')) || routeOrigin;
    destination = (await resolveEndpointAirport(routeDest, endPt, 'arr')) || routeDest;
  }
  const record = {
    id: meta.norm + '-' + meta.dateStr + '-' + meta.hex + '-' + Math.round(leg.start),
    callsign: meta.callsignInput,
    callsignIcao: meta.norm,
    date: meta.dateStr,
    icao24: meta.hex,
    registration: meta.registration,
    aircraftType: meta.aircraftType || null,
    airline: meta.airline || null,
    airlineIata: meta.airlineIata || null,
    origin: { icao: origin.icao || '', iata: origin.iata || '', lat: origin.lat, lon: origin.lon },
    destination: { icao: destination.icao || '', iata: destination.iata || '', lat: destination.lat, lon: destination.lon },
    firstSeen: Math.round(leg.start),
    lastSeen: Math.round(leg.end),
    blockOut: Math.round(startPt.t),
    takeoff: Math.round((airPts[0] || startPt).t),
    landing: Math.round((airPts[airPts.length - 1] || endPt).t),
    blockIn: Math.round(endPt.t),
    path: leg.points.map((p) => [Math.round(p.t), p.lat, p.lon, p.alt, 0, false]),
    rwyDep: meta.rwyDep || null,
    rwyArr: meta.rwyArr || null,
    source: 'adsb.lol',
    fetchedAt: new Date().toISOString(),
  };
  try {
    await dbPutMany([record]);
  } catch (err) {
    setStatus('Impossible d\'enregistrer le vol localement : ' + err, 'error');
    return;
  }
  deletedIds.delete(record.id);
  saveDeleted();
  visibleIds.add(record.id);
  saveVisible();
  await reloadFlights();
  setStatus('Vol ' + record.callsign + ' du ' + record.date + ' enregistré : ' + airportLabel(record.origin) + ' → ' + airportLabel(record.destination) + ', ' + Math.round((record.lastSeen - record.firstSeen) / 60) + ' minutes de vol.', 'success');
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (x) => x * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * 6371 * Math.asin(Math.sqrt(s));
}

function greatCirclePoints(a, b, maxDeg) {
  const toRad = (x) => x * Math.PI / 180;
  const toDeg = (x) => x * 180 / Math.PI;
  const lat1 = toRad(a.lat), lon1 = toRad(a.lon);
  const lat2 = toRad(b.lat), lon2 = toRad(b.lon);
  const d = 2 * Math.asin(Math.sqrt(
    Math.pow(Math.sin((lat2 - lat1) / 2), 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.pow(Math.sin((lon2 - lon1) / 2), 2)));
  if (!Number.isFinite(d) || d < 1e-9) return [[a.lat, a.lon], [b.lat, b.lon]];
  const n = Math.max(2, Math.min(96, Math.ceil(toDeg(d) / (maxDeg || 2))));
  const A = [Math.cos(lat1) * Math.cos(lon1), Math.cos(lat1) * Math.sin(lon1), Math.sin(lat1)];
  const B = [Math.cos(lat2) * Math.cos(lon2), Math.cos(lat2) * Math.sin(lon2), Math.sin(lat2)];
  const sinD = Math.sin(d);
  const pts = [];
  let prevLon = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const w1 = Math.sin((1 - t) * d) / sinD;
    const w2 = Math.sin(t * d) / sinD;
    const x = w1 * A[0] + w2 * B[0];
    const y = w1 * A[1] + w2 * B[1];
    const z = w1 * A[2] + w2 * B[2];
    const lat = toDeg(Math.asin(Math.max(-1, Math.min(1, z))));
    let lon = toDeg(Math.atan2(y, x));
    if (prevLon !== null) lon += 360 * Math.round((prevLon - lon) / 360);
    prevLon = lon;
    pts.push([lat, lon]);
  }
  return pts;
}

function legNear(leg, lat, lon, position) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  const p = position === 'start' ? leg.points[0] : leg.points[leg.points.length - 1];
  return haversineKm(p.lat, p.lon, lat, lon) < 80;
}

function legMatchesRoute(leg, meta) {
  if (meta.userRoute) {
    return legNear(leg, meta.originLat, meta.originLon, 'start') &&
      !legNear(leg, meta.originLat, meta.originLon, 'end');
  }
  return legNear(leg, meta.originLat, meta.originLon, 'start') &&
    legNear(leg, meta.destLat, meta.destLon, 'end');
}

function legRouteLabel(leg, meta) {
  const startPt = leg.points[0];
  const endPt = leg.points[leg.points.length - 1];
  if (meta.userRoute) {
    const dep = legNear(leg, meta.destLat, meta.destLon, 'start') ? meta.arrIata : meta.depIata;
    const arr = legNear(leg, meta.destLat, meta.destLon, 'end') ? meta.arrIata
      : (legNear(leg, meta.originLat, meta.originLon, 'end') ? meta.depIata : meta.arrIata);
    return (dep || '?') + ' → ' + (arr || '?');
  }
  const dep = legNear(leg, meta.originLat, meta.originLon, 'start')
    ? { icao: meta.depIcao, iata: meta.depIata }
    : (nearestAirport(startPt.lat, startPt.lon, 80) || { icao: meta.depIcao, iata: meta.depIata });
  const arr = legNear(leg, meta.destLat, meta.destLon, 'end')
    ? { icao: meta.arrIcao, iata: meta.arrIata }
    : (nearestAirport(endPt.lat, endPt.lon, 80) || { icao: meta.arrIcao, iata: meta.arrIata });
  return airportLabel(dep) + ' → ' + airportLabel(arr);
}

const chooserQueue = [];

function openLegChooser(legs, meta, fallbackNote) {
  chooserQueue.push({ legs, meta, fallbackNote });
  if (els.chooserOverlay.classList.contains('hidden')) showNextChooser();
}

function showNextChooser() {
  const next = chooserQueue.shift();
  if (!next) {
    els.chooserOverlay.classList.add('hidden');
    return;
  }
  els.chooserTitle.textContent = 'Plusieurs vols possibles — ' + next.meta.callsignInput;
  els.chooserNote.textContent = next.fallbackNote
    ? 'Aucun vol le ' + next.meta.dateStr + ' dans la trace. Voici les vols récents disponibles pour cet avion — ne choisissez que le vôtre.'
    : 'Plusieurs vols trouvés pour cet avion. Choisissez celui de votre carnet.';
  els.chooserList.innerHTML = '';
  for (const leg of next.legs) {
    const li = document.createElement('li');
    li.textContent = legRouteLabel(leg, next.meta) + ' · ' + formatTime(leg.start) + ' → ' + formatTime(leg.end) +
      ' · ' + formatDuration(leg.end - leg.start) + ' · ' + distanceNm(leg.points.map((p) => [p.lat, p.lon])) + ' NM';
    li.addEventListener('click', async () => {
      els.chooserOverlay.classList.add('hidden');
      await saveLegAsFlight(leg, next.meta);
      showNextChooser();
    });
    els.chooserList.appendChild(li);
  }
  els.chooserOverlay.classList.remove('hidden');
}

async function lookupRoute(callsign) {
  try {
    const res = await fetchWithTimeout(ADSBDB_URL + encodeURIComponent(callsign), {});
    if (!res.ok) return null;
    const data = await res.json();
    const r = data && data.response;
    if (!r || !r.flightroute) return null;
    return {
      callsignIcao: r.callsign_icao || (r.flightroute && r.flightroute.callsign_icao) || null,
      origin: r.flightroute.origin || null,
      destination: r.flightroute.destination || null,
      aircraft: r.aircraft || null,
      airline: (r.flightroute && r.flightroute.airline) || null,
    };
  } catch {
    return null;
  }
}

function findAirportByCode(code) {
  const c = (code || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{3,4}$/.test(c)) return null;
  if (iataDb) {
    const v = iataDb[c];
    if (Array.isArray(v) && Number.isFinite(v[2]) && Number.isFinite(v[3])) {
      return { icao: v[1], iata: v[0], lat: v[2], lon: v[3] };
    }
    for (const k in iataDb) {
      const w = iataDb[k];
      if (Array.isArray(w) && w[0] === c && Number.isFinite(w[2]) && Number.isFinite(w[3])) {
        return { icao: w[1], iata: w[0], lat: w[2], lon: w[3] };
      }
    }
  }
  const a = airportByIcao.get(c) || airportByIata.get(c);
  if (a) return { icao: a.icao, iata: a.iata || c, lat: null, lon: null };
  return null;
}

const LAST_ROUTE_KEY = 'carnet-de-vol.last-route';

function saveLastRoute(from, to) {
  try { localStorage.setItem(LAST_ROUTE_KEY, JSON.stringify({ from, to })); } catch (e) { /* sans gravité */ }
}

function loadLastRoute() {
  try {
    const saved = JSON.parse(localStorage.getItem(LAST_ROUTE_KEY) || 'null');
    if (saved && saved.from && saved.to) {
      els.searchFrom.value = saved.from;
      els.searchTo.value = saved.to;
    } else {
      els.searchFrom.value = 'ORY';
    }
  } catch (e) {
    els.searchFrom.value = 'ORY';
  }
}

async function handleSearch(event) {
  event.preventDefault();
  const raw = els.callsign.value.trim();
  const dateStr = els.date.value;
  if (!raw || !dateStr) return;
  const callsigns = [...new Set(raw.toUpperCase().split(/[,;\s/]+/).map((c) => c.trim()).filter(Boolean))];
  const regInput = els.reg.value.trim();
  els.btnSearch.disabled = true;
  try {
    for (let i = 0; i < callsigns.length; i++) {
      const prefix = callsigns.length > 1 ? 'Vol ' + (i + 1) + '/' + callsigns.length + ' (' + callsigns[i] + ') — ' : '';
      await searchOneFlight(callsigns[i], dateStr, regInput, prefix);
    }
  } finally {
    els.btnSearch.disabled = false;
  }
}

async function searchOneFlight(callsignInput, dateStr, regInput, prefix) {
  try {
    const norm = normalizeCallsign(callsignInput);
    setStatus(prefix + 'Consultation de la base des numéros de vol (adsbdb)…', 'info');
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
      aircraftType: route && route.aircraft ? (route.aircraft.type || route.aircraft.icao_type || null) : null,
      airline: route && route.airline ? route.airline.name : null,
      airlineIata: route && route.airline ? (route.airline.iata || null) : null,
      depIcao: (route && route.origin && route.origin.icao_code) || '',
      arrIcao: (route && route.destination && route.destination.icao_code) || '',
      depIata: (route && route.origin && route.origin.iata_code) || '',
      arrIata: (route && route.destination && route.destination.iata_code) || '',
      originLat: route && route.origin ? route.origin.latitude : null,
      originLon: route && route.origin ? route.origin.longitude : null,
      destLat: route && route.destination ? route.destination.latitude : null,
      destLon: route && route.destination ? route.destination.longitude : null,
      rwyDep: (els.rwyDep && els.rwyDep.value.trim().toUpperCase()) || null,
      rwyArr: (els.rwyArr && els.rwyArr.value.trim().toUpperCase()) || null,
    };
    const fromInput = els.searchFrom.value.trim().toUpperCase();
    const toInput = els.searchTo.value.trim().toUpperCase();
    if (fromInput || toInput) {
      if (!fromInput || !toInput) {
        setStatus(prefix + 'Renseignez les deux aéroports (Départ et Arrivée), ou aucun des deux.', 'error');
        return;
      }
      await loadIataDb();
      const depApt = findAirportByCode(fromInput);
      const arrApt = findAirportByCode(toInput);
      if (!depApt) {
        setStatus(prefix + 'Aéroport de départ « ' + fromInput + ' » inconnu : vérifiez le code (3 lettres, ex. ORY).', 'error');
        return;
      }
      if (!arrApt) {
        setStatus(prefix + 'Aéroport d\'arrivée « ' + toInput + ' » inconnu : vérifiez le code (3 lettres, ex. AGA).', 'error');
        return;
      }
      meta.depIcao = depApt.icao || '';
      meta.depIata = depApt.iata || fromInput;
      meta.originLat = depApt.lat;
      meta.originLon = depApt.lon;
      meta.arrIcao = arrApt.icao || '';
      meta.arrIata = arrApt.iata || toInput;
      meta.destLat = arrApt.lat;
      meta.destLon = arrApt.lon;
      meta.userRoute = true;
      meta.userOrigin = { icao: meta.depIcao, iata: meta.depIata, lat: depApt.lat, lon: depApt.lon };
      meta.userDest = { icao: meta.arrIcao, iata: meta.arrIata, lat: arrApt.lat, lon: arrApt.lon };
      saveLastRoute(fromInput, toInput);
    }
    const liveCandidates = [norm];
    if (route && route.callsignIcao) liveCandidates.push(normalizeCallsign(route.callsignIcao));

    if (meta.hex) {
      setStatus(prefix + 'Avion identifié via le numéro de vol.', 'info');
    }
    if (!meta.hex && regInput) {
      setStatus(prefix + 'Recherche de l\'avion par immatriculation…', 'info');
      const found = await lookupHexByRegistration(regInput);
      if (found) {
        meta.hex = found.hex;
        meta.registration = found.registration;
        if (!meta.aircraftType && found.typeCode) meta.aircraftType = found.typeCode;
        setStatus(prefix + 'Avion identifié : ' + found.registration + '.', 'info');
      }
    }
    if (!meta.hex && regInput) {
      setStatus(prefix + 'Recherche de l\'avion en direct par immatriculation…', 'info');
      const found = await lookupHexByLiveReg(regInput);
      if (found) {
        meta.hex = found.hex;
        meta.registration = found.registration;
        if (!meta.aircraftType && found.typeCode) meta.aircraftType = found.typeCode;
        setStatus(prefix + 'Avion identifié en direct : ' + found.registration + '.', 'info');
      }
    }
    if (!meta.hex) {
      setStatus(prefix + 'Recherche de l\'avion en vol (données en direct)…', 'info');
      const found = await lookupHexByLiveCallsign(liveCandidates);
      if (found) {
        meta.hex = found.hex;
        if (found.registration) meta.registration = found.registration;
        if (!meta.aircraftType && found.typeCode) meta.aircraftType = found.typeCode;
        setStatus(prefix + 'Avion identifié en direct : ' + (found.registration || meta.hex.toUpperCase()) + '.', 'info');
      }
    }
    if (!meta.hex) {
      if (regInput) {
        setStatus(prefix + 'Avion introuvable pour l\'instant : l\'avion n\'emet plus et son immatriculation n\'est pas dans la base. Reessayez juste apres l\'atterrissage de votre prochain vol : il sera identifie automatiquement. (detail : ' + hexDiag.join(', ') + ')', 'error');
      } else {
        setStatus(prefix + 'Impossible d\'identifier l\'avion pour ce numéro. Ajoutez son immatriculation (elle sera mémorisée), ou réessayez juste après l\'atterrissage : l\'avion est alors identifié automatiquement.', 'error');
      }
      return;
    }
    setStatus(prefix + 'Avion ' + meta.hex.toUpperCase() + (meta.registration ? ' (' + meta.registration + ')' : '') + '. Téléchargement de la trace (adsb.lol)…', 'info');
    const data = await fetchAdsbLolTrace(meta.hex);
    if (!meta.aircraftType && data && data.t) meta.aircraftType = data.t;
    const points = parseAdsbLolPoints(data);
    if (!points.length) {
      setStatus(prefix + 'Pas de trace disponible pour cet avion. adsb.lol conserve les vols très récents : récupérez la trace le soir même ou le lendemain du vol. (code ' + String(meta.hex).toUpperCase() + ' · ' + traceDiag.join(', ') + ')', 'error');
      return;
    }
    const legs = segmentLegs(points);
    const dayStart = utcDayStart(dateStr);
    const dayLegs = legs.filter((leg) => leg.start >= dayStart && leg.start < dayStart + 86400);
    const matchingLegs = dayLegs.filter((leg) => legMatchesRoute(leg, meta));
    if (matchingLegs.length === 1) {
      await saveLegAsFlight(matchingLegs[0], meta);
    } else if (matchingLegs.length > 1) {
      openLegChooser(matchingLegs, meta, false);
    } else if (dayLegs.length > 1) {
      openLegChooser(dayLegs, meta, false);
    } else if (legs.length) {
      openLegChooser(legs, meta, true);
    } else {
      setStatus(prefix + 'Trace disponible mais trop courte pour identifier un vol complet. Réessayez après l\'atterrissage.', 'error');
    }
  } catch (err) {
    setStatus(prefix + (err.message || 'Erreur inattendue pendant la recherche.'), 'error');
  }
}

const VALUE_RAMP = [
  [0, [0, 230, 118]],
  [0.33, [198, 255, 0]],
  [0.55, [255, 234, 0]],
  [0.78, [255, 145, 0]],
  [1, [255, 45, 149]],
];

function rampColor(stops, t) {
  const x = Math.max(0, Math.min(1, t));
  for (let i = 1; i < stops.length; i++) {
    if (x <= stops[i][0]) {
      const [p0, c0] = stops[i - 1];
      const [p1, c1] = stops[i];
      const f = (x - p0) / (p1 - p0 || 1);
      return mixColor(c0, c1, f);
    }
  }
  return stops[stops.length - 1][1];
}

function valueRampRgb(t) {
  return rampColor(VALUE_RAMP, t);
}

function mixColor(a, b, t) {
  return a.map((c, i) => Math.round(c + (b[i] - c) * t));
}

function durationScale() {
  let min = Infinity;
  let max = -Infinity;
  for (const f of flights) {
    const s = airStats(f).seconds;
    if (s <= 0) continue;
    if (s < min) min = s;
    if (s > max) max = s;
  }
  if (!Number.isFinite(min) || max - min < 60) return null;
  return { min, max };
}

const COLOR_MODE_KEY = 'carnet-de-vol.color-mode';
const SHADE_MODES = ['progress', 'none', 'alt', 'speed', 'duration', 'dist'];
const UNI_COLOR = [0, 229, 255];
let shadeMode = 'progress';

function loadColorMode() {
  let shade = 'progress';
  const raw = localStorage.getItem(COLOR_MODE_KEY);
  if (raw) {
    try {
      const saved = JSON.parse(raw);
      if (saved && saved.v === 3 && SHADE_MODES.includes(saved.shade)) shade = saved.shade;
    } catch (e) { /* préférence illisible : valeur par défaut */ }
  }
  shadeMode = shade;
  if (els.shadeMode) els.shadeMode.value = shadeMode;
}

function saveColorMode() {
  localStorage.setItem(COLOR_MODE_KEY, JSON.stringify({ v: 3, shade: shadeMode }));
}

function metricValue(f, mode) {
  const stats = airStats(f);
  if (mode === 'speed') return stats.kt;
  if (mode === 'dist') return stats.nm;
  return stats.seconds;
}

function metricScale(mode, list) {
  let min = Infinity;
  let max = -Infinity;
  for (const f of (Array.isArray(list) ? list : flights)) {
    const v = metricValue(f, mode);
    if (!Number.isFinite(v) || v <= 0) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (!Number.isFinite(min) || max - min < 0.0001) return null;
  return { min, max };
}

function metricNorm(f, scale) {
  const v = metricValue(f, shadeMode);
  if (!scale) return 0.5;
  return Math.max(0, Math.min(1, (v - scale.min) / (scale.max - scale.min)));
}

function flightColorRgb(f, scale) {
  if (shadeMode === 'speed' || shadeMode === 'duration' || shadeMode === 'dist') {
    return valueRampRgb(metricNorm(f, scale));
  }
  return UNI_COLOR.slice();
}

function flightColor(f, scale) {
  return 'rgb(' + flightColorRgb(f, scale).join(',') + ')';
}

function flightSeries(f) {
  const pts = (f.path || []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]));
  const raw = [];
  for (let i = 0; i < pts.length; i++) {
    let kt = null;
    if (i > 0) {
      const q = pts[i - 1];
      const dt = pts[i][0] - q[0];
      if (dt > 0) kt = haversineKm(q[1], q[2], pts[i][1], pts[i][2]) / (dt / 3600) / 1.852;
    }
    raw.push({ t: pts[i][0], alt: Number.isFinite(pts[i][3]) ? Math.max(0, pts[i][3]) : 0, kt });
  }
  const win = 6;
  return raw.map((p, i) => {
    if (p.kt === null) return { t: p.t, alt: p.alt, kt: null };
    let sum = 0;
    let n = 0;
    for (let j = Math.max(0, i - win); j <= Math.min(raw.length - 1, i + win); j++) {
      if (raw[j].kt !== null) { sum += raw[j].kt; n++; }
    }
    return { t: p.t, alt: p.alt, kt: n ? sum / n : null };
  });
}

function drawFlightChart(f, targetCanvas, chartH) {
  const canvas = targetCanvas || els.chartCanvas;
  const series = flightSeries(f);
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(280, (canvas.parentElement.clientWidth || 600) - 24);
  const h = chartH || 300;
  const m = { l: 56, r: 56, t: 12, b: 30 };
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (series.length < 2) return;

  const t0 = series[0].t;
  const t1 = series[series.length - 1].t;
  const maxAlt = 43000;
  const maxKt = 600;
  const x = (t) => m.l + (t - t0) / (t1 - t0 || 1) * (w - m.l - m.r);
  const yAlt = (a) => h - m.b - (a / maxAlt) * (h - m.t - m.b);
  const yKt = (k) => h - m.b - (k / maxKt) * (h - m.t - m.b);

  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#666';
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const yy = m.t + (h - m.t - m.b) * i / 4;
    ctx.beginPath();
    ctx.moveTo(m.l, yy);
    ctx.lineTo(w - m.r, yy);
    ctx.stroke();
    const altV = Math.round(maxAlt * (1 - i / 4));
    const ktV = Math.round(maxKt * (1 - i / 4));
    ctx.textAlign = 'right';
    ctx.fillText(String(altV), m.l - 6, yy + 4);
    ctx.textAlign = 'left';
    ctx.fillText(String(ktV), w - m.r + 6, yy + 4);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#666';
  for (let i = 0; i <= 4; i++) {
    const tt = t0 + (t1 - t0) * i / 4;
    const label = new Date(tt * 1000).toISOString().slice(11, 16);
    ctx.fillText(label, x(tt), h - 10);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#00c853';
  ctx.fillText('alt (ft)', 4, m.t + 8);
  ctx.fillStyle = '#ff2d95';
  ctx.textAlign = 'right';
  ctx.fillText('vit (kt)', w - 4, m.t + 8);

  const line = (getY, key, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let started = false;
    for (const p of series) {
      if (p[key] === null || !Number.isFinite(p[key])) continue;
      const px = x(p.t);
      const py = getY(p[key]);
      if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };
  line(yAlt, 'alt', '#00c853');
  line(yKt, 'kt', '#ff2d95');
}

function openFlightChart(f) {
  els.chartTitle.textContent = f.callsign + ' — ' + f.date + ' · profil du vol';
  const stats = airStats(f);
  els.chartNote.textContent = 'Vert : altitude (ft). Rose : vitesse sol (kt), lissée. '
    + stats.nm + ' NM · ' + formatDuration(stats.seconds) + (stats.kt ? ' · ' + Math.round(stats.kt) + ' kt de moyenne' : '') + '.';
  els.chartOverlay.classList.remove('hidden');
  requestAnimationFrame(() => drawFlightChart(f));
}

function flightMaxAltFt(f) {
  let max = 0;
  for (const p of f.path || []) {
    if (Array.isArray(p) && Number.isFinite(p[3]) && p[3] > max) max = p[3];
  }
  return max;
}

function rampCssGradient(stops) {
  return 'linear-gradient(90deg, ' + stops.map(([p, c]) => 'rgb(' + c.join(',') + ') ' + Math.round(p * 100) + '%').join(', ') + ')';
}

function updateLegend() {
  if (!legendEl) return;
  if (els.directToggle && els.directToggle.checked) {
    legendEl.title = 'Traces directes : une ligne par route (aller et retour comptés ensemble). La ligne la plus épaisse = votre route la plus parcourue.';
    legendEl.innerHTML = '<span class="legend-row"><span class="legend-bar" style="background:rgb(0,102,255);height:1px"></span><em>1 vol</em></span>'
      + '<span class="legend-row"><span class="legend-bar" style="background:rgb(0,102,255);height:12px"></span><em>route la plus parcourue</em></span>';
    return;
  }
  if (els.heatToggle && els.heatToggle.checked) {
    legendEl.title = 'Carte de chaleur : jaune pâle = volé rarement, rouge = très fréquenté. Les zones de passage fréquent s\'illuminent.';
    legendEl.innerHTML = '<span class="legend-bar" style="background:linear-gradient(90deg,rgb(255,214,110),rgb(255,150,40),rgb(238,80,30),rgb(168,10,20))"></span>'
      + '<em>fréquence : rare → très fréquenté</em>';
    return;
  }
  const metricOn = shadeMode === 'speed' || shadeMode === 'duration' || shadeMode === 'dist';
  const label = shadeMode === 'speed' ? 'vitesse sol' : (shadeMode === 'dist' ? 'distance' : 'durée');
  const fmt = (v) => shadeMode === 'duration' ? formatDuration(v) : Math.round(v) + (shadeMode === 'speed' ? ' kt' : ' NM');
  const rangeText = (scale) => scale ? fmt(scale.min) + ' → ' + fmt(scale.max) : 'pas assez de vols';
  if (shadeMode === 'alt') {
    legendEl.title = 'Vert = au sol ou basse altitude, puis jaune, orange, rouge = haute altitude.';
    legendEl.innerHTML = '<span class="legend-bar" style="background:'
      + rampCssGradient(ALT_COLOR_STOPS.map(([ft, c]) => [ft / 40000, c])) + '"></span>'
      + '<em>altitude : basse → haute</em>';
  } else if (shadeMode === 'progress') {
    legendEl.title = 'Bleu = montée, dégradé bleu → orange pendant la croisière, orange = descente.';
    legendEl.innerHTML = '<span class="legend-bar" style="background:linear-gradient(90deg,rgb(0,102,255),rgb(255,122,0))"></span>'
      + '<em>départ → arrivée</em>';
  } else if (metricOn) {
    const scale = metricScale(shadeMode, visibleFlights());
    legendEl.title = 'Du vert fluo au rose fluo : vitesse sol le long de la trace (comme pour l\'altitude).';
    legendEl.innerHTML = '<span class="legend-bar" style="background:' + rampCssGradient(VALUE_RAMP) + '"></span>'
      + '<em>' + label + ' : ' + rangeText(scale) + '</em>';
  } else {
    legendEl.title = 'Toutes les traces en une seule couleur.';
    legendEl.innerHTML = '<span><i style="background:rgb(' + UNI_COLOR.join(',') + ')"></i>Toutes les traces</span>';
  }
}

const HEAT_CELL = 0.02;
const HEAT_SEGS_PAR_VOL = 140;

function heatCellsOfSeg(seg) {
  const cells = new Set();
  const lats = [seg[0][0], seg[1][0], (seg[0][0] + seg[1][0]) / 2];
  const lons = [seg[0][1], seg[1][1], (seg[0][1] + seg[1][1]) / 2];
  for (let k = 0; k < 3; k++) {
    cells.add(Math.round(lats[k] / HEAT_CELL) + ':' + Math.round(lons[k] / HEAT_CELL));
  }
  return cells;
}

function filamentColorRgb(t) {
  const stops = [
    [0, [255, 214, 110]],
    [0.35, [255, 150, 40]],
    [0.65, [238, 80, 30]],
    [1, [168, 10, 20]],
  ];
  if (t <= 0) return stops[0][1].slice();
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const t0 = stops[i - 1][0];
      const t1 = stops[i][0];
      const a = stops[i - 1][1];
      const b = stops[i][1];
      const k = (t - t0) / (t1 - t0);
      return [0, 1, 2].map((c) => Math.round(a[c] + (b[c] - a[c]) * k));
    }
  }
  return stops[stops.length - 1][1].slice();
}

function heatSegmentsAll(list) {
  const cellFlights = new Map();
  const perFlight = list.map((f) => {
    const pts = pathPoints(f);
    const step = Math.max(1, Math.ceil(pts.length / HEAT_SEGS_PAR_VOL));
    const segs = [];
    for (let i = step; i < pts.length; i += step) {
      segs.push([[pts[i - step][0], pts[i - step][1]], [pts[i][0], pts[i][1]]]);
    }
    return segs;
  });
  perFlight.forEach((segs, idx) => {
    for (const seg of segs) {
      for (const c of heatCellsOfSeg(seg)) {
        if (!cellFlights.has(c)) cellFlights.set(c, new Set());
        cellFlights.get(c).add(idx);
      }
    }
  });
  return perFlight.map((segs, idx) => segs.map((seg) => {
    const seen = new Set();
    for (const c of heatCellsOfSeg(seg)) {
      for (const other of cellFlights.get(c) || []) {
        if (other !== idx) seen.add(other);
      }
    }
    return { a: seg[0], b: seg[1], count: seen.size + 1 };
  }));
}

const HeatCanvas = L.Layer.extend({
  initialize: function (segs) { this._segs = segs; },
  onAdd: function (map) {
    this._map = map;
    const canvas = L.DomUtil.create('canvas', 'leaflet-zoom-hide');
    this._canvas = canvas;
    const pane = map.getPanes().overlayPane;
    pane.insertBefore(canvas, pane.firstChild);
    map.on('moveend zoomend resize viewreset', this._reset, this);
    this._reset();
  },
  onRemove: function (map) {
    map.off('moveend zoomend resize viewreset', this._reset, this);
    if (this._canvas && this._canvas.parentNode) {
      this._canvas.parentNode.removeChild(this._canvas);
    }
    this._canvas = null;
  },
  _reset: function () {
    if (!this._map || !this._canvas) return;
    const map = this._map;
    const size = map.getSize();
    this._canvas.width = size.x;
    this._canvas.height = size.y;
    L.DomUtil.setPosition(this._canvas, map.containerPointToLayerPoint([0, 0]));
    this._draw();
  },
  _draw: function () {
    const map = this._map;
    if (!map) return;
    const ctx = this._canvas.getContext('2d');
    ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);
    if (!this._segs.length) return;
    let maxCount = 1;
    for (const seg of this._segs) {
      if (seg.count > maxCount) maxCount = seg.count;
    }
    const logMax = Math.log(maxCount);
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';
    for (const seg of this._segs) {
      const p1 = map.latLngToContainerPoint(seg.a);
      const p2 = map.latLngToContainerPoint(seg.b);
      const t = maxCount > 1 ? Math.max(0, Math.log(seg.count) / logMax) : 0;
      const c = filamentColorRgb(t);
      ctx.strokeStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.10)';
      ctx.lineWidth = 2.5 + 3.5 * t;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  },
});

const PROGRESS_FROM = [0, 102, 255];
const PROGRESS_TO = [255, 122, 0];

function progressColorRgb(t) {
  const x = Math.max(0, Math.min(1, t));
  return [0, 1, 2].map((c) => Math.round(PROGRESS_FROM[c] + (PROGRESS_TO[c] - PROGRESS_FROM[c]) * x));
}

function progressPhases(pts) {
  if (!Array.isArray(pts) || pts.length < 4) return null;
  const alts = pts.map((p) => (Array.isArray(p) && Number.isFinite(p[3]) ? p[3] : null));
  let last = null;
  for (let i = 0; i < alts.length; i++) {
    if (alts[i] === null) alts[i] = last; else last = alts[i];
  }
  let nxt = null;
  for (let i = alts.length - 1; i >= 0; i--) {
    if (alts[i] === null) alts[i] = nxt; else nxt = alts[i];
  }
  if (alts.some((a) => a === null)) return null;
  const valid = alts.filter((a) => a > 0 && a <= 50000);
  if (valid.length < 4) return null;
  const sorted = [...valid].sort((a, b) => a - b);
  const cruise = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))];
  if (!(cruise > 0)) return null;
  const threshold = cruise * 0.9;
  let climbEnd = -1;
  for (let i = 0; i < alts.length; i++) {
    if (alts[i] >= threshold) { climbEnd = i; break; }
  }
  let descentStart = alts.length;
  for (let i = alts.length - 1; i >= 0; i--) {
    if (alts[i] >= threshold) { descentStart = i + 1; break; }
  }
  if (climbEnd < 0 || descentStart - climbEnd < 2) return null;
  return { climbEnd, descentStart };
}

function progressSegments(f, cap) {
  const raw = (Array.isArray(f.path) ? f.path : [])
    .filter((p) => Array.isArray(p) && Number.isFinite(p[1]) && Number.isFinite(p[2]));
  const pts = raw.map((p) => [p[1], p[2]]);
  const step = Math.max(1, Math.ceil(pts.length / (cap || 300)));
  const phases = progressPhases(raw);
  const segs = [];
  for (let i = step; i < pts.length; i += step) {
    let t;
    if (phases) {
      if (i <= phases.climbEnd) t = 0;
      else if (i >= phases.descentStart) t = 1;
      else t = (i - phases.climbEnd) / (phases.descentStart - phases.climbEnd);
    } else {
      t = i / Math.max(1, pts.length - 1);
    }
    segs.push({ a: [pts[i - step][0], pts[i - step][1]], b: [pts[i][0], pts[i][1]], color: 'rgb(' + progressColorRgb(t).join(',') + ')' });
  }
  return segs;
}

const ALT_COLOR_STOPS = [
  [0, [0, 200, 90]],
  [10000, [255, 235, 59]],
  [20000, [255, 152, 0]],
  [30000, [244, 67, 54]],
  [40000, [183, 28, 28]],
];

function altitudeColorRgb(altFt) {
  const ft = Math.max(0, altFt || 0);
  if (ft >= ALT_COLOR_STOPS[ALT_COLOR_STOPS.length - 1][0]) {
    return ALT_COLOR_STOPS[ALT_COLOR_STOPS.length - 1][1];
  }
  for (let i = 1; i < ALT_COLOR_STOPS.length; i++) {
    const [hi, hiCol] = ALT_COLOR_STOPS[i];
    const [lo, loCol] = ALT_COLOR_STOPS[i - 1];
    if (ft <= hi) {
      const t = (ft - lo) / (hi - lo);
      return mixColor(loCol, hiCol, t);
    }
  }
  return ALT_COLOR_STOPS[0][1];
}

function altitudeSegments(f, cap) {  const pts = (f.path || []).filter((p) => Array.isArray(p) && Number.isFinite(p[1]) && Number.isFinite(p[2]) && Number.isFinite(p[3]));
  const step = Math.max(1, Math.ceil(pts.length / (cap || 300)));
  const segs = [];
  for (let i = step; i < pts.length; i += step) {
    const a = pts[i - step];
    const b = pts[i];
    const altFt = Math.max(0, (a[3] + b[3]) / 2);
    segs.push({ a: [a[1], a[2]], b: [b[1], b[2]], color: 'rgb(' + altitudeColorRgb(altFt).join(',') + ')' });
  }
  return segs;
}

function speedSegments(f, scale, cap) {
  const series = flightSeries(f);
  const pts = (f.path || []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]));
  if (series.length !== pts.length || series.length < 2) return [];
  const step = Math.max(1, Math.ceil(series.length / (cap || 300)));
  const segs = [];
  for (let i = step; i < series.length; i += step) {
    const ktA = series[i - step].kt;
    const ktB = series[i].kt;
    if (ktA === null || ktB === null) continue;
    const kt = (ktA + ktB) / 2;
    const t = scale ? Math.max(0, Math.min(1, (kt - scale.min) / (scale.max - scale.min))) : 0.5;
    const rgb = valueRampRgb(t);
    segs.push({ a: [pts[i - step][1], pts[i - step][2]], b: [pts[i][1], pts[i][2]], color: 'rgb(' + rgb.join(',') + ')' });
  }
  return segs;
}

const SORT_KEY = 'carnet-de-vol.sort';
let sortKey = 'date';
let sortDir = 'desc';
let expandedFlightId = null;

function loadSortPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(SORT_KEY) || 'null');
    if (saved && ['date', 'nm', 'duration', 'speed'].includes(saved.key)) sortKey = saved.key;
    if (saved && (saved.dir === 'asc' || saved.dir === 'desc')) sortDir = saved.dir;
  } catch (e) { /* préférences illisibles : valeurs par défaut */ }
  if (els.sortKey) els.sortKey.value = sortKey;
  updateSortDirButton();
}

function updateSortDirButton() {
  if (!els.sortDir) return;
  els.sortDir.textContent = sortDir === 'asc' ? '↑' : '↓';
}

function updateShowAllButton() {
  if (!els.showAllBtn) return;
  els.showAllBtn.textContent = showAllFlights ? 'Tous' : '30 j';
  els.showAllBtn.classList.toggle('active', showAllFlights);
  els.showAllBtn.title = showAllFlights
    ? 'Afficher uniquement les 30 derniers jours'
    : 'Afficher tous les vols (par défaut : 30 derniers jours)';
}

function updateCompleteButton() {
  if (!els.completeBtn) return;
  const on = !!(els.filterComplete && els.filterComplete.checked);
  els.completeBtn.classList.toggle('active', on);
  els.completeBtn.title = on
    ? 'Toutes les traces sont affichées (clic pour ne garder que les complètes)'
    : 'Afficher uniquement les traces complètes';
}

function loadShowAllPref() {
  showAllFlights = localStorage.getItem(SHOW_ALL_KEY) === '1';
  updateShowAllButton();
}

function sortValue(f, key) {
  const stats = airStats(f);
  if (key === 'nm') return stats.nm;
  if (key === 'duration') return stats.seconds;
  if (key === 'speed') return stats.kt;
  return (f.date || '') + ' ' + (f.firstSeen || '');
}

function sortedFlights(list) {
  const dir = sortDir === 'asc' ? 1 : -1;
  return list.slice().sort((a, b) => {
    const va = sortValue(a, sortKey);
    const vb = sortValue(b, sortKey);
    if (va < vb) return -dir;
    if (va > vb) return dir;
    return 0;
  });
}

const AIRLINE_LOGO_OVERRIDES = {
  TO: ['https://upload.wikimedia.org/wikipedia/commons/c/cf/Transavia_2025_logo.svg'],
};

function renderList() {
  els.list.innerHTML = '';
  const matching = flights.filter(flightMatchesFilters);
  els.count.textContent = flights.length
    ? (matching.length === flights.length ? '(' + flights.length + ')' : '(' + matching.length + ' / ' + flights.length + ')')
    : '';
  els.empty.classList.toggle('hidden', flights.length > 0);
  const scale = (shadeMode === 'speed' || shadeMode === 'duration' || shadeMode === 'dist') ? metricScale(shadeMode) : null;
  const metricMax = sortKey === 'date' ? 0 : Math.max(0, ...flights.map((f) => sortValue(f, sortKey) || 0));
  sortedFlights(flights).forEach((f) => {
    if (!flightMatchesFilters(f)) return;
    const li = document.createElement('li');
    li.className = 'flight-card' + (visibleIds.has(f.id) ? '' : ' hidden-flight');
    const noTrace = pathPoints(f).length === 0;
    const complete = !noTrace && traceComplete(f);
    if (noTrace) li.className += ' no-trace';
    else if (!complete) li.className += ' incomplete';
    const chartBox = document.createElement('div');
    chartBox.className = 'fc-chart hidden';
    if (!complete && !noTrace) {
      const comp = traceCompleteness(f);
      if (comp) {
        const info = document.createElement('div');
        info.className = 'fc-complete-info';
        info.textContent = 'Trace complète à ' + comp.pct + ' % ('
          + Math.round(comp.missingKm / 1.852) + ' NM manquants)';
        chartBox.appendChild(info);
      }
    }
    const chartCanvas = document.createElement('canvas');

    const t = flightTimes(f);
    const airSec = effectiveAirSeconds(f);
    const blockSec = effectiveBlockSeconds(f);
    const timesBox = document.createElement('div');
    timesBox.className = 'fc-times';
    const timesGrid = document.createElement('div');
    timesGrid.className = 'fc-times-grid';
    const saveFlight = async (msg) => {
      try {
        await dbPutMany([f]);
        await reloadFlights();
        renderList();
        drawMap();
        setStatus(msg, 'success');
      } catch (err) {
        setStatus('Impossible d\'enregistrer : ' + err, 'error');
      }
    };
    const saveTimes = () => {
      f.timesManual = true;
      return saveFlight('Horaire corrigé.');
    };
    const makeTimeInput = (val, big, apply) => {
      const input = document.createElement('input');
      input.type = 'time';
      input.step = 60;
      input.className = 't' + (big ? ' big' : '');
      input.title = 'Modifier (UTC)';
      if (Number.isFinite(val)) input.value = fmtHM(val);
      input.addEventListener('click', (e) => e.stopPropagation());
      input.addEventListener('change', () => {
        if (!input.value) return;
        apply(input.value);
        saveTimes();
      });
      return input;
    };
    const addTimeRow = (lbl, depEl, dur, arrEl, big) => {
      const l = document.createElement('span');
      l.className = 'rowlbl' + (big ? ' big' : '');
      l.textContent = lbl;
      const d2 = document.createElement('span');
      d2.className = 'd' + (big ? ' big' : '');
      d2.textContent = dur;
      timesGrid.appendChild(l);
      timesGrid.appendChild(depEl);
      timesGrid.appendChild(d2);
      timesGrid.appendChild(arrEl);
    };
    const blocDep = makeTimeInput(t.blockOut, true, (v) => {
      f.blockOut = timeOnDate(f.date, v, 0);
    });
    const blocArr = makeTimeInput(t.blockIn, true, (v) => {
      const secs = timeOnDate(f.date, v, 0);
      f.blockIn = Number.isFinite(t.blockOut) && secs < t.blockOut ? secs + 86400 : secs;
    });
    const volDep = makeTimeInput(t.takeoff, false, (v) => {
      f.takeoff = timeOnDate(f.date, v, 0);
    });
    const volArr = makeTimeInput(t.landing, false, (v) => {
      const secs = timeOnDate(f.date, v, 0);
      f.landing = Number.isFinite(t.takeoff) && secs < t.takeoff ? secs + 86400 : secs;
    });
    addTimeRow('BLOC', blocDep, formatDuration(blockSec), blocArr, true);
    addTimeRow(t.manual ? 'VOL ✓' : 'VOL', volDep, formatDuration(airSec), volArr, false);
    timesBox.appendChild(timesGrid);
    if ([t.blockOut, t.takeoff, t.landing, t.blockIn].some(Number.isFinite)) {
      chartBox.appendChild(timesBox);
    }
    const rwyRow = document.createElement('div');
    rwyRow.className = 'fc-rwy-edit';
    const mkRwyInput = (placeholder, val, apply) => {
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 't';
      input.placeholder = placeholder;
      input.title = 'Modifier la piste';
      input.maxLength = 8;
      if (val) input.value = val;
      input.addEventListener('click', (e) => e.stopPropagation());
      input.addEventListener('input', () => {
        input.value = input.value.toUpperCase();
      });
      input.addEventListener('change', () => {
        apply(input.value.trim().toUpperCase() || null);
        saveFlight('Piste mise à jour.');
      });
      return input;
    };
    const rwyLbl = document.createElement('span');
    rwyLbl.className = 'rowlbl';
    rwyLbl.textContent = 'PISTE';
    rwyRow.appendChild(rwyLbl);
    rwyRow.appendChild(mkRwyInput('🛫 dép.', f.rwyDep, (v) => { f.rwyDep = v; }));
    rwyRow.appendChild(mkRwyInput('🛬 arr.', f.rwyArr, (v) => { f.rwyArr = v; }));
    chartBox.appendChild(rwyRow);
    chartBox.appendChild(chartCanvas);

    li.addEventListener('click', () => {
      const hidden = chartBox.classList.toggle('hidden');
      li.classList.toggle('expanded', !hidden);
      expandedFlightId = hidden ? null : f.id;
      if (!hidden) requestAnimationFrame(() => drawFlightChart(f, chartCanvas, 230));
    });
    if (f.id === expandedFlightId) {
      chartBox.classList.remove('hidden');
      li.classList.add('expanded');
      requestAnimationFrame(() => drawFlightChart(f, chartCanvas, 230));
    }

    const stats = airStats(f);
    const [yy, mm, dd] = (f.date || '').split('-');
    const monthNames = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEP', 'OCT', 'NOV', 'DÉC'];
    const mi = mm ? (parseInt(mm, 10) - 1) : -1;
    const depCode = airportLabel(f.origin) || '?';
    const arrCode = airportLabel(f.destination) || '?';
    const depTime = formatTime(f.firstSeen).replace(' UTC', '');
    const arrTime = f.lastSeen ? formatTime(f.lastSeen).replace(' UTC', '') : '';

    const dateCol = document.createElement('div');
    dateCol.className = 'fc-date';
    const dayEl = document.createElement('div');
    dayEl.className = 'd';
    dayEl.textContent = dd || '?';
    const monthEl = document.createElement('div');
    monthEl.className = 'm';
    monthEl.textContent = mi >= 0 ? monthNames[mi] : '';
    const yearEl = document.createElement('div');
    yearEl.className = 'y';
    yearEl.textContent = yy || '';
    dateCol.appendChild(dayEl);
    dateCol.appendChild(monthEl);
    dateCol.appendChild(yearEl);

    const main = document.createElement('div');
    main.className = 'fc-main';

    const routeRow = document.createElement('div');
    routeRow.className = 'fc-route';
    const depEl = document.createElement('div');
    depEl.className = 'fc-end dep';
    const depCodeEl = document.createElement('div');
    depCodeEl.className = 'code';
    depCodeEl.textContent = depCode;
    const csLine = document.createElement('div');
    csLine.className = 'fc-cs';
    const airlineCode = f.airlineIata || (((f.callsign || '').match(/^[A-Z]{2,3}/) || [])[0]) || null;
    if (airlineCode) {
      const logo = document.createElement('img');
      logo.alt = f.airline || airlineCode;
      const logoSources = [];
      if (AIRLINE_LOGO_OVERRIDES[airlineCode]) logoSources.push(...AIRLINE_LOGO_OVERRIDES[airlineCode]);
      logoSources.push(
        'https://images.daisycon.io/airline/?width=128&height=128&iata=' + encodeURIComponent(airlineCode),
        'https://images.kiwi.com/airlines/128/' + encodeURIComponent(airlineCode) + '.png',
      );
      let logoIdx = 0;
      logo.addEventListener('error', () => {
        logoIdx += 1;
        if (logoIdx < logoSources.length) {
          logo.src = logoSources[logoIdx];
        } else {
          logo.style.display = 'none';
        }
      });
      logo.src = logoSources[0];
      csLine.appendChild(logo);
    }
    const csText = document.createElement('span');
    csText.textContent = f.callsign || '?';
    csLine.appendChild(csText);
    const depTimeEl = document.createElement('div');
    depTimeEl.className = 'time';
    depTimeEl.textContent = depTime;
    depEl.appendChild(depCodeEl);
    depEl.appendChild(depTimeEl);
    depEl.appendChild(csLine);
    const midEl = document.createElement('div');
    midEl.className = 'fc-mid';
    const durEl = document.createElement('div');
    durEl.className = 'dur';
    durEl.textContent = formatDuration(stats.seconds);
    const distEl = document.createElement('div');
    distEl.className = 'dist';
    distEl.textContent = Math.round(stats.nm) + ' NM';
    midEl.appendChild(durEl);
    midEl.appendChild(distEl);
    const arrEl = document.createElement('div');
    arrEl.className = 'fc-end arr';
    const arrCodeEl = document.createElement('div');
    arrCodeEl.className = 'code';
    arrCodeEl.textContent = arrCode;
    const arrTimeEl = document.createElement('div');
    arrTimeEl.className = 'time';
    arrTimeEl.textContent = arrTime;
    arrEl.appendChild(arrCodeEl);
    arrEl.appendChild(arrTimeEl);
    routeRow.appendChild(depEl);
    routeRow.appendChild(midEl);
    routeRow.appendChild(arrEl);
    main.appendChild(routeRow);

    const metaRow = document.createElement('div');
    metaRow.className = 'fc-meta';
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = shadeMode === 'alt'
      ? 'rgb(' + altitudeColorRgb(flightMaxAltFt(f)).join(',') + ')'
      : flightColor(f, scale);
    const acEl = document.createElement('span');
    acEl.className = 'ac';
    acEl.textContent = [f.registration, normAircraftType(f.aircraftType)].filter(Boolean).join(' · ');
    metaRow.appendChild(dot);
    metaRow.appendChild(acEl);
    const rwyText = [f.rwyDep ? '🛫 ' + f.rwyDep : '', f.rwyArr ? '🛬 ' + f.rwyArr : ''].filter(Boolean).join(' · ');
    if (rwyText) {
      const rwyEl = document.createElement('span');
      rwyEl.className = 'fc-rwy';
      rwyEl.textContent = rwyText;
      metaRow.appendChild(rwyEl);
    }

    if (metricMax > 0) {
      const val = sortValue(f, sortKey) || 0;
      const bar = document.createElement('div');
      bar.className = 'metric-bar';
      const fill = document.createElement('span');
      fill.style.width = Math.max(3, Math.round((val / metricMax) * 100)) + '%';
      fill.style.background = dot.style.background;
      bar.appendChild(fill);
      main.appendChild(bar);
      const barVal = document.createElement('div');
      barVal.className = 'metric-value';
      barVal.textContent = sortKey === 'nm'
        ? Math.round(val) + ' NM'
        : (sortKey === 'duration' ? formatDuration(val) : Math.round(val) + ' kt');
      main.appendChild(barVal);
    }

    const actions = document.createElement('div');
    actions.className = 'flight-actions';
    const eye = document.createElement('button');
    eye.type = 'button';
    eye.textContent = visibleIds.has(f.id) ? '👁' : '🚫';
    eye.title = visibleIds.has(f.id) ? 'Masquer cette trace' : 'Afficher cette trace';
    eye.addEventListener('click', (e) => {
      e.stopPropagation();
      if (visibleIds.has(f.id)) visibleIds.delete(f.id); else visibleIds.add(f.id);
      saveVisible();
      renderList();
      drawMap();
    });
    const del = document.createElement('button');
    del.type = 'button';
    del.textContent = '🗑';
    del.title = 'Supprimer ce vol';
    del.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!confirm('Supprimer le vol ' + f.callsign + ' du ' + f.date + ' ?')) return;
      visibleIds.delete(f.id);
      saveVisible();
      deletedIds.set(f.id, new Date().toISOString());
      saveDeleted();
      await dbDelete(f.id);
      await reloadFlights();
      setStatus('Vol supprimé.', 'success');
    });
    actions.appendChild(eye);
    actions.appendChild(del);
    metaRow.appendChild(actions);
    main.appendChild(metaRow);
    main.appendChild(chartBox);

    li.appendChild(dateCol);
    li.appendChild(main);
    els.list.appendChild(li);
  });
}

function traceCompleteness(f) {
  const pts = pathPoints(f);
  if (!pts || pts.length < 2) return null;
  const o = snapPlace(f.origin);
  const d = snapPlace(f.destination);
  if (!o || !d || !Number.isFinite(o.lat) || !Number.isFinite(o.lon)
    || !Number.isFinite(d.lat) || !Number.isFinite(d.lon)) return null;
  const direct = haversineKm(o.lat, o.lon, d.lat, d.lon);
  if (!(direct > 1)) return null;
  const missing = haversineKm(o.lat, o.lon, pts[0][0], pts[0][1])
    + haversineKm(d.lat, d.lon, pts[pts.length - 1][0], pts[pts.length - 1][1]);
  return {
    pct: Math.max(0, Math.min(100, Math.round(100 * (1 - missing / direct)))),
    missingKm: Math.max(0, Math.round(missing)),
  };
}

function traceComplete(f) {
  const pts = pathPoints(f);
  if (!pts || pts.length < 2) return false;
  const o = snapPlace(f.origin);
  const d = snapPlace(f.destination);
  if (o && Number.isFinite(o.lat) && Number.isFinite(o.lon)
    && haversineKm(o.lat, o.lon, pts[0][0], pts[0][1]) > AIRPORT_CONFIRM_KM) return false;
  if (d && Number.isFinite(d.lat) && Number.isFinite(d.lon)
    && haversineKm(d.lat, d.lon, pts[pts.length - 1][0], pts[pts.length - 1][1]) > AIRPORT_CONFIRM_KM) return false;
  return true;
}

function pathPoints(flight) {
  return flight.path
    .filter((p) => Array.isArray(p) && Number.isFinite(p[1]) && Number.isFinite(p[2]))
    .map((p) => [p[1], p[2]]);
}

function airPath(flight) {
  const pts = (flight.path || []).filter((p) =>
    Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]));
  const air = pts.filter((p) => Number.isFinite(p[3]) && p[3] > 150);
  return air.length >= 2 ? air : pts;
}

function flightTimes(f) {
  return {
    blockOut: Number.isFinite(f.blockOut) ? f.blockOut : (Number.isFinite(f.firstSeen) ? f.firstSeen : null),
    takeoff: Number.isFinite(f.takeoff) ? f.takeoff : (Number.isFinite(f.firstSeen) ? f.firstSeen : null),
    landing: Number.isFinite(f.landing) ? f.landing : (Number.isFinite(f.lastSeen) ? f.lastSeen : null),
    blockIn: Number.isFinite(f.blockIn) ? f.blockIn : (Number.isFinite(f.lastSeen) ? f.lastSeen : null),
    manual: !!f.timesManual,
  };
}

function effectiveAirSeconds(f) {
  if (f.timesManual && Number.isFinite(f.landing) && Number.isFinite(f.takeoff) && f.landing > f.takeoff) {
    return f.landing - f.takeoff;
  }
  const pts = airPath(f);
  return pts.length ? pts[pts.length - 1][0] - pts[0][0] : 0;
}

function effectiveBlockSeconds(f) {
  const t = flightTimes(f);
  if (Number.isFinite(t.blockIn) && Number.isFinite(t.blockOut) && t.blockIn > t.blockOut) {
    return t.blockIn - t.blockOut;
  }
  return effectiveAirSeconds(f);
}

function timeOnDate(dateStr, hhmm, dayOffset) {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  const [hh, mi] = (hhmm || '').split(':').map(Number);
  if (!y || !m || !d || !Number.isFinite(hh) || !Number.isFinite(mi)) return null;
  return Date.UTC(y, m - 1, d + (dayOffset || 0)) / 1000 + hh * 3600 + mi * 60;
}

function fmtHM(unixSeconds) {
  if (!Number.isFinite(unixSeconds)) return '?';
  return new Date(unixSeconds * 1000).toISOString().slice(11, 16);
}

function dayOffsetOf(dateStr, unixSeconds) {
  if (!Number.isFinite(unixSeconds) || !dateStr) return 0;
  const iso = new Date(unixSeconds * 1000).toISOString().slice(0, 10);
  const [y1, m1, d1] = dateStr.split('-').map(Number);
  const [y2, m2, d2] = iso.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

function airStats(flight) {
  const pts = airPath(flight);
  const nm = distanceNm(pts.map((p) => [p[1], p[2]]));
  const seconds = effectiveAirSeconds(flight);
  const kt = seconds > 60 ? Math.round(nm / (seconds / 3600)) : null;
  return { nm, seconds, kt };
}

function distanceNm(coords) {
  let km = 0;
  for (let i = 1; i < coords.length; i++) {
    km += haversineKm(coords[i - 1][0], coords[i - 1][1], coords[i][0], coords[i][1]);
  }
  return Math.round(km / 1.852);
}

function airportMatches(flightPlace, input) {
  if (!flightPlace) return false;
  const code = input.trim().toUpperCase();
  return flightPlace.icao === code || flightPlace.iata === code || airportLabel(flightPlace) === code;
}

function normalizeReg(value) {
  return (value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function airportFrequency() {
  const freq = new Map();
  for (const f of flights) {
    for (const p of [f.origin, f.destination]) {
      const label = p ? airportLabel(p) : '';
      if (label && label !== '?') freq.set(label, (freq.get(label) || 0) + 1);
    }
  }
  return freq;
}

function populateAirportSelect(sel, freq) {
  const current = sel.value;
  const values = new Set();
  for (const f of flights) {
    for (const p of [f.origin, f.destination]) {
      const label = p ? airportLabel(p) : '';
      if (label && label !== '?') values.add(label);
    }
  }
  const parFreq = [...values].sort((a, b) => (freq.get(b) || 0) - (freq.get(a) || 0) || a.localeCompare(b));
  const order = parFreq.slice(0, 5).concat(parFreq.slice(5).sort((a, b) => a.localeCompare(b)));
  sel.innerHTML = '';
  const all = document.createElement('option');
  all.value = '';
  all.textContent = 'Tous';
  sel.appendChild(all);
  for (const v of order) {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    sel.appendChild(opt);
  }
  if ([...sel.options].some((o) => o.value === current)) sel.value = current;
}

function fillRunwaySelect(sel, set) {
  const current = sel.value;
  sel.innerHTML = '';
  const all = document.createElement('option');
  all.value = '';
  all.textContent = 'Toutes';
  sel.appendChild(all);
  for (const v of [...set].sort()) {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    sel.appendChild(opt);
  }
  if (current && set.has(current)) sel.value = current;
}

function populateRunwayFilters() {
  const from = els.filterFrom.value.trim();
  const to = els.filterTo.value.trim();
  const depSet = new Set();
  const arrSet = new Set();
  for (const f of flights) {
    if (from && airportMatches(f.origin, from) && f.rwyDep) depSet.add(String(f.rwyDep).toUpperCase());
    if (to && airportMatches(f.destination, to) && f.rwyArr) arrSet.add(String(f.rwyArr).toUpperCase());
  }
  fillRunwaySelect(els.filterRwyDep, depSet);
  fillRunwaySelect(els.filterRwyArr, arrSet);
}

function populateFilterSelects() {
  const freq = airportFrequency();
  populateAirportSelect(els.filterFrom, freq);
  populateAirportSelect(els.filterTo, freq);
  populateRunwayFilters();
  const defs = [
    { el: els.filterReg, get: (f) => f.registration },
    { el: els.filterAirline, get: (f) => f.airline },
    { el: els.filterType, get: (f) => normAircraftType(f.aircraftType) },
  ];
  for (const def of defs) {
    const current = def.el.value;
    const values = new Set();
    for (const f of flights) {
      const v = def.get(f);
      if (v) values.add(v);
    }
    def.el.innerHTML = '';
    const all = document.createElement('option');
    all.value = '';
    all.textContent = 'Tous';
    def.el.appendChild(all);
    for (const v of [...values].sort((a, b) => a.localeCompare(b))) {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      def.el.appendChild(opt);
    }
    if ([...def.el.options].some((o) => o.value === current)) def.el.value = current;
  }
}

const STATS_COLORS = ['#2563eb', '#f97316', '#16a34a', '#dc2626', '#9333ea', '#0891b2', '#ca8a04', '#475569'];
const STATS_UNKNOWN = '#cbd5e1';

function statsRunwayEntries(role) {
  const label = els.statsAirport.value;
  if (!label) return { withRwy: [], unknown: 0 };
  const counts = new Map();
  let unknown = 0;
  for (const f of visibleFlights()) {
    const place = role === 'dep' ? f.origin : f.destination;
    if (!place || airportLabel(place) !== label) continue;
    const rwy = role === 'dep' ? f.rwyDep : f.rwyArr;
    if (rwy) counts.set(String(rwy).toUpperCase(), (counts.get(String(rwy).toUpperCase()) || 0) + 1);
    else unknown += 1;
  }
  const withRwy = [...counts.entries()]
    .map(([rwy, value]) => ({ label: rwy, value }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
  return { withRwy, unknown };
}

function drawPie(canvas, entries) {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(150, (canvas.parentElement.clientWidth || 280) - 4);
  const h = 150;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const total = entries.reduce((s, e) => s + e.value, 0);
  if (!total) return;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(cx, cy) - 4;
  let angle = -Math.PI / 2;
  entries.forEach((e, i) => {
    const slice = (e.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = e.color || STATS_COLORS[i % STATS_COLORS.length];
    ctx.fill();
    angle += slice;
  });
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
}

function pieLegend(target, entries, total) {
  target.innerHTML = '';
  entries.forEach((e, i) => {
    const li = document.createElement('li');
    const swatch = document.createElement('span');
    swatch.className = 'pie-swatch';
    swatch.style.background = e.color || STATS_COLORS[i % STATS_COLORS.length];
    li.appendChild(swatch);
    li.appendChild(document.createTextNode(
      e.label + ' · ' + e.value + ' (' + Math.round(100 * e.value / total) + ' %)'
    ));
    target.appendChild(li);
  });
}

const STAT_DETAIL_LABELS = { avions: 'Avions', routes: 'Routes', aeroports: 'Aéroports', pays: 'Pays' };
let statsDetailKind = null;

function statsDetailEntries(kind) {
  const counts = new Map();
  const bump = (label) => {
    if (!label) return;
    counts.set(label, (counts.get(label) || 0) + 1);
  };
  for (const f of visibleFlights()) {
    if (kind === 'avions') {
      bump(f.registration ? f.registration.toUpperCase() : null);
    } else if (kind === 'routes') {
      const o = f.origin ? airportLabel(f.origin) : '';
      const d = f.destination ? airportLabel(f.destination) : '';
      if (o && d && o !== '?' && d !== '?' && o !== d) bump(o + ' → ' + d);
    } else if (kind === 'aeroports') {
      for (const p of [f.origin, f.destination]) bump(p ? airportLabel(p) : '');
    } else if (kind === 'pays') {
      for (const p of [f.origin, f.destination]) bump(p ? icaoCountry(p.icao) : null);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function renderStatsDetail() {
  const cards = { avions: 'card-avions', routes: 'card-routes', aeroports: 'card-aeroports', pays: 'card-pays' };
  for (const id of Object.values(cards)) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', statsDetailKind && el.dataset.kind === statsDetailKind);
  }
  const routesBlock = document.getElementById('stats-routes-block');
  if (routesBlock) routesBlock.classList.toggle('hidden', !!statsDetailKind);
  if (!els.statDetail) return;
  if (!statsDetailKind) {
    els.statDetail.classList.add('hidden');
    els.statDetail.innerHTML = '';
    return;
  }
  const entries = statsDetailEntries(statsDetailKind);
  els.statDetail.classList.remove('hidden');
  els.statDetail.innerHTML = '';
  if (!entries.length) {
    const li = document.createElement('li');
    li.textContent = 'Aucun vol filtré.';
    els.statDetail.appendChild(li);
    return;
  }
  for (const [label, count] of entries) {
    const li = document.createElement('li');
    li.textContent = label + ' — ' + count + (count > 1 ? ' vols' : ' vol');
    els.statDetail.appendChild(li);
  }
}

function populateQuickYears() {
  if (!els.filterYear) return;
  const years = new Set();
  for (const f of flights) {
    if (f.date && f.date.length >= 4) years.add(f.date.slice(0, 4));
  }
  const current = els.filterYear.value;
  els.filterYear.innerHTML = '';
  const all = document.createElement('option');
  all.value = '';
  all.textContent = 'Toutes';
  els.filterYear.appendChild(all);
  for (const y of [...years].sort().reverse()) {
    const o = document.createElement('option');
    o.value = y;
    o.textContent = y;
    els.filterYear.appendChild(o);
  }
  if ([...els.filterYear.options].some((o) => o.value === current)) els.filterYear.value = current;
}

function periodRange(year, month) {
  if (!/^\d{4}$/.test(year || '')) return null;
  if (!month) return { from: year + '-01-01', to: year + '-12-31' };
  const last = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
  return { from: year + '-' + month + '-01', to: year + '-' + month + '-' + String(last).padStart(2, '0') };
}

function latestYearForMonth(month) {
  let best = null;
  for (const f of flights) {
    if (!f.date || f.date.length < 7) continue;
    if (f.date.slice(5, 7) === month) {
      const y = f.date.slice(0, 4);
      if (!best || y > best) best = y;
    }
  }
  return best;
}

function refreshStats() {
  if (!document.getElementById('stats-panel').classList.contains('hidden')) {
    requestAnimationFrame(renderStats);
  }
}

function renderStats() {
  const c = statsCounters();
  els.statAvions.textContent = c.avions;
  els.statRoutes.textContent = c.routes;
  els.statAeroports.textContent = c.aeroports;
  els.statPays.textContent = c.pays;
  let blocTotal = 0;
  let volTotal = 0;
  for (const f of visibleFlights()) {
    blocTotal += effectiveBlockSeconds(f);
    volTotal += effectiveAirSeconds(f);
  }
  els.statHeuresBloc.textContent = blocTotal > 0 ? formatDuration(blocTotal) : '0 h 00';
  els.statHeuresVol.textContent = volTotal > 0 ? formatDuration(volTotal) : '0 h 00';
  const dep = statsRunwayEntries('dep');
  const arr = statsRunwayEntries('arr');
  const depEntries = dep.withRwy.slice();
  if (dep.unknown) depEntries.push({ label: 'non renseignée', value: dep.unknown, color: STATS_UNKNOWN });
  const arrEntries = arr.withRwy.slice();
  if (arr.unknown) arrEntries.push({ label: 'non renseignée', value: arr.unknown, color: STATS_UNKNOWN });
  els.statsChartDep.classList.toggle('hidden', !depEntries.length);
  els.statsChartArr.classList.toggle('hidden', !arrEntries.length);
  els.statsDepNone.classList.toggle('hidden', !!depEntries.length);
  els.statsArrNone.classList.toggle('hidden', !!arrEntries.length);
  const depTotal = depEntries.reduce((s, e) => s + e.value, 0);
  const arrTotal = arrEntries.reduce((s, e) => s + e.value, 0);
  if (depEntries.length) {
    drawPie(els.statsChartDep, depEntries);
    pieLegend(els.statsLegendDep, depEntries, depTotal);
  } else {
    els.statsLegendDep.innerHTML = '';
  }
  if (arrEntries.length) {
    drawPie(els.statsChartArr, arrEntries);
    pieLegend(els.statsLegendArr, arrEntries, arrTotal);
  } else {
    els.statsLegendArr.innerHTML = '';
  }
  const routes = topRoutes(5);
  els.statsRoutes.innerHTML = '';
  for (const [route, count] of routes) {
    const li = document.createElement('li');
    li.textContent = route + ' — ' + count + (count > 1 ? ' vols' : ' vol');
    els.statsRoutes.appendChild(li);
  }
  if (!routes.length) {
    const li = document.createElement('li');
    li.textContent = 'Pas encore de routes à afficher.';
    els.statsRoutes.appendChild(li);
  }
  renderStatsDetail();
}

function topRoutes(n) {
  const counts = new Map();
  for (const f of visibleFlights()) {
    const o = f.origin ? airportLabel(f.origin) : '';
    const d = f.destination ? airportLabel(f.destination) : '';
    if (!o || !d || o === '?' || d === '?' || o === d) continue;
    const key = o + ' → ' + d;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

const ICAO_COUNTRY = {
  AG: 'Îles Salomon', AN: 'Nauru / Micronésie', AP: 'Pakistan', AY: 'Papouasie-Nouvelle-Guinée',
  DA: 'Algérie', DB: 'Bénin', DF: 'Burkina Faso', DG: 'Ghana', DI: "Côte d'Ivoire",
  DN: 'Nigeria', DR: 'Niger', DT: 'Tunisie', DX: 'Togo',
  EB: 'Belgique', ED: 'Allemagne', EE: 'Estonie', EF: 'Finlande', EG: 'Royaume-Uni',
  EH: 'Pays-Bas', EI: 'Irlande', EK: 'Danemark', EN: 'Norvège', EP: 'Pologne',
  ES: 'Suède', ET: 'Allemagne', EV: 'Lettonie', EY: 'Lituanie',
  FA: 'Afrique du Sud', FB: 'Botswana', FC: 'Congo', FD: 'Eswatini',
  FG: 'Guinée équatoriale', FK: 'Cameroun', FL: 'Lesotho', FI: 'Maurice', FM: 'Madagascar',
  FN: 'Angola', FO: 'Gabon', FP: 'São Tomé-et-Príncipe', FQ: 'Mozambique',
  FS: 'Sénégal', FW: 'Malawi', FX: 'Rwanda', FY: 'Namibie', FZ: 'RD Congo',
  GA: 'Mali', GB: 'Gambie', GC: 'Espagne', GD: 'Guinée-Bissau', GE: 'Espagne',
  GF: 'Sierra Leone', GG: 'Guinée-Bissau', GL: 'Libéria', GM: 'Maroc', GO: 'Sénégal',
  GQ: 'Mauritanie', GU: 'Guinée', GV: 'Cap-Vert',
  HA: 'Éthiopie', HB: 'Burundi', HC: 'Somalie', HD: 'Djibouti', HE: 'Égypte',
  HH: 'Érythrée', HK: 'Kenya', HL: 'Libye',
  LA: 'Albanie', LB: 'Bulgarie', LC: 'Chypre', LD: 'Croatie', LE: 'Espagne',
  LF: 'France', LG: 'Grèce', LH: 'Hongrie', LI: 'Italie', LJ: 'Slovénie',
  LK: 'Tchéquie', LL: 'Israël', LM: 'Malte', LO: 'Autriche', LP: 'Portugal',
  LQ: 'Bosnie-Herzégovine', LR: 'Roumanie', LS: 'Suisse', LT: 'Turquie',
  LU: 'Moldavie', LW: 'Macédoine du Nord', LX: 'Luxembourg', LY: 'Serbie', LZ: 'Slovaquie',
  MD: 'République dominicaine', MK: 'Jamaïque', MM: 'Mexique', MN: 'Nicaragua',
  MP: 'Panama', MR: 'Costa Rica', MS: 'Salvador', MT: 'Guatemala / Haïti',
  MU: 'Cuba', MW: 'Honduras', MY: 'Bahamas', MZ: 'Belize',
  NF: 'Fidji / Tonga', NG: 'Kiribati', NS: 'Samoa', NT: 'Polynésie française',
  NV: 'Vanuatu', NW: 'Nouvelle-Calédonie', NZ: 'Nouvelle-Zélande',
  OA: 'Afghanistan', OB: 'Bahreïn', OE: 'Arabie saoudite', OI: 'Iran',
  OJ: 'Jordanie', OK: 'Koweït', OL: 'Liban', OM: 'Émirats arabes unis',
  OR: 'Irak', OS: 'Syrie', OT: 'Qatar', OO: 'Oman', OY: 'Yémen',
  PK: 'Îles Marshall', PG: 'Guam', RC: 'Taïwan', RP: 'Philippines',
  SA: 'Brésil', SB: 'Brésil', SC: 'Chili', SD: 'Brésil', SE: 'Équateur',
  SG: 'Paraguay', SJ: 'Brésil', SK: 'Colombie', SL: 'Bolivie', SN: 'Brésil',
  SP: 'Pérou', SS: 'Brésil', SU: 'Uruguay', SV: 'Venezuela', SW: 'Brésil',
  TB: 'Barbade', TD: 'Dominique', TF: 'Antilles françaises', TI: 'Îles Vierges américaines',
  TJ: 'Porto Rico', TN: 'Curaçao / Aruba', TT: 'Trinidad-et-Tobago',
  UA: 'Kazakhstan', UB: 'Azerbaïdjan', UC: 'Kirghizistan', UD: 'Arménie',
  UE: 'Russie', UH: 'Russie', UK: 'Ukraine', UL: 'Russie', UM: 'Biélorussie',
  UN: 'Russie', UR: 'Russie', US: 'Russie', UT: 'Ouzbékistan / Tadjikistan / Turkménistan', UU: 'Russie',
  VA: 'Inde', VC: 'Sri Lanka', VD: 'Cambodge', VE: 'Inde', VG: 'Bangladesh',
  VH: 'Hong Kong', VI: 'Inde', VL: 'Laos', VM: 'Macao', VN: 'Népal',
  VO: 'Inde', VQ: 'Bhoutan', VR: 'Maldives', VT: 'Thaïlande', VV: 'Viêt Nam', VY: 'Myanmar',
  WA: 'Indonésie', WB: 'Malaisie orientale / Brunei', WI: 'Indonésie', WM: 'Malaisie',
  WR: 'Indonésie', WS: 'Singapour',
  K: 'États-Unis', C: 'Canada', Y: 'Australie', Z: 'Chine',
};

const ICAO_COUNTRY3 = {
  LYPG: 'Monténégro', LYTV: 'Monténégro', LYPO: 'Monténégro',
  BKPR: 'Kosovo', LXGB: 'Gibraltar',
};

function icaoCountry(icao) {
  const code = (icao || '').toUpperCase();
  if (code.length < 1) return null;
  if (ICAO_COUNTRY3[code]) return ICAO_COUNTRY3[code];
  return ICAO_COUNTRY[code.slice(0, 2)] || ICAO_COUNTRY[code.slice(0, 1)] || null;
}

function statsCounters() {
  const avions = new Set();
  const routes = new Set();
  const aeroports = new Set();
  const pays = new Set();
  for (const f of visibleFlights()) {
    if (f.registration) avions.add(f.registration.toUpperCase());
    const o = f.origin ? airportLabel(f.origin) : '';
    const d = f.destination ? airportLabel(f.destination) : '';
    for (const label of [o, d]) {
      if (label && label !== '?') aeroports.add(label);
    }
    if (o && d && o !== '?' && d !== '?' && o !== d) {
      routes.add(o + ' → ' + d);
    }
    for (const p of [f.origin, f.destination]) {
      const pays_ = p ? icaoCountry(p.icao) : null;
      if (pays_) pays.add(pays_);
    }
  }
  return { avions: avions.size, routes: routes.size, aeroports: aeroports.size, pays: pays.size };
}

function populateStats() {
  const freq = airportFrequency();
  populateAirportSelect(els.statsAirport, freq);
  if (!els.statsAirport.value) {
    const first = [...els.statsAirport.options].find((o) => o.value);
    if (first) els.statsAirport.value = first.value;
  }
  renderStats();
}

function daysAgoIso(n) {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}

function flightMatchesFilters(f) {
  if (!showAllFlights && f.date && f.date < daysAgoIso(30)) return false;
  if (els.filterComplete && els.filterComplete.checked && !traceComplete(f)) return false;
  const from = els.filterFrom.value.trim();
  const to = els.filterTo.value.trim();
  const dateFrom = els.filterDateFrom.value;
  const dateTo = els.filterDateTo.value;
  const reg = normalizeReg(els.filterReg.value);
  const airline = els.filterAirline.value.trim();
  if (from && !airportMatches(f.origin, from)) return false;
  if (to && !airportMatches(f.destination, to)) return false;
  const rwyDep = els.filterRwyDep.value.trim().toUpperCase();
  if (rwyDep && (f.rwyDep || '').toUpperCase() !== rwyDep) return false;
  const rwyArr = els.filterRwyArr.value.trim().toUpperCase();
  if (rwyArr && (f.rwyArr || '').toUpperCase() !== rwyArr) return false;
  if (dateFrom && f.date < dateFrom) return false;
  if (dateTo && f.date > dateTo) return false;
  if (reg && normalizeReg(f.registration) !== reg) return false;
  if (airline && f.airline !== airline) return false;
  const type = els.filterType.value.trim().toUpperCase();
  if (type && (normAircraftType(f.aircraftType) || '').toUpperCase() !== type) return false;
  return true;
}

function visibleFlights() {
  return flights.filter((f) => visibleIds.has(f.id) && flightMatchesFilters(f));
}

function initMap() {
  map = L.map('map').setView([46.6, 2.4], 5);
  const plan = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors',
  });
  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 18,
    attribution: 'Imagerie &copy; Esri, Maxar, Earthstar Geographics',
  });
  plan.addTo(map);
  L.control.layers({ 'Plan': plan, 'Satellite': satellite }, {}, { position: 'topright' }).addTo(map);
  traceLayer = L.layerGroup().addTo(map);
  const LegendControl = L.Control.extend({
    options: { position: 'bottomleft' },
    onAdd() {
      const div = L.DomUtil.create('div', 'map-legend');
      legendEl = div;
      updateLegend();
      return div;
    },
  });
  new LegendControl().addTo(map);
  updateLegend();
  els.heatToggle.addEventListener('change', drawMap);
  els.directToggle.addEventListener('change', drawMap);
  const invalidate = () => { if (map) map.invalidateSize(); };
  window.addEventListener('resize', invalidate);
  window.addEventListener('orientationchange', () => setTimeout(invalidate, 300));
}

function drawMap() {
  traceLayer.clearLayers();

  const shown = visibleFlights();
  const heatOn = els.heatToggle.checked;
  const directOn = !!(els.directToggle && els.directToggle.checked);
  updateLegend();
  const scale = (shadeMode === 'speed' || shadeMode === 'duration' || shadeMode === 'dist') ? metricScale(shadeMode, shown) : null;
  const bounds = [];
  const airports = new Map();
  const airportCounts = new Map();
  let maxAirportCount = 1;
  const placeKey = (place) => place.lat.toFixed(1) + '/' + place.lon.toFixed(1);
  shown.forEach((f) => {
    [f.origin, f.destination].forEach((p) => {
      const place = snapPlace(p);
      if (place && Number.isFinite(place.lat) && Number.isFinite(place.lon)) {
        const code = placeKey(place);
        const n = (airportCounts.get(code) || 0) + 1;
        airportCounts.set(code, n);
        if (n > maxAirportCount) maxAirportCount = n;
      }
    });
  });
  shown.forEach((f) => {
    const pts = pathPoints(f);
    if (pts.length) bounds.push(...pts);
    [[f.origin, 'Départ'], [f.destination, 'Arrivée']].forEach(([p]) => {
      const place = snapPlace(p);
      if (place && Number.isFinite(place.lat) && Number.isFinite(place.lon)) {
        const code = placeKey(place);
        if (!airports.has(code)) airports.set(code, place);
      }
    });
    if (!heatOn && !directOn) {
      const instantSpeed = shadeMode === 'speed' && scale;
      if (shadeMode === 'alt' || instantSpeed) {
        const segs = shadeMode === 'alt' ? altitudeSegments(f) : speedSegments(f, scale);
        if (segs.length) {
          for (const seg of segs) {
            L.polyline([seg.a, seg.b], { color: seg.color, weight: 2, opacity: 0.9 })
                  .addTo(traceLayer);
          }
        } else {
          L.polyline(pts, { color: flightColor(f, scale), weight: 2, opacity: 0.9 })
              .addTo(traceLayer);
        }
      } else if (shadeMode === 'progress') {
        const segs = progressSegments(f);
        if (segs.length) {
          for (const seg of segs) {
            L.polyline([seg.a, seg.b], { color: seg.color, weight: 2.5, opacity: 1 })
                  .addTo(traceLayer);
          }
        } else {
          L.polyline(pts, { color: flightColor(f, scale), weight: 2, opacity: 0.9 })
              .addTo(traceLayer);
        }
      } else {
        L.polyline(pts, { color: flightColor(f, scale), weight: 2, opacity: 0.9 })
          .addTo(traceLayer);
      }
    }
  });

  if (heatLayer) {
    map.removeLayer(heatLayer);
    heatLayer = null;
  }
  if (heatOn) {
    const segsPlats = [];
    for (const segs of heatSegmentsAll(shown)) {
      for (const seg of segs) segsPlats.push(seg);
    }
    heatLayer = new HeatCanvas(segsPlats).addTo(map);
  }
  if (directOn) {
    const routes = new Map();
    shown.forEach((f) => {
      const o = snapPlace(f.origin);
      const d = snapPlace(f.destination);
      if (!o || !d || !Number.isFinite(o.lat) || !Number.isFinite(o.lon)
        || !Number.isFinite(d.lat) || !Number.isFinite(d.lon)) return;
      const key = [placeKey(o), placeKey(d)].sort().join('>');
      const r = routes.get(key);
      if (r) r.n += 1;
      else routes.set(key, { o, d, n: 1 });
    });
    let maxRoute = 1;
    for (const r of routes.values()) {
      if (r.n > maxRoute) maxRoute = r.n;
    }
    for (const r of routes.values()) {
      const t = r.n / maxRoute;
      L.polyline(greatCirclePoints(r.o, r.d), {
        color: '#0066ff',
        weight: 1 + 11 * t,
        opacity: 0.45 + 0.5 * t,
      }).addTo(traceLayer);
    }
  }
  if (!directOn) shown.forEach((f) => {
    const pts = pathPoints(f);
    if (pts.length) {
      [[f.origin, pts[0]], [f.destination, pts[pts.length - 1]]].forEach(([p, pt]) => {
        const place = snapPlace(p);
        if (place && Number.isFinite(place.lat) && Number.isFinite(place.lon) &&
            haversineKm(place.lat, place.lon, pt[0], pt[1]) > AIRPORT_CONFIRM_KM) {
          L.polyline([[place.lat, place.lon], pt], {
            color: '#8a8a8a',
            weight: 1.5,
            dashArray: '6 8',
            opacity: 0.8,
          }).addTo(traceLayer);
        }
      });
    }
  });

  if (bounds.length) {
    map.fitBounds(L.latLngBounds(bounds).pad(0.05));
  }

  for (const [code, place] of airports) {
    const cnt = airportCounts.get(code) || 1;
    const op = (0.25 + 0.75 * Math.min(1, Math.sqrt(cnt / 25))).toFixed(2);
    L.marker([place.lat, place.lon], {
      icon: L.divIcon({ className: 'airport-label', html: '<span style="opacity:' + op + '">' + airportLabel(place) + '</span>', iconSize: [0, 0] }),
      interactive: true,
      keyboard: false,
    }).on('click', () => {
      const c = map.getCenter();
      const nearPlace = Math.abs(c.lat - place.lat) < 0.2 && Math.abs(c.lng - place.lon) < 0.3;
      if (airportZoomSave && nearPlace && map.getZoom() <= 10) {
        map.setView(airportZoomSave.center, airportZoomSave.zoom);
        airportZoomSave = null;
      } else {
        airportZoomSave = { center: c, zoom: map.getZoom() };
        const dLat = 50 / 111;
        const dLon = 50 / (111 * Math.cos(place.lat * Math.PI / 180));
        map.fitBounds([[place.lat - dLat, place.lon - dLon], [place.lat + dLat, place.lon + dLon]]);
      }
    }).addTo(traceLayer);
  }
}


async function repairStoredAirports() {
  if (!iataDb) return;
  let repaired = 0;
  let changed = false;
  const asks = [];
  for (const f of flights) {
    if (!Array.isArray(f.path) || f.path.length < 2) continue;
    const startPt = f.path[0];
    const endPt = f.path[f.path.length - 1];
    const origin = f.origin || {};
    const destination = f.destination || {};
    const originDist = Number.isFinite(origin.lat) ? haversineKm(origin.lat, origin.lon, startPt[1], startPt[2]) : Infinity;
    const destDist = Number.isFinite(destination.lat) ? haversineKm(destination.lat, destination.lon, endPt[1], endPt[2]) : Infinity;
    const fixed = Object.assign({}, f);
    if (originDist >= AIRPORT_CONFIRM_KM) {
      const near = nearestAirport(startPt[1], startPt[2], AIRPORT_CONFIRM_KM);
      if (near) {
        fixed.origin = { icao: near.icao, iata: near.iata, lat: near.lat, lon: near.lon };
        changed = true;
      } else {
        asks.push({ flight: f, role: 'dep', endpoint: { lat: startPt[1], lon: startPt[2] } });
      }
    }
    if (destDist >= AIRPORT_CONFIRM_KM) {
      const near = nearestAirport(endPt[1], endPt[2], AIRPORT_CONFIRM_KM);
      if (near) {
        fixed.destination = { icao: near.icao, iata: near.iata, lat: near.lat, lon: near.lon };
        changed = true;
      } else {
        asks.push({ flight: f, role: 'arr', endpoint: { lat: endPt[1], lon: endPt[2] } });
      }
    }
    if (changed) {
      try {
        await dbPutMany([fixed]);
        repaired++;
      } catch (e) { /* on retentera au prochain démarrage */ }
      changed = false;
    }
  }
  for (const task of asks) {
    const skipKey = 'carnet-de-vol.repair-skip-' + task.flight.id + '-' + task.role;
    if (localStorage.getItem(skipKey)) continue;
    const chosen = await askAirport(task.role, task.endpoint, null);
    if (!chosen) {
      try { localStorage.setItem(skipKey, '1'); } catch (e) { /* pas grave */ }
      continue;
    }
    const fixed = Object.assign({}, task.flight);
    const place = { icao: chosen.icao, iata: chosen.iata, lat: chosen.lat, lon: chosen.lon };
    if (task.role === 'dep') fixed.origin = place; else fixed.destination = place;
    try {
      await dbPutMany([fixed]);
      repaired++;
    } catch (e) { /* on retentera au prochain démarrage */ }
  }
  if (repaired) {
    flights = (await dbAll()).sort((a, b) => (b.date + (b.firstSeen || '')).localeCompare(a.date + (a.firstSeen || '')));
    renderList();
    drawMap();
    setStatus(repaired + (repaired > 1 ? ' vols réparés' : ' vol réparé') + ' : aéroports corrigés.', 'success');
  }
}

async function reloadFlights() {
  flights = (await dbAll()).sort((a, b) => (b.date + (b.firstSeen || '')).localeCompare(a.date + (a.firstSeen || '')));
  visibleIds = loadVisible();
  populateFilterSelects();
  renderList();
  drawMap();
  updateBackupReminder();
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
  localStorage.setItem(LAST_EXPORT_KEY, String(Date.now()));
  updateBackupReminder();
  setStatus('Carnet exporté (' + flights.length + ' vols).', 'success');
}

function completerAirport(place) {
  if (!place || typeof place !== 'object') return place;
  if (Number.isFinite(place.lat) && Number.isFinite(place.lon)) return place;
  const found = findAirportByCode(place.icao || place.iata);
  if (!found) return place;
  return Object.assign({}, place, {
    lat: found.lat,
    lon: found.lon,
    icao: place.icao || found.icao,
    iata: place.iata || found.iata,
  });
}

async function importPilotlogCsv(file) {
  try {
    const buf = await file.arrayBuffer();
    let text;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    } catch (e) {
      text = new TextDecoder('windows-1252').decode(buf);
    }
    const lignes = text.split(/\r\n|\r|\n/).filter((l) => l.trim());
    if (lignes.length < 2) throw new Error('fichier vide');
    const sep = lignes[0].split(';').length >= lignes[0].split(',').length ? ';' : ',';
    const entetes = lignes[0].split(sep).map((s) => s.trim());
    const col = (nom) => entetes.indexOf(nom);
    for (const nom of ['PILOTLOG_DATE', 'AF_DEP', 'AF_ARR', 'TIME_DEP', 'TIME_TO', 'TIME_LDG', 'TIME_ARR']) {
      if (col(nom) < 0) throw new Error('colonne « ' + nom + ' » absente : ce fichier ne ressemble pas à un export PILOTLOG');
    }
    const parseH = (s) => {
      const m = /^(\d{1,3}):(\d{2})$/.exec((s || '').trim());
      return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 : null;
    };
    const parseD = (s) => {
      const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((s || '').trim());
      return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : null;
    };
    const parRoute = new Map();
    const parVol = new Map();
    for (const ligne of lignes.slice(1)) {
      const c = ligne.split(sep);
      const date = parseD(c[col('PILOTLOG_DATE')]);
      const toS = parseH(c[col('TIME_TO')]);
      const dep = (c[col('AF_DEP')] || '').trim().toUpperCase();
      const arr = (c[col('AF_ARR')] || '').trim().toUpperCase();
      const depS = parseH(c[col('TIME_DEP')]);
      const ldgS = parseH(c[col('TIME_LDG')]);
      const arrS = parseH(c[col('TIME_ARR')]);
      if (!date || !dep || !arr || toS === null || depS === null || ldgS === null || arrS === null) continue;
      const rec = {
        date, dep, arr,
        cs: (c[col('FLIGHTNUMBER')] || '').trim().toUpperCase(),
        depS, toS, ldgS, arrS,
        rwyDep: (c[col('DEP_RWY')] || '').trim().toUpperCase() || null,
        rwyArr: (c[col('ARR_RWY')] || '').trim().toUpperCase() || null,
      };
      const cleRoute = date + '|' + dep + '|' + arr;
      if (!parRoute.has(cleRoute)) parRoute.set(cleRoute, []);
      parRoute.get(cleRoute).push(rec);
      if (rec.cs) parVol.set(cleRoute + '|' + rec.cs, rec);
    }
    if (!parRoute.size) throw new Error('aucune ligne exploitable dans ce fichier');
    const epochOn = (dateStr, secs, dayOffset) => {
      const p = dateStr.split('-').map(Number);
      return Date.UTC(p[0], p[1] - 1, p[2] + (dayOffset || 0)) / 1000 + secs;
    };
    let match = 0;
    let horaires = 0;
    let gardes = 0;
    let pistes = 0;
    const modifies = new Set();
    for (const f of flights) {
      const o = (((f.origin || {}).icao) || '').toUpperCase();
      const d = (((f.destination || {}).icao) || '').toUpperCase();
      const cle = f.date + '|' + o + '|' + d;
      let rec = parVol.get(cle + '|' + (f.callsign || '').toUpperCase());
      if (!rec) {
        const liste = parRoute.get(cle) || [];
        if (liste.length === 1) rec = liste[0];
        else continue;
      }
      match++;
      if ([f.blockOut, f.takeoff, f.landing, f.blockIn].some(Number.isFinite)) {
        gardes++;
      } else {
        f.blockOut = epochOn(f.date, rec.depS, 0);
        f.takeoff = epochOn(f.date, rec.toS, 0);
        f.landing = epochOn(f.date, rec.ldgS, rec.ldgS < rec.toS ? 1 : 0);
        f.blockIn = epochOn(f.date, rec.arrS, rec.arrS < rec.depS ? 1 : 0);
        f.timesManual = true;
        horaires++;
      }
      if (!f.rwyDep && rec.rwyDep) { f.rwyDep = rec.rwyDep; pistes++; }
      if (!f.rwyArr && rec.rwyArr) { f.rwyArr = rec.rwyArr; pistes++; }
      modifies.add(f);
    }
    if (modifies.size) {
      await dbPutMany(Array.from(modifies));
      modifies.forEach((f) => visibleIds.add(f.id));
      saveVisible();
      await reloadFlights();
    }
    setStatus('Carnet officiel lu : ' + match + ' vols reconnus, ' + horaires + ' horaires complets ajoutés'
      + (gardes ? ' (' + gardes + ' déjà saisis, conservés)' : '')
      + ', ' + pistes + ' pistes complétées. Vos traces et vols récents sont intacts.', 'success');
  } catch (err) {
    setStatus('Import des horaires impossible : ' + (err.message || 'erreur inattendue'), 'error');
  }
}

async function importJson(file) {
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const incoming = Array.isArray(data) ? data : data.flights;
    if (!Array.isArray(incoming)) throw new Error('format inattendu');
    const valid = incoming
      .filter((f) => f && f.id)
      .map((f) => {
        const rec = Object.assign({}, f, { path: Array.isArray(f.path) ? f.path : [] });
        rec.origin = completerAirport(rec.origin);
        rec.destination = completerAirport(rec.destination);
        return rec;
      });
    if (!valid.length) throw new Error('aucun vol valide dans le fichier');
    await dbPutMany(valid);
    valid.forEach((f) => visibleIds.add(f.id));
    saveVisible();
    await reloadFlights();
    setStatus('Import réussi : ' + valid.length + ' vols.', 'success');
  } catch (err) {
    setStatus('Import impossible : ' + err.message, 'error');
  }
}

const APP_VERSION = '116';

function showVersion() {
  const footer = document.getElementById('app-version');
  if (footer) footer.textContent = 'Carnet de vol — version ' + APP_VERSION;
}

function init() {
  els.date.value = new Date().toISOString().slice(0, 10);
  showVersion();
  loadSortPrefs();
  loadShowAllPref();
  updateCompleteButton();
  loadColorMode();
  initMap();
  els.form.addEventListener('submit', handleSearch);
  if (els.dlToggle) {
    els.dlToggle.addEventListener('click', () => {
      const open = document.getElementById('dl-panel').classList.toggle('hidden') === false;
      els.dlToggle.classList.toggle('active', open);
      document.getElementById('filters-panel').classList.add('hidden');
      els.filtersToggle.classList.remove('active');
      document.getElementById('stats-panel').classList.add('hidden');
      els.statsToggle.classList.remove('active');
    });
  }
  if (els.filtersToggle) {
    els.filtersToggle.addEventListener('click', () => {
      const open = document.getElementById('filters-panel').classList.toggle('hidden') === false;
      if (open) populateQuickYears();
      els.filtersToggle.classList.toggle('active', open);
      document.getElementById('dl-panel').classList.add('hidden');
      els.dlToggle.classList.remove('active');
      document.getElementById('stats-panel').classList.add('hidden');
      els.statsToggle.classList.remove('active');
    });
  }
  if (els.statsToggle) {
    els.statsToggle.addEventListener('click', () => {
      const open = document.getElementById('stats-panel').classList.toggle('hidden') === false;
      els.statsToggle.classList.toggle('active', open);
      document.getElementById('dl-panel').classList.add('hidden');
      els.dlToggle.classList.remove('active');
      document.getElementById('filters-panel').classList.add('hidden');
      els.filtersToggle.classList.remove('active');
      if (open) requestAnimationFrame(populateStats);
    });
    els.statsAirport.addEventListener('change', () => {
      requestAnimationFrame(renderStats);
    });
    for (const card of document.querySelectorAll('.stat-card[data-kind]')) {
      card.addEventListener('click', () => {
        const kind = card.dataset.kind;
        statsDetailKind = statsDetailKind === kind ? null : kind;
        renderStatsDetail();
      });
    }
  }
  els.btnExport.addEventListener('click', exportJson);
  els.btnSync.addEventListener('click', () => syncFlights(false));
  for (const input of [els.filterFrom, els.filterTo, els.filterDateFrom, els.filterDateTo, els.filterReg, els.filterAirline, els.filterType, els.filterComplete, els.filterRwyDep, els.filterRwyArr]) {
    input.addEventListener('change', () => {
      if (input === els.filterDateFrom || input === els.filterDateTo) {
        if (els.filterMonth) els.filterMonth.value = '';
        if (els.filterYear) els.filterYear.value = '';
      }
      if (input === els.filterFrom || input === els.filterTo) populateRunwayFilters();
      updateCompleteButton();
      renderList();
      drawMap();
      refreshStats();
    });
  }
  if (els.filterMonth) {
    els.filterMonth.addEventListener('change', () => {
      const month = els.filterMonth.value;
      if (!month) return;
      let year = els.filterYear.value;
      if (!year) {
        year = latestYearForMonth(month);
        if (!year) return;
        els.filterYear.value = year;
      }
      const range = periodRange(year, month);
      if (!range) return;
      els.filterDateFrom.value = range.from;
      els.filterDateTo.value = range.to;
      renderList();
      drawMap();
      refreshStats();
    });
  }
  if (els.filterYear) {
    els.filterYear.addEventListener('change', () => {
      const year = els.filterYear.value;
      els.filterMonth.value = '';
      const range = periodRange(year, '');
      if (!range) {
        els.filterDateFrom.value = '';
        els.filterDateTo.value = '';
      } else {
        els.filterDateFrom.value = range.from;
        els.filterDateTo.value = range.to;
      }
      renderList();
      drawMap();
      refreshStats();
    });
  }
  els.completeBtn.addEventListener('click', () => {
    if (!els.filterComplete) return;
    els.filterComplete.checked = !els.filterComplete.checked;
    updateCompleteButton();
    renderList();
    drawMap();
    refreshStats();
  });
  els.sortKey.addEventListener('change', () => {
    sortKey = els.sortKey.value;
    localStorage.setItem(SORT_KEY, JSON.stringify({ key: sortKey, dir: sortDir }));
    renderList();
  });
  els.shadeMode.addEventListener('change', () => {
    shadeMode = els.shadeMode.value;
    saveColorMode();
    updateLegend();
    renderList();
    drawMap();
  });
  els.chartClose.addEventListener('click', () => {
    els.chartOverlay.classList.add('hidden');
  });
  els.searchSwap.addEventListener('click', () => {
    const tmp = els.searchFrom.value;
    els.searchFrom.value = els.searchTo.value;
    els.searchTo.value = tmp;
  });
  loadLastRoute();
  els.sortDir.addEventListener('click', () => {
    sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    localStorage.setItem(SORT_KEY, JSON.stringify({ key: sortKey, dir: sortDir }));
    updateSortDirButton();
    renderList();
  });
  els.showAllBtn.addEventListener('click', () => {
    showAllFlights = !showAllFlights;
    try { localStorage.setItem(SHOW_ALL_KEY, showAllFlights ? '1' : '0'); } catch (e) {}
    updateShowAllButton();
    renderList();
    drawMap();
    refreshStats();
  });
  els.filterReset.addEventListener('click', () => {
    els.filterFrom.value = '';
    els.filterTo.value = '';
    els.filterDateFrom.value = '';
    els.filterDateTo.value = '';
    els.filterReg.value = '';
    els.filterAirline.value = '';
    els.filterType.value = '';
    els.filterComplete.checked = false;
    els.filterRwyDep.value = '';
    els.filterRwyArr.value = '';
    if (els.filterMonth) els.filterMonth.value = '';
    if (els.filterYear) els.filterYear.value = '';
    populateRunwayFilters();
    updateCompleteButton();
    renderList();
    drawMap();
    refreshStats();
  });
  document.getElementById('chooser-cancel').addEventListener('click', () => {
    els.chooserOverlay.classList.add('hidden');
    showNextChooser();
  });
  els.importFile.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) importJson(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('import-csv').addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) importPilotlogCsv(e.target.files[0]);
    e.target.value = '';
  });
  loadDeleted();
  reloadFlights().then(() => syncFlights(true));
  loadIataDb().then(async () => {
    if (iataDb) {
      await repairStoredAirports();
      renderList();
      drawMap();
    }
  });
}

init();
