# Récupérer les traces de son carnet de vol (CrewLounge → app)

Ce petit outil lit l'export CSV de votre carnet de vol (CrewLounge PILOTLOG),
retrouve les traces des vols dans les **archives ADS-B** (plusieurs réseaux
mondiaux, donc beaucoup plus de chances de tout retrouver), et fabrique un
fichier que l'application « Carnet de vol » peut importer.

Tout se passe **sur votre ordinateur** : rien n'est envoyé nulle part.

---

## Ce qu'il vous faut

1. Le fichier CSV exporté de CrewLounge PILOTLOG (celui avec les colonnes
   `PILOTLOG_DATE`, `FLIGHTNUMBER`, `AF_DEP`, `AF_ARR`, `TIME_TO`, `TIME_LDG`,
   `AC_REG`…).
2. Python installé sur l'ordinateur (gratuit).
3. Un petit utilitaire nommé **uv** (gratuit, il installe tout seul les
   outils nécessaires).
4. Le programme **adsbtrack** (il télécharge les traces dans les archives).
5. Le script **importer-carnet.py** (ci-dessous).

---

## Étape 1 — Installer Python

**Windows** : allez sur <https://www.python.org/downloads/> et téléchargez
Python. Pendant l'installation, **cochez bien la case
« Add python.exe to PATH »** (tout en bas) — c'est important.

**Mac** : même chose sur <https://www.python.org/downloads/>, aucun réglage
particulier.

Vérification : ouvrez un « Terminal » (Mac) ou « PowerShell » (Windows) et
tapez `python --version` — un numéro de version doit s'afficher.

## Étape 2 — Installer uv

**Windows** : dans PowerShell, tapez :

```
powershell -c "irm https://astral.sh/uv/install.ps1 | iex"
```

**Mac** : dans le Terminal, tapez :

```
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Fermez puis rouvrez la fenêtre Terminal / PowerShell ensuite.

## Étape 3 — Installer adsbtrack

Toujours dans le Terminal / PowerShell :

```
git clone https://github.com/frankea/adsbtrack.git
cd adsbtrack
uv sync
```

(Si `git` n'est pas installé : sur Mac, une fenêtre proposera de l'installer
automatiquement au premier essai ; sur Windows, prenez-le sur
<https://git-scm.com/download/win>.)

## Étape 4 — Récupérer le script et votre carnet

1. Téléchargez **importer-carnet.py** depuis le dépôt de l'app (dossier
   `outillage`) et placez-le **dans le dossier `adsbtrack`** créé à l'étape 3.
2. Placez votre export CSV de CrewLounge **dans le même dossier**.

## Étape 5 — Lancer la récupération

Dans le Terminal / PowerShell, depuis le dossier `adsbtrack` :

```
uv run python importer-carnet.py "CrewLounge PILOTLOG Flights.csv"
```

(Adaptez le nom du fichier CSV si le vôtre est différent.)

Le script va :
- lire votre carnet (dates, numéros de vol, aéroports, horaires, immatriculations) ;
- retrouver le « code avion » de chaque immatriculation ;
- **télécharger les traces dans les archives** (ça peut prendre plusieurs
  minutes, ne coupez pas) ;
- découper chaque vol à la bonne heure (décollage −5 min → atterrissage +5 min) ;
- écrire un fichier **`carnet-a-importer.json`** dans le même dossier.

À la fin, le script vous dit combien de vols ont été retrouvés. Les vols sans
trace (souvent les plus anciens, hors archives) sont signalés et simplement
ignorés.

## Étape 6 — Importer dans l'application

1. Ouvrez l'app « Carnet de vol ».
2. **Faites d'abord « Exporter »** : cela enregistre une sauvegarde de vos
   vols actuels (au cas où).
3. Cliquez sur **« Importer »** et choisissez `carnet-a-importer.json`.
4. Vos anciens vols apparaissent dans la liste et sur la carte !

---

## Questions fréquentes

**Ça ne trouve pas un vol ?**
Les archives ADS-B ne couvrent pas tout le monde partout (zones océanes,
déserts, certains pays). Relancez le script plus tard : de nouveaux réseaux
sont ajoutés régulièrement, et les archives déjà téléchargées sont conservées
(le second passage sera rapide).

**Les altitudes semblent fausses ?**
Le script suppose qu'elles sont en **pieds**. Si votre trace paraît
déraisonnablement basse ou haute, dites-le-moi : je corrigerai.

**Je change de carnet / j'ajoute des vols ?**
Relancez simplement le script avec le nouveau CSV : l'import dans l'app
n'ajoute que les vols qui ne sont pas déjà là (même numéro, même date).
