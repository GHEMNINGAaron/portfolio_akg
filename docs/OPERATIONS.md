# Exploitation

Ce guide couvre ce qui n'est pas automatique : le premier amorçage, la délégation DNS, la mesure d'audience, les retours arrière, le renouvellement du domaine, le budget et la liste de contrôle de mise en ligne. L'infrastructure vit dans `infra/` (région `eu-west-3`, certificat en `us-east-1`).

## 1. Amorçage AWS (une seule fois)

Les deux modules ont chacun un README détaillé : ne pas dupliquer ici.

**Ordre du premier lancement** : (1) apply du bootstrap, (2) variables, secret, environnement et protection de branche dans GitHub, (3) premier `terraform apply` local de `infra/main` en deux phases, (4) délégation DNS, (5) seulement ensuite, fusion des PR dans l'ordre `feat/portfolio`, `feat/infra`, `feat/delivery`, `feat/launch`. Un déploiement lancé avant cela échoue sans dommage à l'étape de contrôle des variables (`Require repository variables`), avant tout accès à AWS.

1. **Bootstrap** (identifiants administrateur, en local) : suivre [infra/bootstrap/README.md](../infra/bootstrap/README.md). Il crée le bucket d'état, le fournisseur OIDC GitHub et les trois rôles (`portfolio-deploy`, `portfolio-terraform-plan`, `portfolio-terraform-apply`).
2. **Variables GitHub** (Settings, Secrets and variables, Actions) : copier les sorties du bootstrap dans `AWS_DEPLOY_ROLE_ARN`, `AWS_PLAN_ROLE_ARN`, `AWS_APPLY_ROLE_ARN` et `TF_STATE_BUCKET`.
3. **Environnement `production`** (Settings, Environments) : branche `master` uniquement et relecteurs obligatoires. Seul le job `infra` (apply) passe par cet environnement et attend une approbation ; le job `site` n'en a pas, donc la publication du contenu ne demande pas d'approbation (le rôle de déploiement ne fait confiance qu'à `refs/heads/master`). Cette règle est une exigence de sécurité (voir le README du bootstrap). Rien ne se déploie à la fusion : lancer `deploy.yml` à la main (Actions, Deploy, « Run workflow » sur `master`, ou `gh workflow run deploy.yml`). Décocher `apply_infra` pour ne publier que le contenu.
4. **Protection de `master`** : voir la section « Branch protection and delivery settings » du [README](../README.md).
5. **Autres variables et secret** : `DOMAIN_NAME` (`aaron-ghemning.cloud`), `SITE_BUCKET` (même valeur que la variable Terraform `site_bucket_name` et que la sortie `site_bucket`), `SITE_URL` (`https://aaron-ghemning.cloud`), secret `BUDGET_EMAIL`. `DISTRIBUTION_ID` vient de `terraform output distribution_id`, dans le bloc du premier apply ci-dessous.

Aucune clé AWS n'est stockée dans GitHub.

### Premier `terraform apply` de `infra/main`

La validation du certificat exige que la zone soit déjà déléguée, donc l'application se fait en deux phases (détail dans [infra/main/README.md](../infra/main/README.md)) :

```sh
# depuis la racine du dépôt
cd infra/main
cp terraform.tfvars.example terraform.tfvars   # valeurs personnelles, ignoré par git
terraform init -backend-config="bucket=<TF_STATE_BUCKET>" -backend-config="region=eu-west-3"
terraform apply -target=aws_route53_zone.site
terraform output name_servers
# délégation chez GoDaddy (section 2), puis :
terraform apply
terraform output distribution_id    # -> variable GitHub DISTRIBUTION_ID
```

`terraform.tfvars` local et les variables du dépôt GitHub doivent contenir les mêmes valeurs (par exemple `ANALYTICS_ORIGINS`), sinon le prochain apply de la CI écrase la valeur locale.

L'apply peut aussi se faire depuis la CI (job `infra` de `deploy.yml`), mais le tout premier se fait en local avec des identifiants administrateur, à cause de la validation DNS.

Problèmes possibles au premier apply (le rôle d'apply est volontairement minimal) :

- **Action CloudFront de lecture ou de liste refusée** : ajouter l'action manquante à la déclaration `"*"` du rôle d'apply dans `infra/bootstrap/main.tf`, puis réappliquer le bootstrap.
- **Budget en `AccessDenied`** : ajouter les permissions de facturation `aws-portal` (seulement dans ce cas) au rôle d'apply.
- **`terraform plan` en échec sur les tags du budget** : ajouter `budgets:ListTagsForResource` au rôle de plan.

Détruire le bootstrap exige d'abord de retirer `prevent_destroy` du bucket d'état, puis de le vider (voir le README du bootstrap).

## 2. Déléguer le DNS : GoDaddy vers Route 53

1. Après `terraform apply -target=aws_route53_zone.site`, lire les 4 serveurs de noms : `terraform output name_servers`.
2. Chez GoDaddy : portefeuille de domaines, `aaron-ghemning.cloud`, onglet « DNS », « Serveurs de noms », « Modifier », « J'utiliserai mes propres serveurs de noms », saisir les 4 valeurs (sans point final). Si DNSSEC est activé sur le domaine, le désactiver avant : sinon la zone Route 53 ne sera pas résolue.
3. Attendre la propagation (de quelques minutes à quelques heures), puis vérifier : `dig NS aaron-ghemning.cloud +short` doit renvoyer les 4 serveurs Route 53.
4. Lancer le second `terraform apply` : la validation ACM aboutit, puis CloudFront et les enregistrements sont créés.

Revenir aux serveurs de noms précédents chez GoDaddy restaure l'ancien DNS.

## 3. Mesure d'audience (Umami Cloud, sans cookie)

Le site charge `https://cloud.umami.is/script.js` en `defer` uniquement si `PUBLIC_ANALYTICS_ID` est défini au build, jamais en `pnpm dev`. Umami Cloud ne dépose aucun cookie.

1. Créer un compte Umami Cloud et un site pour le domaine ; copier le « Website ID ».
2. Variable GitHub `PUBLIC_ANALYTICS_ID` = ce Website ID (lue par l'étape de build de `deploy.yml`, absente = aucun script).
3. Variable GitHub `ANALYTICS_ORIGINS` (passée à Terraform par `TF_VAR_analytics_origins`), valeur exacte :

   ```json
   ["https://cloud.umami.is", "https://gateway.umami.is"]
   ```

   `cloud.umami.is` sert le script (CSP `script-src`) et `gateway.umami.is` reçoit les mesures (`POST /api/send`, CSP `connect-src`). Le script envoie vers `gateway.umami.is` par défaut ; vérifié dans le script servi en novembre 2026, à revérifier si Umami change son hébergement. La CSP reste stricte : seules ces deux origines sont ajoutées, `infra/main/cdn.tf` n'est pas modifié. En local avec `terraform.tfvars` : `analytics_origins = ["https://cloud.umami.is", "https://gateway.umami.is"]`.
4. Lancer `deploy.yml` avec `apply_infra` coché : le job `infra` applique la CSP (seule étape qui demande la validation `production`), puis le site est reconstruit avec le script.
5. Contrôler : en-tête `content-security-policy` de `https://aaron-ghemning.cloud/fr/` contenant les deux origines, aucune erreur CSP dans la console, un hit visible dans Umami.

Sans `ANALYTICS_ORIGINS` mais avec `PUBLIC_ANALYTICS_ID`, la CSP bloque le script : définir les deux variables ensemble.

## 4. Revenir à une version précédente

- **Voie normale : `git revert`.** Revert de la PR fautive sur `master` (`git revert -m 1 <merge>` ou le bouton « Revert » de GitHub), PR, fusion, puis lancer `deploy.yml` : il reconstruit l'état précédent et invalide le cache. Le contenu du bucket est jetable, il se reconstruit depuis git.
- **Urgence : versionnement S3.** Le bucket est versionné. Dans la console S3, activer « Show versions » et restaurer la version précédente d'un objet (copier la version voulue par-dessus la courante, ou supprimer le marqueur de suppression). Puis invalider CloudFront : `aws cloudfront create-invalidation --distribution-id <DISTRIBUTION_ID> --paths "/*"`. Le prochain déploiement écrasera cette restauration manuelle : faire ensuite le `git revert`.
- **Infrastructure** : revert de la PR Terraform, lancer `deploy.yml` avec `apply_infra` coché, le job `infra` ré-applique après validation.

## 5. Renouvellement du domaine

Le domaine `aaron-ghemning.cloud` est chez GoDaddy (vérifier le prix de renouvellement dans le compte, il peut différer du prix d'achat). Activer le renouvellement automatique et garder une carte valide. Les serveurs de noms Route 53 ne changent pas au renouvellement. Un domaine expiré rend le site inaccessible et casse la validation du certificat ACM : prévoir un rappel dans l'agenda un mois avant l'échéance.

## 6. Alerte budget

`infra/main/budget.tf` crée un budget mensuel `portfolio-monthly` (`budget_limit_usd`, 5 USD par défaut) avec deux alertes par email sur les dépenses réelles, à 80 % et à 100 %. L'adresse est le secret GitHub `BUDGET_EMAIL` (variable Terraform `budget_email`, jamais commitée). AWS envoie un email de confirmation à la création : le valider. En cas d'alerte : vérifier la facture dans AWS Cost Explorer (zone Route 53 environ 0,50 USD par mois, le reste varie avec le trafic CloudFront), puis chercher une ressource inattendue.

## 7. Éléments en attente de contenu

- **CV PDF** : non versionnés (ils contiennent le numéro de téléphone). Déposer les versions sans téléphone dans `site/public/cv/` ; tant qu'ils manquent, `pr.yml` exclut `/cv/` de lychee. Procédure complète dans [PUBLISHING.md](PUBLISHING.md).
- **`site/src/data/last-deploy.json`** : contient des valeurs fictives jusqu'au premier déploiement, qui le régénère (étapes « Collect pipeline durations » et « Write deploy info » de `deploy.yml`). Le bandeau du pipeline affiche donc des chiffres d'exemple avant ce premier déploiement.

## 8. Liste de contrôle de mise en ligne

À faire une fois le déploiement terminé, sur le site de production (`aaron-ghemning.cloud`). Ces contrôles n'ont pas encore été exécutés : l'amorçage AWS, le domaine et les variables GitHub sont des prérequis manuels.

1. **Redirection de langue** : `curl -sI -H "Accept-Language: en-US,en;q=0.9" https://aaron-ghemning.cloud/` redirige vers `/en/` ; sans en-tête ou avec `de-DE`, vers `/fr/`.
2. **`www` vers le domaine nu** : `curl -sI https://www.aaron-ghemning.cloud/fr/` renvoie `301` avec `location: https://aaron-ghemning.cloud/fr/`.
3. **Certificat valide** : `curl -sIv https://aaron-ghemning.cloud/ 2>&1 | grep -i "expire\|issuer"` ou le cadenas du navigateur ; le certificat couvre le domaine nu et `www`.
4. **404 bilingue** : `curl -s -o /dev/null -w '%{http_code}' https://aaron-ghemning.cloud/fr/inexistant/` renvoie `404` (et non 403).
5. **Lighthouse ≥ 95** dans les 4 catégories sur `https://aaron-ghemning.cloud/fr/` : `pnpm dlx lighthouse https://aaron-ghemning.cloud/fr/ --view` ou l'onglet Lighthouse de Chrome.
6. **Aperçu LinkedIn** : coller `https://aaron-ghemning.cloud/fr/` dans le [Post Inspector](https://www.linkedin.com/post-inspector/) ; titre, description et image `og-default.png` corrects.
7. **Flux RSS valide** : passer `https://aaron-ghemning.cloud/fr/rss.xml` dans le [validateur W3C](https://validator.w3.org/feed/).
8. **En-têtes de sécurité** : `curl -sI https://aaron-ghemning.cloud/fr/` montre HSTS, CSP, `x-content-type-options`, `referrer-policy`.
9. **Mesure d'audience** (si activée) : un hit apparaît dans Umami, sans cookie (onglet Application des outils de développement : aucun cookie) et sans erreur CSP.
10. **CV** : les deux liens de CV répondent `200` (une fois les PDF déposés).
11. **Test éditorial** : publier un vrai article en suivant uniquement [PUBLISHING.md](PUBLISHING.md) ; il doit être en ligne en moins de 5 minutes après la fusion.
