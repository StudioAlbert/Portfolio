---
title: "Cowork Madness 1/4 — des event channels partagés par le C# et les behaviour graphs"
description: "Comment les systèmes de Cowork Madness communiquent : des event channels ScriptableObject que le C# et les graphes Unity Behavior utilisent tels quels."
publishDate: 2026-12-03T09:00:00
draft: false
tags: ["cowork madness", "unity", "unity behavior", "architecture", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Jouer sur itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Code source sur GitHub</a></div>

[Cowork Madness](/projects/cowork-madness/) est un jeu de gestion que je prototype sous Unity 6 : des coworkers autonomes font la queue pour un bureau, un café ou les toilettes, pendant que le joueur entretient les machines. Cet article décrit comment les systèmes se parlent.

Tous les systèmes du jeu passent par des event channels en ScriptableObject. La particularité : ces channels héritent de l'`EventChannel` de Unity Behavior. Un même asset peut donc être levé ou écouté par un composant C# *et* par un nœud de behaviour graph.

![Un asset de channel au centre, relié au composant C# et au behaviour graph ; en dessous, le cycle de la journée enchaîné par quatre channels](./_media/cowork-madness/fr/event-channels.svg)

Le channel est l'intermédiaire entre le C# et le graphe. Le cycle de la journée, en bas, tourne entièrement sur quatre assets de channel.

## Une classe de base, deux audiences

`GenericEventChannelSO<T>` hérite du channel de Unity Behavior et y ajoute un événement C# classique.

![Hiérarchie : EventChannel<T> de Unity Behavior, puis GenericEventChannelSO<T> qui ajoute l'événement C#, puis quatre channels concrets](./_media/cowork-madness/fr/event-channels-hierarchy.svg)

<p class="img-caption">Le projet compte 6 types de channels et 23 canaux.</p>

Un channel concret tient en une ligne. L'attribut `EventChannelDescription` est obligatoire : sans lui, l'éditeur Behavior lève une exception en construisant les champs du nœud. Exception voulue : le graphe NPC garde ses variables `ActionSucceed` / `ActionFailed` non liées à un asset partagé, pour que chaque coworker n'entende que sa propre issue.

```csharp
[EventChannelDescription(name: "Vector3 Event", message: "On [Vector3] received")]
[CreateAssetMenu(fileName = "Vector3 Event", menuName = "Coworking Madness/Events/Vector3 Event")]
public class Vector3Event : GenericEventChannelSO<Vector3>
{
}
```

### Un channel, deux façons de l'écouter : C#, MonoBehaviour, BehaviourGraph

C'est là que le choix d'architecture paie : le code du jeu et les graphes de comportement parlent la même langue. Un programmeur dans son éditeur de code et un game designer dans l'éditeur de graphes branchent leurs réactions sur les mêmes événements, sans couche de traduction entre les deux. Un événement levé par le gameplay peut donc réveiller un behaviour tree, et un graphe peut faire réagir le HUD, sans que l'un connaisse l'autre. Ajouter un écouteur, d'un côté comme de l'autre, ne demande que de glisser l'asset dans un champ.

## Où ils servent

Les channels sont levés et écoutés depuis tous les coins du projet : horloge, interface, caméra, statistiques, pause et IA des coworkers. Aucun composant ne référence directement un autre ; chacun ne connaît que les assets qu'il lève ou écoute. Brancher un nouvel écouteur, où que ce soit, ne touche jamais à l'émetteur.

![Tableau en trois colonnes : pour chaque usage, le composant qui lève, les channels, et ceux qui écoutent](./_media/cowork-madness/fr/event-channels-usages.svg)

## À retenir

Un seul type de channel pour le code et les graphes supprime la couche de colle habituelle entre IA et gameplay. Le prix : un bus global qui ne dit pas qui a émis l'événement, puisqu'un asset est partagé par tous ceux qui le référencent.

## Sources

- [Observer pattern](https://en.wikipedia.org/wiki/Observer_pattern), Wikipédia
- [Observer](https://refactoring.guru/design-patterns/observer), Refactoring.Guru
- Jason Weimann, [*Game Events - Power & Simplicity in Unity3D*](https://youtu.be/lgA8KirhLEU), vidéo YouTube
- Unity, [*Level up your code with design patterns and SOLID*](https://unity.com/resources/design-patterns-solid-ebook), édition Unity 6 : chapitre « Observer pattern » (p. 93)

*Suite : [le data binding runtime d'UI Toolkit](/posts/cowork-madness-ui-toolkit-binding/).*
