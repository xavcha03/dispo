# Dispo — new releases you can actually watch

A self-hosted page listing movies and series released recently that are **available in your country**: on a subscription platform, to rent, or to buy. Each title shows where to watch it and links to its request page in [Seerr](https://github.com/seerr-team/seerr).

Movies that are still only in cinemas are not listed, because you cannot watch them yet.

> This product uses the TMDB API but is not endorsed or certified by TMDB.

## Features

- Movies and series from the last 7, 30 or 90 days
- Availability by subscription, rent or buy, with each platform's name and logo
- Direct link to the request page in Seerr
- No npm dependencies: Docker, or Node.js 20+, is enough
- The TMDB API key is never exposed to the browser

## Quick start

You need a [TMDB API key](#getting-a-tmdb-key) and either Docker or Node.js 20+.

```bash
git clone https://github.com/xavcha03/dispo.git
cd dispo
echo "YOUR_TMDB_V3_KEY" > tmdb.key   # ignored by Git
cp .env.example .env                 # then adjust SEERR_URL if needed
docker compose up -d                 # or: node server.js
```

Then open `http://localhost:8090`.

## Getting a TMDB key

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/).
2. Go to **Settings → API** and request a key for personal use.
3. Use the **API Key (v3)**, not the v4 read access token.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `TMDB_KEY_FILE` | `./tmdb.key` | File containing the v3 API key. |
| `TMDB_API_KEY` | (empty) | Alternative to `TMDB_KEY_FILE`. Takes precedence when set. |
| `SEERR_URL` | `http://localhost:5055` | Address of your Seerr instance, for the "Request" links. |
| `REGION` | `FR` | ISO 3166-1 country code: release dates and platforms. |
| `PORT` | `8090` | Listening port of the server inside the container. |
| `HOST_PORT` | `8090` | Port published on the host (Docker only). |

To change country, set for example `REGION=BE` or `REGION=CA`. The platforms shown then follow that country.

## Usage

Web page: `http://<your-machine-address>:8090`. The selector changes the period.

API, usable by other tools:

```
GET /api/releases?days=30
```

`days` ranges from 1 to 90 (default 30). The response contains `movies` and `series`, each item with `title`, `date`, `rating`, `poster`, `requestUrl` and `providers` (name, type `flatrate` / `rent` / `buy`, logo).

Error codes: `503` if the TMDB key is missing, `502` if TMDB is unreachable, `404` for an unknown route.

## How it works

1. Queries TMDB `discover/movie` (release date in the region) and `discover/tv` (first air date).
2. For each title, reads `watch/providers` for the region.
3. Keeps only titles available by subscription, rent or buy.
4. Caches lists for 1 hour and platforms for 6 hours, in memory.

## Deployment

- **Docker on Linux, macOS or Windows**: `docker compose up -d`.
- **Synology NAS with Container Manager**: see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
- **Without Docker**: `node server.js` with Node.js 20+.

## Repository layout

| File | Purpose |
|---|---|
| `server.js` | Dependency-free Node.js server: API, filtering, cache. |
| `index.html` | Single page, no framework, no build step. |
| `docker-compose.yml` | `node:20-alpine` container with automatic restart. |
| `.env.example` | Configuration template. |
| `docs/DEPLOYMENT.md` | Synology NAS deployment guide. |
| `CONTRIBUTING.md` | How to contribute. |
| `SECURITY.md` | How to report a vulnerability. |
| `CHANGELOG.md` | Version history. |

## Known limitations

- Availability comes from TMDB data. A platform missing from TMDB will not appear, and the data can lag by a few days.
- The same platform can appear twice (for example "Netflix" and "Netflix Standard with Ads").
- No authentication: run it only on a trusted network.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

[MIT](LICENSE). Platform logos and data remain the property of their owners. Movie and series data comes from TMDB.
