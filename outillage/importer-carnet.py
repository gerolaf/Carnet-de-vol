#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
importer-carnet.py — Carnet de vol : de CrewLounge PILOTLOG aux traces ADS-B.

Lit un export CSV de CrewLounge PILOTLOG (séparateur « ; »), retrouve les
traces des vols dans les archives ADS-B via adsbtrack (plusieurs réseaux),
et fabrique un fichier JSON prêt à être importé dans l'app
« Carnet de vol » avec le bouton Importer.

Usage :
  python importer-carnet.py "CrewLounge PILOTLOG Flights.csv" \
      [-o carnet-a-importer.json] [--adsbtrack ./adsbtrack] [--source all]
"""

import argparse
import csv
import datetime
import glob
import io
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ADSBDB_REG = 'https://api.adsbdb.com/v0/registration/'
ADSBDB_MODES = 'https://api.adsbdb.com/v0/mode-s/'
ADSBLOL_REG = 'https://api.adsb.lol/v2/reg/'
AIRPLANESLIVE_REG = 'https://api.airplanes.live/v2/reg/'
UA = 'carnet-de-vol-import/1.0'
MAX_POINTS = 400
MARGE_SECONDES = 300
VERSION = '8'


def lire_codes_manuels(chemin):
    """Lit un fichier de correspondances « IMMAT=code » (une par ligne)."""
    codes = {}
    if not os.path.isfile(chemin):
        return codes
    with open(chemin, encoding='utf-8-sig') as f:
        for ligne in f:
            ligne = ligne.strip()
            if not ligne or ligne.startswith('#') or '=' not in ligne:
                continue
            reg, _, code = ligne.partition('=')
            reg = reg.strip().upper()
            code = code.strip().lower()
            if re.fullmatch(r'[0-9a-f]{6}', code):
                codes[reg] = code
    return codes


def log(msg):
    print(msg, flush=True)


def extraire_hex(obj):
    """Cherche une valeur « code avion » (6 chiffres hexa) dans un JSON."""
    if isinstance(obj, dict):
        for cle in ('hex', 'mode_s', 'icao24', 'icao', 'ICAO24'):
            v = obj.get(cle)
            if isinstance(v, str) and re.fullmatch(r'[0-9a-fA-F]{6}', v.strip()):
                return v.strip().lower()
        for v in obj.values():
            r = extraire_hex(v)
            if r:
                return r
    elif isinstance(obj, list):
        for v in obj:
            r = extraire_hex(v)
            if r:
                return r
    return None


def lire_json(url, timeout=30):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def hex_via_adsbdb_reg(reg):
    base = reg.strip().upper()
    for candidat in [base, ''.join(c for c in base if c.isalnum())]:
        try:
            data = lire_json(ADSBDB_REG + candidat)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                continue
            raise
        resp = data.get('response') or {}
        mode_s = (resp.get('mode_s') or '').strip().lower()
        if len(mode_s) == 6:
            return mode_s
    return None


def hex_via_live(url, essais=3, pause=5):
    for essai in range(essais):
        data = lire_json(url)
        avions = data.get('ac') or []
        for avion in avions:
            code = (avion.get('hex') or '').strip().lower()
            if len(code) == 6:
                return code
        if essai < essais - 1:
            time.sleep(pause)
    return None


def hex_via_adsbdb_modes(indicatif):
    try:
        data = lire_json(ADSBDB_MODES + urllib.parse.quote(indicatif))
    except urllib.error.HTTPError:
        return None
    return extraire_hex(data)


def hex_from_reg(reg, indicatifs=()):
    """Immatriculation -> code ICAO 24 bits, en essayant plusieurs bases."""
    essais = [
        ('adsbdb', lambda: hex_via_adsbdb_reg(reg)),
        ('adsb.lol', lambda: hex_via_live(ADSBLOL_REG + urllib.parse.quote(reg))),
        ('airplanes.live', lambda: hex_via_live(AIRPLANESLIVE_REG + urllib.parse.quote(reg))),
    ]
    for nom, fonction in essais:
        try:
            code = fonction()
        except Exception as e:
            log('  ' + reg + ' : ' + nom + ' indisponible (' + str(e) + ')')
            continue
        if code:
            return code
        time.sleep(1)
    for indicatif in indicatifs:
        try:
            code = hex_via_adsbdb_modes(indicatif)
        except Exception:
            continue
        if code:
            log('  ' + reg + ' : code trouvé via l indicatif ' + indicatif
                + ' (attention : l avion de ce jour peut différer)')
            return code
    return None


def parse_heure(s):
    """'5:01' ou '05:01' -> secondes depuis minuit."""
    s = (s or '').strip()
    if not s:
        return None
    parts = s.split(':')
    try:
        h = int(parts[0])
        m = int(parts[1]) if len(parts) > 1 else 0
        sec = int(parts[2]) if len(parts) > 2 else 0
        return h * 3600 + m * 60 + sec
    except (ValueError, IndexError):
        return None


def parse_date(s):
    """'22/11/2026' -> date."""
    s = (s or '').strip()
    for fmt in ('%d/%m/%Y', '%Y-%m-%d', '%d-%m-%Y'):
        try:
            return datetime.datetime.strptime(s, fmt).date()
        except ValueError:
            continue
    return None


def lire_texte(chemin):
    """Lit un fichier texte en essayant UTF-8 puis les encodages Windows/Accents."""
    with open(chemin, 'rb') as f:
        brut = f.read()
    for enc in ('utf-8-sig', 'cp1252', 'latin-1'):
        try:
            return brut.decode(enc)
        except UnicodeDecodeError:
            continue
    return brut.decode('latin-1', errors='replace')


def lire_csv(chemin):
    vols = []
    f = io.StringIO(lire_texte(chemin))
    lecteur = csv.DictReader(f, delimiter=';')
    for brut in lecteur:
        date = parse_date(brut.get('PILOTLOG_DATE'))
        reg = (brut.get('AC_REG') or '').strip().upper()
        dep = (brut.get('AF_DEP') or '').strip().upper()
        arr = (brut.get('AF_ARR') or '').strip().upper()
        if not date or not reg or not dep or not arr:
            continue
        to_s = parse_heure(brut.get('TIME_TO'))
        ldg_s = parse_heure(brut.get('TIME_LDG'))
        if to_s is None:
            continue
        modele = ' '.join(
            x for x in [(brut.get('AC_MAKE') or '').strip(),
                        (brut.get('AC_MODEL') or '').strip(),
                        (brut.get('AC_VARIANT') or '').strip()] if x
        ) or None
        vols.append({
            'date': date,
            'callsign': (brut.get('FLIGHTNUMBER') or '').strip().upper() or '?',
            'dep': dep,
            'arr': arr,
            'to_s': to_s,
            'ldg_s': ldg_s,
            'reg': reg,
            'model': modele,
            'airline': (brut.get('OPERATOR') or '').strip() or None,
        })
    return vols


def lancer_adsbtrack(args, dossier_adsbtrack):
    executable = sys.executable
    venv = os.path.join(dossier_adsbtrack, '.venv')
    nom = 'python.exe' if os.name == 'nt' else 'python'
    for candidat in (os.path.join(venv, 'Scripts', nom),
                     os.path.join(venv, 'bin', nom)):
        if os.path.isfile(candidat):
            executable = candidat
            break
    cmd = [executable, '-m', 'adsbtrack.cli'] + args
    env = dict(os.environ)
    ancien = env.get('PYTHONPATH') or ''
    env['PYTHONPATH'] = dossier_adsbtrack + (
        os.pathsep + ancien if ancien else '')
    res = subprocess.run(cmd, cwd=dossier_adsbtrack, env=env,
                         capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(
            'adsbtrack ' + ' '.join(args) + ' a échoué :\n'
            + (res.stderr or res.stdout or '').strip()[-800:]
        )
    return res.stdout


def alt_float(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def parse_point(valeur):
    """Unix (s ou ms) ou ISO -> secondes unix."""
    v = (valeur or '').strip()
    if not v:
        return None
    if v.replace('.', '', 1).isdigit():
        n = float(v)
        if n > 1e12:
            n /= 1000.0
        elif n > 1e10:
            n /= 1000.0
        return n
    for fmt in ('%Y-%m-%dT%H:%M:%S', '%Y-%m-%d %H:%M:%S'):
        try:
            dt = datetime.datetime.strptime(v.replace('Z', ''), fmt)
            return dt.replace(tzinfo=datetime.timezone.utc).timestamp()
        except ValueError:
            continue
    return None


def charger_trace_json(chemin):
    """Lit une trace readsb (trace_full_*.json) téléchargée à la main.

    Format : objet d'en-tête (avec « timestamp » = début du fichier) puis
    liste « trace » de points dont l'heure est RELATIVE à ce début.
    """
    with open(chemin, encoding='utf-8') as f:
        data = json.load(f)
    base = 0.0
    if isinstance(data, dict):
        brut = data.get('timestamp')
        if isinstance(brut, (int, float)):
            base = float(brut)
        entrees = data.get('trace') or []
    elif isinstance(data, list):
        entrees = data
    else:
        entrees = []
    points = []
    for e in entrees:
        if not isinstance(e, list) or len(e) < 3:
            continue
        t, lat, lon = e[0], e[1], e[2]
        if not all(isinstance(v, (int, float)) for v in (t, lat, lon)):
            continue
        if t < 1e9:
            t += base
        alt = e[3] if len(e) > 3 and isinstance(e[3], (int, float)) else 0
        if t > 1e12:
            t /= 1000.0
        if -90 <= lat <= 90 and -180 <= lon <= 180:
            points.append((float(t), float(lat), float(lon), float(alt)))
    points.sort(key=lambda p: p[0])
    return points


def charger_trace(chemin_csv):
    colonnes = {}
    with open(chemin_csv, encoding='utf-8-sig', newline='') as f:
        lecteur = csv.DictReader(f)
        en_tetes = [h.strip().lower() for h in (lecteur.fieldnames or [])]

        def col(*noms):
            for n in noms:
                if n in en_tetes:
                    return en_tetes.index(n)
            return None

        colonnes['t'] = col('time', 'timestamp', 'epoch_s', 'time_utc',
                            'unix_ts', 'unix_time', 'msg_time')
        colonnes['lat'] = col('lat', 'latitude')
        colonnes['lon'] = col('lon', 'lng', 'longitude')
        colonnes['alt'] = col('alt', 'altitude', 'alt_ft', 'alt_baro')
        if colonnes['t'] is None or colonnes['lat'] is None or colonnes['lon'] is None:
            raise RuntimeError('colonnes introuvables : ' + ', '.join(en_tetes[:12]))

        points = []
        for ligne in lecteur:
            valeurs = list(ligne.values()) if ligne else []
            if len(valeurs) < max(colonnes.values()) + 1:
                continue
            t = parse_point(valeurs[colonnes['t']])
            try:
                lat = float(valeurs[colonnes['lat']])
                lon = float(valeurs[colonnes['lon']])
            except (TypeError, ValueError):
                continue
            if t is None or not (-90 <= lat <= 90) or not (-180 <= lon <= 180):
                continue
            alt = alt_float(valeurs[colonnes['alt']]) if colonnes['alt'] is not None else 0.0
            points.append((t, lat, lon, alt))
    points.sort(key=lambda p: p[0])
    return points


def echantillonner(points, maxi):
    if len(points) <= maxi:
        return points
    pas = len(points) / maxi
    return [points[int(i * pas)] for i in range(maxi)]


def main():
    parseur = argparse.ArgumentParser(
        description='CrewLounge PILOTLOG -> traces ADS-B -> Carnet de vol')
    parseur.add_argument('csv', help='export CrewLounge PILOTLOG (fichier .csv)')
    parseur.add_argument('-o', '--out', default='carnet-a-importer.json',
                         help='fichier JSON à importer dans l app')
    parseur.add_argument('--adsbtrack', default='.',
                         help='dossier racine du projet adsbtrack (défaut : le dossier courant)')
    parseur.add_argument('--source', default='all',
                         help='réseaux ADS-B (all, adsbx, adsbfi, adsblol, ...)')
    args = parseur.parse_args()

    log('importer-carnet version ' + VERSION)
    if (not os.path.isdir(os.path.join(args.adsbtrack, 'adsbtrack'))
            and not os.path.isdir('traces-manuelles')):
        log('ERREUR : le code d adsbtrack (dossier « adsbtrack ») est '
            'introuvable dans : ' + os.path.abspath(args.adsbtrack))
        log('Lancez le script depuis la racine du projet extrait '
            '(le dossier qui contient adsbtrack, .venv et ce script).')
        sys.exit(1)
    if not os.path.isfile(args.csv):
        log('ERREUR : fichier CSV introuvable : ' + args.csv)
        sys.exit(1)

    log('Lecture du carnet : ' + args.csv)
    vols = lire_csv(args.csv)
    log(str(len(vols)) + ' vols dans le carnet.')
    if not vols:
        sys.exit(0)

    immats = sorted({v['reg'] for v in vols})
    log('Immatriculations : ' + ', '.join(immat for immat in immats))
    par_indicatifs = {}
    for vol in vols:
        if vol['callsign'] != '?':
            par_indicatifs.setdefault(vol['reg'], set()).add(vol['callsign'])
    codes_manuels = lire_codes_manuels(
        os.path.join(os.path.dirname(os.path.abspath(args.csv)),
                     'codes-avion.txt'))
    if codes_manuels:
        log('Codes connus par le fichier codes-avion.txt : '
            + ', '.join(sorted(codes_manuels)) + '.')
    codes = {}
    immats_echec = []
    for immat in immats:
        if immat in codes_manuels:
            codes[immat] = codes_manuels[immat]
            log('  ' + immat + ' -> ' + codes_manuels[immat]
                + ' (fichier codes-avion.txt)')
            continue
        try:
            code = hex_from_reg(immat, sorted(par_indicatifs.get(immat, [])))
        except Exception as e:
            code = None
            log('  ' + immat + ' : recherche du code impossible (' + str(e) + ')')
        if code:
            codes[immat] = code
            log('  ' + immat + ' -> ' + code)
        else:
            immats_echec.append(immat)
            log('  ' + immat + ' : code introuvable pour le moment.')
    if immats_echec:
        log('')
        log('Avions non trouvés : ' + ', '.join(immats_echec))
        log('Les bases « en direct » ne voient que les avions en vol.')
        log('Relancez ce script plus tard (pendant que ces avions volent) :')
        log('le reste est conservé, seuls les codes manquants seront recherchés.')

    par_code = {}
    for vol in vols:
        code = codes.get(vol['reg'])
        if code:
            par_code.setdefault(code, []).append(vol)

    vols_records = []
    dossier_traces_manuelles = 'traces-manuelles'
    for code, liste in sorted(par_code.items()):
        fichier_manuel = os.path.join(dossier_traces_manuelles,
                                      'trace_full_' + code + '.json')
        if os.path.isfile(fichier_manuel):
            log('[' + code + '] Trace manuelle trouvée dans '
                + dossier_traces_manuelles + ' : on l utilise directement.')
            try:
                points_code = charger_trace_json(fichier_manuel)
            except Exception as e:
                log('  ERREUR lecture trace manuelle : ' + str(e))
                continue
            log('  ' + str(len(points_code)) + ' points de trace chargés.')
        else:
            points_code = None
        if points_code is None:
            dates = [v['date'] for v in liste]
            debut = min(dates).isoformat()
            fin = max(dates).isoformat()
            log('[' + code + '] Téléchargement des archives ' + debut
                + ' -> ' + fin + ' (source ' + args.source + ')... '
                + 'peut prendre plusieurs minutes.')
            try:
                lancer_adsbtrack(
                    ['fetch', '--hex', code, '--start', debut,
                     '--end', fin, '--source', args.source],
                    args.adsbtrack)
            except Exception as e:
                log('  Avertissement : téléchargement interrompu ('
                    + str(e) + ')')
                log('  On tente quand même avec ce qui est déjà en base.')

            dossier_export = os.path.abspath(
                os.path.join('exports-script', code))
            os.makedirs(dossier_export, exist_ok=True)
            fenetre = debut + ':' + fin
            log('[' + code + '] Extraction de la trace brute...')
            try:
                lancer_adsbtrack(
                    ['export', '--hex', code, '--window', fenetre,
                     '--out', dossier_export],
                    args.adsbtrack)
            except Exception as e:
                if 'nothing to export' in str(e):
                    log('  Aucune donnée dans les archives pour ces dates '
                        '(trou de couverture des réseaux, ou dates hors '
                        'archives). On réessaiera plus tard.')
                    continue
                log('  ERREUR export : ' + str(e))
                continue
            traces = sorted(glob.glob(
                os.path.join(dossier_export, 'trace_*.csv')))
            if not traces:
                log('  Aucun fichier de trace produit pour ' + code + '.')
                continue
            try:
                points_code = charger_trace(traces[-1])
            except Exception as e:
                log('  ERREUR lecture trace : ' + str(e))
                continue
            log('  ' + str(len(points_code)) + ' points de trace chargés.')

        for vol in liste:
            base = datetime.datetime(vol['date'].year, vol['date'].month,
                                     vol['date'].day,
                                     tzinfo=datetime.timezone.utc)
            t0 = base.timestamp() + vol['to_s'] - MARGE_SECONDES
            if vol['ldg_s'] is not None:
                t1 = base.timestamp() + vol['ldg_s'] + MARGE_SECONDES
                if t1 <= t0:
                    t1 += 86400
            else:
                t1 = t0 + 6 * 3600
            tranche = [p for p in points_code if t0 <= p[0] <= t1]
            if len(tranche) < 2:
                log('  ' + vol['callsign'] + ' ' + vol['date'].isoformat()
                    + ' ' + vol['dep'] + '->' + vol['arr']
                    + ' : aucune trace trouvée dans les archives.')
                continue
            tranche = echantillonner(tranche, MAX_POINTS)
            premier = tranche[0]
            dernier = tranche[-1]
            vols_records.append({
                'id': vol['callsign'] + '-' + vol['date'].isoformat() + '-'
                      + code + '-' + str(int(premier[0])),
                'callsign': vol['callsign'],
                'callsignIcao': None,
                'date': vol['date'].isoformat(),
                'icao24': code,
                'registration': vol['reg'],
                'aircraftType': vol['model'],
                'airline': vol['airline'],
                'airlineIata': None,
                'origin': {'icao': vol['dep'], 'iata': '',
                           'lat': premier[1], 'lon': premier[2]},
                'destination': {'icao': vol['arr'], 'iata': '',
                                'lat': dernier[1], 'lon': dernier[2]},
                'firstSeen': int(premier[0]),
                'lastSeen': int(dernier[0]),
                'path': [[int(p[0]), round(p[1], 5), round(p[2], 5),
                          round(p[3]), 0, False] for p in tranche],
                'source': 'adsbtrack',
                'fetchedAt': datetime.datetime.now(
                    datetime.timezone.utc).isoformat(),
            })
            log('  ' + vol['callsign'] + ' ' + vol['date'].isoformat()
                + ' ' + vol['dep'] + '->' + vol['arr']
                + ' : trace OK (' + str(len(tranche)) + ' points).')

    log('')
    log('Résultat : ' + str(len(vols_records))
        + ' vol(s) avec trace sur ' + str(len(vols)) + ' du carnet.')
    if vols_records:
        payload = {
            'app': 'carnet-de-vol',
            'version': 1,
            'exportedAt': datetime.datetime.now(
                datetime.timezone.utc).isoformat(),
            'flights': vols_records,
        }
        with open(args.out, 'w', encoding='utf-8') as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
        log('Fichier prêt : ' + os.path.abspath(args.out))
        log('Importez-le dans l app avec le bouton « Importer » '
            '(pensez à faire un Exporter avant, par sécurité).')
    else:
        log('Aucune trace retrouvée. Vérifiez la connexion, les dates, '
            'puis relancez (les archives déjà téléchargées sont conservées).')


if __name__ == '__main__':
    main()
