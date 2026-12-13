"""Consolide les agrégats mensuels « spécialités » (agreger-specialites.awk, lancés par lancer.sh) en un fichier annuel.

Usage : python3 consolider-specialites.py DOSSIER_DES_AGREGATS_MENSUELS ANNEE      (écrit specialites-ANNEE.tsv ici)

Entrées : A<AAAAMM>-centres.tsv (nom hérité de lancer.sh ; contient l'agrégat A « spécialités »), un par mois.
Sortie : specialites-ANNEE.tsv, une ligne par (année de soins, groupe d'établissement exécutant, spécialité et statut
juridique de l'exécutant, motif d'exonération, nature d'assurance, taux de remboursement), lignes des médecins seulement,
avec les montants définis comme dans consolider.py : depense (FLT_PAI_MNT), depassement et base (PRS_DEP_MNT et
PRS_REM_BSE des lignes de prestation de référence, PRS_REM_TYP 0), quantite (PRS_ACT_QTE des mêmes lignes),
rembourse_amo (FLT_REM_MNT), rembourse_c2s (PRS_REM_MNT des types 5 et 6, ticket modérateur et forfait C2S) ; s'y
ajoutent rembourse_ame (PRS_REM_MNT du type 7, aide médicale de l'État) et part_oc_acs (type 10). Le taux de
remboursement (PRS_REM_TAU) est celui de la ligne de prestation de référence ; il est vide pour les autres types.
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


CHAMPS = ['depense', 'depassement', 'base', 'rembourse_amo', 'rembourse_c2s', 'rembourse_ame', 'part_oc_acs', 'quantite']
tot = {}
fichiers = sorted(glob.glob(os.path.join(ENTREE, f'A{ANNEE}??-centres.tsv')))
for f in fichiers:
    for r in csv.DictReader(open(f, encoding='utf-8'), delimiter='\t'):
        typ = code(r['PRS_REM_TYP'])
        ref = typ == '0'
        rem = num(r['PRS_REM_MNT'])
        m = [num(r['FLT_PAI_MNT']), num(r['PRS_DEP_MNT']) if ref else 0.0, num(r['PRS_REM_BSE']) if ref else 0.0,
             num(r['FLT_REM_MNT']), rem if typ in ('5', '6') else 0.0, rem if typ == '7' else 0.0, rem if typ == '10' else 0.0,
             num(r['PRS_ACT_QTE']) if ref else 0.0]
        cle = (r['SOI'], r['GROUPE_ETE'], code(r['PSE_SPE_SNDS']), code(r['PSE_STJ_SNDS']), code(r['EXO_MTF']), code(r['ASU_NAT']),
               code(r['PRS_REM_TAU']) if ref else '')
        s = tot.setdefault(cle, [0.0] * len(CHAMPS))
        for i in range(len(CHAMPS)):
            s[i] += m[i]
with open(os.path.join(ICI, f'specialites-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['soins', 'groupe_ete', 'PSE_SPE_SNDS', 'PSE_STJ_SNDS', 'EXO_MTF', 'ASU_NAT', 'PRS_REM_TAU'] + CHAMPS)
    for cle in sorted(tot):
        s = tot[cle]
        if all(abs(x) < 0.005 for x in s):
            continue
        w.writerow(list(cle) + [f'{x:.2f}' for x in s])
print(len(fichiers), 'mois ;', len(tot), 'clés')
