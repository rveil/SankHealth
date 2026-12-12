// Contexte des tuiles du bandeau (lot 6, version 0.47.0) : ligne « part du PIB
// · par habitant » sous la CSBM, l'ONDAM et la DCSi ; contenu chiffré des
// fenêtres « i » (schéma d'emboîtement des trois agrégats, graphiques de
// contexte). Aucun montant n'est écrit ici : tout est lu dans data/ (agrégats,
// consommation, perspective, contexte) ou dans la vue ONDAM du modèle.
//
// Module sans dépendance au navigateur (testé sous Node).

import { ratios } from './perspective.js';
import { provenance, combiner } from './statut.js';
import { fmt, fmtEuros } from './format.js';
import { PANNEAUX_INFO } from './etat.js';
import { racines, montantGroupe, montantsParGrandPoste, patientsGroupe } from './pathologies.js';

const ESPACE = '\u00a0';
export const PREFIXE_INFO = 'info-';
export { PANNEAUX_INFO };
// Tuile d'une fenêtre « i » (« info-csbm » → « csbm »), ou null.
export const tuileDuPanneau = p => (PANNEAUX_INFO.includes(p) ? p.slice(PREFIXE_INFO.length) : null);
export const AGREGATS = ['csbm', 'ondam', 'dcsi'];

// Part en %, une décimale (« 8,6 % ») ; valeur déjà en points.
export const points = (v, d = 1) => v.toFixed(d).replace('.', ',') + ESPACE + '%';
const signe = v => (v > 0 ? '+' : v < 0 ? '−' : '');
// Solde en Md€, une décimale, signé (« +2,6 Md€ », « −4,0 Md€ »).
export const solde = v => signe(Math.round(v * 10) / 10) + Math.abs(v).toFixed(1).replace('.', ',') + ESPACE + 'Md€';

// ---- Ligne de contexte d'une tuile d'agrégat ----------------------------------

// Part du PIB et montant par habitant de l'agrégat (CSBM, ONDAM, DCSi) pour
// l'année, avec le statut le moins bon des composantes ; null sans PIB ou
// sans population.
export function ligneContexte(modele, donnees, agregat, annee) {
  const Y = modele.YEARS[annee];
  if (!Y || !AGREGATS.includes(agregat) || !Y.enr[agregat]) return null;
  const r = ratios(donnees, agregat, { valeur: Y[agregat], prov: provenance(Y.enr[agregat]) }, annee, { agregat: true });
  if (!r.partPib || !r.parHabitant) return null;
  const provisoire = !!(r.partPib.provisoire || r.parHabitant.provisoire || Y.provisoire);
  const prov = combiner(r.partPib.prov, r.parHabitant.prov);
  const pib = 100 * r.partPib.valeur;
  return {
    partPib: pib, parHabitant: r.parHabitant.valeur, statut: prov.statut, provisoire,
    texte: `${points(pib)} du PIB · ${fmtEuros(r.parHabitant.valeur)}/hab.`,
    pib: `${points(pib)} du PIB`, habitant: `${fmtEuros(r.parHabitant.valeur)}/hab.`,
    titre: `${points(pib)} du produit intérieur brut ${annee} (Insee) et ${fmtEuros(r.parHabitant.valeur)} par habitant au 1er janvier (Insee) ; calculé${provisoire ? ', avec des données provisoires' : ''}`,
    sources: [donnees.perspective.pib.source, donnees.perspective.population.source],
  };
}

// ---- Évolution de l'ONDAM : entre constats, et taux officiel ----------------------

// Taux d'évolution de l'ONDAM pour l'année (version 0.47.2) : rapport des deux constats
// affichés (calculé) et taux officiel de la Commission des comptes, calculé sur la base
// de l'année, c'est-à-dire à périmètre constant (agregats.json, ondam_evolution). Les
// deux diffèrent des changements de périmètre de l'objectif. null sans année précédente.
const pourcent = v => signe(Math.round(v * 1000) / 10) + Math.abs(100 * v).toFixed(1).replace('.', ',') + ESPACE + '%';
export function evolutionOndam(donnees, annee) {
  const A = donnees.agregats.annees, y = A[annee], prec = A[String(+annee - 1)];
  if (!y || !prec || !y.ondam_evolution) return null;
  const constats = y.ondam.valeur / prec.ondam.valeur - 1, officiel = y.ondam_evolution.valeur;
  return {
    annee: +annee, precedente: +annee - 1, constats, officiel,
    texte: `${pourcent(constats)} entre constats`,
    officielTexte: `taux officiel (Commission des comptes, à périmètre constant) : ${pourcent(officiel)}`,
    titre: `Évolution entre les constats ${+annee - 1} et ${annee} de l’ONDAM réalisé (calculé), qui ne neutralise pas les changements de périmètre de l’objectif ; taux officiel de la Commission des comptes de la sécurité sociale, calculé sur la base de l’année (périmètre constant) : ${pourcent(officiel)}`,
    statut: 'calcule', statutOfficiel: provenance(y.ondam_evolution).statut,
    sources: [y.ondam_evolution.source],
  };
}

// ---- Schéma d'emboîtement : CSBM, ONDAM et DCSi ----------------------------------

const somme = o => Object.values(o || {}).reduce((s, v) => s + v, 0);

// Segments des trois barres, à la même échelle, alignés sur leur partie commune.
// - DCSi : CSBM, puis les postes hors CSBM (soins de longue durée, prévention,
//   gouvernance ; comptes de la santé) ;
// - CSBM : part mesurée dans l'ONDAM (postes de la vue ONDAM mesurés par la
//   CSBM), Sécurité sociale et État hors ONDAM, complémentaires, ménages ;
// - ONDAM : la même partie commune, puis sa part hors CSBM (médico-social ;
//   soins de ville et établissements hors CSBM, FIR, autres prises en charge),
//   placée sous les postes hors CSBM de la DCSi, et les indemnités
//   journalières, hors DCSi.
// Chaque barre égale son agrégat publié ; rien n'est réparti ni absorbé.
export function emboitement(modele, donnees, annee) {
  const Y = modele.YEARS[annee];
  if (!Y) return null;
  const C = donnees.consommation, A = donnees.agregats.annees[annee];
  const g = modele.buildGraph(+annee, { perimetre: 'ondam' });
  const assiette = Object.fromEntries(C.ondam.postes.map(p => [p.id, p.assiette]));
  const noeuds = Object.values(g.nodes);
  // CSBM financée par la Sécurité sociale au-delà du sous-objectif (déficit hospitalier et autres écarts)
  const depasse = noeuds.filter(n => n.col === 0 && n.kind === 'ecart').reduce((s, n) => s + n.value, 0);
  const fc = A.financement_csbm.valeurs;
  // part de l'ONDAM versée aux postes mesurés par la CSBM (plafonnés au sous-objectif).
  // Depuis la version 0.47.2, bornée à la CSBM financée par la Sécurité sociale dans le
  // sous-objectif (financement f110 moins le dépassement) : dans la vue ONDAM, le poste
  // des structures d'exercice coordonné prend les montants dus des accords des maisons
  // de santé et des CPTS, en partie hors CSBM ; cet excédent passe à la part hors CSBM.
  const postes = noeuds.filter(n => n.col === 1 && assiette[n.id] === 'regroupement').reduce((s, n) => s + n.value, 0);
  const commun = Math.min(postes, fc.amo - depasse);
  const accords = postes - commun;
  const ij = g.nodes.ij ? g.nodes.ij.value : 0;
  const mediso = g.nodes.mediso ? g.nodes.mediso.value : 0;
  const ondamHors = Y.ondam - commun - ij - mediso;
  const secuEtat = fc.amo + (fc.etat || 0);
  const horsCsbm = Object.fromEntries(C.postes_hors_csbm.filter(p => p.financement && (p.perimetres || []).includes('dcsi'))
    .map(p => [p.id, { libelle: p.libelle, valeur: somme(p.financement.par_annee[annee]), prov: provenance(p.financement) }]));
  const seg = (id, libelle, valeur, debut, classe, prov, extra = {}) => ({ id, libelle, valeur, debut, classe, prov, ...extra });
  const pAgr = provenance(A.csbm), pOndam = combiner(provenance(A.ondam), provenance(A.ondam_sous_objectifs));
  const pCalc = { statut: 'calcule', controle: null };
  let x = Y.csbm;
  const dcsi = [seg('csbm', 'CSBM', Y.csbm, 0, 'csbm', pAgr)];
  for (const [id, h] of Object.entries(horsCsbm)) { dcsi.push(seg(id, h.libelle, h.valeur, x, 'hors-csbm', h.prov)); x += h.valeur; }
  const csbm = [
    seg('commun', 'Sécurité sociale, dans l’ONDAM', commun, 0, 'commun', pCalc),
    seg('secu_hors', 'Sécurité sociale et État, hors ONDAM', secuEtat - commun, commun, 'secu-hors', pCalc, { dont: depasse > 1e-9 ? { libelle: 'dont déficit hospitalier et autres écarts', valeur: depasse } : null }),
    seg('amc', 'Organismes complémentaires', fc.amc, secuEtat, 'amc', provenance(A.financement_csbm)),
    seg('menages', 'Ménages (reste à charge)', fc.menages, secuEtat + fc.amc, 'menages', provenance(A.financement_csbm)),
  ];
  const ondam = [
    seg('commun', 'Postes mesurés par la CSBM', commun, 0, 'commun', pCalc),
    seg('mediso', 'Médico-social', mediso, Y.csbm, 'ondam-hors', pOndam),
    seg('ondam_hors', 'Ville et établissements hors CSBM, FIR, autres', ondamHors, Y.csbm + mediso, 'ondam-hors', pCalc, { dont: accords > 1e-9 ? { libelle: 'dont accords des maisons de santé et des CPTS hors CSBM', valeur: accords } : null }),
    seg('ij', 'Indemnités journalières', ij, Y.dcsi, 'ij', provenance(A.ij)),
  ];
  const barres = [
    { id: 'dcsi', libelle: 'DCSi', total: Y.dcsi, segments: dcsi },
    { id: 'csbm', libelle: 'CSBM', total: Y.csbm, segments: csbm },
    { id: 'ondam', libelle: 'ONDAM', total: Y.ondam, segments: ondam },
  ];
  const fin = Math.max(...barres.flatMap(b => b.segments.map(s => s.debut + s.valeur)));
  return {
    annee: +annee, barres, echelle: fin, commun, depasse, accords, provisoire: !!Y.provisoire,
    repere: { csbm: Y.csbm, dcsi: Y.dcsi },
    sources: ['drees_cns', A.ondam.source, A.ondam_sous_objectifs.source, A.ij.source].filter((s, i, t) => s && t.indexOf(s) === i),
  };
}

// ---- Graphique de la CSBM : financement de 2021 à la dernière année -------------

export const FINANCEURS_CSBM = [
  { id: 'amo', libelle: 'Sécurité sociale' },
  { id: 'etat', libelle: 'État et collectivités' },
  { id: 'amc', libelle: 'Organismes complémentaires' },
  { id: 'menages', libelle: 'Ménages (reste à charge)' },
];
export function serieCsbm(modele, donnees) {
  const annees = Object.keys(donnees.agregats.annees);
  return {
    financeurs: FINANCEURS_CSBM,
    lignes: annees.map(a => {
      const A = donnees.agregats.annees[a], v = A.financement_csbm.valeurs;
      return { annee: +a, valeurs: Object.fromEntries(FINANCEURS_CSBM.map(f => [f.id, v[f.id] || 0])), total: A.csbm.valeur, racPart: v.menages / A.csbm.valeur, provisoire: !!(modele.YEARS[a] && modele.YEARS[a].provisoire) };
    }),
    prov: combiner(...annees.map(a => provenance(donnees.agregats.annees[a].financement_csbm))),
    sources: ['drees_cns'],
  };
}

// ---- Treemap des dépenses publiques par fonction ------------------------------

// Mise en page « squarified » (Bruls, Huizing, van Wijk) dans un rectangle
// largeur × hauteur ; surfaces proportionnelles aux valeurs.
export function squarifier(elements, largeur, hauteur) {
  // une valeur nulle ou négative n'a pas de surface : la mise en page (division
  // par la surface d'une rangée) donnerait NaN ; sa tuile est ramenée à un point
  const surfaceNulle = elements.filter(e => !(e.valeur > 0)).map(e => ({ ...e, x: largeur, y: hauteur, w: 0, h: 0 }));
  const positifs = elements.filter(e => e.valeur > 0);
  const total = positifs.reduce((s, e) => s + e.valeur, 0);
  if (!total) return surfaceNulle;
  const k = largeur * hauteur / total;
  const sortie = [];
  // un élément marqué « dernier » (tuile « Autres ») est posé en fin de lecture, en bas à droite
  let reste = positifs.sort((a, b) => (a.dernier ? 1 : 0) - (b.dernier ? 1 : 0) || b.valeur - a.valeur);
  let x = 0, y = 0, w = largeur, h = hauteur;
  const pire = (rangee, cote) => {
    const s = rangee.reduce((t, e) => t + e.valeur * k, 0);
    return Math.max(...rangee.map(e => Math.max(cote * cote * e.valeur * k / (s * s), s * s / (cote * cote * e.valeur * k))));
  };
  while (reste.length) {
    const cote = Math.min(w, h);
    const rangee = [reste[0]];
    let i = 1;
    while (i < reste.length && pire([...rangee, reste[i]], cote) <= pire(rangee, cote)) rangee.push(reste[i++]);
    reste = reste.slice(i);
    const s = rangee.reduce((t, e) => t + e.valeur * k, 0);
    if (w >= h) {
      const cw = s / h; let yy = y;
      for (const e of rangee) { const eh = e.valeur * k / cw; sortie.push({ ...e, x, y: yy, w: cw, h: eh }); yy += eh; }
      x += cw; w -= cw;
    } else {
      const ch = s / w; let xx = x;
      for (const e of rangee) { const ew = e.valeur * k / ch; sortie.push({ ...e, x: xx, y, w: ew, h: ch }); xx += ew; }
      y += ch; h -= ch;
    }
  }
  return sortie.concat(surfaceNulle);
}

export function depensesPubliques(modele, donnees, annee) {
  const X = donnees.contexte && donnees.contexte.cofog;
  if (!X) return null;
  const enr = X.depenses, ans = Object.keys(enr.par_annee);
  const a = ans.includes(String(annee)) ? String(annee) : ans[ans.length - 1];
  const v = enr.par_annee[a];
  const Y = modele.YEARS[a];
  return {
    annee: +a, decalee: a !== String(annee), total: v.total, provisoire: (enr.provisoires || []).includes(a),
    fonctions: X.fonctions.map(f => ({ ...f, valeur: v[f.id], part: v[f.id] / v.total })),
    // niveau 2 de la santé et de la protection sociale (version 0.49.0), s'il est publié pour l'année
    sousFonctions: X.depenses_niveau2 && X.depenses_niveau2.par_annee[a]
      ? X.sous_fonctions.map(f => ({ ...f, valeur: X.depenses_niveau2.par_annee[a][f.id], part: X.depenses_niveau2.par_annee[a][f.id] / v.total }))
      : [],
    sante: v.GF07, ondam: Y ? Y.ondam : null, prov: X.depenses_niveau2 ? combiner(provenance(enr), provenance(X.depenses_niveau2)) : provenance(enr),
    sources: [enr.source, Y ? donnees.agregats.annees[a].ondam.source : null].filter(Boolean),
  };
}

// ---- Comparaison internationale de la DCSi ------------------------------------

// Pays montrés : la France, l'Union européenne et six pays de la fiche 29.
export const PAYS_RETENUS = ['US', 'DE', 'FR', 'UK', 'NL', 'UE', 'ES', 'IT'];
export function comparaisonInternationale(donnees) {
  const X = donnees.contexte && donnees.contexte.international;
  if (!X) return null;
  const enr = X.part_pib, ans = Object.keys(enr.par_annee).sort();
  const derniere = ans[ans.length - 1], precedente = ans[ans.length - 2];
  const nom = Object.fromEntries(X.pays.map(p => [p.id, p.libelle]));
  const lignes = PAYS_RETENUS.filter(id => enr.par_annee[derniere][id] != null)
    .map(id => ({ id, libelle: nom[id], valeur: enr.par_annee[derniere][id], precedente: precedente ? enr.par_annee[precedente][id] ?? null : null }))
    .sort((p, q) => q.valeur - p.valeur);
  return {
    annee: +derniere, precedente: precedente ? +precedente : null, provisoire: (enr.provisoires || []).includes(derniere),
    lignes, prov: provenance(enr), sources: [enr.source], nombrePays: Object.keys(enr.par_annee[derniere]).length,
  };
}

// ---- Reste à charge et primes par décile de niveau de vie ----------------------

export function resteAChargeDeciles(donnees) {
  const X = donnees.contexte && donnees.contexte.deciles;
  if (!X) return null;
  const cats = X.categories;
  const lib = c => (c === 'ensemble' ? 'Ensemble' : c);
  return {
    annee: X.primes_revenu.annee,
    revenu: cats.map(c => ({ id: c, libelle: lib(c), primes: X.primes_revenu.valeurs[c], rac: X.rac_amc_revenu.valeurs[c] })),
    euros: cats.map(c => ({ id: c, libelle: lib(c), avantAmc: X.rac_amo_euros.valeurs[c], apresAmc: X.rac_amc_euros.valeurs[c] })),
    dispersion: Object.entries(X.effort_total.valeurs).map(([c, v]) => ({ id: c, libelle: { ensemble: 'Ensemble', top5: '5 % les plus exposés', top1: '1 % les plus exposés' }[c] || c, valeur: v })),
    prov: { revenu: combiner(provenance(X.primes_revenu), provenance(X.rac_amc_revenu)), euros: combiner(provenance(X.rac_amo_euros), provenance(X.rac_amc_euros)), dispersion: provenance(X.effort_total) },
    sources: [X.primes_revenu.source],
  };
}

// ---- Échanges extérieurs de produits de santé ----------------------------------

export function balanceSante(donnees) {
  const X = donnees.contexte && donnees.contexte.balance;
  if (!X) return null;
  const solde = (v, id) => v[id + '_exportations'] - v[id + '_importations'];
  const ligne = (a, v, t, repere) => {
    const postes = Object.fromEntries(X.postes.map(p => [p.id, solde(v, p.id)]));
    return { annee: +a, postes, sante: somme(postes), total: t, repere };
  };
  const lignes = [
    ...Object.entries(X.reperes.par_annee).map(([a, v]) => ligne(a, v, solde(v, 'total'), true)),
    ...Object.entries(X.echanges.par_annee).map(([a, v]) => ligne(a, v, X.total.par_annee[a].exportations - X.total.par_annee[a].importations, false)),
  ].sort((p, q) => p.annee - q.annee);
  const serie = lignes.filter(l => !l.repere);
  return {
    postes: X.postes, lignes, debut: serie[0].annee, fin: serie[serie.length - 1].annee,
    pharmacieToujoursExcedentaire: lignes.every(l => l.postes.C21Z > 0),
    prov: combiner(provenance(X.echanges), provenance(X.total), provenance(X.reperes)),
    sources: [X.echanges.source, X.reperes.source],
  };
}

// ---- Pathologies : rapprochement (vue Pathologies, lot 5) ----------------------
// Le graphique de la fenêtre lit rapprochementPathologies (src/pathologies.js)
// par la vue (src/pathologies-vue.js) : rien à recalculer ici.

// Montant d'un segment, pour les étiquettes du schéma.
export const montant = v => fmt(v);

// ---- Langage commun des graphiques (version 0.49.0) --------------------------
// Chaque graphique des fenêtres « i » porte un titre qui énonce son message
// clé, calculé ici à partir des données (gabarits de data/textes.json, sans
// chiffre écrit à la main), et une mise en page « lisible » : pas de tuile ni
// de segment sans libellé ; ce qui ne tient pas est regroupé ou annoté.

// Proportion en « euros sur 10 » : 0,786 → « près de 8 euros sur 10 ».
export function surDix(part) {
  const n = Math.round(10 * part), d = 10 * part - n;
  return (Math.abs(d) < 0.05 ? '' : d < 0 ? 'près de ' : 'plus de ') + `${n} euros sur 10`;
}
// Rang ordinal (« 1er », « 2e ») ; l'interface met la marque en exposant.
export const rang = n => (n === 1 ? '1er' : `${n}e`);
// Rapport arrondi, en toutes lettres pour « deux » et « trois » : 2,03 → « deux fois ».
export function fois(r) {
  const a = Math.round(r * 10) / 10;
  if (Math.abs(a - Math.round(a)) < 0.05) return ({ 2: 'deux', 3: 'trois', 4: 'quatre' }[Math.round(a)] || String(Math.round(a))) + ' fois';
  return a.toFixed(1).replace('.', ',') + ' fois';
}
// Première lettre en minuscule, sauf sigle (« VIH », « ALD »).
export const minuscule = t => (/^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
export const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);
// Remplit un gabarit « {cle} » ; une clé absente laisse le gabarit tel quel (repéré par les tests).
export const remplir = (g, v) => g.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? String(v[k]) : m));

// Largeur estimée d'un texte (Public Sans), en pixels : sert à décider si un
// libellé tient dans sa tuile ou son segment.
export const largeurTexte = (t, taille = 11.5, gras = false) => String(t).length * taille * (gras ? 0.62 : 0.56);

// Coupe un nom en une ou deux lignes de largeur au plus `largeur` ; null si
// un mot est trop long ou s'il faut plus de deux lignes.
export function couper(nom, largeur, taille = 11.5, gras = true, max = 2) {
  const lignes = [];
  for (const mot of String(nom).split(' ')) {
    const l = lignes.length ? `${lignes[lignes.length - 1]} ${mot}` : null;
    if (l && largeurTexte(l, taille, gras) <= largeur) lignes[lignes.length - 1] = l;
    else if (largeurTexte(mot, taille, gras) <= largeur) lignes.push(mot);
    else return null;
  }
  return lignes.length <= max ? lignes : null;
}

// Étiquette d'une tuile : le nom (sur une ou deux lignes) puis le montant ;
// sinon nom et montant sur une ligne ; sinon rien (la tuile sera regroupée).
// `noms` : du plus long au plus court. La dernière ligne d'une étiquette de
// plusieurs lignes est le montant.
export const PAS_LIGNE = 14;
export function etiquetteTuile(t, noms, montant) {
  const PAD = 10;
  for (const nom of noms) {
    const lignes = couper(nom, t.w - PAD);
    if (lignes && t.h >= 8 + PAS_LIGNE * (lignes.length + 1) && largeurTexte(montant, 11) + PAD <= t.w) return [...lignes, montant];
  }
  for (const nom of noms) {
    if (t.h >= 19 && largeurTexte(`${nom} ${montant}`, 11.5, true) + PAD <= t.w) return [`${nom} ${montant}`];
  }
  return null;
}

// Treemap lisible, à un ou deux niveaux, dans un rectangle L × H.
// `elements` : [{ id, valeur, noms: [long, court], enfants?: [...] }] ; un
// élément à enfants est dessiné avec un bandeau de titre et ses enfants dedans.
// Les éléments dont le libellé ne tient pas sont regroupés, du plus petit au
// plus grand, dans une tuile « autres » (libellé fourni), jusqu'à ce que toutes
// les tuiles soient étiquetées. Renvoie la liste à plat des tuiles dessinées :
// { id, niveau, parent, x, y, w, h, valeur, etiquette, membres? }.
export function treemapLisible(elements, L, H, { montant, autres, entete = 20, marge = 3, parent = null, niveau = 1 }) {
  let garde = elements.filter(e => e.valeur > 0), regroupes = [];
  const tuileAutres = () => {
    if (!regroupes.length) return [];
    if (regroupes.length === 1) return [regroupes[0]];
    const v = regroupes.reduce((s, e) => s + e.valeur, 0);
    return [{ id: (parent || 'racine') + '-autres', valeur: v, noms: autres(regroupes, parent), membres: regroupes, autres: true, dernier: true }];
  };
  const poser = () => squarifier([...garde, ...tuileAutres()].map(e => ({ ...e })), L, H);
  const muettesDe = poses => poses.filter(t => !(t.enfants && t.enfants.length) && !etiquetteTuile(t, t.noms, montant(t.valeur)));
  for (let essai = 0; essai <= elements.length; essai++) {
    let poses = poser();
    const muettes = muettesDe(poses);
    if (!muettes.length || garde.filter(e => !(e.enfants && e.enfants.length)).length === 0) {
      // second passage : un élément regroupé qui tiendrait de nouveau seul en ressort,
      // du plus grand au plus petit (la mise en page dépend de l'ordre des retraits)
      if (!muettes.length) {
        for (const e of regroupes.slice().sort((a, b) => b.valeur - a.valeur)) {
          const avant = [garde, regroupes];
          garde = [...garde, e]; regroupes = regroupes.filter(x => x !== e);
          const essaiPoses = poser();
          if (muettesDe(essaiPoses).length) [garde, regroupes] = avant;
          else poses = essaiPoses;
        }
      }
      return poses.flatMap(t => {
        const base = { id: t.id, niveau, parent, x: t.x, y: t.y, w: t.w, h: t.h, valeur: t.valeur, source: t, membres: t.membres || null };
        if (!(t.enfants && t.enfants.length)) return [{ ...base, etiquette: etiquetteTuile(t, t.noms, montant(t.valeur)) }];
        // élément à enfants : bandeau de titre, puis les enfants dans le reste
        const titre = [`${t.noms[0]} · ${montant(t.valeur)}`, `${t.noms[t.noms.length - 1]} · ${montant(t.valeur)}`, t.noms[t.noms.length - 1]]
          .find(x => largeurTexte(x, 11.5, true) + 10 <= t.w) || null;
        const dedans = treemapLisible(t.enfants, Math.max(t.w - 2 * marge, 1), Math.max(t.h - entete - marge, 1), { montant, autres, entete, marge, parent: t.id, niveau: niveau + 1 })
          .map(e => ({ ...e, x: e.x + t.x + marge, y: e.y + t.y + entete }));
        return [{ ...base, groupe: true, etiquette: titre ? [titre] : null }, ...dedans];
      });
    }
    // la plus petite tuile muette rejoint « autres » ; si seule « autres » est
    // muette, le plus petit élément restant la rejoint
    const feuilles = garde.filter(e => !(e.enfants && e.enfants.length)).sort((a, b) => a.valeur - b.valeur);
    const muetteGardee = feuilles.find(e => muettes.some(m => m.id === e.id));
    const sortant = muetteGardee || feuilles[0];
    regroupes = [...regroupes, sortant];
    garde = garde.filter(e => e !== sortant);
  }
  return [];
}

// Découpe d'une tuile en bandes proportionnelles (le long de son grand côté).
export function trancher(t, parts) {
  const total = parts.reduce((s, p) => s + Math.max(p.valeur, 0), 0) || 1;
  let pos = 0;
  return parts.map(p => {
    const f = Math.max(p.valeur, 0) / total;
    const b = t.w >= t.h ? { x: t.x + pos * t.w, y: t.y, w: f * t.w, h: t.h } : { x: t.x, y: t.y + pos * t.h, w: t.w, h: f * t.h };
    pos += f;
    return { ...p, ...b };
  });
}

// ---- Messages des graphiques ---------------------------------------------------

// CSBM : part de la Sécurité sociale dans le financement de l'année.
export function messageCsbm(serie, annee) {
  const l = serie.lignes.find(x => String(x.annee) === String(annee)) || serie.lignes[serie.lignes.length - 1];
  const part = l.valeurs.amo / l.total;
  return { annee: l.annee, part, proportion: surDix(part), part_texte: points(100 * part) };
}

// Emboîtement : partie commune de la CSBM et de l'ONDAM.
export function messageEmboitement(e) {
  const b = id => e.barres.find(x => x.id === id);
  return { commun: fmt(e.commun), annee: e.annee, part_csbm: points(100 * e.commun / b('csbm').total, 0), part_ondam: points(100 * e.commun / b('ondam').total, 0) };
}

// Dépenses publiques : rang et part de la santé parmi les fonctions.
export function messageCofog(d) {
  const tri = d.fonctions.slice().sort((a, b) => b.valeur - a.valeur);
  const sante = d.fonctions.find(f => f.id === 'GF07'), maladie = d.sousFonctions.find(f => f.id === 'GF1001');
  return {
    rang: rang(tri.indexOf(sante) + 1), montant: fmt(sante.valeur), part: points(100 * sante.part, 0), annee: d.annee,
    code_sante: sante.id.slice(2), code_protection: 'GF10'.slice(2),
    maladie: maladie ? maladie.libelle : '', code_maladie: maladie ? maladie.code : '', montant_maladie: maladie ? fmt(maladie.valeur) : '',
  };
}

// DCSi : rang de la France parmi les pays présentés (moyenne de l'UE à part).
export function messageInternational(c) {
  const pays = c.lignes.filter(l => l.id !== 'UE'), fr = c.lignes.find(l => l.id === 'FR'), ue = c.lignes.find(l => l.id === 'UE');
  return { valeur: points(fr.valeur), annee: c.annee, rang: rang(pays.indexOf(fr) + 1), n: pays.length, ue: ue ? points(ue.valeur) : '', au_dessus: ue ? fr.valeur > ue.valeur : null };
}

// Reste à charge par décile : effort maximal et dernier dixième ; avant et après
// complémentaire ; ménages les plus exposés.
export function messagesDeciles(r) {
  const deciles = r.revenu.filter(l => l.id !== 'ensemble');
  const max = deciles.reduce((m, l) => (l.primes + l.rac > m.primes + m.rac ? l : m));
  const dernier = deciles[deciles.length - 1];
  const ens = r.euros.find(l => l.id === 'ensemble');
  const disp = Object.fromEntries(r.dispersion.map(l => [l.id, l]));
  const exposes = disp.top1 || disp.top5;
  return {
    revenu: { max: points(max.primes + max.rac), rang_max: rang(deciles.indexOf(max) + 1), dernier: points(dernier.primes + dernier.rac), max_id: max.id, dernier_id: dernier.id },
    euros: { avant: fmtEuros(ens.avantAmc), apres: fmtEuros(ens.apresAmc) },
    dispersion: exposes && disp.ensemble ? { groupe: exposes.id === 'top1' ? '1 %' : '5 %', valeur: points(exposes.valeur), facteur: fois(exposes.valeur / disp.ensemble.valeur), moyenne: points(disp.ensemble.valeur), id: exposes.id } : null,
  };
}

// Balance commerciale : année depuis laquelle le solde santé est négatif, alors
// que la pharmacie reste excédentaire ; null si ce n'est pas le cas en fin de série.
export function messageBalance(b) {
  const serie = b.lignes.filter(l => !l.repere), fin = serie[serie.length - 1];
  const dispositifs = l => Object.entries(l.postes).filter(([id]) => id !== 'C21Z').reduce((s, [, v]) => s + v, 0);
  let i = serie.length - 1;
  while (i > 0 && serie[i - 1].sante < 0) i--;
  const deficit = fin.sante < 0 && fin.postes.C21Z > 0;
  return {
    fin: fin.annee, sante: solde(fin.sante), total: solde(fin.total), pharmacie: solde(fin.postes.C21Z), dispositifs: solde(dispositifs(fin)),
    debut: deficit ? serie[i].annee : null,
  };
}

// ---- Pathologies : treemap et bulles (version 0.49.0) ----------------------------

// Groupes de niveau 1 de l'année, avec leur nature et leur dépense par grand
// poste ; les trois plus gros groupes parmi les pathologies (hors traitements,
// épisodes de soins et groupes qui ne sont pas des pathologies) et leur part du
// total (message du treemap).
export function groupesPathologies(p, annee) {
  const total = montantGroupe(p, p.total.id, annee);
  const groupes = racines(p).map(g => ({
    id: g.id, libelle: g.court || g.libelle, abrege: g.abrege || g.court || g.libelle, nature: g.nature || null,
    valeur: montantGroupe(p, g.id, annee), grandsPostes: montantsParGrandPoste(p, g.id, annee), patients: patientsGroupe(p, g.id, annee),
  })).sort((a, b) => b.valeur - a.valeur);
  const tete = groupes.filter(g => g.nature === 'pathologie').slice(0, 3);
  const partTete = tete.reduce((s, g) => s + g.valeur, 0) / total;
  return {
    annee, total, groupes, tete: tete.map(g => g.id), partTete,
    message: { groupes: tete.map((g, i) => (i ? minuscule(g.abrege) : g.abrege)).join(', ').replace(/, ([^,]*)$/, ' et $1'), part: points(100 * partTete, 0), annee },
  };
}

// Bulles : patients (abscisse), dépense affectée par patient (ordonnée), dépense
// totale (surface). Les soins courants, sans effectif, sont exclus. Message : la
// pathologie la plus coûteuse par patient, rapportée à la dépense moyenne par
// personne de la cartographie (dépense totale, soins courants compris, rapportée à
// l'effectif total de la cartographie). Cette moyenne est pondérée et sans double
// compte ; une moyenne des groupes compterait plusieurs fois les personnes qui ont
// plusieurs pathologies (les patients ne sont pas additifs).
export function bullesPathologies(p, annee) {
  const g = groupesPathologies(p, annee);
  const pts = g.groupes.filter(x => x.patients).map(x => ({ ...x, parPatient: x.valeur * 1e9 / x.patients }));
  const personnes = patientsGroupe(p, p.total.id, annee);
  const moyenne = personnes ? g.total * 1e9 / personnes : null;
  const patho = pts.filter(x => x.nature === 'pathologie');
  const max = patho.length ? patho.reduce((m, x) => (x.parPatient > m.parPatient ? x : m)) : null;
  const millions = n => `${(n / 1e6).toFixed(1).replace('.', ',')}${ESPACE}million${n >= 2e6 ? 's' : ''}`;
  // montant en euros, séparateur de milliers insécable (le titre ne coupe pas « 3 140 € »)
  const eurosInsecables = v => fmtEuros(v).replace(/ /g, ESPACE);
  return {
    annee, points: pts, max, moyenne, personnes,
    message: max && moyenne ? {
      groupe: max.abrege, facteur: Math.round(max.parPatient / moyenne), par_patient: eurosInsecables(max.parPatient), moyenne: eurosInsecables(moyenne),
      personnes: millions(personnes), annee,
    } : null,
  };
}
