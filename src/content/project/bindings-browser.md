---
title: UI Toolkit Bindings Browser
description: "Fenêtre d'éditeur Unity qui liste tous les data bindings déclarés en UXML et dit lesquels fonctionnent vraiment — avant d'appuyer sur Play."
hook: |-
  Vous aimez UI Toolkit ? Vous aimez les bindings C# ? Mais vous n'aimez pas passer du temps à chercher où est quoi ?
  Moi non plus.
publishDate: 2026-11-29
stack: ["Unity 6", "C#", "UI Toolkit", "GitHub Actions"]
tags: ["unity", "ui toolkit", "outil", "éditeur"]
gallery:
  - {
      type: image,
      src: ./_media/bindings-browser/window.png,
      alt: "La fenêtre Bindings Browser : une ligne par binding, avec son statut, le document, l'élément, la propriété cible, la propriété source, le convertisseur et le chemin",
      caption: "Les 21 bindings de la scène de démo, un statut par ligne.",
    }
  - {
      type: image,
      src: ./_media/bindings-browser/class-structure.svg,
      alt: "Schéma des classes : la fenêtre appelle le scanner, qui s'appuie sur le parseur, le validateur et trois résolveurs",
      caption: "Les trois namespaces autour du scanner.",
    }
  - {
      type: image,
      src: ./_media/bindings-browser/scan-sequence.svg,
      alt: "Séquence du scan : trouver les .uxml, parser, parcourir l'arbre, vérification statique, vérification de la source, récursion dans les templates",
      caption: "D'un fichier .uxml à une ligne triée.",
    }
repoUrl: "https://github.com/StudioAlbert/UIToolkitBidingControlWindow"
docsUrl: "https://github.com/StudioAlbert/UIToolkitBidingControlWindow/blob/main/docs/technical-overview.md"
featured: true
---

UI Toolkit résout les bindings UXML **à l'exécution**. Renommer une propriété ne casse pas la
compilation : ça produit un label qui cesse silencieusement de se mettre à jour. Cette fenêtre lit
chaque fichier UXML du projet, résout chaque binding contre les vrais types, et rend un verdict
avant qu'on appuie sur Play.

## Quatre verdicts

<div class="verdicts">
  <div class="verdict v-functional"><span>Functional</span><span>Cible, source, chemin et groupe de convertisseurs résolvent tous.</span></div>
  <div class="verdict v-warning"><span>Warning</span><span>Ça marche, avec une réserve : un groupe de convertisseurs jamais enregistré, <code>TwoWay</code> sur un membre en lecture seule.</span></div>
  <div class="verdict v-unverified"><span>Unverified</span><span>Aucun <code>data-source-type</code> au-dessus du binding : la source vient du C#, rien n'est vérifiable.</span></div>
  <div class="verdict v-broken"><span>Broken</span><span>Ne peut pas fonctionner tel qu'écrit. La ligne porte un bouton Delete qui retire le binding du UXML.</span></div>
</div>

<style>
  .verdicts {
    --v-functional: #2f7a4f;
    --v-warning: #9a6612;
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

## Ce qui est vérifié

Le chemin est parcouru morceau par morceau selon les règles d'Unity.Properties :

- les champs publics ou `[SerializeField]` ;
- les propriétés portant `[CreateProperty]` ;
- moins tout ce que marque `[DontCreateProperty]`.

Une faute de frappe donne un « did you mean » construit sur la vraie liste des membres.

Les conversions sont vérifiées elles aussi, dans la mesure du possible : un groupe de
convertisseurs qui n'existe nulle part rend la ligne *Broken*, un groupe construit dans le code
mais jamais passé à `ConverterGroups.RegisterConverterGroup` la rend *Warning* — il sera ignoré en
silence à l'exécution. Ce que l'outil ne fait pas, c'est inspecter le contenu d'un groupe : quels
types il convertit réellement n'est pas vérifié.

Les templates sont suivis à travers `<ui:Instance>`, donc les bindings d'un template sont validés
contre la source que son hôte fournit — et restent rapportés une seule fois, sous le document le
plus profond.

## Prouvé contre une fixture

Le dépôt embarque une scène de démo construite pour que les quatre verdicts coexistent :
**13 functional, 2 warnings, 2 unverified, 4 broken**, 21 bindings. **C'est un test de régression
qu'on lit avec les yeux.**

Renommer `Temperature` en `Temperatures` dans la source de données — un caractère — a fait passer
les compteurs à *Broken 10 / Warning 1 / Functional 8* au scan suivant. Rien d'autre dans le
projet ne s'en est plaint.

La scène sert aussi à voir les bindings travailler : on édite la source dans l'Inspector pendant
le Play, et chaque champ, pastille et barre du panneau suit.

![Édition de la source dans l'Inspector pendant que le panneau suit](/projects/bindings-browser/demo-scene.gif)

## Installation

Le dépôt produit à chaque tag un paquet UPM en artefact de CI, attaché à la release. On télécharge
le `.tgz`, puis `Window ▸ Package Manager ▸ + ▸ Install package from tarball`. L'assembly est
Editor-only et non auto-référencée : rien ne part dans les builds.

## Notes techniques

- Le scan lit le **texte** des UXML, pas les assets importés : un binding est trouvé même si le
  document ne compile pas.
- Les groupes de convertisseurs sont cherchés parmi ceux réellement enregistrés dans l'éditeur,
  pas parmi ceux écrits dans le code.
- Les colonnes sont cliquables : document et élément ouvrent UI Builder, la propriété source et le
  convertisseur ouvrent l'IDE sur la déclaration.
- Outil écrit en pilotant l'éditeur Unity depuis la CLI : évaluation de C# contre le domaine
  vivant, entrée en Play mode, relecture des styles résolus et du texte des labels.
