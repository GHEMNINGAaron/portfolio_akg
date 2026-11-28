# Publier sur le site

Tout passe par une pull request vers `master`, que tu fusionnes toi-même quand la CI est verte. Après la fusion, le site est en ligne en 3 à 5 minutes (le déploiement attend ta validation si l'infrastructure change : environnement `production`).

Les commandes `pnpm` se lancent depuis `site/`, les commandes `git` depuis la racine du dépôt : chaque bloc de code indique son répertoire.

## Publier un article en 5 étapes

1. **Créer le brouillon.** `pnpm new:post "Mon titre"` crée `site/src/content/blog/AAAA-MM-mon-titre/` avec `fr.md`, `en.md` et `images/`. Les deux fichiers sont des brouillons (`draft: true`, `tags: ['todo']`, description `TODO`).
2. **Écrire.** Remplis `fr.md`, puis `en.md` si la traduction est prête (voir plus bas pour une seule langue). Complète le frontmatter :
   - `title` et `description` : obligatoires ;
   - `pubDate` (AAAA-MM-JJ), `updatedDate` facultatif ;
   - `tags` : au moins un. Accents, majuscules et barres sont acceptés (`CI/CD`, `Sécurité`) : l'URL est normalisée (`ci-cd`, `securite`) et `AWS` et `aws` sont regroupés ;
   - `cover` (image relative, par exemple `./images/cover.png`) et `coverAlt` : `coverAlt` est obligatoire et non vide dès que `cover` est présent ;
   - `draft: true` garde l'article hors du build de production, du flux RSS et du sitemap. Passe-le à `false` (ou supprime la ligne) pour publier.
3. **Ajouter les images** dans `images/` et les référencer avec un chemin relatif : `![Description de l'image](./images/schema.png)`. Chaque image doit avoir un texte alternatif non vide : `alt=""` (image décorative) est refusé par `pnpm check:content`, qui fait aussi échouer la CI. Garde chaque image source sous 2 Mo (avertissement au-delà).
4. **Prévisualiser** (facultatif) : `pnpm dev`, puis http://localhost:4321/fr/blog/. Le serveur de développement affiche aussi les brouillons.
5. **Publier.** Lance d'abord les contrôles, depuis `site/` :

   ```sh
   pnpm check:content && pnpm check && pnpm lint:md
   ```

   Puis crée la branche et pousse, depuis la racine du dépôt (`cd ..`) :

   ```sh
   git switch -c post/mon-titre
   git add site/src/content/blog/AAAA-MM-mon-titre
   git commit -m "feat: add post mon titre"
   git push -u origin post/mon-titre
   ```

   Attends la CI verte, puis fusionne.

## Un article dans une seule langue

Un seul fichier (`fr.md` ou `en.md`) est autorisé, mais au moins un doit exister (`pnpm check:content` le vérifie). Si la version de la langue demandée manque, la page affiche l'autre version avec un bandeau d'information et une URL canonique vers la version qui existe. Le bouton de langue reste valide.

## Traduire un article existant

Ajoute le fichier de l'autre langue dans le même dossier (par exemple `en.md` à côté de `fr.md`) avec le frontmatter traduit, et réutilise les mêmes images (`./images/...`). L'URL ne change pas (`/fr/blog/<slug>/` et `/en/blog/<slug>/`) et le bandeau de repli disparaît tout seul.

## Ajouter ou modifier une expérience, un projet, une formation ou une certification

Ce sont des fichiers YAML dans `site/src/content/` : `experiences/`, `projects/`, `education/`, `certifications/`. Copie un fichier existant du même dossier, renomme-le et change les valeurs. Les champs affichés dans les deux langues sont des objets dont les deux clés sont obligatoires :

```yaml
role:
  fr: Ingénieur DevOps
  en: DevOps Engineer
```

`pnpm check` valide les schémas (champ manquant, URL invalide, langue absente) avant la PR. L'ordre d'affichage suit `order`. Les champs facultatifs et leurs types sont décrits dans `site/src/content.config.ts`.

## Changer l'accroche, la bio, les liens, les compétences

Tout est dans `site/src/content/profile.yaml` : `tagline`, `subtitle`, `bio`, `skills`, `links`, `cv`. Les textes localisés ont `fr` et `en`. Aucune date de disponibilité en page d'accueil, et le numéro de téléphone n'est publié nulle part.

## Remplacer les CV PDF

Les CV ne sont pas versionnés : ils contiennent ton numéro de téléphone, que le site ne doit jamais publier. Dépose des versions sans téléphone à ces deux emplacements exacts (ce sont les chemins de `profile.cv`) :

- `site/public/cv/cv-aaron-ghemning-fr.pdf`
- `site/public/cv/cv-aaron-ghemning-en.pdf`

Tant qu'ils sont absents, les liens de CV renvoient une 404 et le workflow `.github/workflows/pr.yml` exclut `/cv/` de la vérification des liens (lychee). Quand les deux PDF sont commités, retire `--exclude '/cv/'` des deux étapes lychee de `pr.yml` (et le commentaire au-dessus) pour réactiver la vérification. Pour remplacer un CV plus tard, écrase le fichier en gardant le même nom.
