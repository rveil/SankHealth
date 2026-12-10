// Cadrage des images exportées (version 0.41.0) : retour à la ligne des textes
// du titre et du pied dans la largeur de l'image. Sans navigateur (testé sous
// Node) : la largeur d'un texte est fournie par l'appelant.

const ESPACES = / +/; // les espaces insécables ne coupent pas

// Coupe un texte en lignes qui tiennent dans largeurMax. Les mots sont coupés
// aux espaces ; un mot plus long que la ligne (une adresse) est d'abord coupé
// après une barre, une esperluette ou un point d'interrogation, sinon
// caractère par caractère. mesure(texte) donne la largeur en pixels.
export function decouper(texte, largeurMax, mesure) {
  const lignes = [];
  let ligne = '';
  const poser = mot => {
    const essai = ligne ? ligne + ' ' + mot : mot;
    if (mesure(essai) <= largeurMax) { ligne = essai; return; }
    if (ligne) { lignes.push(ligne); ligne = ''; }
    if (mesure(mot) <= largeurMax) { ligne = mot; return; }
    // mot trop long : morceaux aux séparateurs d'adresse, puis aux caractères
    let reste = mot;
    while (mesure(reste) > largeurMax) {
      let n = reste.length - 1;
      while (n > 1 && mesure(reste.slice(0, n)) > largeurMax) n--;
      const coupe = Math.max(reste.slice(0, n).lastIndexOf('/'), reste.slice(0, n).lastIndexOf('&'), reste.slice(0, n).lastIndexOf('?'), reste.slice(0, n).lastIndexOf('='));
      const fin = coupe > n / 2 ? coupe + 1 : n;
      lignes.push(reste.slice(0, fin));
      reste = reste.slice(fin);
    }
    ligne = reste;
  };
  for (const mot of String(texte).split(ESPACES).filter(Boolean)) poser(mot);
  if (ligne) lignes.push(ligne);
  return lignes.length ? lignes : [''];
}
