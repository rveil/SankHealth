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
// rapport de la Commission des comptes de la sécurité sociale d'octobre 2024
// (p. 74) pour la consultation des généralistes, dont les annexes tarifaires
// du règlement arbitral de 2023 et de la convention de 2024 ne sont publiées
// qu'en image au Journal officiel.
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
  ccss_2024_10: { extrait: 'sources/ccss/ccss-2024-10-p74-revalorisations-extrait.txt', intitule: 'Commission des comptes de la sécurité sociale, rapport d’octobre 2024, p. 74 du PDF', publication: null },
};

const DELAI = 'à l’expiration du délai de six mois suivant l’approbation (article L. 162-14-1-1 du code de la sécurité sociale)';
const v = (valeur, texte, motif) => ({ valeur, texte, motif });

// date : AAAA-MM-JJ ou AAAA-MM (au mois près) ; regle : comment elle est obtenue.
export const MESURES = [
  // ---- Médecins ----
  { id: 'mg_g_2023', profession: 'médecins généralistes', offreurs: ['mg'], acte: 'Consultation de référence du généraliste (G)', unite: '€',
    ancien: v(25, 'ccss_2024_10', 'consultation de base de 25 € à 26,5 € le 1er novembre ?2023'), nouveau: v(26.5, 'ccss_2024_10', 'consultation de base de 25 € à 26,5 € le 1er novembre ?2023'),
    date: '2023-11-01', regle: 'date écrite dans la source', texte: 'Règlement arbitral approuvé par arrêté du 28 avril 2023 (JO du 30 avril 2023) ; tarif cité par la Commission des comptes de la sécurité sociale, l’annexe du règlement n’étant publiée qu’en image au Journal officiel', source: 'ccss_2024_10' },
  { id: 'mg_g_2024', profession: 'médecins généralistes', offreurs: ['mg'], acte: 'Consultation de référence du généraliste (G)', unite: '€',
    ancien: v(26.5, 'ccss_2024_10', 'consultation de base de 25 € à 26,5 €'), nouveau: v(30, 'ccss_2024_10', 'entreront en vigueur en décembre \\(passage à 30 €\\)'),
    date: '2024-12', regle: 'mois écrit dans la source (décembre 2024)', texte: 'Convention médicale du 4 juin 2024 approuvée par arrêté du 20 juin 2024 (JO du 21 juin 2024) ; tarif cité par la Commission des comptes de la sécurité sociale, l’annexe de la convention n’étant publiée qu’en image au Journal officiel', source: 'ccss_2024_10' },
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
    const ref = k => `${TEXTES[m[k].texte].intitule} ; extrait ${TEXTES[m[k].texte].extrait}`;
    return {
      id: m.id, profession: m.profession, offreurs: m.offreurs, ...(m.membres ? { membres: m.membres } : {}), acte: m.acte, date_effet: m.date,
      date_regle: m.regle, ...(m.calculee ? { date_calculee: true } : {}), ...(m.auPlusTot ? { au_plus_tot: true } : {}),
      texte, ...(m.drom ? { drom: m.drom } : {}), ...(m.note ? { note: m.note } : {}),
      tarif: {
        valeurs: { ancien: m.ancien.valeur, nouveau: m.nouveau.valeur }, unite: m.unite, ...(m.lettre ? { lettre: m.lettre } : {}),
        annee, statut: m.ancienCalcule ? 'calcule' : 'officiel', source: m.source, ...(m.source_ancien ? { source_ancien: m.source_ancien } : {}),
        reference: `Nouveau tarif (${fmt(m.nouveau.valeur)}) : ${ref('nouveau')}. Ancien tarif (${fmt(m.ancien.valeur)}) : ${m.ancienCalcule ? m.ancienCalcule + ', ' : ''}${ref('ancien')}. Tarif de la métropole.`,
        date_controle: DATE_CONTROLE,
        ...(m.ancienCalcule ? { methode: `Ancien tarif : ${m.ancienCalcule}.` } : {}),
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
