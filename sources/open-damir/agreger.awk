# Agrégation d'un fichier mensuel Open DAMIR (Assurance Maladie), lu en flux sur l'entrée standard.
#
# Usage : gzip -dc A202401.csv.gz | awk -F';' -v A=centres.tsv -v B=natures.tsv -f agreger.awk
#
# Deux agrégats, écrits en fin de lecture (ils sont additionnés ensuite entre les mois) :
#   A (centres) : lignes dont l'établissement exécutant est un centre de santé ou assimilé
#       (ETE_CAT_SNDS 2201 « Dispensaires ou centres de soins », 2202 « Établissements de PMI et de
#       planification familiale », 2206 « Centres de santé »), détaillées par année de soins, catégorie
#       et type d'établissement, catégorie, nature d'activité, spécialité et statut juridique de
#       l'exécutant, nature de prestation, type d'enveloppe, type de remboursement, nature d'assurance.
#   B (natures) : toutes les lignes, par nature de prestation, groupe d'établissement exécutant
#       (« cds » pour les trois catégories ci-dessus, « ville » pour 9999 « valeur inconnue »,
#       « autre » sinon), catégorie et statut juridique de l'exécutant, type de remboursement,
#       type d'enveloppe et année de soins ; sert à repérer les forfaits versés aux structures.
# Montants sommés (euros) : PRS_PAI_MNT (dépense), PRS_DEP_MNT (dépassement), PRS_REM_BSE (base de
# remboursement), PRS_REM_MNT (montant remboursé), FLT_PAI_MNT et FLT_REM_MNT (montants
# « préfiltrés », hors C2S et prestations pour information), et PRS_ACT_QTE (quantité).
# Les variables sont repérées par leur nom dans la ligne d'en-tête.

NR == 1 {
  for (i = 1; i <= NF; i++) c[$i] = i
  split("SOI_ANN ETE_CAT_SNDS ETE_TYP_SNDS PSE_ACT_CAT PSE_ACT_SNDS PSE_SPE_SNDS PSE_STJ_SNDS PRS_NAT CPT_ENV_TYP PRS_REM_TYP ASU_NAT PRS_PAI_MNT PRS_DEP_MNT PRS_REM_BSE PRS_REM_MNT FLT_PAI_MNT FLT_REM_MNT PRS_ACT_QTE", req, " ")
  for (k in req) if (!(req[k] in c)) { print "variable absente : " req[k] > "/dev/stderr"; exit 2 }
  next
}
{
  cat = $c["ETE_CAT_SNDS"] + 0
  grp = (cat == 2201 || cat == 2202 || cat == 2206) ? "cds" : (cat == 9999 ? "ville" : "autre")
  pai = $c["PRS_PAI_MNT"]; dep = $c["PRS_DEP_MNT"]; bse = $c["PRS_REM_BSE"]; rem = $c["PRS_REM_MNT"]
  fpa = $c["FLT_PAI_MNT"]; fre = $c["FLT_REM_MNT"]; qte = $c["PRS_ACT_QTE"]
  kb = $c["PRS_NAT"] SUBSEP grp SUBSEP $c["PSE_ACT_CAT"] SUBSEP $c["PSE_STJ_SNDS"] SUBSEP $c["PRS_REM_TYP"] SUBSEP $c["CPT_ENV_TYP"] SUBSEP $c["SOI_ANN"]
  b1[kb] += pai; b2[kb] += dep; b3[kb] += bse; b4[kb] += rem; b5[kb] += fpa; b6[kb] += fre; b7[kb] += qte
  if (grp == "cds") {
    ka = $c["SOI_ANN"] SUBSEP cat SUBSEP $c["ETE_TYP_SNDS"] SUBSEP $c["PSE_ACT_CAT"] SUBSEP $c["PSE_ACT_SNDS"] SUBSEP $c["PSE_SPE_SNDS"] SUBSEP $c["PSE_STJ_SNDS"] SUBSEP $c["PRS_NAT"] SUBSEP $c["CPT_ENV_TYP"] SUBSEP $c["PRS_REM_TYP"] SUBSEP $c["ASU_NAT"]
    a1[ka] += pai; a2[ka] += dep; a3[ka] += bse; a4[ka] += rem; a5[ka] += fpa; a6[ka] += fre; a7[ka] += qte
  }
  n++
}
END {
  OFS = "\t"
  print "SOI_ANN", "ETE_CAT_SNDS", "ETE_TYP_SNDS", "PSE_ACT_CAT", "PSE_ACT_SNDS", "PSE_SPE_SNDS", "PSE_STJ_SNDS", "PRS_NAT", "CPT_ENV_TYP", "PRS_REM_TYP", "ASU_NAT", "PRS_PAI_MNT", "PRS_DEP_MNT", "PRS_REM_BSE", "PRS_REM_MNT", "FLT_PAI_MNT", "FLT_REM_MNT", "PRS_ACT_QTE" > A
  for (k in a1) { kk = k; gsub(SUBSEP, "\t", kk); printf "%s\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.0f\n", kk, a1[k], a2[k], a3[k], a4[k], a5[k], a6[k], a7[k] > A }
  print "PRS_NAT", "GROUPE_ETE", "PSE_ACT_CAT", "PSE_STJ_SNDS", "PRS_REM_TYP", "CPT_ENV_TYP", "SOI_ANN", "PRS_PAI_MNT", "PRS_DEP_MNT", "PRS_REM_BSE", "PRS_REM_MNT", "FLT_PAI_MNT", "FLT_REM_MNT", "PRS_ACT_QTE" > B
  for (k in b1) { kk = k; gsub(SUBSEP, "\t", kk); printf "%s\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.0f\n", kk, b1[k], b2[k], b3[k], b4[k], b5[k], b6[k], b7[k] > B }
  print "lignes lues : " n > "/dev/stderr"
}
