# Extraction des effectifs nationaux du RPPS par mode d'exercice (DREES, « La
# démographie des professionnels de santé depuis 2012 », feuille « Effectifs »),
# pour l'onglet « Effectifs » des offreurs (version 0.76.1) : France entière,
# lignes « Ensemble » pour l'âge, le sexe et le secteur d'activité ; toutes les
# spécialités agrégées et regroupées des médecins ; années 2021 et suivantes ;
# valeurs reprises sans modification.
# Usage : python3 -I outils/extraire-rpps.py fichier.xlsx sortie.csv
import sys, csv, re, openpyxl
src, out = sys.argv[1], sys.argv[2]
rows = openpyxl.load_workbook(src, read_only=True)['Effectifs'].iter_rows(values_only=True)
tete = [c for c in next(rows) if c]
i = {c: k for k, c in enumerate(tete)}
annees = [c for c in tete if c.startswith('effectif_') and int(c[9:]) >= 2021]
garde = [c for c in tete if c in ('specialites_agregees', 'specialites', 'exercice')]
ens = lambda r, c: c not in i or re.match(r'^0+\s*-', str(r[i[c]])) is not None
n = 0
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(garde + annees)
    for r in rows:
        if not r[0] or not str(r[0]).startswith('0-France'): continue
        if not all(ens(r, c) for c in ('region', 'departement', 'tranche_age', 'sexe', 'genre', 'secteur_activite')): continue
        w.writerow([r[i[c]] for c in garde] + [r[i[a]] for a in annees]); n += 1
print(out, n, 'lignes')
