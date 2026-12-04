---
title: "Cowork Madness 3/4 — coworker AI: a goal motor feeding a behaviour tree"
description: "How a coworker decides what to do: a C# GoalMotor picks the goal, a Unity Behavior graph goes and gets it with small custom nodes."
publishDate: 2026-12-03T09:02:00
draft: true
tags: ["cowork madness", "unity", "unity behavior", "ai", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Play it on itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Source code on GitHub</a></div>

[Cowork Madness](/en/projects/cowork-madness/) is an office management sim I'm prototyping in Unity 6: autonomous coworkers queue for desks, coffee and toilets while the player keeps the machines running. This post covers how a coworker decides what to do.

A coworker's brain has two halves. A `GoalMotor` component decides *what* the coworker wants; a Unity Behavior graph decides *how* to get it, using custom action nodes that talk to the places. An earlier hand-written GOAP planner was archived in favour of this simpler split.

![AI loop: the GoalMotor provides the goal, the graph picks a place, runs the visit, then triggers the outcome event that resets the goal](../_media/cowork-madness/en/coworker-ai.svg)

The graph asks the motor for a goal, visits a place, and reports the outcome. The outcome resets the goal so another one can win next time.

## The coworker prefab

- `GoalMotor`: goal priorities that grow over time
- `BehaviorGraphAgent`: runs the `NPC` graph and its `NPCPlaceProcess` subgraph
- `QueueCandidate` + `NavMeshAgent`: queue position and movement
- `Morale`, `Wallet`, `Bonuses`: what a visit pays out
- `CoworkerViewModel`: what the UI shows

## The goal motor

Each goal type has a priority that rises linearly at its own rate. The coworker always wants the goal with the highest priority, and a finished visit resets that goal's priority.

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

This gives a readable rhythm with four tuning values: a coworker starts by working, drifts toward a break as `Break` catches up, then comes back to work. `GoalType` is a `[BlackboardEnum]`, so the graph can store and compare it.

## The main graph

The `NPC` graph loops over one decision:

1. *Set Goal from Motor* copies the best goal to the blackboard
2. *GetBestPlace* asks the `ActionnablePlaceProvider` for a place of that type
3. *Run Subgraph* runs `NPCPlaceProcess` on that place
4. *Trigger Event* raises `ActionSucceed` or `ActionFailed` with the goal

Two *Start On Event Message* branches in the same graph handle those events: *UpdateMorale* pays the reward (or the penalty), and *ResetGoalPriority* drops the goal back so another one can win.

## The place subgraph

`NPCPlaceProcess` is the visit itself: set the current place, register to its queue, walk to the entry, wait in line, process, unregister. An *Abort* node watches the *Place not functional* condition, so a coworker leaves as soon as the machine breaks down.

```csharp
[Condition(name: "Place not functional", story: "[CurrentPlace] not functional", category: "Coworkers")]
public partial class PlaceNotFunctionalCondition : Condition
{
    [SerializeReference] public BlackboardVariable<ActionnablePlace> _currentPlace;
    public override bool IsTrue() => !_currentPlace.Value.Functional;
}
```

## Custom nodes stay small

There are fifteen custom nodes, each a few lines with a `[NodeDescription]` story, so the graph reads like sentences: *"[Self] makes the queue in this [Place]"*. Nodes hold no rules; they call the components. `PlaceMakeQueueAction`, for example, only moves the agent and asks the queue.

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

A place builds a `Reward` from its `RewardProfile`, minus a morale penalty when it is degraded. *UpdateMorale* hands it to `Morale` and `Wallet`; both apply the coworker's `Bonuses` on success. The wallet feeds a shared `WalletCollector`, which is the money the player spends on repairs.

## Takeaways

Keep the "what" in plain C# that is easy to tune and test, and the "how" in a graph that designers can read.

Known next steps: a `Social` goal with matching places, and calling `SetDestination` only when the target changes instead of every frame.

*Previous: [runtime data binding in UI Toolkit](/en/posts/cowork-madness-ui-toolkit-binding/). Next: [places, queues and goals](/en/posts/cowork-madness-places-queues/).*
