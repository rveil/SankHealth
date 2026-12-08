#!/usr/bin/env bash
# Télécharge en flux des fichiers mensuels Open DAMIR et les agrège avec agreger.awk,
# sans conserver les fichiers bruts. Pour chaque mois : empreinte SHA-256 et taille du
# fichier .csv.gz (calculées sur le flux), agrégats A (centres) et B (natures).
# Un mois n'est validé que si la taille reçue égale la taille annoncée par le serveur
# (Content-Length) ; sinon il est repris (jusqu'à 5 essais). Les agrégats d'un essai
# incomplet sont supprimés.
#
# Usage : lancer.sh DOSSIER_DE_SORTIE AAAAMM [AAAAMM ...]   (variable AWKSCRIPT : chemin d'agreger.awk)
set -uo pipefail
AWKSCRIPT="${AWKSCRIPT:-$(cd "$(dirname "$0")" && pwd)/agreger.awk}"
SORTIE="$1"; shift
BASE="https://open-data-assurance-maladie.ameli.fr/depenses"
UA='Mozilla/5.0 (X11; Linux x86_64)'
mkdir -p "$SORTIE"
for MOIS in "$@"; do
  ok=0
  for essai in 1 2 3 4 5; do
    AN="${MOIS:0:4}"
    LIEN=$(curl -s -m 60 -A "$UA" "$BASE/download.php?Dir_Rep=Open_DAMIR&Annee=$AN" \
      | grep -o "download_file.php[^\"]*A${MOIS}.csv.gz" | sed 's/&amp;/\&/g')
    if [ -z "$LIEN" ]; then echo "$MOIS : lien introuvable (essai $essai)" >&2; sleep 30; continue; fi
    T="$SORTIE/.A$MOIS"
    rm -f "$T".*
    echo "$MOIS : début essai $essai $(date -u +%FT%TZ)" >&2
    curl -s -S -m 7000 -A "$UA" -D "$T.entetes" "$BASE/$LIEN" \
      | tee >(sha256sum | cut -d' ' -f1 > "$T.sha256") >(wc -c > "$T.octets") \
      | gzip -dc 2>/dev/null \
      | awk -F';' -v A="$T-centres.tsv" -v B="$T-natures.tsv" -f "$AWKSCRIPT" 2> "$T.journal"
    sleep 2
    ATTENDU=$(grep -i '^content-length' "$T.entetes" | tail -1 | tr -dc '0-9')
    RECU=$(tr -dc '0-9' < "$T.octets")
    if [ -n "$ATTENDU" ] && [ "$ATTENDU" = "$RECU" ]; then
      for x in sha256 octets journal entetes; do mv "$T.$x" "$SORTIE/A$MOIS.$x"; done
      mv "$T-centres.tsv" "$SORTIE/A$MOIS-centres.tsv"; mv "$T-natures.tsv" "$SORTIE/A$MOIS-natures.tsv"
      echo "$MOIS : fin $(date -u +%FT%TZ) ($RECU octets)" >&2; ok=1; break
    fi
    echo "$MOIS : incomplet (reçu $RECU sur $ATTENDU octets), reprise" >&2
    rm -f "$T".* "$T"-*.tsv; sleep 30
  done
  [ "$ok" = 1 ] || echo "$MOIS : échec après 5 essais" >&2
done
