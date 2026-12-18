---
title: "Cowork Madness 2/4 — runtime data binding in UI Toolkit: view models and converters"
description: "A UI with no per-frame code: UI Builder bindings to view models, converter groups, and a presenter that only swaps the data source."
publishDate: 2026-12-03T09:01:00
draft: false
tags: ["cowork madness", "unity", "ui toolkit", "data binding", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Play it on itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Source code on GitHub</a></div>

[Cowork Madness](/en/projects/cowork-madness/) is an office management sim I'm prototyping in Unity 6: autonomous coworkers queue for desks, coffee and toilets while the player keeps the machines running. This post covers how its UI is built.

## The Model-View-Presenter pattern

This UI builds on the MVC (Model-View-Controller) family, which splits three roles: the model holds the data, the view displays it, and a third piece decides what changes. In Unity, UI Toolkit naturally plays the view.

![MVC, MVP and MVVM: who talks to whom between the view, the middle piece and the model](../_media/cowork-madness/en/ui-patterns.svg)
<p class="img-caption">Three ways to connect the view to the model. Cowork Madness follows the third.</p>

The MVP (Model-View-Presenter) variant puts the presenter in between: the view never observes the model directly. The presenter listens for model changes, updates the view and forwards the player's actions to the model. Model and view stay swappable and can be tested separately.

Unity 6 adds data binding, which pulls this split towards MVVM (Model-View-ViewModel): instead of a presenter copying every value, the view binds to a view model exposing display-ready properties. Cowork Madness mixes both:

- **Model**: the gameplay state (coworkers, morale, machine wear, cash)
- **View**: the panels built in UI Builder
- **View model**: one component per displayable object, read by the bindings
- **Presenter**: minimal code that only picks which view model a panel shows

![Data chain: gameplay state, view model and converters feed the UXML panel; below, FocusController and a presenter that swaps the panel's source](../_media/cowork-madness/en/ui-binding.svg)

Data flows left to right through bindings. The only imperative code is the presenter swapping the panel's data source.

One view model can feed several views. A coworker's card, the overhead panel above their head and their row in a machine's occupant list all bind to `CoworkerViewModel`. Adding a view needs no code: build it in UI Builder and declare its bindings there.

![One view model, many views: CoworkerViewModel feeds NpcCard, Coworker_Overhead and MachineRow; ActionnablePlaceViewModel feeds MachineCard, Place_Overhead and the indicators](../_media/cowork-madness/en/ui-viewmodel-views.svg)
<p class="img-caption">Views declare their bindings; the view model doesn't know them and never changes when one is added.</p>

## The view model

A view model is a `MonoBehaviour` next to the thing it describes. It implements `INotifyBindablePropertyChanged` and exposes `[CreateProperty]` properties that are ready to display: a sentence, a label, a 0 to 1 ratio.

![Progress journey: TimeBasedStrategy.Progress, QueueCandidate.ActionProgress, CoworkerViewModel.ProcessRatio, UI Builder binding with Ratio converters, width of the NpcCard action-fill bar](../_media/cowork-madness/en/ui-progress-flow.svg)
<p class="img-caption">Example: an action's progress crosses three classes before it becomes the width of a bar.</p>

The view model "cooks" its values in a coroutine every 0.1 s instead of every frame. It reads the navmesh agent, the queue candidate and the place to decide whether the coworker is *Moving*, *Waiting* or *Processing*, and notifies the status only when it changed.

Three classes follow this pattern: `CoworkerViewModel`, `ActionnablePlaceViewModel` (occupancy, wear, repair state, penalties) and `ClockRunner`, which exposes `FormatedTime` for the wall clock.

## Bindings in UI Builder

Bindings are set up in UI Builder, without writing code. Pick an element, choose the property to bind, then the path in the view model: a card title reads `Name` on `CoworkerViewModel`. Once the data source type is set, UI Builder lists the available properties by itself.

One field can drive several properties. The morale bar binds the single float `MoraleRatio` to both its width and its background colour, through the same `Ratio` converter group.

## Converter groups

A converter adapts a value from one type to one or more others: here, a float from 0 to 1 becomes a colour, a width or a text. It isn't tied to a specific property. You write it once, and every property that needs it reuses it: one piece of code, three outputs, as many bars as you like.

![One conversion code: the view model provides a float, the Ratio group turns it into a colour, a width or a text, and these outputs feed n bars](../_media/cowork-madness/en/ui-converter-group.svg)
<p class="img-caption">The <code>Ratio</code> group is written once and serves every bar in the UI.</p>

`GenericConverters` registers five named groups: `Ratio`, `Enabled`, `EnabledBg`, `DisplayStyle` and `Visibility`. A group can hold several converters for the same source type; UI Toolkit picks the one whose output matches the bound property.

```csharp
var ratio = new ConverterGroup("Ratio");
ratio.AddConverter((ref float v) =>
    new StyleColor(Color.Lerp(MyColors.Text, MyColors.Danger, Mathf.Clamp01(v))));
ratio.AddConverter((ref float v) =>
    new StyleLength(new Length(Mathf.Clamp(100f * v, 0f, 100f), LengthUnit.Percent)));
ratio.AddConverter((ref float v) => Mathf.RoundToInt(v).ToString());
ConverterGroups.RegisterConverterGroup(ratio);
```

Registration happens in a static constructor, triggered twice: by `[RuntimeInitializeOnLoadMethod(BeforeSceneLoad)]` in play mode and by `[InitializeOnLoadMethod]` in the editor, so the groups appear in UI Builder's converter dropdown too. `Ratio` is used by 13 bindings across the screens.

## The presenter

Presenters are the only code that touches the UI. They listen to the focus channel and swap the panel's `dataSource`; the bindings do the rest.

```csharp
private void SetFocusable(Focusable focusable)
{
    if (focusable.TryGetComponent(out CoworkerViewModel vm))
        _workerCardPanel.dataSource = vm;
}
```

Lists use the same idea. The place card binds its `ListView.itemsSource` to the view model's `Occupants` (an `IList` of `CoworkerViewModel`), and the row template uses `binding-source-selection-mode="AutoAssign"`, so each row binds to its own coworker.

```csharp
occupancyList?.SetBinding("itemsSource", new DataBinding
{
    dataSourcePath = new PropertyPath("Occupants"),
    bindingMode = BindingMode.ToTarget
});
```

## Takeaways

The view model owns the wording and the maths; UI Builder owns the layout and the bindings; converters own the mapping to styles. Changing how morale looks never touches gameplay code.

## Sources

- [Model–view–presenter](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93presenter), Wikipedia
- [Model–view–viewmodel](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93viewmodel), Wikipedia
- Unity, [*Level up your code with design patterns and SOLID*](https://unity.com/resources/design-patterns-solid-ebook), Unity 6 edition: chapters "Model View Presenter (MVP)" (p. 102) and "MVVM in Unity 6", including "Data binding: UI Builder" (p. 111-117)

*Previous: [event channels shared by C# and behaviour graphs](/en/posts/cowork-madness-event-channels/). Next: [coworker AI](/en/posts/cowork-madness-coworker-ai/).*
