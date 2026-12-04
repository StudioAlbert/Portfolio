---
title: Cowork Madness — un open space géré par des PNJ autonomes
description: "Prototype Unity 6 de jeu de gestion : des coworkers autonomes font la queue, travaillent et usent les machines, et vous gardez l'open space en marche."
hook: |-
  Que se passe-t-il quand la machine à café tombe en panne à 10 h 30 ?
publishDate: 2026-12-02
coverImage:
  { alt: "L'open space vu de dessus, HUD affiché, coworkers entre les bureaux", src: "./_media/cowork-madness/1-office.webp" }
gallery:
  - { type: image, src: "./_media/cowork-madness/1-office.webp", alt: "L'open space en pleine journée, avec trésorerie, moral moyen, usure des machines et horloge", caption: "10 h 38 : les coworkers circulent entre les bureaux, le HUD suit l'argent, le moral et l'usure." }
  - { type: image, src: "./_media/cowork-madness/2-coworker-card.webp", alt: "Fiche d'un coworker : action en cours, place dans la file, moral", caption: "Un coworker sélectionné : sa fiche est entièrement liée à son view model." }
  - { type: image, src: "./_media/cowork-madness/3-machine-card.webp", alt: "Fiche d'un bureau dégradé : usure 17 %, temps +200 %, moral -1, boutons Réparer et Désactiver", caption: "Un bureau dégradé : plus lent, il coûte du moral. La réparation se paie." }
  - { type: image, src: "./_media/cowork-madness/4-day-start.webp", alt: "Écran de début de journée", caption: "L'écran de début de journée." }
  - { type: image, src: "./_media/cowork-madness/5-main-menu.webp", alt: "Menu principal de Cowork Madness", caption: "Le menu principal, dans le thème du jeu." }
stack: ["Unity 6", "C#", "UI Toolkit", "Unity Behavior", "WebGL", "GitHub Actions"]
tags: ["unity", "ia", "simulation", "ui toolkit", "prototype"]
featured: false
draft: false
---

**Cowork Madness** est un prototype que je développe pour explorer les jeux de simulation
pilotés par l'IA. Les coworkers décident de ce dont ils ont besoin, trouvent le meilleur
endroit pour l'obtenir, font la queue, et en ressortent récompensés ou frustrés.

Le joueur, lui, s'occupe de la maintenance. Chaque utilisation use une machine ; une machine
dégradée ralentit tout le monde et coûte du moral. Les réparations se paient avec l'argent
que gagnent les coworkers : on arbitre entre argent et moral sur une journée de cinq minutes.

## Ce que j'ai construit

- **Une IA de PNJ** sur les graphes Unity Behavior, pilotée par un moteur d'objectifs et des nœuds d'action maison
- **Lieux, files et objectifs** : un seul composant de lieu générique, configuré par composition
- **Des event channels** en ScriptableObject, partagés par les composants C# et les behaviour graphs
- **UI Toolkit avec data binding runtime** : view models, groupes de convertisseurs, aucun code UI à chaque frame
- **Un pipeline de release WebGL** : un tag de version, GitHub Actions compile et publie sur itch.io

## Les choix qui valent le détour

L'IA ne parle jamais directement à l'interface. Les systèmes communiquent par des assets
d'événements, et les écrans se lient à des view models qui exposent des propriétés prêtes à
afficher, rafraîchies dix fois par seconde.

Un bureau, une machine à café et une salle de réunion sont le même composant. Ils ne
diffèrent que par leurs données : type d'objectif, disposition de la file, temps de
traitement, récompense et profil de maintenance.

Chacun de ces choix a son article :

1. [Les event channels partagés entre code et graphes](/posts/cowork-madness-event-channels/)
2. [Le data binding runtime d'UI Toolkit](/posts/cowork-madness-ui-toolkit-binding/)
3. [L'IA des coworkers](/posts/cowork-madness-coworker-ai/)
4. [Lieux, files et objectifs](/posts/cowork-madness-places-queues/)

## Statut

Prototype jouable, version 0.0.18. La journée de travail, l'horloge, l'usure et les
réparations sont en place ; le score et le bilan de fin de journée arrivent ensuite.

Jouable dans le navigateur sur [itch.io](https://the-real-studio-albert.itch.io/coworking-madness).

*Le dépôt est privé (il contient des assets graphiques payants). Je le présente volontiers
en entretien.*
