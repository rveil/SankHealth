// Infirmiers en pratique avancée (IPA) libéraux : sous-bloc « IPA libérales »
// de l'offreur « Infirmiers (IDE) » (zoom), décision de l'auteur du
// 19 décembre 2026 (recherche : docs/recherche/ipa-asalee.md).
//
// Source : Open DAMIR, natures de prestation 3130 « PRATIQUE AVANCEE INFIRMIER
// PAI » et 3129 « PRATIQUE AVANCEE INFIRMIER MIP », par année de traitement
// (extrait sources/open-damir/ipa-2021-2025.tsv, écrit par
// sources/open-damir/ipa.py).
//
// Règles (estimées) :
//   - champ du sous-bloc : forfaits exécutés par un infirmier en cabinet de
//     ville (groupe d'établissement « ville », catégorie d'exécutant 6). Les
//     forfaits facturés par les centres de santé restent dans les blocs des
//     centres de santé (l'offreur IDE en est déjà diminué) et ceux des
//     établissements dans les soins hospitaliers : montants signalés dans la
//     méthode, jamais ajoutés au sous-bloc ;
//   - montant : dépense d'Open DAMIR de l'année de traitement (et non de
//     l'année de soins), prélevée sur l'offreur ; « Autres soins infirmiers »
//     reçoit le reste, financeur par financeur (règle « montants » de
//     src/niveaux.js) ;
//   - financement : la Sécurité sociale paie le remboursement mesuré
//     (Assurance maladie et complémentaire santé solidaire) ; l'État suit sa
//     part dans l'offreur ; complémentaires et ménages paient le reste, au
//     prorata de leur financement de l'offreur.
//
// `node outils/importer-ipa.mjs` affiche les montants ; `--ecrire` écrit le
// groupe « ide » de detail_offreurs dans data/consommation.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const EXTRAIT = 'sources/open-damir/ipa-2021-2025.tsv';
export const ANNEES = [2021, 2022, 2023, 2024, 2025];
export const DATE_CONTROLE = '2026-12-13'; // consultation d'Open DAMIR (fichiers mensuels lus le 13 décembre 2026)
export const OFFREUR = 'ide';
export const MEMBRE = 'ipa';
const NB = '\u00a0';
const r6 = x => Math.round(x * 1e6) / 1e6;
const mEuros = x => (x / 1e6).toFixed(1).replace('.', ',') + NB + 'M€';
const pctTexte = x => (100 * x).toFixed(1).replace('.', ',') + NB + '%';
// typographie française : espace insécable avant « : » et « ; », dans les guillemets
const typo = t => t.replace(/ ([:;?!])/g, NB + '$1').replace(/« /g, '«' + NB).replace(/ »/g, NB + '»');

// Lecture de l'extrait : par année, cabinets (dépense, remboursement de la
// Sécurité sociale, base), centres de santé et établissements (dépense), en euros.
export function lireExtrait(texte = fs.readFileSync(path.join(RACINE, EXTRAIT), 'utf8')) {
  const lignes = texte.trim().split('\n');
  const tete = lignes[0].split('\t');
  const res = Object.fromEntries(ANNEES.map(a => [a, { depense: 0, ss: 0, base: 0, quantite: 0, centres: 0, etablissements: 0 }]));
  for (const l of lignes.slice(1)) {
    const r = Object.fromEntries(l.split('\t').map((v, i) => [tete[i], v]));
    const x = res[+r.annee_traitement];
    if (!x) continue;
    const dep = +r.depense;
    if (r.groupe_ete === 'ville' && r.PSE_ACT_CAT === '6') {
      x.depense += dep; x.ss += +r.rembourse_amo + +r.rembourse_c2s; x.base += +r.base; x.quantite += +r.quantite;
    } else if (r.groupe_ete === 'cds') x.centres += dep;
    else if (r.groupe_ete === 'autre') x.etablissements += dep;
  }
  return res;
}

// Financement du membre (Md€ par financeur détaillé) pour une année, à partir
// des mesures (euros) et du financement de l'offreur (Md€).
export function financementAnnee(x, fp) {
  const D = x.depense / 1e9, ss = x.ss / 1e9;
  const tot = Object.values(fp).reduce((s, v) => s + v, 0);
  const etat = D * (fp.etat || 0) / tot;
  const reste = D - ss - etat;
  const payeurs = (fp.amc || 0) + (fp.menages || 0);
  return {
    amo: r6(ss), etat: r6(etat),
    amc: r6(payeurs ? reste * fp.amc / payeurs : 0),
    menages: r6(payeurs ? reste * fp.menages / payeurs : 0),
  };
}

export function construire(consommation, mesures = lireExtrait()) {
  const o = consommation.offreurs.find(x => x.id === OFFREUR);
  const par_annee = {};
  for (const a of ANNEES) par_annee[a] = financementAnnee(mesures[a], o.financement.par_annee[a]);
  const der = ANNEES[ANNEES.length - 1], m = mesures[der];
  const serie = cle => ANNEES.map(a => `${a} : ${mEuros(mesures[a][cle])}`).join(' ; ');
  return {
    offreur: OFFREUR, nature: 'categories', libelle: 'pratique avancée isolée (Open DAMIR)', regle: 'montants',
    libelle_autres: 'Autres soins infirmiers', court_autres: 'Autres soins infirmiers',
    // mention de la série dans l'onglet « Évolution » de la fiche (src/evolution.js, mentionSerie)
    serie: 'Série Open DAMIR (Assurance Maladie), année de traitement',
    membres: [{
      id: MEMBRE, libelle: 'IPA libérales', court: 'IPA libérales',
      financement: {
        par_annee, unite: 'Md€', annee: null, statut: 'estime', source: 'open_damir',
        reference: typo(`Open DAMIR, natures de prestation 3130 « PRATIQUE AVANCEE INFIRMIER PAI » et 3129 « PRATIQUE AVANCEE INFIRMIER MIP », exécutant infirmier en cabinet de ville, années de traitement ${ANNEES[0]} à ${der}. Extrait conservé dans ${EXTRAIT} (script sources/open-damir/ipa.py) ; import : outils/importer-ipa.mjs.`),
        date_controle: DATE_CONTROLE,
        methode: typo(`Dépense des forfaits de pratique avancée exécutés par un infirmier en cabinet de ville (Open DAMIR, natures PAI et MIP), remboursements traités dans l’année, toutes années de soins : ${serie('depense')}. Ce montant est prélevé sur « Infirmiers (IDE) » ; « Autres soins infirmiers » reçoit le reste, financeur par financeur. Écart de champ, affiché et non corrigé : année de traitement au lieu de l’année de soins, dépense d’Open DAMIR au lieu de la consommation des comptes de la santé, dont le classement des forfaits n’est pas publié. La Sécurité sociale paie le remboursement mesuré dans Open DAMIR, Assurance maladie et complémentaire santé solidaire (${pctTexte(m.ss / m.depense)} de la dépense en ${der}) ; l’État suit sa part dans l’offreur ; complémentaires et ménages paient le reste, au prorata de leur financement de l’offreur. Hors du sous-bloc : les forfaits facturés par les centres de santé, compris dans les blocs des centres (${serie('centres')}), et ceux facturés par les établissements de santé, compris dans les soins hospitaliers (${serie('etablissements')}). Les IPA salariées et les actes infirmiers ordinaires facturés par des IPA ne sont pas isolables.`),
      },
    }],
  };
}

// Place le groupe dans detail_offreurs (après les médecins spécialistes).
export function appliquer(consommation) {
  const g = construire(consommation);
  const liste = (consommation.detail_offreurs || []).filter(x => x.offreur !== OFFREUR);
  const i = liste.findIndex(x => x.offreur === 'ms');
  liste.splice(i >= 0 ? i + 1 : liste.length, 0, g);
  consommation.detail_offreurs = liste;
  return g;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const f = path.join(RACINE, 'data/consommation.json');
  const texte = fs.readFileSync(f, 'utf8');
  const C = JSON.parse(texte);
  const g = appliquer(C);
  const mes = lireExtrait();
  for (const a of ANNEES) console.log(a, mEuros(mes[a].depense), 'SS', pctTexte(mes[a].ss / mes[a].depense), JSON.stringify(g.membres[0].financement.par_annee[a]));
  const nouveau = versTexte(C);
  if (process.argv.includes('--ecrire')) {
    if (nouveau !== texte) fs.writeFileSync(f, nouveau);
    console.log(nouveau !== texte ? 'data/consommation.json mis à jour' : 'Rien à écrire');
  } else console.log(nouveau !== texte ? 'À mettre à jour : data/consommation.json (relancer avec --ecrire)' : 'Données identiques');
}
