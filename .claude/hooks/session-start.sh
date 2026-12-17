#!/bin/bash
# Prépare une session Claude Code dans le cloud : les dépendances de l'app,
# pour que `npm run build` et `npm run dev` marchent dès le premier message.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"

# L'installation ne tourne que si un fichier qui la décide a changé depuis la dernière réussie.
hashes=node_modules/.session-start.sha256
if ! sha256sum --check --status "$hashes" 2>/dev/null; then
  # On efface d'abord les empreintes : une installation ratée repartira la fois suivante.
  rm -f "$hashes"
  npm install --no-audit --no-fund
  sha256sum .claude/hooks/session-start.sh package.json package-lock.json > "$hashes" || rm -f "$hashes"
fi
