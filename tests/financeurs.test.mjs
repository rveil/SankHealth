// Niveaux de la colonne des financeurs (version 0.26.0, src/financeurs.js) :
// conservation (chaque niveau répartit son parent offreur par offreur, à CSBM
// constante), statut des montants, navigation par zoom sur chaque niveau,
// adresse, fenêtre « i », « Explorer », fiche, export ; dans un navigateur,
// zoom, fiche, accessibilité et téléphone.
//
// Le jeu modifié du dernier test (organismes complémentaires fictifs) est
// fictif : il sert à vérifier qu'un niveau s'ajoute par les données seules,
// pas à décrire la réalité.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, ANNEES, RACINE, lireTexte } from './aides.mjs';
import { creerModele } from '../src/modele.js';
import { etatParDefaut, lireEtat, ecrireEtat, detaillable, estSousFinanceur } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { etatZoom, etatOuverture, etatClicVide, etatRemonter, cheminDe, aDesComposantes, zoomUtile, etatSelection } from '../src/navigation.js';
import { contenuColonne } from '../src/arborescences.js';
import { indexDesEntites, rechercher } from '../src/index-entites.js';
import { lignesCsv } from '../src/export-csv.js';
import { texteDuNoeud } from '../src/fiches.js';
import { lireExtrait, montantsPoste } from '../outils/importer-drees.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour, debordement, chevauchementsLibelles } from './navigateur.mjs';

const { donnees, modele } = await chargerTout();
const F = modele.FINANCEURS_NIV;
const DEF = etatParDefaut(modele);
const somme = xs => xs.reduce((s, x) => s + x, 0);
const proche = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
// nœuds qui ont des composantes, dans l'ordre des données (parents d'abord)
const PARENTS = Object.keys(F.GROUPES).filter(id => F.aEnfants(id));
const OFFREURS = donnees.consommation.offreurs.map(o => o.id);

test('données : arborescence décidée, parents connus, identifiants uniques, aucun chiffre écrit à la main', () => {
  assert.deepEqual(PARENTS, ['amo', 'amo_rg', 'amo_msa', 'amo_rs', 'etat', 'amc', 'amc_mutuelles', 'amc_ip', 'amc_ea']);
  assert.deepEqual(F.membresAnnee('amo_rg', 2025).tous.map(m => m.id), ['amo_rg_atmp', 'amo_rg_maladie']);
  assert.deepEqual(F.membresAnnee('amo', 2025).tous.map(m => m.id), ['amo_rg', 'amo_msa', 'amo_rs']);
  // vue financière (0.40.0) : les salariés agricoles, la CNMSS et la CAVIMAC ne financent aucune
  // prestation eux-mêmes (charges spécifiques nulles ou couvertes par la dotation) : pas de bloc ;
  // l'Assemblée nationale et le Sénat, dont toutes les charges sont spécifiques, en ont un
  for (const a of ANNEES) assert.deepEqual(F.membresAnnee('amo_msa', a).tous.map(m => m.id), ['amo_msa_exploitants'], `${a}`);
  for (const a of ANNEES) assert.deepEqual(F.membresAnnee('amo_rs', a).tous.map(m => m.id), ['amo_rs_sncf', 'amo_rs_mines', 'amo_rs_crpcen', 'amo_rs_enim', 'amo_rs_ratp', 'amo_rs_assemblee_nationale', 'amo_rs_senat'], `${a}`);
  assert.deepEqual(F.membresAnnee('etat', 2025).tous.map(m => m.id), ['etat_ame', 'etat_autres']);
  assert.deepEqual(F.membresAnnee('amc', 2025).tous.map(m => m.id), ['amc_mutuelles', 'amc_ip', 'amc_ea']);
  // principaux organismes complémentaires (0.29.0) ; Klesia Prévoyance sans montant en 2021 : dans « Autres »
  assert.deepEqual(F.membresAnnee('amc_mutuelles', 2025).tous.map(m => m.id), ['amc_mut_harmonie', 'amc_mut_autres']);
  assert.deepEqual(F.membresAnnee('amc_ea', 2025).tous.map(m => m.id), ['amc_ea_axa', 'amc_ea_autres']);
  assert.deepEqual(F.membresAnnee('amc_ip', 2025).tous.map(m => m.id), ['amc_ip_btp', 'amc_ip_malakoff', 'amc_ip_ag2r', 'amc_ip_klesia', 'amc_ip_autres']);
  assert.deepEqual(F.membresAnnee('amc_ip', 2021).tous.map(m => m.id), ['amc_ip_btp', 'amc_ip_malakoff', 'amc_ip_ag2r', 'amc_ip_autres']);
  // plus aucun niveau en attente
  assert.deepEqual(F.attendus(), []);
  // les invalidités spécifiques (hors CSBM) ne sont pas au dénominateur des régimes
  const g = F.GROUPES.amo;
  for (const o of ['cnracl', 'fonctionnaires_etat', 'cnieg', 'fspoeie']) assert.ok(!g.denominateur.includes(o), o);
  assert.deepEqual([...g.membres.flatMap(m => m.organismes)].sort(), [...g.denominateur].sort(), 'les groupes couvrent le dénominateur');
  // groupes à parts et à montant : aucun nombre dans les données, tout vient de organismes.json
  for (const x of donnees.consommation.detail_financeurs.filter(x => x.regle !== 'postes')) {
    assert.ok(!/\d+[,.]\d/.test(JSON.stringify(x).replace(/fiche \d+\.\d+/g, '')), `${x.financeur} : nombre écrit à la main`);
  }
  // identifiants : ni offreur, ni financeur, ni membre de niveau 2
  for (const id of Object.keys(F.NOEUDS)) {
    assert.ok(!OFFREURS.includes(id) && !modele.FINANCEURS.some(f => f.id === id) && !modele.NIVEAUX.estMembre(id), id);
  }
});

test('conservation : chaque niveau égale son parent, offreur par offreur et au total, chaque année', () => {
  for (const annee of ANNEES) for (const p of PARENTS) {
    const d = F.membresAnnee(p, annee);
    assert.ok(d, `${annee} ${p}`);
    for (const o of OFFREURS) {
      const parent = F.montantOffreur(p, o, annee);
      const enfants = somme(d.tous.map(m => F.montantOffreur(m.id, o, annee)));
      assert.ok(proche(enfants, parent, 1e-9), `${annee} ${p} ${o} : ${enfants} ≠ ${parent}`);
      for (const m of d.tous) assert.ok(F.montantOffreur(m.id, o, annee) >= 0, `${annee} ${m.id} ${o} négatif`);
    }
    assert.ok(proche(somme(d.tous.map(m => F.montantAnnee(m.id, annee))), F.montantAnnee(p, annee), 1e-8), `${annee} ${p} total`);
  }
  // les financeurs détaillés égalent le financement publié de la CSBM
  for (const annee of ANNEES) for (const id of ['amo', 'etat', 'amc']) {
    assert.ok(proche(F.montantAnnee(id, annee), donnees.agregats.annees[annee].financement_csbm.valeurs[id], 1e-5), `${annee} ${id}`);
  }
});

test('conservation dans le graphe : décomposer ne change ni les offreurs, ni les autres financeurs, ni le total, flux par flux', () => {
  const ent = n => Object.values(n);
  for (const annee of ANNEES) for (const p of PARENTS) for (const detailOff of [false, true]) {
    const avant = { perimetre: 'csbm', detailFin: true, detailOff, ...(F.parentDe(p) ? { detailFinanceur: F.parentDe(p) } : {}) };
    const g0 = modele.buildGraph(annee, avant);
    const g = modele.buildGraph(annee, { ...avant, detailFinanceur: p });
    const ctx = `${annee} ${p} off=${+detailOff}`;
    assert.ok(g0.nodes[p] && !g.nodes[p], `${ctx} : le parent cède la place`);
    const enfants = ent(g.nodes).filter(n => n.membreDeFinanceur === p);
    // un seul régime agricole finance des prestations lui-même (0.40.0)
    assert.ok(enfants.length >= (p === 'amo_msa' ? 1 : 2), ctx);
    assert.ok(proche(somme(enfants.map(n => n.value)), g0.nodes[p].value), `${ctx} : montant`);
    for (const l0 of g0.links.filter(l => l.a === p)) {
      const v = somme(g.links.filter(l => l.b === l0.b && enfants.some(e => e.id === l.a)).map(l => l.value));
      assert.ok(proche(v, l0.value), `${ctx} : → ${l0.b}`);
    }
    for (const n of ent(g0.nodes)) if (n.id !== p) assert.ok(proche(g.nodes[n.id].value, n.value), `${ctx} : ${n.id}`);
    assert.equal(g.links.filter(l => !(l.value > 0)).length, 0, `${ctx} : flux positifs`);
    // couleur : nuances de celle du parent, toutes différentes
    assert.equal(new Set(enfants.map(n => n.color)).size, enfants.length, `${ctx} : nuances`);
  }
});

test('familles de complémentaires : montants publiés par la DREES (f210, f220, f230), statut officiel', () => {
  const table = lireExtrait();
  const code = { amc_mutuelles: 'f210', amc_ip: 'f220', amc_ea: 'f230' };
  for (const annee of ANNEES) {
    const g = modele.buildGraph(annee, { perimetre: 'csbm', detailFinanceur: 'amc' });
    for (const [id, c] of Object.entries(code)) {
      assert.ok(proche(g.nodes[id].value, montantsPoste(table, annee, 'p00000')[c], 5e-5), `${annee} ${id}`);
      assert.equal(g.nodes[id].prov.statut, 'officiel', `${annee} ${id}`);
    }
    // un flux vers un offreur d'un seul poste repris tel quel reste officiel
    const l = g.links.find(x => x.a === 'amc_mutuelles' && x.b === 'agg_pharma');
    assert.equal(l.prov.statut, 'officiel', `${annee} pharmacies`);
    // hôpitaux publics : part d'un poste partagé, estimé
    assert.equal(g.links.find(x => x.a === 'amc_mutuelles' && x.b === 'agg_es_pub').prov.statut, 'estime');
  }
});

test('statut : régimes et AME estimés (autre champ, même structure supposée), reste par différence estimé', () => {
  for (const annee of ANNEES) {
    for (const [p, ids] of [['amo', ['amo_rg', 'amo_msa', 'amo_rs']], ['amo_rs', ['amo_rs_sncf', 'amo_rs_senat']], ['amo_rg', ['amo_rg_maladie']], ['etat', ['etat_ame', 'etat_autres']]]) {
      const g = modele.buildGraph(annee, { perimetre: 'csbm', detailFin: true, detailFinanceur: p });
      for (const id of ids) {
        assert.equal(g.nodes[id].prov.statut, 'estime', `${annee} ${id}`);
        for (const l of g.links.filter(x => x.a === id)) assert.equal(l.prov.statut, 'estime', `${annee} ${id} → ${l.b}`);
      }
    }
    const d = F.membresAnnee('etat', annee);
    assert.ok(d.membres[0].k > 0 && d.membres[0].k < 1, `${annee} part de l’AME`);
    assert.match(d.membres[0].methode, /crédits exécutés/);
    assert.match(d.reste.methode, /Par différence/);
    assert.match(F.membresAnnee('amo', annee).membres[0].methode, /invalidité spécifique/);
    assert.match(F.membresAnnee('amo', annee).membres[1].methode, /financées par le régime lui-même/);
    // AT-MP du régime général : montant calculé (CCSS), réparti entre offreurs (estimé)
    const g = modele.buildGraph(annee, { perimetre: 'csbm', detailFin: true, detailFinanceur: 'amo_rg' });
    assert.equal(g.nodes.amo_rg_atmp.prov.statut, 'calcule', `${annee} AT-MP`);
    for (const l of g.links.filter(x => x.a === 'amo_rg_atmp')) assert.equal(l.prov.statut, 'estime', `${annee} AT-MP → ${l.b}`);
  }
});

test('AT-MP du régime général : soins de la CCSS (fiche 4.4), par bloc établissements et ville, pris avant la clé des régimes', () => {
  const O = Object.fromEntries(donnees.organismes.organismes.map(o => [o.id, o]));
  const HOP = ['chu_chr', 'ch', 'espic', 'cliniques'];
  for (const annee of ANNEES) {
    const mes = O.cnam_atmp.mesures.find(m => m.annee === annee).valeurs;
    assert.ok(proche(mes.soins, mes.prestations_nature_ville + mes.prestations_etablissements, 1e-9));
    // valeurs lues dans l'extrait de la CCSS, page citée
    const r = O.cnam_atmp.mesures.find(m => m.annee === annee).reference;
    const fichier = r.match(/sources\/ccss-atmp\/[\w-]+\.txt/)[0], page = r.match(/p\. (\d+) du PDF/)[1];
    const texte = lireTexte(fichier).split(/^=====.*page (\d+) du PDF =====$/m);
    const i = texte.findIndex((x, k) => k % 2 === 1 && x === page);
    assert.ok(i > 0, `${annee} : page ${page}`);
    const corps = texte[i + 1];
    for (const [ligne, v] of [['Prestations en nature', mes.prestations_nature_ville], ['Prestations exécutées en établissements', mes.prestations_etablissements]]) {
      assert.match(corps, new RegExp(ligne + '[^\\n]*\\b' + Math.round(v * 1000) + '\\b'), `${annee} ${ligne}`);
    }
    // le nœud AT-MP égale le montant publié ; établissements et ville vont à leurs offreurs
    assert.ok(proche(F.montantAnnee('amo_rg_atmp', annee), mes.soins, 1e-9), `${annee} total`);
    const hop = somme(HOP.map(o => F.montantOffreur('amo_rg_atmp', o, annee)));
    assert.ok(proche(hop, mes.prestations_etablissements, 1e-9), `${annee} établissements`);
    // la clé de financement s'applique au financement hors AT-MP : MSA et régimes spéciaux n'en reçoivent rien
    const k = F.membresAnnee('amo', annee).membres.find(m => m.id === 'amo_msa').k;
    assert.ok(proche(F.montantAnnee('amo_msa', annee), k * (F.montantAnnee('amo', annee) - mes.soins), 1e-8), `${annee} MSA`);
    // régime général maladie = régime général − AT-MP, offreur par offreur
    for (const o of OFFREURS) assert.ok(proche(F.montantOffreur('amo_rg_maladie', o, annee), F.montantOffreur('amo_rg', o, annee) - F.montantOffreur('amo_rg_atmp', o, annee), 1e-12), `${annee} ${o}`);
  }
});

// Vue financière des régimes (0.40.0, docs/recherche/regimes-puma.md) : le régime général porte le
// droit commun de tous les régimes intégrés ; les autres régimes, la part de leurs prestations
// spécifiques qu'ils financent eux-mêmes, hors gestion. Total de la Sécurité sociale inchangé.
test('vue financière des régimes : clé, total inchangé, régimes sans bloc nommés dans la fiche', () => {
  for (const annee of ANNEES) {
    const amo = F.montantAnnee('amo', annee);
    assert.ok(proche(F.montantAnnee('amo_rg', annee) + F.montantAnnee('amo_msa', annee) + F.montantAnnee('amo_rs', annee), amo, 1e-9), `${annee} : total`);
    assert.ok(F.montantAnnee('amo_rg', annee) / amo > 0.99, `${annee} : le régime général finance l’essentiel`);
    for (const id of ['amo_rs_assemblee_nationale', 'amo_rs_senat']) assert.ok(F.montantAnnee(id, annee) > 0, `${annee} ${id} : une part, suivant la CCSS`);
    for (const id of ['amo_msa_salaries', 'amo_rs_cnmss', 'amo_rs_cavimac']) assert.equal(F.montantAnnee(id, annee), 0, `${annee} ${id}`);
  }
  assert.equal(F.libelleDe('amo_rg'), 'Régime général et régimes intégrés');
  const t = id => texteDuNoeud(modele, donnees.textes, { id, kind: 'financeur' }, donnees.organismes).texte;
  assert.match(t('amo_msa'), /Sans bloc[^.]*: salariés agricoles\./);
  assert.match(t('amo_rs'), /Sans bloc[^.]*: militaires \(CNMSS\), cultes \(CAVIMAC\)\./);
  assert.doesNotMatch(t('amo_rg'), /Sans bloc/);
  // fiches des organismes : la lecture par caisse gestionnaire reste, la clé du bloc s'y ajoute
  const O = Object.fromEntries(donnees.organismes.organismes.map(o => [o.id, o]));
  assert.match(O.msa_salaries.note, /lecture financière/);
  assert.match(O.assemblee_nationale.champ, /classées « spécifiques »/);
});

test('navigation : zoom sur chaque niveau, sélection, fil d’Ariane, Échap, ouverture', () => {
  const vue = e => grapheDeLaVue(modele, { ...DEF, ...e });
  // depuis la version 0.29.0, « secu » montre directement les groupes de régimes et l'État (la Sécurité sociale n'est plus un niveau)
  const composantes = p => (p === 'secu' ? [...F.membresAnnee('amo', DEF.year).tous.map(m => m.id), 'etat'] : F.membresAnnee(p, DEF.year).tous.map(m => m.id));
  for (const p of ['secu', 'amc', 'etat', 'amo_rg', 'amo_msa', 'amo_rs', 'amc_mutuelles', 'amc_ip', 'amc_ea']) {
    assert.ok(aDesComposantes(modele, p, 'csbm'), p);
    assert.equal(aDesComposantes(modele, p, 'dcsi'), false, `${p} : pas de détail hors CSBM`);
    const z = etatZoom(modele, DEF, p);
    assert.equal(z.detailler, true, p);
    const v = vue(z);
    const col0 = Object.values(v.graphe.nodes).filter(n => n.col === 0).map(n => n.id).sort();
    assert.deepEqual(col0, composantes(p).sort(), `${p} : composantes seules`);
    assert.ok(proche(v.graphe.total, v.entite.value), `${p} : total du zoom = montant du bloc`);
    // un clic sur une composante la sélectionne dans le zoom ; un second zoome si elle se décompose, sinon ne
    // fait rien (niveau le plus fin, retouche de l'auteur 0.81)
    const enfant = col0[0];
    assert.deepEqual(etatSelection({ ...DEF, ...z }, enfant), { selection: enfant });
    assert.equal(zoomUtile(modele, { ...DEF, ...z }, v.graphe, enfant), aDesComposantes(modele, enfant, 'csbm'), `${enfant} : zoom utile seulement avec une décomposition`);
  }
  // feuilles : zoom sur leurs seuls flux, parmi les composantes de leur parent
  for (const id of ['amo_rg_atmp', 'amo_rg_maladie', 'amo_msa_exploitants', 'amo_rs_senat', 'etat_ame', 'etat_autres', 'amc_ip_btp', 'amc_ip_autres', 'amc_ea_axa']) {
    const z = etatZoom(modele, DEF, id);
    assert.equal(z.detailler, false, id);
    const v = vue(z);
    assert.deepEqual(Object.values(v.graphe.nodes).filter(n => n.col === 0).map(n => n.id), [id]);
    assert.ok(v.entite && proche(v.graphe.total, v.entite.value), id);
    assert.ok(proche(v.entite.value, F.montantAnnee(id, DEF.year), 1e-6), `${id} : montant du bloc`);
  }
  // fil d'Ariane et Échap
  assert.deepEqual(cheminDe(modele, 'amo_msa_exploitants').map(c => c.id), ['secu', 'amo_msa', 'amo_msa_exploitants']);
  assert.deepEqual(cheminDe(modele, 'amo_rg_atmp').map(c => c.id), ['secu', 'amo_rg', 'amo_rg_atmp']);
  // la Sécurité sociale seule n'est plus un niveau : son zoom est celui du financeur
  assert.deepEqual(etatZoom(modele, DEF, 'amo'), etatZoom(modele, DEF, 'secu'));
  assert.deepEqual(cheminDe(modele, 'amc_ip').map(c => c.id), ['amc', 'amc_ip']);
  assert.deepEqual(cheminDe(modele, 'etat_ame').map(c => c.libelle), ['Sécurité sociale, État et collectivités', 'État et collectivités locales', 'Aide médicale de l’État (dont soins urgents)']);
  const z = { ...DEF, ...etatZoom(modele, DEF, 'amo_msa_exploitants') };
  assert.deepEqual(etatClicVide(modele, z), { entite: 'amo_msa', isoler: true, modes: false, detailler: true, intermediaires: false, selection: null });
  assert.deepEqual(etatRemonter(modele, z, 'secu'), { entite: 'secu', isoler: true, modes: false, detailler: true, selection: 'amo_msa' });
  assert.deepEqual(etatClicVide(modele, { ...DEF, ...etatZoom(modele, DEF, 'amo_msa') }), { entite: 'secu', isoler: true, modes: false, detailler: true, intermediaires: false, selection: null });
  assert.deepEqual(etatClicVide(modele, { ...DEF, ...etatZoom(modele, DEF, 'amc') }).isoler, false);
  // ouverture (« Explorer », liens) : sélection dans le zoom du parent, en CSBM
  assert.deepEqual(etatOuverture(modele, 'amo_rs_sncf'), { entite: 'amo_rs', isoler: true, detailler: true, modes: false, intermediaires: false, selection: 'amo_rs_sncf', panneau: null, perimetre: 'csbm' });
  // filtre financeur : il couvre les composantes
  const f = vue({ ...etatZoom(modele, DEF, 'amo_msa'), activeFin: 'secu' });
  assert.ok(proche(f.graphe.total, F.montantAnnee('amo_msa', DEF.year), 1e-6), 'filtre « secu » dans le zoom MSA');
  const g = vue({ ...etatZoom(modele, DEF, 'amc'), activeFin: 'amc' });
  assert.ok(proche(g.graphe.total, F.montantAnnee('amc', DEF.year), 1e-6), 'filtre « amc » dans le zoom AMC');
});

test('adresse : identifiants connus, zoom implicite, hors CSBM, anciens liens', () => {
  const rt = q => ecrireEtat(lireEtat(q, modele), modele);
  for (const id of Object.keys(F.NOEUDS)) assert.ok(estSousFinanceur(modele, id), id);
  assert.equal(rt('entite=amo_msa_exploitants'), 'entite=amo_msa_exploitants&isoler=1');
  assert.equal(rt('entite=amo_msa&isoler=1'), 'entite=amo_msa&isoler=1&detailler=1');
  // anciens liens du zoom sur la Sécurité sociale (0.26.0, 0.27.0) : zoom du financeur
  assert.equal(rt('entite=amo&isoler=1&selection=amo_rs'), 'entite=secu&isoler=1&detailler=1&selection=amo_rs');
  assert.equal(rt('entite=amo&isoler=1&detailler=1'), 'entite=secu&isoler=1&detailler=1');
  assert.equal(rt('entite=etat_ame&perimetre=ondam'), 'perimetre=ondam&entite=secu', 'hors CSBM : le financeur du diagramme');
  assert.equal(rt('entite=amc_ip&perimetre=dcsi'), 'perimetre=dcsi&entite=amc');
  assert.equal(rt('entite=amo_inconnu&isoler=1'), '', 'identifiant inconnu ignoré');
  // anciens liens : encore valides ; « amc » et « amo » se décomposent désormais au zoom
  assert.equal(rt('entite=amc&isoler=1'), 'entite=amc&isoler=1&detailler=1');
  assert.equal(rt('entite=secu&isoler=1&detailler=1&selection=amo'), 'entite=secu&isoler=1&detailler=1', 'sélection d’un niveau retiré ignorée');
  assert.equal(rt('entite=amo'), 'entite=secu', 'niveau retiré de toutes les vues (0.31.2)');
  // régime, famille de complémentaires : blocs de la vue détaillée (0.31.2), sans zoom
  assert.equal(rt('entite=amo_rg'), 'entite=amo_rg');
  assert.equal(rt('entite=amc_ip&detail=fin'), 'detail=fin&entite=amc_ip');
  assert.equal(detaillable(modele, 'amc', 'dcsi'), false);
  // une composante sans montant cette année (CNMSS, charges spécifiques couvertes par la dotation) : son parent la représente
  const v = grapheDeLaVue(modele, lireEtat('entite=amo_rs_cnmss&isoler=1', modele));
  assert.ok(!v.graphe.nodes.amo_rs_cnmss && v.graphe.nodes.amo_rs_sncf, 'CNMSS représentée par les régimes spéciaux');
  assert.equal(rt('entite=amo_rg&isoler=1'), 'entite=amo_rg&isoler=1&detailler=1');
});

test('fenêtre « i », « Explorer », fiche, export CSV', () => {
  for (const annee of ANNEES) {
    const c = contenuColonne(modele, { ...DEF, year: annee }, 'financeurs');
    assert.deepEqual(c.niveaux, ['financeur', 'groupe de régimes, État et collectivités locales ou famille de complémentaires', 'branche, régime, dispositif ou organisme'], `${annee}`);
    assert.equal(c.groupes[0].note, null, 'aucun niveau en attente');
    const parcourir = (n, parent) => {
      if (n.enfants.length) assert.ok(proche(somme(n.enfants.map(e => e.montant)), n.montant, 1e-5), `${annee} ${n.id}`);
      // l'état de chaque bloc l'ouvre : il figure dans le graphe de cet état
      if (n.etat) {
        const v = grapheDeLaVue(modele, { ...DEF, year: annee, ...n.etat });
        assert.ok(v.graphe.nodes[n.etat.selection || n.id] || v.entite, `${annee} ${n.id} : ouvert`);
        if (parent && F.estNoeud(n.id)) assert.equal(n.etat.selection, n.id);
      }
      n.enfants.forEach(e => parcourir(e, n));
    };
    c.groupes[0].noeuds.forEach(n => parcourir(n, null));
    const secu = c.groupes[0].noeuds.find(n => n.id === 'secu'), amc = c.groupes[0].noeuds.find(n => n.id === 'amc');
    assert.equal(secu.niveaux, 3);
    assert.deepEqual(secu.enfants.map(e => e.id), ['amo_rg', 'amo_msa', 'amo_rs', 'etat']);
    assert.equal(amc.niveaux, 3, 'famille, puis principaux organismes (0.29.0)');
  }
  // « Explorer » : chaque composante, sous son parent, sélectionnée dans son zoom ; recherche
  const ix = indexDesEntites(modele, donnees, DEF.year);
  for (const id of Object.keys(F.NOEUDS)) {
    const montant = F.montantAnnee(id, DEF.year);
    const e = ix.find(x => x.id === id);
    if (!(montant > 1e-9)) { assert.ok(!e, id); continue; }
    assert.ok(e && e.type === 'financeurs', id);
    assert.deepEqual([e.etat.entite, e.etat.selection, e.etat.isoler], [F.parentDe(id), id, true], id);
  }
  assert.equal(rechercher(ix, 'MSA')[0].id, 'amo_msa', 'le bloc du diagramme passe avant les organismes');
  assert.ok(rechercher(ix, 'MSA').some(e => e.id === 'org.ccmsa'));
  // fiche : texte et sources d'une composante ; lien vers la fiche de l'organisme
  const info = F.info('amo_msa_exploitants', DEF.year);
  assert.equal(info.organisme.id, 'msa_exploitants');
  assert.equal(F.info('amo_rs', DEF.year).organismes.length, 9);
  assert.equal(F.info('amo_rg_atmp', DEF.year).organisme.id, 'cnam_atmp');
  assert.match(F.info('etat_autres', DEF.year).description, /hôpitaux militaires/);
  assert.equal(F.info('amc_ip', DEF.year).organisme.id, 'institutions_prevoyance');
  assert.equal(F.info('etat_ame', DEF.year).organisme.id, 'etat_ame');
  assert.equal(F.noeudDeLOrganisme('sncf'), 'amo_rs_sncf');
  const t = texteDuNoeud(modele, donnees.textes, { id: 'amc_ip', kind: 'financeur' });
  assert.match(t.texte, /prévoyance/);
  assert.ok(t.sources.includes('drees_cns'));
  // export CSV de la vue zoomée : les composantes, leur statut
  const v = grapheDeLaVue(modele, { ...DEF, ...etatZoom(modele, DEF, 'amo_rs') });
  const lignes = lignesCsv({ graphe: v.graphe, modele, donnees, annee: DEF.year, perimetre: 'csbm' });
  const sncf = lignes.find(l => l[0] === 'Nœud' && l[1] === 'amo_rs_sncf');
  assert.ok(sncf && sncf[3] === 'Financeurs' && sncf[10] === 'Estimé', JSON.stringify(sncf));
  assert.ok(lignes.some(l => l[0] === 'Flux' && l[1].startsWith('amo_rs_sncf>')));
});

test('principaux organismes complémentaires : R0310 des SFCR lus dans les extraits, part de la famille, 2025 reconduite, estimés', () => {
  const O = Object.fromEntries(donnees.organismes.organismes.map(o => [o.id, o]));
  const NOEUDS_OC = { amc_mut_harmonie: 'oc_harmonie_mutuelle', amc_ip_btp: 'oc_btp_prevoyance', amc_ip_malakoff: 'oc_malakoff_humanis_prevoyance', amc_ip_ag2r: 'oc_ag2r_prevoyance', amc_ip_klesia: 'oc_klesia_prevoyance', amc_ea_axa: 'oc_axa_france_vie' };
  // nombres d'un extrait (format français, espaces de milliers)
  const nombres = t => [...t.matchAll(/(?<![\d,])\d{1,3}(?:[   ]\d{3})+(?:,\d+)?/g)].map(m => Number(m[0].replace(/[   ]/g, '').replace(',', '.')));
  // versions anglaises (Malakoff Humanis 2021, 2022) : « €1,448,703K »
  const nombresEn = t => [...t.matchAll(/€(\d{1,3}(?:,\d{3})+)K/g)].map(m => Number(m[1].replace(/,/g, '')));
  for (const [noeud, id] of Object.entries(NOEUDS_OC)) {
    const o = O[id];
    assert.equal(o.type, 'organisme_complementaire');
    assert.ok(O[o.detail_de] && O[o.detail_de].type === 'famille_complementaires', `${id} : famille`);
    assert.equal(F.info(noeud, DEF.year).organisme.id, id, `${noeud} : lien vers la fiche de l’organisme`);
    for (const m of o.mesures) {
      const fichier = m.reference.match(/sources\/oc-organismes\/[\w.-]+\.txt/)[0];
      const k = m.valeurs.sinistres_frais_medicaux * 1e6; // k€
      // valeur calculée (Harmonie Mutuelle 2021 : cellule vide, total moins C0020) : méthode écrite
      if (m.statut === 'calcule') { assert.match(m.methode, /C0200/); continue; }
      assert.ok([...nombres(lireTexte(fichier)), ...nombresEn(lireTexte(fichier))].some(n => Math.abs(n - k) < 1 || Math.abs(n / 1000 - k) < 1), `${id} ${m.annee} : ${k} k€ absent de ${fichier}`);
    }
    // part = R0310 / prestations de la famille (DREES, poste 2.1), 2021-2024 ; 2025 reconduite
    const fam = O[o.detail_de].comptes_oc.find(c => c.objet === 'comptes_oc');
    for (const p of o.parts) {
      const r = o.mesures.find(m => m.annee === p.annee).valeurs.sinistres_frais_medicaux;
      assert.ok(Math.abs(p.valeur - r / fam.par_annee[p.annee].prestations) < 2e-6, `${id} ${p.annee} : part`);
    }
    assert.ok(!o.parts.some(p => p.annee === 2025), `${id} : pas de part 2025 inventée`);
    const parent = F.parentDe(noeud);
    for (const annee of ANNEES) {
      const d = F.membresAnnee(parent, annee), x = d.membres.find(m => m.id === noeud);
      if (!o.parts.some(p => p.annee <= annee)) { assert.ok(!x, `${noeud} ${annee} : absent, compté dans « Autres »`); continue; }
      assert.equal(x.prov.statut, 'estime', `${noeud} ${annee}`);
      const p = o.parts.filter(q => q.annee <= annee).sort((a, b) => b.annee - a.annee)[0];
      assert.ok(Math.abs(x.k - p.valeur) < 1e-12, `${noeud} ${annee} : part de la famille`);
      if (annee === 2025) assert.match(x.methode, /année la plus récente disponible/);
    }
  }
  // Klesia Prévoyance : pas de part en 2021, comptée dans « Autres » (dit dans les fiches)
  assert.match(F.info('amc_ip_klesia', 2021).description, /2021/);
  assert.match(F.info('amc_ip_autres', 2021).description, /Klesia/);
  // Malakoff Humanis : clause recopiée, à faire valider par un juriste
  assert.match(O.oc_malakoff_humanis_prevoyance.note, /Toute reproduction, même partielle, est strictement interdite/);
  assert.match(O.oc_malakoff_humanis_prevoyance.note, /juriste/);
  assert.match(F.info('amc_ip_malakoff', DEF.year).description, /juriste/);
  // MGEN et AÉSIO mutuelle : mentionnées dans la fiche de la famille, sans bloc
  assert.match(F.info('amc_mutuelles', DEF.year).description, /MGEN.*AÉSIO/);
  assert.ok(!Object.keys(F.NOEUDS).some(id => /mgen|aesio/.test(id)));
});

test('un niveau s’ajoute par les données seules ; sans données, il n’est pas affiché (jeu fictif)', () => {
  const d = structuredClone(donnees);
  const O = d.organismes.organismes;
  // deux organismes fictifs, avec des parts fictives dans la famille des mutuelles
  const fictif = (id, v) => ({ id, libelle: `Mutuelle fictive ${id}`, court: id, type: 'famille_complementaires', noeuds: ['amc'], champ: 'fictif', champ_court: 'fictif', mesures: [], parts: [{ par_annee: { 2024: { part: v } }, unite: 'part', annee: null, statut: 'calcule', source: 'drees_cns', reference: 'jeu fictif', date_controle: null }] });
  O.push(fictif('mut_a', 0.2), fictif('mut_b', 0.1));
  const g = d.consommation.detail_financeurs.find(x => x.financeur === 'amc_mutuelles');
  g.membres = [{ id: 'amc_mut_a', libelle: 'Mutuelle A', organismes: ['mut_a'] }, { id: 'amc_mut_b', libelle: 'Mutuelle B', organismes: ['mut_b'] }];
  delete g.reste;
  const M = creerModele(d);
  const FF = M.FINANCEURS_NIV;
  assert.ok(FF.aEnfants('amc_mutuelles'));
  assert.equal(FF.membresAnnee('amc_mutuelles', 2021), null, '2021 : pas de part (aucune antérieure), niveau non affiché');
  const m = FF.membresAnnee('amc_mutuelles', 2025);
  assert.deepEqual(m.tous.map(x => x.id), ['amc_mut_a', 'amc_mut_b', 'autres.amc_mutuelles'], '2025 : part de 2024 reportée, et « Autres »');
  assert.ok(proche(m.reste.k, 0.7, 1e-12));
  assert.equal(m.membres[0].prov.statut, 'estime');
  for (const o of OFFREURS) assert.ok(proche(somme(m.tous.map(x => FF.montantOffreur(x.id, o, 2025))), FF.montantOffreur('amc_mutuelles', o, 2025), 1e-12), o);
  // zoom sur les mutuelles : leurs organismes ; en 2021, les mutuelles restent entières
  const z = etatZoom(M, DEF, 'amc_mutuelles');
  assert.equal(z.detailler, true);
  const v25 = grapheDeLaVue(M, { ...etatParDefaut(M), ...z, year: 2025 });
  assert.deepEqual(Object.values(v25.graphe.nodes).filter(n => n.col === 0).map(n => n.id).sort(), ['amc_mut_a', 'amc_mut_b', 'autres.amc_mutuelles']);
  const v21 = grapheDeLaVue(M, { ...etatParDefaut(M), ...z, year: 2021 });
  assert.deepEqual(Object.values(v21.graphe.nodes).filter(n => n.col === 0).map(n => n.id), ['amc_mutuelles']);
  assert.deepEqual(cheminDe(M, 'amc_mut_a').map(c => c.id), ['amc', 'amc_mutuelles', 'amc_mut_a']);
  assert.equal(contenuColonne(M, { ...etatParDefaut(M), year: 2025 }, 'financeurs').niveaux.length, 3);
  // un groupe dont le dénominateur manque n'est pas affiché, sans erreur
  const d2 = structuredClone(donnees);
  d2.consommation.detail_financeurs.find(x => x.financeur === 'amo_msa').denominateur.push('organisme_absent');
  const M2 = creerModele(d2);
  assert.equal(M2.FINANCEURS_NIV.aEnfants('amo_msa'), false);
  assert.ok(M2.buildGraph(2025, { perimetre: 'csbm', detailFin: true, detailFinanceur: 'amo_msa' }).nodes.amo_msa);
});

test('navigateur : zoom par clics, fiche d’une composante, fenêtre « i », accessibilité, téléphone', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  const axe = async page => {
    await page.addScriptTag({ path: AXE });
    return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
      .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
  };
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await t.test('Sécurité sociale, État et collectivités › MSA par clics, puis Échap', async () => {
      await page.locator('[data-noeud="secu"]').dblclick();
      await page.waitForSelector('[data-noeud="amo_msa"]');
      assert.match(page.url(), /entite=secu&isoler=1&detailler=1/);
      assert.equal(await page.locator('[data-noeud="amo"]').count(), 0, 'la Sécurité sociale seule n’est pas un niveau');
      assert.ok(await page.locator('[data-noeud="etat"]').count());
      await page.locator('[data-noeud="amo_msa"]').click();
      await page.waitForURL(/selection=amo_msa/);
      await page.locator('[data-noeud="amo_msa"]').click();
      await page.waitForSelector('[data-noeud="amo_msa_exploitants"]');
      await dessinAJour(page);
      assert.deepEqual(await chevauchementsLibelles(page), []);
      await page.keyboard.press('Escape');
      await page.waitForURL(u => /entite=secu&isoler=1&detailler=1$/.test(u.search));
    });
    await t.test('survol suspendu après un zoom, tant que la souris reste sur le bloc où elle a atterri (0.29.0)', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud="secu"]');
      await dessinAJour(page);
      // version 0.74.1 : plus de vignette ; le survol se lit à l'estompage des autres blocs
      const estompes = () => page.$$eval('[data-noeud]', l => l.filter(x => +x.getAttribute('opacity') < 0.99).length);
      const infobulle = async () => ((await estompes()) > 0 ? 1 : 0);
      const attendreSurvol = () => page.waitForFunction(() => [...document.querySelectorAll('[data-noeud]')].some(x => +x.getAttribute('opacity') < 0.99));
      const centre = async id => { const r = await page.locator(`[data-noeud="${id}"] rect`).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
      const sous = (x, y) => page.evaluate(([x, y]) => { const g = document.elementFromPoint(x, y); const n = g && g.closest('[data-noeud]'); return n ? n.dataset.noeud : null; }, [x, y]);
      const c = await centre('secu');
      await page.mouse.move(c.x, c.y);
      assert.equal(await infobulle(), 1, 'survol avant le zoom');
      await page.mouse.click(c.x, c.y);
      await page.mouse.click(c.x, c.y);
      await page.waitForURL(/entite=secu&isoler=1/);
      await page.waitForSelector('[data-noeud="amo_rg"]');
      await dessinAJour(page);
      const atterri = await sous(c.x, c.y);
      assert.ok(atterri, 'la souris a atterri sur un bloc du zoom');
      // de petits mouvements sur ce bloc : pas de survol
      await page.mouse.move(c.x + 2, c.y + 3);
      await page.mouse.move(c.x + 1, c.y - 2);
      await page.waitForTimeout(100);
      assert.equal(await infobulle(), 0, `pas de survol sur « ${atterri} » après le zoom`);
      // sortie sur le fond, puis retour sur le même bloc : survol normal
      await page.mouse.move(c.x + 400, 20);
      await page.mouse.move(c.x, c.y);
      await attendreSurvol();
      // remontée au clavier, pointeur sur le fond : survol normal dès l'entrée sur un bloc
      await page.mouse.move(c.x + 400, 20);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') !== '1');
      await dessinAJour(page);
      const d = await centre('amc');
      await page.mouse.move(d.x, d.y);
      await attendreSurvol();
    });
    await t.test('fiche d’une composante : nature, statut, méthode, lien vers l’organisme ; accessibilité', async () => {
      await page.goto(env.adresse + '?entite=amo_rs&isoler=1&selection=amo_rs_sncf');
      const fiche = page.locator('.hf-panneau');
      await fiche.locator('#hf-fiche-titre').waitFor();
      const texte = await fiche.textContent();
      assert.match(texte, /Financeur · Régimes spéciaux/);
      assert.match(texte, /Estimé/);
      assert.match(texte, /même structure de dépense/);
      await page.mouse.move(2, 2);
      await page.waitForTimeout(300);
      assert.deepEqual(await axe(page), []);
      await fiche.locator('.hf-lien-organisme').first().click();
      await page.waitForURL(/selection=org\.sncf/);
      // retour : la fiche de l'organisme mène au bloc
      await page.locator('.hf-panneau .hf-lien-organisme', { hasText: 'SNCF (CPRP SNCF)' }).last().click();
      await page.waitForURL(/selection=amo_rs_sncf/);
    });
    await t.test('organismes complémentaires par famille ; style éditorial ; fenêtre « i »', async () => {
      await page.goto(env.adresse + '?entite=amc&isoler=1&style=editorial');
      await page.waitForSelector('[data-noeud="amc_ip"]');
      await page.mouse.move(2, 2);
      assert.deepEqual(await axe(page), []);
      await page.goto(env.adresse + '?panneau=colonne-financeurs');
      const f = page.locator('.hf-colonne');
      await f.waitFor();
      assert.match(await f.textContent(), /Jusqu’à trois niveaux/);
      await f.locator('[data-bloc="etat_ame"]').click();
      await page.waitForURL(/entite=etat&isoler=1&detailler=1&selection=etat_ame/);
    });
    assert.deepEqual(journal.erreurs, []);
    assert.deepEqual(journal.horsOrigine, []);
    await page.context().close();
    for (const largeur of [1280, 1024]) {
      await t.test(`${largeur} px : régimes spéciaux sans libellé qui se chevauche`, async () => {
        const { page: p } = await ouvrir(env, { viewport: { width: largeur, height: 800 }, volet: 'replie' });
        await p.goto(env.adresse + '?entite=amo_rs&isoler=1');
        await p.waitForSelector('[data-noeud="amo_rs_sncf"]');
        await dessinAJour(p);
        assert.deepEqual(await chevauchementsLibelles(p), []);
        await p.context().close();
      });
    }
    await t.test('téléphone (390 × 844) : sans débordement', async () => {
      const { page: tel, journal: j } = await ouvrir(env, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, volet: 'replie' });
      await tel.goto(env.adresse + '?entite=amo&isoler=1');
      await tel.waitForSelector('[data-noeud="amo_rg"]');
      await dessinAJour(tel);
      assert.equal(await debordement(tel), 0);
      assert.deepEqual(await chevauchementsLibelles(tel), []);
      assert.deepEqual(j.erreurs, []);
      await tel.context().close();
    });
  } finally {
    await env.fermer();
  }
});
