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

### Choix de Flo, 4 décembre après-midi

- **Style graphique : les facettes** (rendu de droite de l'image de référence). Formes simples
  animées par le code. Le choix entre 2D et 3D se fait à J1.
- **Son : percussions naturelles, babil mignon.**
- **Modèle de langue : le meilleur rendu pour un coût faible.** Local pour dire et comprendre
  (fréquent, sans délai, gratuit). Petit modèle par API pour la réflexion nocturne, avec un plafond
  de dépense quotidien codé en dur. Les deux sont comparés à l'aveugle à J2, sur les mêmes entrées.

### Choix de Flo, 4 décembre en fin d'après-midi

- **Réflexion nocturne par Sonnet**, via l'API. Un plafond de dépense quotidien reste codé en dur,
  avec repli sur le modèle local s'il est atteint.
- **La qualité du cerveau passe avant le coût de calcul.** Le temps de rattrapage d'une absence
  n'est pas un problème tant qu'il ne se voit pas. Quatre moyens, à combiner :
  1. un pas grossier hors écran, et le sommeil calculé d'un coup ;
  2. le calcul d'avance : tant que le jeu est ouvert, un second fil simule l'avenir sans joueur à
     partir de son dernier geste et garde des points de reprise ;
  3. une scène d'arrivée de quelques secondes (la clairière au réveil) pendant laquelle le reste se calcule ;
  4. un plafond d'absence fixé d'après les mesures.
- **Regard critique demandé par Flo.** Ne pas valider ce qui ne va pas. Chaque lot est jugé sur la
  grille du vivant et ses défauts sont écrits.

### Choix de Flo, 4 décembre au soir

- **Besoin de présence.** Une Müne seule peut en manquer, ce qui la pousse à appeler, communiquer
  ou jouer. L'habitude atténue ce manque, et chaque Müne est différente : certaines demandent plus
  d'attention que d'autres. Modèle retenu dans le corps : un trait de naissance (`attention`), une
  habitude (`accoutumance`) qui s'installe en trois jours environ, plafonnée selon le trait, et que
  dix minutes de présence défont de moitié.
- **Rattrapage de l'absence : choix laissé à Claude.** Ordre retenu : d'abord le pas grossier hors
  écran et la scène d'arrivée, qui ne touchent pas au jeu en direct. Le calcul d'avance n'est
  ajouté que si les mesures du cerveau complet le rendent nécessaire.

### Ajout au document de démarrage

- Un treizième geste primitif, `soulager`, absent de la liste d'origine : sans lui, vessie et
  intestin n'avaient aucune issue.

### Décisions encore ouvertes

- 2D ou 3D pour le rendu en facettes, à trancher à J1.
- Le montant du plafond quotidien de dépense pour l'API (proposition : 0,10 € par jour).
