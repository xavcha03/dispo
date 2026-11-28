# Dispo — nouveautés films & séries

Une page auto-hébergée qui affiche les **films et séries sortis récemment et disponibles dans ton pays** : sur une plateforme d'abonnement, en location ou à l'achat. Chaque titre indique où le voir et ouvre la page de demande dans [Seerr](https://github.com/seerr-team/seerr).

Les films encore uniquement au cinéma n'apparaissent pas : ils ne seraient pas accessibles.

> Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB.

## Fonctionnalités

- Films et séries des 7, 30 ou 90 derniers jours
- Filtre : abonnement, location ou achat, avec le nom et le logo de chaque plateforme
- Lien direct vers la demande dans Seerr
- Aucune dépendance npm : Docker, ou Node.js 20+ suffisent
- Clé API jamais exposée au navigateur

## Démarrage rapide

Tu as besoin d'une [clé API TMDB](#obtenir-une-clé-tmdb) et de Node.js 20+ ou de Docker.

```bash
git clone https://github.com/<organisation>/dispo.git
cd dispo
echo "TA_CLE_TMDB_V3" > tmdb.key     # ignoré par Git
cp .env.example .env                 # puis adapte SEERR_URL si besoin
docker compose up -d                 # ou : node server.js
```

Ouvre ensuite `http://localhost:8090`.

## Obtenir une clé TMDB

1. Crée un compte gratuit sur [themoviedb.org](https://www.themoviedb.org/).
2. Va dans **Paramètres → API** et demande une clé pour un usage personnel.
3. Utilise la **clé API (v3)**, et non le jeton de lecture v4.

## Configuration

| Variable | Défaut | Rôle |
|---|---|---|
| `TMDB_KEY_FILE` | `./tmdb.key` | Fichier contenant la clé API v3. |
| `TMDB_API_KEY` | (vide) | Alternative à `TMDB_KEY_FILE`. Prioritaire si définie. |
| `SEERR_URL` | `http://localhost:5055` | Adresse de ton Seerr, pour les liens « Demander ». |
| `REGION` | `FR` | Code pays ISO 3166-1 : dates de sortie et plateformes. |
| `PORT` | `8090` | Port d'écoute du serveur dans le conteneur. |
| `HOST_PORT` | `8090` | Port publié sur la machine (Docker uniquement). |

Pour changer de pays, mets par exemple `REGION=BE` ou `REGION=CA`. Les plateformes affichées dépendent alors de ce pays.

## Utilisation

Interface : `http://<adresse-de-ta-machine>:8090`. Le sélecteur change la période.

API, utilisable par d'autres outils :

```
GET /api/releases?days=30
```

`days` va de 1 à 90 (défaut 30). La réponse contient `movies` et `series`, chacun avec `title`, `date`, `rating`, `poster`, `requestUrl` et `providers` (nom, type `flatrate` / `rent` / `buy`, logo).

Codes d'erreur : `503` si la clé TMDB manque, `502` si TMDB est injoignable, `404` pour une route inconnue.

## Fonctionnement

1. Interroge TMDB `discover/movie` (date de sortie dans la région) et `discover/tv` (première diffusion).
2. Pour chaque titre, lit `watch/providers` pour la région.
3. Ne garde que les titres disponibles en abonnement, location ou achat.
4. Met en cache 1 h les listes et 6 h les plateformes, en mémoire.

## Déploiement

- **Docker sur Linux, macOS ou Windows** : `docker compose up -d`.
- **NAS Synology avec Container Manager** : voir [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md).
- **Sans Docker** : `node server.js` avec Node.js 20+.

## Structure du dépôt

| Fichier | Rôle |
|---|---|
| `server.js` | Serveur Node.js sans dépendances : API, filtre, cache. |
| `index.html` | Page unique, sans framework ni étape de build. |
| `docker-compose.yml` | Conteneur `node:20-alpine` avec redémarrage automatique. |
| `.env.example` | Modèle de configuration. |
| `docs/DEPLOIEMENT.md` | Guide de déploiement sur NAS Synology. |
| `CONTRIBUTING.md` | Comment contribuer. |
| `SECURITY.md` | Signaler une faille. |
| `CHANGELOG.md` | Historique des versions. |

## Limites connues

- Les disponibilités viennent des données de TMDB. Une plateforme absente de TMDB n'apparaît pas, et les données peuvent avoir quelques jours de retard.
- Une même plateforme peut apparaître deux fois (par exemple « Netflix » et « Netflix Standard with Ads »).
- Pas d'authentification : à exposer uniquement sur un réseau de confiance.

## Contribuer

Les contributions sont bienvenues. Lis [CONTRIBUTING.md](CONTRIBUTING.md) avant d'ouvrir une demande.

## Licence

[MIT](LICENSE). Les données et logos de plateformes restent la propriété de leurs auteurs. Les données de films et séries proviennent de TMDB.
