---
title: "Agentic code review for Unity projects"
description: "A dynamic review, fixed rules. A Unity code review by an agent: seven axes, a weighted grade, and a loop to correct its judgement."
publishDate: 2026-12-17T09:00:00
draft: false
tags: ["unity", "code review", "agents", "claude"]
---

*A dynamic review, fixed rules*

The goal is simple: an exhaustive code review that goes through every script in the project, and an objective eye, where every grade can be explained and checked. To get there, I handed the review to an agent (Claude) that follows written rules, always the same ones, and whose judgement I can correct over time.

## Splitting the game into topics

Before judging the code, the agent splits the project into 4 to 10 **topics**, one per game system: player, enemies, UI, save… Each topic is divided into **subtopics**, groups of related scripts and assets.

This split changes how the review reads:

- **Findings have a context.** You don't read "42 issues in the project", but "the weapon system is the most fragile".
- **The ranking follows the systems.** Topics are ranked by the average grade of their findings, from weakest to best, and the refactoring plan follows that order.
- **The work can be shared out.** A topic is a scope you can hand to one person.

## The review axes

The review skill looks at the code along seven axes:

![The seven review axes](../_media/revue-unity/en/axes-revue.svg)

These are technical, important and measurable points that structure a project and its quality. They are also worded to get the most out of an agent going through the codebase.

## A simple but rigorous ranking

Each finding gets a grade from A to F on every axis it touches. These grades feed three criteria:

- **E**, extensibility: does this code prepare the project's future, or block its evolution?
- **R**, readability: is this code easy to read for the whole team?
- **G**, gain: are the fixes quick? A low G points to quick wins.

Each axis weighs from 0 to 3 in each criterion: naming doesn't count for extensibility but counts a lot for readability, while SOLID weighs first on extensibility. The finding's grade is **(2.5 E + 1.5 R + G) / 5**. Each topic gets the average of its findings.

![Weighting: the seven axes feed three criteria, which give the finding's grade, then the topic's](../_media/revue-unity/en/ponderation-note.svg)

This ranking serves two purposes:

- **Prioritise.** An issue that blocks a feature comes before a clumsy name. The report opens with the two or three fixes that really matter.
- **Explain.** Each grade breaks down into three visible criteria. You don't get lost in the list of findings, and you quickly see what is at stake in each one.

## Iterating on the agent's judgement

![The iteration loop: review, commentable report, comments, corrected skill](../_media/revue-unity/en/boucle-iteration.svg)

The most useful part isn't the first review, it's the loop that follows. The report is published in a document I can comment on. When a finding is wrong, too harsh or beside the point, I say so in a comment. Then the corrected rule goes into the skill itself, not just into the conversation.

So each review makes the next one a little better. Over time, the rules come to reflect the studio's conventions rather than generic principles.

## What's left to solve

Two limits are already visible, and one lead is taking shape:

- **The average flattens everything.** Grades bunch up at B or C. A serious issue should weigh more: it needs a non-linear rule that is simple to explain.
- **Performance is missing.** An eighth axis, based on Unity Profiler measurements rather than on reading the code.
- **An implementation workbook.** Each fix would quote the code involved, then the proposed version: from diagnosis to work plan.

## In short

An agentic review isn't meant to replace a developer's eye. It brings consistency: the same rules every time, sorting by impact, and a judgement you can correct in black and white. That last property is what makes it truly useful.
