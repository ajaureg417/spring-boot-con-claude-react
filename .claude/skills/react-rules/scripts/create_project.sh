#!/usr/bin/env bash
# Genera un proyecto React + TypeScript con el stack de la skill react-rules.
#
#   bash create_project.sh [directorio-destino]   (por defecto: .)
#
# Pasos: plantilla oficial de Vite (react-ts) en un directorio temporal →
# plantilla de la skill encima → copia al destino SIN sobrescribir nada →
# instala dependencias @latest → comprueba React >= 19.3.1 → build + lint.
set -euo pipefail

MIN_REACT="19.3.1"
MIN_NODE="22.22.0"

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMPLATE_DIR="$SKILL_DIR/assets/template"
TARGET_ARG="${1:-.}"

log()  { printf '\n\033[1;34m▶ %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m⚠ %s\033[0m\n' "$*"; }
fail() { printf '\033[1;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }

# Devuelve éxito si la versión $1 >= $2 (formato X.Y.Z).
version_gte() {
  node -e '
    const [a, b] = process.argv.slice(1).map((v) => v.replace(/^v/, "").split("-")[0].split(".").map(Number));
    for (let i = 0; i < 3; i++) { if ((a[i] ?? 0) !== (b[i] ?? 0)) process.exit((a[i] ?? 0) > (b[i] ?? 0) ? 0 : 1); }
    process.exit(0);
  ' "$1" "$2"
}

# --- Requisitos -------------------------------------------------------------
command -v node >/dev/null 2>&1 || fail "No se encontró Node.js. Instálalo (>= $MIN_NODE) y vuelve a intentarlo."
command -v npm  >/dev/null 2>&1 || fail "No se encontró npm."
[ -d "$TEMPLATE_DIR" ] || fail "No se encontró la plantilla en $TEMPLATE_DIR"

NODE_VERSION="$(node -v)"
if ! version_gte "$NODE_VERSION" "$MIN_NODE"; then
  warn "Node $NODE_VERSION: react-router pide >= $MIN_NODE. Se instalará igual, pero verás avisos EBADENGINE."
fi

mkdir -p "$TARGET_ARG"
TARGET="$(cd "$TARGET_ARG" && pwd)"
[ -f "$TARGET/package.json" ] && fail "Ya existe $TARGET/package.json: es un proyecto existente, no lo regenero (modifícalo siguiendo el paso 2 de la skill)."

PROJECT_NAME="$(basename "$TARGET" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9._-]+/-/g; s/^[-._]+//; s/[-._]+$//')"
[ -n "$PROJECT_NAME" ] || PROJECT_NAME="react-app"

# --- 1. Plantilla oficial de Vite en un directorio temporal ------------------
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

log "Generando la plantilla oficial de Vite (react-ts) para '$PROJECT_NAME'"
(cd "$TMP_DIR" && npx -y create-vite@latest "$PROJECT_NAME" --template react-ts --no-interactive >/dev/null)
SCAFFOLD="$TMP_DIR/$PROJECT_NAME"
[ -f "$SCAFFOLD/package.json" ] || fail "create-vite no generó el proyecto."

# Quita la demo de Vite: la plantilla de la skill trae su propio App y layout.
rm -rf "$SCAFFOLD/src/assets" "$SCAFFOLD/src/App.css" "$SCAFFOLD/public/icons.svg"

# --- 2. Plantilla de la skill encima ----------------------------------------
log "Aplicando la plantilla de la skill"
cp -R "$TEMPLATE_DIR/." "$SCAFFOLD/"

# --- 3. Copia al destino sin sobrescribir -----------------------------------
log "Copiando a $TARGET (sin sobrescribir archivos existentes)"
KEPT=0
while IFS= read -r -d '' file; do
  rel="${file#"$SCAFFOLD"/}"
  dest="$TARGET/$rel"
  if [ -e "$dest" ]; then
    warn "Conservado (ya existía): $rel"
    KEPT=$((KEPT + 1))
  else
    mkdir -p "$(dirname "$dest")"
    cp "$file" "$dest"
  fi
done < <(find "$SCAFFOLD" -type f -print0)
[ "$KEPT" -gt 0 ] && warn "$KEPT archivo(s) del workspace no se tocaron."

cd "$TARGET"

# --- 4. Dependencias en su última versión -----------------------------------
log "Instalando dependencias (última versión)"
npm install --no-audit --no-fund
npm install --no-audit --no-fund \
  react@latest react-dom@latest react-router@latest \
  @tanstack/react-query@latest @tanstack/react-query-devtools@latest \
  zustand@latest zod@latest react-hook-form@latest @hookform/resolvers@latest
npm install --no-audit --no-fund -D \
  vite@latest @vitejs/plugin-react@latest typescript@latest oxlint@latest \
  tailwindcss@latest @tailwindcss/vite@latest \
  @types/react@latest @types/react-dom@latest @types/node@latest

# --- 5. Versión de React -----------------------------------------------------
REACT_VERSION="$(node -p "require('react/package.json').version")"
version_gte "$REACT_VERSION" "$MIN_REACT" || fail "Se instaló React $REACT_VERSION, se requiere >= $MIN_REACT."

# --- 6. Verificación ---------------------------------------------------------
log "Verificando: npm run build"
npm run build
log "Verificando: npm run lint"
npm run lint

log "Proyecto listo"
echo "  React:     $REACT_VERSION"
echo "  Ubicación: $TARGET"
echo "  Levantar:  npm run dev  →  http://localhost:5173"
