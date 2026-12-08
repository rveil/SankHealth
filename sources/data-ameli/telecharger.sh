#!/bin/bash
# Télécharge l'export CSV de chaque jeu du catalogue data.ameli.fr et calcule l'empreinte SHA-256.
# Usage : telecharger.sh REPERTOIRE_DE_TRAVAIL   (lit REP/cat.tsv ou la liste donnée par LISTE, écrit REP/csv/<id>.csv et REP/empreintes.tsv)
set -u
W="$1"; mkdir -p "$W/csv"
tail -n +2 "$W/${LISTE:-cat.tsv}" | cut -f1 | while read -r id; do
  f="$W/csv/$id.csv"
  if [ ! -s "$f" ]; then
    for t in 1 2 3; do
      curl -sS --fail --retry 3 --retry-all-errors --retry-delay 5 -m 3300 -o "$f.part" "https://data.ameli.fr/api/explore/v2.1/catalog/datasets/$id/exports/csv?use_labels=false&delimiter=%3B" && mv "$f.part" "$f" && break
      sleep 5
    done
  fi
  if [ -s "$f" ]; then
    printf '%s\t%s\t%s\t%s\n' "$id" "$(sha256sum "$f" | cut -d' ' -f1)" "$(stat -c %s "$f")" "$(date -u +%FT%TZ)" >> "$W/empreintes.tsv"
  else
    printf '%s\tECHEC\t0\t%s\n' "$id" "$(date -u +%FT%TZ)" >> "$W/empreintes.tsv"
  fi
done
echo fini >> "$W/telechargement.log"
