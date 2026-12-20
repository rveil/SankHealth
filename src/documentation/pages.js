// Pages de la documentation (version 0.80) : fichier, titre complet (en tête de
// page), nom court (barre de navigation et pied du diagramme) ; « groupe » ouvre
// un groupe, précédé d'un filet discret. Ordre validé par l'auteur :
// Lisez-moi · Guide | Méthodes · Données · Limites · Écarts | Glossaire · Plan du site | Versions · À propos · Contact.
export const PAGES_DOC = [
  { fichier: 'lisez-moi.html', titre: 'Lisez-moi', court: 'Lisez-moi' },
  { fichier: 'guide.html', titre: 'Guide d’utilisation', court: 'Guide' },
  { fichier: 'sources-et-methodes.html', titre: 'Sources et méthodes', court: 'Méthodes', groupe: true },
  { fichier: 'cartographie.html', titre: 'Cartographie des données', court: 'Données' },
  { fichier: 'limites.html', titre: 'Limites générales', court: 'Limites' },
  { fichier: 'ecarts.html', titre: 'Écarts et incohérences', court: 'Écarts' },
  { fichier: 'glossaire.html', titre: 'Glossaire', court: 'Glossaire', groupe: true },
  { fichier: 'plan-du-site.html', titre: 'Plan du site', court: 'Plan du site' },
  { fichier: 'versions.html', titre: 'Versions', court: 'Versions', groupe: true },
  { fichier: 'a-propos.html', titre: 'À propos', court: 'À propos' },
  { fichier: 'retours.html', titre: 'Contacter l’auteur', court: 'Contact' },
];
