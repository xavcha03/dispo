# Deployment on a Synology NAS (Container Manager)

This guide assumes a Synology NAS running DSM 7.2 or newer with the **Container Manager** package installed. Replace the values in angle brackets (`<...>`) with your own.

Dispo updates itself: the container fetches the newest release tag from GitHub when it starts and checks for a new one once a day. You never copy code by hand.

## 1. Prepare the folder

Create a project folder on the NAS, for example `/volume1/docker/dispo`, with:

```
dispo/
├── docker-compose.yml    (from this repository)
├── entrypoint.sh         (from this repository)
├── .env                  (copy of .env.example, adjusted)
└── config/
    └── tmdb.key          (your TMDB v3 API key)
```

Only the first three come from the repository. `config/` holds your secret and stays on the NAS.

```bash
mkdir -p /volume1/docker/dispo/config
chmod 700 /volume1/docker/dispo/config
chmod 600 /volume1/docker/dispo/config/tmdb.key
```

Never put `tmdb.key` or `.env` in a Git repository.

## 2. Create the project in Container Manager

1. Open **Container Manager → Project → Create**.
2. Name: `dispo`.
3. Path: the project folder from step 1.
4. Source: **Use an existing docker-compose file**, or paste the content of `docker-compose.yml`.
5. Start the project.

The first start downloads the `node:20-alpine` image, installs `git`, and fetches the app, so the NAS needs internet access.

The page is then available at `http://<NAS-IP>:<HOST_PORT>` (8090 by default).

## 3. How updates work

| Mode | Behaviour |
|---|---|
| `DISPO_REF=latest` (default) | At start, runs the newest `vX.Y.Z` tag. Every `DISPO_CHECK_INTERVAL` seconds (86400 by default), checks for a newer tag. If one exists, it stops and restarts the container, which then runs the new version. |
| `DISPO_REF=v0.1.0` | Runs exactly that tag. No automatic update. |

To force an update now, restart the project in Container Manager.

To switch to a fixed version, change `DISPO_REF` in `.env` and restart the project.

## 4. Operate

| Action | Where |
|---|---|
| Start, stop, restart | Container Manager → Project → `dispo` |
| View logs (startup, updates, errors) | Container Manager → Container → `dispo` → Log |
| Automatic restart after a NAS reboot | Handled by `restart: unless-stopped` |

## 5. Change the TMDB key

Replace `config/tmdb.key` on the NAS, check that `chmod 600` is still applied, then restart the project.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Logs show `no version found` or `could not fetch` | The NAS cannot reach `github.com`, or the repository is unavailable. The container retries automatically. |
| The page shows "TMDB API key missing" | `config/tmdb.key` is missing or misnamed. |
| The page shows "TMDB unavailable" | No internet access from the container, or invalid key. |
| Port already in use | Another service uses the port: change `HOST_PORT` in `.env`. |
| "Request" links are broken | `SEERR_URL` points to the wrong address: check it from your own browser. |

## Security

- Do not expose this port to the internet: the page has no authentication.
- For remote access, use a VPN or DSM's reverse proxy with authentication.
- The container runs the code published under the release tags of this repository. Pin `DISPO_REF` to a tag you have reviewed if you do not want updates to apply automatically.
