---
title: Cowork Madness — un open space géré par des PNJ autonomes
description: "Prototype Unity 6 de jeu de gestion : des coworkers autonomes font la queue, travaillent et usent les machines, et vous gardez l'open space en marche."
hook: |-
  Que se passe-t-il quand la machine à café tombe en panne à 10 h 30 ?
publishDate: 2026-12-02
coverImage:
  { alt: "L'open space vu de dessus, HUD affiché, coworkers entre les bureaux", src: "./_media/cowork-madness/1-office.webp" }
gallery:
  - { type: video, src: "/videos/6-arrivee.mp4", poster: "/videos/6-arrivee.webp", loop: true, caption: "9 h 06 : les coworkers arrivent et rejoignent leurs bureaux." }
  - { type: image, src: "./_media/cowork-madness/1-office.webp", alt: "L'open space en pleine journée, avec trésorerie, moral moyen, usure des machines et horloge", caption: "10 h 38 : les coworkers circulent entre les bureaux, le HUD suit l'argent, le moral et l'usure." }
  - { type: image, src: "./_media/cowork-madness/4-day-start.webp", alt: "Écran de début de journée", caption: "L'écran de début de journée." }
  - { type: video, src: "/videos/8-salle-de-reunion.mp4", poster: "/videos/8-salle-de-reunion.webp", loop: true, caption: "11 h 43 : la salle de réunion est pleine, 6 coworkers sur 7 places." }
stack: ["Unity 6", "C#", "UI Toolkit", "Unity Behavior", "WebGL", "GitHub Actions"]
tags: ["unity", "ia", "simulation", "ui toolkit", "prototype"]
featured: false
demoUrl: "https://itch.io/embed/5089862?bg_color=503D2E&fg_color=F0ECC9&link_color=4FD4D6&border_color=594e45"
demoHeight: 167
showDescription: false
draft: false
---

Prototype Unity 6 de jeu de gestion : des coworkers autonomes font la queue, travaillent et
usent les machines, et vous gardez l'open space en marche.

Le joueur, lui, s'occupe de la maintenance. Chaque utilisation use une machine ; une machine
dégradée ralentit tout le monde et coûte du moral. Les réparations se paient avec l'argent
que gagnent les coworkers : on arbitre entre argent et moral sur une journée de cinq minutes.

<!-- gallery -->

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

- **[Les event channels partagés entre code et graphes](/posts/cowork-madness-event-channels/)**
- **[Le data binding runtime d'UI Toolkit](/posts/cowork-madness-ui-toolkit-binding/)**
- **[L'IA des coworkers](/posts/cowork-madness-coworker-ai/)**
- **[Lieux, files et objectifs](/posts/cowork-madness-places-queues/)**

## Statut

Prototype jouable, version 0.0.18. La journée de travail, l'horloge, l'usure et les
réparations sont en place ; le score et le bilan de fin de journée arrivent ensuite.

*Le dépôt est privé (il contient des assets graphiques payants). Je le présente volontiers
en entretien.*
