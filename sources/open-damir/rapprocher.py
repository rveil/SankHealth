"""Rapproche les montants Open DAMIR de 2024 des chiffres du modèle (data/consommation.json).

Usage : python3 rapprocher.py [ANNEE]            (2024 par défaut ; lit les agrégats de l'année dans le dossier du script)

Entrées : natures-ANNEE.tsv, centres-ANNEE.tsv, correspondance-natures.tsv (produit par correspondre.py) et, deux niveaux
au-dessus, data/consommation.json.

Sorties (dossier du script) :
- rapprochement-ANNEE.tsv : par offreur, financement Sécurité sociale (amo) et total du modèle contre remboursé de
  l'Assurance maladie, remboursé de la C2S et dépense d'Open DAMIR, avec l'écart en M€ et en % ;
- rapprochement-modes-ANNEE.tsv : par offreur et mode de rémunération du modèle (modes_remuneration), mêmes grandeurs ;
- rapprochement-natures-ANNEE.tsv : par offreur et mode d'Open DAMIR, les natures qui le composent (contrôle).

Conventions :
- montants Open DAMIR : remboursements traités dans l'année (mois de traitement de janvier à décembre), tous les soins
  (année de soins 2024 et antérieures) ; la colonne « soins_annee_pct » donne la part de l'année de soins ;
- centres de santé : catégorie d'établissement 2206 seule (centres-ANNEE.tsv, profession de l'exécutant) ; les catégories
  2201 et 2202 sont isolées (« cds_assimiles ») ;
- « amo_c2s » = remboursé de l'Assurance maladie + remboursé de la C2S ; les comptes de la santé rattachent la C2S à la Sécurité
  sociale (voir docs/recherche/verification-open-damir.md, § 3) ;
- médecins : l'agrégat ne porte pas la spécialité (PSE_SPE_SNDS) ; les lignes de généralistes et de spécialistes ne sont
  distinguées que par la nature (borne basse) ou, pour les centres de santé, par la profession ; le rapprochement
  fiable est celui de mg + ms ;
- ONDAM et CCSS : voir le rapport ; ce script ne lit pas les extraits.
"""
import csv
import json
import os
import sys
from collections import defaultdict

ICI = os.path.dirname(os.path.abspath(__file__))
ANNEE = sys.argv[1] if len(sys.argv) > 1 else '2024'
MODELE = os.path.join(ICI, '..', '..', 'data', 'consommation.json')
CHAMPS = ['depense', 'rembourse_amo', 'rembourse_c2s']
FIN = ['amo', 'etat', 'amc', 'menages']


def num(x):
    try:
        return float(x)
    except ValueError:
        return 0.0


def lire(nom):
    return csv.DictReader(open(os.path.join(ICI, nom), encoding='utf-8'), delimiter='\t')


def vide():
    return dict.fromkeys(CHAMPS + ['amo_soins_annee', 'amo_total'], 0.0)


def main():
    corr = {}
    for r in lire('correspondance-natures.tsv'):
        corr[(r['PRS_NAT'], r['groupe_ete'], r['categorie_executant'])] = (r['offreur'], r['mode'], r['confiance'])

    od = defaultdict(vide)          # (offreur, mode) -> montants
    nat = defaultdict(vide)         # (offreur, mode, nature) -> montants

    def ajouter(off, mode, n, r):
        # L'aide médicale de l'État (natures 2237, 2250, 2253) est financée par l'État et codée comme la C2S : mise à part.
        for cle in ((off, mode),) if mode == 'ame' else ((off, mode), (off, '*')):
            s = od[cle]
            for c in CHAMPS:
                s[c] += num(r[c])
            s['amo_total'] += num(r['rembourse_amo'])
            if r['SOI_ANN'] == ANNEE:
                s['amo_soins_annee'] += num(r['rembourse_amo'])
        s = nat[(off, mode, n)]
        for c in CHAMPS:
            s[c] += num(r[c])

    for r in lire(f'natures-{ANNEE}.tsv'):
        if r['groupe_ete'] == 'cds':
            continue
        off, mode, _ = corr[(r['PRS_NAT'], r['groupe_ete'], r['PSE_ACT_CAT'])]
        ajouter(off, mode, r['PRS_NAT'], r)
    for r in lire(f'centres-{ANNEE}.tsv'):
        off, mode, _ = corr[(r['PRS_NAT'], 'cds', r['profession'])]
        if r['ETE_CAT_SNDS'] != '2206':
            off, mode = 'cds_assimiles', 'actes'
        ajouter(off, mode, r['PRS_NAT'], r)

    modele = json.load(open(MODELE, encoding='utf-8'))
    agreg = json.load(open(os.path.join(ICI, '..', '..', 'data', 'agregats.json'), encoding='utf-8'))['annees'][ANNEE]

    def modele_ondam(cle):
        return agreg['ij']['valeur'] if cle == 'ij' else agreg['ondam_sous_objectifs']['valeurs'][cle]
    off_modele = {o['id']: o for o in modele['offreurs']}
    fin = {i: o['financement']['par_annee'][ANNEE] for i, o in off_modele.items()}
    modes = {}
    for g in modele['modes_remuneration']['groupes']:
        for m in g['modes']:
            modes[(g['offreur'], m['id'])] = m['financement']['par_annee'][ANNEE]

    def somme_od(offs, mode='*'):
        t = vide()
        for o in offs:
            s = od.get((o, mode))
            if s:
                for k in t:
                    t[k] += s[k]
        return t

    def somme_fin(ids):
        t = dict.fromkeys(FIN, 0.0)
        for i in ids:
            for k in FIN:
                t[k] += fin[i].get(k, 0.0) * 1000.0     # Md€ -> M€
        return t

    def ligne(code, libelle, ids, offs, perimetre, confiance):
        s = somme_od(offs)
        f = somme_fin(ids) if ids else None
        r = [code, libelle, perimetre]
        m_amo = f['amo'] if f else None
        m_tot = sum(f.values()) if f else None
        amo_c2s = (s['rembourse_amo'] + s['rembourse_c2s']) / 1e6
        r += [fmt(m_amo), fmt(m_tot), fmt(s['rembourse_amo'] / 1e6), fmt(s['rembourse_c2s'] / 1e6), fmt(amo_c2s)]
        if f:
            r += [fmt(amo_c2s - m_amo), pct(amo_c2s - m_amo, m_amo), fmt(s['rembourse_amo'] / 1e6 - m_amo), pct(s['rembourse_amo'] / 1e6 - m_amo, m_amo)]
            r += [fmt(s['depense'] / 1e6), fmt(s['depense'] / 1e6 - m_tot), pct(s['depense'] / 1e6 - m_tot, m_tot)]
        else:
            r += ['', '', '', '', fmt(s['depense'] / 1e6), '', '']
        r += [pct(s['amo_soins_annee'], s['amo_total'], False), confiance]
        return r

    def fmt(x):
        return '' if x is None else f'{x:.1f}'

    def pct(a, b, signe=True):
        if not b:
            return ''
        return f'{100 * a / b:+.1f}' if signe else f'{100 * a / b:.1f}'

    entete = ['offreur', 'libelle', 'perimetre_open_damir', 'modele_amo_meur', 'modele_total_meur', 'od_rembourse_amo_meur',
              'od_rembourse_c2s_meur', 'od_amo_c2s_meur', 'ecart_amo_c2s_meur', 'ecart_amo_c2s_pct', 'ecart_amo_seul_meur',
              'ecart_amo_seul_pct', 'od_depense_meur', 'ecart_depense_meur', 'ecart_depense_pct', 'soins_annee_pct', 'confiance']
    lignes = [
        ligne('mg+ms', 'Médecins généralistes et spécialistes (dont imagerie)', ['mg', 'ms'], ['mg', 'ms', 'mg_ms'],
              'médecins libéraux (ville), médecins des centres de santé, forfaits des médecins, imagerie ; hors médecins en clinique', 'moyenne'),
        ligne('mg', 'Médecins généralistes (borne basse)', ['mg'], ['mg'],
              'natures propres aux généralistes et centres de santé (profession généraliste)', 'faible'),
        ligne('ms', 'Médecins spécialistes (borne basse, hors forfaits techniques)', ['ms'], ['ms'],
              'natures propres aux spécialistes, forfaits techniques d\'imagerie des établissements, profession spécialiste des centres', 'faible'),
        ligne('sage_femmes', 'Sages-femmes', ['sage_femmes'], ['sage_femmes'], 'catégorie sage-femme, centres de santé', 'haute'),
        ligne('ide', 'Infirmiers', ['ide'], ['ide'], 'catégorie infirmier, centres de santé', 'haute'),
        ligne('mk', 'Masseurs-kinésithérapeutes', ['mk'], ['mk'], 'catégorie masseur, centres de santé', 'haute'),
        ligne('autres_ps', 'Autres auxiliaires médicaux', ['autres_ps'], ['autres_ps'], 'pédicures, orthophonistes, orthoptistes, psychologues (Mon soutien psy)', 'moyenne'),
        ligne('dentistes', 'Chirurgiens-dentistes', ['dentistes'], ['dentistes'], 'catégorie dentiste, centres de santé dentaires ; hors stomatologues (catégorie médecin)', 'haute'),
        ligne('labos', 'Laboratoires de biologie', ['labos'], ['labos'], 'catégorie laboratoire, centres de santé', 'haute'),
        ligne('transports', 'Transporteurs sanitaires', ['transports'], ['transports'], 'natures 42xx', 'haute'),
        ligne('pharmacies', 'Pharmacies d\'officine', ['pharmacies'], ['pharmacies'], 'natures 33xx exécutées par des fournisseurs, rétrocession hospitalière comprise', 'moyenne'),
        ligne('opticiens', 'Opticiens', ['opticiens'], ['opticiens'], 'verres, montures, lentilles (LPP)', 'haute'),
        ligne('audio', 'Audioprothésistes', ['audio'], ['audio'], 'natures sans libellé 3586 à 3589 (déduit)', 'moyenne'),
        ligne('distrib_dm', 'Distributeurs de dispositifs médicaux', ['distrib_dm'], ['distrib_dm'], 'LPP hors optique et audioprothèses', 'moyenne'),
        ligne('cliniques', 'Cliniques privées', ['cliniques'], ['cliniques'],
              'établissements exécutants hors centres de santé : séjours, forfaits, honoraires en établissement ; contient une part des ESPIC (statut privé) : non ventilable', 'faible'),
        ligne('cliniques+espic', 'Cliniques privées et ESPIC', ['cliniques', 'espic'], ['cliniques'], 'idem', 'faible'),
        ligne('hopital_public', 'Actes et consultations externes facturés par les établissements (publics)', [], ['hopital_public'], 'natures 10xx à 18xx exécutées par un établissement', 'faible'),
        ligne('cds_structure', 'Forfaits versés aux centres de santé (rémunération spécifique, expérimentations)', [], ['cds_structure'], 'natures 4379, 4380, 1195', 'moyenne'),
        ligne('cds_assimiles', 'Dispensaires et centres de PMI (catégories 2201, 2202)', [], ['cds_assimiles'], 'hors catégorie 2206', 'moyenne'),
        ligne('ij', 'Indemnités journalières', [], ['ij'], 'natures 6xxx', 'haute'),
        ligne('invalidite_at_mp', 'Pensions d\'invalidité et rentes d\'accident du travail', [], ['invalidite_at_mp'], 'natures 7xxx et 8xxx', 'haute'),
        ligne('hors_modele', 'Autres : action sociale, soins à l\'étranger, prévention, IME', [], ['hors_modele'], 'natures 4xxx et 9xxx', 'moyenne'),
    ]
    tout = somme_od([o for (o, m) in od if m == '*'])
    lignes.append(['total', 'Ensemble d\'Open DAMIR (tous exécutants, mois de traitement 2024)', '', '', '', fmt(tout['rembourse_amo'] / 1e6),
                   fmt(tout['rembourse_c2s'] / 1e6), fmt((tout['rembourse_amo'] + tout['rembourse_c2s']) / 1e6), '', '', '', '',
                   fmt(tout['depense'] / 1e6), '', '', pct(tout['amo_soins_annee'], tout['amo_total'], False), ''])
    with open(os.path.join(ICI, f'rapprochement-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow(entete)
        w.writerows(lignes)

    # ---- par mode de rémunération
    lignes = []
    cumul_od = set()

    def od_modes(offs, mode):
        s = vide()
        for oo in offs:
            x = od.get((oo, mode))
            if x:
                cumul_od.add((oo, mode))
                for k in s:
                    s[k] += x[k]
        return s

    medecins = {}
    for g in modele['modes_remuneration']['groupes']:
        o = g['offreur']
        if o in ('chu_chr', 'ch', 'espic'):
            continue
        for m in g['modes']:
            fm = modes[(o, m['id'])]
            amo_m = fm['amo'] * 1000.0
            tot_m = sum(fm.get(k, 0.0) for k in FIN) * 1000.0
            if o in ('mg', 'ms'):
                # Open DAMIR ne distingue pas généralistes et spécialistes pour les forfaits : modes réunis
                e = medecins.setdefault(m['id'], [m['libelle'], m['groupe'], 0.0, 0.0])
                e[2] += amo_m
                e[3] += tot_m
                continue
            s = od_modes([o], m['id'])
            lignes.append([o, m['id'], m['libelle'], m['groupe'], fmt(amo_m), fmt(tot_m), fmt(s['rembourse_amo'] / 1e6),
                           fmt(s['rembourse_c2s'] / 1e6), fmt(s['depense'] / 1e6)])
    med = []
    for mid, (lib, grp, amo_m, tot_m) in medecins.items():
        s = od_modes(['mg_ms', 'mg', 'ms'], mid)
        med.append(['mg+ms', mid, lib, grp, fmt(amo_m), fmt(tot_m), fmt(s['rembourse_amo'] / 1e6),
                    fmt(s['rembourse_c2s'] / 1e6), fmt(s['depense'] / 1e6)])
    lignes = med + lignes
    with open(os.path.join(ICI, f'rapprochement-modes-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow(['offreur_modele', 'mode', 'libelle_mode', 'groupe_mode', 'modele_amo_meur', 'modele_total_meur',
                    'od_rembourse_amo_meur', 'od_rembourse_c2s_meur', 'od_depense_meur'])
        w.writerows(lignes)
        w.writerow([])
        w.writerow(['# Modes d\'Open DAMIR sans mode correspondant dans le modèle'])
        for (o, m), s in sorted(od.items()):
            if m == '*' or (o, m) in cumul_od:
                continue
            if abs(s['rembourse_amo']) < 5e5 and abs(s['depense']) < 5e5 and abs(s['rembourse_c2s']) < 5e5:
                continue
            w.writerow([o, m, '', '', '', '', fmt(s['rembourse_amo'] / 1e6), fmt(s['rembourse_c2s'] / 1e6), fmt(s['depense'] / 1e6)])


    # ---- rapprochement avec la Commission des comptes de la sécurité sociale (CCSS) et l'ONDAM
    def S(offs, mds=None, champ='rembourse_amo'):
        t = 0.0
        for o in offs:
            for m in (mds or ['*']):
                x = od.get((o, m))
                if x:
                    t += x[champ]
        return t / 1e6

    def amo_c2s(offs, mds=None):
        return S(offs, mds) + S(offs, mds, 'rembourse_c2s')

    ij_maladie = ('6111', '6112', '6113', '6114', '6115', '6117', '6118', '6120', '6131', '6191')
    ij_m = sum(s_['rembourse_amo'] for (o, m, n), s_ in nat.items() if o == 'ij' and n in ij_maladie) / 1e6
    ij_all = S(['ij'])
    med = ['mg_ms', 'mg', 'ms']
    forfaits_med = ['fmt', 'rosp', 'pds', 'assistants', 'structures', 'experimentations', 'protocoles', 'autres_contrats', 'rcp']
    # CCSS, rapport de juin 2025, tableau 1 « Évolution des prestations de soins de ville », p. 85 du PDF (régime général y compris
    # anciens affiliés du RSI, France entière, 2024, M€) ; sources/ccss/ccss-2025-06-remunerations-forfaitaires-extrait.txt
    def ac(offs, mds=None):
        return (amo_c2s(offs, mds), S(offs, mds))

    ccss = [
        ('Généralistes et spécialistes (honoraires, hors forfaits)', 6325 + 14682, ac(med, ['honoraires', 'honoraires_imagerie', 'forfaits_techniques']), 'mg_ms, mg, ms : honoraires, imagerie, forfaits techniques'),
        ('Rémunérations forfaitaires (médecins)', 2248, ac(med, forfaits_med), 'mg_ms : fmt, rosp, pds, assistants, structures, expérimentations, protocoles, rcp'),
        ('Sages-femmes', 516, ac(['sage_femmes']), 'sage_femmes'),
        ('Dentistes', 4207, ac(['dentistes']), 'dentistes'),
        ('Infirmiers', 8868, ac(['ide']), 'ide'),
        ('Masseurs-kinésithérapeutes', 4876, ac(['mk']), 'mk'),
        ('Orthophonistes et orthoptistes', 881 + 259, ac(['autres_ps']), 'autres_ps (comprend aussi pédicures-podologues et psychologues)'),
        ('Laboratoires', 3623, ac(['labos']), 'labos'),
        ('Transports de malades', 5773, ac(['transports']), 'transports'),
        ('Médicaments', 29938, ac(['pharmacies']), 'pharmacies (rétrocession comprise, avant remises)'),
        ('Dispositifs médicaux', 8435, ac(['opticiens', 'audio', 'distrib_dm']), 'opticiens, audio, distrib_dm'),
        ('Indemnités journalières', 16284, (ij_all, ij_all), 'ij : toutes les natures 6xxx (maternité et paternité comprises)'),
    ]
    with open(os.path.join(ICI, f'rapprochement-ccss-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow(['poste_ccss', 'ccss_regime_general_meur', 'od_amo_meur', 'od_amo_c2s_meur', 'rapport_amo_sur_ccss',
                    'rapport_amo_c2s_sur_ccss', 'perimetre_open_damir'])
        for poste, v, (x2, x1), per in ccss:
            w.writerow([poste, v, fmt(x1), fmt(x2), f'{x1 / v:.2f}', f'{x2 / v:.2f}', per])
        w.writerow([])
        w.writerow(['# ONDAM 2024, tous régimes (data/agregats.json) et Open DAMIR : lignes de passage'])
        w.writerow(['ligne', 'montant_meur', 'statut', 'source'])
        ville = ['mg_ms', 'mg', 'ms', 'sage_femmes', 'ide', 'mk', 'autres_ps', 'dentistes', 'labos', 'transports', 'pharmacies',
                 'opticiens', 'audio', 'distrib_dm', 'cds_structure', 'cds_assimiles']
        a = amo_c2s(ville)
        remises = 5192.0
        cotis = 0.0
        for g in modele['modes_remuneration']['groupes']:
            for m in g['modes']:
                if m['id'] == 'cotisations' and g['offreur'] not in ('cliniques',):
                    cotis += modes[(g['offreur'], m['id'])]['amo'] * 1000.0
        w.writerow(['Open DAMIR : remboursé de l\'Assurance maladie et de la C2S, offreurs de ville (rétrocession comprise)', fmt(a), 'calculé', 'rapprochement-' + ANNEE + '.tsv'])
        w.writerow(['+ indemnités journalières maladie et accidents du travail (natures 6111 à 6118, 6120, 6131, 6191)', fmt(ij_m), 'calculé', 'natures-' + ANNEE + '.tsv'])
        w.writerow(['− remises conventionnelles ou d\'accès dérogatoire sur les médicaments (comptes de la santé)', fmt(-remises), 'officiel', 'DREES, Les dépenses de santé en 2025 (édition 2026), fiche 21, tableau 1, p. 144 du PDF'])
        w.writerow(['+ prise en charge des cotisations des professionnels de santé (modes « cotisations » du modèle, hors cliniques)', fmt(cotis), 'officiel (DREES)', 'data/consommation.json, modes_remuneration'])
        total = a + ij_m - remises + cotis
        w.writerow(['= Open DAMIR rapporté au périmètre de l\'ONDAM soins de ville', fmt(total), 'calculé', ''])
        w.writerow(['ONDAM 2024, sous-objectif « soins de ville » (constat d\'octobre 2025)', fmt(modele_ondam('so_ville') * 1000.0), 'officiel', 'data/agregats.json, ondam_sous_objectifs'])
        w.writerow(['ONDAM 2024, indemnités journalières des soins de ville (hors crise)', fmt(modele_ondam('ij') * 1000.0), 'officiel', 'data/agregats.json, ij'])
        w.writerow(['Open DAMIR, indemnités journalières maladie et accidents du travail', fmt(ij_m), 'calculé', 'natures-' + ANNEE + '.tsv'])
        w.writerow(['Open DAMIR, indemnités journalières de maternité, paternité et adoption (natures 6121 à 6126, 62xx)', fmt(ij_all - ij_m), 'calculé', 'natures-' + ANNEE + '.tsv'])

    # ---- natures qui composent chaque offreur et mode
    with open(os.path.join(ICI, f'rapprochement-natures-{ANNEE}.tsv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow(['offreur', 'mode', 'PRS_NAT', 'depense_meur', 'rembourse_amo_meur', 'rembourse_c2s_meur'])
        for (o, m, n), s in sorted(nat.items(), key=lambda x: (x[0][0], x[0][1], -abs(x[1]['rembourse_amo']))):
            if abs(s['rembourse_amo']) < 5e5 and abs(s['depense']) < 5e5 and abs(s['rembourse_c2s']) < 5e5:
                continue
            w.writerow([o, m, n, fmt(s['depense'] / 1e6), fmt(s['rembourse_amo'] / 1e6), fmt(s['rembourse_c2s'] / 1e6)])


if __name__ == '__main__':
    main()
