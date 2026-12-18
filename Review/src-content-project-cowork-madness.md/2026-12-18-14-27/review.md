# Review – cowork-madness.md

- Review : 2026-12-18-14-27
- Page : http://localhost:3001/projects/cowork-madness
- Fichier : src/content/project/cowork-madness.md
- Commentaires : 10 (3 ouverts)

## #6 · résolu

this card go here

Dessins : 4

![viewport](c06-viewport.png)
![zone](c06-zone.png)

- **Studio Albert** (2026-12-18T14:45) : Les cartes itch.io (demoUrl en itch.io/embed) s'affichent maintenant sous l'accroche, pleine largeur, sur toutes les pages projet. Les autres démos (widgets) restent à leur place.

## #7 · résolu

the text goes below
the red rectangle is removed

Dessins : 4

![viewport](c07-viewport.png)
![zone](c07-zone.png)

- **Studio Albert** (2026-12-18T14:45) : Le premier paragraphe est remplacé par le texte de la description (FR et EN). Reste ouvert : la description s'affiche encore aussi dans l'en-tête, sous la carte. La retirer de l'en-tête vaudrait pour toutes les pages projet : à confirmer.
- **Studio Albert** (2026-12-18T14:55) : Nouveau champ showDescription (défaut true) : il vaut false sur Cowork Madness (FR et EN), donc la description n'est plus affichée dans l'en-tête. Elle n'apparaît plus qu'une fois, comme premier paragraphe. Les autres pages projet gardent leur description en tête.

## #8 · résolu

this topics go green
update every project page

![viewport](c08-viewport.png)
![zone](c08-zone.png)

- **Studio Albert** (2026-12-18T14:31) : as all itch cards, make a rule
- **Studio Albert** (2026-12-18T14:45) : La ligne stack passe en vert accent (couleur du thème, sans opacité) dans le gabarit : règle commune à toutes les pages projet.

## #9 · résolu

Sur : `ol`

> Les event channels partagés entre code et graphes
> Le data binding runtime d’UI Toolkit
> L’IA des coworkers
> Lieux, files et objectifs

this is a list , add bullets

![element](c09-element.png)
![viewport](c09-viewport.png)

- **Studio Albert** (2026-12-18T14:45) : En attente : la règle toucherait les listes du corps de toutes les pages projet (FR et EN), où puces et numéros sont aujourd'hui masqués. Pas les billets de blog ni l'accueil.
- **Studio Albert** (2026-12-18T15:05) : Puces et numéros rétablis dans le gabarit ProjectPage.astro (.body ul : disc, .body ol : decimal, retrait 1,4em) : règle commune à toutes les pages projet. Les pages impactées (FR et EN) sont listées pour un fil de review séparé.

## #10 · résolu

Sur : `p:nth-of-type(7)`

> Jouable dans le navigateur sur itch.io.

remove

![element](c10-element.png)
![viewport](c10-viewport.png)

- **Studio Albert** (2026-12-18T14:45) : En attente de feu vert : supprimer la ligne « Jouable dans le navigateur sur itch.io » (FR et EN).
- **Studio Albert** (2026-12-18T15:05) : Ligne « Jouable dans le navigateur sur itch.io » supprimée (FR), ainsi que « Play it in the browser on itch.io » (EN).

## #11 · résolu

Sur : `p.stack`

> Unity 6 · C# · UI Toolkit · Unity Behavior · WebGL · GitHub Actions

deplace

Dessins : 1

![element](c11-element.png)
![viewport](c11-viewport.png)

- **Studio Albert** (2026-12-18T15:25) : La stack remonte sous l'accroche, au-dessus de la carte itch. Dans le gabarit, la démo s'affiche maintenant après la stack sur toutes les pages projet (un seul bloc démo, itch ou widget).

## #12 · résolu

Sur : `div.body:nth-of-type(3)`

> Prototype Unity 6 de jeu de gestion : des coworkers autonomes font la queue, travaillent et usent les machines, et vous gardez l’open space en marche.
> 
> Le joueur, lui, s’occupe de la maintenance. Chaque utilisation use une machine ; une machine dégradée ralentit tout le monde et coûte du moral. Les réparations se paient avec l’argent que gagnent les coworkers : on arbitre entre argent et moral sur une journée de cinq minutes.

deplace

Dessins : 1

![element](c12-element.png)
![viewport](c12-viewport.png)

- **Studio Albert** (2026-12-18T15:25) : Les deux paragraphes d'intro remontent entre la carte et la galerie. Nouveau champ de frontmatter intro (paragraphes séparés par une ligne vide), affiché avant la galerie ; ils sont retirés du corps (FR et EN).
- **Studio Albert** (2026-12-18T15:35) : Pas de nouveau champ finalement : les deux paragraphes restent en tête du corps Markdown (FR et EN), et un marqueur <!-- gallery --> placé après eux met la galerie à cet endroit. Les pages sans marqueur gardent la galerie à sa place habituelle.

## #13 · ouvert

Sur : `ol`

> Les event channels partagés entre code et graphes
> Le data binding runtime d’UI Toolkit
> L’IA des coworkers
> Lieux, files et objectifs

ce ne sont pas des puces, mais des numeros

![element](c13-element.png)
![viewport](c13-viewport.png)

- **Studio Albert** (2026-12-18T15:06) : corrige
- **Studio Albert** (2026-12-18T15:07) : on ne voit pas que ce sont les liens
- **Studio Albert** (2026-12-18T15:25) : La liste des articles passe en puces (FR et EN). Les liens du corps sont soulignés en vert accent, sur toutes les pages projet, pour qu'on voie que ce sont des liens.
- **Studio Albert** (2026-12-18T15:44) : voir caputre jointe

## #14 · ouvert

ca ce sont des puces prendre en exemple

![viewport](c14-viewport.png)
![zone](c14-zone.png)

- **Studio Albert** (2026-12-18T15:25) : Pris en exemple : même style de puces pour la liste des articles.

## #15 · ouvert

mettre les lien phase avec cette capture

![viewport](c15-viewport.png)
![zone](c15-zone.png)
![référence](c15-ref1.png)

