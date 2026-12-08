# Agrégat des soins de l'année précédente remboursés pendant l'année du fichier (« remboursements tardifs »), lu en flux.
#
# Usage : gzip -dc A202501.csv.gz | awk -F';' -v A=tardifs.tsv -v B=inutilise.tsv -f agreger-tardifs.awk
#
# (interface de lancer.sh : A reçoit l'agrégat, B seulement un en-tête.)
# Ne retient que les lignes dont l'année de soins (SOI_ANN) est l'année précédant celle du mois de traitement
# (FLX_ANN_MOI), par nature de prestation, groupe d'établissement exécutant (cds, ville, autre), catégorie, type et mode de
# fixation des tarifs de l'établissement exécutant, catégorie, nature d'activité, spécialité et statut juridique de
# l'exécutant et type de remboursement. Mêmes montants que agreger.awk.
NR == 1 {
  for (i = 1; i <= NF; i++) c[$i] = i
  split("FLX_ANN_MOI SOI_ANN ETE_CAT_SNDS ETE_TYP_SNDS MFT_COD PSE_ACT_CAT PSE_ACT_SNDS PSE_SPE_SNDS PSE_STJ_SNDS PRS_NAT PRS_REM_TYP PRS_PAI_MNT PRS_DEP_MNT PRS_REM_BSE PRS_REM_MNT FLT_PAI_MNT FLT_REM_MNT PRS_ACT_QTE", req, " ")
  for (k in req) if (!(req[k] in c)) { print "variable absente : " req[k] > "/dev/stderr"; exit 2 }
  next
}
{
  if (AN == "") AN = substr($c["FLX_ANN_MOI"], 1, 4) + 0
  if (($c["SOI_ANN"] + 0) != AN - 1) next
  cat = $c["ETE_CAT_SNDS"] + 0
  grp = (cat == 2201 || cat == 2202 || cat == 2206) ? "cds" : (cat == 9999 ? "ville" : "autre")
  k = $c["PRS_NAT"] SUBSEP grp SUBSEP $c["ETE_CAT_SNDS"] SUBSEP $c["ETE_TYP_SNDS"] SUBSEP $c["MFT_COD"] SUBSEP $c["PSE_ACT_CAT"] SUBSEP $c["PSE_ACT_SNDS"] SUBSEP $c["PSE_SPE_SNDS"] SUBSEP $c["PSE_STJ_SNDS"] SUBSEP $c["PRS_REM_TYP"]
  v1[k] += $c["PRS_PAI_MNT"]; v2[k] += $c["PRS_DEP_MNT"]; v3[k] += $c["PRS_REM_BSE"]; v4[k] += $c["PRS_REM_MNT"]
  v5[k] += $c["FLT_PAI_MNT"]; v6[k] += $c["FLT_REM_MNT"]; v7[k] += $c["PRS_ACT_QTE"]
  n++
}
END {
  OFS = "\t"
  print "PRS_NAT", "GROUPE_ETE", "ETE_CAT_SNDS", "ETE_TYP_SNDS", "MFT_COD", "PSE_ACT_CAT", "PSE_ACT_SNDS", "PSE_SPE_SNDS", "PSE_STJ_SNDS", "PRS_REM_TYP", "PRS_PAI_MNT", "PRS_DEP_MNT", "PRS_REM_BSE", "PRS_REM_MNT", "FLT_PAI_MNT", "FLT_REM_MNT", "PRS_ACT_QTE" > A
  for (k in v1) { kk = k; gsub(SUBSEP, "\t", kk); printf "%s\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.2f\t%.0f\n", kk, v1[k], v2[k], v3[k], v4[k], v5[k], v6[k], v7[k] > A }
  print "PRS_NAT" > B
  print "lignes retenues : " n > "/dev/stderr"
}
