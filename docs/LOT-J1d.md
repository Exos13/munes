# Lot J1d — la boucle de jeu

Synthèse de la discussion de conception des 4 et 5 décembre 2026 entre Flo et Claude, et définition
du lot qui en sort. Complété le 5 décembre après-midi : les cinq preuves, le rôle du modèle de
langue, et deux étapes ajoutées en tête du lot. Les décisions datées restent dans `docs/DECISIONS.md` ; ce fichier les rassemble
pour qui reprend le travail.

## Le problème

Après J1a et J1b, Flo ne voit pas encore d'intérêt de jeu : on regarde une créature, on ne joue pas.
Sa crainte : un jeu qui repose sur l'intellect (observer, comprendre) plus que sur le plaisir des
actions et des boucles. « Tamagotchi amélioré puis gestion » décrit une structure, pas un plaisir.
Les Fouloïdes tiennent par le nombre et par une progression constante ; MÜNES sera plus lent et ne
peut pas jouer la quantité.

Diagnostic de Claude : tout l'effort a porté sur ce que fait la créature, presque rien sur ce que
fait le joueur. Un cerveau fascinant sans geste plaisant donne un aquarium.

## Ce qui est décidé

- **Plusieurs outils, plusieurs verbes** (couper, lancer, donner, miner…), avec une même grammaire
  de geste : toucher, glisser, tenir.
- **Le cerveau est le cœur et le multiplicateur** : une même action ne donne pas deux fois le même
  résultat, ni la même chose d'une Müne à l'autre.
- **Chaque outil est une question posée au cerveau.** Un outil qui n'agit que sur le décor n'entre pas.
- **La boucle en cinq temps** : le joueur fait ; elle regarde et réagit ; elle imite, mal ; elle le
  fait seule, même en son absence, et laisse une trace ; le joueur reçoit un nouvel outil.
- **Les outils du joueur deviennent ceux des Münes** : c'est le passage du soin à la gestion.
- **La main peut blesser**, par inadvertance ou par volonté. Gravité selon le danger de l'outil. On
  commence par la blessure seule, qui se soigne ; la mort par la main vient plus tard.
- **Soigner est un geste du joueur**, que la Müne accepte ou refuse selon sa confiance.
- **Le monde qui s'étend**, piste expérimentale (voir plus bas) : le désir d'une Müne pour une chose
  qu'elle ne peut pas encore employer fait naître une nouvelle loi du monde.
- **Pas une créature pilotée par un modèle de langue.** Flo ne veut pas ressembler à ce que font les
  autres. Le cerveau comble ce qui manque à un modèle de langue ; le modèle de langue est son
  interprète (voir « Le rôle du modèle de langue »).
- **Cinq preuves observables** remplacent le mot « conscience » pour juger le cerveau (voir
  ci-dessous). Flo les garde toutes les cinq.

## Ce que le cerveau doit prouver

Flo, le 5 décembre : « en gros créer une conscience numérique ». Personne ne sait en fabriquer une ni
vérifier qu'il y en a une ; sans critère observable, on ne saurait jamais si l'on avance. Ce que le
cerveau peut avoir et qu'un modèle de langue n'a pas : la continuité (elle existe même quand rien ne
se passe), un apprentissage qui la transforme, un enjeu (un corps, des besoins, la blessure), un
modèle d'elle-même. Cinq preuves, proposées par Claude et retenues par Flo :

| Preuve | Où elle se joue | État au 5 décembre |
| --- | --- | --- |
| 1. Elle hésite entre deux envies, et cela se lit dans son corps | Étape 1 du lot | Demandée par la grille du vivant (décision du 4 décembre) ; absente du code |
| 2. Elle est surprise quand le monde contredit ses attentes | Étape 1 du lot | La surprise est mesurée dans le cerveau (`vivant.ts`), pas montrée |
| 3. Elle fait seule ce que personne ne lui a montré | J1c (l'outil du buisson), étape 6 | L'idée vient tard et pas chez toutes |
| 4. Elle demande de l'aide quand elle doute | Étape 2 du lot | `appeler` existe, sans objet ni demande lisible |
| 5. Deux Münes au même vécu divergent, chacune reste reconnaissable | Essais à l'aveugle, à partir de deux Münes | Hors de ce lot |

Précisions de Flo :

- **L'hésitation d'abord**, parce qu'elle donne de la vie : commencer, abandonner, rebrousser chemin
  pour faire autre chose. Mais un être n'hésite pas toute la journée.
- **La demande d'aide doit être couplée à la parole**, pour qu'on comprenne ce qu'elle demande.

## Le rôle du modèle de langue

Décidé le 5 décembre, sur proposition de Claude acceptée par Flo.

- **Il est l'interprète, pas le lien entre les organes.** Le lien entre les organes est l'espace de
  travail du cerveau. Le modèle de langue s'y branche comme un organe de plus : il lit ce que la
  Müne vit à cet instant et le traduit en mots ou en idées.
- **Il traduit un état, il n'en invente pas.** Si elle dit qu'elle a peur, c'est que sa peur est
  haute dans le cerveau. Une phrase qui ne correspond à aucun état mesuré est refusée.
- **Il n'est jamais dans la boucle du geste.** Aucun geste n'attend sa réponse : sinon chaque
  mouvement prend une à plusieurs secondes, le coût monte, et il redevient le « moi » de la créature.
- **Il sert aussi la nuit**, rappel de Flo : pendant qu'elle rêve, en simulation (réflexion
  nocturne, lois du monde qui s'étend). La nuit, le délai ne se voit pas.
- **Conséquences des règles du dépôt** : il ne reçoit que ce que le cerveau perçoit et ressent,
  jamais l'état réel du monde (cloison) ; ce qu'il écrit est stocké dans la sauvegarde comme une
  entrée et jamais régénéré (déterminisme) ; interrupteur, et repli sur le babil seul.
- **Les phrases rares du jour sont écrites par Sonnet**, choix de Flo du 5 décembre : la demande
  d'aide d'abord. Rare veut dire comptée : chaque appel passe sous le plafond quotidien, et au-delà
  elle babille. La parole fréquente reste au modèle local (décision du 4 décembre), à comparer à J2.
- **Écarté pour l'instant par Flo** : l'essai à l'aveugle d'une Müne pilotée par Sonnet contre une
  Müne pilotée par le cerveau.

## Idées évoquées, non tranchées

Elles viennent de Claude et n'engagent rien. À reprendre quand la boucle tournera.

- Le joueur comme seule source de nouveauté (objets, gestes, mots, jeux).
- Le retour comme récompense : à chaque ouverture, une trace à lire de ce qu'elle a fait.
- Les « premières fois » propres à chaque Müne, gardées dans un carnet.
- C'est elle qui appelle : des notifications dictées par son manque et son caractère.
- Ses envies comme quêtes : aider, laisser faire ou contrarier.
- L'attention rare à quatre Münes : arbitrages, jalousies.

## Le lot

Point de départ : J1c (le buisson à secouer, l'outil découvert, le plan à trois gestes). Secouer le
buisson est déjà un premier geste du joueur de ce genre.

Chaque étape se joue seule et se termine par un regard critique dans `docs/JOURNAL.md`.

Les étapes 1 et 2 ont été ajoutées le 5 décembre après-midi, avant les outils : elles répondent au
reproche de J1b (« une succession de choses », « un programme plutôt qu'une vie »), que de nouveaux
outils ne corrigeraient pas.

0. **La visite.** Ajoutée le 5 décembre au soir, avant tout le reste : sa présence la met en train,
   le contact vient vite, elle réagit à ce que la main fait. Un essai de visite à seuils
   (`src/essais/visite.test.ts`) doit passer avant chaque page redonnée à Flo. Détail dans
   `docs/DECISIONS.md` et `docs/JOURNAL.md`.
1. **L'intention visible.** Détail plus bas. Écrite le 5 décembre avec une première version de
   l'espace de travail et des oscillateurs. Jouée par Flo : aucun changement vu, la porte n'est pas passée.
2. **La demande d'aide.** Détail plus bas.
3. **Couper et lancer.** Deux outils du joueur. Essai du jouet d'abord : deux minutes sur le cerveau
   témoin ; si le geste n'est pas plaisant sans le cerveau vivant, on le refait avant de brancher.
   Secouer le buisson est jugé de la même façon.
4. **La blessure.** Un outil qui touche une Müne la blesse, légèrement ou gravement selon l'outil et
   le coup. Douleur dans le corps, peur dans le cerveau, conduite changée (elle boite, se tient à
   l'écart, perd confiance). Réactions distinctes selon l'âme.
5. **Le soin.** Un geste de la main, possible seulement si elle se laisse approcher. Une Müne
   blessée par la main doit être réapprivoisée avant d'être soignée.
6. **L'imitation.** Elle reprend un geste vu de la main, à sa manière, puis le refait seule. Ce
   qu'elle a fait en l'absence du joueur se lit au retour.
7. **Le monde qui s'étend**, sur un cas : les champignons.

### L'intention visible (étape 1)

Aujourd'hui les gestes se remplacent d'un coup. On doit voir ce qu'elle va faire avant qu'elle le
fasse, et la voir changer d'avis.

- **Le regard part avant le corps** : les yeux, puis la tête, puis le pas. Le regard existe déjà
  (`regard` dans la décision) ; il manque l'avance sur le geste.
- **Elle se laisse distraire en chemin**, puis reprend ou abandonne. Les gestes se chevauchent au
  lieu de se succéder.
- **L'hésitation** : quand deux envies sont presque à égalité dans le cerveau, elle part, s'arrête,
  regarde l'autre chose, parfois rebrousse chemin. Elle vient du cerveau (l'écart entre les deux
  envies), jamais d'une animation tirée au hasard.
- **Elle reste rare** : plus fréquente devant du nouveau, chez une Müne jeune ou de caractère
  indécis. Le seuil se règle sur la grille du vivant, qui demande déjà une hésitation devant un
  conflit entre attirance et crainte.
- **La surprise se voit** : quand ce qui arrive contredit ce qu'elle attendait, un sursaut, un
  arrêt, un regard. La mesure existe déjà dans le cerveau.

Décidé par Flo le 5 décembre : cette étape comprend une première version de l'espace de travail
(les envies s'y disputent la place) et des oscillateurs (son tempo propre). État et mesures dans
`docs/JOURNAL.md`, choix de conception dans `docs/DECISIONS.md`.

Regard critique d'avance : c'est du jeu d'acteur autant que du cerveau, donc du travail de dessin et
de rythme ; mal réglé, cela donne une créature agitée, pas vivante. À juger en vitesse normale,
sans panneau.

### La demande d'aide (étape 2)

Quand elle veut une chose et doute d'y arriver seule, elle le demande au joueur. Premier cas : le
buisson de J1c (elle a faim, les fruits sont hors d'atteinte, elle n'a pas d'outil).

- **Sans mots** : elle regarde la chose, puis la main, puis la chose, et babille. Cela doit se
  comprendre sans texte. S'appuie sur `appeler`, le regard et le babil, qui existent.
- **Avec des mots**, demandé par Flo : la demande est dite. Quelques mots appris pour une jeune, une
  vraie phrase pour une adulte, écrite par l'interprète à partir de son état réel. Repli sans
  modèle de langue : le babil et une bulle qui montre la chose désirée.
- **La demande vient du doute**, pas d'un besoin seul : une réussite attendue faible pour un geste
  qu'elle désire. Elle est journalisée avec sa cause.
- **La réponse du joueur compte** : aidée, sa confiance monte et elle redemandera ; ignorée, elle
  insiste, puis se débrouille ou renonce, selon son caractère et son habitude de la solitude.
- **Elle prépare l'étape 7** : le désir sans geste possible (les champignons) devient visible pour
  le joueur avant que le monde ne change.

Regard critique d'avance : une Müne qui demande trop devient pénible, une Müne qui ne demande
jamais n'apporte rien ; l'équilibre se règle avec le besoin de présence. La parole dépend du modèle
de langue, qui n'est pas encore branché dans le prototype.

### Le monde qui s'étend (étape 7)

Idée de Flo : la Müne voit des champignons, ne peut rien en faire, les désire ; le jeu change pour
qu'elle puisse les ramasser, puis les manger, et ainsi de suite.

Forme retenue : le code du jeu ne se réécrit pas, le monde est fait de lois en données que le jeu
sait étendre.

- **Un désir réel.** Le cerveau signale une attirance sans geste possible : elle revient vers la
  chose, essaie, échoue. Ce signal est mesuré et journalisé ; ce n'est pas l'IA qui l'invente.
- **Une loi proposée la nuit.** La réflexion nocturne (Sonnet) reçoit les désirs inassouvis et les
  propriétés de la chose, et propose une loi dans un format strict : conditions, effets, bornes.
- **Une vérification avant d'entrer.** Format, bornes des effets, puis simulation sur le cerveau
  témoin. Une loi refusée est journalisée avec sa cause.
- **Une loi stockée, jamais régénérée.** Elle entre dans la sauvegarde comme une entrée du joueur,
  pour que la même graine et les mêmes entrées rejouent le même journal.
- **Une loi par nuit au plus**, pour commencer.
- **Interrupteur et repli** : sans API, un tirage déterministe parmi des lois écrites d'avance et
  compatibles avec les propriétés de la chose.

À faire d'abord : les champignons ne sont aujourd'hui qu'un dessin (`src/ui/decor.ts`). Ils doivent
devenir des objets du monde, perçus mais sans usage.

Regard critique d'avance : pour le joueur, « le jeu s'est modifié » et « c'était prévu mais
verrouillé » se ressemblent. La piste ne vaut que si deux parties divergent vraiment et si le
joueur a vu le désir avant. Le vrai code généré est écarté : fragile, difficile à équilibrer, et
sans doute refusé par les magasins d'applications (à vérifier).

## La porte du lot

Flo joue dix minutes en vitesse normale. Deux questions : a-t-il eu envie d'agir, et pas seulement
de regarder ? A-t-il envie de revenir voir ce qu'elle a fait ? On compte aussi les moments
remarquables de la visite, comme prévu avant J4.

Ajout proposé par Claude le 5 décembre après-midi, à confirmer par Flo : une troisième question,
« as-tu eu l'impression d'avoir quelqu'un en face de toi ? », et le compte des preuves 1 à 4 vues
pendant la visite, sans panneau.

## Encore ouvert

- Avis de Flo sur le buisson de J1c, pas encore donné.
- Comment on soigne (un objet, un geste, du repos) et ce que devient une blessure non soignée.
- Ce que retient une Müne témoin d'une blessure, quand il y en aura deux.
- Garde-fou contre le coup involontaire au doigt, sans retirer le risque.
- Quand la mort arrivera : définitive ou non.
- Plafond quotidien de dépense pour l'API : 0,10 €, décidé par Flo le 5 décembre.
- Où vit la clé de l'API. Elle ne doit être ni dans le dépôt ni dans la page publiée, où n'importe
  qui pourrait la lire. Deux voies : un petit relais côté serveur qui garde la clé et applique le
  plafond, ou une clé saisie dans la page et gardée sur l'appareil, pour les essais de Flo seulement.
- La parole de la demande d'aide dès ce lot, ou seulement la forme sans mots en attendant la voix de J2.
- Ce que le joueur peut répondre à une demande, au-delà du geste (refuser, montrer au lieu de faire).
- Si ce que dit la Müne revient dans son cerveau (s'entendre parler) ou reste un simple affichage.
