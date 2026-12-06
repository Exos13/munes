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

## 4 décembre 2026 — J1a

- **Passage à J1 demandé par Flo** avant la porte de J0 : le jeu était trop simple, la créature trop
  statique, le rendu trop pauvre. La porte de J0 reste due.
- **Deux dimensions pour J1.** Dessin à facettes sur une toile, net à tout zoom. La 3D reste ouverte
  pour plus tard ; rien dans la simulation n'en dépend.
- **Plein écran, portrait et paysage.** La caméra suit la Müne. Trois vues et un zoom libre.
- **Le doigt est la main.** Appuyer sur un objet et glisser le déplace ; un tapotement bref le fait
  sonner ; appuyer sur la Müne la caresse ; deux doigts zooment.
- **Jour et nuit sur l'horloge réelle** : à chaque ouverture, l'heure du jeu rejoint celle du joueur.
- **Volonté : forme à un geste d'abord.** Le plan sur plusieurs gestes vient à l'étape suivante.
  C'est un écart avec « volonté complète dès J1 » : il est assumé pour montrer vite un cerveau qui
  apprend, et noté comme dette.
- **Instincts : des souvenirs peu sûrs**, qui pèsent comme trois expériences et se diluent. Aucun
  instinct n'est une règle.
- **Un besoin tombé à zéro pendant un geste ne dément pas ce qu'elle croyait** : sinon, boire sans
  soif lui apprendrait que boire ne sert à rien.
- **Pour un moment qui dure (repos, sommeil), seul ce qui s'améliore s'apprend** : la faim qui monte
  pendant qu'elle dort est le temps qui passe, pas un effet du sommeil.
- **Crainte et désagrément de lieu** : même mécanisme, deux forces. La peur s'apprend d'un coup ; se
  mouiller ne rebute que celles qui n'aiment pas l'eau. Les deux s'éteignent quand elle repasse sans mal.
- **Pas d'attribution tardive pour l'instant** : essayée, retirée, elle créait de fausses croyances.
- **L'ennui pèse comme un besoin** : se poser l'aggrave, explorer du neuf ou jouer le soulage. C'est
  lui qui la met en mouvement quand rien ne presse, et c'est le signal donné au joueur.
- **Journal allégé dans la page** : les 5 000 dernières entrées sont gardées, les numéros ne changent pas.
- **Absence** : rejouée au pas fin, plafonnée à six heures en attendant le pas grossier.
- **Essai à l'aveugle dans la page** : cerveau tiré au sort, notes et humeurs masquées.

Toujours ouvert : montant du plafond quotidien d'interface de langage (proposition 0,10 €).

## 4 décembre 2026, soir — J1b

- **L'ordre de J1 change** après l'essai de Flo : présence et relation d'abord (attention, éveil,
  allures, confiance envers la main), plan sur plusieurs gestes et réseau liquide ensuite.
- **Apprivoiser est le premier intérêt de jeu.** La confiance part du génome, monte par le calme, la
  nourriture donnée et la caresse acceptée, chute par la brusquerie.
- **La confiance est un nombre tenu par le cerveau**, pas un souvenir de la mémoire d'effets : choix
  de lisibilité, noté comme écart.
- **La main donne** : un objet qu'elle tient peut être pris ou mangé par la Müne.
- **La main montre** : ce qu'elle touche ou fait sonner devient intéressant un moment. Ce n'est pas
  encore l'imitation, prévue plus tard.
- **L'étiquette de ce qu'elle fait quitte l'écran de jeu** et va dans le panneau : la lire faisait
  voir un programme. L'écran garde son humeur et sa relation au joueur.
- **Glisser sur le sol promène la vue** ; la main reste posée où le doigt a touché.

## 4 décembre 2026, fin de soirée — boucle de jeu : outils et imitation

Discussion de conception, sans code. Crainte de Flo : que le jeu repose sur l'intellect (observer,
comprendre) plus que sur le plaisir des actions et des boucles, et que « Tamagotchi amélioré puis
gestion » ne suffise pas à plaire, la progression étant plus lente que dans Les Fouloïdes.

### Choix de Flo

- **Plusieurs outils et plusieurs verbes**, comme dans Les Fouloïdes : couper, miner, donner des
  objets, etc. Pas un verbe unique.
- **Le cerveau reste le cœur du jeu et sert aussi de multiplicateur** : c'est lui qui fait qu'une
  même action ne donne pas deux fois le même résultat.
- **La main peut blesser ou tuer une Müne**, par inadvertance (un coup d'outil mal placé) comme par
  volonté. Ce n'est pas un verbe du jeu, c'est une conséquence possible des outils, et le cerveau
  des autres Münes doit en tenir compte.

### Règle retenue (proposée par Claude, acceptée par Flo)

- **Chaque outil est une question posée au cerveau.** Un outil qui n'agit que sur le décor, sans
  réaction distincte d'une Müne à l'autre, n'entre pas dans le jeu.
- **La boucle en cinq temps**, qui relie le geste rapide à la progression lente :
  1. le joueur fait (plaisir immédiat du geste) ;
  2. la Müne regarde et réagit selon son âme, son humeur, son vécu ;
  3. elle imite, mal, à sa manière ;
  4. elle le fait seule, y compris pendant l'absence, ce qui laisse une trace à lire au retour ;
  5. le joueur reçoit un nouvel outil, et la boucle repart un cran plus haut.
- **Les outils du joueur deviennent ceux des Münes.** C'est le passage du soin à la gestion : de
  « je fais » à « elles font, je fournis et j'oriente ». Les outils gardent la même grammaire de
  geste du début à la fin (toucher, glisser, tenir).

### Propositions de Claude, à confirmer par Flo

- **Trois outils pour commencer** : donner (déjà en place), couper, lancer. Miner et les suivants
  viennent comme récompenses du temps 5.
- **Essai du jouet** : chaque nouvel outil est d'abord joué deux minutes sur le cerveau témoin. Si
  le geste n'est pas plaisant sans le cerveau vivant, on le refait avant de le brancher.
- **Ordre de la suite de J1** : couper et lancer, puis l'imitation d'un geste de la main, avant le
  plan sur plusieurs gestes. Le plan sert surtout le temps 4 ; l'imitation donne au joueur un rôle
  que lui seul remplit.

### Choix de Flo sur la blessure, le même soir

- **La gravité dépend du danger de l'outil** : une blessure plus ou moins grave, ou la mort pour
  les outils les plus dangereux.
- **On commence par la blessure seule**, plus ou moins grave. La mort par la main vient plus tard.
- **Une blessure se soigne.** Conséquence tirée par Claude, à confirmer : soigner devient un geste
  du joueur, donc une question posée au cerveau comme les autres (se laisse-t-elle approcher et
  toucher quand elle a mal, selon sa confiance ?).

### Encore ouvert

- Quand la mort arrivera : définitive ou non ?
- Comment on soigne (un objet à appliquer, un geste, du repos) et ce qu'une blessure non soignée devient.
- Ce que retient une Müne témoin (peur de l'outil, de la main, du lieu) et pour combien de temps.
  La décision « une peur ne s'efface pas, un nouvel apprentissage la recouvre » s'applique.
- Garde-fou contre le coup involontaire au doigt sur un petit écran, sans retirer le risque.

## 4 décembre 2026, nuit — J1c

- **Le monde doit poser des problèmes.** Les fruits ne tombent plus tout seuls : il faut secouer le
  buisson, et un outil long et rigide le fait bien mieux que les mains. Une Müne seule doit pouvoir
  se nourrir sans outil, mal : la détresse n'est pas un ressort de jeu.
- **Le joueur peut secouer le buisson** : c'est sa façon de nourrir et de montrer.
- **Le plan regarde trois gestes d'avance au plus**, sur des valeurs apprises, par deux
  enchaînements écrits (ce qu'un geste fait apparaître ; ce qu'une chose en main permettra au buisson).
  Écart assumé avec un planificateur général.
- **Un geste peut être retenu pour ce qu'il fait apparaître**, pas seulement pour ce qu'il change en elle.
- **Le retour d'absence ne bloque jamais** : bouton présent d'emblée, six secondes au plus, le reste est sauté.


## 5 décembre 2026 — le monde qui s'étend, et le lot J1d

- **Piste expérimentale retenue par Flo : le monde qui s'étend.** Le désir d'une Müne pour une chose
  qu'elle ne peut pas encore employer (son exemple : les champignons) fait naître une nouvelle loi
  du monde : ramasser, puis manger, et ainsi de suite.
- **Forme retenue (proposée par Claude)** : pas de code réécrit en cours de jeu. Le monde est fait
  de lois en données ; la réflexion nocturne en propose une dans un format strict ; le jeu la
  vérifie, la simule, puis l'ajoute à cette partie. La loi est stockée dans la sauvegarde et jamais
  régénérée, pour garder le déterminisme. Interrupteur et repli sans API.
- **Le désir doit venir du cerveau**, mesuré et journalisé, pas inventé par le modèle de langue.
- **Tout ce qui a été discuté les 4 et 5 décembre forme un lot, J1d** : couper et lancer, blessure,
  soin, imitation, monde qui s'étend. Détail et synthèse dans `docs/LOT-J1d.md`.

## 5 décembre 2026, après-midi — les cinq preuves et le rôle du modèle de langue

Discussion de conception, sans code. Flo s'est demandé si une Müne pilotée par un modèle de langue
(type Sonnet, avec des constantes et une mémoire) ne ferait pas aussi bien ou mieux que le cerveau.

### Choix de Flo

- **Pas une créature pilotée par un modèle de langue** : cela existe déjà, et il ne veut pas
  ressembler à ce que font les autres. Son ambition : « en gros créer une conscience numérique ».
- **Le cerveau comble les manques du modèle de langue** ; c'est sa raison d'être.
- **L'essai à l'aveugle Müne pilotée par Sonnet contre Müne pilotée par le cerveau est écarté pour
  l'instant** (« pas encore »).
- **Les cinq preuves observables sont toutes gardées** : hésiter, être surprise, faire seule ce que
  personne n'a montré, demander de l'aide, diverger et rester reconnaissable.
- **L'hésitation d'abord**, sans en faire une conduite de toute la journée.
- **La demande d'aide est couplée à la parole**, pour qu'on comprenne ce qu'elle demande.
- **Le modèle de langue sert aussi la nuit**, en simulation, pendant qu'elle rêve.

### Règles retenues (proposées par Claude, acceptées par Flo)

- **Le modèle de langue est l'interprète du cerveau, pas le lien entre ses organes.** Il se branche
  sur l'espace de travail, traduit en mots ou en idées un état réellement mesuré, et n'est jamais
  dans la boucle du geste. Cela précise « modèle de langue limité à la voix et à la réflexion
  nocturne » sans le contredire.
- **Les cinq preuves remplacent le mot « conscience »** pour juger le cerveau.
- **Deux étapes en tête du lot J1d** : l'intention visible (regard avant le corps, distraction,
  hésitation, surprise), puis la demande d'aide. Le lot passe de cinq à sept étapes. Détail dans
  `docs/LOT-J1d.md`.

### Encore ouvert

- La parole de la demande d'aide dès J1d, ou la forme sans mots en attendant la voix de J2.
- La troisième question de la porte du lot (« quelqu'un en face de toi ? »), proposée par Claude.

### Choix de Flo, le même après-midi : Sonnet pour les phrases rares

- **Les phrases rares du jour sont écrites par Sonnet**, via l'API ; Flo a prévu la clé. Premier
  cas : la demande d'aide. Cela précise la décision du 4 décembre (« local pour dire et
  comprendre ») : le local garde la parole fréquente, la comparaison à l'aveugle de J2 reste due.
- Conséquences tirées par Claude, à confirmer : chaque appel est compté sous le plafond quotidien ;
  au-delà, ou sans réseau, elle babille. La clé n'entre ni dans le dépôt ni dans la page publiée.

Encore ouvert : où vit la clé (relais côté serveur, ou clé saisie dans la page pour les seuls
essais de Flo).

### Choix de Flo, 14 h

- **Plafond quotidien de dépense pour l'API : 0,10 €.**
- **L'espace de travail et les oscillateurs entrent dans l'étape 1 du lot J1d**, quitte à repousser
  couper et lancer : l'hésitation doit naître du cerveau, pas de deux notes proches.

## 5 décembre 2026, après-midi — étape 1 du lot J1d : espace de travail, oscillateurs

Choix faits par Claude en écrivant, à confirmer par Flo après avoir joué.

- **Espace de travail = concurrence entre les envies** (`src/cerveau/organes/espace.ts`). Les quatre
  meilleures envies ont chacune une activation qui monte selon ce qu'elles valent, retombe d'elle-même
  et se fait rabattre par les autres. La première au seuil devient ce qu'elle fait. Une envie qui
  domine passe en une demi-seconde ; deux envies à égalité se tiennent en respect plusieurs secondes.
  Le tirage d'un coup parmi les meilleures reste comme repli.
- **Elle n'hésite que si l'enjeu est là.** Quand rien ne compte vraiment, l'agitation est quadruplée
  et le hasard tranche vite. « Hésite » ne se dit et ne se joue que si la meilleure envie vaut quelque chose.
- **À demi décidée, elle fait déjà quelques pas** vers ce qui mène ; si la meneuse change, elle
  s'arrête et se retourne.
- **Endormie, elle ne délibère pas** : le choix se fait d'un coup, comme avant, pour ne pas la réveiller.
- **La surprise est une attente contredite**, pas une première fois : il faut qu'elle ait cru savoir.
  Elle se mesure contre ce qu'elle pouvait espérer vu son état. Trois cas : un geste connu qui donne
  autre chose, un échec là où elle se donnait plus de six chances sur dix, une chose disparue de
  l'endroit où elle allait la chercher. Le joueur peut donc la surprendre.
- **Une chose jamais vue l'arrête un instant** (« remarque quelque chose »), puis elle reprend ou change d'avis.
- **Oscillateurs** (`src/cerveau/organes/oscillateurs.ts`) : quatre horloges dont les périodes
  viennent de l'âme (souffle, attention, agitation, élan). L'attention remplace le « tous les vingt
  pas » pour remettre en question ce qu'elle fait ; le souffle et les petits gestes au repos suivent
  ses horloges à l'écran ; l'élan pèse un peu sur l'envie de se poser.
- **Interrupteurs** : `vivant-sans-espace`, `vivant-sans-oscillateurs`, cumulables. Les deux coupés,
  le cerveau donnait les mêmes journées qu'avant l'étape (vérifié sur deux âmes, 24 heures, avant
  les deux corrections ci-dessous, qui s'appliquent aussi au repli).
- **Deux corrections du cerveau d'avant**, faites parce qu'une âme sur huit environ restait affamée
  des heures une chose inutile en main :
  1. poser ce qu'elle tient a désormais une valeur quand cela ne fait pas tomber les fruits (« pour
     avoir les mains libres ») ; c'est un troisième enchaînement écrit du plan ;
  2. se lasser de frapper pour le plaisir ne la lasse plus de secouer le buisson.
- **Les hésitations ne vont ni au fil ni en bulle** : elles se lisent sur son corps et restent dans le carnet.
- **L'essai de l'outil se joue sur l'âme 3** au lieu de l'âme 6 : les journées ont changé, et l'idée
  d'aller chercher un outil ne vient toujours qu'à une âme sur douze en 24 heures, avant comme après.

## 5 décembre 2026, soir — la visite d'abord

Après dix minutes de jeu, Flo n'a vu aucun changement : il ne se passe pas grand-chose, elle a peur
de sa main, et lui retirer un fruit ne provoque rien. Mesure faite : pendant une visite, elle était
au repos plus de la moitié du temps.

### Choix de Flo

- **D'accord pour la proposition de Claude** : un essai de visite à passer avant de lui redonner la
  page ; sa présence la met en train ; un premier contact rapide ; une réaction à ce que sa main
  fait devant elle. « Le but est d'avoir un résultat proche de ce que j'attends. »
- **Pas de nouvel organe tant que la visite ne passe pas** (proposé par Claude, accepté).

### Choix faits par Claude en écrivant, à confirmer par Flo après avoir joué

- **La présence du joueur est une entrée du jeu** (`presence`), envoyée par la page dès qu'elle est
  visible et que rien ne la masque. Elle est journalisée et rejouable comme les autres entrées.
- **Elle le remarque quand il arrive** : elle lève les yeux vers lui ; confiante, elle lui fait
  fête. Une sieste de plein jour s'interrompt à son arrivée. La nuit, elle dort ; une caresse la réveille.
- **Sa présence la met en train**, pleinement pendant cinq minutes après son dernier geste, puis de
  moins en moins s'il ne fait que regarder : se poser l'attire moins, jouer, toucher, se promener
  l'attirent plus, elle se lasse moins de ce qu'elle connaît, ses repos sont plus courts, elle ne
  fait pas la sieste sauf vraie fatigue. Le repos se rattrape quand il n'est pas là.
- **Sa présence calme le manque de contact** sans le combler (plancher à 0,35) ; la tristesse se
  dissipe en quelques minutes au lieu d'un quart d'heure.
- **Près de la main, elle ne reste plus plantée** : une suite de petites conduites de une à trois
  secondes, tirées selon sa confiance et son humeur (observer, s'avancer d'un pas, tourner autour,
  renifler, lever les yeux vers lui, sautiller). La suite est tirée au sort, pas apprise.
- **La confiance se gagne en une à trois minutes de main calme** au lieu d'un quart d'heure, et la
  distance qu'elle garde est plus courte.
- **Ce qui l'effraie** : une main qui lui fonce dessus ou qui s'agite tout contre elle (moins de
  1,8 case). Plus une main simplement rapide à trois cases. La main qui saisit une chose ne
  l'effraie pas. Dans la page, sans rien tenir, la main suit le doigt à douze cases par seconde au plus.
- **La main lui prend ce qu'elle allait chercher** : elle s'arrête, regarde, puis réclame (un appel,
  les bras tendus vers la chose). Si on le lui rend dans la minute et demie, sa confiance monte et
  c'est noté au carnet.
- **Un moyen connu de faire tomber à manger est un remède, même s'il rate souvent.** C'était la vraie
  cause des famines : elle partait explorer des heures au lieu de réessayer.
- **Seuils de l'essai de visite** (`src/essais/visite.test.ts`), sur une Müne d'un jour, dix minutes :
  main posée, au repos moins de 35 %, jamais plus d'une minute de suite, une conduite tournée vers
  la main dans les deux minutes, plus de 15 % du temps pour le joueur, aucune minute sans rien de
  notable, peur moins de 10 % ; seulement regardée, au repos moins de 50 % et moins que sans lui.
- **L'essai de l'outil pose la situation** (faim, fruits là-haut, rien par terre) au lieu d'attendre
  que l'idée vienne seule : seule et bien nourrie, elle ne vient à aucune âme sur douze en un jour.

## 5 décembre 2026, nuit — le cœur du jeu : deux Münes, l'écho, l'encouragement

Demande de Flo (17 h 23 et 17 h 28) : relire le cahier des charges, avancer, donner plus de
possibilités. Les dix minutes de test jugent le cœur du jeu, pas le début de la progression.
L'écart relevé est dans `docs/ECART.md`.

- **La page s'ouvre sur le cœur du jeu.** Deux Münes d'âmes opposées (2718 et 2), trois jours de vie
  commune, deux visites par jour d'une main calme. La partie est fabriquée d'avance par
  `outils/coeur.ts` et livrée dans `src/donnees/coeur.json`, avec le carnet de ce qu'elles ont
  appris. Même script, même fichier. « Nouvelle Müne » reste dans le menu. Une partie à une seule
  Müne déjà gardée par le navigateur est mise de côté (clé `munes-j1-seule`) avant d'être remplacée.
- **Chaque Müne a un nom**, tiré de son âme (`nomDe`, dans le génome). La vue suit celle qu'on touche
  ou dont on touche le nom.
- **Une autre Müne est une compagnie.** La voir éveille un instinct : se tenir près d'elle apaise le
  manque de contact. Rien d'autre pour l'instant : ni jeu à deux, ni imitation.
- **Encourager.** Une caresse pendant un geste, ou dans les six secondes qui le suivent, attache du
  plaisir à ce geste, à proportion de sa confiance et de son goût pour la main. Elle le note
  (« se sent encouragée : … »), pour que le joueur sache ce qu'il a encouragé : c'est le défaut
  connu de Black & White, où l'on ne savait pas ce qu'on récompensait. Le repos et la simple
  compagnie ne s'encouragent pas. Le plaisir ajouté reste borné et passe par la même lassitude que
  le reste, pour qu'un geste encouragé ne prenne pas le pas sur manger ou dormir (défaut connu de
  Creatures 2).
- **Le jeu d'écho.** Elle voit la main frapper une chose (nouvelle perception `gesteMain`, donnée
  seulement si elle perçoit la main). Elle écoute tant que les coups se suivent, compte jusqu'à
  cinq, puis vient frapper la même chose autant de fois et lève les yeux vers la main. Elle n'y joue
  que si elle a confiance et que rien ne presse. La première fois dépend de sa curiosité ; ensuite,
  du plaisir qu'elle y a pris, que la caresse peut augmenter. Première version par le son seul :
  abandonnée, elle confondait les coups de l'autre Müne avec ceux de la main.
- **Un fruit resté deux heures à terre pourrit.** Sans cela, trois jours laissaient 280 fruits au sol.
- **Écartés de ce lot** : objets nouveaux, garnir et couvrir, couper et lancer, démonstration,
  mots. Ils demandent du dessin et des lois du monde ; ils viennent au lot suivant.

## 5 décembre 2026, 23 h — la balle et les premières fois

Retour de Flo sur le cœur du jeu (21 h 16) : il ne reconnaît pas les deux Münes sans leur nom, n'a
pas compris ce qu'était l'écho, et ne sait toujours pas quoi faire à part caresser et taper sur des
choses. Pas de but. Il veut leur construire des choses, les voir jouer à la balle, se battre avec un
bâton, de vrais moments de complicité.

- **Une chose à partager avant tout : la balle.** Nouvel objet. Elle roule quand on la pousse.
  Le joueur la lance en la lâchant d'un geste vif (entrée `lancer`), ou d'une pichenette.
- **Ce qu'elles en font.** Voir rouler une chose peut les lancer à sa poursuite, selon leur entrain,
  la présence de l'autre et leur lassitude. Arrivée dessus, elle tape dedans : vers l'autre Müne si
  elle sait où elle est, vers la main si elle lui fait confiance, sinon droit devant. Si c'est la
  main qui l'a lancée, elle peut la prendre et la rapporter, selon son goût de porter puis le plaisir
  qu'elle y a pris. Rapporter et renvoyer s'encouragent d'une caresse.
- **Elle rend la balle.** Si elle la tient et que la main s'approche à moins de deux cases et demie,
  elle vient la poser devant la main, puis ne la reprend pas pendant vingt secondes. Sans cela, celle
  qui aime porter gardait la balle et le jeu s'arrêtait.
- **Ces conduites sont écrites, comme l'écho.** Ce qui lui appartient : y aller ou non, taper ou
  rapporter, s'en lasser, y prendre goût.
- **Des buts pour le joueur : les premières fois.** Neuf lignes, « À vivre avec elles », dans le
  menu et sous une étoile de la fiche. Chacune dit comment s'y prendre et se coche quand la chose
  arrive vraiment sous ses yeux. C'est la première forme du carnet des premières fois du cahier des
  charges. Elles sont gardées par le navigateur et remises à zéro avec le départ « cœur du jeu ».
- **Deux propriétés de perception** : `gesteMain` peut valoir « lancer » ; un objet vu porte `roule`.
- **La balle ne ressemble pas à un fruit.** Première version : même raideur et même taille qu'un
  fruit. Ses échecs à la manger se reportaient sur « manger un fruit » (réussite crue 0,34 au lieu de
  0,96) et une Müne seule mourait presque de faim. La mémoire généralise par ressemblance : tout
  nouvel objet doit être éloigné de ce qui se mange, ou la mémoire doit apprendre à séparer.
- **Essayé puis retiré : l'affamée qui insiste** (plus d'essais comptés quand la faim monte, retour
  forcé au buisson au-dessus de 0,8). Ajouté sur un mauvais diagnostic de la famine ci-dessus ; il
  lui faisait secouer à mains nues au lieu d'aller chercher la branche, et cassait l'essai de l'outil.
- **Reportés** : le bâton à deux, garnir le nid, construire. Flo les a demandés ; ils viennent ensuite.

## 6 décembre 2026, nuit — le vécu prime, apprendre en regardant, se reconnaître, construire

Consigne de Flo (5 décembre, 23 h 31) : régler le défaut du cerveau ; il ne peut pas essayer le soir
parce qu'elles dorment ; avancer seul sur la suite, en gardant « cette intelligence naturelle ».

- **Le vécu prime sur la ressemblance.** Dans le rappel de la mémoire, quand elle a une trace de la
  chose même, les traces voisines sont retenues d'autant plus qu'elle l'a éprouvée (poids divisé par
  1 + 1,5 × le nombre d'expériences, six au plus ; un savoir de naissance compte pour trois). La
  ressemblance garde tout son rôle pour ce qu'elle n'a jamais essayé.
- **Avant d'y avoir joué, c'est sa curiosité qui décide** de répondre à l'écho, et son goût de porter
  qui décide de rapporter. La ressemblance avec d'autres gestes n'entre plus dans ce premier choix.
- **Apprendre en regardant l'autre.** Le monde montre à chaque Müne le geste que l'autre vient de
  réussir et sur quoi (`fait`, côté corps ; `geste` et `cible`, côté perception). Deux effets :
  la chose que l'autre manipule devient intéressante, avec lassitude ; et si l'autre fait tomber un
  fruit du buisson en tenant quelque chose, elle retient l'outil (`Memoire.observer`). Ce savoir pèse
  comme un savoir de naissance : son premier essai le remplace, et ce qu'elle a déjà vécu n'est pas
  touché. Un coup de chance à mains nues ne s'apprend pas en regardant.
- **Une Müne de plus peut naître** (menu), quatre au plus. Elle ne connaît ni la main ni la clairière.
  C'est elle qui montre ce qui passe des aînées à la nouvelle.
- **Chaque âme a sa robe et sa façon d'être près de la main.** Six robes et six couleurs de pompons,
  tirées de l'âme. Près de la main, le tirage des petites conduites est pesé par l'âme : la vive tourne
  et sautille, la câline renifle, celle qui a besoin de présence lève les yeux, la timide observe ; la
  calme s'attarde. C'est toujours un tirage, mais il n'est plus le même pour toutes.
- **Garnir le nid.** Une chose souple et large posée dans le nid, par la main ou par une Müne, s'y
  tasse : jusqu'à six. Un nid garni réchauffe jusqu'à deux fois et demie plus vite. La garniture
  perd une feuille par jour ; le buisson en redonne une toutes les deux heures s'il y en a moins de
  six à terre. Première chose à construire ; c'est le « garnir » du cahier des charges.
- **L'heure du jeu peut être décalée.** Le soir, le cœur du jeu s'ouvre à 15 h, et un bouton du menu
  bascule entre 15 h et l'heure réelle. Le décalage vit dans la page ; la simulation ne voit qu'une heure.
- **La sieste de jour coûte plus cher quand elle n'a pas sommeil** : mouillée et refroidie, elle
  allait dormir au nid en plein après-midi au lieu de s'y tenir au chaud.
- **Le monde ne casse plus si ce qu'elle porte disparaît** : ses mains sont vides.
- **Pas fait** : le bâton à deux, les constructions au-delà du nid.

## 6 décembre 2026, matin — qui imite qui, et le bâton à deux

Retour de Flo (8 h 44) : le lancer de la balle marche bien sur son téléphone ; il reconnaît les Münes
à la couleur ; pour la nouvelle-née, il ne voit pas ce qu'elle apprend des autres, et parfois ce
sont les autres qui l'imitent quand elle tâtonne.

- **On ne regarde faire que ce qu'on ne sait pas.** L'intérêt pour ce que l'autre manipule se mesure
  à ce qu'elle a vécu : un geste déjà fait quatre fois sur une chose pareille ne l'intéresse plus
  chez l'autre. C'est ce qui oriente l'imitation de la nouvelle-née vers les aînées. Une aînée peut
  encore copier la jeune, mais seulement sur ce qu'elle-même n'a jamais fait.
- **L'imitation se lit.** Le cerveau note « regarde X faire » puis, quand elle essaie le même geste
  sur la même chose, « fait comme X ». La page remplace les numéros par les noms.
- **Le bâton à deux.** Dans le monde : du bâton qu'elle tient, une Müne peut frapper celui de
  l'autre, ou la toucher du bout pour la provoquer ; rien ne blesse. Dans le cerveau : d'humeur à
  jouer, un bâton sous la main et l'autre tout près, elle provoque ; provoquée, elle relève ou non,
  et va ramasser un bâton si elle n'en a pas. La hardie et la vive y viennent plus souvent ; toutes
  s'en lassent. Le joueur le déclenche en posant une branche près de chacune.
- **C'est une conduite écrite**, comme la balle. Ce qui lui appartient : provoquer ou non, relever
  ou non, s'en lasser, y prendre goût (il s'encourage d'une caresse).
- **Un bâton que la main vient de poser donne l'idée du jeu** : c'est le geste du joueur qui le lance.
- **Le froid ne se soigne pas en dormant** : de jour et sans sommeil, le froid ne compte plus pour
  aller dormir ; c'est se tenir au nid qui réchauffe.

## 6 décembre 2026, midi — le monde des gestes

Demande de Flo (10 h) : des propriétés et des actions pour chaque élément, comme en vrai ; au moins
dix activités dont cinq à deux ; aller plus loin pour voir le cerveau réagir. Plan : `docs/LOT-MONDE.md`.

- **Pas d'activités écrites une par une.** Quatre gestes nouveaux avec leurs lois (lancer, souffler,
  pousser, nager), l'eau qu'on frappe qui éclabousse, et une seule règle de jeu à deux. Le cerveau
  les reçoit comme les autres gestes : une envie par sorte de chose, et sa mémoire des effets fait
  le reste. Aucune conduite nouvelle n'a été écrite pour ces gestes.
- **Les lois** : une chose lancée va d'autant plus loin qu'elle est légère, et s'arrête dans l'eau
  avec un « plouf » qui mouille autour ; seul ce qui est très léger s'envole quand on souffle ; une
  chose légère glisse quand on la pousse, une lourde non ; une Müne poussée recule d'une demi-case,
  jamais dans l'eau profonde ; nager mouille et lave ; frapper l'eau éclabousse à deux cases.
- **Rendre la pareille.** Poussée, éclaboussée ou taquinée par l'autre, elle a pendant huit secondes
  une envie de plus : faire le même geste à l'autre. C'est un poids dans la volonté, en concurrence
  avec ses besoins ; elle peut ne pas le faire.
- **Plaisirs de naissance ajoutés** : mettre le monde en mouvement (selon son énergie), bousculer
  (selon sa hardiesse), l'eau (selon son goût de l'eau).
- **Ce qu'elle sait vain, elle n'y pense plus** : trois essais sans jamais réussir, et le geste sort
  de la liste de ses envies pour cette sorte de chose (manger, souffler, pousser).
- **Balle à deux** : celle qui l'attrape peut la relancer à l'autre au lieu de taper dedans.
- **Choses nouvelles** : le cèpe (nourrit), l'amanite (rend malade ; elle lui ressemble), la touffe
  d'herbe (garnit le nid, s'envole). Champignons et herbe reviennent, quatre au plus de chaque.
- **Le corps du bâton** : une fente vers l'autre à chaque coup et un éclat au choc. Ce qui est lancé
  ou soufflé vole un instant avant de retomber.
- **Vitesse** : les ressemblances entre recettes sont mémorisées. Sans cela le monde enrichi coûtait
  trois fois plus cher par pas.
- **Limite connue** : une jeune Müne ne peut pas porter une pierre, donc pas la lancer.
- **Réglages après mesure** (même jour) : les plaisirs nouveaux ont été ramenés à l'ordre de grandeur
  de « porter » et « faire sonner » (trois fois moins qu'au premier jet) ; lancer, souffler et
  pousser partagent une même lassitude, bousculer et taquiner aussi ; la nage plaît deux fois moins
  et dure moins longtemps.
- **Plus elle a vécu, moins elle copie.** L'intérêt pour le geste de l'autre baisse avec le nombre de
  choses qu'elle a déjà éprouvées, et avec ce qu'elle sait de gestes voisins. Sans cela, dans un monde
  riche, les aînées copiaient la nouvelle-née presque autant que l'inverse.
- **Une main qui vient de se poser se remarque de loin** : pendant quatre secondes, jusqu'à seize
  cases. Sinon, une Müne partie jouer ailleurs ne savait pas que la main était là.
- **Le cerveau témoin ne mange pas l'amanite** : règle écrite, puisqu'il ne peut pas l'apprendre.
- **Scènes d'essai** : les gestes nouveaux comptent parmi ce qui est « notable » pendant une visite ;
  l'essai de la prise retire toute autre nourriture et représente un fruit tant qu'elle n'est pas
  partie le chercher.


## 6 décembre 2026, 13 h — corriger ce qui a été trouvé, et le garder comme règle

Demande de Flo à 12 h 18 : « Corrige tout ce qui ne va pas avant que je teste. D'ailleurs j'aimerais
que quand tu trouves des choses qui ne vont pas tu les corriges et trouves des solutions. »

- **Règle de travail, permanente.** Un défaut trouvé ne finit plus dans une liste : il est corrigé
  dans le même lot, avec un essai qui le garde. Le « regard critique » de fin de lot ne contient
  plus que ce qui n'a pas pu l'être, avec la raison.
- **Rien ne pousse ni ne reste hors d'atteinte.** Feuilles, herbes, fleurs, champignons, cailloux
  naissent au sec, hors de l'eau, du nid et du buisson. Ce qui se retrouve dans l'eau profonde,
  lancé, posé ou lâché par la main, est ramené au bord par le courant, assez loin de l'eau pour
  qu'une Müne qui la craint vienne le chercher. Un cèpe poussé dans l'eau profonde affamait une
  Müne à mort : elle tournait autour sans pouvoir l'atteindre.
- **La caresse qui encourage se voit.** Mesuré sur 24 parties, l'encouragement ne changeait rien à
  la conduite (le supplément de plaisir existait en mémoire, mais la lassitude l'écrasait). Une
  caresse reçue pour un geste laisse maintenant un élan d'une minute et demie : elle a envie de
  refaire ce geste, tout de suite. C'est un poids dans la volonté, pas un ordre ; chaque reprise
  l'use (il perd quatre dixièmes à chaque fois), un besoin qui presse le retient, et il retombe
  seul si la main n'encourage plus. Encouragée à lancer, elle reprend d'abord quelque chose ;
  encouragée à prendre, elle pose pour reprendre.
- **L'essai d'encouragement mesure ce que le joueur voit** : une caresse par épisode du geste, et le
  compte des gestes réellement faits pendant qu'on l'encourage, contre la même partie sans caresse.
  L'ancien comptait les changements d'intention, que la caresse elle-même gonflait.
- **Nager est un effort, pas un repos.** La volonté rangeait la nage avec « se poser » : fatiguée,
  elle allait nager pour se reposer, en sortait plus fatiguée et trempée, et recommençait (84 bains
  par heure, transie 39 % du temps pour celle qui aime l'eau).
- **Le froid du bain s'apprend.** Mouillée par son propre jeu d'eau, elle mesure, une fois sèche, ce
  qu'elle y a perdu de chaleur, et le pèse la fois suivante : déjà transie, elle ne retourne pas à
  l'eau. Ce qu'elle peut croire y perdre est plafonné, pour qu'une série de bains ne l'en dégoûte
  pas à jamais.
- **Le départ « cœur du jeu » attend qu'elles soient sèches et n'aient pas froid.** Sinon l'une
  passait ses premières minutes au nid, et refusait l'écho (elle n'y joue que si rien ne presse).
- **Besoins avant plaisirs, par principe.** Quand un besoin dépasse 0,55, tous les plaisirs pèsent
  moins, jusqu'à cinq fois moins à 0,9. Ce n'est plus un réglage geste par geste.
- **Elle ne court plus après ce qu'elle vient de lancer** (sauf la balle), et lancer, souffler,
  pousser la lassent deux fois et demie plus vite.
- **Cailloux et fleurs** : un caillou se porte, se lance, sonne ; une fleur se cueille, se souffle.
  Le décor ne dessine plus de faux champignons, fleurs ou cailloux : ce qu'on voit se touche.
- **La source s'éclabousse**, comme le bassin. En nageant, elle avance dans l'eau.
- **Les jeux à deux sont reconnus par la page, pas écrits dans le cerveau.** Quand elles se
  répondent trois fois de suite du même geste, la page nomme le jeu (bâton, bousculade, taquinerie,
  bataille d'eau, balle) et garde le plus long échange. Le cerveau ne sait pas qu'il « joue au
  volley » : il rend la pareille.
- **Le journal des causes note aussi lancer, souffler, pousser** comme effets : ils y manquaient.
- **Le vécu prime aussi sur ce qu'un geste fait apparaître.** Ce qu'elle a fait elle-même trois fois
  à une chose sans rien voir venir, elle n'en attend plus rien, quoi que promette un geste voisin.
  Un fruit tombé par hasard pendant qu'elle frappait une touffe d'herbe lui faisait frapper une
  feuille 7 900 fois en deux heures, affamée : la croyance, empruntée à la chose voisine, n'était
  jamais démentie.
- **La nuit, elle dort.** De nuit, les plaisirs pèsent six à sept fois moins (au lieu de deux fois
  et demie) et dormir attire un peu plus. Une Müne qui aime faire sonner passait la moitié de ses
  nuits à frapper son caillou près du nid.
- **Des essais sur plusieurs vies plutôt qu'une.** L'hésitation se compte sur trois vies, la balle
  sur trois parties, l'encouragement sur douze : une seule histoire tient trop au hasard de ce
  qu'elle croise. Les exigences par vie ou par partie sont les mêmes qu'avant.
- **On ne s'endort pas par hasard.** Dormir ne reste parmi les envies que si c'est ce qu'elle veut
  le plus, ou si elle y gagne. Quand plus rien ne lui disait, le tirage entre des envies toutes
  médiocres finissait par tomber sur une sieste de deux minutes, en plein jour, devant le joueur.
- **Ce qu'elle a avalé, elle le retient, même interrompue.** Un geste interrompu ne laissait aucun
  souvenir. Or l'amanite la rend malade au point de tout lâcher : c'était justement ce qu'elle
  n'apprenait pas (cinq amanites sur six sans souvenir). Maintenant une ou deux suffisent.
- **L'invitation de la main vaut plus que la lassitude.** Un bâton que la main vient de poser près
  d'elle lui donne envie de provoquer l'autre même si elle sort d'une partie.
- **Le départ « cœur du jeu » attend aussi qu'elles ne sortent pas d'une partie de bâton ou de
  balle.** Lassées, elles boudaient l'invitation du joueur pendant dix minutes.
- **Scènes d'essai reposées** : pour « elle mange dans la main », toute autre nourriture est ôtée,
  champignons compris ; pour les champignons, on exige une à trois amanites en deux jours, pas plus
  le second jour que le premier, et plus de cèpes que d'amanites.
