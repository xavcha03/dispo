# Politique de sécurité

## Signaler une faille

Ne publie pas une faille dans une issue publique. Utilise le signalement privé de GitHub : onglet **Security → Report a vulnerability** du dépôt.

Décris :

- le comportement observé et l'impact ;
- les étapes pour le reproduire ;
- la version concernée (commit ou tag).

Une correction publiée est mentionnée dans le `CHANGELOG.md`.

## Périmètre

Le projet n'a pas d'authentification : il est destiné à un réseau local de confiance. Ne l'expose pas directement sur internet. Un accès distant doit passer par un VPN ou un reverse proxy avec authentification.

Sont particulièrement sensibles :

- la clé API TMDB, lue côté serveur et jamais renvoyée au navigateur ;
- toute route qui exposerait le contenu du fichier de clé.

## Bonnes pratiques pour les utilisateurs

- Restreins les droits de `tmdb.key` (`chmod 600`).
- Ne commite jamais `tmdb.key` ni `.env`.
- Si une clé a pu être exposée, révoque-la sur TMDB et crée-en une nouvelle.
