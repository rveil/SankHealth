"""Construit synthese-AAAA.tsv à partir de centres-AAAA.tsv et natures-AAAA.tsv (produits par consolider.py).

Usage : python3 synthetiser.py DOSSIER ANNEE        (lit et écrit dans DOSSIER)

Postes (voir LISEZMOI.md) :
- actes : lignes des établissements exécutants de catégorie 2206, hors natures de forfaits, par groupe de
  profession ; « auxiliaires_hors_infirmiers » = orthoptistes, orthophonistes, pédicures-podologues ;
  « autres » = biologie, laboratoire, pharmacie, fournisseurs, non renseigné (hors forfaits) ;
- forfaits (catégorie 2206) : rfs (rémunération spécifique : 4379 avance, 4380 solde), fpmt_rosp (1173, 1145, 1146,
  1180, 1181, 1148), article51 (1195), autres_forfaits (1640, aide à l'installation du médecin) ;
- hors_centres : rémunération des CPTS (nature 1927, toutes catégories d'exécutant), lue dans natures.
"""
import csv
import os
import sys

DOSSIER, ANNEE = sys.argv[1], sys.argv[2]
CHAMPS = ['depense', 'depassement', 'base', 'rembourse_amo', 'rembourse_c2s']
FORFAITS = {'rfs': ('4379', '4380'), 'fpmt_rosp': ('1173', '1145', '1146', '1180', '1181', '1148'),
            'article51': ('1195',), 'autres_forfaits': ('1640',)}
NAT_FORFAIT = {n: k for k, v in FORFAITS.items() for n in v}
GROUPES = {'medecin_generaliste': 'medecin_generaliste', 'medecin_specialiste': 'medecin_specialiste',
           'radiologie': 'medecin_specialiste', 'dentaire': 'dentaire', 'infirmier': 'infirmier',
           'sage_femme': 'sage_femme', 'kinesitherapeute': 'kinesitherapeute',
           'orthoptiste': 'auxiliaires_hors_infirmiers', 'orthophoniste': 'auxiliaires_hors_infirmiers',
           'pedicure_podologue': 'auxiliaires_hors_infirmiers', 'orthoptiste_orthophoniste': 'auxiliaires_hors_infirmiers'}
ACTES = ['dentaire', 'medecin_generaliste', 'medecin_specialiste', 'infirmier', 'auxiliaires_hors_infirmiers',
         'sage_femme', 'kinesitherapeute', 'autres']


def cumul(d, k, r):
    s = d.setdefault(k, dict.fromkeys(CHAMPS, 0.0))
    for c in CHAMPS:
        s[c] += float(r[c])


actes, forfaits, cpts = {}, {}, {}
for r in csv.DictReader(open(os.path.join(DOSSIER, f'centres-{ANNEE}.tsv'), encoding='utf-8'), delimiter='\t'):
    if r['ETE_CAT_SNDS'] != '2206':
        continue
    if r['PRS_NAT'] in NAT_FORFAIT:
        cumul(forfaits, NAT_FORFAIT[r['PRS_NAT']], r)
    else:
        cumul(actes, GROUPES.get(r['profession'], 'autres'), r)
for r in csv.DictReader(open(os.path.join(DOSSIER, f'natures-{ANNEE}.tsv'), encoding='utf-8'), delimiter='\t'):
    if r['PRS_NAT'] == '1927':
        cumul(cpts, 'remuneration_cpts_1927', r)


def ligne(champ, poste, s):
    m = [s[c] / 1e6 for c in CHAMPS]
    dep = s['depense']
    pa = s['rembourse_amo'] / dep if dep else 0.0
    pc = s['rembourse_c2s'] / dep if dep else 0.0
    return [champ, poste] + [f'{x:.1f}' for x in m] + [f'{pa:.3f}', f'{pc:.3f}', f'{1 - pa - pc:.3f}']


vide = dict.fromkeys(CHAMPS, 0.0)
with open(os.path.join(DOSSIER, f'synthese-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n')
    w.writerow(['champ', 'poste', 'depense_meur', 'depassement_meur', 'base_meur', 'rembourse_amo_meur',
                'rembourse_c2s_meur', 'part_amo', 'part_c2s', 'part_reste'])
    for p in ACTES:
        w.writerow(ligne('actes', p, actes.get(p, vide)))
    for p in FORFAITS:
        w.writerow(ligne('forfait', p, forfaits.get(p, vide)))
    w.writerow(ligne('hors_centres', 'remuneration_cpts_1927', cpts.get('remuneration_cpts_1927', vide)))
    tot = dict.fromkeys(CHAMPS, 0.0)
    for s in actes.values():
        for c in CHAMPS:
            tot[c] += s[c]
    w.writerow(ligne('actes', 'total', tot))
