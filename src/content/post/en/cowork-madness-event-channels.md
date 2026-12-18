---
title: "Cowork Madness 1/4 — event channels shared by C# and behaviour graphs"
description: "How Cowork Madness systems talk: ScriptableObject event channels that C# components and Unity Behavior graphs both use as-is."
publishDate: 2026-12-03T09:00:00
draft: false
tags: ["cowork madness", "unity", "unity behavior", "architecture", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Play it on itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Source code on GitHub</a></div>

[Cowork Madness](/en/projects/cowork-madness/) is an office management sim I'm prototyping in Unity 6: autonomous coworkers queue for desks, coffee and toilets while the player keeps the machines running. This post covers how its systems talk to each other.

Every system in the game talks through ScriptableObject event channels. The twist: the channels inherit from Unity Behavior's `EventChannel`, so the same asset can be raised or listened to by a C# component *and* by a behaviour graph node.

![A channel asset in the middle, linked to a C# component and a behaviour graph; below, the day cycle chained by four channels](../_media/cowork-madness/en/event-channels.svg)

The channel sits between C# and the graph. The day cycle, at the bottom, runs entirely on four channel assets.

## One base class, two audiences

`GenericEventChannelSO<T>` inherits from Unity Behavior's channel and adds a plain C# event on top of it.

![Hierarchy: Unity Behavior's EventChannel<T>, then GenericEventChannelSO<T> adding the C# event, then four concrete channels](../_media/cowork-madness/en/event-channels-hierarchy.svg)

<p class="img-caption">The project has 6 channel types and 23 channel assets.</p>

Concrete channels are one-liners. The `EventChannelDescription` attribute is mandatory: without it the Behavior editor throws when it builds the node fields. Deliberate exception: the NPC graph keeps its `ActionSucceed` / `ActionFailed` variables unbound to any shared asset, so that each coworker only hears its own outcome.

```csharp
[EventChannelDescription(name: "Vector3 Event", message: "On [Vector3] received")]
[CreateAssetMenu(fileName = "Vector3 Event", menuName = "Coworking Madness/Events/Vector3 Event")]
public class Vector3Event : GenericEventChannelSO<Vector3>
{
}
```

### One channel, two ways to listen: C#, MonoBehaviour, BehaviourGraph

This is where the architecture choice pays off: the game code and the behaviour graphs speak the same language. A programmer in their code editor and a game designer in the graph editor hook their reactions onto the same events, with no translation layer in between. An event raised by gameplay can therefore wake a behaviour tree, and a graph can make the HUD react, without either knowing about the other. Adding a listener, on either side, only takes dragging the asset into a field.

## Where they are used

Channels are raised and listened to from every corner of the project: the clock, the UI, the camera, the stats, the pause menu and the coworkers' AI. No component references another directly; each only knows the assets it raises or listens to. Plugging in a new listener, wherever it lives, never touches the emitter.

![Three-column chart: for each use, the component that raises, the channels, and the listeners](../_media/cowork-madness/en/event-channels-usages.svg)

## Takeaways

One channel type for code and graphs removes the usual glue layer between AI and gameplay. The cost is a global bus that does not say who sent an event: a channel asset is shared by everyone who references it.

## Sources

- [Observer pattern](https://en.wikipedia.org/wiki/Observer_pattern), Wikipedia
- [Observer](https://refactoring.guru/design-patterns/observer), Refactoring.Guru
- Jason Weimann, [*Game Events - Power & Simplicity in Unity3D*](https://youtu.be/lgA8KirhLEU), YouTube video
- Unity, [*Level up your code with design patterns and SOLID*](https://unity.com/resources/design-patterns-solid-ebook), Unity 6 edition: chapter "Observer pattern" (p. 93)

*Next: [runtime data binding in UI Toolkit](/en/posts/cowork-madness-ui-toolkit-binding/).*
