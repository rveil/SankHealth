"""Infirmiers en pratique avancée (IPA) dans Open DAMIR (recherche du 19 décembre 2026 ; intégrée au site par outils/importer-ipa.mjs).

Usage : python3 ipa.py      (lit natures-AAAA.tsv, 2021 à 2025, écrit ipa-2021-2025.tsv ici)

Natures de prestation propres aux IPA : les deux seules dont le libellé du lexique (lexique-nomenclatures.tsv) contient
« pratique avancée » : 3130 « PRATIQUE AVANCEE INFIRMIER PAI » et 3129 « PRATIQUE AVANCEE INFIRMIER MIP ».
Sortie : une ligne par (année de traitement, nature, groupe d'établissement exécutant, catégorie et statut juridique de
l'exécutant), toutes années de soins confondues, avec les montants de natures-AAAA.tsv (consolider.py) : depense
(dépense préfiltrée), base (base de remboursement), rembourse_amo (remboursement préfiltré), rembourse_c2s, quantite.
"""
import csv
import os

ICI = os.path.dirname(os.path.abspath(__file__))
NATURES = {'3129', '3130'}
CHAMPS = ['depense', 'base', 'rembourse_amo', 'rembourse_c2s', 'quantite']
tot = {}
for a in ('2021', '2022', '2023', '2024', '2025'):
    for r in csv.DictReader(open(os.path.join(ICI, f'natures-{a}.tsv'), encoding='utf-8'), delimiter='\t'):
        if r['PRS_NAT'] not in NATURES:
            continue
        cle = (a, r['PRS_NAT'], r['groupe_ete'], r['PSE_ACT_CAT'], r['PSE_STJ_SNDS'])
        s = tot.setdefault(cle, [0.0] * len(CHAMPS))
        for i, c in enumerate(CHAMPS):
            s[i] += float(r[c])
with open(os.path.join(ICI, 'ipa-2021-2025.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['annee_traitement', 'PRS_NAT', 'groupe_ete', 'PSE_ACT_CAT', 'PSE_STJ_SNDS'] + CHAMPS)
    for cle in sorted(tot):
        s = tot[cle]
        if all(abs(x) < 0.005 for x in s):
            continue
        w.writerow(list(cle) + [f'{x:.2f}' for x in s])
print(len(tot), 'lignes')
