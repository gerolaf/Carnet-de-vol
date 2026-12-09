# Carnet de vol — Traces GPS

Une petite application web sans backend : vous saisissez la **date** et le **numéro de vol** d'un vol de votre carnet, elle télécharge la **trace GPS** du vol (données ADS-B publiques) et l'affiche sur une carte. Toutes les traces enregistrées se superposent en **carte de chaleur**.

## Utilisation

### En ligne (GitHub Pages)

1. Sur GitHub : **Settings → Pages** → *Source* : **Deploy from a branch**, branche **main**, dossier **/ (root)** → **Save**.
2. Attendez 1 à 2 minutes, puis ouvrez `https://gerolaf.github.io/Carnet-de-vol/`.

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

- **Historique** : OpenSky ne fournit les traces détaillées que pour les vols **récents (environ 30 derniers jours)**. Enregistrez chaque vol peu de temps après l'avoir effectué.
- **Quotas** : en mode anonyme, OpenSky limite les requêtes (~400 crédits/jour). Dans **Réglages**, vous pouvez coller des identifiants OAuth2 OpenSky (*Client ID* / *Client Secret*, créables depuis votre compte opensky-network.org) pour augmenter la limite. Ils restent stockés dans votre navigateur uniquement.
- **Recherche** : la recherche par numéro de vol suppose un vol commercial avec callsign ADS-B ; les vols sans transpondeur (ULM, planeurs) ne sont pas couverts — un import de fichiers GPX/KML pourrait être ajouté plus tard.
- **Confidentialité** : l'app ne comporte pas de serveur ; rien n'est envoyé nulle part sauf aux API publiques adsbdb et OpenSky. Votre carnet reste dans votre navigateur.

## Structure

- `index.html` — page unique (interface, modales)
- `style.css` — styles
- `app.js` — logique : recherche, OpenSky/adsbdb, IndexedDB, carte Leaflet + heatmap
