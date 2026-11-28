# Deployment on a Synology NAS (Container Manager)

This guide assumes a Synology NAS running DSM 7.2 or newer with the **Container Manager** package installed. Replace the values in angle brackets (`<...>`) with your own.

## 1. Prepare the folder

Create a folder on the NAS, for example `/volume1/docker/dispo`. Put these files in it:

- `server.js`, `index.html`, `docker-compose.yml` (from this repository);
- `.env` (a copy of `.env.example`, adjusted);
- `tmdb.key`, containing your TMDB v3 API key.

Restrict the key's permissions:

```bash
chmod 600 /volume1/docker/dispo/tmdb.key
```

Never put `tmdb.key` or `.env` in a Git repository.

## 2. Create the project in Container Manager

1. Open **Container Manager → Project → Create**.
2. Name: `dispo`.
3. Path: the folder from step 1.
4. Source: **Use an existing docker-compose file** (or paste the content of `docker-compose.yml`).
5. Start the project. The first time, the `node:20-alpine` image is downloaded, so the NAS needs internet access.

The page is then available at `http://<NAS-IP>:<HOST_PORT>` (8090 by default).

## 3. Operate

| Action | Where |
|---|---|
| Start, stop, restart | Container Manager → Project → `dispo` |
| View logs | Container Manager → Container → `dispo` → Log |
| Automatic restart after NAS reboot | Already handled by `restart: unless-stopped` |

## 4. Update

The code is loaded when the container starts. After a change:

1. Copy the modified files into the NAS folder (for example with DSM's **File Station**, or over SSH).
2. In Container Manager, **restart** the project.

To copy over SSH from your computer:

```bash
D=/volume1/docker/dispo
S="ssh <user>@<NAS-IP>"
for f in server.js index.html docker-compose.yml; do
  $S "cat > $D/$f" < "$f"
done
```

Note: `scp` does not work on every Synology NAS. Use `ssh ... 'cat > file' < file` instead.

## 5. Change the TMDB key

Replace `tmdb.key` on the NAS, check that `chmod 600` is still applied, then restart the project.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| The page shows "TMDB API key missing" | `tmdb.key` is missing or misnamed in the project folder. |
| The page shows "TMDB unavailable" | No internet access from the NAS, or invalid key. |
| Changes do not show up | The project was not restarted after copying the files. |
| Port already in use | Another service uses the port: change `HOST_PORT` in `.env`. |
| "Request" links are broken | `SEERR_URL` points to the wrong address: check it from your own browser. |

## Security

- Do not expose this port to the internet: the page has no authentication.
- For remote access, use a VPN or DSM's reverse proxy with authentication.
