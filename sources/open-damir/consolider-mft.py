"""Consolide les agrégats mensuels « mode de fixation des tarifs » (agreger-mft.awk, lancés par lancer.sh) en un fichier annuel.

Usage : python3 consolider-mft.py DOSSIER_DES_AGREGATS_MENSUELS [ANNEE]      (écrit mft-ANNEE.tsv ici)

Entrées : A<AAAAMM>-centres.tsv (nom hérité de lancer.sh ; contient l'agrégat), un par mois.
Sortie : mft-ANNEE.tsv, une ligne par (nature, catégorie et type d'établissement exécutant, mode de fixation des tarifs MFT_COD,
catégorie et statut de l'exécutant, année de soins), avec les montants définis comme dans consolider.py (depense, depassement,
base, rembourse_amo, rembourse_c2s, quantite). Ne contient ni les centres de santé ni les exécutants sans établissement.
"""
import csv
import glob
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
ENTREE = sys.argv[1]
ANNEE = sys.argv[2] if len(sys.argv) > 2 else '2024'


def num(x):
    try:
        return float(x)
    except ValueError:
        return 0.0


def code(x):
    x = x.strip()
    return x[:-2] if x.endswith('.0') else x


CHAMPS = ['depense', 'depassement', 'base', 'rembourse_amo', 'rembourse_c2s', 'quantite']
tot = {}
fichiers = sorted(glob.glob(os.path.join(ENTREE, f'A{ANNEE}??-centres.tsv')))
for f in fichiers:
    for r in csv.DictReader(open(f, encoding='utf-8'), delimiter='\t'):
        typ = code(r['PRS_REM_TYP'])
        ref = typ == '0'
        m = [num(r['FLT_PAI_MNT']), num(r['PRS_DEP_MNT']) if ref else 0.0, num(r['PRS_REM_BSE']) if ref else 0.0,
             num(r['FLT_REM_MNT']), num(r['PRS_REM_MNT']) if typ in ('5', '6') else 0.0, num(r['PRS_ACT_QTE']) if ref else 0.0]
        cle = (code(r['PRS_NAT']), code(r['ETE_CAT_SNDS']), code(r['ETE_TYP_SNDS']), code(r['MFT_COD']), code(r['PSE_ACT_CAT']),
               code(r['PSE_STJ_SNDS']), r['SOI'])
        s = tot.setdefault(cle, [0.0] * 6)
        for i in range(6):
            s[i] += m[i]
with open(os.path.join(ICI, f'mft-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['PRS_NAT', 'ETE_CAT_SNDS', 'ETE_TYP_SNDS', 'MFT_COD', 'PSE_ACT_CAT', 'PSE_STJ_SNDS', 'soins'] + CHAMPS)
    for cle in sorted(tot):
        s = tot[cle]
        if all(abs(x) < 0.005 for x in s):
            continue
        w.writerow(list(cle) + [f'{x:.2f}' for x in s])
print(len(fichiers), 'mois ;', len(tot), 'clés')
