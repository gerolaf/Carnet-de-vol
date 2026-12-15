# Carnet de vol — Traces GPS

Une petite application web sans backend : vous saisissez la **date** et le(s) **numéro(s) de vol** (plusieurs possibles, séparés par des virgules) de votre carnet, elle télécharge la **trace GPS** du vol (données ADS-B publiques) et l'affiche sur une carte. Toutes les traces enregistrées se superposent en **carte de chaleur**.

## Utilisation

### En ligne (recommandé : Netlify, avec serveur intégré)

L'API OpenSky bloque les navigateurs (CORS). Hébergée sur Netlify, l'app inclut un mini-serveur qui contourne ce blocage de façon fiable :

1. Ouvrez [app.netlify.com](https://app.netlify.com) et choisissez **Sign up with GitHub** (utilisez votre compte GitHub existant).
2. **Add new site** → **Import an existing project** → **Deploy with GitHub** → sélectionnez `Carnet-de-vol`.
3. Laissez les options par défaut → **Deploy**. Attendez ~1 minute.
4. Votre app est en ligne sur `https://<nom-du-site>.netlify.app` — rien d'autre à configurer.

### En ligne (GitHub Pages, sans serveur)

1. Sur GitHub : **Settings → Pages** → *Source* : **Deploy from a branch**, branche **main**, dossier **/ (root)** → **Save**.
2. Ouvrez `https://gerolaf.github.io/Carnet-de-vol/`.
3. Sur GitHub Pages, l'app dépend des relais publics (instables) ou d'un relais personnel (voir plus bas) : préférez Netlify.

### En local

```bash
python3 -m http.server 8000
```

puis ouvrez http://localhost:8000 (un serveur est nécessaire pour IndexedDB et les appels API, pas l'ouverture directe du fichier).

## Fonctionnement

1. **Numéro de vol** (format IATA `AF1234` ou ICAO `AFR1234`) + **date** (+ si possible l'**immatriculation** de l'avion).
2. [adsbdb](https://www.adsbdb.com/) identifie la route, et l'avion via l'immatriculation ; sinon recherche en direct (vols encore récents) sur adsb.lol / airplanes.live. Les codes aéroport sont affichés en **IATA** : code fourni par adsbdb d'abord, puis table interne, puis [OurAirports](https://dusercontent.com/ourairports/) (base mondiale du domaine public, téléchargée une fois et mise en cache dans le navigateur).
3. [adsb.lol](https://www.adsb.lol/) fournit la **trace GPS** récente de cet avion — gratuitement, sans compte. L'app découpe la trace en vols : un seul vol ce jour-là → enregistré directement ; plusieurs → vous choisissez le vôtre.
4. La trace est enregistrée dans **IndexedDB** (données locales au navigateur) et dessinée avec [Leaflet](https://leafletjs.com/). La case **Carte de chaleur** superpose tous les vols visibles.
5. **Exporter / Importer** (JSON) pour sauvegarder ou transférer votre carnet entre appareils.
6. **🔄 Synchroniser** : fusionne votre carnet local avec le carnet commun (stockage gratuit Netlify Blobs via `netlify/functions/sync.mjs`). La synchro tourne aussi automatiquement à l'ouverture de la page. Elle est **additive** : elle ne supprime rien du carnet commun ; une suppression est mémorisée (tombstone) pour que le vol supprimé ne revienne pas, et un vol enregistré à nouveau après suppression redevient actif.

## Installer comme application (PWA)

Sur Android (Chrome : « Installer l'application » ou l'invite automatique) comme sur iPad (Safari : Partager → Sur l'écran d'accueil), le site s'installe comme une vraie app : icône, plein écran, et interface disponible hors réseau (les cartes, elles, nécessitent internet). Le service worker `sw.js` mémorise l'interface ; **à chaque montée de version (`?v=N` dans `index.html`), mettre à jour `CACHE` et les URLs de `SHELL` dans `sw.js`**.

## Limites connues

- **Réservation courte des traces** : adsb.lol ne conserve les traces que pour les vols **très récents**. Récupérez chaque vol **le soir même ou le lendemain** ; les vols anciens ne sont plus disponibles.
- **Momentez votre recherche** : l'app identifie l'avion seule quand il est encore visible des réseaux ADS-B (pendant le vol, au roulage, juste après l'atterrissage). Des heures plus tard, indiquez l'immatriculation — elle est mémorisée pour les fois suivantes.
- **Vols avec callsign ADS-B** : la recherche suppose un vol commercial ; les vols sans transpondeur (ULM, planeurs) ne sont pas couverts — un import de fichiers GPX/KML pourrait être ajouté plus tard.
- **Confidentialité** : l'app ne comporte pas de backend ; rien n'est envoyé nulle part sauf aux API publiques adsbdb, adsb.lol et airplanes.live. Votre carnet reste dans votre navigateur (sauf si vous utilisez la synchronisation, qui copie les vols vers le carnet commun hébergé sur Netlify).

## Structure

- `index.html` — page unique (interface, modales)
- `style.css` — styles
- `app.js` — logique : recherche, OpenSky/adsbdb, IndexedDB, carte Leaflet + heatmap
