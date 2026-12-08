"""Consolide les agrégats mensuels de remboursements tardifs (agreger-tardifs.awk, lancés par lancer.sh) en un fichier annuel.

Usage : python3 consolider-tardifs.py DOSSIER_DES_AGREGATS_MENSUELS ANNEE_DES_FICHIERS      (écrit tardifs-ANNEE.tsv ici)

Entrées : A<ANNEE><MM>-centres.tsv (nom hérité de lancer.sh ; contient l'agrégat), un par mois.
Sortie : tardifs-ANNEE.tsv : soins de l'année précédente (ANNEE − 1) remboursés pendant ANNEE, avec la profession de
l'exécutant pour les centres de santé (calculée comme dans consolider.py) et les montants définis comme dans consolider.py
(depense, depassement, base, rembourse_amo, rembourse_c2s, quantite).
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


def profession(act_cat, act_snds, spe):
    """Identique à consolider.py."""
    spe = int(num(spe)); act = int(num(act_snds)); cat = int(num(act_cat))
    if spe not in (0, 99):
        if spe == 1:
            return 'medecin_generaliste'
        if spe in (18, 36):
            return 'dentaire'
        if spe == 6:
            return 'radiologie'
        if spe in (37, 38):
            return 'biologie_anapath'
        return 'medecin_specialiste'
    groupes = {19: 'dentaire', 21: 'sage_femme', 24: 'infirmier', 26: 'kinesitherapeute',
               27: 'pedicure_podologue', 28: 'orthophoniste', 29: 'orthoptiste', 30: 'laboratoire',
               50: 'pharmacie', 55: 'transporteur', 60: 'fournisseur'}
    if act in groupes:
        return groupes[act]
    par_cat = {1: 'medecin_non_precise', 4: 'dentaire', 5: 'sage_femme', 6: 'infirmier', 7: 'kinesitherapeute',
               8: 'pedicure_podologue', 9: 'orthoptiste_orthophoniste', 3: 'laboratoire', 2: 'fournisseur'}
    return par_cat.get(cat, 'non_renseigne')


CHAMPS = ['depense', 'depassement', 'base', 'rembourse_amo', 'rembourse_c2s', 'quantite']
tot = {}
fichiers = sorted(glob.glob(os.path.join(ENTREE, f'A{ANNEE}??-centres.tsv')))
for f in fichiers:
    for r in csv.DictReader(open(f, encoding='utf-8'), delimiter='\t'):
        typ = code(r['PRS_REM_TYP'])
        ref = typ == '0'
        m = [num(r['FLT_PAI_MNT']), num(r['PRS_DEP_MNT']) if ref else 0.0, num(r['PRS_REM_BSE']) if ref else 0.0,
             num(r['FLT_REM_MNT']), num(r['PRS_REM_MNT']) if typ in ('5', '6') else 0.0, num(r['PRS_ACT_QTE']) if ref else 0.0]
        prof = profession(r['PSE_ACT_CAT'], r['PSE_ACT_SNDS'], r['PSE_SPE_SNDS']) if r['GROUPE_ETE'] == 'cds' else ''
        cle = (code(r['PRS_NAT']), r['GROUPE_ETE'], code(r['ETE_CAT_SNDS']), code(r['ETE_TYP_SNDS']), code(r['MFT_COD']),
               code(r['PSE_ACT_CAT']), code(r['PSE_SPE_SNDS']), code(r['PSE_STJ_SNDS']), prof)
        s = tot.setdefault(cle, [0.0] * 6)
        for i in range(6):
            s[i] += m[i]
with open(os.path.join(ICI, f'tardifs-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['PRS_NAT', 'groupe_ete', 'ETE_CAT_SNDS', 'ETE_TYP_SNDS', 'MFT_COD', 'PSE_ACT_CAT', 'PSE_SPE_SNDS', 'PSE_STJ_SNDS',
                'profession'] + CHAMPS)
    for cle in sorted(tot):
        s = tot[cle]
        if all(abs(x) < 0.005 for x in s):
            continue
        w.writerow(list(cle) + [f'{x:.2f}' for x in s])
print(len(fichiers), 'mois ;', len(tot), 'clés')
