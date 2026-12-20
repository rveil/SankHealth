#!/usr/bin/env python3
# Lot 0.79 : extrait du graphique 6 de la fiche 14 (DREES, La complémentaire santé, édition 2026) :
# reste à charge après complémentaire par poste, ensemble et dixièmes de niveau de vie, depuis le
# fichier de données XLSX de la fiche (voir sources/drees-complementaire/LISEZMOI.md). Nécessite openpyxl.
# Usage : python3 -I outils/extraire-rac-par-poste.py <fichier.xlsx> > sources/drees-complementaire/cs26-fiche14-graphique6.csv
import sys, openpyxl, csv
ws = openpyxl.load_workbook(sys.argv[1], data_only=True)['Fiche 14 - Graphique 6']
rows = list(ws.iter_rows(values_only=True))
entete = next(r for r in rows if r[3] == 'Autres (médicaments, etc.)')[3:11]
w = csv.writer(sys.stdout, delimiter=';', lineterminator='\n')
w.writerow(['groupe', 'categorie', *entete])
groupe = None
for r in rows:
    if r[1]: groupe = r[1]
    if groupe in ('Ensemble', 'Dixième de niveau de vie') and isinstance(r[3], (int, float)):
        w.writerow([groupe, r[2], *r[3:11]])
