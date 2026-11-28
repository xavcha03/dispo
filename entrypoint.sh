#!/bin/sh
# Dispo launcher.
# 1. Fetches a version of the project from Git (the newest vX.Y.Z tag, or a pinned tag).
# 2. Runs the server.
# 3. In "latest" mode, checks for a newer tag every DISPO_CHECK_INTERVAL seconds.
#    When one appears, it stops the server and exits: the container restart policy
#    then starts the launcher again, which fetches the new version.
set -eu

REPO="${DISPO_REPO:-https://github.com/xavcha03/dispo.git}"
REF="${DISPO_REF:-latest}"                    # "latest" or a fixed tag such as v0.1.0
INTERVAL="${DISPO_CHECK_INTERVAL:-86400}"     # seconds between checks, 0 disables them
APP="${DISPO_APP_DIR:-/app}"
PID=""

log() { echo "[dispo] $(date '+%Y-%m-%d %H:%M:%S') $*"; }

fail() {
  log "$*"
  sleep 60   # avoid a fast restart loop when Git is unreachable
  exit 1
}

# Prints the newest vX.Y.Z tag published on the remote repository.
latest_tag() {
  git ls-remote --tags --refs "$REPO" 2>/dev/null | node -e '
    const tags = require("fs").readFileSync(0, "utf8").split("\n").filter(Boolean)
      .map((line) => line.split("\t")[1].replace("refs/tags/", ""))
      .filter((t) => /^v\d+\.\d+\.\d+$/.test(t));
    const parts = (t) => t.slice(1).split(".").map(Number);
    tags.sort((a, b) => {
      const x = parts(a), y = parts(b);
      for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
      return 0;
    });
    if (tags.length) console.log(tags[tags.length - 1]);
  '
}

resolve_target() {
  if [ "$REF" = "latest" ]; then latest_tag; else echo "$REF"; fi
}

fetch_app() {
  rm -rf "$APP.new"
  git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$1" "$REPO" "$APP.new"
  rm -rf "$APP"
  mv "$APP.new" "$APP"
}

trap 'log "stopping"; [ -n "$PID" ] && kill "$PID" 2>/dev/null || true; exit 0' TERM INT

TARGET="$(resolve_target)"
[ -n "$TARGET" ] || fail "no version found at $REPO (DISPO_REF=$REF)"

log "fetching $TARGET from $REPO"
fetch_app "$TARGET" || fail "could not fetch $TARGET from $REPO"

cd "$APP"
log "starting $TARGET"
node server.js &
PID=$!

if [ "$REF" = "latest" ] && [ "$INTERVAL" -gt 0 ]; then
  (
    while sleep "$INTERVAL"; do
      NEW="$(resolve_target)"
      if [ -n "$NEW" ] && [ "$NEW" != "$TARGET" ]; then
        log "new version $NEW available (running $TARGET): restarting"
        kill "$PID" 2>/dev/null || true
        exit 0
      fi
    done
  ) &
fi

wait "$PID" || true
log "server stopped"
exit 1
