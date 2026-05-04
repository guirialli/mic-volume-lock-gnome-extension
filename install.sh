#!/usr/bin/env bash
set -euo pipefail

UUID="mic-volume-lock@local"
SOURCE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
DEST_DIR="${HOME}/.local/share/gnome-shell/extensions/${UUID}"

if ! command -v glib-compile-schemas >/dev/null 2>&1; then
  printf 'Error: glib-compile-schemas was not found in PATH.\n' >&2
  exit 1
fi

printf 'Installing Mic Volume Lock...\n'
mkdir -p "${DEST_DIR}/schemas"

install -m 0644 "${SOURCE_DIR}/metadata.json" "${DEST_DIR}/metadata.json"
install -m 0644 "${SOURCE_DIR}/extension.js" "${DEST_DIR}/extension.js"
install -m 0644 "${SOURCE_DIR}/prefs.js" "${DEST_DIR}/prefs.js"
install -m 0644 "${SOURCE_DIR}/README.md" "${DEST_DIR}/README.md"

if [ -f "${SOURCE_DIR}/stylesheet.css" ]; then
  install -m 0644 "${SOURCE_DIR}/stylesheet.css" "${DEST_DIR}/stylesheet.css"
fi

cp -R "${SOURCE_DIR}/schemas/." "${DEST_DIR}/schemas/"
printf 'Compiling GSettings schemas...\n'
glib-compile-schemas "${DEST_DIR}/schemas"

printf 'Installation complete.\n'
printf 'Installed to: %s\n' "${DEST_DIR}"
printf 'Enable the extension with: gnome-extensions enable %s\n' "${UUID}"
printf 'Open preferences with: gnome-extensions prefs %s\n' "${UUID}"
