# Catégorie d'un établissement de la SAE (table ID), partagée par les extracteurs
# outils/extraire-sae.py (option --mft), outils/extraire-sae-etablissements.py et
# outils/extraire-sae-lits.py (version 0.78.0) : une seule règle de classement.
# Chargé par chemin (les scripts sont lancés en mode isolé, python3 -I).

# Catégorie (version 0.78.0, décision de l'auteur : secteur de financement des comptes de la santé, et non
# statut juridique). Variables de la table ID : statut juridique regroupé « stjr » (1 public, 2 privé
# lucratif, 3 privé non lucratif), mode de fixation des tarifs « mft » (0 public, 1 dotation globale ou
# ex-DG, 3 tarif d'autorité, 4 ex-OQN, 5 autres, 9 indéterminé), catégorie regroupée « catr ».
#   - publics (stjr 1) : CHU et CHR (PUB1) ou autres publics ;
#   - privé non lucratif aux tarifs publics (stjr 3 et mft 1, ex-DG) : CLCC (PNL6) ou autres ;
#   - privés aux tarifs privés : non lucratifs hors ex-DG (ex-OQN, tarif d'autorité, autres, indéterminé)
#     et tous les lucratifs, y compris la vingtaine sous dotation (les comptes de la santé rangent tout le
#     lucratif dans le secteur privé).
# Chaque feuille garde son statut juridique (filtre secondaire de la fenêtre).
def categorie(r):
    stjr, mft = r['stjr'], r.get('mft', '')
    if stjr == '1': return 'chu_chr' if r['catr'] == 'PUB1' else 'ch'
    if stjr == '3' and mft == '1': return 'clcc' if r['catr'] == 'PNL6' else 'pnl_tarifs_publics_autres'
    if stjr == '3': return 'pnl_tarifs_prives'
    if stjr == '2': return 'lucratif'
    raise SystemExit(f"statut inconnu : {r['fi']} {stjr}")
