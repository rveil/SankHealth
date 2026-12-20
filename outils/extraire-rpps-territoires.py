# Séries territoriales de la démographie des professionnels de santé (DREES,
# « La démographie des professionnels de santé depuis 2012 ») pour la fenêtre
# « i » du périmètre « Professions » (version 0.78.0) : feuilles « Effectifs »
# et « Densités » (si présente), tous les territoires (France, régions,
# départements), toutes les années publiées ; lignes « Ensemble » pour l'âge,
# le sexe, le secteur d'activité et la spécialité détaillée ; spécialités
# agrégées des médecins conservées ; valeurs reprises sans modification.
# Usage : python3 -I outils/extraire-rpps-territoires.py fichier.xlsx sortie.csv
import sys, csv, re, openpyxl
src, out = sys.argv[1], sys.argv[2]
wb = openpyxl.load_workbook(src, read_only=True)
ENS = re.compile(r'^0+\s*-')
FILTRES = ('tranche_age', 'sexe', 'genre', 'secteur_activite', 'specialites', "Secteur d'activité", 'Spécialité', 'Sexe', "Tranche d'âge")
n = 0
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    tete_ecrite = None
    for feuille, indic in (('Effectifs', 'effectif'), ('Densités', 'densite')):
        if feuille not in wb.sheetnames: continue
        rows = wb[feuille].iter_rows(values_only=True)
        tete = [c for c in next(rows) if c]
        i = {c: k for k, c in enumerate(tete)}
        annees = [c for c in tete if re.match(r'^(effectif|densite)_\d{4}$', c)]
        dims = [c for c in tete if c not in annees and c not in FILTRES]
        if tete_ecrite is None:
            tete_ecrite = dims
            w.writerow(['indicateur'] + dims + [a.split('_')[1] for a in annees])
        for r in rows:
            if r[0] is None: continue
            if any(c in i and not ENS.match(str(r[i[c]])) for c in FILTRES): continue
            w.writerow([indic] + [r[i[c]] for c in dims] + [r[i[a]] for a in annees]); n += 1
print(out, n, 'lignes')
