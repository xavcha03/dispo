# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [SemVer](https://semver.org/).

## [Unreleased]

### Added

- Docker launcher (`entrypoint.sh`): the container fetches the newest release tag from GitHub on start and restarts on a new one (daily check). Pin a version with `DISPO_REF`.
- `CONFIG_DIR` setting: the TMDB key now lives in a separate `config/` folder, outside the code.

## [0.1.0] - 2026-11-28

### Added

- API `GET /api/releases?days=N`: movies and series released in the last N days (1 to 90).
- Filter keeping only titles available in the region (subscription, rent or buy).
- Two-column page with posters, ratings, dates and platforms (logo and type).
- "Request" link to Seerr for each title.
- In-memory cache: 1 hour for the lists, 6 hours for the platforms.
- `docker-compose.yml` with automatic restart, configured through `.env`.
- Documentation: README, Synology NAS deployment guide, contributing, security policy.

[Unreleased]: https://github.com/xavcha03/dispo/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/xavcha03/dispo/releases/tag/v0.1.0
