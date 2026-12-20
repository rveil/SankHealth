#!/usr/bin/env python3
# Lot 0.79 : comparaisons internationales de la fiche 29 (DREES, Les dépenses de santé en 2025,
# édition 2026), depuis le tableur « CNS2026 - Partie 4 Comparaisons internationales.xlsx »
# (voir sources/drees-etat/LISEZMOI.md). Graphique 4 : DCSi par habitant en PPA santé (2024, 2025) ;
# graphique 5 : financement de la DCSi par financeur (2024) ; graphiques 6 et 7 : structure de la
# DCSi par fonction (2024) ; fiche 30, graphique 2 : reste à charge par habitant en PPA santé (2023, 2024).
# Valeurs recopiées sans arrondi, format long. Nécessite openpyxl.
# Usage : python3 -I outils/extraire-cns-partie4.py <fichier.xlsx> > sources/drees-etat/cns-2026-partie4-graphiques-4-5-6.csv
#         python3 -I outils/extraire-cns-partie4.py --graphique3 <fichier.xlsx> > sources/drees-etat/cns-2026-partie4-graphique3.csv
# Option --graphique3 : DCSi en % du PIB (2024, 2025) par pays, avec la zone, même forme que l'ancienne lecture
# géométrique (cns-2026-fiche29-graphique3.csv) ; valeurs sans arrondi, point décimal.
import sys, csv, re, openpyxl

g3 = sys.argv[1] == '--graphique3'
wb = openpyxl.load_workbook(sys.argv[-1], data_only=True)
w = csv.writer(sys.stdout, delimiter=';', lineterminator='\n')
nom = lambda x: re.sub(r'\d+$', '', str(x)).strip()
if g3:
    w.writerow(['zone', 'pays', 'dcsi_pib_2024', 'dcsi_pib_2025'])
    zone = None
    for r in list(wb['F29 - Graph 3'].iter_rows(values_only=True))[4:]:
        if r[1] and not str(r[1]).startswith(('1.', '2.', 'Note', 'Lecture', 'Sources')): zone = r[1]
        if r[2] and any(isinstance(c, (int, float)) for c in r[3:5]):
            w.writerow([zone if zone != '.' else '', nom(r[2]), *['' if c is None else c for c in r[3:5]]])
    sys.exit()
w.writerow(['graphique', 'pays', 'indicateur', 'annee', 'valeur'])
nom = lambda x: re.sub(r'\d+$', '', str(x)).strip()

def lignes(feuille, entete):
    rows = list(wb[feuille].iter_rows(values_only=True))
    tete = rows[entete]
    for r in rows[entete + 1:]:
        if r[2] is None or not any(isinstance(c, (int, float)) for c in r[3:]): continue
        yield nom(r[2]), {tete[i]: r[i] for i in range(3, len(r)) if tete[i] is not None and isinstance(r[i], (int, float))}

for pays, v in lignes('F29 - Graph 4', 3):
    for a, x in v.items(): w.writerow(['4', pays, 'dcsi_par_habitant_ppa', a, x])
for pays, v in lignes('F29 - Graph 5', 3):
    for k, x in v.items(): w.writerow(['5', pays, k.strip(), 2024, x])
for pays, v in lignes('F29 - Graph 6 et 7', 3):
    for k, x in v.items(): w.writerow(['6-7', pays, k.strip(), 2024, x])
# fiche 30, graphique 2 (lot 0.79) : reste à charge par habitant en PPA santé, 2023 et 2024
for pays, v in lignes('F30 - Graph 2', 3):
    for a, x in v.items(): w.writerow(['F30-2', pays, 'rac_par_habitant_ppa', a, x])
