// Chargement des données (data/*.json). « pathologies » : vue « Dépenses par
// pathologie » (lot 5, version 0.46.0) ; « contexte » : graphiques des
// fenêtres « i » du bandeau (lot 6, version 0.47.0) ; « secteurs » : médecins
// libéraux par secteur conventionnel (case du zoom, version 0.53.0).
//
// Le chargement est séparé de la lecture des fichiers : dans le navigateur, les
// fichiers sont lus par HTTP (lireParHttp) ; dans les tests, sur le disque.

export const FICHIERS = ['sources', 'agregats', 'consommation', 'emploi', 'nomenclature', 'textes', 'site', 'recherche', 'perspective', 'parcours', 'organismes', 'ecarts', 'pathologies', 'contexte', 'secteurs', 'revalorisations', 'glossaire', 'professions', 'effectifs', 'reperes'];

// lire(nomDeFichier) renvoie le contenu JSON analysé (ou une promesse).
export async function chargerDonnees(lire) {
  const contenus = await Promise.all(FICHIERS.map(nom => lire(nom + '.json')));
  return Object.fromEntries(FICHIERS.map((nom, i) => [nom, contenus[i]]));
}

// Lecture par HTTP, relative à l'emplacement de ce module : fonctionne sous
// n'importe quel sous-chemin (GitHub Pages sert le site sous /SankHealth/).
export function lireParHttp(base = new URL('../data/', import.meta.url)) {
  return async nom => {
    const reponse = await fetch(new URL(nom, base));
    if (!reponse.ok) throw new Error(`Lecture impossible de data/${nom} (${reponse.status})`);
    return reponse.json();
  };
}

// Dates de consultation d'une source du registre (AAAA-MM-JJ, ordre croissant) :
// la liste « consultations » quand la source a été consultée plusieurs fois,
// sinon sa seule date_consultation. Un chiffre peut être daté de l'une d'elles.
export function datesConsultation(source) {
  if (!source) return [];
  if (Array.isArray(source.consultations)) return source.consultations.slice();
  return source.date_consultation ? [source.date_consultation] : [];
}

// Parcourt tous les enregistrements chiffrés d'une structure de données :
// tout objet qui porte un « statut ». Renvoie [{ chemin, enr }].
export function listerEnregistrements(objet, chemin = '') {
  const liste = [];
  (function parcourir(v, ch) {
    if (!v || typeof v !== 'object') return;
    if (!Array.isArray(v) && 'statut' in v) liste.push({ chemin: ch, enr: v });
    for (const [cle, x] of Object.entries(v)) parcourir(x, ch ? `${ch}.${cle}` : cle);
  })(objet, chemin);
  return liste;
}

// Remplace les {variables} d'un texte.
export function gabarit(texte, variables) {
  return texte.replace(/\{(\w+)\}/g, (m, nom) => (nom in variables ? variables[nom] : m));
}
