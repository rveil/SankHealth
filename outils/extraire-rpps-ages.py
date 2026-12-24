# Pyramides des âges (DREES, « La démographie des professionnels de santé depuis 2012 ») pour la rubrique
# « Démographie » de la fenêtre « i » des professionnels (version 0.87) : France entière, par tranche d'âge, sexe,
# mode d'exercice et, pour les médecins, spécialité ; toutes les années publiées. Feuilles « Effectifs » et, si
# elle existe, « Ages moyens » ; lignes « Ensemble » pour le secteur d'activité ; valeurs reprises sans modification.
# Usage : python3 -I outils/extraire-rpps-ages.py fichier.xlsx sortie.csv
import sys, csv, re, openpyxl
src, out = sys.argv[1], sys.argv[2]
wb = openpyxl.load_workbook(src, read_only=True)
ENS = re.compile(r'^0+\s*-')
NOMS = {'Sexe': 'sexe', 'genre': 'sexe', "Tranche d'âge": 'tranche_age', 'Région': 'region', 'Département': 'departement', "Secteur d'activité": 'secteur_activite', 'Spécialité': 'specialites'}
DIMS = ['exercice', 'specialites_agregees', 'specialites', 'tranche_age', 'sexe']
FRANCE = ('territoire', 'region', 'departement', 'secteur_activite')
medecins = 'Médecin' in src or 'medecins' in src
n = 0
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    ecrite = None
    for feuille, indic, motif in (('Effectifs', 'effectif', r'^effectif_\d{4}$'), ('Ages moyens', 'age_moyen', r'^am_\d{4}(_ex)?$')):
        if feuille not in wb.sheetnames: continue
        rows = wb[feuille].iter_rows(values_only=True)
        tete = [NOMS.get(c, c) for c in next(rows) if c]
        i = {c: k for k, c in enumerate(tete)}
        annees = [c for c in tete if re.match(motif, c)]
        assert annees, (feuille, tete)
        if ecrite is None: ecrite = [re.search(r'\d{4}', a).group() for a in annees]; w.writerow(['indicateur'] + DIMS + ecrite)
        assert [re.search(r'\d{4}', a).group() for a in annees] == ecrite, feuille
        apres = 0
        for r in rows:
            if r[0] is None: continue
            if not all(c not in i or ENS.match(str(r[i[c]])) for c in FRANCE[:3]):
                apres += 1
                # la France entière ouvre chaque feuille ; marge large avant d'arrêter la lecture
                if n and apres > 20000: break
                continue
            if any(c in i and not ENS.match(str(r[i[c]])) for c in FRANCE): continue
            if not medecins and 'specialites' in i and not ENS.match(str(r[i['specialites']])): continue
            w.writerow([indic] + [r[i[c]] if c in i else '' for c in DIMS] + [r[i[a]] for a in annees]); n += 1
print(out, n, 'lignes')
