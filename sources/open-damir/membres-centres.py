"""Répartition des trois membres « centres de santé » (centres médicaux et polyvalents, dentaires, infirmiers) par année.

Usage : python3 membres-centres.py DOSSIER_DREES [ANNEE ...]     (années 2021 à 2025 par défaut ; lit synthese-AAAA.tsv)

Méthode du § 8.3 de docs/recherche/exercice-coordonne.md :
1. centres médicaux et polyvalents : actes de médecins, sages-femmes, kinésithérapeutes, auxiliaires et autres, plus la
   part des actes dentaires et infirmiers (prise au prorata) qui porte leur total à 39 % des actes (clé IGAS) ; plus la
   rémunération spécifique de ces centres, le FPMT et la ROSP, l'aide à l'installation (1640) et les expérimentations
   « article 51 » (hors la part des centres infirmiers) ;
2. centres dentaires : le reste des actes dentaires, plus leur part de rémunération spécifique ;
3. centres infirmiers : le reste des actes infirmiers, plus leur part de rémunération spécifique et d'article 51 ;
4. passage au champ des comptes de la santé : coefficient p21400 de l'année / (actes + forfaits d'Open DAMIR).
Deux variantes pour la rémunération spécifique (natures 4379 et 4380 d'Open DAMIR) :
- « cour » : centres médicaux et polyvalents 57 M€ en 2022 et 74 M€ en 2024 (Cour des comptes), part de 2024 (74 / 119,4)
  les autres années ; le reste est partagé entre dentaires et infirmiers comme en 2024 (21,2 / 24,2) ;
- « 2023 » : parts de 2023 du rapport Charges et produits 2025, soit 58/94, 25/94 et 11/94 (somme des types ; le total publié, 95, est arrondi), pour toutes les années.
Part de l'article 51 des centres infirmiers : celle de 2024 (2,0 / 22,3).
Variante retenue par l'auteur (8 décembre 2026) : « 2023 » (colonne `retenue`).
Sorties (dossier du script) : membres-centres.tsv (colonne `retenue` = oui pour la variante retenue) et retraits-centres.tsv
(variante retenue : montants à retirer de chaque offreur du modèle, M€ au champ des comptes de la santé ; leur somme égale
le poste p21400 de l'année).
"""
import csv
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
DREES = sys.argv[1]
ANNEES = sys.argv[2:] or ['2021', '2022', '2023', '2024', '2025']
CLE = 0.39
COUR = {'2022': 57.0, '2024': 74.0}
PART_MED_2024 = 74.0 / 119.4
DENT_INF = (21.2, 24.2)          # rémunération spécifique 2024 hors centres médicaux et polyvalents
PARTS_2023 = (58 / 94, 25 / 94, 11 / 94)   # la somme des types (94) diffère du total publié (95) : arrondis
ART51_INF = 2.0 / 22.3

p21400 = {}
for r in csv.DictReader(open(os.path.join(DREES, 'cns_partage_volume_prix-centres-sante-2021-2025.csv'), encoding='utf-8'), delimiter=';'):
    if r['poste'] == 'p21400' and r['type'] == 'valeur':
        p21400[r['annee']] = float(r['montant']) / 1e6


def lire(a):
    d = {}
    for r in csv.DictReader(open(os.path.join(ICI, f'synthese-{a}.tsv'), encoding='utf-8'), delimiter='\t'):
        d[r['poste']] = (float(r['depense_meur']), float(r['rembourse_amo_meur']), float(r['rembourse_c2s_meur']))
    return d


def mul(v, k):
    return tuple(x * k for x in v)


def add(*vs):
    return tuple(sum(x) for x in zip(*vs))


sortie = [['annee', 'variante', 'membre', 'montant_open_damir_meur', 'coefficient', 'montant_champ_meur', 'part_du_total',
           'part_amo', 'part_c2s', 'part_reste', 'rfs_membre_meur', 'retenue']]
retraits = [['annee', 'offreur', 'montant_meur']]
for a in ANNEES:
    s = lire(a)
    actes_tot = sum(s[p][0] for p in ('dentaire', 'medecin_generaliste', 'medecin_specialiste', 'infirmier', 'auxiliaires_hors_infirmiers', 'sage_femme', 'kinesitherapeute', 'autres'))   # somme des postes arrondis : les retraits somment exactement à p21400
    base_med = add(*[s[p] for p in ('medecin_generaliste', 'medecin_specialiste', 'auxiliaires_hors_infirmiers', 'sage_femme',
                                    'kinesitherapeute', 'autres')])
    dent, inf = s['dentaire'], s['infirmier']
    besoin = CLE * actes_tot - base_med[0]
    k = besoin / (dent[0] + inf[0])           # part des actes dentaires et infirmiers rattachée aux centres polyvalents
    rfs_tot = s['rfs'][0]
    forf = {p: s[p] for p in ('fpmt_rosp', 'article51', 'autres_forfaits')}
    total_od = actes_tot + rfs_tot + sum(v[0] for v in forf.values())
    coef = p21400[a] / total_od
    for variante in ('cour', '2023'):
        if variante == '2023':
            pm, pd, pi = PARTS_2023
            rfs = (rfs_tot * pm, rfs_tot * pd, rfs_tot * pi)
        else:
            med = COUR.get(a, rfs_tot * PART_MED_2024)
            reste = rfs_tot - med
            rfs = (med, reste * DENT_INF[0] / sum(DENT_INF), reste * DENT_INF[1] / sum(DENT_INF))
        art_inf = forf['article51'][0] * ART51_INF
        f100 = lambda x: (x, x, 0.0)
        med = add(base_med, mul(dent, k), mul(inf, k), f100(rfs[0]), forf['fpmt_rosp'], forf['autres_forfaits'],
                  f100(forf['article51'][0] - art_inf))
        den = add(mul(dent, 1 - k), f100(rfs[1]))
        ifm = add(mul(inf, 1 - k), f100(rfs[2]), f100(art_inf))
        for nom, v, r in (('medicaux_polyvalents', med, rfs[0]), ('dentaires', den, rfs[1]), ('infirmiers', ifm, rfs[2])):
            sortie.append([a, variante, nom, f'{v[0]:.1f}', f'{coef:.4f}', f'{v[0] * coef:.1f}',
                           f'{v[0] / total_od:.3f}', f'{v[1] / v[0]:.3f}', f'{v[2] / v[0]:.3f}',
                           f'{1 - (v[1] + v[2]) / v[0]:.3f}', f'{r:.1f}', 'oui' if variante == '2023' else 'non'])
        sortie.append([a, variante, 'cle_igas_part_prelevee', f'{k:.4f}', '', '', '', '', '', '', '', 'oui' if variante == '2023' else 'non'])
        if variante == '2023':
            c = coef
            ret = {'dentistes': (den[0] + k * dent[0]) * c, 'ide': (ifm[0] + k * inf[0]) * c,
                   'mg': (s['medecin_generaliste'][0] + rfs[0] + forf['fpmt_rosp'][0] + forf['autres_forfaits'][0]
                          + forf['article51'][0] - art_inf) * c,
                   'ms': s['medecin_specialiste'][0] * c, 'sage_femmes': s['sage_femme'][0] * c,
                   'mk': s['kinesitherapeute'][0] * c, 'autres_ps': s['auxiliaires_hors_infirmiers'][0] * c,
                   'autres_biologie_non_renseigne': s['autres'][0] * c}
            assert abs(sum(ret.values()) - p21400[a]) < 0.01, (a, sum(ret.values()), p21400[a])
            retraits += [[a, o, f'{v:.1f}'] for o, v in ret.items()]
with open(os.path.join(ICI, 'membres-centres.tsv'), 'w', newline='', encoding='utf-8') as f:
    csv.writer(f, delimiter='\t', lineterminator='\n').writerows(sortie)
with open(os.path.join(ICI, 'retraits-centres.tsv'), 'w', newline='', encoding='utf-8') as f:
    csv.writer(f, delimiter='\t', lineterminator='\n').writerows(retraits)
