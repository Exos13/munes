# Lot J1d — la boucle de jeu

Synthèse de la discussion de conception des 4 et 5 décembre 2026 entre Flo et Claude, et définition
du lot qui en sort. Les décisions datées restent dans `docs/DECISIONS.md` ; ce fichier les rassemble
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

1. **Couper et lancer.** Deux outils du joueur. Essai du jouet d'abord : deux minutes sur le cerveau
   témoin ; si le geste n'est pas plaisant sans le cerveau vivant, on le refait avant de brancher.
   Secouer le buisson est jugé de la même façon.
2. **La blessure.** Un outil qui touche une Müne la blesse, légèrement ou gravement selon l'outil et
   le coup. Douleur dans le corps, peur dans le cerveau, conduite changée (elle boite, se tient à
   l'écart, perd confiance). Réactions distinctes selon l'âme.
3. **Le soin.** Un geste de la main, possible seulement si elle se laisse approcher. Une Müne
   blessée par la main doit être réapprivoisée avant d'être soignée.
4. **L'imitation.** Elle reprend un geste vu de la main, à sa manière, puis le refait seule. Ce
   qu'elle a fait en l'absence du joueur se lit au retour.
5. **Le monde qui s'étend**, sur un cas : les champignons.

### Le monde qui s'étend (étape 5)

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

## Encore ouvert

- Avis de Flo sur le buisson de J1c, pas encore donné.
- Comment on soigne (un objet, un geste, du repos) et ce que devient une blessure non soignée.
- Ce que retient une Müne témoin d'une blessure, quand il y en aura deux.
- Garde-fou contre le coup involontaire au doigt, sans retirer le risque.
- Quand la mort arrivera : définitive ou non.
- Montant du plafond quotidien de dépense pour l'API (proposition : 0,10 €).
