#!/bin/bash
# Roda um script desta skill no After Effects aberto: junta cam_lib.jsx + o script e usa o ae_run.sh
# da skill after-effects-scripting (que ainda prepende o lib.jsx dela e grava o resultado).
#
# uso:  run.sh <script.jsx> [spec.json | json de argumentos] [timeout_s]
#   run.sh build_cena.jsx /abs/spec.json          -> AE_ARGS={"spec":"/abs/spec.json"}
#   run.sh render.jsx '{"comp":"X","out":"/abs/x.mp4"}'
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
BASE="$HOME/.claude/skills/after-effects-scripting/scripts"
[ -x "$BASE/ae_run.sh" ] || { echo "falta a skill after-effects-scripting ($BASE/ae_run.sh)"; exit 1; }
S="$1"; [ -f "$S" ] || S="$HERE/$1"; [ -f "$S" ] || { echo "script nao encontrado: $1"; exit 1; }
ARG="${2:-}"; TO="${3:-600}"
if [ -n "$ARG" ] && [ -f "$ARG" ]; then
  ARG="{\"spec\":\"$(cd "$(dirname "$ARG")" && pwd)/$(basename "$ARG")\"}"
fi
mkdir -p "$HOME/.ae-bridge"
TMP="$HOME/.ae-bridge/cam_run_src.jsx"
cat "$HERE/cam_lib.jsx" "$S" > "$TMP"
[ -z "$ARG" ] && ARG="{}"
AE_ARGS="$ARG" "$BASE/ae_run.sh" "$TMP" "$TO"
