(function () {
// =============================================================================
//  Flux financiers de la santé en France — modèle détaillé (V4) + agrégé
//  Financeurs → Acteurs de 1er rang → Intermédiaires → Destinations terminales.
//  Agrégats : DREES, Comptes de la santé (éd. 2024, données 2023). CSBM ≈ 249 Md€.
//  Ventilations fines : estimations raisonnées (« à raffiner »), sourcées par poste.
// =============================================================================

const YEARS = {
  2021: { csbm: 226.7, dcsi: 307.8, ondam: 219.6, fin: { secu: 0.803, amc: 0.125, menages: 0.072 } },
  2022: { csbm: 235.8, dcsi: 314.3, ondam: 247.6, fin: { secu: 0.802, amc: 0.126, menages: 0.072 } },
  2023: { csbm: 249.0, dcsi: 325.0, ondam: 247.8, fin: { secu: 0.801, amc: 0.124, menages: 0.075 } },
};
const DEFAULT_YEAR = 2023;
const BASE_CSBM = 248.6;

const FINANCEURS = [
  { id: 'secu',    label: 'Assurance maladie + État', short: 'AMO + État', color: '#235e84' },
  { id: 'amc',     label: 'Organismes complémentaires', short: 'AMC',       color: '#d2a24c' },
  { id: 'menages', label: 'Ménages (reste à charge)', short: 'Ménages',     color: '#4f9e7a' },
];
// En mode détaillé, le bloc « Sécu + État » est ventilé plus finement entre ces payeurs :
const FIN_DETAIL = [
  { id: 'amo',  label: 'Assurance maladie oblig. (AMO)',     short: 'AMO',           color: '#235e84' },
  { id: 'etat', label: 'État (AME, C2S, dotations, prévention)', short: 'État',    color: '#5a7d96' },
  { id: 'coll', label: 'Collectivités locales',             short: 'Collectivités', color: '#9bb3c4' },
];
//  Répartition (estimée) du bloc Sécu+État entre ces payeurs
const SECU_SPLIT = { amo: 0.948, etat: 0.040, coll: 0.012 };
const SECU_SET = { secu: 1, amo: 1, etat: 1, fir: 1, coll: 1 };

//  Acteurs : turquoises = établissements (+ centrales) · violets = professions de ville · oranges = pharma/biens
const CATS = {
  hop_pub:    { label: 'Hôpitaux publics',           color: '#15807c' },
  hop_priv:   { label: 'Hôpitaux privés',            color: '#2f9d96' },
  ville:      { label: 'Soins de ville (libéral)',   color: '#7d5aa0' },
  labo:       { label: 'Laboratoires de biologie',   color: '#8763a8' },
  transport:  { label: 'Transports sanitaires',      color: '#9a78bb' },
  medicament: { label: 'Médicaments (officine)',     color: '#d98a3c' },
  optique:    { label: 'Optique médicale',           color: '#e0a657' },
  audio:      { label: 'Audioprothèses',            color: '#e8924a' },
  dm:         { label: 'Dispositifs médicaux',       color: '#c77633' },
  interm:     { label: 'Intermédiaires',             color: '#2f9d96' },
  esms:       { label: 'Médico-social / SLD',        color: '#c97a9a' },
  ij:         { label: 'Indemnités journalières',     color: '#6db3d9' },
  gestion:    { label: 'Prévention & gestion',        color: '#c0533f' },
  fir:        { label: 'FIR',                         color: '#2f8f86' },
  autres_o:   { label: 'Autres prises en charge',     color: '#9aa0a6' },
};

//  Destinations : bleu = salaires · vert = revenus lib. · rouge = charges · orange = biens/imports · gris = prélèvements · gris clair = autres
const GROUPS = {
  salaires:     { label: 'Salaires',          color: '#2b6e9e', order: 0 },
  revenus:      { label: 'Revenus libéraux',  color: '#3a9b5c', order: 1 },
  charges:      { label: 'Charges externes',  color: '#c44a3f', order: 2 },
  biens:        { label: 'Biens & imports',   color: '#d98a3c', order: 3 },
  prelevements: { label: 'Prélèvements',      color: '#6b7480', order: 4 },
  autres:       { label: 'Autres',            color: '#b8bdc4', order: 5 },
};

const DESTINATIONS = [
  { id: 'sal_med_hosp', label: 'Médecins hospitaliers', group: 'salaires' },
  { id: 'sal_internes', label: 'Internes / FFI', group: 'salaires' },
  { id: 'sal_cadres',   label: 'Cadres & dirigeants hosp.', group: 'salaires' },
  { id: 'sal_ide',      label: 'IDE salariés', group: 'salaires' },
  { id: 'sal_as',       label: 'Aides-soignants', group: 'salaires' },
  { id: 'sal_paramed',  label: 'Autres paramédicaux sal.', group: 'salaires' },
  { id: 'sal_admin',    label: 'Pers. administratifs / tech.', group: 'salaires' },
  { id: 'sal_prive',    label: 'Salariés du privé (cliniques, officines, biologie, DM)', group: 'salaires' },
  { id: 'rev_mg',        label: 'Rev. médecins généralistes', group: 'revenus' },
  { id: 'rev_ms',        label: 'Rev. médecins spécialistes', group: 'revenus' },
  { id: 'rev_ide',       label: 'Rev. IDE libéraux', group: 'revenus' },
  { id: 'rev_mk',        label: 'Rev. masseurs-kinés', group: 'revenus' },
  { id: 'rev_autres_ps', label: 'Rev. autres PS libéraux', group: 'revenus' },
  { id: 'rev_dentistes', label: 'Rev. chirurgiens-dentistes', group: 'revenus' },
  { id: 'rev_biologistes', label: 'Rev. biologistes', group: 'revenus' },
  { id: 'rev_transporteurs', label: 'Rev. transporteurs', group: 'revenus' },
  { id: 'rev_pharma',    label: 'Rev. pharmaciens titulaires', group: 'revenus' },
  { id: 'rev_opticiens', label: 'Rev. opticiens indép.', group: 'revenus' },
  { id: 'rev_distrib_dm', label: 'Rev. distributeurs DM', group: 'revenus' },
  { id: 'chg_loyers',      label: 'Loyers / immobilier', group: 'charges' },
  { id: 'chg_energie',     label: 'Énergie / fluides', group: 'charges' },
  { id: 'chg_maintenance', label: 'Maintenance / sous-traitance tech.', group: 'charges' },
  { id: 'chg_services',    label: 'Services administratifs (assur., compta., info.)', group: 'charges' },
  { id: 'chg_restauration', label: 'Restauration / blanchisserie / nettoyage', group: 'charges' },
  { id: 'chg_financiers',  label: 'Frais financiers', group: 'charges' },
  { id: 'chg_autres',      label: 'Autres charges externes', group: 'charges' },
  { id: 'bien_medicaments', label: 'Produits de santé finis (médicaments)', group: 'biens', importPart: 0.55 },
  { id: 'bien_dm',          label: 'Dispositifs médicaux finis', group: 'biens', importPart: 0.55 },
  { id: 'bien_equip',       label: 'Équipements lourds', group: 'biens', importPart: 0.70 },
  { id: 'bien_api',         label: 'Matières premières & API', group: 'biens', importPart: 0.85 },
  { id: 'bien_consommables', label: 'Consommables médicaux', group: 'biens', importPart: 0.45 },
  { id: 'prelevements', label: 'Prélèvements obligatoires', group: 'prelevements' },
  { id: 'autres',       label: 'Autres (dividendes, réserves, écarts)', group: 'autres' },
];

function scale(o, k) { const r = {}; for (const x in o) r[x] = o[x] * k; return r; }
function merge() { const r = {}; for (const o of arguments) for (const x in o) r[x] = (r[x] || 0) + o[x]; return r; }

const SAL_HOSP = { sal_med_hosp: .205, sal_internes: .035, sal_cadres: .07, sal_ide: .27, sal_as: .165, sal_paramed: .088, sal_admin: .167 };
const CHG_HOSP = { chg_loyers: .02, chg_energie: .02, chg_maintenance: .03, chg_services: .025, chg_restauration: .02, chg_financiers: .005, chg_autres: .01 };
const CHG_CAB  = { chg_loyers: .05, chg_services: .06, chg_autres: .07 };

// les biens médicaux des établissements transitent par les centrales d'achat
const profPub = merge(scale(SAL_HOSP, 0.66), { centrales: .16 }, CHG_HOSP, { prelevements: .05 });
const profEspic = merge(scale(SAL_HOSP, 0.50), { sal_prive: .10, rev_ms: .04, centrales: .11 }, CHG_HOSP, { prelevements: .05 });
const profClinique = merge({ sal_prive: .26, rev_ms: .17, rev_mg: .03, centrales: .12 }, scale(CHG_HOSP, 1.05), { chg_financiers: .02, prelevements: .05, autres: .10 });

function profLib(revKey, revShare, opts) {
  opts = opts || {};
  return merge({ [revKey]: revShare }, scale(CHG_CAB, opts.chg || 1), { sal_prive: opts.sal || 0, prelevements: opts.prelev || .20, bien_consommables: opts.bien || .04 });
}

const ACTEURS = [
  { id: 'aphp',     label: 'AP-HP',                 col: 1, cat: 'hop_pub', base: 9.5,  fin: [.93, .025, .045], prof: profPub },
  { id: 'chu_chr',  label: 'Autres CHU / CHR',      col: 1, cat: 'hop_pub', base: 30.0, fin: [.93, .025, .045], prof: profPub },
  { id: 'ch',       label: 'Centres Hospitaliers',  col: 1, cat: 'hop_pub', base: 45.0, fin: [.94, .02, .04],  prof: profPub },
  { id: 'autres_pub', label: 'Autres établ. publics', col: 1, cat: 'hop_pub', base: 9.2, fin: [.93, .025, .045], prof: profPub },
  { id: 'espic',    label: 'ESPIC (dont CLCC)',     col: 1, cat: 'hop_priv', base: 6.0,  fin: [.90, .05, .05], prof: profEspic },
  { id: 'cliniques', label: 'Cliniques privées',    col: 1, cat: 'hop_priv', base: 22.4, fin: [.88, .07, .05], prof: profClinique },
  { id: 'mg',       label: 'Médecins généralistes', col: 1, cat: 'ville', base: 9.5,  fin: [.72, .18, .10], prof: profLib('rev_mg', .50, { sal: .08, prelev: .20 }) },
  { id: 'ms',       label: 'Médecins spécialistes', col: 1, cat: 'ville', base: 15.5, fin: [.70, .20, .10], prof: profLib('rev_ms', .50, { sal: .08, prelev: .20 }) },
  { id: 'ide',      label: 'Infirmiers (IDE)',      col: 1, cat: 'ville', base: 10.5, fin: [.82, .11, .07], prof: profLib('rev_ide', .62, { chg: .6, prelev: .22 }) },
  { id: 'mk',       label: 'Masseurs-kinés (MK)',   col: 1, cat: 'ville', base: 6.0,  fin: [.80, .12, .08], prof: profLib('rev_mk', .60, { chg: .7, prelev: .22 }) },
  { id: 'sage_femmes', label: 'Sages-femmes',       col: 1, cat: 'ville', base: 0.6,  fin: [.86, .08, .06], prof: profLib('rev_autres_ps', .58, { chg: .6, prelev: .22 }) },
  { id: 'autres_ps', label: 'Autres auxiliaires méd.', col: 1, cat: 'ville', base: 2.8,  fin: [.80, .12, .08], prof: profLib('rev_autres_ps', .60, { chg: .7, prelev: .22 }) },
  { id: 'dentistes', label: 'Chirurgiens-dentistes', col: 1, cat: 'ville', base: 15.5, fin: [.43, .42, .15], prof: merge({ rev_dentistes: .42, bien_dm: .22, sal_prive: .06 }, scale(CHG_CAB, .8), { prelevements: .18 }) },
  { id: 'labos',    label: 'Laboratoires de biologie', col: 1, cat: 'labo', base: 4.8, fin: [.72, .20, .08], prof: { sal_prive: .30, rev_biologistes: .10, chg_maintenance: .05, chg_services: .05, chg_autres: .04, bien_consommables: .18, prelevements: .10, autres: .18 } },
  { id: 'transports', label: 'Transporteurs sanitaires', col: 1, cat: 'transport', base: 6.8, fin: [.93, .04, .03], prof: { sal_prive: .30, rev_transporteurs: .14, chg_maintenance: .12, chg_energie: .10, chg_autres: .08, prelevements: .18, autres: .08 } },
  { id: 'pharmacies', label: "Pharmacies d'officine", col: 1, cat: 'medicament', base: 33.4, fin: [.79, .09, .12], prof: { grossistes: .72, sal_prive: .10, rev_pharma: .075, chg_loyers: .03, chg_services: .02, chg_autres: .01, prelevements: .035, autres: .01 } },
  { id: 'opticiens', label: 'Opticiens', col: 1, cat: 'optique', base: 8.1, fin: [.36, .40, .24], prof: { bien_dm: .55, rev_opticiens: .10, sal_prive: .14, chg_loyers: .06, chg_services: .04, chg_autres: .02, prelevements: .05, autres: .04 } },
  { id: 'audio',    label: 'Audioprothésistes',     col: 1, cat: 'audio', base: 2.5,  fin: [.55, .30, .15], prof: { bien_dm: .52, rev_distrib_dm: .06, sal_prive: .16, chg_loyers: .06, chg_services: .04, chg_autres: .02, prelevements: .06, autres: .08 } },
  { id: 'distrib_dm', label: 'Distributeurs DM (matériel, orthopédie)', col: 1, cat: 'dm', base: 10.5, fin: [.50, .32, .18], prof: { bien_dm: .60, rev_distrib_dm: .05, sal_prive: .12, chg_maintenance: .05, chg_services: .03, chg_autres: .02, prelevements: .05, autres: .08 } },
  // Intermédiaires (col 2) — centrales au-dessus, grossistes en dessous
  { id: 'centrales', label: "Centrales d'achat hosp. (UniHA, RESAH)", col: 2, cat: 'interm', interm: true, color: '#2f9d96', fin: null, prof: { bien_medicaments: .40, bien_dm: .22, bien_consommables: .20, bien_equip: .13, sal_prive: .03, chg_maintenance: .02 } },
  { id: 'grossistes', label: 'Grossistes-répartiteurs', col: 2, cat: 'interm', interm: true, color: '#d98a3c', fin: null, prof: { bien_medicaments: .80, bien_api: .12, sal_prive: .04, chg_maintenance: .015, chg_autres: .015, autres: .01 } },
  // Hors-CSBM (apparaissent en ONDAM / DCSi). Chiffres DREES/CNSA 2023 (ordres de grandeur officiels).
  { id: 'mediso', label: 'Médico-social (ESMS)', col: 1, cat: 'esms', base: 31.0, horsCSBM: ['ondam'], fin: [.95, .0, .05], prof: {} },
  { id: 'sld', label: 'Soins de longue durée', col: 1, cat: 'esms', base: 26.0, horsCSBM: ['dcsi'], fin: [.88, .04, .08], prof: {} },
  { id: 'ij', label: 'Indemnités journalières', col: 1, cat: 'ij', base: 16.5, horsCSBM: ['ondam', 'dcsi'], fin: [1, 0, 0], prof: {} },
  { id: 'prevention', label: 'Prévention institutionnelle', col: 1, cat: 'gestion', base: 7.0, horsCSBM: ['dcsi'], fin: [.7, .0, .3], prof: {} },
  { id: 'gestion', label: 'Coûts de gestion du système', col: 1, cat: 'gestion', base: 17.5, horsCSBM: ['dcsi'], fin: [.55, .4, .05], prof: {} },
  { id: 'autresdcs', label: 'Subventions, recherche, formation', col: 1, cat: 'gestion', base: 9.0, horsCSBM: ['dcsi'], fin: [.6, .0, .4], prof: {} },
];

// ---- Agrégation (mode « Agrégé ») --------------------------------------------
const AGG_ACTEURS = [
  { id: 'agg_es_pub', label: 'Établissements publics', cat: 'hop_pub', order: 0 },
  { id: 'agg_es_priv', label: 'Établissements privés (cliniques, ESPIC)', cat: 'hop_priv', order: 1 },
  { id: 'agg_med', label: 'Médecins libéraux', cat: 'ville', order: 2 },
  { id: 'agg_paramed', label: 'Autres PS libéraux', cat: 'ville', order: 3 },
  { id: 'agg_biologie', label: 'Laboratoires de biologie', cat: 'labo', order: 4 },
  { id: 'agg_transport', label: 'Transports sanitaires', cat: 'transport', order: 5 },
  { id: 'agg_pharma', label: 'Pharmacies / médicaments', cat: 'medicament', order: 6 },
  { id: 'agg_biens', label: 'Optique & dispositifs médicaux', cat: 'dm', order: 7 },
];
const AGG_ACTEUR_MAP = { aphp: 'agg_es_pub', chu_chr: 'agg_es_pub', ch: 'agg_es_pub', autres_pub: 'agg_es_pub', espic: 'agg_es_priv', cliniques: 'agg_es_priv', mg: 'agg_med', ms: 'agg_med', ide: 'agg_paramed', mk: 'agg_paramed', sage_femmes: 'agg_paramed', autres_ps: 'agg_paramed', dentistes: 'agg_paramed', labos: 'agg_biologie', transports: 'agg_transport', pharmacies: 'agg_pharma', opticiens: 'agg_biens', audio: 'agg_biens', distrib_dm: 'agg_biens' };
const AGG_DEST = [
  { id: 'agg_salaires', label: 'Salaires', group: 'salaires', order: 0 },
  { id: 'agg_revenus', label: 'Revenus libéraux', group: 'revenus', order: 1 },
  { id: 'agg_charges', label: 'Charges externes', group: 'charges', order: 2 },
  { id: 'agg_biens_dest', label: 'Biens & imports', group: 'biens', order: 3, importPart: 0.58 },
  { id: 'agg_prelev', label: 'Prélèvements obligatoires', group: 'prelevements', order: 4 },
  { id: 'agg_autres', label: 'Autres (dividendes, réserves)', group: 'autres', order: 5 },
];
const GROUP_TO_AGG = { salaires: 'agg_salaires', revenus: 'agg_revenus', charges: 'agg_charges', biens: 'agg_biens_dest', prelevements: 'agg_prelev', autres: 'agg_autres' };
const AGG_DEST_MAP = {}; DESTINATIONS.forEach(d => { AGG_DEST_MAP[d.id] = GROUP_TO_AGG[d.group]; });

// ---- Construction du graphe --------------------------------------------------
function buildBase(year, level) {
  return buildDetailed(year, 'csbm');
}
function buildDetailed(year, perimetre) {
  perimetre = perimetre || 'csbm';
  const Y = YEARS[year] || YEARS[DEFAULT_YEAR];
  const k = Y.csbm / BASE_CSBM;
  const inP = a => !a.horsCSBM || a.horsCSBM.indexOf(perimetre) >= 0;
  const nodes = {}, links = [];
  FINANCEURS.forEach((f, i) => { nodes[f.id] = { id: f.id, label: f.label, kind: 'financeur', col: 0, finId: f.id, value: 0, order: i }; });
  DESTINATIONS.forEach((d, i) => { nodes[d.id] = { id: d.id, label: d.label, kind: 'dest', col: 3, group: d.group, importPart: d.importPart || 0, value: 0, order: i }; });
  const finOrder = { hop_pub: 0, hop_priv: 1, ville: 2, labo: 3, transport: 4, medicament: 5, optique: 6, audio: 7, dm: 8, interm: 9, esms: 10, ij: 11, gestion: 12 };
  ACTEURS.forEach((a, i) => { if (!inP(a)) return; nodes[a.id] = { id: a.id, label: a.label, kind: a.interm ? 'interm' : 'acteur', col: a.col, cat: a.cat, color: a.color || null, value: 0, order: i, blockOrder: finOrder[a.cat] }; });
  const domFin = a => { if (!a.fin) return 'secu'; const m = Math.max(a.fin[0], a.fin[1], a.fin[2]); return a.fin[0] === m ? 'secu' : a.fin[1] === m ? 'amc' : 'menages'; };

  const ondamScope = perimetre === 'ondam';
  const fullView = perimetre === 'csbm';

  ACTEURS.filter(a => a.col === 1 && nodes[a.id]).forEach(a => {
    const full = a.base * k;
    if (ondamScope) {
      // ONDAM = part financée par l'AMO (champ assurance maladie obligatoire)
      const v = full * a.fin[0]; nodes[a.id].value = v;
      nodes['secu'].value += v;
      links.push({ a: 'secu', b: a.id, value: v, financeur: 'secu', cat: a.cat, group: null, importFrac: 0, rac: 0, kind: 'fin' });
    } else {
      nodes[a.id].value = full;
      ['secu', 'amc', 'menages'].forEach((fid, j) => {
        const val = full * a.fin[j]; if (val < 0.001) return;
        nodes[fid].value += val;
        links.push({ a: fid, b: a.id, value: val, financeur: fid, cat: a.cat, group: null, importFrac: 0, rac: a.fin[2], kind: 'fin' });
      });
    }
  });
  if (fullView) {
    ACTEURS.filter(a => a.col === 1 && nodes[a.id]).forEach(a => {
      const v = nodes[a.id].value, dom = domFin(a);
      for (const dest in a.prof) {
        const val = v * a.prof[dest]; if (val < 0.001) continue;
        if (nodes[dest] && nodes[dest].kind === 'interm') { nodes[dest].value += val; links.push({ a: a.id, b: dest, value: val, financeur: dom, cat: a.cat, group: 'biens', importFrac: 0.5, rac: a.fin[2], kind: 'mid' }); }
        else if (nodes[dest]) { nodes[dest].value += val; links.push({ a: a.id, b: dest, value: val, financeur: dom, cat: a.cat, group: nodes[dest].group, importFrac: nodes[dest].importPart || 0, rac: a.fin[2], kind: 'dest' }); }
      }
    });
    ACTEURS.filter(a => a.col === 2 && nodes[a.id]).forEach(a => {
      const v = nodes[a.id].value;
      for (const dest in a.prof) {
        const val = v * a.prof[dest]; if (val < 0.001 || !nodes[dest]) continue;
        nodes[dest].value += val;
        links.push({ a: a.id, b: dest, value: val, financeur: 'secu', cat: 'interm', group: nodes[dest].group, importFrac: nodes[dest].importPart || 0, rac: 0.06, kind: 'dest' });
      }
    });
  }
  // Calibrage : chaque colonne somme exactement au total officiel du périmètre (DREES)
  const target = perimetre === 'ondam' ? Y.ondam : perimetre === 'dcsi' ? Y.dcsi : Y.csbm;
  let curTot = 0; Object.values(nodes).forEach(n => { if (n.kind === 'financeur') curTot += n.value; });
  if (curTot > 0.01 && Math.abs(curTot - target) > 0.01) {
    const s = target / curTot;
    Object.values(nodes).forEach(n => n.value *= s);
    links.forEach(l => l.value *= s);
  }
  // retirer les nœuds vides (ex. AMC/Ménages absents de l'ONDAM)
  Object.keys(nodes).forEach(id => { if (nodes[id].value < 0.01 && !links.some(l => l.a === id || l.b === id)) delete nodes[id]; });
  const base = { nodes, links, year, total: target };
  return base;
}

// Construit le graphe avec détail indépendant par colonne (opts: detailFin/detailOff/detailDest/perimetre).
// Sous-objectifs ONDAM (annexe 5 LFSS, 2023) — totaux officiels recalés.
const ONDAM_SO = [
  { id: 'so_ville', label: 'Soins de ville', target: 105.4, members: ['agg_med', 'agg_paramed', 'agg_biologie', 'agg_transport', 'agg_pharma', 'agg_biens', 'ij'] },
  { id: 'so_etab', label: 'Établissements de santé', target: 100.6, members: ['agg_es_pub', 'agg_es_priv'] },
  { id: 'so_ms', label: 'Médico-social (ESMS)', target: 31.0, members: ['mediso'] },
  { id: 'so_fir', label: 'FIR', target: 4.0, members: ['fir'] },
  { id: 'so_autres', label: 'Autres prises en charge', target: 6.8, members: ['autres_ondam'] },
];
const ONDAM_POSTE_META = {
  agg_es_pub: { l: 'Établissements publics', c: 'hop_pub' }, agg_es_priv: { l: 'Établissements privés', c: 'hop_priv' },
  agg_med: { l: 'Médecins libéraux', c: 'ville' }, agg_paramed: { l: 'Autres PS libéraux', c: 'ville' },
  agg_biologie: { l: 'Laboratoires de biologie', c: 'labo' }, agg_transport: { l: 'Transports sanitaires', c: 'transport' },
  agg_pharma: { l: 'Médicaments (officine)', c: 'medicament' }, agg_biens: { l: 'Optique & dispositifs médicaux', c: 'dm' },
  ij: { l: 'Indemnités journalières', c: 'ij' }, mediso: { l: 'Médico-social (ESMS)', c: 'esms' },
  fir: { l: "FIR", c: 'fir' }, autres_ondam: { l: 'Autres prises en charge', c: 'autres_o' },
};
function buildOndam(year) {
  const Y = YEARS[year] || YEARS[DEFAULT_YEAR];
  const k = Y.csbm / BASE_CSBM, oadj = Y.ondam / 247.8;
  const amoAgg = {};
  ACTEURS.filter(a => a.col === 1 && !a.horsCSBM).forEach(a => { const g = AGG_ACTEUR_MAP[a.id]; if (g) amoAgg[g] = (amoAgg[g] || 0) + a.base * k * a.fin[0]; });
  const raw = {};
  AGG_ACTEURS.forEach(a => { raw[a.id] = amoAgg[a.id] || 0; });
  raw['ij'] = 16.5; raw['mediso'] = 31.0; raw['fir'] = 4.0; raw['autres_ondam'] = 6.8;
  const nodes = {}, links = [];
  nodes['secu'] = { id: 'secu', label: 'Assurance maladie + État', kind: 'financeur', col: 0, finId: 'secu', value: 0, order: 0 };
  let ord = 0;
  ONDAM_SO.forEach(so => {
    const sum = so.members.reduce((s, id) => s + (raw[id] || 0), 0) || 1;
    const f = (so.target * oadj) / sum;
    so.members.forEach(id => {
      const m = ONDAM_POSTE_META[id]; if (!m) return;
      const v = (raw[id] || 0) * f;
      nodes[id] = { id, label: m.l, kind: 'acteur', col: 1, cat: m.c, so: so.id, value: v, order: ord, blockOrder: ord };
      ord++;
      nodes['secu'].value += v;
      links.push({ a: 'secu', b: id, value: v, financeur: 'secu', cat: m.c, group: null, importFrac: 0, rac: 0, kind: 'fin' });
    });
  });
  return { nodes, links, year, total: Y.ondam };
}

function buildGraph(year, opts) {
  opts = opts || {};
  if ((opts.perimetre || 'csbm') === 'ondam') return buildOndam(year);
  const base = buildDetailed(year, opts.perimetre || 'csbm');
  if (!opts.detailOff) collapseActors(base);
  if (!opts.detailDest) collapseDest(base);
  if (opts.detailFin) splitFinanceurs(base);
  return base;
}

// Fusionne des liens après remappage d'identifiants (collapse générique).
function applyCollapse(base, mapId, newNodes, removeFilter) {
  const nodes = {};
  Object.values(base.nodes).forEach(n => { if (!removeFilter(n)) nodes[n.id] = n; });
  newNodes.forEach(n => { nodes[n.id] = n; });
  const agg = {};
  base.links.forEach(l => {
    const a = mapId(l.a), b = mapId(l.b); if (a === b) return;
    const key = a + '>' + b;
    const o = agg[key] || (agg[key] = { a, b, value: 0, _fin: {}, importNum: 0, racNum: 0, _cat: l.cat, _kind: l.kind });
    o.value += l.value; o._fin[l.financeur] = (o._fin[l.financeur] || 0) + l.value; o.importNum += (l.importFrac || 0) * l.value; o.racNum += (l.rac || 0) * l.value;
  });
  const links = Object.values(agg).map(o => {
    const sN = nodes[o.a], tN = nodes[o.b];
    const fin = Object.keys(o._fin).sort((x, y) => o._fin[y] - o._fin[x])[0];
    const kind = sN.kind === 'financeur' ? 'fin' : (tN.kind === 'interm' ? 'mid' : (tN.kind === 'dest' ? 'dest' : o._kind));
    return { a: o.a, b: o.b, value: o.value, financeur: fin, cat: (sN.cat || tN.cat || o._cat), group: tN.kind === 'dest' ? tN.group : (tN.kind === 'interm' ? 'biens' : null), importFrac: o.importNum / o.value, rac: o.racNum / o.value, kind };
  });
  Object.values(nodes).forEach(n => n.value = 0);
  links.forEach(l => { nodes[l.b].value += l.value; });
  Object.values(nodes).filter(n => n.kind === 'financeur').forEach(f => { f.value = links.filter(l => l.a === f.id).reduce((s, l) => s + l.value, 0); });
  base.nodes = nodes; base.links = links;
  return base;
}
function collapseActors(base) {
  const orig = base.nodes;
  const mapId = id => (orig[id] && orig[id].kind === 'acteur' && AGG_ACTEUR_MAP[id]) ? AGG_ACTEUR_MAP[id] : id;
  const newNodes = AGG_ACTEURS.map(a => ({ id: a.id, label: a.label, kind: 'acteur', col: 1, cat: a.cat, value: 0, order: a.order, blockOrder: a.order }));
  return applyCollapse(base, mapId, newNodes, n => n.kind === 'acteur' && AGG_ACTEUR_MAP[n.id]);
}
function collapseDest(base) {
  const orig = base.nodes;
  const mapId = id => (orig[id] && orig[id].kind === 'dest' && AGG_DEST_MAP[id]) ? AGG_DEST_MAP[id] : id;
  const newNodes = AGG_DEST.map(d => ({ id: d.id, label: d.label, kind: 'dest', col: 3, group: d.group, importPart: d.importPart || 0, value: 0, order: d.order }));
  return applyCollapse(base, mapId, newNodes, n => n.kind === 'dest' && AGG_DEST_MAP[n.id]);
}

// Ventile le nœud « secu » (Sécu+État) en AMO / État / FIR / Collectivités (mode détaillé).
function splitFinanceurs(base) {
  if (!base.nodes['secu']) return base;
  delete base.nodes['secu'];
  FIN_DETAIL.forEach((f, i) => { base.nodes[f.id] = { id: f.id, label: f.label, kind: 'financeur', col: 0, finId: f.id, value: 0, order: i }; });
  if (base.nodes['amc']) base.nodes['amc'].order = 4;
  if (base.nodes['menages']) base.nodes['menages'].order = 5;
  const out = [];
  base.links.forEach(l => {
    if (l.a === 'secu') {
      FIN_DETAIL.forEach(f => { const v = l.value * SECU_SPLIT[f.id]; if (v < 0.0005) return; base.nodes[f.id].value += v; out.push(Object.assign({}, l, { a: f.id, financeur: f.id, value: v })); });
    } else {
      if (l.financeur === 'secu') l.financeur = 'amo';
      out.push(l);
    }
  });
  base.links = out;
  return base;
}

function collapse(base) {
  const nodes = {}, links = [];
  FINANCEURS.forEach((f, i) => { nodes[f.id] = { id: f.id, label: f.label, kind: 'financeur', col: 0, finId: f.id, value: 0, order: i }; });
  AGG_ACTEURS.forEach(a => { nodes[a.id] = { id: a.id, label: a.label, kind: 'acteur', col: 1, cat: a.cat, value: 0, order: a.order, blockOrder: a.order }; });
  Object.values(base.nodes).filter(n => n.kind === 'interm').forEach(n => { nodes[n.id] = { id: n.id, label: n.label, kind: 'interm', col: 2, cat: 'interm', color: n.color || null, value: 0, order: n.order, blockOrder: 8 }; });
  AGG_DEST.forEach(d => { nodes[d.id] = { id: d.id, label: d.label, kind: 'dest', col: 3, group: d.group, importPart: d.importPart || 0, value: 0, order: d.order }; });
  const map = id => { const n = base.nodes[id]; if (!n) return id; if (n.kind === 'financeur' || n.kind === 'interm') return id; if (n.kind === 'acteur') return AGG_ACTEUR_MAP[id] || id; return AGG_DEST_MAP[id] || id; };
  const agg = {};
  base.links.forEach(l => {
    const s = map(l.a), t = map(l.b); if (s === t) return;
    const key = s + '>' + t;
    const o = agg[key] || (agg[key] = { a: s, b: t, value: 0, _fin: {}, importNum: 0, racNum: 0 });
    o.value += l.value; o._fin[l.financeur] = (o._fin[l.financeur] || 0) + l.value; o.importNum += (l.importFrac || 0) * l.value; o.racNum += (l.rac || 0) * l.value;
  });
  Object.values(agg).forEach(o => {
    const sN = nodes[o.a], tN = nodes[o.b];
    const fin = Object.keys(o._fin).sort((x, y) => o._fin[y] - o._fin[x])[0];
    const kind = sN.kind === 'financeur' ? 'fin' : (tN.kind === 'interm' ? 'mid' : 'dest');
    links.push({ a: o.a, b: o.b, value: o.value, financeur: fin, cat: (sN.cat || tN.cat || 'interm'), group: tN.kind === 'dest' ? tN.group : (tN.kind === 'interm' ? 'biens' : null), importFrac: o.importNum / o.value, rac: o.racNum / o.value, kind });
  });
  links.forEach(l => { nodes[l.b].value += l.value; });
  FINANCEURS.forEach(f => { nodes[f.id].value = links.filter(l => l.a === f.id).reduce((s, l) => s + l.value, 0); });
  return { nodes, links, year: base.year, total: base.total };
}

// ---- Modes de couleur & niveaux ----------------------------------------------
//  4 dimensions essentielles (ce que la couleur encode)
const COLOR_MODES = [
  { id: 'neutre', label: 'Neutre', desc: 'Flux de couleur neutre' },
  { id: 'amont',  label: 'Amont',  desc: "La couleur du flux = celle du nœud d'origine" },
  { id: 'aval',   label: 'Aval',   desc: 'La couleur du flux = celle du nœud de destination' },
];

// ---- Palettes (l'habillage : choix des teintes) ------------------------------
//  Chaque palette fournit : fin (3 financeurs), cat (9 types d'acteur),
//  group (6 familles de destination), flux (sémantique national/importé), neutral.
const PALETTES = {
  institutionnel: {
    label: 'Institutionnel', note: 'Sobre, type agence statistique : bleus + neutres chauds, un accent terre pour les imports.',
    fin:   { secu: '#235e84', amc: '#d2a24c', menages: '#4f9e7a' },
    cat:   { hop_pub: '#235e84', hop_priv: '#3f7aa0', ville: '#4f97a6', labo: '#5fb0a6', transport: '#9cc1cc', medicament: '#7d6aa0', optique: '#9d8ab4', dm: '#bcaecb', interm: '#4a3f72' },
    group: { salaires: '#3f8f67', revenus: '#62a585', charges: '#7a8794', biens: '#bd6b3c', prelevements: '#6b7480', autres: '#aeb3b9' },
    flux:  { sante: '#3f8f67', autreFR: '#c0913f', industrie: '#3f6fb0', import: '#b04a30', prelev: '#6b7480' },
    neutral: '#9aa3ab',
  },
  fluxchaud: {
    label: 'Flux chaud-froid', note: 'Diverge du public (froid) vers les sorties (chaud) : ce qui reste = bleu-vert, ce qui part = ambre/rouge.',
    fin:   { secu: '#1d6a8c', amc: '#e0843b', menages: '#3f9e9a' },
    cat:   { hop_pub: '#1d6a8c', hop_priv: '#2f88a0', ville: '#3f9e9a', labo: '#5bb0a2', transport: '#9bc6c2', medicament: '#caa14e', optique: '#d8b36a', dm: '#e0c488', interm: '#b5703a' },
    group: { salaires: '#2f8f86', revenus: '#4faaa0', charges: '#b59a5e', biens: '#c85c39', prelevements: '#8a8f7a', autres: '#d98a4f' },
    flux:  { sante: '#2f8f86', autreFR: '#d99a45', industrie: '#3f7fb0', import: '#c4452a', prelev: '#8a8f7a' },
    neutral: '#9aa3ab',
  },
  categoriel: {
    label: 'Catégoriel doux', note: 'Palette qualitative apaisée : chaque type bien distinct, sans agressivité.',
    fin:   { secu: '#5b8aa6', amc: '#d4a15a', menages: '#7bab78' },
    cat:   { hop_pub: '#5b8aa6', hop_priv: '#6fb0aa', ville: '#7bab78', labo: '#8a86b8', transport: '#a9c0cf', medicament: '#b0728f', optique: '#c47b5a', dm: '#d4a15a', interm: '#7a6ea0' },
    group: { salaires: '#7bab78', revenus: '#6fb0aa', charges: '#9aa0a6', biens: '#c47b5a', prelevements: '#8a86b8', autres: '#c3c7cc' },
    flux:  { sante: '#7bab78', autreFR: '#d4a15a', industrie: '#5b8aa6', import: '#c47b5a', prelev: '#9aa0a6' },
    neutral: '#9aa3ab',
  },
  editorial: {
    label: 'Graphite', note: 'Graphite monochrome + un accent terre : le récit (imports, sorties) ressort, le reste s\u2019efface.',
    fin:   { secu: '#3a4048', amc: '#b59250', menages: '#767d86' },
    cat:   { hop_pub: '#3a4048', hop_priv: '#4a5159', ville: '#5a626b', labo: '#6b727b', transport: '#8a9098', medicament: '#767d86', optique: '#969ca4', dm: '#b0b5bc', interm: '#4a5159' },
    group: { salaires: '#5a626b', revenus: '#6b727b', charges: '#8a9098', biens: '#c0492e', prelevements: '#767d86', autres: '#b0b5bc' },
    flux:  { sante: '#5a626b', autreFR: '#b59250', industrie: '#4a5159', import: '#c0492e', prelev: '#767d86' },
    neutral: '#9aa3ab',
  },
};
const PALETTE_LIST = [
  { id: 'institutionnel', label: 'Institutionnel' },
  { id: 'fluxchaud', label: 'Flux chaud-froid' },
  { id: 'categoriel', label: 'Catégoriel doux' },
  { id: 'editorial', label: 'Graphite' },
];
const LEVELS = [ { id: 'detaille', label: 'Détaillé' }, { id: 'agrege', label: 'Agrégé' } ];

// ---- Professions (filtre liste déroulante) -----------------------------------
const PROFESSIONS = [
  { id: 'medecins',     label: 'Médecins (généralistes + spécialistes)', actorIds: ['mg', 'ms'] },
  { id: 'ide',          label: 'Infirmiers (IDE)',          actorIds: ['ide'] },
  { id: 'kines',        label: 'Masseurs-kinésithérapeutes', actorIds: ['mk'] },
  { id: 'sages_femmes', label: 'Sages-femmes',              actorIds: ['sage_femmes'] },
  { id: 'dentistes',    label: 'Chirurgiens-dentistes',     actorIds: ['dentistes'] },
  { id: 'autres_ps',    label: 'Autres auxiliaires médicaux', actorIds: ['autres_ps'] },
  { id: 'biologistes',  label: 'Biologistes / laboratoires', actorIds: ['labos'] },
  { id: 'pharmaciens',  label: "Pharmaciens d'officine",     actorIds: ['pharmacies'] },
  { id: 'opticiens',    label: 'Opticiens',                 actorIds: ['opticiens'] },
  { id: 'audio_dm',     label: 'Audioprothésistes',         actorIds: ['audio'] },
  { id: 'distrib_dm',   label: 'Distributeurs DM',          actorIds: ['distrib_dm'] },
  { id: 'transporteurs', label: 'Transporteurs (ambulances, VSL, taxis)', actorIds: ['transports'] },
];

const PERIMETRES = {
  csbm:  { label: 'CSBM', full: 'Consommation de soins et de biens médicaux', note: 'Soins hospitaliers + ville + médicaments + dispositifs + transports. Exclut prévention, soins de longue durée, gestion.' },
  ondam: { label: 'ONDAM', full: "Objectif national des dépenses d'assurance maladie", note: 'Vue par sous-objectifs (annexe 5 LFSS 2023), recalés sur les montants votés : soins de ville, établissements de santé, médico-social, FIR, autres prises en charge. Financé par l\u2019Assurance maladie + État ; aval masqué.' },
  dcsi:  { label: 'DCSi', full: 'Dépense courante de santé au sens international', note: 'Périmètre le plus large (325 Md€ en 2023) : CSBM + soins de longue durée + prévention + gouvernance.' },
};

// ---- Sources (affinées par poste) --------------------------------------------
const SRC = {
  drees:   { label: 'DREES — Comptes de la santé 2023', url: 'https://drees.solidarites-sante.gouv.fr/publications-communique-de-presse-documents-de-reference/panoramas-de-la-drees/250911_Panorama_CdSante' },
  fin:     { label: 'DREES — Financement de la CSBM (fiche 18)', url: 'https://drees.solidarites-sante.gouv.fr/sites/default/files/2023-11/Fiche%2018%20-%20Le%20financement%20de%20la%20consommation%20de%20soins%20et%20de%20biens%20m%C3%A9dicaux.pdf' },
  cnam:    { label: 'CNAM — Rapports « Charges et produits »', url: 'https://www.assurance-maladie.ameli.fr/etudes-et-donnees/par-theme/rapports-charges-produits-assurance-maladie/rapports-charges-et-produits' },
  carmf:   { label: 'CARMF — Revenus des médecins libéraux', url: 'https://www.carmf.fr/page.php?page=chiffrescles/statistiques/revenus.htm' },
  carpimko:{ label: 'CARPIMKO — Revenus IDE/MK libéraux', url: 'https://www.carpimko.com' },
  ccsf:    { label: 'CARCDSF — Revenus dentistes & sages-femmes', url: 'https://www.carcdsf.fr' },
  urssaf:  { label: 'URSSAF / ACOSS — Cotisations sociales', url: 'https://www.urssaf.org/accueil/observatoire-economique.html' },
  insee:   { label: 'INSEE — Comptes nationaux (salaires, branches)', url: 'https://www.insee.fr/fr/statistiques/8242387' },
  fhf:     { label: 'FHF — Finances hospitalières publiques', url: 'https://www.fhf.fr' },
  fhp:     { label: 'FHP — Hospitalisation privée', url: 'https://www.fhp.fr' },
  atih:    { label: 'ATIH — Analyse financière des hôpitaux', url: 'https://www.atih.sante.fr' },
  leem:    { label: 'LEEM — Économie du médicament', url: 'https://www.leem.org/economie-et-financement' },
  snitem:  { label: 'SNITEM — Dispositifs médicaux', url: 'https://www.snitem.fr' },
  douanes: { label: 'Douanes — Commerce extérieur pharma/DM', url: 'https://www.douane.gouv.fr/la-douane/opendata' },
  ocde:    { label: 'OCDE — Health at a Glance', url: 'https://www.oecd.org/health/health-at-a-glance/' },
};

const ROLE_CAT = {
  hop_pub: { txt: "Établissements publics de santé (CHU, CH, hôpitaux locaux, psychiatrie publique). Cœur du système hospitalier, financés à plus de 90 % par l'Assurance maladie via la tarification à l'activité et des dotations (MIG/MERRI). La masse salariale statutaire représente ≈ 60-68 % des charges ; les achats de médicaments et dispositifs passent largement par les centrales d'achat et les pharmacies à usage intérieur. Sous tension budgétaire récurrente, avec des plans de soutien à l'investissement (Ségur).", src: ['drees', 'atih', 'fhf'] },
  hop_priv: { txt: "Hospitalisation privée : cliniques commerciales (à but lucratif) et établissements privés non lucratifs (ESPIC, dont les centres de lutte contre le cancer). Les honoraires des médecins libéraux qui y exercent sont facturés en sus. Le modèle économique dégage un résultat pouvant être distribué (dividendes) pour le secteur lucratif, contrairement au public. Forte croissance de l'activité ces dernières années.", src: ['drees', 'fhp', 'cnam'] },
  ville: { txt: "Professionnels de santé libéraux exerçant en cabinet de ville (médecins, infirmiers, kinésithérapeutes, sages-femmes, dentistes…). Rémunérés à l'acte et par forfaits ; le revenu net se dégage après charges de cabinet, cotisations sociales (URSSAF) et cotisations retraite (caisses autonomes CARMF, CARPIMKO, CARCDSF). Le taux de prise en charge par l'Assurance maladie varie fortement selon la profession et le secteur conventionnel.", src: ['cnam', 'carmf', 'drees'] },
  labo: { txt: "Laboratoires de biologie médicale (analyses). Secteur très consolidé autour de grands groupes capitalistiques. Les réactifs et automates sont largement importés. Hors tests Covid (classés en prévention), l'activité courante est financée majoritairement par l'AMO, avec une régulation tarifaire pluriannuelle négociée avec la profession.", src: ['drees', 'cnam'] },
  transport: { txt: "Transports sanitaires : ambulances, véhicules sanitaires légers (VSL) et taxis conventionnés. Financés à plus de 90 % par l'Assurance maladie. Poste en forte croissance, sensible au carburant et au parc de véhicules ; sujet récurrent de maîtrise des dépenses (covoiturage, plateformes de régulation).", src: ['drees', 'cnam'] },
  medicament: { txt: "Pharmacies d'officine : distribution du médicament et des produits de santé en ville. La part qui rémunère réellement le réseau officinal (marge + honoraires de dispensation) ne représente qu'une fraction du flux ; l'essentiel correspond au coût des médicaments, reversé aux laboratoires via les grossistes-répartiteurs. Enjeu de souveraineté (principes actifs souvent importés) et de lutte contre les pénuries.", src: ['drees', 'leem'] },
  optique: { txt: "Optique médicale (verres, montures, lentilles). Poste à très forte composante « produit » (souvent importé) et faible reste à l'Assurance maladie : financé majoritairement par les complémentaires et les ménages. La réforme « 100 % santé » a introduit un panier intégralement remboursé.", src: ['drees', 'snitem'] },
  dm: { txt: "Distribution des dispositifs médicaux (audioprothèses, orthopédie, matériel à domicile, pansements…). Marché très internationalisé et innovant. Financement partagé AMO / complémentaires / ménages selon le produit ; l'audioprothèse est concernée par le « 100 % santé ».", src: ['drees', 'snitem'] },
  interm: { txt: "Maillon logistique entre les fabricants/laboratoires et les acheteurs (officines, hôpitaux). Capte une marge de distribution et reverse l'essentiel du flux aux producteurs — dont une part importante d'importations. Soumis à des obligations de service public (continuité d'approvisionnement).", src: ['leem', 'snitem'] },
  ij: { txt: "Indemnités journalières versées par l'Assurance maladie pour compenser la perte de revenu lors des arrêts (maladie, maternité/paternité, accidents du travail et maladies professionnelles). Pur revenu de remplacement, sans production de soin : compté dans le sous-objectif « soins de ville » de l'ONDAM et dans la DCSi, mais hors CSBM. Poste très dynamique, suivi de près dans les débats sur la maîtrise des dépenses.", src: ['drees', 'cnam'] },
  esms: { txt: "Secteur médico-social : EHPAD et établissements/services pour personnes âgées et en situation de handicap. Financement partagé entre l'Assurance maladie (soins), la CNSA, les départements (dépendance) et les ménages (hébergement). Compté dans l'ONDAM (contribution de l'AM) et la DCSi au titre des soins de longue durée, mais hors CSBM. Enjeu majeur du vieillissement démographique.", src: ['drees'] },
  gestion: { txt: "Coûts de gestion du système (administration des régimes obligatoires et des organismes complémentaires) et prévention institutionnelle. Postes structurels de la DCSi situés hors CSBM, qui mesurent le « coût de fonctionnement » du système de santé au-delà des seuls soins.", src: ['drees'] },
};
const ROLE_NODE = {
  fir: { txt: "Fonds d'intervention régional : enveloppe gérée par les ARS (≈ 4 Md€) — permanence des soins, prévention, coordination, investissement. Sous-objectif ONDAM à part entière.", src: ['drees'] },
  autres_ondam: { txt: "Sous-objectif « Autres prises en charge » de l'ONDAM : dotations à des opérateurs (Santé publique France, ANSM, HAS, ATIH, ANAP…), soins des Français à l'étranger, fonds divers.", src: ['drees'] },
  grossistes: { txt: 'Grossistes-répartiteurs : assurent la distribution du médicament vers les officines (obligations de service public). Reversent l\u2019essentiel du flux aux laboratoires (produits finis et matières premières, largement importés).', src: ['leem', 'douanes'] },
  centrales: { txt: "Centrales d'achat et groupements hospitaliers (UniHA, RESAH, UGAP) : mutualisent les achats des établissements (médicaments hospitaliers, dispositifs, consommables, équipements). Optimisent les coûts mais concentrent une forte part importée.", src: ['atih', 'snitem', 'leem'] },
};
const ROLE_GROUP = {
  salaires: { txt: 'Salaires nets versés aux personnels salariés du secteur. Reste dans l\u2019économie française (revenus de personnes physiques).', src: ['drees', 'insee', 'fhf'] },
  revenus: { txt: 'Revenus nets d\u2019activité des professionnels libéraux, après charges et cotisations. Restent en France. Sources de référence : caisses autonomes (CARMF, CARPIMKO, CARCDSF).', src: ['carmf', 'carpimko', 'ccsf'] },
  charges: { txt: 'Charges externes : biens et services achetés à d\u2019autres secteurs (immobilier, énergie, maintenance, services administratifs).', src: ['atih', 'fhf', 'insee'] },
  biens: { txt: 'Biens médicaux et intrants. Part importante quittant le territoire (importations), variable selon le produit.', src: ['leem', 'snitem', 'douanes'] },
  prelevements: { txt: 'Cotisations sociales et impôts assis sur l\u2019activité (URSSAF, caisses, taxe sur les salaires des hôpitaux). Flux qui retourne en partie au financement du système.', src: ['urssaf', 'drees'] },
  autres: { txt: 'Dividendes, résultats mis en réserve, écarts d\u2019arrondis et postes résiduels.', src: ['cnam', 'fhp'] },
};
const ROLE_FIN = {
  amo: { txt: 'Assurance maladie obligatoire (CNAM et autres régimes). Cœur du financement : ≈ 77 % de la CSBM. Pilotée par l’ONDAM voté en LFSS.', src: ['drees', 'fin'] },
  etat: { txt: 'État et solidarité : AME, Complémentaire santé solidaire (C2S), dotations hospitalières (MIG), prévention. Part directe faible sur la CSBM, rôle majeur hors CSBM.', src: ['drees', 'fin'] },
  fir: { txt: "Fonds d'intervention régional : enveloppe gérée par les ARS (≈ 4 Md€), financée par l'AMO/État, fléchée vers permanence des soins, prévention, coordination et investissement.", src: ['drees'] },
  coll: { txt: 'Collectivités locales (communes, départements, régions) : PMI, centres de santé, prévention de proximité. Contribution marginale à la CSBM.', src: ['drees'] },
  secu: { txt: 'Régimes obligatoires d\u2019assurance maladie + État. Premier financeur : ≈ 80 % de la CSBM (≈ 199 Md€). Piloté par l\u2019ONDAM.', src: ['drees', 'fin'] },
  amc: { txt: 'Mutuelles, institutions de prévoyance et assureurs. ≈ 12 % de la CSBM. Poids fort sur dentaire, optique, audio (100 % santé).', src: ['fin'] },
  menages: { txt: 'Reste à charge après remboursements. ≈ 7,5 % de la CSBM, parmi les plus bas de l\u2019OCDE.', src: ['fin', 'ocde'] },
};

const NOTE_METHODO = "Agrégats (CSBM, financement) : DREES, Comptes de la santé 2023. Acteurs, intermédiaires et destinations reprennent un découpage de travail : montants estimés à raffiner (CARMF/CARPIMKO/CARCDSF pour les revenus libéraux, ATIH/FHF pour les charges hospitalières, LEEM/SNITEM/Douanes pour les biens et imports, URSSAF pour les prélèvements). Nœuds hachurés = estimation.";

// Sous-objectifs ONDAM (regroupement des acteurs de 1er rang)
const ONDAM_OBJ = {
  hop_pub: 'Établissements de santé', hop_priv: 'Établissements de santé',
  ville: 'Soins de ville', labo: 'Soins de ville',
  transport: 'Transports sanitaires',
  medicament: 'Produits & dispositifs', optique: 'Produits & dispositifs', audio: 'Produits & dispositifs', dm: 'Produits & dispositifs',
  interm: 'Produits & dispositifs',
  esms: 'Médico-social / SLD', ij: 'Indemnités journalières', gestion: 'Prévention & gestion',
};
const ONDAM_ORDER = ['Établissements de santé', 'Soins de ville', 'Médico-social / SLD', 'Indemnités journalières', 'Transports sanitaires', 'Produits & dispositifs', 'Prévention & gestion'];

window.HF_DATA = {
  YEARS, DEFAULT_YEAR, FINANCEURS, FIN_DETAIL, SECU_SET, CATS, GROUPS, DESTINATIONS, ACTEURS,
  AGG_ACTEURS, AGG_DEST, AGG_ACTEUR_MAP, COLOR_MODES, LEVELS, PROFESSIONS, PERIMETRES, SRC,
  ONDAM_OBJ, ONDAM_ORDER, ONDAM_SO,
  ROLE_CAT, ROLE_NODE, ROLE_GROUP, ROLE_FIN, NOTE_METHODO, buildBase, buildGraph,
};
})();
