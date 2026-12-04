---
title: "Cowork Madness 4/4 — lieux, files et objectifs : modéliser un espace de coworking"
description: "Un bureau, une machine à café et une salle de réunion sont le même composant : lieux configurés par la donnée, une file unique et une sonde d'invariants."
publishDate: 2026-12-03T09:03:00
draft: true
tags: ["cowork madness", "unity", "architecture", "simulation", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Jouer sur itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Code source sur GitHub</a></div>

[Cowork Madness](/projects/cowork-madness/) est un jeu de gestion que je prototype sous Unity 6 : des coworkers autonomes font la queue pour un bureau, un café ou les toilettes, pendant que le joueur entretient les machines. Cet article décrit comment l'open space lui-même est modélisé.

Un bureau, une machine à café, les toilettes et la salle de réunion sont le même composant, `ActionnablePlace`. Ils ne diffèrent que par leurs données. Le `GoalType` qu'ils servent fait le lien entre ce que veut un coworker et l'endroit où il peut l'obtenir.

![Le fournisseur choisit un lieu ; dans le lieu, les coworkers passent de l'entrée à la file d'attente puis à un point d'action libre](./_media/cowork-madness/fr/places-queues.svg)

Le fournisseur choisit le lieu. À l'intérieur, les coworkers vont de l'entrée vers un point d'action libre en suivant la file d'attente.

## Un seul composant de lieu, configuré par la donnée

- **Type d'objectif** : `Work`, `Break` ou `Idle` ; correspond à l'objectif du coworker
- **File** : un `QueueManager` avec ses points d'entrée, d'attente et d'action
- **Traitement** : un temps moyen, une variance, et la possibilité pour les coworkers d'abandonner
- **Récompense** : un asset `RewardProfile` avec gains et pertes de moral et d'argent
- **Identité et qualité** : des libellés (*« Some coffee ? »*, *« Having a coffee »*) et un rang de Bronze à Diamant

Un composant `Maintainable` optionnel ajoute l'usure. Deux propriétés résument un lieu pour l'IA : `Ready` (il a une place libre et n'est pas en réparation) et `Functional` (il est actif et pas hors service).

## Choisir un lieu

Les lieux s'inscrivent auprès de l'`ActionnablePlaceProvider` de leur parent quand ils sont activés. Le fournisseur garde les lieux du type demandé qui sont prêts, conserve le meilleur rang de qualité, et en tire un au hasard.

```csharp
public ActionnablePlace GetBestPlaceOfType(Vector3 positionFrom, GoalType type)
{
    var availablePlaces = _allPlaces.FindAll(p => p.Type == type && p.Ready);
    if (availablePlaces.Count == 0) return _defaultPlace ? _defaultPlace : null;

    var maxQuality = availablePlaces.Max(p => p.Quality);
    var top = availablePlaces.Where(p => p.Quality == maxQuality).ToList();
    return top[Random.Range(0, top.Count)];
}
```

Le lieu par défaut récupère les coworkers quand rien n'est libre : un open space plein ne laisse jamais le graphe sans cible.

## Une seule file pour toutes les dispositions

Le projet a eu quatre gestionnaires de file presque identiques (un pour un, plusieurs pour un, plusieurs pour plusieurs, sans file). Il n'en reste qu'un, `QueueManager`, dont la disposition vient de ses listes de points. Tout son état tient en deux collections :

```csharp
private QueueCandidate[] _servedCandidates;          // [k] stands on _actionPoints[k], null = free slot
private readonly List<QueueCandidate> _waitingCandidates; // arrival order, [i] stands on _queuePoints[i]
```

Le point d'un candidat se déduit de cet état, et une seule méthode attribue les points. L'inscription, le départ et la fin de traitement se terminent tous par son appel.

```csharp
private void AdvanceQueue()
{
    while (_waitingCandidates.Count > 0 && PickAnActionPoint(out int slotIndex))
    {
        _servedCandidates[slotIndex] = _waitingCandidates[0];
        _waitingCandidates.RemoveAt(0);
        _servedCandidates[slotIndex]._queuePoint = _actionPoints[slotIndex];
    }

    for (int i = 0; i < _waitingCandidates.Count && i < _queuePoints.Count; i++)
        _waitingCandidates[i]._queuePoint = _queuePoints[i];
}
```

La capacité se lit dans l'état, pas dans les points : un lieu a de la place quand un slot d'action est libre ou que la file est plus courte que ses points d'attente.

## Vérifier la file de l'extérieur

`QueueProbe` se place à côté d'une file et vérifie ses invariants dans `LateUpdate`, après l'exécution des graphes. Il ne lit que l'état public, ce qui lui a permis de traverser la réécriture de la file sans changement.

- Chaque candidat inscrit occupe un point
- Deux candidats ne partagent jamais un point
- Un point est occupé si et seulement si un candidat s'y trouve

Chaque violation distincte n'est loggée qu'une fois : une file cassée donne une erreur claire plutôt qu'un déluge.

## Traitement et usure

Arrivé sur un point d'action, le coworker exécute une `IProcessStrategy`. La seule stratégie actuelle, `TimeBasedStrategy`, tire une durée entre la moyenne moins la variance et la moyenne plus la variance.

Chaque seconde d'utilisation fait baisser la maintenance de la machine. Sous le seuil de dégradation, le lieu multiplie le temps de traitement et retire une pénalité de moral de sa récompense ; à zéro, il est hors service et l'IA abandonne. Le joueur le répare contre de l'argent, ce qui remet la valeur au maximum.

```csharp
public IProcessStrategy CreateProcess()
    => new TimeBasedStrategy(_processingTimeAvg * _maintainable.TimeMultiplier, _processingTimeVar);
```

## À retenir

La composition plutôt que l'héritage : un nouveau type de lieu, c'est un prefab et trois assets, pas une nouvelle classe.

Une source de vérité unique dans la file, plus une sonde externe pour la vérifier, vise toute une famille de bugs du type « deux coworkers sur la même chaise ».

*Précédent : [l'IA des coworkers](/posts/cowork-madness-coworker-ai/). Retour à la [page du projet](/projects/cowork-madness/).*
