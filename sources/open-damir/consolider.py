"""Consolide les agrégats mensuels Open DAMIR produits par lancer.sh / agreger.awk.

Usage : python3 consolider.py DOSSIER_DES_AGREGATS_MENSUELS DOSSIER_DE_SORTIE [ANNEE]

L'année (2024 par défaut) ne fixe que le nom des sorties.

Entrées : A<AAAAMM>-centres.tsv et A<AAAAMM>-natures.tsv (un couple par mois),
lexique-nomenclatures.tsv (dans le dossier du script).

Sorties :
- centres-AAAA.tsv : lignes des établissements exécutants « centres de santé » et assimilés
  (catégories 2201, 2202, 2206), par catégorie d'établissement, groupe de profession de
  l'exécutant, nature de prestation (avec libellé), année de soins ;
- natures-AAAA.tsv : toutes les natures de prestation, par groupe d'établissement exécutant
  (cds, ville, autre), catégorie et statut juridique de l'exécutant, année de soins ;
- les montants, en euros : depense (FLT_PAI_MNT, préfiltré : hors lignes C2S et prestations pour
  information, ce qui évite de compter deux fois la dépense d'un acte remboursé aussi au titre
  de la C2S), depassement (PRS_DEP_MNT des lignes de prestation de référence), base
  (PRS_REM_BSE des mêmes lignes), rembourse_amo (FLT_REM_MNT), rembourse_c2s (PRS_REM_MNT des
  lignes « ticket modérateur C2S » et « forfait C2S »), quantite (PRS_ACT_QTE des lignes de
  prestation de référence).
"""
import csv
import glob
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
ENTREE, SORTIE = sys.argv[1], sys.argv[2]
ANNEE = sys.argv[3] if len(sys.argv) > 3 else '2024'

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


def profession(act_cat, act_snds, spe):
    """Groupe de profession de l'exécutant, aligné sur les postes des comptes de la santé."""
    spe = int(num(spe)); act = int(num(act_snds)); cat = int(num(act_cat))
    if spe not in (0, 99):
        if spe == 1:
            return 'medecin_generaliste'
        if spe in (18, 36):
            return 'dentaire'          # stomatologie et ODF : soins dentaires (édition 2026)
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


def lignes(motif):
    for f in sorted(glob.glob(os.path.join(ENTREE, motif))):
        yield from csv.DictReader(open(f, encoding='utf-8'), delimiter='\t')


def montants(r):
    typ = code(r['PRS_REM_TYP'])
    ref = typ == '0'
    return {
        'depense': num(r['FLT_PAI_MNT']),
        'depassement': num(r['PRS_DEP_MNT']) if ref else 0.0,
        'base': num(r['PRS_REM_BSE']) if ref else 0.0,
        'rembourse_amo': num(r['FLT_REM_MNT']),
        'rembourse_c2s': num(r['PRS_REM_MNT']) if typ in ('5', '6') else 0.0,
        'quantite': num(r['PRS_ACT_QTE']) if ref else 0.0,
    }


CHAMPS = ['depense', 'depassement', 'base', 'rembourse_amo', 'rembourse_c2s', 'quantite']


def ajouter(d, cle, m):
    s = d.setdefault(cle, dict.fromkeys(CHAMPS, 0.0))
    for k in CHAMPS:
        s[k] += m[k]


centres = {}
for r in lignes('A*-centres.tsv'):
    nat = code(r['PRS_NAT'])
    cle = (code(r['ETE_CAT_SNDS']), profession(r['PSE_ACT_CAT'], r['PSE_ACT_SNDS'], r['PSE_SPE_SNDS']),
           code(r['PSE_STJ_SNDS']), nat, code(r['CPT_ENV_TYP']), code(r['SOI_ANN']))
    ajouter(centres, cle, montants(r))

natures = {}
for r in lignes('A*-natures.tsv'):
    cle = (code(r['PRS_NAT']), r['GROUPE_ETE'], code(r['PSE_ACT_CAT']), code(r['PSE_STJ_SNDS']), code(r['SOI_ANN']))
    ajouter(natures, cle, montants(r))

os.makedirs(SORTIE, exist_ok=True)
with open(os.path.join(SORTIE, f'centres-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['ETE_CAT_SNDS', 'profession', 'PSE_STJ_SNDS', 'PRS_NAT', 'libelle_PRS_NAT', 'CPT_ENV_TYP', 'SOI_ANN'] + CHAMPS)
    for cle in sorted(centres):
        s = centres[cle]
        if all(abs(s[k]) < 0.005 for k in CHAMPS):
            continue
        w.writerow(list(cle[:4]) + [LEX.get(('PRS_NAT', cle[3]), '')] + list(cle[4:]) + [f'{s[k]:.2f}' for k in CHAMPS])
with open(os.path.join(SORTIE, f'natures-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['PRS_NAT', 'libelle_PRS_NAT', 'groupe_ete', 'PSE_ACT_CAT', 'PSE_STJ_SNDS', 'SOI_ANN'] + CHAMPS)
    for cle in sorted(natures):
        s = natures[cle]
        if all(abs(s[k]) < 0.005 for k in CHAMPS):
            continue
        w.writerow([cle[0], LEX.get(('PRS_NAT', cle[0]), '')] + list(cle[1:]) + [f'{s[k]:.2f}' for k in CHAMPS])
print(len(centres), 'clés centres ;', len(natures), 'clés natures')
