"""Consolide l'agrégat mensuel B « natures des médecins » (agreger-specialites.awk, lancé par lancer.sh) en un fichier annuel.

Usage : python3 consolider-natures-medecins.py DOSSIER_DES_AGREGATS_MENSUELS ANNEE      (écrit natures-medecins-ANNEE.tsv ici)

Entrées : A<AAAAMM>-natures.tsv (nom hérité de lancer.sh ; contient l'agrégat B), un par mois.
Sortie : natures-medecins-ANNEE.tsv, une ligne par (année de soins, groupe d'établissement exécutant, spécialité et statut
juridique de l'exécutant, nature de prestation), lignes des médecins exécutants en cabinet (groupe « ville ») et en centre
de santé (« cds ») seulement, avec les montants de consolider-specialites.py : depense (FLT_PAI_MNT), depassement et base
(lignes de prestation de référence), rembourse_amo (FLT_REM_MNT), rembourse_c2s (types 5 et 6), rembourse_ame (type 7),
part_oc_acs (type 10).
"""
import csv
import glob
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
ENTREE, ANNEE = sys.argv[1], sys.argv[2]


def num(x):
    try:
        return float(x)
    except ValueError:
        return 0.0


def code(x):
    x = x.strip()
    return x[:-2] if x.endswith('.0') else x


CHAMPS = ['depense', 'depassement', 'base', 'rembourse_amo', 'rembourse_c2s', 'rembourse_ame', 'part_oc_acs']
tot = {}
fichiers = sorted(glob.glob(os.path.join(ENTREE, f'A{ANNEE}??-natures.tsv')))
for f in fichiers:
    for r in csv.DictReader(open(f, encoding='utf-8'), delimiter='\t'):
        if r['GROUPE_ETE'] not in ('ville', 'cds'):
            continue
        typ = code(r['PRS_REM_TYP'])
        ref = typ == '0'
        rem = num(r['PRS_REM_MNT'])
        m = [num(r['FLT_PAI_MNT']), num(r['PRS_DEP_MNT']) if ref else 0.0, num(r['PRS_REM_BSE']) if ref else 0.0,
             num(r['FLT_REM_MNT']), rem if typ in ('5', '6') else 0.0, rem if typ == '7' else 0.0, rem if typ == '10' else 0.0]
        cle = (r['SOI'], r['GROUPE_ETE'], code(r['PSE_SPE_SNDS']), code(r['PSE_STJ_SNDS']), code(r['PRS_NAT']))
        s = tot.setdefault(cle, [0.0] * len(CHAMPS))
        for i in range(len(CHAMPS)):
            s[i] += m[i]
with open(os.path.join(ICI, f'natures-medecins-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['soins', 'groupe_ete', 'PSE_SPE_SNDS', 'PSE_STJ_SNDS', 'PRS_NAT'] + CHAMPS)
    for cle in sorted(tot):
        s = tot[cle]
        if all(abs(x) < 0.005 for x in s):
            continue
        w.writerow(list(cle) + [f'{x:.2f}' for x in s])
print(len(fichiers), 'mois ;', len(tot), 'clés')
