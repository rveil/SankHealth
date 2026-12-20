#!/usr/bin/env python3
# Lot 0.79 : résultats en millions d'euros des hôpitaux publics et des cliniques privées à but lucratif,
# depuis les tableurs des fiches 25 (graphique 1) et 26 (graphique 1) de « Les établissements de santé en
# 2024 », édition 2026 (DREES ; voir sources/drees-fiches/LISEZMOI.md). Format long, valeurs sans arrondi.
# Nécessite openpyxl.
# Usage : python3 -I outils/extraire-es2026-resultats.py <fiche25.xlsx> <fiche26.xlsx> > sources/drees-fiches/es-2026-fiches25-26-xlsx-extrait.csv
import sys, csv, openpyxl

w = csv.writer(sys.stdout, delimiter=';', lineterminator='\n')
w.writerow(['fiche', 'onglet', 'serie', 'annee', 'valeur_millions_euros'])
for fiche, chemin in (('25', sys.argv[1]), ('26', sys.argv[2])):
    wb = openpyxl.load_workbook(chemin, data_only=True)
    ws = next(s for s in wb.worksheets if 'Graphique 1' in s.title)
    rows = [[c for c in r if c is not None] for r in ws.iter_rows(values_only=True)]
    annees = next(r for r in rows if r and all(str(c).isdigit() and len(str(c)) == 4 for c in r))
    for r in rows:
        if r and isinstance(r[0], str) and r[0].startswith('Résultat') and len(r) == len(annees) + 1:
            for a, v in zip(annees, r[1:]): w.writerow([fiche, ws.title.strip(), r[0], a, v])
