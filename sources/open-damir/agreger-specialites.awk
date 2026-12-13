# Agrégat « spécialités » d'un fichier mensuel Open DAMIR, lu en flux (complète agreger.awk, qui n'est pas modifié).
#
# Usage : gzip -dc A202401.csv.gz | awk -F';' -v A=specialites.tsv -v B=natures-medecins.tsv -f agreger-specialites.awk
#
# Lignes dont l'exécutant est un médecin (PSE_ACT_CAT = 1) seulement. Deux agrégats :
#   A (spécialités) : par année de soins (année du mois de traitement, « avant » ou « apres »), groupe
#       d'établissement exécutant (« ville » pour ETE_CAT_SNDS 9999, exécutant sans établissement ;
#       « cds » pour 2201, 2202, 2206 ; « autre » sinon), type d'établissement (ETE_TYP_SNDS), spécialité
#       (PSE_SPE_SNDS) et statut juridique (PSE_STJ_SNDS) de l'exécutant, motif d'exonération du ticket
#       modérateur (EXO_MTF), nature d'assurance (ASU_NAT), type de remboursement (PRS_REM_TYP),
#       top C2S du bénéficiaire (BEN_CMU_TOP) et taux de remboursement (PRS_REM_TAU) ;
#   B (natures des médecins) : par année de soins, groupe d'établissement, spécialité, statut juridique,
#       nature de prestation (PRS_NAT) et type de remboursement.
# Montants sommés (euros) : PRS_PAI_MNT, PRS_DEP_MNT, PRS_REM_BSE, PRS_REM_MNT, FLT_PAI_MNT, FLT_DEP_MNT,
# FLT_REM_MNT, et PRS_ACT_QTE. Les variables sont repérées par leur nom dans la ligne d'en-tête.
NR == 1 {
  for (i = 1; i <= NF; i++) c[$i] = i
  split("FLX_ANN_MOI SOI_ANN ETE_CAT_SNDS ETE_TYP_SNDS PSE_ACT_CAT PSE_SPE_SNDS PSE_STJ_SNDS EXO_MTF ASU_NAT PRS_REM_TYP BEN_CMU_TOP PRS_REM_TAU PRS_NAT PRS_PAI_MNT PRS_DEP_MNT PRS_REM_BSE PRS_REM_MNT FLT_PAI_MNT FLT_DEP_MNT FLT_REM_MNT PRS_ACT_QTE", req, " ")
  for (k in req) if (!(req[k] in c)) { print "variable absente : " req[k] > "/dev/stderr"; exit 2 }
  next
}
$c["PSE_ACT_CAT"] + 0 == 1 {
  cat = $c["ETE_CAT_SNDS"] + 0
  grp = (cat == 2201 || cat == 2202 || cat == 2206) ? "cds" : (cat == 9999 ? "ville" : "autre")
  if (AN == "") AN = substr($c["FLX_ANN_MOI"], 1, 4)
  s = $c["SOI_ANN"] + 0
  soi = (s == AN + 0) ? AN : ((s < AN + 0) ? "avant" : "apres")
  pai = $c["PRS_PAI_MNT"]; dep = $c["PRS_DEP_MNT"]; bse = $c["PRS_REM_BSE"]; rem = $c["PRS_REM_MNT"]
  fpa = $c["FLT_PAI_MNT"]; fde = $c["FLT_DEP_MNT"]; fre = $c["FLT_REM_MNT"]; qte = $c["PRS_ACT_QTE"]
  ka = soi SUBSEP grp SUBSEP $c["ETE_TYP_SNDS"] SUBSEP $c["PSE_SPE_SNDS"] SUBSEP $c["PSE_STJ_SNDS"] SUBSEP $c["EXO_MTF"] SUBSEP $c["ASU_NAT"] SUBSEP $c["PRS_REM_TYP"] SUBSEP $c["BEN_CMU_TOP"] SUBSEP $c["PRS_REM_TAU"]
  a1[ka] += pai; a2[ka] += dep; a3[ka] += bse; a4[ka] += rem; a5[ka] += fpa; a6[ka] += fde; a7[ka] += fre; a8[ka] += qte
  kb = soi SUBSEP grp SUBSEP $c["PSE_SPE_SNDS"] SUBSEP $c["PSE_STJ_SNDS"] SUBSEP $c["PRS_NAT"] SUBSEP $c["PRS_REM_TYP"]
  b1[kb] += pai; b2[kb] += dep; b3[kb] += bse; b4[kb] += rem; b5[kb] += fpa; b6[kb] += fde; b7[kb] += fre; b8[kb] += qte
  n++
}
END {
  OFS = "\t"
  print "SOI", "GROUPE_ETE", "ETE_TYP_SNDS", "PSE_SPE_SNDS", "PSE_STJ_SNDS", "EXO_MTF", "ASU_NAT", "PRS_REM_TYP", "BEN_CMU_TOP", "PRS_REM_TAU", "PRS_PAI_MNT", "PRS_DEP_MNT", "PRS_REM_BSE", "PRS_REM_MNT", "FLT_PAI_MNT", "FLT_DEP_MNT", "FLT_REM_MNT", "PRS_ACT_QTE" > A
  for (k in a1) { kk = k; gsub(SUBSEP, "\t", kk); printf "%s\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.0f\n", kk, a1[k], a2[k], a3[k], a4[k], a5[k], a6[k], a7[k], a8[k] > A }
  print "SOI", "GROUPE_ETE", "PSE_SPE_SNDS", "PSE_STJ_SNDS", "PRS_NAT", "PRS_REM_TYP", "PRS_PAI_MNT", "PRS_DEP_MNT", "PRS_REM_BSE", "PRS_REM_MNT", "FLT_PAI_MNT", "FLT_DEP_MNT", "FLT_REM_MNT", "PRS_ACT_QTE" > B
  for (k in b1) { kk = k; gsub(SUBSEP, "\t", kk); printf "%s\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.0f\n", kk, b1[k], b2[k], b3[k], b4[k], b5[k], b6[k], b7[k], b8[k] > B }
  print "lignes lues : " n > "/dev/stderr"
}
