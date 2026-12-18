---
title: "Revue de code agentique pour les projets Unity"
description: "Une revue dynamique, des règles fixes. Une revue de code Unity par un agent : sept axes, une note pondérée, et une boucle pour corriger son jugement."
publishDate: 2026-12-17T09:00:00
draft: false
tags: ["unity", "code review", "agents", "claude"]
---

*Une revue dynamique, des règles fixes*

L'ambition est simple : une revue de code exhaustive, qui passe sur chaque script du projet, et un regard objectif, dont chaque note peut être expliquée et vérifiée. Pour y arriver, j'ai confié la revue à un agent (Claude) qui suit des règles écrites, toujours les mêmes, et dont je peux corriger le jugement au fil du temps.

## Découper le jeu en topics

Avant de juger le code, l'agent découpe le projet en 4 à 10 **topics**, un par système de jeu : joueur, ennemis, UI, sauvegarde… Chaque topic se divise en **sous-topics**, des groupes de scripts et d'assets liés entre eux.

Ce découpage change la lecture de la revue :

- **Les constats ont un contexte.** On ne lit pas « 42 problèmes dans le projet », mais « le système d'armes est le plus fragile ».
- **Le classement suit les systèmes.** Les topics sont classés par la note moyenne de leurs constats, du plus faible au meilleur, et le plan de refactoring suit cet ordre.
- **Le travail se répartit.** Un topic correspond à un périmètre qu'on peut confier à une personne.

## Les axes de revue

Le skill de revue regarde le code selon sept axes :

![Les sept axes de revue](./_media/revue-unity/axes-revue.svg)

Ce sont des points techniques, importants et quantifiables, qui structurent un projet et sa qualité. De plus, ces points sont formulés pour bénéficier au maximum d'un parcours de la codebase par un agent.

## Un classement simple mais rigoureux

Chaque constat reçoit une note de A à F sur chaque axe qu'il touche. Ces notes alimentent trois critères :

- **E**, l'extensibilité : ce code prépare-t-il l'avenir du projet, ou bloque-t-il ses évolutions ?
- **R**, la lisibilité : ce code se lit-il facilement par toute l'équipe ?
- **G**, le gain : les corrections sont-elles rapides ? Un G faible signale des quick wins.

Chaque axe pèse de 0 à 3 dans chaque critère : le nommage ne compte pas pour l'extensibilité mais beaucoup pour la lisibilité, alors que SOLID pèse d'abord sur l'extensibilité. La note du constat vaut **(2,5 E + 1,5 R + G) / 5**. Chaque topic reçoit la moyenne de ses constats.

![Pondération : les sept axes alimentent trois critères, qui donnent la note du constat puis celle du topic](./_media/revue-unity/ponderation-note.svg)

Ce classement sert à deux choses :

- **Prioriser.** Un problème qui bloque une feature passe avant un nom maladroit. Le rapport s'ouvre sur les deux ou trois corrections qui comptent vraiment.
- **Expliquer.** Chaque note se décompose en trois critères visibles. On ne se perd pas dans la liste des constats, et on comprend vite les enjeux de chacun.

## Itérer sur le jugement de l'agent

![La boucle d'itération : revue, rapport commentable, commentaires, skill corrigé](./_media/revue-unity/boucle-iteration.svg)

La partie la plus utile n'est pas la première revue, c'est la boucle qui suit. Le rapport est publié dans un document que je peux commenter. Quand un constat est faux, trop sévère ou à côté du sujet, je le dis en commentaire. Ensuite, la règle corrigée est reportée dans le skill lui-même, pas seulement dans la conversation.

Chaque revue rend donc la suivante un peu meilleure. Les règles finissent par refléter les conventions du studio plutôt que des principes génériques.

## Ce qui reste à régler

Deux limites sont déjà visibles, et une piste se dessine :

- **La moyenne écrase tout.** Les notes se tassent en B ou C. Un problème grave doit peser plus lourd : il faut une règle non linéaire, simple à expliquer.
- **La performance manque.** Un huitième axe, fondé sur des mesures du Profiler Unity plutôt que sur la lecture du code.
- **Un cahier d'implémentation.** Chaque correction citerait le code concerné, puis la version proposée : du diagnostic au plan de travail.

## En résumé

Une revue agentique n'a pas vocation à remplacer le regard d'un développeur. Elle apporte de la régularité : les mêmes règles à chaque fois, un tri par impact, et un jugement qu'on peut corriger noir sur blanc. C'est cette dernière propriété qui la rend vraiment utile.
