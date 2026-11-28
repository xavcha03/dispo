# Déploiement sur un NAS Synology (Container Manager)

Ce guide suppose un NAS Synology avec DSM 7.2 ou plus récent et le paquet **Container Manager** installé. Remplace les valeurs entre chevrons (`<...>`) par les tiennes.

## 1. Préparer le dossier

Crée un dossier sur le NAS, par exemple `/volume1/docker/nouveautes`. Y mettre :

- `server.js`, `index.html`, `docker-compose.yml` (depuis ce dépôt) ;
- `.env` (copie de `.env.example`, adapté) ;
- `tmdb.key`, qui contient ta clé API v3 TMDB.

Restreins les droits de la clé :

```bash
chmod 600 /volume1/docker/nouveautes/tmdb.key
```

Ne mets jamais `tmdb.key` ni `.env` dans un dépôt Git.

## 2. Créer le projet dans Container Manager

1. Ouvre **Container Manager → Projet → Créer**.
2. Nom : `nouveautes`.
3. Chemin : le dossier de l'étape 1.
4. Source : **Utiliser un fichier docker-compose existant** (ou colle le contenu de `docker-compose.yml`).
5. Lance le projet. La première fois, l'image `node:20-alpine` est téléchargée : le NAS doit avoir accès à internet.

La page est ensuite disponible sur `http://<IP-du-NAS>:<HOST_PORT>` (8090 par défaut).

## 3. Exploiter

| Action | Où |
|---|---|
| Démarrer, arrêter, redémarrer | Container Manager → Projet → `nouveautes` |
| Voir les journaux | Container Manager → Conteneur → `nouveautes` → Journal |
| Redémarrage automatique au boot du NAS | Déjà géré par `restart: unless-stopped` |

## 4. Mettre à jour

Le code est chargé au démarrage du conteneur. Après une modification :

1. Copie les fichiers modifiés dans le dossier du NAS (par exemple avec le **Explorateur de fichiers** DSM, ou en SSH).
2. Dans Container Manager, **redémarre** le projet.

Pour copier en SSH, depuis ton poste :

```bash
D=/volume1/docker/nouveautes
S="ssh <utilisateur>@<IP-du-NAS>"
for f in server.js index.html docker-compose.yml; do
  $S "cat > $D/$f" < "$f"
done
```

Note : `scp` ne fonctionne pas sur tous les NAS Synology. Utilise `ssh ... 'cat > fichier' < fichier` à la place.

## 5. Changer la clé TMDB

Remplace `tmdb.key` sur le NAS, vérifie `chmod 600`, puis redémarre le projet.

## Dépannage

| Symptôme | Cause probable |
|---|---|
| La page affiche « clé TMDB manquante » | `tmdb.key` absent ou mal nommé dans le dossier du projet. |
| La page affiche « TMDB indisponible » | Pas d'accès internet depuis le NAS, ou clé invalide. |
| Les modifications n'apparaissent pas | Le projet n'a pas été redémarré après la copie. |
| Port déjà utilisé | Un autre service écoute sur le port : change `HOST_PORT` dans `.env`. |
| Liens « Demander » cassés | `SEERR_URL` pointe vers une mauvaise adresse : vérifie depuis le navigateur de ton poste. |

## Sécurité

- Le NAS ne doit pas exposer ce port sur internet : la page n'a pas d'authentification.
- Si tu veux y accéder à distance, passe par ton VPN ou le reverse proxy de DSM avec authentification.
