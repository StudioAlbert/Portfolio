---
title: "Cowork Madness 4/4 — places, queues and goals: modelling a coworking space"
description: "A desk, a coffee machine and a meeting room are the same component: working, waiting and handing out spots, all configured by data."
publishDate: 2026-12-03T09:03:00
draft: false
tags: ["cowork madness", "unity", "architecture", "simulation", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Play it on itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Source code on GitHub</a></div>

[Cowork Madness](/en/projects/cowork-madness/) is an office management sim I'm prototyping in Unity 6: autonomous coworkers queue for desks, coffee and toilets while the player keeps the machines running. This post covers how the office itself is modelled.

## Commute, work, sleep

This feature is central: it defines every place the coworkers go. They must be able to use the machines, but also queue, or fail when a machine is broken. It drives the coworkers' morale.

A desk, a coffee machine, the toilets and the meeting room are the same component, `ActionnablePlace`. They differ only by data.

![The provider picks a place; inside it, coworkers move from the entry along the waiting list to a free action point](../_media/cowork-madness/en/places-queues.svg)

The provider picks the place. Inside it, coworkers move from the entry along the waiting list to a free action point.

<video autoplay muted loop playsinline poster="/videos/9-places-test.webp"><source src="/videos/9-places-test.mp4" type="video/mp4"></video>
<p class="img-caption">Unit test scene for the behaviour around workspaces.</p>

## Working

Once on a spot, the coworker uses the machine for a while. If they see it through, they gain morale and sometimes money. If the machine breaks down while they use it, they leave with a morale loss.

![The served coworker goes through processing, which succeeds with gains or fails with losses](../_media/cowork-madness/en/places-travailler.svg)

- **Processing**: an `IProcessStrategy`. The only strategy today, `TimeBasedStrategy`, draws a duration between average minus variance and average plus variance.
- **Reward**: a `RewardProfile` asset gives the gains on success and the losses on failure, in morale and money.
- **Outcome**: the visit graph sends a success or failure event; the coworker's main graph then applies the gains or the losses.

Every second of use lowers the machine's maintenance value. Below the degraded threshold, the place multiplies processing time and subtracts a morale penalty from its reward.

At zero it is out of service and the AI aborts. The player repairs it for money, which brings the value back to full.

## Waiting

If the spot is taken, the coworker leaves disappointed. If the queue still has room, they join it and wait for their turn. Some places let them give up when they run out of patience.

![The coworker arrives: refused if the place is full, otherwise they queue until their turn, or give up if the place allows it](../_media/cowork-madness/en/places-attendre.svg)

- **Entry**: registration fails if the place is not `Ready`, meaning no free spot or under repair. That failure counts as a missed goal.
- **Patience**: if the place allows giving up, waiting has a time limit. Past it, the coworker leaves the queue.
- **Out of order**: a condition watches the place during the whole visit. If the machine breaks, the visit stops.

## Handing out spots

A place can have no queue, a queue to a single spot, or a queue to several spots. The player sees a coffee machine with its line, a row of desks, or a meeting room filling up.

![Four layouts: no queue, one to one, many to one, many to many](../_media/cowork-madness/en/places-dispositions.svg)

A single manager, `QueueManager`, covers all these layouts: they come from its lists of waiting and action points.

- **State**: two lists. The served coworkers, one per action point, and the waiting ones, in arrival order.
- **Assignment**: a single method places the coworkers. Registering, leaving and finishing a task all end by calling it.
- **Capacity**: it is read from the state, not from the points. A place has room when an action point is free or the queue is shorter than its waiting points.

## Picking a place

The `GoalType` a place serves (`Work`, `Break` or `Idle`) is the link between what a coworker wants and where it can get it.

Places register with the `ActionnablePlaceProvider` on their parent when enabled. The provider keeps the places of the requested type that are ready, keeps the best quality rank (Bronze to Diamond), and picks one at random.

The default place catches coworkers when nothing is free, so a full office never leaves the graph without a target.

## The workflow

Each behaviour was first worked out in a small test scene, like the one in the video, before going into the game:

- `SimplePlaceProcess` for processing on a spot;
- `PlaceWithQueue` for the queue;
- `BehavioursSandbox` for the full behaviour graphs.

These scenes only work because the building blocks are decoupled. A place is a component plus data, with no reference to the coworkers. Graph nodes are short and only talk to the systems through [event channels](/en/posts/cowork-madness-event-channels/). So you can drop a place and three spheres into an empty scene, and test.

## Takeaways

Composition over inheritance: a new kind of place is a prefab and three assets, not a new class.

Keeping a single source of truth in the queue targets a whole class of "two coworkers on one chair" bugs.

*Previous: [coworker AI](/en/posts/cowork-madness-coworker-ai/). Back to the [project page](/en/projects/cowork-madness/).*
