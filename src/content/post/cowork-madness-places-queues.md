---
title: "Cowork Madness 4/4 — lieux, files et objectifs : modéliser un espace de coworking"
description: "Un bureau, une machine à café et une salle de réunion sont le même composant : travailler, attendre, se répartir les places, le tout configuré par la donnée."
publishDate: 2026-12-03T09:03:00
draft: false
tags: ["cowork madness", "unity", "architecture", "simulation", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Jouer sur itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Code source sur GitHub</a></div>

[Cowork Madness](/projects/cowork-madness/) est un jeu de gestion que je prototype sous Unity 6 : des coworkers autonomes font la queue pour un bureau, un café ou les toilettes, pendant que le joueur entretient les machines. Cet article décrit comment l'open space lui-même est modélisé.

## Métro, boulot, dodo

Cette feature est centrale : elle définit tous les endroits où vont les coworkers. Ils doivent pouvoir utiliser les machines, mais aussi faire la queue, ou échouer quand une machine est en panne. C'est le cœur du moral des coworkers.

Un bureau, une machine à café, les toilettes et la salle de réunion sont le même composant, `ActionnablePlace`. Ils ne diffèrent que par leurs données.

![Le fournisseur choisit un lieu ; dans le lieu, les coworkers passent de l'entrée à la file d'attente puis à un point d'action libre](./_media/cowork-madness/fr/places-queues.svg)

Le fournisseur choisit le lieu. À l'intérieur, les coworkers vont de l'entrée vers un point d'action libre en suivant la file d'attente.

<video autoplay muted loop playsinline poster="/videos/9-places-test.webp"><source src="/videos/9-places-test.mp4" type="video/mp4"></video>
<p class="img-caption">Scène de test unitaire pour le comportement autour des places de travail.</p>

## Travailler

Arrivé sur une place, le coworker utilise la machine pendant un moment. S'il va au bout, il gagne du moral et parfois de l'argent. Si la machine tombe en panne pendant qu'il s'en sert, il repart avec une perte de moral.

![Le coworker servi passe par le traitement, qui réussit avec des gains ou échoue avec des pertes](./_media/cowork-madness/fr/places-travailler.svg)

- **Traitement** : une `IProcessStrategy`. La seule stratégie actuelle, `TimeBasedStrategy`, tire une durée entre la moyenne moins la variance et la moyenne plus la variance.
- **Récompense** : un asset `RewardProfile` donne les gains en cas de réussite et les pertes en cas d'échec, en moral et en argent.
- **Résultat** : le graphe de visite envoie un évènement de réussite ou d'échec ; le graphe principal du coworker applique alors les gains ou les pertes.

Chaque seconde d'utilisation fait baisser la maintenance de la machine. Sous le seuil de dégradation, le lieu multiplie le temps de traitement et retire une pénalité de moral de sa récompense.

À zéro, il est hors service et l'IA abandonne. Le joueur le répare contre de l'argent, ce qui remet la valeur au maximum.

## Attendre

Si la place est occupée, le coworker repart déçu. S'il reste de la place dans la file, il s'y range et attend son tour. Certains lieux le laissent abandonner quand sa patience est épuisée.

![Le coworker arrive : refusé si le lieu est plein, sinon il fait la queue jusqu'à son tour, ou abandonne si le lieu le permet](./_media/cowork-madness/fr/places-attendre.svg)

- **Entrée** : l'inscription échoue si le lieu n'est pas `Ready`, c'est-à-dire sans place libre ou en réparation. Cet échec compte comme un objectif raté.
- **Patience** : si le lieu autorise l'abandon, l'attente a une durée limite. Au-delà, le coworker quitte la file.
- **Hors service** : une condition surveille le lieu pendant toute la visite. Si la machine casse, la visite s'arrête.

## Distribuer les places

Un lieu peut n'avoir aucune file, une file vers une seule place, ou une file vers plusieurs places. Le joueur voit ainsi une machine à café avec sa queue, une rangée de bureaux, ou une salle de réunion qui se remplit.

![Quatre dispositions : sans file, un pour un, plusieurs pour un, plusieurs pour plusieurs](./_media/cowork-madness/fr/places-dispositions.svg)

Un seul gestionnaire, `QueueManager`, couvre toutes ces dispositions : elles viennent de ses listes de points d'attente et d'action.

- **État** : deux listes. Les coworkers servis, un par point d'action, et ceux qui attendent, dans l'ordre d'arrivée.
- **Attribution** : une seule méthode place les coworkers. L'inscription, le départ et la fin de traitement se terminent tous par son appel.
- **Capacité** : elle se lit dans l'état, pas dans les points. Un lieu a de la place quand un point d'action est libre ou que la file est plus courte que ses points d'attente.

## Choisir un lieu

Le `GoalType` qu'un lieu sert (`Work`, `Break` ou `Idle`) fait le lien entre ce que veut un coworker et l'endroit où il peut l'obtenir.

Les lieux s'inscrivent auprès de l'`ActionnablePlaceProvider` de leur parent quand ils sont activés. Le fournisseur garde les lieux du type demandé qui sont prêts, conserve le meilleur rang de qualité (de Bronze à Diamant), et en tire un au hasard.

Le lieu par défaut récupère les coworkers quand rien n'est libre : un open space plein ne laisse jamais le graphe sans cible.

## Le workflow

Chaque comportement a d'abord été mis au point dans une petite scène de test, comme celle de la vidéo, avant d'entrer dans le jeu :

- `SimplePlaceProcess` pour le traitement sur une place ;
- `PlaceWithQueue` pour la file d'attente ;
- `BehavioursSandbox` pour les graphes de comportement complets.

Ces scènes ne marchent que parce que les briques sont découplées. Un lieu, c'est un composant et des données, sans référence aux coworkers. Les nœuds des graphes sont courts et ne parlent aux systèmes que par les [event channels](/posts/cowork-madness-event-channels/). On peut donc poser un lieu et trois sphères dans une scène vide, et tester.

## À retenir

La composition plutôt que l'héritage : un nouveau type de lieu, c'est un prefab et trois assets, pas une nouvelle classe.

Une source de vérité unique dans la file vise toute une famille de bugs du type « deux coworkers sur la même chaise ».

*Précédent : [l'IA des coworkers](/posts/cowork-madness-coworker-ai/). Retour à la [page du projet](/projects/cowork-madness/).*
