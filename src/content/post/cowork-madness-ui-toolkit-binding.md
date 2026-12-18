---
title: "Cowork Madness 2/4 — data binding runtime dans UI Toolkit : view models et convertisseurs"
description: "Une UI sans code à chaque frame : bindings UI Builder vers des view models, groupes de convertisseurs, et un presenter qui ne fait que changer la source."
publishDate: 2026-12-03T09:01:00
draft: false
tags: ["cowork madness", "unity", "ui toolkit", "data binding", "devlog"]
---

<div class="post-links"><a href="https://the-real-studio-albert.itch.io/coworking-madness">Jouer sur itch.io</a><a href="https://github.com/StudioAlbert/Prototype-Cowork_Madness">Code source sur GitHub</a></div>

[Cowork Madness](/projects/cowork-madness/) est un jeu de gestion que je prototype sous Unity 6 : des coworkers autonomes font la queue pour un bureau, un café ou les toilettes, pendant que le joueur entretient les machines. Cet article décrit comment l'interface est construite.

## Le pattern Model-View-Presenter

Cette interface s'appuie sur la famille MVC (Model-View-Controller), qui sépare trois rôles : le modèle tient les données, la vue les affiche, et une troisième pièce décide de ce qui change. Dans Unity, UI Toolkit joue naturellement le rôle de la vue.

![MVC, MVP et MVVM : qui parle à qui entre la vue, la pièce intermédiaire et le modèle](./_media/cowork-madness/fr/ui-patterns.svg)
<p class="img-caption">Trois façons de relier la vue au modèle. Cowork Madness suit la troisième.</p>

La variante MVP (Model-View-Presenter) place le presenter entre les deux : la vue n'observe jamais directement le modèle. Le presenter écoute les changements du modèle, met la vue à jour et lui transmet les actions du joueur. Le modèle et la vue restent ainsi interchangeables et testables séparément.

Unity 6 ajoute le data binding, qui rapproche ce découpage de MVVM (Model-View-ViewModel) : au lieu d'un presenter qui recopie chaque valeur, la vue se lie à un view model qui expose des propriétés prêtes à afficher. Cowork Madness combine les deux :

- **Modèle** : l'état du gameplay (coworkers, moral, usure des machines, trésorerie)
- **Vue** : les panneaux construits dans UI Builder
- **View model** : un composant par objet affichable, lu par les bindings
- **Presenter** : un code minimal, qui choisit seulement quel view model un panneau affiche

![Chaîne de données : état du gameplay, view model et convertisseurs alimentent le panneau UXML ; en dessous, FocusController et presenter qui change la source du panneau](./_media/cowork-madness/fr/ui-binding.svg)

Les données circulent de gauche à droite par les bindings. Le seul code impératif est le presenter qui change la source de données du panneau.

Un même view model peut alimenter plusieurs vues. La fiche d'un coworker, la bulle au-dessus de sa tête et sa ligne dans la liste des occupants d'une machine se lient toutes à `CoworkerViewModel`. Ajouter une vue ne demande aucun code : on la construit dans UI Builder et on y déclare ses bindings.

![Un view model, plusieurs vues : CoworkerViewModel alimente NpcCard, Coworker_Overhead et MachineRow ; ActionnablePlaceViewModel alimente MachineCard, Place_Overhead et les indicateurs](./_media/cowork-madness/fr/ui-viewmodel-views.svg)
<p class="img-caption">Les vues déclarent leurs bindings ; le view model ne les connaît pas et ne change jamais quand on en ajoute une.</p>

## Le view model

Un view model est un `MonoBehaviour` posé à côté de ce qu'il décrit. Il implémente `INotifyBindablePropertyChanged` et expose des propriétés `[CreateProperty]` prêtes à afficher : une phrase, un libellé, un ratio entre 0 et 1.

![Trajet de la progression : TimeBasedStrategy.Progress, QueueCandidate.ActionProgress, CoworkerViewModel.ProcessRatio, binding UI Builder avec convertisseurs Ratio, largeur de la barre action-fill de la NpcCard](./_media/cowork-madness/fr/ui-progress-flow.svg)
<p class="img-caption">Exemple : la progression d'une action traverse trois classes avant de devenir la largeur d'une barre.</p>

Le view model « cuisine » ses valeurs dans une coroutine toutes les 0,1 s plutôt qu'à chaque frame. Il lit le NavMeshAgent, le candidat de file et le lieu pour savoir si le coworker est *en déplacement*, *en attente* ou *en traitement*, et ne notifie le statut que s'il a changé.

Trois classes suivent ce modèle : `CoworkerViewModel`, `ActionnablePlaceViewModel` (occupation, usure, réparation, pénalités) et `ClockRunner`, qui expose `FormatedTime` pour l'horloge murale.

## Les bindings dans UI Builder

Les bindings se posent dans UI Builder, sans écrire de code. On sélectionne un élément, on choisit la propriété à lier, puis le chemin dans le view model : le titre d'une fiche lit `Name` sur `CoworkerViewModel`. Une fois le type de la source de données renseigné, UI Builder liste lui-même les propriétés disponibles.

Un même champ peut alimenter plusieurs propriétés. La jauge de moral lie le seul float `MoraleRatio` à sa largeur et à sa couleur de fond, en passant par le même groupe de convertisseurs `Ratio`.

## Les groupes de convertisseurs

Un convertisseur adapte une valeur d'un type vers un ou plusieurs autres : ici, un float entre 0 et 1 devient une couleur, une largeur ou un texte. Il ne s'attache pas à une propriété précise. On l'écrit une fois, et toutes les propriétés qui en ont besoin le réutilisent : un seul code, trois sorties, autant de barres qu'on veut.

![Un seul code de conversion : le view model fournit un float, le groupe Ratio le convertit en couleur, en largeur ou en texte, et ces sorties alimentent n barres](./_media/cowork-madness/fr/ui-converter-group.svg)
<p class="img-caption">Le groupe <code>Ratio</code> est écrit une fois et sert toutes les barres de l'interface.</p>

`GenericConverters` enregistre cinq groupes nommés : `Ratio`, `Enabled`, `EnabledBg`, `DisplayStyle` et `Visibility`. Un groupe peut contenir plusieurs convertisseurs pour le même type source ; UI Toolkit choisit celui dont la sortie correspond à la propriété liée.

```csharp
var ratio = new ConverterGroup("Ratio");
ratio.AddConverter((ref float v) =>
    new StyleColor(Color.Lerp(MyColors.Text, MyColors.Danger, Mathf.Clamp01(v))));
ratio.AddConverter((ref float v) =>
    new StyleLength(new Length(Mathf.Clamp(100f * v, 0f, 100f), LengthUnit.Percent)));
ratio.AddConverter((ref float v) => Mathf.RoundToInt(v).ToString());
ConverterGroups.RegisterConverterGroup(ratio);
```

L'enregistrement se fait dans un constructeur statique, déclenché deux fois : par `[RuntimeInitializeOnLoadMethod(BeforeSceneLoad)]` en play mode et par `[InitializeOnLoadMethod]` dans l'éditeur. Les groupes apparaissent ainsi aussi dans la liste des convertisseurs d'UI Builder. `Ratio` est utilisé par 13 bindings.

## Le presenter

Les presenters sont le seul code qui touche l'UI. Ils écoutent le channel de focus et changent le `dataSource` du panneau ; les bindings font le reste.

```csharp
private void SetFocusable(Focusable focusable)
{
    if (focusable.TryGetComponent(out CoworkerViewModel vm))
        _workerCardPanel.dataSource = vm;
}
```

Les listes suivent la même idée. La fiche d'un lieu lie son `ListView.itemsSource` aux `Occupants` du view model (une `IList` de `CoworkerViewModel`), et le template de ligne utilise `binding-source-selection-mode="AutoAssign"` : chaque ligne se lie à son coworker.

```csharp
occupancyList?.SetBinding("itemsSource", new DataBinding
{
    dataSourcePath = new PropertyPath("Occupants"),
    bindingMode = BindingMode.ToTarget
});
```

## À retenir

Le view model porte les textes et les calculs, UI Builder porte la mise en page et les bindings, les convertisseurs portent la traduction en styles. Changer l'apparence du moral ne touche jamais au code de gameplay.

## Sources

- [Model–view–presenter](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93presenter), Wikipédia
- [Model–view–viewmodel](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93viewmodel), Wikipédia
- Unity, [*Level up your code with design patterns and SOLID*](https://unity.com/resources/design-patterns-solid-ebook), édition Unity 6 : chapitres « Model View Presenter (MVP) » (p. 102) et « MVVM in Unity 6 », dont « Data binding: UI Builder » (p. 111-117)

*Précédent : [les event channels partagés par le C# et les graphes](/posts/cowork-madness-event-channels/). Suite : [l'IA des coworkers](/posts/cowork-madness-coworker-ai/).*
