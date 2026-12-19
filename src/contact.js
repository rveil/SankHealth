// Courriels à l'auteur (version 0.74) : page « Contacter l'auteur » et lien
// « Signaler une erreur » des fiches. Rien n'est envoyé ni stocké par le site :
// un lien mailto ouvre la messagerie du lecteur. L'adresse n'est écrite nulle
// part en clair : elle est assemblée au moment du clic, pour gêner les robots
// qui collectent les adresses dans les pages et les dépôts.
// Module sans dépendance au navigateur (testé par node --test).

const PARTIES = ['raphael.veil', 'sankhealth', 'gmail.com'];
export const destinataire = () => `${PARTIES[0]}+${PARTIES[1]}${String.fromCharCode(64)}${PARTIES[2]}`;

export const lienMailto = (adresse, { objet, corps }) =>
  `mailto:${adresse}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;

const court = (s, n = 70) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
const ligne = (libelle, valeur) => `${libelle} : ${valeur && String(valeur).trim() ? String(valeur).trim() : ''}`;
// Pied commun : vue, lien, profil, version.
const pied = ({ vue, lien, profil, version }) => [
  '',
  '—',
  ligne('Vue concernée', vue || 'non précisée'),
  lien ? ligne('Lien de la vue', lien) : null,
  ligne('Vous êtes', profil || 'non précisé'),
  ligne('Version du site', version || 'inconnue'),
].filter(l => l != null);

// Informations techniques (version 0.74) : navigateur, taille de la fenêtre,
// style du diagramme, version et page d'origine. Elles figurent en clair dans le
// courriel, que le lecteur voit avant de l'envoyer ; le site ne les envoie pas.
export function lignesTechniques(t = {}) {
  return [
    ligne('Navigateur', t.navigateur || 'inconnu'),
    ligne('Taille de la fenêtre', t.fenetre || 'inconnue'),
    ligne('Style du diagramme', t.style || 'par défaut'),
  ];
}

// « Un chiffre me semble faux » : objet « [Erreur] … », corps structuré ; les rubriques
// vides restent pour que le lecteur les complète dans sa messagerie.
export function composerErreur(c) {
  const bloc = c.bloc ? `${c.bloc}${c.identifiant ? ` (identifiant ${c.identifiant})` : ''}` : '';
  const objet = `[Erreur] ${court(c.bloc || c.commentaire || 'chiffre ou texte du site')}${c.annee ? ` — ${c.annee}` : ''}`;
  const corps = [
    ligne('Bloc ou chiffre concerné', bloc),
    ligne('Année et périmètre', [c.annee, c.perimetre].filter(Boolean).join(', ')),
    ligne('Montant affiché', c.montant ? `${c.montant}${c.statut ? ` (statut : ${c.statut})` : ''}` : ''),
    ligne('Valeur attendue', c.attendu),
    ligne('Source de cette valeur', c.source),
    ligne('Importance', c.importance || 'non précisée'),
    '',
    'Commentaire :',
    String(c.commentaire || '').trim(),
    // depuis une fiche : une ligne pour signaler plutôt un problème d'affichage, avec les informations techniques
    ...(c.technique ? ['', 'Si c’est un problème d’affichage, dites-le ici :', '', ...lignesTechniques(c.technique)] : []),
    ...pied(c),
  ];
  return { objet, corps: corps.join('\n') };
}

// « Quelque chose s'affiche mal » : objet « [Bug] … », informations techniques jointes.
export function composerBug(c) {
  return {
    objet: `[Bug] ${court(c.probleme || 'affichage')}`,
    corps: [
      'Ce qui s’affiche mal :', String(c.probleme || '').trim(), '',
      'Ce qui était attendu :', String(c.attendu || '').trim(), '',
      'Informations techniques :', ...lignesTechniques(c.technique),
      ...pied(c),
    ].join('\n'),
  };
}

// « Soumettre une idée » : objet « [Idée] … ».
export function composerIdee(c) {
  return {
    objet: `[Idée] ${court(c.faire || 'idée d’évolution')}`,
    corps: ['Ce que je voudrais faire :', String(c.faire || '').trim(), '', 'À quoi ça me servirait :', String(c.servir || '').trim(), ...pied(c)].join('\n'),
  };
}

// « Autres demandes » : objet « [Question] … », corps libre.
export function composerQuestion(c) {
  return {
    objet: `[Question] ${court(c.objet || c.message || 'question')}`,
    corps: [String(c.message || '').trim(), ...pied(c)].join('\n'),
  };
}

// Vue d'origine, en clair, à partir des paramètres du diagramme.
export function decrireVue(recherche) {
  if (!recherche) return '';
  const p = new URLSearchParams(recherche.startsWith('?') ? recherche : '?' + recherche);
  const morceaux = [];
  const perimetre = p.get('perimetre');
  morceaux.push(perimetre ? perimetre.toUpperCase() : 'CSBM');
  if (p.get('annee')) morceaux.push(p.get('annee'));
  if (p.get('entite')) morceaux.push('nœud ' + p.get('entite'));
  if (p.get('comparer')) morceaux.push('comparé à ' + p.get('comparer'));
  return morceaux.join(' · ');
}
