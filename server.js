// Nouveautés films & séries — serveur minimal (Node 20+, sans dépendances).
// Interroge TMDB côté serveur : la clé API n'est jamais envoyée au navigateur.
//
// Config (variables d'environnement) :
//   TMDB_KEY_FILE  chemin d'un fichier contenant la clé API TMDB (défaut : ./tmdb.key)
//   SEERR_URL      adresse de Seerr pour les liens de demande (défaut : http://localhost:5055)
//   REGION         région TMDB (défaut : FR)
//   PORT           port d'écoute (défaut : 8090)

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8090);
const SEERR_URL = (process.env.SEERR_URL || 'http://localhost:5055').replace(/\/$/, '');
const REGION = process.env.REGION || 'FR';
const KEY_FILE = process.env.TMDB_KEY_FILE || join(here, 'tmdb.key');
const CACHE_MS = 60 * 60 * 1000; // 1 h
const IMG = 'https://image.tmdb.org/t/p/w342';

const cache = new Map(); // clé → { at, data }

async function readKey() {
  if (process.env.TMDB_API_KEY) return process.env.TMDB_API_KEY.trim();
  if (!existsSync(KEY_FILE)) return null;
  return (await readFile(KEY_FILE, 'utf8')).trim() || null;
}

function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

function daysAgo(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

async function tmdb(path, params, key) {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.searchParams.set('api_key', key);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`TMDB ${res.status} sur ${path}`);
  return res.json();
}

function shape(item, kind) {
  const isMovie = kind === 'movie';
  return {
    id: item.id,
    kind,
    title: isMovie ? item.title : item.name,
    originalTitle: isMovie ? item.original_title : item.original_name,
    date: (isMovie ? item.release_date : item.first_air_date) || null,
    overview: item.overview || '',
    rating: item.vote_average ? Math.round(item.vote_average * 10) / 10 : null,
    votes: item.vote_count || 0,
    poster: item.poster_path ? `${IMG}${item.poster_path}` : null,
    requestUrl: `${SEERR_URL}/${isMovie ? 'movie' : 'tv'}/${item.id}`,
  };
}

// Plateformes en France pour un titre : abonnement, location, achat. Cache 6 h.
const provCache = new Map();
const TYPES = { flatrate: 'Abonnement', rent: 'Location', buy: 'Achat' };
async function frProviders(kind, id, key) {
  const k = `${kind}:${id}`;
  const hit = provCache.get(k);
  if (hit && Date.now() - hit.at < 6 * 60 * 60 * 1000) return hit.data;
  let data = [];
  try {
    const j = await tmdb(`/${kind}/${id}/watch/providers`, {}, key);
    const fr = j.results?.[REGION] || {};
    for (const t of Object.keys(TYPES)) {
      for (const p of fr[t] || []) {
        if (data.some((d) => d.name === p.provider_name && d.type === t)) continue;
        data.push({
          name: p.provider_name,
          type: t,
          label: TYPES[t],
          logo: p.logo_path ? `https://image.tmdb.org/t/p/w92${p.logo_path}` : null,
        });
      }
    }
  } catch {
    data = [];
  }
  provCache.set(k, { at: Date.now(), data });
  return data;
}

// Ne garde que les titres disponibles en France (abonnement, location ou achat).
async function onStreaming(list, kind, key) {
  const enriched = await Promise.all(
    list.map(async (x) => ({ ...x, providers: await frProviders(kind, x.id, key) })),
  );
  return enriched.filter((x) => x.providers.length > 0).slice(0, 40);
}

async function releases(days, key) {
  const from = isoDate(daysAgo(days));
  const to = isoDate(new Date());
  const common = {
    language: 'fr-FR',
    sort_by: 'popularity.desc',
    include_adult: false,
    'vote_count.gte': 0,
  };
  const [movies, tv] = await Promise.all([
    tmdb('/discover/movie', {
      ...common,
      region: REGION,
      'primary_release_date.gte': from,
      'primary_release_date.lte': to,
    }, key),
    tmdb('/discover/tv', {
      ...common,
      'first_air_date.gte': from,
      'first_air_date.lte': to,
    }, key),
  ]);
  return {
    from,
    to,
    region: REGION,
    movies: await onStreaming(movies.results.slice(0, 60).map((i) => shape(i, 'movie')), 'movie', key),
    series: await onStreaming(tv.results.slice(0, 60).map((i) => shape(i, 'tv')), 'tv', key),
  };
}

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method !== 'GET') return send(res, 405, { error: 'méthode non autorisée' });

  if (url.pathname === '/') {
    const html = await readFile(join(here, 'index.html'), 'utf8');
    return send(res, 200, html, 'text/html; charset=utf-8');
  }

  if (url.pathname === '/api/releases') {
    const key = await readKey();
    if (!key) {
      return send(res, 503, {
        error: 'clé TMDB manquante : crée le fichier tmdb.key (ou définis TMDB_API_KEY)',
      });
    }
    const days = Math.min(90, Math.max(1, Number(url.searchParams.get('days')) || 30));
    const cacheKey = `${days}`;
    const hit = cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_MS) return send(res, 200, hit.data);
    try {
      const data = await releases(days, key);
      cache.set(cacheKey, { at: Date.now(), data });
      return send(res, 200, data);
    } catch (err) {
      return send(res, 502, { error: `TMDB indisponible : ${err.message}` });
    }
  }

  send(res, 404, { error: 'introuvable' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Nouveautés sur http://0.0.0.0:${PORT}`);
});
