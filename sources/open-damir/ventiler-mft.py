"""Rapprochement des établissements selon le mode de fixation des tarifs (MFT_COD) : ex-OQN contre ex-DG.

Usage : python3 ventiler-mft.py [ANNEE]      (2024 par défaut)

Entrées (dossier du script) : mft-ANNEE.tsv (consolider-mft.py), correspondance-natures.tsv, lexique-mft.tsv (libellés du
lexique officiel de 2021, onglet MFT_COD) et data/consommation.json.
Sorties : mft-detail-ANNEE.tsv (offreur, mode, type et mode de fixation des tarifs de l'établissement : montants) et
mft-rapprochement-ANNEE.tsv (cliniques du modèle contre établissements de tarification par contrat avec l'ARH et établissements thermaux, par mode).

Régimes (d'après les libellés du lexique) : « oqn » = code 7 « tarifs par contrat avec ARH pour établissements privés » ;
« thermal » = code 14 « organismes nationaux de sécurité sociale et établissements thermaux » (cures) ; « dotation » = codes 2, 3, 4 et 15 (dotations globales : établissements publics, ESPIC ex-DG, autres) ; « libre ou
conventionnel » = codes 1 et 36 ; « médico-social et divers » = les autres ; « inconnu » = 99. Les lignes d'établissement
retenues sont celles que correspondre.py rattache à « cliniques » et « hopital_public » ; les forfaits techniques d'imagerie
(offreur « ms » de groupe « autre ») sont isolés.
"""
import csv
import json
import os
import sys
from collections import defaultdict

ICI = os.path.dirname(os.path.abspath(__file__))
ANNEE = sys.argv[1] if len(sys.argv) > 1 else '2024'
CH = ['depense', 'rembourse_amo', 'rembourse_c2s']
FIN = ['amo', 'etat', 'amc', 'menages']
TYPE = {'4': 'privé lucratif', '6': 'privé non lucratif', '2': 'PSPH', '3': 'ex-PJP', '1': 'public'}


def num(x):
    try:
        return float(x)
    except ValueError:
        return 0.0


def lire(nom):
    return csv.DictReader(open(os.path.join(ICI, nom), encoding='utf-8'), delimiter='\t')


def regime(m):
    if m == '7':
        return 'oqn'
    if m == '14':
        return 'thermal'
    if m in ('2', '3', '4', '15'):
        return 'dotation'
    if m in ('1', '36'):
        return 'libre ou conventionnel'
    if m == '99':
        return 'inconnu'
    return 'médico-social et divers'


def main():
    lib = {r['code']: r['libelle'] for r in lire('lexique-mft.tsv')}
    corr = {(r['PRS_NAT'], 'autre', r['categorie_executant']): (r['offreur'], r['mode']) for r in lire('correspondance-natures.tsv') if r['groupe_ete'] == 'autre'}
    det = defaultdict(lambda: dict.fromkeys(CH, 0.0))
    for r in lire(f'mft-{ANNEE}.tsv'):
        off, mode = corr[(r['PRS_NAT'], 'autre', r['PSE_ACT_CAT'])]
        if mode == 'ame':
            continue
        if off == 'ms' and mode == 'forfaits_techniques':
            off = 'ms_ft'
        elif off not in ('cliniques', 'hopital_public'):
            continue
        s = det[(off, mode, r['ETE_TYP_SNDS'], r['MFT_COD'])]
        for c in CH:
            s[c] += num(r[c])
    with open(os.path.join(ICI, f'mft-detail-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow(['offreur', 'mode', 'ETE_TYP_SNDS', 'type_etablissement', 'MFT_COD', 'libelle_MFT', 'regime', 'depense_meur',
                    'rembourse_amo_meur', 'rembourse_c2s_meur'])
        for k in sorted(det, key=lambda k: -abs(det[k]['rembourse_amo'])):
            s = det[k]
            if abs(s['rembourse_amo']) < 5e5 and abs(s['depense']) < 5e5:
                continue
            w.writerow([k[0], k[1], k[2], TYPE.get(k[2], k[2]), k[3], lib.get(k[3], ''), regime(k[3])] + [f'{s[c] / 1e6:.1f}' for c in CH])

    modele = json.load(open(os.path.join(ICI, '..', '..', 'data', 'consommation.json'), encoding='utf-8'))
    mod = {g['offreur']: g for g in modele['modes_remuneration']['groupes']}['cliniques']
    mm = defaultdict(float)
    bloc = {'mco': 'sejours', 'smr': 'sejours', 'psy': 'sejours', 'had': 'sejours'}
    for m in mod['modes']:
        mm[bloc.get(m['id'], m['id'])] += m['financement']['par_annee'][ANNEE]['amo'] * 1000.0
    tot_mod = {o['id']: sum(o['financement']['par_annee'][ANNEE].get(k, 0) for k in FIN) * 1000 for o in modele['offreurs']}
    amo_mod = {o['id']: o['financement']['par_annee'][ANNEE]['amo'] * 1000 for o in modele['offreurs']}
    oqn = defaultdict(lambda: dict.fromkeys(CH, 0.0))
    for (off, mode, typ, mft), s in det.items():
        if off == 'cliniques' and regime(mft) in ('oqn', 'thermal'):
            m = bloc.get(mode, 'sejours' if mode == 'sejours_non_ventiles' else mode)
            for c in CH:
                oqn[m][c] += s[c]
    with open(os.path.join(ICI, f'mft-rapprochement-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow(['mode', 'modele_amo_meur', 'od_oqn_thermal_rembourse_amo_meur', 'od_oqn_thermal_rembourse_c2s_meur', 'ecart_amo_c2s_meur', 'ecart_pct'])
        ta = tc = tm = 0.0
        for m in sorted(set(mm) | set(oqn), key=lambda x: -mm.get(x, 0) - oqn[x]['rembourse_amo'] / 1e6):
            a, c, mo_ = oqn[m]['rembourse_amo'] / 1e6, oqn[m]['rembourse_c2s'] / 1e6, mm.get(m)
            if mo_ is None and abs(a) < 0.5 and abs(c) < 0.5:
                continue
            ta += a; tc += c; tm += mo_ or 0
            w.writerow([m, '' if mo_ is None else f'{mo_:.1f}', f'{a:.1f}', f'{c:.1f}',
                        f'{a + c - (mo_ or 0):.1f}', f'{100 * (a + c - mo_) / mo_:+.1f}' if mo_ else ''])
        w.writerow(['total', f'{tm:.1f}', f'{ta:.1f}', f'{tc:.1f}', f'{ta + tc - tm:.1f}', f'{100 * (ta + tc - tm) / tm:+.1f}'])


if __name__ == '__main__':
    main()
