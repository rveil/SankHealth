"""Passage des remboursements traités en ANNEE aux soins d'ANNEE : rapprochement avec le modèle.

Usage : python3 soins-annee.py [ANNEE]      (2024 par défaut ; lit aussi tardifs-(ANNEE+1).tsv)

Trois montants par offreur (remboursé de l'Assurance maladie + C2S, et dépense) :
- « traité » : tous les remboursements traités en ANNEE (soins d'ANNEE et antérieurs), comme rapprocher.py et ventiler.py ;
- « soins ANNEE traités en ANNEE » : les soins d'ANNEE remboursés en ANNEE (année de soins = ANNEE) ;
- « soins ANNEE traités en ANNEE+1 » : les soins d'ANNEE remboursés en ANNEE+1 (tardifs-(ANNEE+1).tsv, produit par
  agreger-tardifs.awk et consolider-tardifs.py sur les fichiers de l'année suivante) ;
leur somme est la dépense de soins d'ANNEE, hors les remboursements encore à venir après la fin d'ANNEE+1 (négligeables).

Entrées (dossier du script) : ventilation-ANNEE.tsv (exécutants sans établissement), mft-ANNEE.tsv (établissements exécutants),
centres-ANNEE.tsv (centres de santé, catégorie 2206), tardifs-(ANNEE+1).tsv, correspondance-natures.tsv, data/consommation.json.
Sortie : soins-ANNEE.tsv.
Les offreurs et les règles de ventilation sont ceux de ventiler.py (spécialité du médecin) et ventiler-mft.py (cliniques =
établissements tarifés par contrat avec l'ARH, code 7, et établissements thermaux, code 14).
"""
import csv
import json
import os
import sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from correspondre import PROFESSION_CAT, charger_lexique, classer  # noqa: E402

ICI = os.path.dirname(os.path.abspath(__file__))
ANNEE = sys.argv[1] if len(sys.argv) > 1 else '2024'
SUIV = str(int(ANNEE) + 1)
CH = ['depense', 'rembourse_amo', 'rembourse_c2s']
FIN = ['amo', 'etat', 'amc', 'menages']


def num(x):
    try:
        return float(x)
    except ValueError:
        return 0.0


def lire(nom, facultatif=False):
    chemin = os.path.join(ICI, nom)
    if facultatif and not os.path.exists(chemin):
        print('absent :', nom, file=sys.stderr)
        return []
    return csv.DictReader(open(chemin, encoding='utf-8'), delimiter='\t')


def main():
    corr = {(r['PRS_NAT'], r['groupe_ete'], r['categorie_executant']): (r['offreur'], r['mode']) for r in lire('correspondance-natures.tsv')}
    S = defaultdict(lambda: dict.fromkeys(CH, 0.0))
    lex = charger_lexique()
    inconnues = defaultdict(float)

    def cherche(nat, groupe, cat):
        """Correspondance de la table ; à défaut (combinaison absente de 2024), règle de correspondre.py appliquée à la volée."""
        cle = (nat, groupe, cat)
        if cle in corr:
            return corr[cle]
        cat_eq = PROFESSION_CAT.get(cat, '0') if groupe == 'cds' else cat
        off, mode, _, _ = classer(nat, lex.get(nat, ''), groupe, cat_eq)
        if groupe == 'cds' and cat_eq == '0' and (off in ('cliniques', 'hopital_public', 'hors_modele') or mode in ('sejours_non_ventiles', 'ace')):
            off, mode = 'cds_structure', 'forfaits_structure'
        corr[cle] = (off, mode)
        inconnues[cle] = 1
        return off, mode

    def affecter(nat, groupe, cat, spe, mft, prof):
        if groupe == 'cds':
            off, mode = cherche(nat, 'cds', prof)
        else:
            off, mode = cherche(nat, groupe, cat)
        if mode == 'ame':
            return None
        if groupe == 'ville' and cat == '1' and off in ('mg_ms', 'mg', 'ms'):
            if spe == '1':
                return 'mg'
            if spe in ('18', '36'):
                return 'dentistes'
            if spe in ('37', '38'):
                return 'labos'
            return 'mg_ms' if spe in ('0', '99', '') else 'ms'
        if groupe == 'ville' and cat == '1' and spe in ('18', '36') and off == 'dentistes':
            return 'dentistes'
        if groupe == 'autre':
            if off == 'cliniques':
                return 'cliniques' if mft in ('7', '14') else 'cliniques_autres'
            if off == 'hopital_public':
                return 'ace'
            if off == 'ms':
                return 'ms'
        return off

    def ajouter(off, genre, r):
        if off is None:
            return
        s = S[(off, genre)]
        for c in CH:
            s[c] += num(r[c])

    for r in lire(f'ventilation-{ANNEE}.tsv'):
        if r['groupe_ete'] != 'ville':
            continue
        off = affecter(r['PRS_NAT'], 'ville', r['PSE_ACT_CAT'], r['PSE_SPE_SNDS'], '', '')
        ajouter(off, 'traite', r)
        if r['soins'] == ANNEE:
            ajouter(off, 'soins_dans_annee', r)
    for r in lire(f'mft-{ANNEE}.tsv'):
        off = affecter(r['PRS_NAT'], 'autre', r['PSE_ACT_CAT'], '', r['MFT_COD'], '')
        ajouter(off, 'traite', r)
        if r['soins'] == ANNEE:
            ajouter(off, 'soins_dans_annee', r)
    for r in lire(f'centres-{ANNEE}.tsv'):
        if r['ETE_CAT_SNDS'] != '2206':
            continue
        off = affecter(r['PRS_NAT'], 'cds', '', '', '', r['profession'])
        ajouter(off, 'traite', r)
        if r['SOI_ANN'] == ANNEE:
            ajouter(off, 'soins_dans_annee', r)
    for r in lire(f'tardifs-{SUIV}.tsv', facultatif=True):
        if r['groupe_ete'] == 'cds' and r['ETE_CAT_SNDS'] != '2206':
            continue
        off = affecter(r['PRS_NAT'], r['groupe_ete'], r['PSE_ACT_CAT'], r['PSE_SPE_SNDS'], r['MFT_COD'], r['profession'])
        ajouter(off, 'soins_dans_suivante', r)

    modele = json.load(open(os.path.join(ICI, '..', '..', 'data', 'consommation.json'), encoding='utf-8'))
    fin = {o['id']: o['financement']['par_annee'][ANNEE] for o in modele['offreurs']}

    def M(ids):
        t = dict.fromkeys(FIN, 0.0)
        for i in ids:
            for k in FIN:
                t[k] += fin[i].get(k, 0.0) * 1000.0
        return t

    def T(offs, genres):
        t = dict.fromkeys(CH, 0.0)
        for (o, g), s in S.items():
            if o in offs and g in genres:
                for c in CH:
                    t[c] += s[c]
        return t

    def f(x):
        return f'{x:.1f}'

    lignes = [
        ('mg+ms (spécialité, forfaits et forfaits techniques compris)', ['mg', 'ms'], ['mg', 'ms', 'mg_ms']),
        ('mg', ['mg'], ['mg']), ('ms', ['ms'], ['ms']),
        ('sage_femmes', ['sage_femmes'], ['sage_femmes']), ('ide', ['ide'], ['ide']), ('mk', ['mk'], ['mk']),
        ('autres_ps', ['autres_ps'], ['autres_ps']), ('dentistes (stomatologues compris)', ['dentistes'], ['dentistes']),
        ('labos (anatomo-cytopathologistes compris)', ['labos'], ['labos']), ('transports', ['transports'], ['transports']),
        ('pharmacies', ['pharmacies'], ['pharmacies']), ('opticiens', ['opticiens'], ['opticiens']), ('audio', ['audio'], ['audio']),
        ('distrib_dm', ['distrib_dm'], ['distrib_dm']), ('cliniques (codes 7 et 14)', ['cliniques'], ['cliniques']),
    ]
    sortie = os.path.join(ICI, f'soins-{ANNEE}.tsv')
    with open(sortie, 'w', newline='', encoding='utf-8') as fo:
        w = csv.writer(fo, delimiter='\t', lineterminator='\n')
        w.writerow(['offreur', 'modele_amo_meur', 'modele_total_meur', 'traite_amo_c2s_meur', 'soins_traites_annee_amo_c2s_meur',
                    'soins_traites_suivante_amo_c2s_meur', 'soins_amo_c2s_meur', 'ecart_traite_pct', 'ecart_soins_pct',
                    'traite_depense_meur', 'soins_depense_meur', 'ecart_depense_traite_pct', 'ecart_depense_soins_pct'])
        for lib, ids, offs in lignes:
            m = M(ids)
            ma, mt = m['amo'], sum(m.values())
            tr = T(offs, ['traite'])
            a1 = T(offs, ['soins_dans_annee'])
            a2 = T(offs, ['soins_dans_suivante'])
            ac_tr = (tr['rembourse_amo'] + tr['rembourse_c2s']) / 1e6
            ac_1 = (a1['rembourse_amo'] + a1['rembourse_c2s']) / 1e6
            ac_2 = (a2['rembourse_amo'] + a2['rembourse_c2s']) / 1e6
            dep_tr = tr['depense'] / 1e6
            dep_s = (a1['depense'] + a2['depense']) / 1e6
            w.writerow([lib, f(ma), f(mt), f(ac_tr), f(ac_1), f(ac_2), f(ac_1 + ac_2), f'{100 * (ac_tr - ma) / ma:+.1f}',
                        f'{100 * (ac_1 + ac_2 - ma) / ma:+.1f}', f(dep_tr), f(dep_s), f'{100 * (dep_tr - mt) / mt:+.1f}',
                        f'{100 * (dep_s - mt) / mt:+.1f}'])
        # indemnités journalières : sans contrepartie dans le modèle
        for lib, offs in (('ij (indemnités journalières, toutes natures 6xxx)', ['ij']),):
            tr = T(offs, ['traite']); a1 = T(offs, ['soins_dans_annee']); a2 = T(offs, ['soins_dans_suivante'])
            w.writerow([lib, '', '', f(tr['rembourse_amo'] / 1e6), f(a1['rembourse_amo'] / 1e6), f(a2['rembourse_amo'] / 1e6),
                        f((a1['rembourse_amo'] + a2['rembourse_amo']) / 1e6), '', '', f(tr['depense'] / 1e6), '', '', ''])
    print('écrit', sortie, '; combinaisons absentes de la table de 2024, classées à la volée :', len(inconnues))


if __name__ == '__main__':
    main()
