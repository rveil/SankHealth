# Extraction des effectifs nationaux de la DREES (« La démographie des
# professionnels de santé depuis 2012 ») pour l'extension de l'onglet
# « Effectifs » (version 0.78.0) :
#   - mode « professions » : feuille « Effectifs » (ou « Effectif ») d'un
#     fichier ADELI (2012-2024) ou RPPS (2025-2026) ; France entière, lignes
#     « Ensemble » pour l'âge, le sexe, la région, le département et le secteur ;
#     une ligne par mode d'exercice ; années 2021 et suivantes ;
#   - mode « specialites » : feuille « Effectifs par spécialités » du fichier
#     des médecins (RPPS), spécialités détaillées retenues (argv[4:]), tous
#     modes d'exercice réunis ; années 2021 et suivantes.
# Valeurs reprises sans modification (« ND » : moins de dix professionnels).
# Usage : python3 -I outils/extraire-effectifs.py professions fichier.xlsx sortie.csv
#         python3 -I outils/extraire-effectifs.py specialites fichier.xlsx sortie.csv SM08 SM37 …
import sys, csv, re, openpyxl
mode, src, out, codes = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
wb = openpyxl.load_workbook(src, read_only=True)
if mode == 'specialites':
    rows = wb['Effectifs par spécialités'].iter_rows(values_only=True)
    tete = [c for c in next(rows) if c]
    annees = [k for k, c in enumerate(tete) if c.startswith('effectif_') and int(c[9:]) >= 2021]
    n = 0
    with open(out, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter=';', lineterminator='\n')
        w.writerow(['specialites', 'specialites_detaillees'] + [tete[k] for k in annees])
        for r in rows:
            if r[2] and str(r[2]).split(' ')[0] in codes:
                w.writerow([r[1], str(r[2]).strip()] + [r[k] for k in annees]); n += 1
    print(out, n, 'lignes'); sys.exit()
feuille = 'Effectifs' if 'Effectifs' in wb.sheetnames else 'Effectif'
rows = wb[feuille].iter_rows(values_only=True)
tete = [c for c in next(rows) if c]
i = {c: k for k, c in enumerate(tete)}
annees = [c for c in tete if c.startswith('effectif_') and int(c[9:]) >= 2021]
garde = [c for c in tete if c == 'exercice']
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
