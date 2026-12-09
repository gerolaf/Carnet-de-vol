# Carnet de vol — Traces GPS

Une petite application web sans backend : vous saisissez la **date** et le **numéro de vol** d'un vol de votre carnet, elle télécharge la **trace GPS** du vol (données ADS-B publiques) et l'affiche sur une carte. Toutes les traces enregistrées se superposent en **carte de chaleur**.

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

1. **Numéro de vol** (format IATA `AF1234` ou ICAO `AFR1234`) + **date**.
2. La base gratuite [adsbdb](https://www.adsbdb.com/) donne les aéroports départ/arrivée et l'avion. Sinon, renseignez les aéroports manuellement dans « Aéroports ».
3. [OpenSky Network](https://opensky-network.org/) retrouve le vol dans une fenêtre de ±6 h autour de la date, puis fournit la trace GPS détaillée.
4. La trace est enregistrée dans **IndexedDB** (données locales au navigateur) et dessinée avec [Leaflet](https://leafletjs.com/). La case **Carte de chaleur** superpose tous les vols visibles.
5. **Exporter / Importer** (JSON) pour sauvegarder ou transférer votre carnet entre appareils.

## Limites connues

- **Blocage CORS** : l'API OpenSky n'autorise pas les navigateurs à la consulter directement. L'app essaie d'abord des relais publics gratuits, mais ils sont parfois indisponibles. Pour un fonctionnement fiable, déployez votre **relais personnel Cloudflare** (gratuit, ~10 minutes, voir ci-dessous).
- **Historique** : OpenSky ne fournit les traces détaillées que pour les vols **récents (environ 30 derniers jours)**. Enregistrez chaque vol peu de temps après l'avoir effectué.
- **Quotas** : en mode anonyme, OpenSky limite les requêtes (~400 crédits/jour). Dans **Réglages**, vous pouvez coller des identifiants OAuth2 OpenSky (*Client ID* / *Client Secret*, créables depuis votre compte opensky-network.org) pour augmenter la limite. Ils restent stockés dans votre navigateur uniquement.
- **Recherche** : la recherche par numéro de vol suppose un vol commercial avec callsign ADS-B ; les vols sans transpondeur (ULM, planeurs) ne sont pas couverts — un import de fichiers GPX/KML pourrait être ajouté plus tard.
- **Confidentialité** : l'app ne comporte pas de serveur ; rien n'est envoyé nulle part sauf aux API publiques adsbdb et OpenSky (via relais si besoin). Votre carnet reste dans votre navigateur.

## Déployer son relais Cloudflare (recommandé, gratuit)

1. Créez un compte gratuit sur [dash.cloudflare.com](https://dash.cloudflare.com/) (e-mail + mot de passe, sans carte bancaire).
2. Dans le menu de gauche : **Workers & Pages** → **Create** → **Create Worker**.
3. Nommez-le `carnet-de-vol` puis **Deploy**, et ouvrez **Edit code**.
4. Supprimez tout le code proposé, collez le contenu du fichier [`worker.js`](worker.js) de ce dépôt, puis **Deploy**.
5. Revenez à l'écran du Worker et copiez son adresse, de la forme `https://carnet-de-vol.<votre-sous-domaine>.workers.dev`.
6. Dans l'app : **Réglages** → collez cette adresse dans **Relais personnel** → **Enregistrer**.

Le relais ne transmet que des requêtes vers `opensky-network.org` et `auth.opensky-network.org` ; aucune donnée de votre carnet ne le traverse.

## Structure

- `index.html` — page unique (interface, modales)
- `style.css` — styles
- `app.js` — logique : recherche, OpenSky/adsbdb, IndexedDB, carte Leaflet + heatmap
- `netlify/functions/opensky.mjs` — serveur intégré Netlify (contournement du blocage CORS d'OpenSky)
- `worker.js` — relais Cloudflare optionnel, si vous préférez GitHub Pages + relais dédié
