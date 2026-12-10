// Classeur Excel de la vue affichée. La bibliothèque (SheetJS, édition
// communautaire) n'est pas dans le dépôt : elle est chargée depuis cdnjs, à
// version figée, au premier clic sur l'export seulement, pour ne pas alourdir
// le chargement du site. Aucune autre requête, rien n'est conservé.

export const ADRESSE_BIBLIOTHEQUE = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';

let chargement = null;

export function chargerBibliotheque() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!chargement) {
    chargement = new Promise((ok, ko) => {
      const script = document.createElement('script');
      script.src = ADRESSE_BIBLIOTHEQUE;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.referrerPolicy = 'no-referrer';
      script.onload = () => (window.XLSX ? ok(window.XLSX) : ko(new Error('Bibliothèque du classeur absente')));
      script.onerror = () => { script.remove(); ko(new Error('Bibliothèque du classeur injoignable')); };
      document.head.append(script);
    }).catch(e => { chargement = null; throw e; });
  }
  return chargement;
}

// Largeur de colonne (en caractères) d'après le contenu, bornée.
function largeurs(lignes) {
  const n = Math.max(...lignes.map(l => l.length));
  return Array.from({ length: n }, (_, i) => ({ wch: Math.min(60, Math.max(10, ...lignes.slice(0, 200).map(l => String(l[i] == null ? '' : l[i]).length + 2))) }));
}

// Classeur (Blob .xlsx) à partir des feuilles de feuillesClasseur.
export async function construireClasseur(feuilles) {
  const X = await chargerBibliotheque();
  const classeur = X.utils.book_new();
  for (const { nom, lignes } of feuilles) {
    const feuille = X.utils.aoa_to_sheet(lignes);
    feuille['!cols'] = largeurs(lignes);
    if (nom !== 'Lisez-moi') feuille['!autofilter'] = { ref: feuille['!ref'] };
    // montants : trois décimales (le million d'euros)
    for (const [adresse, cellule] of Object.entries(feuille)) {
      if (adresse[0] !== '!' && cellule.t === 'n' && !Number.isInteger(cellule.v)) cellule.z = '0.000';
    }
    X.utils.book_append_sheet(classeur, feuille, nom);
  }
  const octets = X.write(classeur, { bookType: 'xlsx', type: 'array' });
  return new Blob([octets], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
