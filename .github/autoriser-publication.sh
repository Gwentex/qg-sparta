#!/bin/bash
# À lancer une seule fois dans Cloud Shell, avec le compte propriétaire du projet Firebase.
# Autorise la branche main du dépôt Gwentex/qg-sparta (et elle seule) à publier le site, sans clé secrète.
set -euo pipefail
P=qg-sparta; N=211292780171; SA=publication-github@$P.iam.gserviceaccount.com; W="--project=$P --quiet"
[ "$(gcloud projects describe $P --format='value(projectNumber)')" = "$N" ] || { echo "Mauvais projet"; exit 1; }
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com $W
gcloud iam service-accounts describe $SA $W >/dev/null 2>&1 || { gcloud iam service-accounts create publication-github --display-name="Publication du site depuis GitHub" $W; sleep 10; }
for R in firebasehosting.admin firebaserules.admin datastore.user serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding $P --member="serviceAccount:$SA" --role=roles/$R --condition=None --quiet >/dev/null
done
gcloud iam workload-identity-pools describe github --location=global $W >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --location=global --display-name="GitHub" $W
gcloud iam workload-identity-pools providers describe qg-sparta --workload-identity-pool=github --location=global $W >/dev/null 2>&1 || gcloud iam workload-identity-pools providers create-oidc qg-sparta --workload-identity-pool=github --location=global \
  --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
  --attribute-condition="assertion.repository_id=='1504551432' && assertion.ref=='refs/heads/main'" $W
gcloud iam service-accounts add-iam-policy-binding $SA --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository_id/1504551432" $W >/dev/null
echo "AUTORISATION TERMINEE"
