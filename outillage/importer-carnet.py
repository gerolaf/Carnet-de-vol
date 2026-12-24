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

Les traces sont téléchargées automatiquement depuis les archives
airplanes.live (il faut curl_cffi :  uv run --with curl_cffi python ...).
Chaque trace est mise en cache dans « cache-traces/ » : on peut interrompre
et relancer, le script reprend où il s'était arrêté.
"""

import argparse
import csv
import datetime
import glob
import gzip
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

try:
    from curl_cffi import requests as requetes_imitees
    IMPERSONATION_DISPONIBLE = True
except ImportError:
    requetes_imitees = None
    IMPERSONATION_DISPONIBLE = False

ADSBDB_REG = 'https://api.adsbdb.com/v0/mode-s/'
ADSBDB_MODES = 'https://api.adsbdb.com/v0/mode-s/'
ADSBLOL_REG = 'https://api.adsb.lol/v2/reg/'
AIRPLANESLIVE_REG = 'https://api.airplanes.live/v2/reg/'
AL_BASE = 'https://globe.airplanes.live/globe_history'
BASE_MONDIALE_URL = ('https://raw.githubusercontent.com/wiedehopf/tar1090-db/'
                     'csv/aircraft.csv.gz')
FICHIER_BASE = 'base-avions.csv.gz'
UA_NAVIGATEUR = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                 'AppleWebKit/537.36 (KHTML, like Gecko) '
                 'Chrome/131.0.0.0 Safari/537.36')
CACHE_TRACES = 'cache-traces'
UA = 'carnet-de-vol-import/1.0'
RAPPORT = []
MAX_POINTS = 400
MARGE_SECONDES = 300
VERSION = '16'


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
    req = urllib.request.Request(url, headers={'User-Agent': UA_NAVIGATEUR})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def hex_via_adsbdb_reg(reg):
    base = reg.strip().upper()
    for candidat in [base, ''.join(c for c in base if c.isalnum())]:
        try:
            data = lire_json(ADSBDB_REG + candidat)
        except urllib.error.HTTPError as e:
            if e.code in (400, 404):
                continue
            raise
        mode_s = ''
        if isinstance(data, dict):
            resp = data.get('response')
            if isinstance(resp, dict):
                mode_s = (resp.get('mode_s') or '').strip().lower()
            if len(mode_s) != 6:
                mode_s = ((data.get('mode_s') or '')
                          .strip().lower())
        if len(mode_s) != 6:
            mode_s = extraire_hex(data) or ''
        if len(mode_s) == 6:
            return mode_s
    return None


def hex_via_live(url, essais=2, pause=3):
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


def codes_via_base_mondiale(regs):
    """Resout immatriculation -> hex via la base mondiale (un seul fichier).

    Meme methode que l app : on cherche l immatriculation parmi les
    premieres colonnes, puis un code hexa 6 caracteres a cote.
    """
    variantes = {}
    for r in regs:
        r = r.strip().upper()
        variantes[r] = r
        variantes[''.join(c for c in r if c.isalnum())] = r
    reste = set(variantes)
    codes = {}
    if not reste:
        return codes
    if not os.path.isfile(FICHIER_BASE):
        log('Telechargement de la base mondiale des avions '
            '(une seule fois, environ 8 Mo)...')
        try:
            req = urllib.request.Request(
                BASE_MONDIALE_URL, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=300) as resp:
                brut = resp.read()
            with open(FICHIER_BASE, 'wb') as f:
                f.write(brut)
            log('  Base enregistree : ' + os.path.abspath(FICHIER_BASE))
        except Exception as e:
            log('  Base mondiale indisponible (' + str(e) + ').')
            return codes
    try:
        with gzip.open(FICHIER_BASE, 'rt', encoding='utf-8',
                       errors='replace') as f:
            for ligne in f:
                if not reste:
                    break
                cols = (ligne.split(';') if ';' in ligne
                        else ligne.split(','))
                limite = min(len(cols), 8)
                position = -1
                for i in range(limite):
                    v = cols[i].strip().upper()
                    if v in reste:
                        position = i
                        break
                if position < 0:
                    continue
                for j in range(limite):
                    if j == position:
                        continue
                    h = cols[j].strip().lower()
                    if re.fullmatch(r'[0-9a-f]{6}', h):
                        codes[variantes[cols[position].strip().upper()]] = h
                        reste.discard(cols[position].strip().upper())
                        reste.discard(''.join(
                            c for c in cols[position].strip().upper()
                            if c.isalnum()))
                        break
    except Exception as e:
        log('  ERREUR lecture de la base mondiale : ' + str(e))
    return codes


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
            'rwyDep': (brut.get('RWY_DEP') or brut.get('RWY_OUT')
                       or brut.get('DEP_RWY') or '').strip() or None,
            'rwyArr': (brut.get('RWY_ARR') or brut.get('RWY_IN')
                       or brut.get('ARR_RWY') or '').strip() or None,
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


def telecharger_trace_al(date_jour, code, dossier_cache):
    """Trace d'un hex pour un jour donné, depuis les archives airplanes.live.

    Retourne (points, etat) avec etat parmi 'cache', 'ok', 'absent'.
    'absent' est mémorisé par un fichier marqueur .absent (les archives du
    passé ne réapparaissent pas) pour ne pas re-télécharger au prochain essai.
    """
    nom = date_jour.isoformat()
    sous = os.path.join(dossier_cache, nom)
    chemin = os.path.join(sous, 'trace_full_' + code + '.json')
    marqueur = chemin + '.absent'
    if os.path.isfile(marqueur):
        return None, 'absent'
    if os.path.isfile(chemin):
        return charger_trace_json(chemin), 'cache'
    url = (AL_BASE + '/' + nom.replace('-', '/') + '/traces/'
           + code[-2:] + '/trace_full_' + code + '.json')
    brut = None
    if requetes_imitees is not None:
        r = requetes_imitees.get(url, impersonate='chrome', timeout=90)
        if r.status_code == 404:
            os.makedirs(sous, exist_ok=True)
            open(marqueur, 'wb').close()
            return None, 'absent'
        if r.status_code != 200:
            raise RuntimeError('HTTP ' + str(r.status_code))
        brut = r.content
    else:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                          'AppleWebKit/537.36 (KHTML, like Gecko) '
                          'Chrome/131.0.0.0 Safari/537.36',
            'Accept': '*/*',
        })
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                brut = resp.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                os.makedirs(sous, exist_ok=True)
                open(marqueur, 'wb').close()
                return None, 'absent'
            raise
    os.makedirs(sous, exist_ok=True)
    with open(chemin, 'wb') as f:
        f.write(brut)
    return charger_trace_json(chemin), 'ok'


def telecharger_trace_adsblol(date_jour, code, dossier_cache):
    """2e source : archive journaliere adsb.lol (releases GitHub, 2023+).

    L archive du jour est mise en cache entiere (traces-adsblol.tar.gz)
    pour reserver aussi les autres avions du meme jour.
    Retourne (points, etat) avec etat 'cache', 'ok' ou 'absent'.
    """
    nom = date_jour.isoformat()
    sous = os.path.join(dossier_cache, nom)
    chemin = os.path.join(sous, 'trace_full_' + code + '.json')
    marqueur = chemin + '.adsblol-absent'
    tarball = os.path.join(sous, 'traces-adsblol.tar.gz')
    if os.path.isfile(chemin):
        return charger_trace_json(chemin), 'cache'
    if os.path.isfile(marqueur):
        return None, 'absent'
    if not os.path.isfile(tarball):
        if date_jour.year < 2023:
            return None, 'absent'
        base = ('https://github.com/adsblol/globe_history_'
                + str(date_jour.year) + '/releases/download/')
        telecharge = False
        for suffixe in ('-planes-readsb-prod-0',
                        '-planes-readsb-staging-0'):
            tag = 'v' + nom.replace('-', '.') + suffixe
            url = base + tag + '/' + tag + '.tar'
            try:
                log('  ' + nom + ' : archive adsb.lol du jour '
                    '(tres gros fichier, ~1,5 Go, patience)...')
                os.makedirs(sous, exist_ok=True)
                req = urllib.request.Request(
                    url, headers={'User-Agent': UA_NAVIGATEUR})
                with urllib.request.urlopen(req, timeout=180) as resp, \
                        open(tarball + '.part', 'wb') as f:
                    while True:
                        morceau = resp.read(1 << 20)
                        if not morceau:
                            break
                        f.write(morceau)
                os.replace(tarball + '.part', tarball)
                telecharge = True
                break
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    continue
                raise
            except Exception:
                if suffixe.endswith('staging-0'):
                    raise
                continue
        if not telecharge:
            os.makedirs(sous, exist_ok=True)
            open(marqueur, 'wb').close()
            return None, 'absent'
    import tarfile
    data = None
    suffix = '/trace_full_' + code + '.json'
    try:
        with tarfile.open(tarball, mode='r:*') as tf:
            for m in tf.getmembers():
                if m.name.endswith(suffix):
                    f = tf.extractfile(m)
                    if f:
                        data = f.read()
                    break
    except Exception as e:
        log('  Archive adsb.lol illisible : ' + str(e))
        return None, 'absent'
    if data is None:
        os.makedirs(sous, exist_ok=True)
        open(marqueur, 'wb').close()
        return None, 'absent'
    with open(chemin, 'wb') as g:
        g.write(data)
    return charger_trace_json(chemin), 'ok'


def recuperer_jour_opensky(jour, code, args):
    """Dernier recours : OpenSky (via adsbtrack) pour un seul jour."""
    if not os.path.isdir(os.path.join(args.adsbtrack, 'adsbtrack')):
        return None
    d = jour.isoformat()
    dossier_export = os.path.abspath(
        os.path.join('exports-script', code + '-' + d))
    if not glob.glob(os.path.join(dossier_export, 'trace_*.csv')):
        try:
            lancer_adsbtrack(
                ['fetch', '--hex', code, '--start', d, '--end', d,
                 '--source', 'opensky'], args.adsbtrack)
        except Exception as e:
            log('  ' + d + ' : OpenSky indisponible ('
                + str(e).strip()[:100] + ')')
            return None
        try:
            lancer_adsbtrack(
                ['export', '--hex', code, '--window', d + ':' + d,
                 '--out', dossier_export], args.adsbtrack)
        except Exception:
            return None
    traces = sorted(glob.glob(os.path.join(dossier_export, 'trace_*.csv')))
    if not traces:
        return None
    try:
        return charger_trace(traces[-1])
    except Exception:
        return None


def fabriquer_records(liste, code, points_code, vols_records):
    """Découpe les points du code en tranches, un record par vol réussi."""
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
            t0f = int(base.timestamp() + vol['to_s'])
            t1f = int(base.timestamp() + (vol['ldg_s'] if vol['ldg_s'] is not None
                                          else vol['to_s'] + 6 * 3600))
            vols_records.append({
                'id': vol['callsign'] + '-' + vol['date'].isoformat() + '-'
                      + code + '-carnet',
                'callsign': vol['callsign'],
                'callsignIcao': None,
                'date': vol['date'].isoformat(),
                'icao24': code,
                'registration': vol['reg'],
                'aircraftType': vol['model'],
                'airline': vol['airline'],
                'airlineIata': None,
                'origin': {'icao': vol['dep'], 'iata': '',
                           'lat': None, 'lon': None},
                'destination': {'icao': vol['arr'], 'iata': '',
                                'lat': None, 'lon': None},
                'firstSeen': t0f,
                'lastSeen': t1f,
                'path': [],
                'rwyDep': vol.get('rwyDep'),
                'rwyArr': vol.get('rwyArr'),
                'source': 'carnet',
                'fetchedAt': datetime.datetime.now(
                    datetime.timezone.utc).isoformat(),
            })
            log('  ' + vol['callsign'] + ' ' + vol['date'].isoformat()
                + ' ' + vol['dep'] + '->' + vol['arr']
                + ' : aucune trace, vol ajouté depuis le carnet (sans trace).')
            RAPPORT.append(vol['callsign'] + ' ' + vol['date'].isoformat()
                           + ' ' + vol['dep'] + '->' + vol['arr']
                           + ' (' + vol['reg'] + ', ' + code + ')')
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
            'rwyDep': vol.get('rwyDep'),
            'rwyArr': vol.get('rwyArr'),
            'source': 'airplanes.live',
            'fetchedAt': datetime.datetime.now(
                datetime.timezone.utc).isoformat(),
        })
        log('  ' + vol['callsign'] + ' ' + vol['date'].isoformat()
            + ' ' + vol['dep'] + '->' + vol['arr']
            + ' : trace OK (' + str(len(tranche)) + ' points).')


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
    parseur.add_argument('--repli', action='store_true',
                         help='réessayer les avions sans trace via adsbtrack (lent)')
    args = parseur.parse_args()

    log('importer-carnet version ' + VERSION)
    if not IMPERSONATION_DISPONIBLE:
        log('ATTENTION : le module curl_cffi est absent : le téléchargement')
        log('automatique des traces sera bloqué par les protections des sites.')
        log('Relancez avec :  uv run --with curl_cffi python ../importer-carnet.py "<csv>"')
    if (not os.path.isdir(os.path.join(args.adsbtrack, 'adsbtrack'))
            and not os.path.isdir('traces-manuelles')
            and not IMPERSONATION_DISPONIBLE):
        log('ERREUR : sans curl_cffi, il faut le code d adsbtrack (dossier')
        log('« adsbtrack ») : introuvable dans ' + os.path.abspath(args.adsbtrack))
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
    codes = dict(codes_manuels)
    immats_restants = [i for i in immats if i not in codes]
    if immats_restants:
        log(str(len(immats_restants))
            + ' immatriculation(s) à retrouver dans la base mondiale...')
        via_base = codes_via_base_mondiale(immats_restants)
        for immat in immats_restants:
            if immat in via_base:
                codes[immat] = via_base[immat]
                log('  ' + immat + ' -> ' + via_base[immat]
                    + ' (base mondiale)')
        immats_restants = [i for i in immats_restants if i not in codes]
        if immats_restants:
            log(str(len(immats_restants))
                + ' restant(s) : recherche en ligne, avion par avion...')
    immats_echec = []
    for immat in immats:
        if immat in codes:
            continue
        try:
            code = hex_from_reg(immat, sorted(par_indicatifs.get(immat, [])))
        except Exception as e:
            code = None
            log('  ' + immat + ' : recherche du code impossible (' + str(e) + ')')
        time.sleep(2.0)
        if code:
            codes[immat] = code
            log('  ' + immat + ' -> ' + code + ' (recherche en ligne)')
        else:
            immats_echec.append(immat)
            log('  ' + immat + ' : code introuvable pour le moment.')
    nouveaux_codes = {r: c for r, c in codes.items()
                      if r not in codes_manuels}
    if nouveaux_codes:
        chemin_codes = os.path.join(
            os.path.dirname(os.path.abspath(args.csv)), 'codes-avion.txt')
        try:
            with open(chemin_codes, 'a', encoding='utf-8') as f:
                for r in sorted(nouveaux_codes):
                    f.write(r + '=' + nouveaux_codes[r] + '\n')
            log(str(len(nouveaux_codes))
                + ' code(s) ajouté(s) au fichier codes-avion.txt '
                '(les prochaines relances seront plus rapides).')
        except Exception as e:
            log('  Impossible de mettre à jour codes-avion.txt : ' + str(e))
    if immats_echec:
        log('')
        log('Avions non trouvés : ' + ', '.join(immats_echec))
        log('Relancez ce script plus tard : le reste est conservé, '
            'seuls les codes manquants seront recherchés.')

    par_code = {}
    for vol in vols:
        code = codes.get(vol['reg'])
        if code:
            par_code.setdefault(code, []).append(vol)

    vols_records = []
    dossier_traces_manuelles = 'traces-manuelles'
    for code, liste in sorted(par_code.items()):
        points_code = []
        fichier_manuel = os.path.join(dossier_traces_manuelles,
                                      'trace_full_' + code + '.json')
        if os.path.isfile(fichier_manuel):
            try:
                points_code.extend(charger_trace_json(fichier_manuel))
                log('[' + code + '] Trace manuelle trouvée dans '
                    + dossier_traces_manuelles + ' ('
                    + str(len(points_code)) + ' points).')
            except Exception as e:
                log('[' + code + '] ERREUR lecture trace manuelle : '
                    + str(e))

        jours = {}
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
            jours[datetime.datetime.fromtimestamp(
                t0, datetime.timezone.utc).date()] = True
            jours[datetime.datetime.fromtimestamp(
                t1, datetime.timezone.utc).date()] = True

        if jours:
            liste_jours = sorted(jours)
            log('[' + code + '] ' + str(len(liste_jours))
                + ' jour(s) de trace à récupérer (airplanes.live)...')
            manquants = 0
            for i, jour in enumerate(liste_jours, 1):
                try:
                    points, etat = telecharger_trace_al(
                        jour, code, CACHE_TRACES)
                    if points is None and etat == 'absent':
                        points, etat = telecharger_trace_adsblol(
                            jour, code, CACHE_TRACES)
                    if points is None and etat == 'absent':
                        points = recuperer_jour_opensky(jour, code, args)
                except Exception as e:
                    manquants += 1
                    log('  ' + jour.isoformat() + ' : échec ('
                        + str(e).strip()[:150] + ')')
                    RAPPORT.append('[' + code + '] jour sans trace : '
                                   + jour.isoformat() + ' (échec)')
                    time.sleep(1.0)
                    continue
                if points:
                    points_code.extend(points)
                else:
                    manquants += 1
                    RAPPORT.append('[' + code + '] jour sans trace : '
                                   + jour.isoformat())
                if etat != 'cache':
                    time.sleep(0.4)
                if i % 25 == 0:
                    log('  ... ' + str(i) + '/' + str(len(liste_jours))
                        + ' jour(s)')
            resume = str(len(points_code)) + ' points'
            if manquants:
                resume += ' ; ' + str(manquants) + ' jour(s) sans trace'
            log('[' + code + '] ' + resume + '.')
        points_code.sort()

        if points_code:
            fabriquer_records(liste, code, points_code, vols_records)
            continue

        if IMPERSONATION_DISPONIBLE and not args.repli:
            log('[' + code + '] Aucune trace trouvée pour le moment '
                '(les jours sans donnée sont listés ci-dessus).')
            log('  On réessaiera plus tard ; relancez avec --repli pour '
                'la vieille méthode adsbtrack (lente).')
            continue

        dates = [v['date'] for v in liste]
        debut = min(dates).isoformat()
        fin = max(dates).isoformat()
        log('[' + code + '] Repli : téléchargement des archives via '
            + 'adsbtrack ' + debut + ' -> ' + fin + ' (source '
            + args.source + ')... peut prendre plusieurs minutes.')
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
        fabriquer_records(liste, code, points_code, vols_records)

    log('')
    log('Résultat : ' + str(len(vols_records))
        + ' vol(s) avec trace sur ' + str(len(vols)) + ' du carnet.')
    if RAPPORT or immats_echec:
        chemin_rapport = 'rapport-import.txt'
        with open(chemin_rapport, 'w', encoding='utf-8') as f:
            f.write('Avions sans code hex :\n')
            for r in immats_echec:
                f.write('  ' + r + '\n')
            f.write('\nVols et jours sans trace :\n')
            for ligne in RAPPORT:
                f.write('  ' + ligne + '\n')
        log('Rapport des manques : ' + os.path.abspath(chemin_rapport))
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
