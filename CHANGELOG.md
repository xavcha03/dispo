# Changelog

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/). Les versions suivent [SemVer](https://semver.org/lang/fr/).

## [Non publié]

## [0.1.0] - 2026-11-28

### Ajouté

- API `GET /api/releases?days=N` : films et séries sortis sur les N derniers jours (1 à 90).
- Filtre sur les titres disponibles dans la région (abonnement, location ou achat).
- Page à deux colonnes avec affiches, notes, dates et plateformes (logo et type).
- Lien « Demander » vers Seerr pour chaque titre.
- Cache en mémoire : 1 h pour les listes, 6 h pour les plateformes.
- `docker-compose.yml` avec redémarrage automatique, et configuration par `.env`.
- Documentation : README, guide de déploiement NAS, contribution, sécurité.

[Non publié]: https://github.com/<organisation>/dispo/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/<organisation>/dispo/releases/tag/v0.1.0
