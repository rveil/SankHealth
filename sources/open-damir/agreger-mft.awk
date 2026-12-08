# Agrégat « mode de fixation des tarifs » d'un fichier mensuel Open DAMIR, lu en flux (complète agreger-ventilation.awk).
#
# Usage : gzip -dc A202401.csv.gz | awk -F';' -v A=mft.tsv -v B=inutilise.tsv -f agreger-mft.awk
#
# (interface de lancer.sh : A reçoit l'agrégat, B seulement un en-tête.)
# Lignes dont l'établissement exécutant n'est ni un centre de santé (ETE_CAT_SNDS 2201, 2202, 2206) ni « valeur inconnue »
# (9999), par nature de prestation, catégorie (ETE_CAT_SNDS), type (ETE_TYP_SNDS) et mode de fixation des tarifs (MFT_COD)
# de l'établissement exécutant, catégorie et statut juridique de l'exécutant, type de remboursement, année de soins
# (année du mois de traitement, « avant » ou « apres »). Mêmes montants que agreger.awk.
NR == 1 {
  for (i = 1; i <= NF; i++) c[$i] = i
  split("FLX_ANN_MOI SOI_ANN ETE_CAT_SNDS ETE_TYP_SNDS MFT_COD PSE_ACT_CAT PSE_STJ_SNDS PRS_NAT PRS_REM_TYP PRS_PAI_MNT PRS_DEP_MNT PRS_REM_BSE PRS_REM_MNT FLT_PAI_MNT FLT_REM_MNT PRS_ACT_QTE", req, " ")
  for (k in req) if (!(req[k] in c)) { print "variable absente : " req[k] > "/dev/stderr"; exit 2 }
  next
}
{
  cat = $c["ETE_CAT_SNDS"] + 0
  if (cat == 2201 || cat == 2202 || cat == 2206 || cat == 9999) next
  if (AN == "") AN = substr($c["FLX_ANN_MOI"], 1, 4)
  s = $c["SOI_ANN"] + 0
  soi = (s == AN + 0) ? AN : ((s < AN + 0) ? "avant" : "apres")
  k = $c["PRS_NAT"] SUBSEP $c["ETE_CAT_SNDS"] SUBSEP $c["ETE_TYP_SNDS"] SUBSEP $c["MFT_COD"] SUBSEP $c["PSE_ACT_CAT"] SUBSEP $c["PSE_STJ_SNDS"] SUBSEP $c["PRS_REM_TYP"] SUBSEP soi
  v1[k] += $c["PRS_PAI_MNT"]; v2[k] += $c["PRS_DEP_MNT"]; v3[k] += $c["PRS_REM_BSE"]; v4[k] += $c["PRS_REM_MNT"]
  v5[k] += $c["FLT_PAI_MNT"]; v6[k] += $c["FLT_REM_MNT"]; v7[k] += $c["PRS_ACT_QTE"]
  n++
}
END {
  OFS = "\t"
  print "PRS_NAT", "ETE_CAT_SNDS", "ETE_TYP_SNDS", "MFT_COD", "PSE_ACT_CAT", "PSE_STJ_SNDS", "PRS_REM_TYP", "SOI", "PRS_PAI_MNT", "PRS_DEP_MNT", "PRS_REM_BSE", "PRS_REM_MNT", "FLT_PAI_MNT", "FLT_REM_MNT", "PRS_ACT_QTE" > A
  for (k in v1) { kk = k; gsub(SUBSEP, "\t", kk); printf "%s\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.0f\n", kk, v1[k], v2[k], v3[k], v4[k], v5[k], v6[k], v7[k] > A }
  print "PRS_NAT" > B
  print "lignes lues : " n " (hors centres de santé et établissement inconnu)" > "/dev/stderr"
}
