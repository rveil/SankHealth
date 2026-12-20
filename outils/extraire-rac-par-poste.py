#!/usr/bin/env python3
# Lot 0.79 : extrait du graphique 6 de la fiche 14 (DREES, La complémentaire santé, édition 2026) :
# reste à charge après complémentaire par poste, ensemble et dixièmes de niveau de vie, depuis le
# fichier de données XLSX de la fiche (voir sources/drees-complementaire/LISEZMOI.md). Nécessite openpyxl.
# Usage : python3 -I outils/extraire-rac-par-poste.py <fichier.xlsx> > sources/drees-complementaire/cs26-fiche14-graphique6.csv
#         python3 -I outils/extraire-rac-par-poste.py --fiche15 <fichier fiche 15.xlsx> > sources/drees-complementaire/cs26-fiche15-graphique1.csv
# Option --fiche15 : graphique 1 de la fiche 15 (montants par ménage et parts du revenu), ensemble et dixièmes de
# niveau de vie, colonnes du tableur recopiées sans arrondi.
import sys, openpyxl, csv
if sys.argv[1] == '--fiche15':
    ws = openpyxl.load_workbook(sys.argv[2], data_only=True)['Fiche 15 - Graphique 1']
    rows = list(ws.iter_rows(values_only=True))
    tete = next(r for r in rows if r[3] and str(r[3]).startswith('RAC AMC'))
    cols = [i for i in range(3, len(tete)) if tete[i]]
    w = csv.writer(sys.stdout, delimiter=';', lineterminator='\n')
    w.writerow(['categorie', *[tete[i] for i in cols]])
    groupe = None
    for r in rows:
        if r[1]: groupe = r[1]
        if groupe in ('Ensemble', 'Dixième de niveau de vie') and isinstance(r[3], (int, float)):
            w.writerow([r[2], *[r[i] for i in cols]])
    sys.exit()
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
