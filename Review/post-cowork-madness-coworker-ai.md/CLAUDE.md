# Review : modifier le document

Ce fichier a été déposé par Review Assistant le 2026-12-18 17:33. Il dit à Claude comment
traiter les annotations de ce dossier pour **modifier le document** reviewé.
Skill associée : `review-modifier-doc` (voir le repo de Review Assistant, dossier `skills/`).

## Document

- Titre : Cowork Madness 3/4 — l'IA des coworkers : un moteur d'objectifs qui alimente un behaviour tree | Sebastien Albert
- Type : Markdown
- Fichier source : `src/content/post/cowork-madness-coworker-ai.md`
- Page web : http://localhost:3001/posts/cowork-madness-coworker-ai
- Projet : _portfolio
- Annotations : `Review/post-cowork-madness-coworker-ai.md/thread.json` (2 ouverte(s) sur 13)

## Ce qu'on attend de Claude

1. Lire `Review/post-cowork-madness-coworker-ai.md/thread.json`. Les commentaires à traiter sont ceux dont
   `status` vaut `open`. Ignorer ceux qui sont `resolved`.
2. Pour chacun, lire `text`, `references` et `target` :
   - PDF : `target.page`, `target.rect` (fractions de la page) et `target.quote.exact`.
   - Markdown : `target.quote.exact` (le passage annoté dans le rendu), `target.startLine`
     et `target.endLine` (lignes du bloc dans le fichier source), `target.section`.
   - Page web : `target.selector`, `target.textExcerpt`, `target.html`, `target.quote` ;
     sur un deck de slides, `target.slide` (slide affichée, « 12 ») et `target.frameUrl`.
   - `drawings` (flèches, cadres, surlignages) et les captures `screenshots` dans
     `Review/post-cowork-madness-coworker-ai.md/<review>/` montrent ce que la personne a pointé : les regarder.
3. Proposer d'abord un plan : un point par commentaire (`#numéro`), dans l'ordre des numéros, avec la modification prévue dans **le fichier source**
   (`src/content/post/cowork-madness-coworker-ai.md`), jamais dans une page compilée ou un fichier généré.
4. **Attendre le feu vert explicite** de la personne avant de modifier quoi que ce soit.
5. Après accord, modifier le fichier source. Pour chaque commentaire traité :
   - ajouter une réponse dans `replies` (`author` : l'auteur du commentaire, `comments[].author`,
     car la personne est l'auteur des corrections ; jamais « Claude » ; `text` : ce qui a été fait,
     `id` unique, `createdAt` en RFC 3339) ;
   - passer `status` à `resolved` ;
   - mettre à jour `updatedAt` du commentaire et du fil.
   Un commentaire non traité (question, désaccord, besoin de précision) reste `open`
   avec une réponse qui explique pourquoi.
6. Finir par un résumé : commentaires traités, restés ouverts, et fichiers modifiés.

## Règles

- Ne jamais supprimer ni renommer les fichiers de `Review/` (captures, `review.json`, `review.md`).
- Garder `thread.json` valide (JSON, schéma `review-assistant/1`) : ne modifier que
  `replies`, `status` et `updatedAt`.
- Si une annotation ne se retrouve plus dans le document (texte déjà changé), le dire
  au lieu de deviner.
