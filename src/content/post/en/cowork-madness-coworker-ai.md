---
title: "Cowork Madness 3/4 — coworker AI: a goal motor feeding a behaviour tree"
description: "How a coworker decides what to do: a C# GoalMotor picks the goal, a Unity Behavior graph goes and gets it with small custom nodes."
publishDate: 2026-12-03T09:02:00
draft: false
tags: ["cowork madness", "unity", "unity behavior", "ai", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Play it on itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Source code on GitHub</a></div>

[Cowork Madness](/en/projects/cowork-madness/) is an office management sim I'm prototyping in Unity 6: autonomous coworkers queue for desks, coffee and toilets while the player keeps the machines running. This post covers how a coworker decides what to do.

A coworker's brain has two halves. A `GoalMotor` component decides *what* the coworker wants; a Unity Behavior graph decides *how* to get it, using custom action nodes.

![AI loop: the GoalMotor provides the goal, the graph picks a place, runs the visit, then triggers the outcome event that resets the goal](../_media/cowork-madness/en/coworker-ai.svg)

The graph asks the motor for a goal, visits a place, and reports the outcome. The outcome resets the goal so another one can win next time.

## The goal motor

Each goal type has a priority that rises linearly at its own rate. The coworker always wants the goal with the highest priority, and a finished visit resets that goal's priority.

<iframe class="post-embed" src="https://link.excalidraw.com/readonly/ryNtR5UYn3ve7Z52cIBs?darkMode=true" width="100%" height="450" style="border: none;" loading="lazy" title="Goal priorities over time"></iframe>

`GoalType` is a `[BlackboardEnum]`, so the graph can store and compare it.

## The main graph

The `NPC` graph loops over one decision. After a short wait (`Latency`), *Set Goal from Motor* copies the best goal to the blackboard, then *GetBestPlace* asks the `ActionnablePlaceProvider` for a place of that type. If both the goal and the place are valid, the graph runs the visit, the `NPCPlaceProcess` subgraph.

<div class="img-row">

![NPC graph: wait, goal from the GoalMotor, best place, then the visit if the goal and the place are valid](../_media/cowork-madness/en/coworker-ai-npc-graph.png)

![NPCPlaceProcess subgraph: go to the place, Fail If "Place not functional", register, queue, process, send GoalSucceed or GoalFailed, unregister](../_media/cowork-madness/en/coworker-ai-place-subgraph.png)

</div>
<p class="img-caption">Left, the main <code>NPC</code> graph; right, the <code>NPCPlaceProcess</code> visit.</p>

The visit ends by sending `GoalSucceed` or `GoalFailed`. Two *Start On Event Message* branches in the main graph handle those outcomes: *UpdateMorale* pays the reward (or the penalty), and *ResetGoalPriority* drops the goal back so another one can win.

## Custom nodes stay small

There are fifteen custom nodes, each a few lines with a `[NodeDescription]` story. Nodes hold no rules; they call the components.

`PlaceMakeQueueAction`, for example, only moves the agent and asks the queue.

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

## Rewards

Rewards are triggered by events and stored in profiles, so each machine and each coworker can get its own situation. Machine bonuses and penalties use the same ones as the coworkers', and they stack.

## Takeaways

Keep the "what" in plain C# that is easy to tune and test, and the "how" in a graph that designers can read.

*Previous: [runtime data binding in UI Toolkit](/en/posts/cowork-madness-ui-toolkit-binding/). Next: [places, queues and goals](/en/posts/cowork-madness-places-queues/).*
