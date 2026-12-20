#!/usr/bin/env python3
# Lot 0.79 : recoupement de l'activité hospitalière tirée de la SAE avec la fiche 03 « L'activité en
# hospitalisation complète et partielle » de « Les établissements de santé en 2024 », édition 2026 (DREES).
# Tableau 1 du tableur de la fiche (journées et séjours par discipline et statut, 2024) ; format long,
# valeurs sans arrondi. Nécessite openpyxl.
# Usage : python3 -I outils/extraire-es2026-activite.py <fiche03.xlsx> > sources/drees-fiches/es-2026-fiche03-xlsx-extrait.csv
import sys, csv, re, openpyxl

ws = openpyxl.load_workbook(sys.argv[1], data_only=True).worksheets[0]
w = csv.writer(sys.stdout, delimiter=';', lineterminator='\n')
w.writerow(['rubrique', 'discipline', 'statut', 'annee', 'valeur'])
STATUTS = ['public', 'prive_non_lucratif', 'prive_lucratif', 'ensemble']
rubrique = None
for r in ws.iter_rows(values_only=True):
    v = [c for c in r if c is not None]
    if len(v) == 1 and isinstance(v[0], str) and v[0].startswith(('Journées', 'Séjours')): rubrique = v[0].strip(); continue
    if v and isinstance(v[0], str) and v[0].startswith('Complément'): break
    if rubrique and len(v) == 9 and isinstance(v[1], (int, float)):
        disc = re.sub(r'[\d, ]+$', '', v[0]).strip()
        for i, s in enumerate(STATUTS): w.writerow([rubrique, disc, s, 2024, v[1 + 2 * i]])
