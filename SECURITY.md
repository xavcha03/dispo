# Security policy

## Reporting a vulnerability

Do not report vulnerabilities in a public issue. Use GitHub's private reporting: **Security → Report a vulnerability** on the repository.

Describe:

- the observed behaviour and its impact;
- the steps to reproduce it;
- the affected version (commit or tag).

Fixes that are published are listed in `CHANGELOG.md`.

## Scope

The project has no authentication. It is meant for a trusted local network. Do not expose it directly to the internet. Remote access should go through a VPN or a reverse proxy with authentication.

Especially sensitive:

- the TMDB API key, read on the server and never sent to the browser;
- any route that would expose the content of the key file.

## Good practices for users

- Restrict the permissions of `tmdb.key` (`chmod 600`).
- Never commit `tmdb.key` or `.env`.
- If a key may have been exposed, revoke it on TMDB and create a new one.
