// Pyramides des âges des professionnels de santé (version 0.87, demande de l'auteur) : produit
// data/demographie.json, lu à la demande par la rubrique « Démographie » de la fenêtre « i » des professionnels.
//
// Effectifs publiés par la DREES (« La démographie des professionnels de santé depuis 2012 »), France entière,
// par tranche d'âge et par sexe, extraits par outils/extraire-rpps-ages.py dans sources/drees-professions/ages/ :
//   - « ensemble » : effectifs publiés (officiel) ;
//   - « libéral ou mixte » et « salarié » : sommes des modes d'exercice publiés (calculé) ;
//   - âge moyen : publié pour l'ensemble (officiel) ; pour les deux modes, moyenne des âges moyens publiés,
//     pondérée par les effectifs (calculé).
// Contrôle : une année dont les tranches ne totalisent pas l'effectif publié à 1 % près est écartée.
// Le répertoire ADELI, limité aux moins de 62 ans et rompu en 2025, n'est pas repris.
//
// Usage : node outils/importer-demographie.mjs [--ecrire] (sans option : contrôle seul).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/demographie.json';
const DOSSIER = 'sources/drees-professions/ages/';
const SOURCE = 'drees_demographie_ps';
const DATE_CONTROLE = '2026-12-24';
const TOLERANCE = 0.01;

const csv = f => {
  const [t, ...l] = fs.readFileSync(path.join(RACINE, DOSSIER + f + '.csv'), 'utf8').replace(/\r/g, '').trim().split('\n').map(x => x.split(';'));
  return l.map(x => Object.fromEntries(t.map((c, i) => [c, x[i]])));
};
const nombre = v => (v == null || v === '' || !Number.isFinite(+v) ? null : +v);
const ens = v => v === '' || /^0+\s*-/.test(v);
const sexe = v => (/^1/.test(v) ? 'h' : /^2/.test(v) ? 'f' : 't');
const somme = l => (l.some(x => x == null) ? null : l.reduce((s, x) => s + x, 0));
// « 02-entre 25 et 29 ans » → « 25 à 29 ans » ; « 10- 65 ans et plus », « 65 ans ou plus » → « 65 ans ou plus »
const tranche = t => t.replace(/^\d+\s*-\s*/, '').replace(/^entre (\d+) et (\d+)/i, '$1 à $2').replace(/ et plus$/, ' ou plus').replace(/^m/, 'M');

const R24 = { annee: 2024, texte: 'En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.' };
const ORDRE = { champ: 'en activité', situation: 'premier_janvier', ruptures: [R24] };
const SANS_ORDRE = { champ: 'en exercice', situation: 'premier_janvier', ruptures: [{ annee: null, texte: 'Série du RPPS à partir de 2025 : les années antérieures viennent du répertoire ADELI, limité aux moins de 62 ans, et ne sont pas reprises.' }] };
const LIB = ['1-Libéral', '2-Mixte'], SAL = ['3-Salarié hospitalier', '4-Autre Salarié'];

export const PROFESSIONS = [
  { id: 'medecins', libelle: 'Médecins', fichier: 'medecins', feuille: 'Médecins RPPS 2012-2026.xlsx', ...ORDRE },
  { id: 'dentistes', libelle: 'Chirurgiens-dentistes', fichier: 'dentistes', feuille: 'Chirurgiens-dentistes RPPS 2012-2026.xlsx', ...ORDRE },
  { id: 'pharmaciens', libelle: 'Pharmaciens', fichier: 'pharmaciens', feuille: 'Pharmaciens RPPS 2012-2026.xlsx', ...ORDRE },
  { id: 'sages_femmes', libelle: 'Sages-femmes', fichier: 'sages-femmes', feuille: 'Sages-femmes RPPS 2012-2026.xlsx', ...ORDRE },
  { id: 'infirmiers_liberaux', libelle: 'Infirmiers libéraux', fichier: 'infirmieres-liberales', feuille: 'Infirmières libérales SNDS 2012-2023.xlsx', champ: 'actifs dans l’année', situation: 'fin_annee', ruptures: [{ annee: null, texte: 'Libéraux actifs dans l’année (SNDS agrégé par la DREES, situation de décembre). Un infirmier à la fois libéral et salarié compte dans les deux listes d’infirmiers.' }] },
  { id: 'infirmiers_salaries', libelle: 'Infirmiers salariés', fichier: 'infirmieres-salariees', feuille: 'Infirmières salariées BTS 2013-2023.xlsx', champ: null, territoire: 'France hors Mayotte', situation: 'fin_annee', ruptures: [{ annee: null, texte: 'Base Tous salariés. Un infirmier à la fois libéral et salarié compte dans les deux listes d’infirmiers.' }] },
  { id: 'aides_soignants', libelle: 'Aides-soignants', fichier: 'aides-soignantes', feuille: 'Aides-soignantes BTS 2013-2021.xlsx', champ: null, territoire: 'France hors Mayotte', situation: 'fin_annee', ruptures: [{ annee: null, texte: 'Base Tous salariés ; série publiée jusqu’en 2021.' }] },
  { id: 'kines', libelle: 'Masseurs-kinésithérapeutes', fichier: 'kines', feuille: 'Kinésithérapeutes RPPS 2017-2026.xlsx', ...ORDRE, ruptures: [{ annee: null, texte: 'Série du RPPS à partir de 2017 : les années antérieures, recensées dans ADELI, ne sont pas reprises.' }, R24] },
  { id: 'pedicures_podologues', libelle: 'Pédicures-podologues', fichier: 'pedicures-podologues', feuille: 'Pédicures-podologues RPPS 2018-2026.xlsx', ...ORDRE, ruptures: [{ annee: null, texte: 'Série du RPPS à partir de 2018 : les années antérieures, recensées dans ADELI, ne sont pas reprises.' }, R24] },
  { id: 'orthophonistes', libelle: 'Orthophonistes', fichier: 'orthophonistes', feuille: 'Orthophonistes_RPPS2025-2026.xlsx', ...SANS_ORDRE },
  { id: 'orthoptistes', libelle: 'Orthoptistes', fichier: 'orthoptistes', feuille: 'Orthoptistes_RPPS2025-2026.xlsx', ...SANS_ORDRE },
  { id: 'ergotherapeutes', libelle: 'Ergothérapeutes', fichier: 'ergotherapeutes', feuille: 'Ergothérapeutes_RPPS2025-2026.xlsx', ...SANS_ORDRE },
  { id: 'psychomotriciens', libelle: 'Psychomotriciens', fichier: 'psychomotriciens', feuille: 'Psychomotriciens_RPPS2025-2026.xlsx', ...SANS_ORDRE },
  { id: 'manipulateurs', libelle: 'Manipulateurs en électroradiologie médicale', fichier: 'manipulateurs-erm', feuille: 'Manipulateurs ERM_RPPS2025-2026.xlsx', ...SANS_ORDRE },
  { id: 'techniciens_laboratoire', libelle: 'Techniciens de laboratoire', fichier: 'techniciens-laboratoire', feuille: 'Techniciens de laboratoire_RPPS2025-2026.xlsx', ...SANS_ORDRE },
  { id: 'audioprothesistes', libelle: 'Audioprothésistes', fichier: 'audioprothesistes', feuille: 'Audioprothésistes_RPPS2025-2026.xlsx', ...SANS_ORDRE },
  { id: 'opticiens', libelle: 'Opticiens-lunetiers', fichier: 'opticiens-lunetiers', feuille: 'Opticiens-lunetiers_RPPS2025-2026.xlsx', ...SANS_ORDRE },
  { id: 'appareillage', libelle: 'Professionnels de l’appareillage', fichier: 'appareillage', feuille: 'Professionnels de l’appareillage_RPPS2025-2026.xlsx', ...SANS_ORDRE },
];
// Spécialités des médecins, telles que la DREES les regroupe ; « specialistes » : toutes hors médecine générale
const SPECIALITES = [['toutes', 'Toutes', '00', '00'], ['generale', 'Médecine générale', '1', '01'], ['specialistes', 'Spécialités hors médecine générale', '2', '00'],
  ['anesthesie', 'Anesthésie-réanimation', '2', '05'], ['cardiologie', 'Cardiologie', '2', '06'], ['chirurgie', 'Chirurgie', '2', '02'], ['dermatologie', 'Dermatologie', '2', '07'],
  ['gastroenterologie', 'Gastro-entérologie', '2', '08'], ['gynecologie', 'Gynécologie', '2', '09'], ['ophtalmologie', 'Ophtalmologie', '2', '03'], ['orl', 'Oto-rhino-laryngologie', '2', '04'],
  ['pediatrie', 'Pédiatrie', '2', '10'], ['pneumologie', 'Pneumologie', '2', '11'], ['psychiatrie', 'Psychiatrie', '2', '12'], ['plateaux', 'Plateaux techniques', '2', '13'], ['autres', 'Autres spécialités', '2', '14']];

// Un groupe (spécialité, modes d'exercice réunis) : effectifs par année et par tranche, âge moyen
function serie(lignes, modes, annees, tranches, ref, alertes, nom) {
  const E = lignes.filter(l => l.indicateur === 'effectif' && (modes ? modes.includes(l.exercice) : ens(l.exercice)));
  const A = lignes.filter(l => l.indicateur === 'age_moyen' && (modes ? modes.includes(l.exercice) : ens(l.exercice)));
  if (!E.length) return null;
  const val = (y, t, s) => somme(E.filter(l => (t ? l.tranche_age === t : ens(l.tranche_age)) && sexe(l.sexe) === s).map(l => nombre(l[y])));
  const par_annee = {}, ages = {};
  for (const y of annees) {
    const h = tranches.map(t => val(y, t, 'h')), f = tranches.map(t => val(y, t, 'f')), total = val(y, null, 't');
    if (total == null || h.includes(null) || f.includes(null)) { alertes.push(`${nom} ${y} : non publié`); continue; }
    const s = somme([...h, ...f]);
    if (Math.abs(s - total) > Math.max(5, TOLERANCE * total)) { alertes.push(`${nom} ${y} : écarté, tranches ${s} pour un effectif de ${total}`); continue; }
    par_annee[y] = { h, f };
    if (!A.length) continue;
    const m = {};
    for (const x of ['t', 'h', 'f']) {
      const l = A.filter(a => sexe(a.sexe) === x).map(a => [nombre(a[y]), nombre((E.find(e => e.exercice === a.exercice && ens(e.tranche_age) && sexe(e.sexe) === x) || {})[y])]).filter(([a, n]) => a != null && n);
      if (l.length) m[x] = l.length === 1 ? l[0][0] : Math.round(10 * l.reduce((q, [a, n]) => q + a * n, 0) / l.reduce((q, [, n]) => q + n, 0)) / 10;
    }
    if (m.t != null) ages[y] = m;
  }
  if (!Object.keys(par_annee).length) return null;
  return { par_annee, ...(Object.keys(ages).length ? { age_moyen: ages } : {}), unite: 'personnes', annee: null, statut: modes ? 'calcule' : 'officiel', source: SOURCE, reference: ref, date_controle: DATE_CONTROLE };
}

export function produire() {
  const alertes = [];
  const professions = PROFESSIONS.map(p => {
    const L = csv(p.fichier), annees = Object.keys(L[0]).filter(k => /^\d{4}$/.test(k));
    const tranches = [...new Set(L.filter(l => l.indicateur === 'effectif' && !ens(l.tranche_age)).map(l => l.tranche_age))].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    const med = p.id === 'medecins';
    const series = {};
    for (const [id, , agr, spec] of med ? SPECIALITES : [['toutes', '', null, null]]) {
      const l = med ? L.filter(x => x.specialites_agregees.startsWith(agr) && x.specialites.startsWith(spec)) : L;
      const nom = p.id + (med ? '/' + id : '');
      const ref = m => `DREES, La démographie des professionnels de santé depuis 2012, ${p.feuille}, feuille « Effectifs »${L.some(x => x.indicateur === 'age_moyen') ? ' et « Ages moyens »' : ''}, ${p.territoire || 'France entière'}${m} (extrait ${DOSSIER}${p.fichier}.csv)`;
      const s = { ensemble: serie(l, null, annees, tranches, ref(''), alertes, nom) };
      if (l.some(x => LIB.includes(x.exercice))) {
        s.liberal = serie(l, LIB, annees, tranches, ref(', somme des exercices libéral et mixte'), alertes, nom + '/libéral');
        s.salarie = serie(l, SAL, annees, tranches, ref(', somme des exercices salariés, hospitalier et autre'), alertes, nom + '/salarié');
      }
      // un mode publié pour une partie des années seulement, sans comparaison possible, n'est pas proposé
      const retenues = Object.keys(s.ensemble.par_annee);
      for (const v of Object.values(s)) if (v) for (const c of ['par_annee', 'age_moyen']) for (const y of Object.keys(v[c] || {})) if (!retenues.includes(y)) delete v[c][y];
      series[id] = Object.fromEntries(Object.entries(s).filter(([, v]) => v && Object.keys(v.par_annee).length === retenues.length));
    }
    return { id: p.id, libelle: p.libelle, champ: p.champ, territoire: p.territoire || 'France entière', situation: p.situation, tranches: tranches.map(tranche), ...(med ? { specialites: SPECIALITES.map(([id, libelle]) => ({ id, libelle })) } : {}), series, ruptures: p.ruptures };
  });
  const ecartee = alertes.filter(a => /écarté/.test(a));
  if (ecartee.length) professions.find(p => p.id === 'kines').ruptures.push({ annee: null, texte: 'L’année 2024 est écartée : la répartition par âge publiée ne couvre pas tout l’effectif.' });
  return { donnees: { description: 'Pyramides des âges des professionnels de santé (version 0.87.0), rubrique « Démographie » de la fenêtre « i » des professionnels : effectifs par tranche d’âge et par sexe (h : hommes, f : femmes, dans l’ordre des tranches), âge moyen, France entière, par profession, spécialité des médecins et mode d’exercice (DREES). Produit par outils/importer-demographie.mjs.', professions }, alertes };
}

// une ligne par série : fichier compact, comparable d'une version à l'autre
export const versTexte = d => '{\n  "description": ' + JSON.stringify(d.description) + ',\n  "professions": [\n' + d.professions.map(({ series, ...p }) => '    ' + JSON.stringify(p).slice(0, -1) + ',"series":{\n'
  + Object.entries(series).map(([k, m]) => `      ${JSON.stringify(k)}:{\n` + Object.entries(m).map(([i, s]) => `        ${JSON.stringify(i)}:${JSON.stringify(s)}`).join(',\n') + '}').join(',\n') + '}}').join(',\n') + '\n  ]\n}\n';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { donnees, alertes } = produire(), t = versTexte(donnees);
  for (const a of alertes) console.log(a);
  if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(RACINE, SORTIE), t); console.log(`${SORTIE} écrit (${Math.round(t.length / 1024)} ko)`); }
  else console.log(fs.readFileSync(path.join(RACINE, SORTIE), 'utf8') === t ? `${SORTIE} à jour` : `${SORTIE} à régénérer (--ecrire)`);
}
