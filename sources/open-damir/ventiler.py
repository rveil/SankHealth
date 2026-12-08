"""Rapprochement ventilé : généralistes / spécialistes (PSE_SPE_SNDS) et cliniques / ESPIC / public (ETE_TYP_SNDS).

Usage : python3 ventiler.py [ANNEE]      (2024 par défaut)

Entrées (dossier du script) : ventilation-ANNEE.tsv (consolider-ventilation.py), centres-ANNEE.tsv (profession des centres de
santé), correspondance-natures.tsv (correspondre.py) et data/consommation.json.
Sorties : ventilation-rapprochement-ANNEE.tsv (par offreur) et ventilation-modes-ANNEE.tsv (par mode).

Règles de ventilation (celles des comptes de la santé, voir sources/open-damir/LISEZMOI.md et docs/recherche) :
- médecins (catégorie d'exécutant 1, exécutant sans établissement) : spécialité 1 = généralistes (mg) ; 18 et 36 = stomatologie
  et orthodontie, comptées avec les dentistes ; 37 et 38 = anatomo-cytopathologie et biologie, comptées avec les laboratoires ;
  les autres spécialités, radiologie comprise = spécialistes (ms) ; spécialité 0, 99 ou absente = non attribué (mg_ms) ;
- centres de santé : profession de l'exécutant (centres-ANNEE.tsv, catégorie 2206), comme dans rapprocher.py ;
- établissements exécutants (groupe « autre ») : ETE_TYP_SNDS 4 = privé lucratif (cliniques) ; 6 = privé non lucratif, 2 =
  PSPH, 3 = ex-PJP (ESPIC) ; 1 = public ; 99 ou autre = non attribué. Les lignes d'établissement sont celles que
  correspondre.py rattache à « cliniques » et « hopital_public » (séjours, forfaits, honoraires en établissement, actes et
  consultations externes).
Les autres offreurs sont ceux de rapprocher.py, inchangés.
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
GENERALISTE, DENTAIRE, BIOLOGIE = {'1'}, {'18', '36'}, {'37', '38'}
TYPE_GROUPE = {'4': 'cliniques', '6': 'espic', '2': 'espic', '3': 'espic', '1': 'public'}
BLOC = {'rosp': 'rosp', 'protocoles': 'rosp', 'sas': 'rosp', 'contrats_imagerie': 'rosp',
        'mco': 'sejours', 'smr': 'sejours', 'psy': 'sejours', 'had': 'sejours', 'sejours_non_ventiles': 'sejours'}


def num(x):
    try:
        return float(x)
    except ValueError:
        return 0.0


def lire(nom):
    return csv.DictReader(open(os.path.join(ICI, nom), encoding='utf-8'), delimiter='\t')


def vide():
    return dict.fromkeys(CH, 0.0)


def main():
    corr = {(r['PRS_NAT'], r['groupe_ete'], r['categorie_executant']): (r['offreur'], r['mode']) for r in lire('correspondance-natures.tsv')}
    od = defaultdict(vide)       # (offreur, mode) -> montants
    typ_non_attribue = vide()

    def ajouter(off, mode, r):
        s = od[(off, mode)]
        for c in CH:
            s[c] += num(r[c])

    for r in lire(f'ventilation-{ANNEE}.tsv'):
        g = r['groupe_ete']
        if g == 'cds':
            continue
        off, mode = corr[(r['PRS_NAT'], g, r['PSE_ACT_CAT'])]
        if g == 'ville' and r['PSE_ACT_CAT'] == '1' and off in ('mg_ms', 'mg', 'ms'):
            spe = r['PSE_SPE_SNDS']
            if spe in GENERALISTE:
                off = 'mg'
            elif spe in DENTAIRE:
                off = 'dentistes_stomato'
            elif spe in BIOLOGIE:
                off = 'labos_anapath'
            elif spe in ('0', '99', ''):
                off = 'mg_ms'
            else:
                off = 'ms'
        elif off in ('cliniques', 'hopital_public'):
            grp = TYPE_GROUPE.get(r['ETE_TYP_SNDS'])
            if grp is None:
                grp = 'non_attribue'
            off = ('cliniques' if off == 'cliniques' else 'ace') + '|' + grp
            if mode == 'ame':
                continue
        elif off == 'ms' and g == 'autre':
            off = 'ms_ft|' + TYPE_GROUPE.get(r['ETE_TYP_SNDS'], 'non_attribue')
        elif mode == 'ame':
            continue
        ajouter(off, mode, r)
    for r in lire(f'centres-{ANNEE}.tsv'):
        if r['ETE_CAT_SNDS'] != '2206':
            continue
        off, mode = corr[(r['PRS_NAT'], 'cds', r['profession'])]
        ajouter(off, mode, r)

    modele = json.load(open(os.path.join(ICI, '..', '..', 'data', 'consommation.json'), encoding='utf-8'))
    fin = {o['id']: o['financement']['par_annee'][ANNEE] for o in modele['offreurs']}
    modes = {}
    for g in modele['modes_remuneration']['groupes']:
        for m in g['modes']:
            modes[(g['offreur'], m['id'])] = m['financement']['par_annee'][ANNEE]

    def S(offs, champ=None, mds=None):
        t = vide()
        for (o, m), s in od.items():
            if o in offs and (mds is None or m in mds):
                for c in CH:
                    t[c] += s[c]
        return t

    def M(ids):
        t = dict.fromkeys(FIN, 0.0)
        for i in ids:
            for k in FIN:
                t[k] += fin[i].get(k, 0.0) * 1000.0
        return t

    def f(x):
        return '' if x is None else f'{x:.1f}'

    def p(a, b):
        return f'{100 * a / b:+.1f}' if b else ''

    lignes = []

    def ligne(code, libelle, ids, offs, note):
        s = S(offs)
        ac = (s['rembourse_amo'] + s['rembourse_c2s']) / 1e6
        if ids:
            m = M(ids)
            ma, mt = m['amo'], sum(m.values())
            lignes.append([code, libelle, f(ma), f(mt), f(s['rembourse_amo'] / 1e6), f(s['rembourse_c2s'] / 1e6), f(ac), f(ac - ma), p(ac - ma, ma),
                           f(s['depense'] / 1e6), f(s['depense'] / 1e6 - mt), p(s['depense'] / 1e6 - mt, mt), note])
        else:
            lignes.append([code, libelle, '', '', f(s['rembourse_amo'] / 1e6), f(s['rembourse_c2s'] / 1e6), f(ac), '', '', f(s['depense'] / 1e6), '', '', note])

    ligne('mg', 'Médecins généralistes (spécialité 1), centres de santé compris', ['mg'], ['mg'], 'spécialité PSE_SPE_SNDS = 1 ; forfaits attribués par la spécialité du médecin bénéficiaire')
    ligne('ms', 'Médecins spécialistes, imagerie et forfaits techniques compris', ['ms'], ['ms'] + ['ms_ft|cliniques', 'ms_ft|espic', 'ms_ft|public', 'ms_ft|non_attribue'], 'autres spécialités ; forfaits techniques d\'imagerie versés aux établissements (tous types)')
    ligne('ms_hors_ft', 'Médecins spécialistes, hors forfaits techniques', [], ['ms'], 'spécialistes de ville et des centres de santé')
    for t_ in ('cliniques', 'espic', 'public', 'non_attribue'):
        ligne('ft_' + t_, 'Forfaits techniques d\'imagerie versés aux établissements : ' + t_, [], ['ms_ft|' + t_], 'natures 2350 à 2399')
    ligne('mg+ms+nv', 'Généralistes, spécialistes et non attribué', ['mg', 'ms'], ['mg', 'ms', 'mg_ms'] + ['ms_ft|cliniques', 'ms_ft|espic', 'ms_ft|public', 'ms_ft|non_attribue'], 'avec la spécialité 0 ou 99 et les forfaits versés à des structures (CPTS, expérimentations)')
    ligne('dentistes', 'Chirurgiens-dentistes, stomatologues compris', ['dentistes'], ['dentistes', 'dentistes_stomato'], 'catégorie dentiste + spécialités 18 et 36 des médecins')
    ligne('dentistes_hors', 'Chirurgiens-dentistes, hors stomatologues', ['dentistes'], ['dentistes'], 'catégorie dentiste seule (comme rapprocher.py)')
    ligne('labos', 'Laboratoires, anatomo-cytopathologistes compris', ['labos'], ['labos', 'labos_anapath'], 'catégorie laboratoire + spécialités 37 et 38 des médecins')
    ligne('cliniques', 'Cliniques privées : établissements privés lucratifs', ['cliniques'], ['cliniques|cliniques'], 'ETE_TYP_SNDS = 4')
    ligne('espic', 'ESPIC facturant à l\'activité (ex-OQN) : privé non lucratif, PSPH, ex-PJP', ['espic'], ['cliniques|espic'], 'ETE_TYP_SNDS = 6, 2, 3 ; ne couvre qu\'une part des ESPIC (les autres sont sous dotation, hors Open DAMIR)')
    ligne('cliniques_oqn', 'Établissements facturant à l\'activité (ex-OQN) : privés lucratifs + ESPIC', ['cliniques'], ['cliniques|cliniques', 'cliniques|espic'], 'ETE_TYP_SNDS = 4, 6, 2, 3 : champ des soins hospitaliers privés (p12000) des comptes de la santé')
    ligne('cliniques+espic', 'Cliniques privées + ESPIC (modèle : cliniques + espic)', ['cliniques', 'espic'], ['cliniques|cliniques', 'cliniques|espic'], 'somme')
    ligne('public_ace', 'Établissements publics : actes et consultations externes et autres lignes d\'établissement', [], ['ace|public', 'cliniques|public'], 'ETE_TYP_SNDS = 1 ; hors modèle (le modèle estime l\'ACE des hôpitaux)')
    ligne('non_attribue', 'Établissements sans type renseigné', [], ['ace|non_attribue', 'cliniques|non_attribue'], 'ETE_TYP_SNDS = 99 ou autre')
    with open(os.path.join(ICI, f'ventilation-rapprochement-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as fo:
        w = csv.writer(fo, delimiter='\t', lineterminator='\n')
        w.writerow(['offreur', 'libelle', 'modele_amo_meur', 'modele_total_meur', 'od_rembourse_amo_meur', 'od_rembourse_c2s_meur',
                    'od_amo_c2s_meur', 'ecart_amo_c2s_meur', 'ecart_amo_c2s_pct', 'od_depense_meur', 'ecart_depense_meur', 'ecart_depense_pct', 'regle'])
        w.writerows(lignes)

    # ---- modes
    out = []

    def bloc(m):
        return BLOC.get(m, m)

    def modes_offreur(code, ids_modele, offs_od):
        mod = defaultdict(float)
        for i in ids_modele:
            for g in modele['modes_remuneration']['groupes']:
                if g['offreur'] == i:
                    for m in g['modes']:
                        mod[bloc(m['id'])] += modes[(i, m['id'])]['amo'] * 1000.0
        odm = defaultdict(vide)
        for (o, m), s in od.items():
            if o in offs_od:
                for c in CH:
                    odm[bloc(m)][c] += s[c]
        for b in sorted(set(mod) | set(odm), key=lambda x: -(mod.get(x, 0) + abs(odm[x]['rembourse_amo']) / 1e6)):
            a, c = odm[b]['rembourse_amo'] / 1e6, odm[b]['rembourse_c2s'] / 1e6
            if abs(a) < 0.5 and abs(c) < 0.5 and not mod.get(b):
                continue
            out.append([code, b, f(mod[b]) if b in mod else '', f(a), f(c), f(a + c - mod.get(b, 0.0)) if b in mod else ''])

    modes_offreur('mg', ['mg'], ['mg'])
    modes_offreur('ms', ['ms'], ['ms'] + ['ms_ft|cliniques', 'ms_ft|espic', 'ms_ft|public', 'ms_ft|non_attribue'])
    modes_offreur('cliniques', ['cliniques'], ['cliniques|cliniques'])
    modes_offreur('espic', [], ['cliniques|espic'])
    modes_offreur('cliniques_oqn', ['cliniques'], ['cliniques|cliniques', 'cliniques|espic'])
    with open(os.path.join(ICI, f'ventilation-modes-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as fo:
        w = csv.writer(fo, delimiter='\t', lineterminator='\n')
        w.writerow(['offreur', 'mode', 'modele_amo_meur', 'od_rembourse_amo_meur', 'od_rembourse_c2s_meur', 'ecart_amo_c2s_meur'])
        w.writerows(out)


if __name__ == '__main__':
    main()
