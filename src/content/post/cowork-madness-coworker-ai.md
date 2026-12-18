---
title: "Cowork Madness 3/4 — l'IA des coworkers : un moteur d'objectifs qui alimente un behaviour tree"
description: "Comment un coworker décide quoi faire : un GoalMotor en C# choisit l'objectif, un graphe Unity Behavior va le chercher avec des nœuds maison."
publishDate: 2026-12-03T09:02:00
draft: false
tags: ["cowork madness", "unity", "unity behavior", "ia", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Jouer sur itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Code source sur GitHub</a></div>

[Cowork Madness](/projects/cowork-madness/) est un jeu de gestion que je prototype sous Unity 6 : des coworkers autonomes font la queue pour un bureau, un café ou les toilettes, pendant que le joueur entretient les machines. Cet article décrit comment un coworker décide de ce qu'il fait.

Le cerveau d'un coworker a deux moitiés. Un composant `GoalMotor` décide *ce que* le coworker veut ; un graphe Unity Behavior décide *comment* l'obtenir, avec des nœuds d'action maison.

![Boucle de l'IA : le GoalMotor fournit l'objectif, le graphe choisit un lieu, lance la visite, puis déclenche l'événement de résultat qui remet l'objectif à zéro](./_media/cowork-madness/fr/coworker-ai.svg)

Le graphe demande un objectif au moteur, visite un lieu et rapporte le résultat. Ce résultat remet l'objectif à zéro, pour qu'un autre puisse gagner au tour suivant.

## Le moteur d'objectifs

Chaque type d'objectif a une priorité qui monte linéairement, à son propre rythme. Le coworker veut toujours l'objectif de plus haute priorité, et une visite terminée remet la priorité de cet objectif à zéro.

<iframe class="post-embed" src="https://link.excalidraw.com/readonly/ryNtR5UYn3ve7Z52cIBs?darkMode=true" width="100%" height="450" style="border: none;" loading="lazy" title="Évolution des priorités d'objectifs dans le temps"></iframe>

`GoalType` est un `[BlackboardEnum]`, donc le graphe peut le stocker et le comparer.

## Le graphe principal

Le graphe `NPC` boucle sur une seule décision. Après une courte attente (`Latency`), *Set Goal from Motor* copie le meilleur objectif dans le blackboard, puis *GetBestPlace* demande à l'`ActionnablePlaceProvider` un lieu de ce type. Si l'objectif et le lieu sont valides, le graphe lance la visite, le sous-graphe `NPCPlaceProcess`.

<div class="img-row">

![Graphe NPC : attente, objectif du GoalMotor, meilleur lieu, puis visite si l'objectif et le lieu sont valides](./_media/cowork-madness/fr/coworker-ai-npc-graph.png)

![Sous-graphe NPCPlaceProcess : aller au lieu, Fail If « Place not functional », s'inscrire, faire la queue, être servi, envoyer GoalSucceed ou GoalFailed, se désinscrire](./_media/cowork-madness/fr/coworker-ai-place-subgraph.png)

</div>
<p class="img-caption">À gauche, le graphe principal <code>NPC</code> ; à droite, la visite <code>NPCPlaceProcess</code>.</p>

La visite se termine en envoyant `GoalSucceed` ou `GoalFailed`. Deux branches *Start On Event Message* du graphe principal traitent ces résultats : *UpdateMorale* applique la récompense (ou la pénalité), et *ResetGoalPriority* fait redescendre l'objectif pour qu'un autre puisse gagner.

## Des nœuds maison très courts

Il y a quinze nœuds maison, chacun de quelques lignes avec une story `[NodeDescription]`. Les nœuds ne portent aucune règle ; ils appellent les composants.

`PlaceMakeQueueAction`, par exemple, ne fait que déplacer l'agent et interroger la file.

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

Les récompenses sont déclenchées par événements et rangées dans des profils, pour créer des situations différentes pour chaque machine et chaque coworker. Les bonus ou malus des machines reposent sur les mêmes que ceux des coworkers, et ils s'accumulent.

## À retenir

Garder le « quoi » dans du C# simple, facile à régler et à tester, et le « comment » dans un graphe lisible par un game designer.

*Précédent : [le data binding runtime d'UI Toolkit](/posts/cowork-madness-ui-toolkit-binding/). Suite : [lieux, files et objectifs](/posts/cowork-madness-places-queues/).*
