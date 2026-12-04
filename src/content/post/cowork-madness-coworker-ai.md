---
title: "Cowork Madness 3/4 — l'IA des coworkers : un moteur d'objectifs qui alimente un behaviour tree"
description: "Comment un coworker décide quoi faire : un GoalMotor en C# choisit l'objectif, un graphe Unity Behavior va le chercher avec des nœuds maison."
publishDate: 2026-12-03T09:02:00
draft: true
tags: ["cowork madness", "unity", "unity behavior", "ia", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Jouer sur itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Code source sur GitHub</a></div>

[Cowork Madness](/projects/cowork-madness/) est un jeu de gestion que je prototype sous Unity 6 : des coworkers autonomes font la queue pour un bureau, un café ou les toilettes, pendant que le joueur entretient les machines. Cet article décrit comment un coworker décide de ce qu'il fait.

Le cerveau d'un coworker a deux moitiés. Un composant `GoalMotor` décide *ce que* le coworker veut ; un graphe Unity Behavior décide *comment* l'obtenir, avec des nœuds d'action maison qui parlent aux lieux. Un ancien planificateur GOAP écrit à la main a été archivé au profit de ce découpage plus simple.

![Boucle de l'IA : le GoalMotor fournit l'objectif, le graphe choisit un lieu, lance la visite, puis déclenche l'événement de résultat qui remet l'objectif à zéro](./_media/cowork-madness/fr/coworker-ai.svg)

Le graphe demande un objectif au moteur, visite un lieu et rapporte le résultat. Ce résultat remet l'objectif à zéro, pour qu'un autre puisse gagner au tour suivant.

## Le prefab du coworker

- `GoalMotor` : des priorités d'objectifs qui augmentent avec le temps
- `BehaviorGraphAgent` : exécute le graphe `NPC` et son sous-graphe `NPCPlaceProcess`
- `QueueCandidate` + `NavMeshAgent` : position dans la file et déplacement
- `Morale`, `Wallet`, `Bonuses` : ce que rapporte une visite
- `CoworkerViewModel` : ce qu'affiche l'UI

## Le moteur d'objectifs

Chaque type d'objectif a une priorité qui monte linéairement, à son propre rythme. Le coworker veut toujours l'objectif de plus haute priorité, et une visite terminée remet la priorité de cet objectif à zéro.

```csharp
void Awake()
{
    Moods.Add(new Goal(GoalType.Idle, 0.1f));
    Moods.Add(new Goal(GoalType.Work, 1));
    Moods.Add(new Goal(GoalType.Break, 0));
    // TODO : Implement real social goals and places
}

public GoalType GetBestGoalType()
    => Moods.OrderByDescending(g => g.Priority).First().Type;
```

Quatre valeurs de réglage suffisent à un rythme lisible : le coworker commence par travailler, glisse vers une pause quand `Break` le rattrape, puis revient au travail. `GoalType` est un `[BlackboardEnum]`, donc le graphe peut le stocker et le comparer.

## Le graphe principal

Le graphe `NPC` boucle sur une seule décision :

1. *Set Goal from Motor* copie le meilleur objectif dans le blackboard
2. *GetBestPlace* demande à l'`ActionnablePlaceProvider` un lieu de ce type
3. *Run Subgraph* lance `NPCPlaceProcess` sur ce lieu
4. *Trigger Event* lève `ActionSucceed` ou `ActionFailed` avec l'objectif

Deux branches *Start On Event Message* du même graphe traitent ces événements : *UpdateMorale* applique la récompense (ou la pénalité), et *ResetGoalPriority* fait redescendre l'objectif pour qu'un autre puisse gagner.

## Le sous-graphe de visite

`NPCPlaceProcess` est la visite elle-même : choisir le lieu courant, s'inscrire dans sa file, marcher jusqu'à l'entrée, attendre son tour, être servi, se désinscrire. Un nœud *Abort* surveille la condition *Place not functional* : le coworker part dès que la machine tombe en panne.

```csharp
[Condition(name: "Place not functional", story: "[CurrentPlace] not functional", category: "Coworkers")]
public partial class PlaceNotFunctionalCondition : Condition
{
    [SerializeReference] public BlackboardVariable<ActionnablePlace> _currentPlace;
    public override bool IsTrue() => !_currentPlace.Value.Functional;
}
```

## Des nœuds maison très courts

Il y a quinze nœuds maison, chacun de quelques lignes avec une story `[NodeDescription]`. Le graphe se lit comme des phrases : *« [Self] makes the queue in this [Place] »*. Les nœuds ne portent aucune règle ; ils appellent les composants. `PlaceMakeQueueAction`, par exemple, ne fait que déplacer l'agent et interroger la file.

```csharp
protected override Status OnUpdate()
{
    if (Place.Value.CanAbort && !Place.Value.QueueManager.IsQueueDone(_candidate))
        if (!_candidate.ProcessWait(Time.deltaTime)) return Status.Failure; // lost patience

    _navMeshAgent.SetDestination(_candidate._queuePoint.transform.position);

    if (_candidate._queuePoint.Reached(Self.Value.transform)
        && Place.Value.QueueManager.IsQueueDone(_candidate))
        return Status.Success;

    return Status.Running;
}
```

## Les récompenses

Un lieu construit une `Reward` à partir de son `RewardProfile`, moins une pénalité de moral s'il est dégradé. *UpdateMorale* la transmet à `Morale` et `Wallet`, qui appliquent tous deux les `Bonuses` du coworker en cas de succès. Le portefeuille alimente un `WalletCollector` commun : c'est l'argent que le joueur dépense en réparations.

## À retenir

Garder le « quoi » dans du C# simple, facile à régler et à tester, et le « comment » dans un graphe lisible par un game designer.

Prochaines étapes identifiées : un objectif `Social` avec ses lieux, et n'appeler `SetDestination` que quand la cible change plutôt qu'à chaque frame.

*Précédent : [le data binding runtime d'UI Toolkit](/posts/cowork-madness-ui-toolkit-binding/). Suite : [lieux, files et objectifs](/posts/cowork-madness-places-queues/).*
