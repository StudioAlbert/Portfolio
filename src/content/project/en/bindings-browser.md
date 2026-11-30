---
title: UI Toolkit Bindings Browser
description: "Unity editor window that lists every data binding declared in UXML and tells you which ones actually work — before you hit Play."
hook: |-
  You like UI Toolkit? You like C# bindings? But you don't like spending your time hunting for what lives where?
  Neither do I.
publishDate: 2026-11-29
stack: ["Unity 6", "C#", "UI Toolkit", "GitHub Actions"]
tags: ["unity", "ui toolkit", "tool", "editor"]
gallery:
  - {
      type: image,
      src: ../_media/bindings-browser/window.png,
      alt: "The Bindings Browser window: one row per binding, with its status, document, element, target property, source property, converter and path",
      caption: "The 21 bindings of the demo scene, one status per row.",
    }
  - {
      type: image,
      src: ../_media/bindings-browser/class-structure.svg,
      alt: "Class diagram: the window calls the scanner, which relies on the parser, the validator and three resolvers",
      caption: "The three namespaces around the scanner.",
    }
  - {
      type: image,
      src: ../_media/bindings-browser/scan-sequence.svg,
      alt: "Scan sequence: find the .uxml files, parse, walk the node tree, static check, source check, recurse into templates",
      caption: "From a .uxml file to a sorted row.",
    }
repoUrl: "https://github.com/StudioAlbert/UIToolkitBidingControlWindow"
docsUrl: "https://github.com/StudioAlbert/UIToolkitBidingControlWindow/blob/main/docs/technical-overview.md"
featured: true
---

UI Toolkit resolves UXML bindings **at runtime**. Renaming a property doesn't break the build: it
produces a label that quietly stops updating. This window reads every UXML file in the project,
resolves every binding against the real types, and returns a verdict before you hit Play.

## Four verdicts

<div class="verdicts">
  <div class="verdict v-functional"><span>Functional</span><span>Target, source, path and converter group all resolve.</span></div>
  <div class="verdict v-warning"><span>Warning</span><span>It works, with a caveat: a converter group that is never registered, <code>TwoWay</code> on a read-only member.</span></div>
  <div class="verdict v-unverified"><span>Unverified</span><span>No <code>data-source-type</code> above the binding: the source comes from C#, nothing can be checked.</span></div>
  <div class="verdict v-broken"><span>Broken</span><span>Cannot work as written. The row carries a Delete button that strips the binding from the UXML.</span></div>
</div>

<style>
  .verdicts {
    --v-functional: #2e784e;
    --v-warning: #916011;
    --v-unverified: hsl(var(--theme-text-muted));
    --v-broken: #b0392c;
    display: grid;
    gap: 0.5rem;
    margin: 1.2rem 0;
  }
  :root[data-theme="dark"] .verdicts {
    --v-functional: #5fbe85;
    --v-warning: #e0a846;
    --v-broken: #e0705f;
  }
  .verdict {
    display: grid;
    grid-template-columns: 7.5rem 1fr;
    gap: 0.4rem 1rem;
    align-items: baseline;
    padding: 0.8rem 1rem;
    border: 1px solid var(--hairline);
    border-left-width: 4px;
    border-radius: 3px;
    background: var(--paper);
  }
  .verdict > span:first-child {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .verdict > span:last-child {
    color: hsl(var(--theme-text-muted));
    font-size: 0.95rem;
  }
  .v-functional { border-left-color: var(--v-functional); }
  .v-functional > span:first-child { color: var(--v-functional); }
  .v-warning { border-left-color: var(--v-warning); }
  .v-warning > span:first-child { color: var(--v-warning); }
  .v-unverified { border-left-color: var(--v-unverified); }
  .v-unverified > span:first-child { color: var(--v-unverified); }
  .v-broken { border-left-color: var(--v-broken); }
  .v-broken > span:first-child { color: var(--v-broken); }
  @media (max-width: 30rem) {
    .verdict { grid-template-columns: 1fr; }
  }
</style>

## What gets checked

The path is walked piece by piece, following the Unity.Properties rules:

- public fields, or fields marked `[SerializeField]`;
- properties carrying `[CreateProperty]`;
- minus anything marked `[DontCreateProperty]`.

A typo gets a "did you mean" built from the real list of members.

Conversions are checked too, as far as that is possible: a converter group that exists nowhere
makes the row *Broken*, a group built in code but never passed to
`ConverterGroups.RegisterConverterGroup` makes it *Warning* — it will be silently ignored at
runtime. What the tool does not do is look inside a group: which types it actually converts is
not checked.

Templates are followed through `<ui:Instance>`, so a template's bindings are validated against
the source its host provides — and are still reported once, under the deepest document.

## Proved against a fixture

The repository ships a demo scene built so that all four verdicts coexist: **13 functional,
2 warnings, 2 unverified, 4 broken**, 21 bindings. **It is a regression test you read with your
eyes.**

Renaming `Temperature` to `Temperatures` in the data source — one character — moved the counters
to *Broken 10 / Warning 1 / Functional 8* on the next scan. Nothing else in the project
complained.

The scene also serves to watch the bindings work: you edit the source in the Inspector during
Play, and every field, pill and bar in the panel follows.

![Editing the source in the Inspector while the panel follows](/projects/bindings-browser/demo-scene.gif)

## Installation

On every tag the repository produces a UPM package as a CI artifact, attached to the release. You
download the `.tgz`, then `Window ▸ Package Manager ▸ + ▸ Install package from tarball`. The assembly
is Editor-only and not auto-referenced: nothing ships in your builds.
