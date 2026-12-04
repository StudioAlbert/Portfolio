---
title: "Cowork Madness 4/4 — places, queues and goals: modelling a coworking space"
description: "A desk, a coffee machine and a meeting room are the same component: data-driven places, one queue for every layout, and an invariant probe."
publishDate: 2026-12-03T09:03:00
draft: true
tags: ["cowork madness", "unity", "architecture", "simulation", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Play it on itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Source code on GitHub</a></div>

[Cowork Madness](/en/projects/cowork-madness/) is an office management sim I'm prototyping in Unity 6: autonomous coworkers queue for desks, coffee and toilets while the player keeps the machines running. This post covers how the office itself is modelled.

A desk, a coffee machine, the toilets and the meeting room are the same component, `ActionnablePlace`. They differ only by data, and the `GoalType` they serve is the link between what a coworker wants and where it can get it.

![The provider picks a place; inside it, coworkers move from the entry along the waiting list to a free action point](../_media/cowork-madness/en/places-queues.svg)

The provider picks the place. Inside it, coworkers move from the entry along the waiting list to a free action point.

## One place component, configured by data

- **Goal type**: `Work`, `Break` or `Idle`; matches the coworker's goal
- **Queue**: a `QueueManager` with its entry, waiting and action points
- **Processing**: an average time and a variance, and whether waiting coworkers may give up
- **Reward**: a `RewardProfile` asset with morale and money gains and losses
- **Identity and quality**: display labels (*"Some coffee ?"*, *"Having a coffee"*) and a Bronze to Diamond tier

An optional `Maintainable` component adds wear. Two properties summarise a place for the AI: `Ready` (it has a free spot and is not being repaired) and `Functional` (it is enabled and not out of service).

## Choosing a place

Places register themselves with the `ActionnablePlaceProvider` in their parent when they are enabled. The provider keeps the places of the requested type that are ready, keeps the best quality tier, and picks one at random.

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

The default place catches coworkers when nothing is free, so a full office never leaves the graph without a target.

## One queue for every layout

The project once had four near-identical queue managers (one-to-one, many-to-one, many-to-many, no queue). They are now one `QueueManager` whose layout comes from its lists of points. Its whole state is two collections:

```csharp
private QueueCandidate[] _servedCandidates;          // [k] stands on _actionPoints[k], null = free slot
private readonly List<QueueCandidate> _waitingCandidates; // arrival order, [i] stands on _queuePoints[i]
```

A candidate's point is derived from that state, and a single method hands points out. Registering, leaving and finishing all end by calling it.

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

Capacity is read from the state, not from the points: a place has room when an action slot is free or the line is shorter than its waiting points.

## Checking the queue from outside

`QueueProbe` sits next to a queue and checks its invariants in `LateUpdate`, after the graphs have run. It only reads the public state, so it survived the queue rewrite unchanged.

- Every registered candidate holds a point
- No two candidates share a point
- A point is occupied exactly when a candidate stands on it

Each distinct violation is logged once, so a broken queue shows up as one clear error rather than a flood.

## Processing and wear

Once at an action point, the coworker runs an `IProcessStrategy`. The only strategy today, `TimeBasedStrategy`, draws a duration between average minus variance and average plus variance.

Every second of use lowers the machine's maintenance value. Below the degraded threshold, the place multiplies processing time and subtracts a morale penalty from its reward; at zero it is out of service and the AI aborts. The player repairs it for money, which brings the value back to full.

```csharp
public IProcessStrategy CreateProcess()
    => new TimeBasedStrategy(_processingTimeAvg * _maintainable.TimeMultiplier, _processingTimeVar);
```

## Takeaways

Composition over inheritance: a new kind of place is a prefab and three assets, not a new class.

Keeping a single source of truth in the queue, and an outside probe to check it, targets a whole class of "two coworkers on one chair" bugs.

*Previous: [coworker AI](/en/posts/cowork-madness-coworker-ai/). Back to the [project page](/en/projects/cowork-madness/).*
