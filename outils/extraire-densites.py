# Extraction des densités pour 100 000 habitants (DREES, « La démographie des
# professionnels de santé depuis 2012 », feuille « Densités ») : lignes
# « Ensemble » pour l'âge, le sexe et le secteur d'activité ; tous les
# territoires ; années 2021 et suivantes ; valeurs reprises sans modification.
# Usage : python3 -I outils/extraire-densites.py fichier.xlsx sortie.csv
import sys, csv, openpyxl
src, out = sys.argv[1], sys.argv[2]
ws = openpyxl.load_workbook(src, read_only=True)['Densités']
rows = ws.iter_rows(values_only=True)
tete = [c for c in next(rows) if c]
idx = {c: i for i, c in enumerate(tete)}
annees = [c for c in tete if c.startswith('densite_') and int(c[8:]) >= 2021]
dims = [c for c in tete if not c.startswith('densite_')]
garde = [c for c in dims if c not in ('tranche_age', 'sexe', 'secteur_activite')]
n = 0
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(garde + annees)
    for r in rows:
        if r[0] is None: continue
        if r[idx['tranche_age']] != '00-Ensemble' or r[idx['sexe']] != '0-Ensemble': continue
        if 'secteur_activite' in idx and r[idx['secteur_activite']] != '00-Ensemble': continue
        if 'specialites' in idx and r[idx['specialites']] != '00-Ensemble': continue
        w.writerow([r[idx[c]] for c in garde] + [r[idx[a]] for a in annees]); n += 1
print(out, n, 'lignes')
