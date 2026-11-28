# Contributing

Thanks for your interest. Dispo aims to stay simple: a Node.js server with no dependencies and a plain HTML page with no framework.

## Before you start

- Open an **issue** to discuss any significant change before writing code.
- Check that a similar issue or pull request does not already exist.

## Set up a development environment

Requirements: Node.js 20 or newer. Docker is optional.

```bash
git clone https://github.com/xavcha03/dispo.git
cd dispo
echo "YOUR_TMDB_V3_KEY" > tmdb.key
node server.js
```

There is no install step (`npm install` is not needed, there are no dependencies).

## Check your change before proposing it

```bash
node --check server.js        # syntax check
```

Also test manually:

1. the page loads without errors in the browser console;
2. the period selector updates both lists;
3. without `tmdb.key`, the API answers `503` with a clear message.

If you change `entrypoint.sh`, check it with `sh -n entrypoint.sh`, and test an update: point `DISPO_REPO` at a local bare repository, publish a new tag, and confirm the launcher stops and fetches it.

## Rules

- **No secrets in the code or in the history.** No API keys, passwords, personal IP addresses or machine-specific paths. Use environment variables.
- **No npm dependencies** without prior discussion.
- **Stay compatible with Node 20** and recent browsers.
- **Documentation follows the code.** If you change a variable, a route or a behaviour, update `README.md`, `.env.example` and `docs/DEPLOYMENT.md` in the same commit.
- **Commit messages** use the `type: description` format (for example `feat: filter by genre`, `fix: empty date for series`, `docs: clarify region setting`).

## Propose a pull request

1. Create a branch from `main`: `git checkout -b feat/my-feature`.
2. Make small, clear commits.
3. Open the pull request describing the problem solved and how to test it.
4. Update `CHANGELOG.md` under "Unreleased".

## Code of conduct

Be respectful and constructive in discussions.
