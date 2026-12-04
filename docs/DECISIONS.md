# Décisions

Les décisions sont datées. En cas de conflit avec les deux documents de référence ou avec une
décision plus ancienne, la plus récente prime.

## 4 décembre 2026

### Organisation

- Le prototype est développé dans ce dépôt par Flo et Claude. Flo joue les portes de chaque jalon.
- Le monde est réécrit en TypeScript selon la section 4 du document de démarrage, plutôt que repris
  de l'ancienne clairière. Choix par défaut, à confirmer par Flo.

### Cerveau

- **Envies.** Quatre sources : un catalogue de naissance d'une centaine d'envies, tiré des
  répertoires de comportements animaux et écrit en effets recherchés ; des envies nées du vécu dès J1
  (refaire, éviter, varier un effet vécu ou vu) ; des combinaisons d'effets pendant le sommeil à J2 ;
  une création pure par programme, plus tard.
- **Volonté.** Version complète dès J1 : la Müne tient des croyances incertaines sur ce qu'elle ne
  voit pas et agit aussi pour lever le doute. La version simple (valeur, curiosité, coût) reste en repli.
- **Stabilité.** Un plaisir répété s'essouffle (lassitude, contrecoup). Une peur ne s'efface pas :
  un nouvel apprentissage la recouvre, et elle peut ressurgir après une longue absence.
- **Génome.** Plusieurs centaines de variables tirées à la naissance. Fondateurs choisis parmi de
  nombreux tirages pour être viables et très différents. Un petit reçoit le mélange de ses deux
  parents et une petite mutation. Le réseau liquide donne le « comment » du caractère, les
  préférences le « quoi ».
- **Transmission.** Chaque Müne a son alphabet intérieur : seul le comportement perçu passe de
  l'une à l'autre, et l'observatrice le recode à sa manière. Aucun vecteur n'est copié. Cette
  décision corrige la section 7 du dossier.
- **Temps musical.** Les événements portent un instant à la milliseconde, plus fin que le pas de
  simulation de 100 ms.

### Jalons et essais

- **J1 par étapes.** Toutes les pistes restent dans J1, branchées une à une sur le cerveau témoin,
  dans la scène des deux coques : vecteurs et volonté, puis réseau liquide, puis oscillateurs et
  espace de travail.
- **Essais à l'aveugle.** Le pelage est masqué en plus des noms.
- **Porte de J3.** La transmission se juge sur deux variantes aussi efficaces l'une que l'autre
  (deux rythmes), pour écarter la redécouverte.
- **Moments remarquables.** On mesure leur nombre par visite de dix minutes, avec un seuil à
  atteindre avant J4.
- **Grille du vivant.** Les conduites sont comparées à celles d'un jeune animal : budget de temps,
  courbes d'habituation, jeu seulement quand les besoins sont comblés, hésitation devant un conflit
  entre attirance et crainte. Le ressenti de Flo reste le verdict final.
- **Absence.** Le coût d'un pas est mesuré à J0. Le plafond d'absence et le pas grossier hors écran
  sont fixés d'après cette mesure. Sept jours ralentis d'un facteur cinq représentent 1,2 million de pas.

### Graphisme

- Vue de trois quarts, pour que les yeux et les antennes restent lisibles.
- Silhouette : corps crème en forme de haricot, deux antennes à boule orange, grands yeux, bras à
  mains, jambes courtes. Voir `docs/references/idee-design-munes-1.png`.
- Références : Pikmin 4 pour l'échelle, Yoshi's Crafted World pour des matières lisibles (sans
  l'aspect carton), The Last Guardian pour le jeu d'acteur de la créature.
- Le style final se choisit entre trois rendus (matière feutrée, peinture, facettes). En attendant,
  le prototype utilise des formes simples animées par le code.

### Décisions encore ouvertes

- Le style graphique parmi les trois rendus.
- La direction sonore : percussions naturelles ou synthétiques, babil mignon ou étrange.
- Modèle de langue local seul, ou API pour la réflexion nocturne.
