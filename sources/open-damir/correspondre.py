"""Table de correspondance nature de prestation (PRS_NAT) x catégorie d'exécutant -> offreur et mode de rémunération du modèle.

Usage : python3 correspondre.py            (lit natures-2024.tsv et centres-2024.tsv ; écrit correspondance-natures.tsv)

Lecture des entrées (dossier du script) :
- natures-2024.tsv : toutes les natures, par groupe d'établissement exécutant (cds, ville, autre), catégorie et statut de
  l'exécutant (PSE_ACT_CAT, PSE_STJ_SNDS), année de soins ;
- centres-2024.tsv : établissements exécutants 2201, 2202, 2206, avec la profession de l'exécutant ;
- lexique-nomenclatures.tsv : libellés officiels (lexique de 2021) des natures.

Sortie : correspondance-natures.tsv, une ligne par (nature, groupe d'exécutant, catégorie d'exécutant). Colonnes :
  PRS_NAT, libelle_PRS_NAT, groupe_ete, categorie_executant, libelle_categorie, offreur, mode, statut, confiance, regle,
  rembourse_amo_meur (information : montant remboursé en 2024, tous soins de 2024 et antérieurs)
- groupe_ete : « ville » (exécutant sans établissement), « autre » (établissement exécutant hors centres de santé) ou
  « cds » (centres de santé : catégories d'établissement 2201, 2202, 2206) ;
- categorie_executant : code PSE_ACT_CAT (groupes « ville » et « autre ») ou profession de l'exécutant du centre
  (groupe « cds », d'après centres-2024.tsv) ;
- offreur : identifiant d'offreur de data/consommation.json (mg, ms, ide, mk, sage_femmes, autres_ps, dentistes, labos,
  transports, pharmacies, opticiens, audio, distrib_dm, cliniques) ou regroupement propre à cette vérification :
  mg_ms (médecins, généralistes et spécialistes non distingués : l'agrégat ne porte pas la spécialité), hopital_public
  (actes et consultations externes des établissements publics), cds_structure (forfaits versés aux centres de santé
  eux-mêmes, non ventilés), ij, invalidite_at_mp, hors_modele (soins à l'étranger, action sociale, prévention
  institutionnelle, indemnisations) ;
- mode : identifiant de mode de rémunération de data/consommation.json (modes_remuneration) quand il existe ; sinon un
  libellé propre (franchises_participations, ace, indemnites_journalieres, etc.) ;
- statut : « lexique » si la nature a un libellé dans le lexique de 2021, « déduit » sinon (rattachement tiré de la catégorie
  d'exécutant, des montants et des quantités) ; le choix de l'offreur et du mode repose dans tous les cas sur la règle
  indiquée ;
- confiance : haute, moyenne ou faible (jugement de l'auteur de la vérification, calculé).
"""
import csv
import os
import re
import sys

ICI = os.path.dirname(os.path.abspath(__file__))

CATEGORIES = {'0': 'établissement', '1': 'médecin', '2': 'fournisseur', '3': 'laboratoire', '4': 'dentiste',
              '5': 'sage-femme', '6': 'infirmier', '7': 'masseur-kinésithérapeute', '8': 'pédicure-podologue',
              '9': 'orthoptiste, orthophoniste', '99': 'sans objet'}

# Profession de l'exécutant d'un centre de santé (centres-2024.tsv, colonne profession) -> catégorie d'exécutant équivalente.
# « mg » et « ms » : la profession distingue généralistes et spécialistes, ce que la catégorie 1 ne fait pas.
PROFESSION_CAT = {'medecin_generaliste': 'mg', 'medecin_specialiste': 'ms', 'radiologie': 'ms', 'dentaire': '4',
                  'infirmier': '6', 'sage_femme': '5', 'kinesitherapeute': '7', 'pedicure_podologue': '8',
                  'orthoptiste': '9', 'orthophoniste': '9', 'orthoptiste_orthophoniste': '9', 'laboratoire': '3',
                  'biologie_anapath': '3', 'fournisseur': '2', 'pharmacie': '2', 'medecin_non_precise': '1',
                  'non_renseigne': '0'}
CAT_PAR_DEFAUT = {'1': 'mg_ms', 'mg': 'mg', 'ms': 'ms', '4': 'dentistes', '5': 'sage_femmes', '6': 'ide', '7': 'mk',
                  '8': 'autres_ps', '9': 'autres_ps', '3': 'labos'}


def charger_lexique():
    lex = {}
    for r in csv.DictReader(open(os.path.join(ICI, 'lexique-nomenclatures.tsv'), encoding='utf-8'), delimiter='\t'):
        if r['variable'] == 'PRS_NAT':
            lex[r['code']] = r['libelle']
    return lex


def num(x):
    try:
        return float(x)
    except ValueError:
        return 0.0


def classer(nat, lib, groupe, cat):
    """Retourne (offreur, mode, confiance, règle) pour une nature, un groupe d'exécutant et une catégorie d'exécutant."""
    n = int(nat)
    L = lib.upper()
    par_cat = CAT_PAR_DEFAUT.get(cat)
    medecin = cat in ('1', 'mg', 'ms')

    # ---- 1. Prestations hors soins de l'offreur : indemnités, pensions, rentes, aides sociales, indemnisations
    if 6000 <= n < 7000:
        return 'ij', 'indemnites_journalieres', 'haute', 'nature 6xxx : indemnités journalières (maladie, accident du travail, maternité, paternité)'
    if 7000 <= n < 8000:
        return 'invalidite_at_mp', 'pensions_invalidite', 'haute', 'nature 7xxx : pensions d\'invalidité'
    if 8000 <= n < 9000:
        return 'invalidite_at_mp', 'rentes_at_mp', 'haute', 'nature 8xxx : rentes et indemnités d\'accident du travail'
    if n in (4511, 4331, 4323, 4326, 4328, 4330, 4332, 4371) or 9700 <= n < 10000 or n in (9132, 9134, 9802, 9733, 9734, 9735):
        return 'hors_modele', 'prestations_hors_soins', 'moyenne', 'capital décès, soins à l\'étranger, indemnisation de préjudices, aides financières et action sociale : hors offreurs du modèle'
    if n == 9511:
        return 'hors_modele', 'prevention_institutionnelle', 'moyenne', 'examens et bilans de santé des centres d\'examens : prévention'
    if 9130 <= n < 9140 or 4130 <= n < 4140:
        return 'cliniques', 'cures', 'moyenne', 'hébergement et transport de cure thermale : cures thermales'

    # ---- 2. Franchises, participations forfaitaires, majorations de parcours : lignes négatives, rattachées à l'offreur concerné
    if 'FRANCHISE' in L or 'PARTICIPATION' in L or n == 1957:
        if cat == '0' and groupe == 'autre':
            off = 'cliniques'
        elif cat == '2':
            off = 'pharmacies' if 'MEDICAMENT' in L else ('transports' if 'TRANSPORT' in L else 'distrib_dm')
        else:
            off = par_cat or 'hors_modele'
        return off, 'franchises_participations', 'moyenne', 'franchise ou participation forfaitaire : déduction du remboursement, rattachée à l\'exécutant'

    # ---- 3. Transports sanitaires
    if 4200 <= n < 4300:
        if n in (4231, 4232, 4233, 4234, 4221):
            return 'transports', 'garde', 'moyenne', 'natures 4221 et 4231 à 4234 : montant de 0,55 Md€ voisin des indemnités de garde ambulancière de la DREES (déduit pour les codes sans libellé)'
        if n in (4224, 4230, 4235, 4236, 4237, 4238, 4239):
            return 'transports', 'autres_contrats', 'faible', 'forfaits et aides aux entreprises de transport (géolocalisation, contrats), affectation au mode non établie'
        return 'transports', 'trajets', 'haute', 'nature 42xx : transports (ambulances, VSL, taxis, véhicules personnels)'
    if n in (2104, 2108, 2109):
        return 'cliniques', 'sejours_non_ventiles', 'moyenne', 'supplément de transport entre établissements'

    # ---- 4. Contrats et forfaits de médecins
    if n == 1173:
        return 'mg_ms', 'fmt', 'haute', 'forfait patientèle médecin traitant'
    if n in (1145, 1146, 1148, 1180, 1181, 1178, 1179, 1182, 1150) or 1640 <= n <= 1651 or n in (1643, 1652):
        return 'mg_ms', 'rosp', 'moyenne', 'ROSP, forfait structure, OPTAM, aides à l\'installation et contrats démographiques : mode « ROSP, contrats et intéressement » de la DREES'
    if n == 1177:
        return 'mg_ms', 'autres_contrats', 'faible', 'aide financière maternité-paternité du médecin libéral'
    if 1990 <= n <= 1999:
        return 'mg_ms', 'pds', 'haute', 'régulation et permanence des soins ambulatoire (natures 1990 à 1999)'
    if n == 1088:
        return 'mg_ms', 'assistants', 'moyenne', 'forfait annuel sans libellé : 135 M€ de médecins, voisins de l\'aide à l\'embauche d\'assistants médicaux (127 M€ dans les comptes de la santé)'
    if n == 4396:
        return 'ms', 'rcp', 'moyenne', 'prime de responsabilité des spécialistes : aide à l\'assurance en responsabilité civile professionnelle'
    if n == 4397:
        return 'ms', 'autres_contrats', 'faible', 'prime d\'accréditation des spécialistes'
    if n == 1927:
        return 'mg_ms', 'structures', 'moyenne', 'rémunération des CPTS (ACI CPTS), versée à la structure ; les comptes de la santé n\'en rattachent qu\'une part aux médecins'
    if n == 1195:
        if cat == '6':
            return 'ide', 'contrats', 'faible', 'fonds pour l\'innovation (article 51) versé à un infirmier'
        if groupe == 'cds':
            return 'cds_structure', 'experimentations', 'moyenne', 'fonds pour l\'innovation (article 51) versé à un centre de santé'
        if cat == '0' and groupe == 'autre':
            return 'cliniques', 'experimentations', 'faible', 'fonds pour l\'innovation (article 51) versé à un établissement'
        return 'mg_ms', 'experimentations', 'moyenne', 'fonds pour l\'innovation (article 51) : mode « expérimentations » de la DREES'
    if n == 1100:
        return (par_cat or 'autres_ps'), ('protocoles' if medecin else 'honoraires'), 'moyenne', 'protocole de coopération Muraine (bilan visuel) : orthoptistes'

    if n in (2342, 2343, 2344, 2345, 2346, 2347):
        return 'cliniques', 'contrats', 'moyenne', 'forfaits de garde et d\'astreinte en établissement privé : contrats des praticiens'

    # ---- 5. Forfaits des centres de santé et rémunération de proximité
    if n in (4379, 4380):
        return 'cds_structure', 'rfs', 'haute', 'avance et solde de la rémunération spécifique des centres de santé'
    if n == 1907:
        return 'hopital_public', 'forfaits_structure', 'moyenne', 'rémunération des soins de proximité (hôpitaux de proximité)'

    # ---- 6. Prévention, psychologues
    if n in (9201, 9202):
        return 'autres_ps', 'honoraires', 'moyenne', 'psychologues (dispositif Mon soutien psy) : autres auxiliaires des comptes de la santé'
    if 9400 <= n < 9500:
        if cat == '3':
            return 'labos', 'analyses', 'moyenne', 'dépistage organisé biologique (cancer colorectal)'
        return (par_cat or 'hors_modele'), 'honoraires', 'moyenne', 'prévention individuelle (bucco-dentaire, dépistage) : rattachée à l\'exécutant'
    if 9200 <= n < 9300:
        return 'pharmacies' if cat == '2' else (par_cat or 'hors_modele'), 'forfaits', 'faible', 'tests de dépistage rapide'
    if 9000 <= n < 10000:
        return 'hors_modele', 'prevention_institutionnelle', 'faible', 'nature 9xxx : prévention, action sociale'

    # ---- 7. Pharmacie
    if 3300 <= n < 3400:
        retro = n in (3317, 3318, 3319, 3330, 3351, 3352, 3353, 3354, 3355, 3356, 3357)
        sus = n in (3320, 3336)
        if retro and groupe != 'ville':
            return 'pharmacies', 'medicaments', 'moyenne', 'rétrocession hospitalière (natures 3317 à 3319, 3330, 3351 à 3357) : médicaments en ambulatoire de la DREES'
        if sus or (cat == '0' and groupe == 'autre'):
            return 'cliniques', 'medicaments_sus', 'moyenne', 'médicaments en sus des GHS facturés par l\'établissement'
        if cat == '1' or cat == '5':
            return par_cat, 'ivg', 'moyenne', 'forfait médicament IVG en ville'
        if 3360 <= n <= 3363 or n in (3304, 3322, 3359, 3359, 3360, 3308):
            return 'pharmacies', 'forfaits', 'moyenne', 'gardes, paiement à la qualité de service, vaccination et tests par les pharmaciens, majoration hors heures ouvrables'
        if 3364 <= n <= 3399 or n in (3381,):
            return 'pharmacies', 'dispensation', 'moyenne', 'honoraires de dispensation (natures 3364 à 3399)'
        return 'pharmacies', 'medicaments', 'haute', 'médicaments délivrés en officine'

    # ---- 8. Dispositifs médicaux : optique, audioprothèses, autres
    if 3500 <= n < 3700:
        if n in (3551, 3552, 3572) and groupe == 'autre':
            return 'cliniques', 'dm_sus', 'moyenne', 'dispositifs médicaux implantables en sus, facturés par l\'établissement'
        if n in (3586, 3587, 3588, 3589):
            return 'audio', 'audioprotheses', 'moyenne', 'natures sans libellé dont la dépense (1,9 Md€) et le nombre (1,0 million) sont ceux des audioprothèses'
        if n <= 3510 or 3519 <= n <= 3520 or n in (3531, 3535, 3559, 3560, 3562, 3563, 3564, 3565, 3566, 3567, 3568, 3569, 3570, 3584):
            return 'opticiens', 'optique', 'haute', 'verres, montures et lentilles (optique médicale)'
        return 'distrib_dm', 'dispositifs_medicaux', 'moyenne', 'dispositifs médicaux de la liste des produits et prestations (hors optique et audioprothèses)'
    if 5200 <= n < 5300:
        return 'dentistes', 'honoraires', 'faible', 'forfaits de prothèse dentaire sans remboursement (dépense seule) : à rapprocher des lignes de prothèse, risque de double compte'

    # ---- 9. Déplacements
    if 1800 <= n < 1850:
        off = par_cat or 'hors_modele'
        return off, ('deplacements' if off == 'ide' else 'honoraires'), 'moyenne', 'indemnités de déplacement (IFD, IK) : rattachées à la catégorie de l\'exécutant'

    # ---- 10. Établissements : séjours, forfaits, dialyse, cures, ACE
    if cat == '0':
        if 4100 <= n < 4200:
            return 'cliniques', 'cures', 'moyenne', 'forfaits thermaux (cures)'
        if 2130 <= n <= 2139 or n == 2147 or n == 2331:
            return 'cliniques', 'dialyse', 'moyenne', 'forfaits de dialyse'
        if n in (2160, 2176, 2264):
            return 'cliniques', 'smr', 'faible', 'MIG et différentiels SSR, IFAQ SSR'
        if 2350 <= n < 2400 and n not in (2336,):
            return 'ms', 'forfaits_techniques', 'faible', 'forfaits techniques d\'imagerie (scanners, IRM), versés à l\'établissement ; une part relève des cliniques privées'
        if n == 2213:
            return 'hors_modele', 'medico_social', 'moyenne', 'frais de séjour en IME : établissement médico-social'
        if n in (2237, 2250, 2253):
            return 'cliniques', 'ame', 'faible', 'aide médicale de l\'État : financée par l\'État (pas dans le remboursé de l\'Assurance maladie)'
        if 1000 <= n < 1900 and groupe in ('autre', 'ville') and cat == '0':
            return 'hopital_public', 'ace', 'faible', 'actes et consultations externes facturés par l\'établissement (établissements publics depuis la facturation directe)'
        if 2100 <= n < 2500:
            return 'cliniques', 'sejours_non_ventiles', 'moyenne' if lib else 'faible', 'séjours, suppléments et forfaits d\'établissement (GHS, frais de séjour, forfaits journaliers)'
        if n < 1000:
            return 'hors_modele', 'autres', 'faible', 'nature inférieure à 1000'
        return 'cliniques', 'sejours_non_ventiles', 'faible', 'prestation d\'établissement, famille non établie'

    # ---- 11. Biologie
    if cat == '3' or 3200 <= n < 3300:
        return 'labos', 'analyses', 'haute', 'actes de biologie et prélèvements'

    # ---- 12. Honoraires par catégorie d'exécutant
    if par_cat is None:
        return 'hors_modele', 'autres', 'faible', 'catégorie d\'exécutant sans offreur'
    off = par_cat
    if cat in ('1', 'mg', 'ms'):
        if groupe == 'autre':
            return 'cliniques', 'honoraires', 'moyenne', 'honoraires des médecins exerçant dans un établissement'
        if n in (1324, 1331, 1351):
            return off, 'honoraires_imagerie', 'moyenne', 'actes d\'imagerie et d\'échographie (CCAM) : imagerie des comptes de la santé'
        if 'GENERAL' in L or n in (1209, 1210, 1214, 1224, 1226):
            return 'mg', 'honoraires', 'moyenne', 'consultation, visite ou majoration propre aux généralistes (borne basse pour mg)'
        if 'SPECIALISTE' in L or 'CONSULTANT' in L or n in (1112, 1113, 1114, 1126, 1127, 1132, 1312, 1321, 1322, 1323):
            return 'ms', 'honoraires', 'moyenne', 'consultation ou acte propre aux spécialistes (borne basse pour ms)'
        return off, 'honoraires', 'haute', 'honoraires de médecins, généralistes et spécialistes non distingués'
    if cat == '5':
        if n in (1981, 2411, 2414, 2422, 2426, 2428, 3329, 3213, 3216):
            return off, 'ivg', 'moyenne', 'IVG en ville'
        if n == 1920 or n == 3101:
            return off, 'contrats', 'moyenne', 'contrat démographique, forfait structure'
        return off, 'honoraires', 'haute', 'honoraires de sages-femmes'
    if cat == '4':
        if n in (1627, 3101, 3102):
            return off, 'contrats', 'moyenne', 'contrat incitatif, forfait structure des auxiliaires et des dentistes'
        return off, 'honoraires', 'haute', 'actes dentaires'
    if cat == '6':
        if n in (3110, 3101, 3102, 3118):
            return off, 'contrats', 'moyenne', 'contrat incitatif, forfait structure, vacation'
        return off, 'soins', 'haute', 'actes infirmiers (AMI, bilans de soins infirmiers, majorations)'
    if cat == '7':
        if n in (3126, 3101, 3102):
            return off, 'contrats', 'moyenne', 'contrat démographique, forfait structure'
        return off, 'honoraires', 'haute', 'actes de kinésithérapie'
    if cat in ('8', '9'):
        if n in (3139, 3101, 3102):
            return off, 'contrats', 'moyenne', 'contrat incitatif, forfait structure'
        return off, 'honoraires', 'haute', 'actes d\'auxiliaires médicaux (orthophonie, orthoptie, pédicurie-podologie)'
    return off, 'honoraires', 'faible', 'règle par défaut'


def main():
    lex = charger_lexique()
    lignes = {}  # (nat, groupe, cat) -> remboursé AMO
    libelle = {}
    for r in csv.DictReader(open(os.path.join(ICI, 'natures-2024.tsv'), encoding='utf-8'), delimiter='\t'):
        if r['groupe_ete'] == 'cds':
            continue
        cle = (r['PRS_NAT'], r['groupe_ete'], r['PSE_ACT_CAT'])
        lignes[cle] = lignes.get(cle, 0.0) + num(r['rembourse_amo'])
        libelle[r['PRS_NAT']] = r['libelle_PRS_NAT'] or lex.get(r['PRS_NAT'], '')
    for r in csv.DictReader(open(os.path.join(ICI, 'centres-2024.tsv'), encoding='utf-8'), delimiter='\t'):
        cle = (r['PRS_NAT'], 'cds', r['profession'])
        lignes[cle] = lignes.get(cle, 0.0) + num(r['rembourse_amo'])
        libelle[r['PRS_NAT']] = r['libelle_PRS_NAT'] or lex.get(r['PRS_NAT'], '')
    sortie = os.path.join(ICI, 'correspondance-natures.tsv')
    with open(sortie, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow(['PRS_NAT', 'libelle_PRS_NAT', 'groupe_ete', 'categorie_executant', 'libelle_categorie', 'offreur', 'mode',
                    'statut', 'confiance', 'regle', 'rembourse_amo_meur'])
        for (nat, groupe, cat), rem in sorted(lignes.items(), key=lambda x: (x[0][1], int(x[0][0]), x[0][2])):
            lib = libelle[nat]
            cat_eq = PROFESSION_CAT.get(cat, '0') if groupe == 'cds' else cat
            if groupe == 'cds' and cat_eq == '0':
                # forfaits versés au centre lui-même ou profession non renseignée
                off, mode, conf, regle = classer(nat, lib, groupe, '0')
                if off in ('cliniques', 'hopital_public', 'hors_modele') or mode in ('sejours_non_ventiles', 'ace'):
                    off, mode, conf, regle = 'cds_structure', 'forfaits_structure', 'faible', 'montant versé au centre de santé sans profession renseignée'
            else:
                off, mode, conf, regle = classer(nat, lib, groupe, cat_eq)
            libcat = CATEGORIES.get(cat, cat) if groupe != 'cds' else ('profession : ' + cat)
            w.writerow([nat, lib, groupe, cat, libcat, off, mode, 'lexique' if lib else 'déduit', conf, regle, f'{rem / 1e6:.3f}'])
    print(len(lignes), 'lignes écrites dans', sortie)


if __name__ == '__main__':
    main()
