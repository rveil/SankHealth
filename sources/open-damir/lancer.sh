#!/usr/bin/env bash
# Télécharge en flux des fichiers mensuels Open DAMIR et les agrège avec agreger.awk,
# sans conserver les fichiers bruts. Pour chaque mois : empreinte SHA-256 et taille du
# fichier .csv.gz téléchargé (calculées sur le flux), agrégats A (centres) et B (natures).
#
# Usage : lancer.sh DOSSIER_DE_SORTIE AAAAMM [AAAAMM ...]
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"
SORTIE="$1"; shift
BASE="https://open-data-assurance-maladie.ameli.fr/depenses"
UA='Mozilla/5.0 (X11; Linux x86_64)'
mkdir -p "$SORTIE"
for MOIS in "$@"; do
  AN="${MOIS:0:4}"
  LIEN=$(curl -s -m 60 -A "$UA" "$BASE/download.php?Dir_Rep=Open_DAMIR&Annee=$AN" \
    | grep -o "download_file.php[^\"]*A${MOIS}.csv.gz" | sed 's/&amp;/\&/g')
  [ -n "$LIEN" ] || { echo "$MOIS : lien introuvable" >&2; exit 1; }
  echo "$MOIS : début $(date -u +%FT%TZ)" >&2
  curl -s -S --fail -m 7000 -A "$UA" "$BASE/$LIEN" \
    | tee >(sha256sum | cut -d' ' -f1 > "$SORTIE/A$MOIS.sha256") >(wc -c > "$SORTIE/A$MOIS.octets") \
    | gzip -dc \
    | awk -F';' -v A="$SORTIE/A$MOIS-centres.tsv" -v B="$SORTIE/A$MOIS-natures.tsv" -f "$ICI/agreger.awk" \
      2> "$SORTIE/A$MOIS.journal"
  echo "$MOIS : fin $(date -u +%FT%TZ)" >&2
done
