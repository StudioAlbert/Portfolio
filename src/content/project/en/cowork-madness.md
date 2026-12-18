---
title: Cowork Madness — an office run by autonomous NPCs
description: "Unity 6 management sim prototype: autonomous coworkers queue, work and wear out the machines, and you keep the office running."
hook: |-
  What happens when the coffee machine breaks at 10:30?
publishDate: 2026-12-02
coverImage:
  { alt: "The office from above, HUD visible, coworkers between the desks", src: "../_media/cowork-madness/1-office.webp" }
gallery:
  - { type: video, src: "/videos/6-arrivee.mp4", poster: "/videos/6-arrivee.webp", loop: true, caption: "9:06: coworkers arrive and head to their desks." }
  - { type: image, src: "../_media/cowork-madness/1-office.webp", alt: "The office during the day, with money, average morale, machine wear and the clock", caption: "10:38: coworkers move between the desks while the HUD tracks money, morale and wear." }
  - { type: image, src: "../_media/cowork-madness/4-day-start.webp", alt: "Start-of-day screen", caption: "The start-of-day screen." }
  - { type: video, src: "/videos/8-salle-de-reunion.mp4", poster: "/videos/8-salle-de-reunion.webp", loop: true, caption: "11:43: the meeting room is full, 6 coworkers for 7 seats." }
stack: ["Unity 6", "C#", "UI Toolkit", "Unity Behavior", "WebGL", "GitHub Actions"]
tags: ["unity", "ai", "simulation", "ui toolkit", "prototype"]
featured: false
demoUrl: "https://itch.io/embed/5089862?bg_color=503D2E&fg_color=F0ECC9&link_color=4FD4D6&border_color=594e45"
demoHeight: 167
showDescription: false
draft: false
---

Unity 6 management sim prototype: autonomous coworkers queue, work and wear out the
machines, and you keep the office running.

The player's job is maintenance. Every use wears a machine down; a degraded machine slows
everyone and costs morale. Repairs cost the money the coworkers earn, so the player trades
money against morale over one five-minute working day.

<!-- gallery -->

## What I built

- **NPC AI** on Unity Behavior graphs, driven by a goal motor and custom action nodes
- **Places, queues and goals**: one generic place component, configured by composition
- **Event channels** as ScriptableObjects, shared by C# components and behaviour graphs
- **UI Toolkit with runtime data binding**: view models, converter groups, no per-frame UI code
- **A WebGL release pipeline**: tag a version, GitHub Actions builds and pushes to itch.io

## Design choices worth a look

The AI never talks to the UI directly. Systems talk through event assets, and the screens
bind to view models that expose ready-to-display properties, refreshed ten times a second.

A desk, a coffee machine and a meeting room are the same component. They differ only in
their data: goal type, queue layout, processing time, reward and maintenance profile.

Each of these choices has its own write-up:

- **[Event channels shared by code and graphs](/en/posts/cowork-madness-event-channels/)**
- **[Runtime data binding in UI Toolkit](/en/posts/cowork-madness-ui-toolkit-binding/)**
- **[Coworker AI](/en/posts/cowork-madness-coworker-ai/)**
- **[Places, queues and goals](/en/posts/cowork-madness-places-queues/)**

## Status

Playable prototype, version 0.0.18. The working day, the clock, machine wear and repairs
are in; scoring and an end-of-day review are next.

*The repository is private (it contains paid art assets). Happy to walk through it in an
interview.*
