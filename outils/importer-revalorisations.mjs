// Repères des principales revalorisations tarifaires (version 0.67.0) :
// produit data/revalorisations.json.
//
// Chaque mesure garde ici son texte source, l'extrait conservé dans sources/
// et, pour l'ancien et le nouveau tarif, le passage de l'extrait où la valeur
// se lit (expression régulière sur le texte normalisé : espaces réduits,
// cellules de tableau séparées par « | »). tests/revalorisations.test.mjs
// vérifie chaque passage. Pour modifier les données, modifier ce script puis
// lancer `node outils/importer-revalorisations.mjs --ecrire` (sans option : contrôle seul).
//
// Sources : arrêtés d'approbation des conventions et avenants publiés au
// Journal officiel, lus dans le stock ouvert du JORF de la DILA
// (echanges.dila.gouv.fr, archive Freemium_jorf_global_20261108-140000.tar.gz,
// SHA-256 6e09df4105f15b62ff363c74c39637e1c9007a801aa8cca2f4bbeddb27edeb1a),
// texte assemblé de chaque arrêté (version et articles) dans sources/jorf/ ;
// pour le règlement arbitral des médecins de 2023, la convention médicale de
// 2024 et la convention des chirurgiens-dentistes de 2023, dont les annexes
// ne figurent pas dans ce stock, extraits authentifiés du Journal officiel
// (PDF) : couche texte des pages utiles, numéro de page du PDF indiqué.
//
// Dates d'effet : la date écrite dans le texte quand il en donne une ; sinon,
// la date calculée selon la règle du texte (« à l'expiration du délai
// mentionné à l'article L. 162-14-1-1 du code de la sécurité sociale », soit
// six mois après l'approbation), au mois près, signalée « calculée ».

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/revalorisations.json';
export const DATE_CONTROLE = '2026-12-14';
export const ARCHIVE_JORF = { nom: 'Freemium_jorf_global_20261108-140000.tar.gz', sha256: '6e09df4105f15b62ff363c74c39637e1c9007a801aa8cca2f4bbeddb27edeb1a' };

// Textes : identifiant du registre, extrait, intitulé court.
export const TEXTES = {
  jo_medecins_avenant9: { extrait: 'sources/jorf/JORFTEXT000044097701.txt', jorf: 'JORFTEXT000044097701', intitule: 'Avenant n° 9 à la convention médicale (arrêté du 22 septembre 2021, JO du 25 septembre 2021)', publication: '2021-09-25' },
  jo_medecins_avenant6_annexe: { extrait: 'sources/jorf/JORFTEXT000037324513.txt', jorf: 'JORFTEXT000037324513', intitule: 'Annexe tarifaire de l’avenant n° 6 à la convention médicale (arrêté du 16 août 2018, JO du 23 août 2018)', publication: '2018-08-23' },
  jo_kines_avenant6: { extrait: 'sources/jorf/JORFTEXT000038711955.txt', jorf: 'JORFTEXT000038711955', intitule: 'Avenant n° 6 à la convention des masseurs-kinésithérapeutes (arrêté du 27 juin 2019, JO du 2 juillet 2019)', publication: '2019-07-02' },
  jo_kines_avenant3: { extrait: 'sources/jorf/JORFTEXT000025145429.txt', jorf: 'JORFTEXT000025145429', intitule: 'Avenant n° 3 à la convention des masseurs-kinésithérapeutes (arrêté du 10 janvier 2012, JO du 14 janvier 2012)', publication: '2012-01-14' },
  jo_kines_avenant7: { extrait: 'sources/jorf/JORFTEXT000047995983.txt', jorf: 'JORFTEXT000047995983', intitule: 'Avenant n° 7 à la convention des masseurs-kinésithérapeutes (arrêté du 21 août 2023, JO du 25 août 2023)', publication: '2023-08-25' },
  jo_orthophonistes_avenant16: { extrait: 'sources/jorf/JORFTEXT000035880652.txt', jorf: 'JORFTEXT000035880652', intitule: 'Avenant n° 16 à la convention des orthophonistes (avis publié au JO du 26 octobre 2017)', publication: '2017-10-26', avis: true },
  jo_orthophonistes_avenant20: { extrait: 'sources/jorf/JORFTEXT000047978006.txt', jorf: 'JORFTEXT000047978006', intitule: 'Avenant n° 20 à la convention des orthophonistes (arrêté du 25 juillet 2023, JO du 18 août 2023)', publication: '2023-08-18' },
  jo_infirmiers_avenant10: { extrait: 'sources/jorf/JORFTEXT000047901936.txt', jorf: 'JORFTEXT000047901936', intitule: 'Avenant n° 10 à la convention des infirmiers (arrêté du 25 juillet 2023, JO du 29 juillet 2023)', publication: '2023-07-29' },
  jo_infirmiers_avenant11: { extrait: 'sources/jorf/JORFTEXT000054037411.txt', jorf: 'JORFTEXT000054037411', intitule: 'Avenant n° 11 à la convention des infirmiers (arrêté du 5 mai 2026, JO du 6 mai 2026)', publication: '2026-05-06' },
  jo_sages_femmes_avenant7: { extrait: 'sources/jorf/JORFTEXT000047996109.txt', jorf: 'JORFTEXT000047996109', intitule: 'Avenant n° 7 à la convention des sages-femmes (arrêté du 23 août 2023, JO du 25 août 2023)', publication: '2023-08-25' },
  jo_orthoptistes_avenant16: { extrait: 'sources/jorf/JORFTEXT000047858563.txt', jorf: 'JORFTEXT000047858563', intitule: 'Avenant n° 16 à la convention des orthoptistes (arrêté du 12 juillet 2023, JO du 19 juillet 2023)', publication: '2023-07-19' },
  jo_transports_avenant10: { extrait: 'sources/jorf/JORFTEXT000043221335.txt', jorf: 'JORFTEXT000043221335', intitule: 'Avenant n° 10 à la convention des transporteurs sanitaires (arrêté du 26 février 2021, JO du 7 mars 2021)', publication: '2021-03-07' },
  jo_transports_avenant11: { extrait: 'sources/jorf/JORFTEXT000047524277.txt', jorf: 'JORFTEXT000047524277', intitule: 'Avenant n° 11 à la convention des transporteurs sanitaires (arrêté du 3 mai 2023, JO du 6 mai 2023)', publication: '2023-05-06' },
  jo_pharmaciens_avenant1: { extrait: 'sources/jorf/JORFTEXT000049892219.txt', jorf: 'JORFTEXT000049892219', intitule: 'Avenant n° 1 à la convention des pharmaciens titulaires d’officine (arrêté du 5 juillet 2024, JO du 7 juillet 2024)', publication: '2024-07-07' },
  jo_medecins_reglement_2023: { extrait: 'sources/jorf/joe_20230430_0102_0016-extrait.txt', jorf: 'JORFTEXT000047507132', intitule: 'Règlement arbitral des médecins (arrêté du 28 avril 2023, JO du 30 avril 2023)', publication: '2023-04-30', pdf: { fichier: 'joe_20230430_0102_0016.pdf', sha256: 'da8c613250401090ca5656174e6ce5e3b88765a73942dfd67f7717068acfe008' } },
  jo_medecins_convention_2024: { extrait: 'sources/jorf/joe_20240621_0145_0022-extrait.txt', jorf: 'JORFTEXT000049757919', intitule: 'Convention médicale du 4 juin 2024 (arrêté du 20 juin 2024, JO du 21 juin 2024)', publication: '2024-06-21', pdf: { fichier: 'joe_20240621_0145_0022.pdf', sha256: '47567258492240e6187d0928eb3daa7f500cfcc771ff09a8062e7555e212d6bf' } },
  jo_dentistes_convention_2023: { extrait: 'sources/jorf/joe_20230825_0196_0030-extrait.txt', jorf: 'JORFTEXT000047996103', intitule: 'Convention des chirurgiens-dentistes du 21 juillet 2023 (arrêté du 23 août 2023, JO du 25 août 2023)', publication: '2023-08-25', pdf: { fichier: 'joe_20230825_0196_0030.pdf', sha256: '477b71e81ae44d94d551356ac195ae2c04688b9b698fd5cda1c14a11237ce6db' } },
};

const DELAI = 'à l’expiration du délai de six mois suivant l’approbation (article L. 162-14-1-1 du code de la sécurité sociale)';
const v = (valeur, texte, motif, page) => ({ valeur, texte, motif, ...(page ? { page } : {}) });
const f2 = x => x.toFixed(2).replace('.', ',');
const RA = 'jo_medecins_reglement_2023', CM = 'jo_medecins_convention_2024', CD = 'jo_dentistes_convention_2023';
const ARBITRAL = 'date écrite dans le texte : 1er novembre 2023, ou échéance du délai de six mois s’il est postérieur';
const CM_DELAI = `${DELAI}, après modification de la nomenclature : mois calculé`;
const ECRITE = 'date écrite dans le texte, après modification de la nomenclature';
const PROGRAMMEE = `${ECRITE} ; mesure programmée, texte publié`;

// date : AAAA-MM-JJ ou AAAA-MM (au mois près) ; regle : comment elle est obtenue.
export const MESURES = [
  // ---- Médecins ----
  // Règlement arbitral de 2023 (annexe 1 : article 1, tarifs en vigueur ; article 2, nouveaux tarifs)
  { id: 'mg_g_2023', profession: 'médecins généralistes', offreurs: ['mg'], acte: 'Consultation de référence du généraliste (G)', unite: '€',
    ancien: v(25, RA, 'VS\\+MMG 2,00 2,00 2,00 2,00', 18), ancienCalcule: 'consultation C (23 €) et majoration MMG (2 €) de l’annexe 1, article 1',
    nouveau: v(26.5, RA, 'VS\\+MMG 3,5 3,8 3,8 3,8', 27), nouveauCalcule: 'consultation C (23 €) et majoration MMG portée à 3,50 € (annexe 1, article 2)',
    date: '2023-11-01', regle: ARBITRAL, texte: RA, source: RA },
  { id: 'ms_mpc_2023', profession: 'médecins spécialistes', offreurs: ['ms'], acte: 'Majoration MPC de la consultation des spécialistes (CS)', unite: '€',
    ancien: v(2, RA, 'générales de la NGAP 2,00 2,00 2,00 2,00', 31), nouveau: v(3.5, RA, 'Majoration \\(MPC\\) de la CS dans les conditions fixées par l.article 2 bis des dispositions générales de la NGAP 3,50 3,80', 45),
    date: '2023-11-01', regle: ARBITRAL, texte: RA, source: RA },
  { id: 'ms_apc_2023', profession: 'médecins spécialistes et généralistes', offreurs: ['ms', 'mg'], acte: 'Avis ponctuel de consultant (APC)', unite: '€',
    ancien: v(55, RA, 'Avis ponctuel de consultant APC 55,00 66,00', 31), nouveau: v(56.5, RA, 'Avis ponctuel de consultant APC 56,50 67,80', 46),
    date: '2023-11-01', regle: ARBITRAL, texte: RA, source: RA },
  { id: 'coe_2023', profession: 'médecins généralistes et pédiatres', offreurs: ['mg', 'ms'], membres: ['mg_hors_mep', 'spec_pediatrie'], acte: 'Consultation des examens obligatoires de l’enfant donnant lieu à certificat (COE)', unite: '€',
    ancien: v(46, RA, 'certificat : COE \\(prévue à l’article 14\\.9 de la NGAP\\) 46,00', 20), nouveau: v(47.5, RA, 'certificat : COE \\(prévue à l’article 14\\.9 de la NGAP\\) 47,50', 27),
    date: '2023-11-01', regle: ARBITRAL, texte: RA, source: RA },
  // Convention médicale de 2024 (annexe 1 : article 1, tarifs en vigueur ; article 2, nouveaux tarifs par date)
  { id: 'mg_g_2024', profession: 'médecins généralistes', offreurs: ['mg'], acte: 'Consultation de référence du généraliste (G)', unite: '€',
    ancien: v(26.5, CM, '« VGS » pour VS\\+MMG 3,5 3,8 3,8 3,8', 170), ancienCalcule: 'consultation C (23 €) et majoration MMG (3,50 €) de l’annexe 1, article 1',
    nouveau: v(30, CM, 'pour les médecins généralistes : G ou VG 30,00 36,00', 181),
    date: '2024-12', regle: CM_DELAI, calculee: true, texte: CM, source: CM },
  ...[['psy', 'psychiatres et neurologues', ['spec_psychiatrie'], 'Consultation de référence des psychiatres et des neurologues (CNP, auparavant CNPSY et MPC)', 'pour les psychiatres et les neurologues : CNP ou VNP', 46.7, 'Majoration MPC de la CNPSY pour les neurologues, neuropsychiatres et psychiatres 4,20', 'consultation CNPSY (42,50 €) et majoration MPC (4,20 €) de l’annexe 1, article 1', 50, 52],
      ['gyn', 'gynécologues médicaux', ['spec_gynecologie'], 'Consultation de référence des gynécologues médicaux (CS, auparavant CS et MGM)', 'pour les médecin spécialiste en gynécologie médicale \\(code spécialité 70 ou 79\\) : CS ou VS \\(prévue à l’article 2\\.1 et 15 de la NGAP\\)', 28.5, 'non cumulable avec la MPC 5,50 5,80', 'consultation CS (23 €) et majoration MGM (5,50 €) de l’annexe 1, article 1', 32, 35],
      ['ger', 'gériatres', ['autres.ms'], 'Consultation de référence des gériatres (CS, auparavant CS et MPC)', 'pour les spécialistes gériatres : CS ou VS', 26.5, 'Majoration MPC de la CS pour les spécialistes hors 3,50 3,80', 'consultation CS (23 €) et majoration MPC (3,50 €) de l’annexe 1, article 1', 32, 37],
      ['mpr', 'médecins de médecine physique et de réadaptation', ['autres.ms'], 'Consultation de référence des médecins de médecine physique et de réadaptation (CS, auparavant CS et MPC)', 'pour les spécialistes MPR : CS ou VS', 26.5, 'Majoration MPC de la CS pour les spécialistes hors 3,50 3,80', 'consultation CS (23 €) et majoration MPC (3,50 €) de l’annexe 1, article 1', 31, 35],
  ].flatMap(([id, profession, membres, acte, ligne, a, ma, calc, n1, n2]) => [
    { id: `ms_${id}_2024`, profession, offreurs: ['ms'], membres, acte, unite: '€',
      ancien: v(a, CM, ma, 171), ancienCalcule: calc, nouveau: v(n1, CM, `${ligne} ${f2(n1)}`, 181),
      date: '2024-12', regle: CM_DELAI, calculee: true, texte: CM, source: CM },
    { id: `ms_${id}_2025`, profession, offreurs: ['ms'], membres, acte, unite: '€',
      ancien: v(n1, CM, `${ligne} ${f2(n1)}`, 181), nouveau: v(n2, CM, `${ligne} ${f2(n2)}`, 185),
      date: '2025-07-01', regle: ECRITE, texte: CM, source: CM },
  ]),
  { id: 'ms_ceh_2025', profession: 'pédiatres', offreurs: ['ms'], membres: ['spec_pediatrie'], acte: 'Consultation de référence des pédiatres pour les enfants de 0 à 2 ans (CEH)', unite: '€',
    ancien: v(39, CM, 'pour les pédiatres et des enfants de 0 à 2 ans : CEH 39,00', 181), nouveau: v(40, CM, 'pour les pédiatres et des enfants de 0 à 2 ans : CEH 40,00', 185),
    date: '2025-07-01', regle: ECRITE, texte: CM, source: CM },
  { id: 'ms_apc_2024', profession: 'médecins spécialistes et généralistes', offreurs: ['ms', 'mg'], acte: 'Avis ponctuel de consultant (APC)', unite: '€',
    ancien: v(56.5, CM, 'Avis ponctuel de consultant au cabinet : APC 56,50', 172), nouveau: v(60, CM, 'Avis ponctuel de consultant APC \\(ou APV\\) hors gériatre, psychiatre ou neurologue 60,00', 182),
    date: '2024-12', regle: CM_DELAI, calculee: true, texte: CM, source: CM },
  ...[['2024', 47.5, 173, 54, 183, '2024-12', CM_DELAI, true], ['2025', 54, 183, 60, 186, '2025-07-01', ECRITE, false]].map(([an, a, pa, n, pn, date, regle, calculee]) => (
    { id: `coe_${an}`, profession: 'médecins généralistes et pédiatres', offreurs: ['mg', 'ms'], membres: ['mg_hors_mep', 'spec_pediatrie'], acte: 'Consultation des examens obligatoires de l’enfant donnant lieu à certificat (COE)', unite: '€',
      ancien: v(a, CM, `certificat : COE \\(prévue à l’article 14\\.9 de la NGAP\\) ${f2(a)}`, pa), nouveau: v(n, CM, `certificat : COE \\(prévue à l’article 14\\.9 de la NGAP\\) ${f2(n)}`, pn),
      date, regle, ...(calculee ? { calculee } : {}), texte: CM, source: CM })),
  { id: 'md_mdn_2026', profession: 'médecins généralistes et spécialistes', offreurs: ['mg', 'ms'], acte: 'Majoration de déplacement pour visite à domicile justifiée de nuit, de 20 h à minuit et de 6 h à 8 h (MDN)', unite: '€',
    ancien: v(38.5, CM, 'de 20H00 à 00H00 et de 06H00 à 08H00 : MDN 38,50', 179), nouveau: v(45, CM, 'de 20H00 à 00H00 et de 06H00 à 08H00 : MDN 45,00', 188),
    date: '2026-01-01', regle: PROGRAMMEE, texte: CM, source: CM },
  { id: 'md_mdd_2026', profession: 'médecins généralistes et spécialistes', offreurs: ['mg', 'ms'], acte: 'Majoration de déplacement pour visite à domicile justifiée le dimanche et les jours fériés (MDD)', unite: '€',
    ancien: v(22.6, CM, 'jour férié MDD \\(2\\) prévue à l’article 14\\.2 de la NGAP\\) 22,60', 179), nouveau: v(29.1, CM, 'jour férié MDD \\(2\\) prévue à l’article 14\\.2 de la NGAP\\) 29,10', 188),
    date: '2026-01-01', regle: PROGRAMMEE, texte: CM, source: CM },
  { id: 'ms_cnpsy_2022', profession: 'psychiatres, neuropsychiatres et neurologues', offreurs: ['ms'], membres: ['spec_psychiatrie'], acte: 'Consultation des psychiatres, neuropsychiatres et neurologues (CNPSY)', unite: '€',
    ancien: v(39, 'jo_medecins_avenant9', 'CNPSY\\) est portée « de 39 euros à 42,5 euros'), nouveau: v(42.5, 'jo_medecins_avenant9', 'CNPSY\\) est portée « de 39 euros à 42,5 euros'),
    date: '2022-04-01', regle: `premier jour du mois suivant l’expiration du délai de six mois suivant l’approbation (article 1-4 de l’avenant ; article L. 162-14-1-1 du code de la sécurité sociale) : date calculée`, calculee: true, texte: 'jo_medecins_avenant9', source: 'jo_medecins_avenant9' },
  { id: 'ms_apc_2022', profession: 'médecins spécialistes', offreurs: ['ms', 'mg'], acte: 'Avis ponctuel de consultant (APC)', unite: '€',
    ancien: v(50, 'jo_medecins_avenant6_annexe', 'consultation au cabinet : APC \\| 50,00'), nouveau: v(55, 'jo_medecins_avenant9', 'Sa valeur est portée à 55 euros, \\(tarif métropole\\)'),
    date: '2022-04-01', regle: 'premier jour du mois suivant l’expiration du délai de six mois suivant l’approbation : date calculée', calculee: true, texte: 'jo_medecins_avenant9', source: 'jo_medecins_avenant9', source_ancien: 'jo_medecins_avenant6_annexe' },
  { id: 'ms_mce_2022', profession: 'endocrinologues et internistes diabétologues', offreurs: ['ms'], membres: ['autres.ms'], acte: 'Majoration de consultation pour diabète compliqué ou endocrinopathie complexe (MCE)', unite: '€',
    ancien: v(16, 'jo_medecins_avenant6_annexe', 'compétents en diabétologie : MCE \\(prévue à l.article 15-4 de la NGAP\\) \\| 16,00'), nouveau: v(22, 'jo_medecins_avenant9', 'MCE, portée à 22 euros'),
    date: '2022-04-01', regle: 'premier jour du mois suivant l’expiration du délai de six mois suivant l’approbation : date calculée', calculee: true, texte: 'jo_medecins_avenant9', source: 'jo_medecins_avenant9', source_ancien: 'jo_medecins_avenant6_annexe' },
  // ---- Masseurs-kinésithérapeutes ----
  { id: 'mk_coef8_2021', profession: 'masseurs-kinésithérapeutes', offreurs: ['mk'], acte: 'Dix actes de rééducation du chapitre II (titre XIV de la NGAP), coefficient de la lettre-clé AMK ou AMC', unite: 'coefficient', lettre: 'AMK',
    ancien: v(7.6, 'jo_kines_avenant6', 'AMK ou AMC 7 à 7,6 au 1er juillet 2019 et à 8 au 1er juillet 2021'), nouveau: v(8, 'jo_kines_avenant6', 'AMK ou AMC 7 à 7,6 au 1er juillet 2019 et à 8 au 1er juillet 2021'),
    date: '2021-07-01', regle: 'date écrite dans le texte', texte: 'jo_kines_avenant6', source: 'jo_kines_avenant6' },
  { id: 'mk_coef85_2021', profession: 'masseurs-kinésithérapeutes', offreurs: ['mk'], acte: 'Huit actes de rééducation du chapitre II (titre XIV de la NGAP), coefficient de la lettre-clé AMK ou AMC', unite: 'coefficient', lettre: 'AMK',
    ancien: v(8.3, 'jo_kines_avenant6', 'AMK ou AMC 8 à 8,3 au 1er juillet 2019 et 8,5 au 1er juillet 2021'), nouveau: v(8.5, 'jo_kines_avenant6', 'AMK ou AMC 8 à 8,3 au 1er juillet 2019 et 8,5 au 1er juillet 2021'),
    date: '2021-07-01', regle: 'date écrite dans le texte', texte: 'jo_kines_avenant6', source: 'jo_kines_avenant6' },
  // ---- Infirmiers ----
  { id: 'ide_ifd_2024', profession: 'infirmiers', offreurs: ['ide'], acte: 'Indemnité forfaitaire de déplacement (IFD)', unite: '€',
    ancien: v(2.5, 'jo_infirmiers_avenant10', 'revalorisés de 10 %'), nouveau: v(2.75, 'jo_infirmiers_avenant10', 'IFD \\| 2,75'), ancienCalcule: 'nouveau tarif divisé par 1,10, l’avenant indiquant une revalorisation de 10 %',
    date: '2024-01', regle: `${DELAI} : mois calculé`, calculee: true, texte: 'jo_infirmiers_avenant10', source: 'jo_infirmiers_avenant10' },
  { id: 'ide_ami_amx_2026', profession: 'infirmiers', offreurs: ['ide'], acte: 'Actes infirmiers AMI et AMX (valeur de la lettre clé)', unite: '€', drom: 'outre-mer et Mayotte : 3,30 € → 3,51 €',
    ancien: v(3.15, 'jo_infirmiers_avenant11', 'AMI \\| 3,15 \\| 3,30 \\| AMX \\| 3,15 \\| 3,30'), nouveau: v(3.35, 'jo_infirmiers_avenant11', 'AMI \\| 3,35 \\| 3,51 \\| AMX \\| 3,35 \\| 3,51'),
    date: '2026-11', regle: `${DELAI}, après modification de la nomenclature : mois au plus tôt, calculé ; mesure programmée, texte publié`, calculee: true, auPlusTot: true,
    note: 'seconde étape prévue par le même avenant au 1er novembre 2027 (3,45 € en métropole), non retenue', texte: 'jo_infirmiers_avenant11', source: 'jo_infirmiers_avenant11' },
  // ---- Sages-femmes ----
  { id: 'sf_ccp_2024', profession: 'sages-femmes', offreurs: ['sage_femmes'], acte: 'Consultation de santé sexuelle, de contraception et de prévention (CCP)', unite: '€', drom: 'outre-mer : 57,00 €',
    ancien: v(46, 'jo_sages_femmes_avenant7', '« 46 euros » sont remplacés par les mots : « 47,50 euros »'), nouveau: v(47.5, 'jo_sages_femmes_avenant7', 'CCP \\| 47,50 \\| 57,00'),
    date: '2024-02', regle: `${DELAI} : mois calculé`, calculee: true, texte: 'jo_sages_femmes_avenant7', source: 'jo_sages_femmes_avenant7' },
  { id: 'sf_sfsp_2025', profession: 'sages-femmes', offreurs: ['sage_femmes'], acte: 'Actes en SF et en SP (valeur de la lettre-clé)', unite: '€',
    ancien: v(3.1, 'jo_sages_femmes_avenant7', 'Actes en SP \\| 3,10 \\| 3,10 \\| Actes en SF \\| 3,10'), nouveau: v(3.2, 'jo_sages_femmes_avenant7', '1er janvier 2025, les tarifs des actes en SP et en SF sont fixés comme suit : « Tarifs en euros \\| Départements métropolitains \\| Départements d.outre-mer \\| Actes en SP \\| 3,20'),
    date: '2025-01-01', regle: 'date écrite dans le texte', texte: 'jo_sages_femmes_avenant7', source: 'jo_sages_femmes_avenant7' },
  // ---- Orthoptistes (autres auxiliaires) ----
  ...[['18', '19,2', 18, 19.2, 'Rééducation d’une déficience visuelle, environ 30 min, plus de 16 ans'], ['12', '13,2', 12, 13.2, 'Rééducation d’une déficience visuelle, environ 30 min, 16 ans et moins'], ['5,8', '7', 5.8, 7, 'Traitement de l’amblyopie, par séance'], ['6,5', '7,7', 6.5, 7.7, 'Traitement du strabisme, par séance']].map(([a, b, x, y, acte], i) => ({
    id: `orthoptie_${i + 1}_2024`, profession: 'orthoptistes', offreurs: ['autres_ps'], membres: ['orthoptistes'], acte: `${acte} (coefficient de la lettre-clé AMY)`, unite: 'coefficient', lettre: 'AMY',
    ancien: v(x, 'jo_orthoptistes_avenant16', `passage de l.AMY ${a.replace(',', ',')} à ${b}`), nouveau: v(y, 'jo_orthoptistes_avenant16', `passage de l.AMY ${a} à ${b}`),
    date: '2024-01', regle: `${DELAI}, après modification de la nomenclature : mois au plus tôt, calculé`, calculee: true, auPlusTot: true, texte: 'jo_orthoptistes_avenant16', source: 'jo_orthoptistes_avenant16' })),
  // ---- Transports sanitaires ----
  ...[['vsl_forfait', 'VSL : forfait départemental, zone A (Île-de-France)', 13.85, 14.33, 'Forfait départemental zone A \\| 13,85', 'Forfait départemental zone A \\(IDF\\) \\| 14,33 €'],
    ['vsl_km', 'VSL : tarif kilométrique', 1.02, 1.07, 'Prise en charge \\| 15,58 \\| Tarif kilométrique \\| 1,02', 'Tarif kilométrique \\| 1,07 €'],
    ['amb_forfait', 'Ambulance : forfait départemental', 52.05, 52.41, 'Forfait départemental \\| 52,05', 'Forfait départemental \\| 52,41 €'],
    ['amb_pec', 'Ambulance : prise en charge', 65.05, 65.51, 'Prise en charge \\| 65,05', 'Prise en charge \\| 65,51 €'],
    ['amb_km', 'Ambulance : tarif kilométrique', 2.32, 2.44, 'Prise en charge \\| 65,05 \\| Tarif kilométrique \\| 2,32', 'Tarif kilométrique \\| 2,44 €']].map(([id, acte, x, y, ma, mn]) => ({
    id: `transports_${id}_2023`, profession: 'transporteurs sanitaires', offreurs: ['transports'], acte, unite: '€',
    ancien: v(x, 'jo_transports_avenant10', ma), nouveau: v(y, 'jo_transports_avenant11', mn),
    date: '2023-11', regle: 'au 1er novembre 2023 ou, si elle est postérieure, à l’expiration du délai de six mois suivant l’approbation (texte) : mois calculé', calculee: true,
    note: 'tarif des entreprises sans géolocalisation certifiée ; la revalorisation conditionnelle prévue au 1er janvier 2025 n’est pas retenue', texte: 'jo_transports_avenant11', source: 'jo_transports_avenant11', source_ancien: 'jo_transports_avenant10' })),
  // ---- Lettres clés des kinésithérapeutes et des orthophonistes (avenants de 2023) ----
  { id: 'mk_amk_2024', profession: 'masseurs-kinésithérapeutes', offreurs: ['mk'], acte: 'Actes de kinésithérapie AMK, AMC et AMS (valeur de la lettre clé)', unite: '€', drom: 'outre-mer et Mayotte : 2,36 € → 2,43 €',
    ancien: v(2.15, 'jo_kines_avenant3', 'AMS, AMK et AMC en les portant à 2,15 € en France métropolitaine et à 2,36 €'), nouveau: v(2.21, 'jo_kines_avenant7', 'AMK \\| 2,21€ \\| 2,43€ \\| AMC \\| 2,21€ \\| 2,43€ \\| AMS \\| 2,21€ \\| 2,43€'),
    date: '2024-02', regle: `${DELAI} : mois calculé`, calculee: true,
    note: 'ancien tarif fixé au 15 juillet 2012 (avenant n° 3) ; l’avenant n° 7 porte encore le télésoin (TMK) à 2,15 € en 2023 ; l’annexe de l’avenant n° 5 (2018), publiée en image, n’a pas pu être lue', texte: 'jo_kines_avenant7', source: 'jo_kines_avenant7', source_ancien: 'jo_kines_avenant3' },
  { id: 'orthophonie_amo_2024', profession: 'orthophonistes', offreurs: ['autres_ps'], membres: ['orthophonistes'], acte: 'Actes d’orthophonie AMO (valeur de la lettre clé)', unite: '€', drom: 'outre-mer : 2,62 € → 2,72 €',
    ancien: v(2.5, 'jo_orthophonistes_avenant16', 'AMO 2,50 2,62'), nouveau: v(2.6, 'jo_orthophonistes_avenant20', 'AMO \\| 2,60 \\| 2,72'),
    date: '2024-02', regle: `${DELAI} : mois calculé`, calculee: true,
    note: 'ancien tarif de l’annexe I de l’avenant n° 16 (2017) ; les avenants n° 18 et 19 ne figurent pas dans le stock du Journal officiel', texte: 'jo_orthophonistes_avenant20', source: 'jo_orthophonistes_avenant20', source_ancien: 'jo_orthophonistes_avenant16' },
  // ---- Chirurgiens-dentistes (convention de 2023 : annexe I, annexe II à tarifs datés, annexe V) ----
  { id: 'cd_bdc_2025', profession: 'chirurgiens-dentistes', offreurs: ['dentistes'], acte: 'Examen de prévention bucco-dentaire de 3 à 24 ans et des femmes enceintes, examen simple (BDC)', unite: '€',
    ancien: v(30, CD, 'Examen simple \\(BDC\\) 30 €', 94), nouveau: v(40, CD, 'Examen simple \\(BDC\\) 40 €', 95),
    date: '2025-01-01', regle: 'date écrite dans le texte', texte: CD, source: CD },
  { id: 'cd_hbfd008_2025', profession: 'chirurgiens-dentistes', offreurs: ['dentistes'], acte: 'Exérèse de la pulpe vivante d’une molaire permanente (HBFD008)', unite: '€',
    ancien: v(100, CD, 'HBFD008 Exérèse de la pulpe vivante d’une molaire permanente 1 0 1,079 100,00', 102), nouveau: v(104, CD, 'HBFD008 Exérèse de la pulpe vivante d’une molaire permanente 1 0 1,079 100,00 100,00 104,00', 102),
    date: '2025-01-01', regle: 'date écrite dans le texte (colonne du tableau)', texte: CD, source: CD },
  { id: 'cd_hbfd006_2026', profession: 'chirurgiens-dentistes', offreurs: ['dentistes'], acte: 'Biopulpotomie d’une dent temporaire (HBFD006)', unite: '€',
    ancien: v(23.92, CD, 'HBFD006 Exérèse de la pulpe camérale \\[Biopulpotomie\\] d.une dent temporaire 1 0 1,079 23,00 23,00 23,92', 102), nouveau: v(36, CD, 'HBFD006 Exérèse de la pulpe camérale \\[Biopulpotomie\\] d.une dent temporaire 1 0 1,079 23,00 23,00 23,92 36,00', 102),
    date: '2026-01-01', regle: 'date écrite dans le texte (colonne du tableau) ; mesure programmée, texte publié', texte: CD, source: CD },
  ...[['hbld634', 'couronne céramométallique sur une incisive, une canine ou une première prémolaire (HBLD634)', 500, 515], ['hbld350', 'couronne monolithique en zircone sur une dent autre qu’une molaire (HBLD350)', 440, 453.2]].map(([code, acte, a, n]) => (
    { id: `cd_${code}_2026`, profession: 'chirurgiens-dentistes', offreurs: ['dentistes'], acte: `Honoraire limite de facturation : ${acte}`, unite: '€',
      ancien: v(a, CD, `${code.toUpperCase()} ${f2(a)}`, 151), nouveau: v(n, CD, `${code.toUpperCase()} ${f2(a)} ${f2(n)}`, 151),
      date: '2026-01-01', regle: 'date écrite dans le texte (colonne du tableau) ; mesure programmée, texte publié', note: 'plafond d’honoraires des actes à entente directe limitée (annexe V)', texte: CD, source: CD })),
  // ---- Pharmacies (programmé, texte publié) ----
  { id: 'pharma_hd_age_2026', profession: 'pharmaciens titulaires d’officine', offreurs: ['pharmacies'], acte: 'Honoraire à l’ordonnance pour les enfants de moins de 3 ans et les patients de plus de 70 ans (TTC)', unite: '€', drom: 'outre-mer : majoré selon le département',
    ancien: v(1.58, 'jo_pharmaciens_avenant1', 'Métropole : 1,58 € - Réunion : 2 € - Martinique/Guadeloupe : 2,09 €'), nouveau: v(1.68, 'jo_pharmaciens_avenant1', 'Métropole : 1,58 € - Réunion : 2 € - Martinique/Guadeloupe : 2,09 € - Guyane ; 2,12 € - Mayotte : 2,15 € A compter du 1er janvier 2026 : - Métropole : 1,68 €'),
    date: '2026-01-01', regle: 'date écrite dans le texte ; mesure programmée, texte publié', texte: 'jo_pharmaciens_avenant1', source: 'jo_pharmaciens_avenant1' },
];

// Texte normalisé d'un extrait (même règle que le test).
export function normaliser(t) {
  return t.replace(/\s*\|\s*/g, ' | ').replace(/\s+/g, ' ');
}

const fmt = x => String(x).replace('.', ',');

export function construire() {
  const lire = f => normaliser(fs.readFileSync(path.join(RACINE, f), 'utf8'));
  const mesures = MESURES.map(m => {
    for (const k of ['ancien', 'nouveau']) {
      const x = m[k], t = TEXTES[x.texte];
      if (!new RegExp(x.motif).test(lire(t.extrait))) throw new Error(`${m.id}.${k} : passage introuvable dans ${t.extrait}`);
    }
    const texte = TEXTES[m.texte] ? TEXTES[m.texte].intitule : m.texte;
    const annee = +m.date.slice(0, 4);
    const ref = k => `${TEXTES[m[k].texte].intitule} ; extrait ${TEXTES[m[k].texte].extrait}${m[k].page ? `, page ${m[k].page} du PDF` : ''}`;
    const calc = k => m[`${k}Calcule`] ? `${m[`${k}Calcule`]}, ` : '';
    const methode = [m.ancienCalcule && `Ancien tarif : ${m.ancienCalcule}.`, m.nouveauCalcule && `Nouveau tarif : ${m.nouveauCalcule}.`].filter(Boolean).join(' ');
    return {
      id: m.id, profession: m.profession, offreurs: m.offreurs, ...(m.membres ? { membres: m.membres } : {}), acte: m.acte, date_effet: m.date,
      date_regle: m.regle, ...(m.calculee ? { date_calculee: true } : {}), ...(m.auPlusTot ? { au_plus_tot: true } : {}),
      texte, ...(m.drom ? { drom: m.drom } : {}), ...(m.note ? { note: m.note } : {}),
      tarif: {
        valeurs: { ancien: m.ancien.valeur, nouveau: m.nouveau.valeur }, unite: m.unite, ...(m.lettre ? { lettre: m.lettre } : {}),
        annee, statut: m.ancienCalcule || m.nouveauCalcule ? 'calcule' : 'officiel', source: m.source, ...(m.source_ancien ? { source_ancien: m.source_ancien } : {}),
        reference: `Nouveau tarif (${fmt(m.nouveau.valeur)}) : ${calc('nouveau')}${ref('nouveau')}. Ancien tarif (${fmt(m.ancien.valeur)}) : ${calc('ancien')}${ref('ancien')}. Tarif de la métropole.`,
        date_controle: DATE_CONTROLE,
        ...(methode ? { methode } : {}),
      },
    };
  });
  return {
    description: 'Principales revalorisations tarifaires des professions libérales conventionnées, des transports sanitaires et des pharmacies (version 0.67.0) : une mesure par acte ou forfait, avec les offreurs du diagramme concernés, l’ancien et le nouveau tarif (métropole), la date d’effet (écrite dans le texte, ou calculée selon sa règle, au mois près) et le texte qui la fixe. Liste non exhaustive : seules les mesures dont les deux tarifs se lisent dans un document public conservé dans sources/ sont retenues. Écrit par outils/importer-revalorisations.mjs.',
    mesures,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const d = construire();
  if (process.argv.includes('--ecrire')) {
    fs.writeFileSync(path.join(RACINE, SORTIE), versTexte(d));
    console.log(`${SORTIE} écrit : ${d.mesures.length} mesures.`);
  } else console.log(`${d.mesures.length} mesures contrôlées (rien n’est écrit ; --ecrire pour écrire).`);
}
