// Une page n'affiche jamais le mélange de deux versions du site (version 0.99.3).
//
// Le navigateur garde chaque fichier dix minutes (réglage de GitHub Pages). Chaque page demande donc ses fichiers sous
// le numéro de sa version (« ?v=… », outils/versionner-pages.mjs) : styles, modules et données sont toujours les siens.
// Reste la page elle-même, gardée elle aussi : si une version plus récente est en ligne, elle se recharge, une fois.
// Rien n'est stocké : le repère est dans l'état de l'entrée d'historique, qui disparaît avec l'onglet.

const DELAI = 5000; // au-delà, le lecteur a commencé à lire : on ne recharge plus sous ses yeux

// Version en ligne différente de celle de la page, et rechargement pas encore tenté pour elle.
export const aRecharger = (page, enLigne, tentee) => !!page && !!enLigne && page !== enLigne && tentee !== enLigne;

export async function verifierFraicheur({ document, location, history, fetch, maintenant = () => performance.now() }) {
  const page = document.querySelector('meta[name="version-site"]')?.content;
  try {
    // « no-cache » : le serveur est interrogé, et ne renvoie le fichier que s'il a changé
    const site = await (await fetch(new URL('data/site.json', document.baseURI), { cache: 'no-cache' })).json();
    if (!aRecharger(page, site.version, history.state && history.state.version) || maintenant() > DELAI) return false;
    history.replaceState({ ...history.state, version: site.version }, '');
    location.reload();
    return true;
  } catch { return false; } // hors ligne : la page gardée suffit
}
if (typeof window !== 'undefined' && window.document) verifierFraicheur({ document, location, history, fetch: window.fetch.bind(window) });
