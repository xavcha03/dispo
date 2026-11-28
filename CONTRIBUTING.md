# Contribuer

Merci de ton intérêt. Ce projet vise à rester simple : un serveur Node.js sans dépendances et une page HTML sans framework.

## Avant de commencer

- Ouvre une **issue** pour discuter d'un changement important avant de coder.
- Vérifie qu'une issue ou une demande de fusion similaire n'existe pas déjà.

## Mettre en place l'environnement

Prérequis : Node.js 20 ou plus récent. Docker est optionnel.

```bash
git clone https://github.com/<organisation>/dispo.git
cd dispo
echo "TA_CLE_TMDB_V3" > tmdb.key
node server.js
```

Il n'y a pas d'étape d'installation (`npm install` n'est pas nécessaire, aucune dépendance).

## Vérifier avant de proposer une modification

```bash
node --check server.js        # syntaxe du serveur
```

Teste aussi à la main :

1. la page charge sans erreur dans la console du navigateur ;
2. le sélecteur de période met à jour les deux listes ;
3. sans `tmdb.key`, l'API répond `503` avec un message clair.

## Règles

- **Aucun secret dans le code ni dans l'historique.** Pas de clé API, pas de mot de passe, pas d'adresse IP personnelle, pas de chemin propre à ta machine. Utilise les variables d'environnement.
- **Pas de dépendance npm** sans discussion préalable.
- **Reste compatible avec Node 20** et les navigateurs récents.
- **La documentation suit le code** : si tu changes une variable, une route ou un comportement, mets à jour `README.md`, `.env.example` et `docs/DEPLOIEMENT.md` dans le même commit.
- **Messages de commit** au format `type: description` (par exemple `feat: filtre par genre`, `fix: date vide pour les séries`, `docs: précise la région`).

## Proposer une demande de fusion

1. Crée une branche à partir de `main` : `git checkout -b feat/ma-fonctionnalite`.
2. Fais des commits petits et clairs.
3. Ouvre la demande de fusion en décrivant le problème résolu et comment le tester.
4. Mets à jour `CHANGELOG.md` dans la section « Non publié ».

## Code de conduite

Reste respectueux et constructif dans les discussions.
