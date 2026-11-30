---
title: Knowledges — un vault de cours piloté par agents
description: Mes supports de cours C++ et Unity tenus comme un dépôt logiciel, outillé pour qu'un agent IA y travaille seul — règles par dossier, skills métier, cadre didactique explicite.
publishDate: 2026-11-24
coverImage:
  { alt: "Slide du cours C++ : anatomie d'une std::string, schéma généré par script", src: "./_media/knowledges-vault-agents/2-deck-schema.webp" }
gallery:
  - { type: image, src: "./_media/knowledges-vault-agents/1-accueil-site.webp", alt: "Accueil du site de cours, séances groupées par bloc", caption: "Le site publié : 70 séances en ligne, groupées par bloc de compétence — ce que voient les étudiants." }
  - { type: image, src: "./_media/knowledges-vault-agents/2-deck-schema.webp", alt: "Slide avec un schéma généré expliquant std::string", caption: "Un deck reveal.js rendu par le build. Le schéma est généré par un script Python, jamais dessiné à la main." }
  - { type: image, src: "./_media/knowledges-vault-agents/3-quizz-equations.webp", alt: "Page de quizz avec saisie de la réponse et correction", caption: "Un quizz à réponse écrite, embarqué dans la page de séance : on écrit la réponse, on ne la choisit pas." }
  - { type: image, src: "./_media/knowledges-vault-agents/4-widget-astar.webp", alt: "Widget A* : grille, murs, frontière et mesures", caption: "Un des 25 widgets autonomes — l'A* en pas-à-pas, embarqué en plein écran dans le deck." }
stack: ["Claude Code", "Obsidian", "Markdown / YAML", "Node", "Python", "GitHub Actions"]
tags: ["ia", "agents", "claude code", "pédagogie", "outillage"]
featured: true
draft: false
---

**Knowledges** est le dépôt de mes supports d'enseignement à SAE Institute Genève —
modules *Games Programming* C++ et Unity. Six mois de travail, 263 commits, et une seule
idée directrice : un cours se tient comme du code.

104 decks reveal.js, 86 fiches d'exercices, 181 notes de séance, 37 énoncés de projet,
25 widgets interactifs, 20 projets compagnons en sous-modules.

L'intérêt du projet n'est pas la quantité de notes : c'est que **la majeure partie a été
produite en binôme avec un agent**, et que le dépôt est conçu pour ça.

## Ce que j'ai outillé

**Les règles vivent là où sont les fichiers.** Huit `CLAUDE.md` plutôt qu'un seul : un par
domaine — decks, exercices, widgets, build du site, générateurs de schémas, kanban,
projets compagnons. L'agent charge celui du dossier qu'il touche, et le contexte reste
court.

**Une skill pour la procédure récurrente.** Traiter une séance — lire sa fiche de
révision, corriger les slides et l'exercice liés, cocher la checklist, faire avancer le
statut, rebuilder le serveur de test — tient en une skill de 73 lignes. Écrite une fois,
elle remplace la même consigne redonnée vingt fois.

**Une skill adossée à la didactique.** Une autre skill impose le **Backward Design**,
étiquette chaque objectif sur la **taxonomie de Bloom révisée** et borne la séance selon
la **théorie de la charge cognitive**. Elle sort le paquet d'exercice complet — énoncé, code
de départ, tests unitaires avec autograding en CI, solution de référence, barème. L'agent
n'écrit pas « un cours » : il applique un cadre que je peux défendre devant un conseil
pédagogique.

**Des contraintes de forme écrites noir sur blanc.** Quatre puces maximum par slide ; un
exemple de code seul sur sa slide ; un schéma seul sur sa slide. Ces limites tiennent en
trois lignes de `CLAUDE.md` et rendent la sortie régulière d'un deck à l'autre — ce
qu'aucun prompt ponctuel n'obtient.

**Du travail en parallèle.** Les chantiers longs — refonte d'un module, sujet d'examen,
fiches de formative — partent sur leur propre branche dans un worktree git, une session
par chantier, revues et fusionnées séparément.

## Ce que les agents ont construit

- **`build.mjs`** — 807 lignes de Node, sans framework : lit le vault, rend les decks
  reveal.js et les pages d'exercices, recopie les widgets, et produit le site statique
  déployé par GitHub Actions en rsync sur un VPS.
- **56 générateurs de schémas Python** — un script par figure, émettant à la fois le SVG
  embarqué dans la slide et le `.excalidraw.md` réouvrable. Le script est la source : le
  dessin et sa version éditable ne peuvent plus diverger.
- **25 widgets HTML autonomes** — A*, Utility AI, courbes de réponse, trigonométrie —
  embarqués en plein écran dans les decks et republiés par le site.

## Ce que j'en retire

Un agent ne compense pas un dépôt mal rangé : il en amplifie le désordre. Le temps investi
ici est allé dans la structure — frontmatter plutôt que prose, règles locales plutôt que
consigne globale, procédures écrites une fois, cadre théorique nommé — et c'est cette
structure, pas la qualité des prompts, qui fait la différence entre un assistant qu'on
surveille et un agent à qui on confie une colonne entière de kanban.

*Le dépôt et le site des étudiants sont privés (matériel pédagogique et travaux
d'étudiants). Je les présente volontiers en entretien.*
