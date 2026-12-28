// Import des comptes de la santé de la DREES.
//
// Source : jeu de données « cns_financement » de data.drees (édition 2026 des
// comptes de la santé), dont l'extrait 2021-2025 est conservé tel quel dans
// sources/drees/cns_financement-2021-2025.csv (voir sources/drees/LISEZMOI.md).
//
// Le module dérive de cet extrait, selon les règles de correspondance écrites
// dans data/consommation.json (champ « drees » de chaque offreur et poste hors
// CSBM) :
//   - le financement de chaque offreur et de chaque poste hors CSBM, par année
//     et par financeur (Md€) ;
//   - les agrégats de data/agregats.json : CSBM, DCSi et leur financement.
//
// Les tests (tests/drees.test.mjs) refont ce calcul et vérifient que les
// fichiers servis lui sont identiques. Pour mettre à jour les données après
// une nouvelle édition : remplacer l'extrait, ajuster EDITION et les années,
// puis lancer `node outils/importer-drees.mjs --ecrire` (sans option : comparaison
// seule, rien n'est écrit).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';
import * as EC from './exercice-coordonne.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const EXTRAIT = 'sources/drees/cns_financement-2021-2025.csv';
export const SOURCE = 'drees_cns';
export const DATE_CONTROLE = '2026-12-06';

// Financeurs de la DREES → financeurs détaillés du diagramme.
export const FINANCEURS_DREES = { f110: 'amo', f120: 'etat', f200: 'amc', f300: 'menages', f400: 'entreprises' };
const CODES = Object.keys(FINANCEURS_DREES);

// Postes dont la DREES ne publie que le total « organismes complémentaires et
// ménages » (f200-f300) : la part de chacun est obtenue par différence entre
// le poste parent et ses autres composantes, qui sont toutes publiées.
// Depuis la version 0.26.0, les trois familles d'organismes complémentaires
// (f210, f220, f230) sont obtenues de la même façon.
export const POSTES_PAR_DIFFERENCE = {
  p22200: { parent: 'p22000', autres: ['p22100', 'p22300'], financeurs: ['f200', 'f300', 'f210', 'f220', 'f230'] },
};

const md = euros => Math.round(euros / 1e3) / 1e6; // euros → Md€, au millier d'euros près
const arrondi = x => Math.round(x * 1e6) / 1e6;

// Lit l'extrait CSV : table[annee][poste] = { libelle, montants: { f110: Md€, … } }.
export function lireExtrait(texte = fs.readFileSync(path.join(RACINE, EXTRAIT), 'utf8')) {
  const lignes = texte.replace(/^﻿/, '').trim().split('\n');
  const entete = lignes.shift().split(';');
  const col = nom => entete.indexOf(nom);
  const table = {};
  for (const ligne of lignes) {
    const c = ligne.split(';');
    const annee = c[col('annee')], poste = c[col('poste')];
    const t = (table[annee] = table[annee] || {});
    const p = (t[poste] = t[poste] || { libelle: c[col('poste_lib')], montants: {} });
    p.montants[c[col('financeur')]] = md(Number(c[col('montant')]));
  }
  return table;
}

// Montants d'un poste pour une année, par financeur DREES, y compris les
// financeurs obtenus par différence.
export function montantsPoste(table, annee, poste) {
  const p = table[annee] && table[annee][poste];
  if (!p) throw new Error(`Poste ${poste} absent de l'extrait pour ${annee}`);
  const m = { ...p.montants };
  const regle = POSTES_PAR_DIFFERENCE[poste];
  if (regle) for (const f of regle.financeurs) {
    if (f in m) continue;
    m[f] = arrondi(montantsPoste(table, annee, regle.parent)[f] - regle.autres.reduce((s, q) => s + montantsPoste(table, annee, q)[f], 0));
  }
  return m;
}

// Financement d'une liste de postes, en financeurs du diagramme.
function financementPostes(table, annee, postes, financeurs) {
  const r = Object.fromEntries(financeurs.map(f => [f, 0]));
  for (const poste of postes) {
    const m = montantsPoste(table, annee, poste);
    for (const code of CODES) {
      const f = FINANCEURS_DREES[code];
      if (!(f in r)) { if (m[code]) throw new Error(`${poste} ${annee} : financeur ${code} non prévu`); continue; }
      r[f] = arrondi(r[f] + (m[code] || 0));
    }
  }
  return r;
}

export function annees(table) {
  return Object.keys(table).sort();
}

// Dérive le financement de chaque élément (offreur ou poste hors CSBM) qui porte
// une règle « drees ». Renvoie { id: { par_annee, statut, reference, methode } }.
export function deriverElements(table, elements, financeurs) {
  const ans = annees(table);
  const res = {};
  // groupes d'éléments qui se partagent les mêmes postes (répartition par poids)
  const cle = e => e.drees.postes.join('+');
  const poidsTotal = {};
  for (const e of elements) if (e.drees.poids) poidsTotal[cle(e)] = (poidsTotal[cle(e)] || 0) + e.drees.poids.valeur;
  // poids propres à chaque année (« parts_annuelles », version 0.93) : parts de somme 1

  for (const e of elements) {
    const { postes, poids } = e.drees;
    const part = poids ? poids.valeur / poidsTotal[cle(e)] : 1;
    const par_annee = {};
    for (const a of ans) {
      const f = financementPostes(table, a, postes, financeurs);
      par_annee[a] = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, arrondi(v * (poids && poids.parts_annuelles ? poids.parts_annuelles[a] : part))]));
    }
    // dernier élément d'un groupe réparti par poids : il reçoit le reste, pour
    // que la somme du groupe égale le poste publié au millier d'euros près
    const groupe = poids ? elements.filter(x => x.drees.poids && cle(x) === cle(e)) : [];
    if (groupe.length && groupe[groupe.length - 1] === e) {
      for (const a of ans) {
        const total = financementPostes(table, a, postes, financeurs);
        for (const f of Object.keys(total)) {
          const autres = groupe.slice(0, -1).reduce((s, x) => s + res[x.id].par_annee[a][f], 0);
          par_annee[a][f] = arrondi(total[f] - autres);
        }
      }
    }
    const derives = postes.filter(p => POSTES_PAR_DIFFERENCE[p]);
    res[e.id] = {
      par_annee,
      statut: poids ? 'estime' : (postes.length > 1 || derives.length ? 'calcule' : 'officiel'),
      id: e.id, postes, part, derives, ...(poids && poids.parts_annuelles ? { parts: ans.map(a => poids.parts_annuelles[a]) } : {}),
    };
  }

  // Report d'un montant négatif publié : un flux ne peut être négatif dans le
  // diagramme. Le montant négatif d'un financeur (par exemple le reste à charge
  // des sages-femmes) est porté à zéro et compensé sur le financeur
  // « contrepartie » du même élément ; l'opération inverse est faite sur
  // l'élément désigné. Totaux par élément et par financeur inchangés.
  for (const e of elements) {
    const r = e.drees.report_negatif;
    if (!r) continue;
    for (const a of ans) {
      const x = res[e.id].par_annee[a], y = res[r.vers].par_annee[a];
      for (const f of Object.keys(x)) {
        if (x[f] >= 0 || f === r.contrepartie) continue;
        const n = x[f];
        x[f] = 0; x[r.contrepartie] = arrondi(x[r.contrepartie] + n);
        y[f] = arrondi(y[f] + n); y[r.contrepartie] = arrondi(y[r.contrepartie] - n);
        res[e.id].reports = (res[e.id].reports || []).concat(`${a} : ${f} ${n.toFixed(3).replace('.', ',')} Md€`);
        res[r.vers].recoit = (res[r.vers].recoit || []).concat(`${a} (${e.id})`);
      }
    }
  }
  for (const r of Object.values(res)) if ((r.reports || r.recoit) && r.statut === 'officiel') r.statut = 'calcule';
  return res;
}

const listeAnnees = ans => `${ans[0]} à ${ans[ans.length - 1]}`;
const codesFinanceurs = financeurs => CODES.filter(c => financeurs.includes(FINANCEURS_DREES[c])).join(', ');

// Texte de référence d'un élément dérivé.
export function reference(table, d, financeurs) {
  const ans = annees(table), a = ans[ans.length - 1];
  const postes = d.postes.map(p => `${p} « ${table[a][p].libelle} »`).join(' + ');
  return `data.drees, jeu « cns_financement » (comptes de la santé, édition 2026), poste${d.postes.length > 1 ? 's' : ''} ${postes} ; financeurs ${codesFinanceurs(financeurs)} ; années ${listeAnnees(ans)}. Extrait conservé dans ${EXTRAIT}.`;
}

// Méthode d'un élément dérivé (vide s'il est repris tel quel).
export function methode(d, nomVers) {
  const phrases = [];
  if (d.postes.length > 1) phrases.push('Somme des postes DREES indiqués, financeur par financeur.');
  for (const p of d.derives) {
    const r = POSTES_PAR_DIFFERENCE[p];
    phrases.push(`Pour le poste ${p}, la DREES ne publie que le total « organismes complémentaires et ménages » : la part de chacun est obtenue par différence entre le poste ${r.parent} et les postes ${r.autres.join(' et ')}.`);
  }
  const pc = x => `${(100 * x).toFixed(1).replace('.', ',')} %`;
  if (d.parts) {
    const de = `de ${pc(Math.min(...d.parts))} à ${pc(Math.max(...d.parts))}`;
    phrases.push(d.id === 'espic'
      ? `Part des établissements privés à but non lucratif dans les soins hospitaliers publics, publiée chaque année par les comptes de la santé (${de} selon l’année), appliquée à chaque financeur. La somme des ESPIC, des CHU et des centres hospitaliers égale le montant publié.`
      : `Ce que ne reçoivent pas les ESPIC se partage entre CHU et centres hospitaliers selon les produits versés par l’assurance maladie en 2022 (ATIH), dernière année publiée. La part obtenue (${de} selon l’année) est appliquée à chaque financeur.`);
  }
  else if (d.part !== 1) phrases.push(`Part estimée du poste : ${(100 * d.part).toFixed(1).replace('.', ',')} %, appliquée à chaque financeur et à chaque année (poids relatif) ; le dernier offreur du groupe reçoit le reste d'arrondi. La somme des offreurs qui se partagent le poste égale exactement le montant publié.`);
  if (d.reports) phrases.push(`Montant négatif publié pour le reste à charge (${d.reports.join(' ; ')}) : porté à zéro et compensé sur les organismes complémentaires ; l'opération inverse est faite sur « ${nomVers} », pour que les totaux par financeur restent ceux de la DREES. La DREES ne détaille pas le partage entre complémentaires et ménages pour ce poste.`);
  if (d.recoit) phrases.push(`Reçoit la compensation du montant négatif de reste à charge publié pour les sages-femmes (${d.recoit.join(' ; ')}) : reste à charge diminué et complémentaires augmentées d'autant ; totaux par financeur inchangés.`);
  return phrases.join(' ');
}

// Agrégats par année : CSBM, DCSi et leur financement.
export function deriverAgregats(table) {
  const res = {};
  for (const a of annees(table)) {
    const m = poste => montantsPoste(table, a, poste);
    const fin = (poste, codes) => Object.fromEntries(codes.map(c => [FINANCEURS_DREES[c], m(poste)[c] || 0]));
    res[a] = {
      csbm: m('p00000').f000, dcsi: m('d00000').f000,
      financement_csbm: fin('p00000', ['f110', 'f120', 'f200', 'f300']),
      financement_dcsi: fin('d00000', CODES),
    };
  }
  return res;
}

// Niveau 2 (detail_offreurs, règle « postes ») : financement de chaque membre
// d'un offreur, lu dans les sous-postes de la DREES. Trois règles :
//   - financeurs publiés ensemble (« f200-f300 », organismes complémentaires et
//     ménages) : partagés selon la proportion du poste de l'offreur parent
//     l'année considérée (statut « estime ») ;
//   - poste obtenu par différence (POSTES_PAR_DIFFERENCE) : statut « calcule » ;
//   - ajustement au parent : la somme des membres doit égaler, financeur par
//     financeur, le financement de l'offreur (qui peut porter un report de
//     montant négatif) ; l'écart, au-delà de l'arrondi, est réparti entre les
//     membres au prorata de leur montant pour ce financeur (statut « calcule »).
const SEUIL_AJUSTEMENT = 2e-6;
const LIBELLES_FINANCEURS = { amo: 'assurance maladie', etat: 'État', amc: 'organismes complémentaires', menages: 'ménages' };
export function deriverMembres(table, consommation, financeurs = ['amo', 'etat', 'amc', 'menages'], retraitsSous = {}) {
  const ans = annees(table);
  const res = {};
  for (const g of consommation.detail_offreurs || []) {
    if (g.regle !== 'postes' || !g.membres.length) continue;
    const parent = consommation.offreurs.find(o => o.id === g.offreur);
    if (!parent) throw new Error(`detail_offreurs : offreur ${g.offreur} inconnu`);
    const etat = Object.fromEntries(g.membres.map(m => [m.id, { par_annee: {}, partages: [], derives: m.drees.postes.filter(p => POSTES_PAR_DIFFERENCE[p]), ajustements: [], negatifs: [] }]));
    for (const a of ans) {
      const p = parent.financement.par_annee[a];
      for (const m of g.membres) {
        const r = Object.fromEntries(financeurs.map(f => [f, 0]));
        for (const poste of m.drees.postes) {
          const x = montantsPoste(table, a, poste);
          for (const code of CODES) {
            const f = FINANCEURS_DREES[code];
            if (f in r && x[code]) r[f] += x[code];
          }
          const conjoint = x['f200-f300'];
          if (conjoint != null && x.f200 == null && x.f300 == null) {
            const k = p.amc + p.menages ? p.amc / (p.amc + p.menages) : 0.5;
            r.amc += conjoint * k; r.menages += conjoint * (1 - k);
            etat[m.id].partages.push(`${a} (${poste})`);
          }
        }
        // montant négatif publié (par exemple un reste à charge négatif) : mis à
        // zéro et reporté, par l'ajustement ci-dessous, sur les autres membres
        // financés par le même financeur (un flux du diagramme est positif)
        // structures d'exercice coordonné : part du membre retirée (centres de santé)
        const ret = retraitsSous[m.id] && retraitsSous[m.id][a];
        if (ret) { for (const f of financeurs) r[f] -= ret[f] || 0; etat[m.id].retire = true; }
        for (const f of financeurs) if (r[f] < 0) { etat[m.id].negatifs.push(`${a}, ${LIBELLES_FINANCEURS[f] || f} : ${arrondi(r[f]).toString().replace('-', '−').replace('.', ',')}\u00a0Md€`); r[f] = 0; }
        etat[m.id].par_annee[a] = Object.fromEntries(Object.entries(r).map(([f, v]) => [f, arrondi(v)]));
      }
      // ajustement au financement du parent, financeur par financeur
      for (const f of financeurs) {
        const somme = g.membres.reduce((s, m) => s + etat[m.id].par_annee[a][f], 0);
        const ecart = arrondi(p[f] - somme);
        if (!ecart) continue;
        const porteurs = g.membres.filter(m => etat[m.id].par_annee[a][f] > 0);
        const base = porteurs.reduce((s, m) => s + etat[m.id].par_annee[a][f], 0);
        porteurs.forEach((m, i) => {
          const x = etat[m.id].par_annee[a];
          // le dernier porteur reçoit le reste, pour une somme exacte
          x[f] = i === porteurs.length - 1
            ? arrondi(p[f] - g.membres.filter(n => n !== m).reduce((s, n) => s + etat[n.id].par_annee[a][f], 0))
            : arrondi(x[f] + ecart * x[f] / base);
          if (Math.abs(ecart) > SEUIL_AJUSTEMENT) etat[m.id].ajustements.push(`${a}, ${LIBELLES_FINANCEURS[f] || f}`);
        });
      }
    }
    for (const m of g.membres) {
      const e = etat[m.id];
      e.ajustements = [...new Set(e.ajustements)];
      res[m.id] = {
        ...e, postes: m.drees.postes,
        statut: e.partages.length || e.retire ? 'estime' : (m.drees.postes.length > 1 || e.derives.length || e.ajustements.length || e.negatifs.length ? 'calcule' : 'officiel'),
        parent: parent.libelle,
      };
    }
  }
  return res;
}

// Méthode du financement d'un membre de niveau 2 (vide s'il est repris tel quel).
export function methodeMembre(d) {
  const phrases = [];
  if (d.postes.length > 1) phrases.push('Somme des postes DREES indiqués, financeur par financeur.');
  for (const p of d.derives) {
    const r = POSTES_PAR_DIFFERENCE[p];
    phrases.push(`Pour le poste ${p}, la DREES ne publie que le total « organismes complémentaires et ménages » : la part de chacun est obtenue par différence entre le poste ${r.parent} et les postes ${r.autres.join(' et ')}.`);
  }
  if (d.partages.length) phrases.push(`La DREES ne publie, pour ce sous-poste, que le total « organismes complémentaires et ménages » (f200-f300) : il est partagé entre les deux selon la proportion du poste de « ${d.parent} » la même année (estimation, ${d.partages.length} année${d.partages.length > 1 ? 's' : ''}). Sécurité sociale et État sont repris tels quels.`);
  if (d.negatifs && d.negatifs.length) phrases.push(`Montant négatif publié par la DREES (${d.negatifs.join(' ; ')}) : mis à zéro et reporté sur les autres sous-postes du même financeur, au prorata.`);
  if (d.retire) phrases.push('Part des centres de santé retirée (catégorie « Structures d’exercice coordonné ») : actes de la profession dans les centres d’après Open DAMIR, portés au champ des comptes de la santé (estimation).');
  if (d.ajustements.length) phrases.push(`Ajusté au financement de « ${d.parent} » (${d.ajustements.join(' ; ')}) : l’écart entre l’offreur et la somme de ses sous-postes (report d’un montant négatif publié, arrondis) est réparti entre les membres au prorata de leur montant pour ce financeur.`);
  return phrases.join(' ');
}

// Niveaux de la colonne des financeurs (detail_financeurs, règle « postes »,
// version 0.26.0) : financement de chaque membre (famille d'organismes
// complémentaires : f210, f220, f230), offreur par offreur, lu dans les mêmes
// postes que l'offreur. Règles :
//   - part de chaque famille dans la somme des postes de l'offreur, appliquée
//     au financement de l'offreur par le financeur parent (amc) : pour un
//     offreur qui a un seul poste, sans poids ni report, c'est le montant
//     publié ; pour un offreur réparti par un poids (hôpitaux publics), la
//     part est celle du poste partagé ;
//   - report d'un montant négatif (report_negatif) : le montant reporté sur le
//     financeur parent garde la composition de l'offreur qui le reporte, des
//     deux côtés, pour que la somme des offreurs égale le montant publié de
//     chaque famille ;
//   - la dernière famille reçoit le reste d'arrondi : les familles d'un offreur
//     totalisent exactement son financement par le financeur parent.
// Structures d'exercice coordonné (calc, voir exercice-coordonne.mjs) : un
// membre n'a pas de poste ; sa composition par famille est celle des offreurs
// dont ses morceaux sont retirés, au prorata de leur montant pour le financeur.
export function deriverFinanceursDetail(table, consommation, calc = null) {
  const ans = annees(table);
  const res = {};
  const codeParent = Object.fromEntries(Object.entries(FINANCEURS_DREES).map(([c, f]) => [f, c]));
  for (const g of consommation.detail_financeurs || []) {
    if (g.regle !== 'postes' || !g.membres.length) continue;
    if (!codeParent[g.financeur]) throw new Error(`detail_financeurs : ${g.financeur} n’est pas un financeur de la DREES`);
    const codes = g.membres.map(m => m.drees.financeur);
    const par = Object.fromEntries(g.membres.map(m => [m.id, {}]));
    const ajustes = new Set();
    for (const a of ans) {
      const brut = {}, comp = {};
      for (const o of consommation.offreurs) {
        if (!o.drees) continue;
        const r = Object.fromEntries(codes.map(c => [c, 0]));
        for (const p of o.drees.postes) { const x = montantsPoste(table, a, p); for (const c of codes) r[c] += x[c] || 0; }
        const base = codes.reduce((s, c) => s + r[c], 0);
        comp[o.id] = Object.fromEntries(codes.map(c => [c, base ? r[c] / base : 1 / codes.length]));
        const cible = o.financement.par_annee[a][g.financeur] || 0;
        if (!base && cible) throw new Error(`${o.id} ${a} : ${g.financeur} sans détail par famille`);
        // part de l'offreur dans des postes partagés (poids) : même composition
        brut[o.id] = Object.fromEntries(codes.map(c => [c, comp[o.id][c] * cible]));
        brut[o.id]._cible = cible;
      }
      for (const o of consommation.offreurs) {
        if (o.drees) continue;
        const ms = calc ? calc.morceaux.filter(x => x.annee === a && x.membre === o.id) : [];
        const cible = o.financement.par_annee[a][g.financeur] || 0;
        brut[o.id] = Object.fromEntries(codes.map(c => [c, ms.reduce((s, x) => s + (x.financement[g.financeur] || 0) * comp[x.offreur][c], 0)]));
        brut[o.id]._cible = cible;
      }
      // report d'un montant négatif : composition de l'offreur qui reporte
      for (const o of consommation.offreurs) {
        const rep = o.drees && o.drees.report_negatif;
        if (!rep || rep.contrepartie !== g.financeur) continue;
        let base = 0;
        for (const p of o.drees.postes) base += montantsPoste(table, a, p)[codeParent[g.financeur]] || 0;
        // montant reporté : le financement de l'offreur avant retrait des structures d'exercice coordonné
        const retire = calc && calc.retraits[o.id] ? calc.retraits[o.id][a][g.financeur] || 0 : 0;
        const n = brut[o.id]._cible + retire - base;
        if (Math.abs(n) < 1e-9) continue;
        for (const c of codes) {
          brut[o.id][c] = comp[o.id][c] * brut[o.id]._cible;
          brut[rep.vers][c] -= n * (comp[o.id][c] - comp[rep.vers][c]);
        }
        ajustes.add(o.id); ajustes.add(rep.vers);
      }
      for (const o of consommation.offreurs) {
        const b = brut[o.id];
        let cumul = 0;
        g.membres.forEach((m, i) => {
          const c = m.drees.financeur;
          const v = i === g.membres.length - 1 ? arrondi(b._cible - cumul) : arrondi(b[c]);
          cumul = arrondi(cumul + v);
          (par[m.id][a] = par[m.id][a] || {})[o.id] = v;
        });
      }
    }
    for (const m of g.membres) res[m.id] = { par_annee: par[m.id], code: m.drees.financeur, ajustes: [...ajustes] };
  }
  return res;
}

// Applique l'import aux données (objets agregats et consommation, modifiés en place).
export function appliquer(table, agregats, consommation) {
  const ans = annees(table);
  const detail = ['amo', 'etat', 'amc', 'menages'];
  const elements = [
    ...consommation.offreurs.filter(o => o.drees).map(o => ({ e: o, financeurs: detail })),
    ...consommation.postes_hors_csbm.filter(p => p.drees).map(p => ({ e: p, financeurs: [...detail, 'entreprises'] })),
  ];
  for (const fins of [detail, [...detail, 'entreprises']]) {
    const lot = elements.filter(x => x.financeurs.length === fins.length).map(x => x.e);
    const d = deriverElements(table, lot, fins);
    for (const e of lot) {
      const r = d[e.id];
      const vers = e.drees.report_negatif && consommation.offreurs.find(o => o.id === e.drees.report_negatif.vers);
      e.financement = {
        par_annee: r.par_annee, unite: 'Md€', annee: null,
        statut: r.statut, source: SOURCE, reference: reference(table, r, fins), date_controle: DATE_CONTROLE,
        ...(methode(r, vers && vers.libelle) ? { methode: methode(r, vers && vers.libelle) } : {}),
      };
    }
  }
  // structures d'exercice coordonné (version 0.31.0) : retrait des offreurs
  // d'origine, financement des cinq membres
  const calc = EC.appliquerOffreurs(consommation, EC.calculer());
  for (const id of Object.keys(calc.retraits)) {
    const o = consommation.offreurs.find(x => x.id === id);
    o.financement.statut = 'estime';
    o.financement.methode = [o.financement.methode, EC.methodeRetrait(id, calc)].filter(Boolean).join(' ');
    o.financement.reference += ` Part des structures d’exercice coordonné : ${EC.SYNTHESE('AAAA')}, ${EC.EXTRAIT_VP} (poste p21400) et ouvrage de l’édition 2026 (fiches 11 et 12).`;
  }
  for (const o of consommation.offreurs) {
    if (o.drees) continue;
    const m = calc.membres[o.id];
    if (!m) throw new Error(`offreur ${o.id} : ni règle « drees » ni membre des structures d’exercice coordonné`);
    const centre = o.id.startsWith('cds_');
    o.financement = {
      par_annee: m.par_annee, unite: 'Md€', annee: null, statut: 'estime',
      source: centre ? 'open_damir' : 'drees_cns_2026_ouvrage',
      reference: centre
        ? `Total : data.drees, jeu « Partage volume/prix » (édition 2026), poste p21400 « Centres de santé », extrait ${EC.EXTRAIT_VP}. Part du membre et financement : Open DAMIR 2021 à 2025, établissements exécutants de catégorie 2206 (${EC.SYNTHESE('AAAA')}, sources/open-damir/centres-AAAA.tsv pour les auxiliaires) ; rémunération spécifique : rapport « Charges et produits » pour 2025, tableau 22 ; clé de l’IGAS (annexes du rapport sur les centres pluriprofessionnels, tableau 8). Méthode : docs/recherche/exercice-coordonne.md, § 8.3 et 8.5.`
        : `Total : DREES, Les dépenses de santé en 2025 (édition 2026), ${EC.STRUCTURES.mg.reference} et ${EC.STRUCTURES.ms.reference}, lignes « Structures territoriales de santé (CPTS et MSP) » et « Rémunérations sur objectifs » ; Open DAMIR 2021 à 2025 (natures de la ROSP, du forfait structure et des aides à l’installation, hors centres de santé ; nature 1927 pour le partage). Partage au prorata des montants dus au titre de l’exercice (Assurance Maladie et Cour des comptes pour les maisons de santé ; Open DAMIR par année de soins, ${EC.CPTS_EXERCICE}, pour les CPTS ; exercices 2025 estimés). Méthode : docs/recherche/exercice-coordonne.md, § 8.3, docs/recherche/aci-structures.md, § 4, et versions 0.35.0 et 0.36.0 du journal.`,
      date_controle: EC.DATE_CONTROLE_MEMBRES,
      methode: EC.methodeMembre(o.id, calc),
      ...(m.fourchette ? { fourchette_par_annee: m.fourchette } : {}),
      ...(centre ? { verifications: [{ source: 'drees_cns_volume_prix_2026', controle: 'Les trois types de centres totalisent exactement le poste p21400 de chaque année (contrôle de l’import, tests).' }] } : {}),
    };
  }
  // total publié de la catégorie : poste p21400 + lignes « Structures territoriales »
  const regroupement = consommation.regroupements_offreurs.find(r => r.id === 'agg_exercice_coordonne');
  if (regroupement) {
    const p21400 = EC.lireP21400();
    const ar = x => Math.round(x * 1e6) / 1e6;
    // version 0.35.0 (version prudente) : maisons de santé et CPTS pour la part comptée dans la CSBM
    const verse = a => calc.details[a].retenu.msp + calc.details[a].retenu.cpts;
    regroupement.total = {
      par_annee: Object.fromEntries(EC.ANNEES.map(a => [a, ar(p21400[a] / 1000 + verse(a))])),
      dont: {
        centres: { libelle: 'Centres de santé (poste p21400)', par_annee: Object.fromEntries(EC.ANNEES.map(a => [a, ar(p21400[a] / 1000)])) },
        msp_cpts: { libelle: 'Maisons de santé et CPTS (part des accords comptée dans la consommation de soins)', par_annee: Object.fromEntries(EC.ANNEES.map(a => [a, ar(verse(a))])) },
      },
      unite: 'Md€', annee: null, statut: 'calcule', source: 'drees_cns_volume_prix_2026',
      reference: `Centres de santé : data.drees, jeu « Partage volume/prix » (édition 2026), poste p21400, extrait ${EC.EXTRAIT_VP}. Maisons de santé et CPTS : DREES, Les dépenses de santé en 2025 (édition 2026), ${EC.STRUCTURES.mg.reference} et ${EC.STRUCTURES.ms.reference} (lignes « Structures territoriales de santé » et « Rémunérations sur objectifs ») ; Open DAMIR 2021 à 2025 (natures de la ROSP, du forfait structure et des aides à l’installation, hors centres de santé).`,
      date_controle: EC.DATE_CONTROLE_MEMBRES,
      methode: 'Somme du total publié des soins en centre de santé (poste p21400 de la DREES, sans détail par financeur ni par type de centre) et de la part des accords des maisons de santé et des CPTS comptée dans la consommation de soins : ligne « Structures territoriales de santé » des généralistes et des spécialistes, plus au plus l’écart que leur ligne « ROSP et contrats » laisse inexpliqué face à Open DAMIR, après retrait des forfaits des centres (version prudente). Les montants dus au titre des accords sont des repères hors champ. Total calculé à partir de montants publiés (arbitrage de l’auteur, version 0.35.1) ; le partage entre les cinq membres et entre financeurs est estimé.',
    };
  }
  // vue ONDAM (version 0.37.0) : montants dus au titre de l'exercice des deux
  // accords (dernier exercice estimé), qui remplacent dans l'assiette du poste
  // la part des maisons de santé et des CPTS comptée dans la CSBM. L'écart se
  // reporte sur le poste non rapproché.
  const posteOndam = consommation.ondam && consommation.ondam.postes.find(p => p.id === 'agg_exercice_coordonne');
  if (posteOndam) {
    const ar = x => (x == null ? null : Math.round(x * 1e3) / 1e6);
    const serie = m => Object.fromEntries(EC.ANNEES.map(a => [a, ar(calc.details[a].verses[m])]));
    const statuts = cle => Object.fromEntries(EC.ANNEES.filter(a => calc.details[a][cle] !== 'officiel' && calc.details[a][cle] !== 'calcule').map(a => [a, calc.details[a][cle]]));
    const fm = x => `${(Math.round(x * 10) / 10).toLocaleString('fr-FR')}\u00a0M€`;
    const d24 = calc.details['2024'];
    posteOndam.accords = {
      msp: {
        libelle: 'ACI des maisons de santé, montant dû au titre de l’exercice', par_annee: serie('msp'), unite: 'Md€', annee: null, statut: 'officiel',
        statut_par_annee: statuts('statutMsp'), source: 'cnam_aci_msp_2024',
        reference: 'Présentation de l’Assurance Maladie du 6 décembre 2024, p. 14 du PDF (2021 à 2023) ; Cour des comptes, septembre 2026, p. 91 (2024) ; exercice 2025 non publié, estimé.',
        methode: 'Montants publiés ; exercice non publié estimé par la dernière croissance annuelle publiée (de 2023 à 2024), la croissance ralentissant chaque année.',
        date_controle: EC.DATE_CONTROLE_MEMBRES,
      },
      cpts: {
        libelle: 'ACI des CPTS, montant dû au titre de l’exercice', par_annee: serie('cpts'), unite: 'Md€', annee: null, statut: 'calcule',
        statut_par_annee: statuts('statutCpts'),
        source: 'open_damir', reference: `Open DAMIR, nature 1927 par année de soins (${EC.CPTS_EXERCICE}) ; dernier exercice estimé à un an de recul.`,
        methode: 'Somme des paiements rattachés à l’exercice (année de soins) et traités de 2021 à 2025 ; dernier exercice : montant traité dans l’année, multiplié par le rapport observé, pour l’exercice précédent, entre le montant connu après un an et le montant traité dans l’année (estimation).',
        date_controle: EC.DATE_CONTROLE_MEMBRES,
      },
      methode: `Dans la vue ONDAM, l’assiette du poste prend, pour les maisons de santé et les CPTS, les montants dus par l’Assurance Maladie au titre de l’exercice de leurs accords (${fm(d24.verses.msp)} et ${fm(d24.verses.cpts)} en 2024 ; dernier exercice estimé pour les deux), au lieu de la part comptée dans la consommation de soins ; les centres de santé gardent leur financement par la Sécurité sociale dans la CSBM. La différence est prise sur les honoraires des autres praticiens, dont le total est publié.`,
    };
  }
  const membres = deriverMembres(table, consommation, detail, calc.retraitsSous);
  for (const g of consommation.detail_offreurs || []) for (const m of g.membres) {
    const r = membres[m.id];
    if (!r) continue;
    const meth = methodeMembre(r);
    m.financement = {
      par_annee: r.par_annee, unite: 'Md€', annee: null,
      statut: r.statut, source: SOURCE, reference: reference(table, r, detail), date_controle: DATE_CONTROLE,
      ...(meth ? { methode: meth } : {}),
    };
  }
  const fins = deriverFinanceursDetail(table, consommation, calc);
  for (const g of consommation.detail_financeurs || []) for (const m of g.membres) {
    const r = fins[m.id];
    if (!r) continue;
    const ajustes = r.ajustes.map(id => consommation.offreurs.find(o => o.id === id).libelle);
    const ec = ' Structures d’exercice coordonné (sans poste propre) : composition par famille des offreurs dont leurs montants sont retirés, au prorata de ces montants.';
    m.financement = {
      par_annee: r.par_annee, unite: 'Md€', annee: null, statut: 'officiel', source: SOURCE,
      reference: `data.drees, jeu « cns_financement » (comptes de la santé, édition 2026), postes de chaque offreur, financeur ${r.code} ; années ${listeAnnees(ans)}. Extrait conservé dans ${EXTRAIT}.`,
      date_controle: DATE_CONTROLE,
      methode: `Montant publié par la DREES pour cette famille d’organismes complémentaires (${r.code}) dans les postes de chaque offreur ; quand l’offreur se partage un poste avec d’autres (hôpitaux publics) ou réunit plusieurs postes, la part de la famille dans ces postes est appliquée à son financement par les organismes complémentaires, et pour le poste « Imagerie médicale » (p22200) le montant est obtenu par différence entre le poste p22000 et les postes p22100 et p22300. Les familles totalisent, offreur par offreur, le financement par les organismes complémentaires.${ajustes.length ? ` Report d’un montant négatif de reste à charge (${ajustes.join(', ')}) : le montant reporté garde la composition par famille de l’offreur qui le reporte, pour que la somme des offreurs égale le montant publié de chaque famille.` : ''}${ec}`,
    };
  }
  const ag = deriverAgregats(table);
  for (const a of ans) {
    const y = (agregats.annees[a] = agregats.annees[a] || {});
    const ref = (poste, codes) => `data.drees, jeu « cns_financement » (comptes de la santé, édition 2026), poste ${poste}, financeur${codes.includes(',') ? 's' : ''} ${codes}, année ${a}.`;
    const enr = (valeur, poste, codes) => ({ valeur, unite: 'Md€', annee: +a, statut: 'officiel', source: SOURCE, reference: ref(poste, codes), date_controle: DATE_CONTROLE });
    y.csbm = enr(ag[a].csbm, 'p00000 « Consommation de soins et de biens médicaux (CSBM) »', 'f000');
    y.dcsi = enr(ag[a].dcsi, 'd00000 « Dépense courante de santé au sens international (DCSi) »', 'f000');
    y.financement_csbm = { valeurs: ag[a].financement_csbm, unite: 'Md€', annee: +a, statut: 'officiel', source: SOURCE, reference: ref('p00000', 'f110, f120, f200, f300'), date_controle: DATE_CONTROLE };
    y.financement_dcsi = { valeurs: ag[a].financement_dcsi, unite: 'Md€', annee: +a, statut: 'officiel', source: SOURCE, reference: ref('d00000', 'f110, f120, f200, f300, f400'), date_controle: DATE_CONTROLE };
  }
}

// Ligne de commande : compare data/agregats.json et data/consommation.json à la
// lecture de l'extrait ; les réécrit avec --ecrire.
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const lire = f => JSON.parse(fs.readFileSync(path.join(RACINE, f), 'utf8'));
  const agregats = lire('data/agregats.json'), consommation = lire('data/consommation.json');
  appliquer(lireExtrait(), agregats, consommation);
  // ordre des clés de chaque année : agrégats DREES, puis ONDAM
  for (const [a, y] of Object.entries(agregats.annees)) {
    const { csbm, dcsi, ondam, financement_csbm, financement_dcsi, ...reste } = y;
    agregats.annees[a] = { csbm, dcsi, ondam, financement_csbm, financement_dcsi, ...reste };
  }
  const nouveaux = { 'data/agregats.json': versTexte(agregats), 'data/consommation.json': versTexte(consommation) };
  const changes = Object.keys(nouveaux).filter(f => fs.readFileSync(path.join(RACINE, f), 'utf8') !== nouveaux[f]);
  if (process.argv.includes('--ecrire')) {
    for (const f of changes) fs.writeFileSync(path.join(RACINE, f), nouveaux[f]);
    console.log(changes.length ? `${changes.join(' et ')} mis à jour depuis ${EXTRAIT}` : `Rien à écrire : données identiques à la lecture de ${EXTRAIT}`);
  } else {
    // sans --ecrire, rien n'est écrit (même convention que les autres scripts d'import)
    console.log(changes.length ? `À mettre à jour : ${changes.join(', ')} (relancer avec --ecrire)` : `Données identiques à la lecture de ${EXTRAIT}`);
  }
}
