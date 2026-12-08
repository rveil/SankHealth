"""Consolide les agrégats mensuels « ventilation » (agreger-ventilation.awk, lancés par lancer.sh) en un fichier annuel.

Usage : python3 consolider-ventilation.py DOSSIER_DES_AGREGATS_MENSUELS [ANNEE]      (écrit ventilation-ANNEE.tsv ici)

Entrées : A<AAAAMM>-centres.tsv (nom hérité de lancer.sh ; contient l'agrégat « ventilation »), un par mois.
Sortie : ventilation-ANNEE.tsv, une ligne par (nature, groupe d'exécutant, catégorie et type d'établissement exécutant,
catégorie, spécialité et statut de l'exécutant, type de remboursement, année de soins) avec le libellé de la nature, de la
spécialité (PSE_SPE_SNDS) et du type d'établissement (ETE_TYP_SNDS) d'après lexique-nomenclatures.tsv, et les montants
(depense, depassement, base, rembourse_amo, rembourse_c2s, quantite) définis comme dans consolider.py.
"""
import csv
import glob
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
ENTREE = sys.argv[1]
ANNEE = sys.argv[2] if len(sys.argv) > 2 else '2024'
LEX = {}
for r in csv.DictReader(open(os.path.join(ICI, 'lexique-nomenclatures.tsv'), encoding='utf-8'), delimiter='\t'):
    LEX[(r['variable'], r['code'])] = r['libelle']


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
        cle = (code(r['PRS_NAT']), r['GROUPE_ETE'], code(r['ETE_CAT_SNDS']), code(r['ETE_TYP_SNDS']), code(r['PSE_ACT_CAT']),
               code(r['PSE_SPE_SNDS']), code(r['PSE_STJ_SNDS']), r['SOI'])
        s = tot.setdefault(cle, [0.0] * 6)
        for i in range(6):
            s[i] += m[i]
with open(os.path.join(ICI, f'ventilation-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['PRS_NAT', 'groupe_ete', 'ETE_CAT_SNDS', 'ETE_TYP_SNDS', 'libelle_ETE_TYP', 'PSE_ACT_CAT', 'PSE_SPE_SNDS',
                'libelle_PSE_SPE', 'PSE_STJ_SNDS', 'soins'] + CHAMPS)
    for cle in sorted(tot):
        s = tot[cle]
        if all(abs(x) < 0.005 for x in s):
            continue
        nat, grp, ecat, etyp, acat, spe, stj, soi = cle
        w.writerow([nat, grp, ecat, etyp, LEX.get(('ETE_TYP_SNDS', etyp), ''), acat, spe, LEX.get(('PSE_SPE_SNDS', spe), ''), stj, soi]
                   + [f'{x:.2f}' for x in s])
print(len(fichiers), 'mois ;', len(tot), 'clés')
