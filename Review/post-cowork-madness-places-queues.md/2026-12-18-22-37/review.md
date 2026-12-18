# Review – Cowork Madness 4/4 — lieux, files et objectifs : modéliser un espace de coworking | Sebastien Albert

- Review : 2026-12-18-22-37
- Page : http://localhost:3001/posts/cowork-madness-places-queues
- Fichier : src/content/post/cowork-madness-places-queues.md
- Commentaires : 15 (3 ouverts)

## #1 · résolu

placer ici la captute video
legende : scene de test unitaire pour le comportemnet autour des places de travail

![viewport](c01-viewport.png)
![zone](c01-zone.png)

- **Studio Albert** (2026-12-18T23:16) : Vidéo compressée (260 Ko, muette, en boucle, aperçu .webp) dans public/videos/9-places-test.mp4, placée à la fin de l'intro avec la légende demandée (FR + EN).

## #2 · résolu

petit chapitre de game play
[Trouver titre]
Cette feature est centrale, car elle deétermine tous les endroits utilisés par les coworkers.
Ils devaient pouvoir "utiliser" les nachines ;
Mais aussi faire la queue ou echouer si la machine est en panne.
C'est le coeur du reacteur du moral des coworkers.

![viewport](c02-viewport.png)
![zone](c02-zone.png)

- **Studio Albert** (2026-12-18T23:16) : Nouveau chapitre « Métro, boulot, dodo » (EN « Commute, work, sleep ») juste après l'intro, avec ce texte remis au propre.

## #3 · résolu

Nouveau paragraphe

Attendre
Si la place est occuèée, les utilisateurs repartent decus.
[Descriptif technique]

![viewport](c03-viewport.png)
![zone](c03-zone.png)

- **Studio Albert** (2026-12-18T23:16) : Nouveau chapitre « Attendre » : explication gameplay (place occupée = le coworker repart déçu), schéma bas places-attendre.svg et détails techniques (Ready, patience, hors service).

## #4 · résolu

Sur : `div.expressive-code:nth-of-type(4) > figure.frame > pre > code`

supprimer

![element](c04-element.png)
![viewport](c04-viewport.png)

- **Studio Albert** (2026-12-18T23:16) : Bloc AdvanceQueue supprimé ; son rôle est résumé en puce dans « Distribuer les places ».

## #5 · résolu

Sur : `div.expressive-code:nth-of-type(2) > figure.frame > pre > code`

supprime

![element](c05-element.png)
![viewport](c05-viewport.png)

- **Studio Albert** (2026-12-18T23:16) : Bloc GetBestPlaceOfType supprimé ; le paragraphe « Choisir un lieu » le décrit en texte.

## #6 · résolu

faire schéma décrivant les différentes situations, 1 / 1, 1 / n, etc...

![viewport](c06-viewport.png)
![zone](c06-zone.png)

- **Studio Albert** (2026-12-18T23:16) : Schéma places-dispositions.svg (FR + EN) : sans file, un pour un, plusieurs pour un, plusieurs pour plusieurs, dans « Distribuer les places ».

## #7 · résolu

supprimer tou les snippets de code

![viewport](c07-viewport.png)

- **Studio Albert** (2026-12-18T23:16) : Les 4 blocs de code sont supprimés (GetBestPlaceOfType, les deux collections, AdvanceQueue, CreateProcess) ; les phrases qui les annonçaient sont reformulées.

## #8 · résolu

Sur : `#un-seul-composant-de-lieu-configuré-par-la-donnée`

repere

![element](c08-element.png)
![viewport](c08-viewport.png)

- **Studio Albert** (2026-12-18T23:16) : L'intro s'arrête à ce repère ; la note est reconstruite selon le nouveau plan (Travailler, Attendre, Distribuer les places, Choisir un lieu, Le workflow, À retenir). L'ancienne section est répartie dans ces chapitres.

## #9 · résolu

Sur : `article.post-article > ul:nth-of-type(1) > li:nth-of-type(1)`

> Type d’objectif : Work, Break ou Idle ; correspond à l’objectif du coworker

deplacer ce bullet point dans le paragraphe

Dessins : 1

![element](c09-element.png)
![viewport](c09-viewport.png)

- **Studio Albert** (2026-12-18T23:16) : « Work, Break ou Idle » est passé dans la phrase sur le GoalType de l'intro.

## #10 · résolu

Sur : `article.post-article`

> Choisir un lieu
> Les lieux s’inscrivent auprès de l’ActionnablePlaceProvider de leur parent quand ils sont activés. Le fournisseur garde les lieux du type demandé qui sont prêts, conserve le meilleur rang de qualité, et en tire un au hasard.
> 
> public ActionnablePlace GetBestPlaceOfType(Vector3 positionFrom, GoalType type)
> {
>     var availablePlaces = _allPlaces.FindAll(p => p.Type == type && p.Ready);
>     if (availablePlaces.Count == 0) return _defaultPlace ? _defaultPlace : null;
> 
>     var maxQuality = availablePlaces.Max(p => p.Quality);
>     var top = availablePlaces.Where(p => p.Quality == maxQuality).ToList();
>     return top[Random.Range(0, top.Count)];
> }
> 
> Le lieu par défaut récupère les coworkers quand rien n’est libre : un open space plein ne laisse jamais le graphe sans cible.

garder ce paragraphe

![element](c10-element.png)
![viewport](c10-viewport.png)

- **Studio Albert** (2026-12-18T23:16) : Paragraphe « Choisir un lieu » gardé sans le code, avec le rang de qualité (Bronze à Diamant) et la phrase sur le lieu par défaut.

## #11 · résolu

Sur : `p:nth-of-type(13)`

> Chaque seconde d’utilisation fait baisser la maintenance de la machine. Sous le seuil de dégradation, le lieu multiplie le temps de traitement et retire une pénalité de moral de sa récompense ; à zéro, il est hors service et l’IA abandonne. Le joueur le répare contre de l’argent, ce qui remet la valeur au maximum.

garder ces éléments comme contenu du chapitre 1 du nouveau plan

![element](c11-element.png)
![viewport](c11-viewport.png)

- **Studio Albert** (2026-12-18T23:16) : Paragraphe sur l'usure et la réparation gardé dans le chapitre « Travailler », avec le schéma places-travailler.svg.

## #12 · résolu

Sur : `article.post-article`

> Vérifier la file de l’extérieur
> QueueProbe se place à côté d’une file et vérifie ses invariants dans LateUpdate, après l’exécution des graphes. Il ne lit que l’état public, ce qui lui a permis de traverser la réécriture de la file sans changement.
> 
> Chaque candidat inscrit occupe un point
> Deux candidats ne partagent jamais un point
> Un point est occupé si et seulement si un candidat s’y trouve
> Chaque violation distincte n’est loggée qu’une fois : une file cassée donne une erreur claire plutôt qu’un déluge.

supprimer la probe n'a jamais servie

![element](c12-element.png)
![viewport](c12-viewport.png)

- **Studio Albert** (2026-12-18T23:16) : Section QueueProbe supprimée, ainsi que sa mention dans « À retenir » et dans la description.

## #13 · ouvert

Sur : `p:nth-of-type(3)`

> Le GoalType qu’ils servent (Work, Break ou Idle) fait le lien entre ce que veut un coworker et l’endroit où il peut l’obtenir.

Déplacer dans chapitre choix de la machine

![element](c13-element.png)
![viewport](c13-viewport.png)


## #14 · ouvert

Sur : `p:nth-of-type(8)`

aller a la ligne sur la fleche

Dessins : 1

![element](c14-element.png)
![viewport](c14-viewport.png)


## #15 · ouvert

Sur : `p:nth-of-type(11)`

> Le projet a eu quatre gestionnaires de file presque identiques, un par disposition. Il n’en reste qu’un, QueueManager, dont la disposition vient de ses listes de points.

enleve le passage sur "avant"
reformule

![element](c15-element.png)
![viewport](c15-viewport.png)

