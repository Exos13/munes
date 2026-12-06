# Journal d'avancement

## 6 décembre 2026, 16 h — corriger ce qui a été trouvé

Demande de Flo à 12 h 18 : « Corrige tout ce qui ne va pas avant que je teste. D'ailleurs j'aimerais
que quand tu trouves des choses qui ne vont pas tu les corriges et trouves des solutions. » C'est
désormais la règle (voir `docs/DECISIONS.md`, même date). Ce lot reprend un à un les neuf points du
regard critique précédent, puis corrige ce que les mesures ont fait apparaître en chemin : plus de
choses que prévu, dont plusieurs vrais défauts du cerveau. Rien de ce lot n'a été vu par un humain.

### Corrigé : les points du regard critique précédent

1. **Elle lançait une chose par minute** : lancer, souffler, pousser lassent deux fois et demie
   plus vite, et elle ne court plus après ce qu'elle vient de lancer (sauf la balle). 45 lancers
   en deux heures à deux, contre 97.
2. **Besoins et plaisirs** : un principe à la place du réglage. Au-dessus de 0,55, un besoin
   retient tous les plaisirs. Affamée devant un joueur, elle va manger en 1 à 5 secondes, six fois
   sur six.
3. **Des gestes rendus, pas des jeux** : la page reconnaît un échange quand elles se répondent
   trois fois (bâton, bousculade, taquinerie, bataille d'eau, balle), le nomme et garde le record.
4. **La natation** : elle avance dans le bassin, son corps s'enfonce et tangue.
5. **Les cailloux** : un caillou se porte, se lance, sonne. Les fleurs se cueillent et s'envolent.
6. **Tous les éléments** : la source s'éclabousse ; le décor ne dessine plus de faux champignons,
   fleurs ou cailloux.
7. **Le corps** : bras et fente pour lancer et pousser, bouffées du souffle, nage dessinée.

### Trouvé en mesurant, et corrigé

- **Un cèpe poussé dans l'eau profonde affamait une Müne à mort** (elle tournait autour sans
  l'atteindre, faim à 1 pendant des jours). Plus rien ne pousse dans l'eau, le nid ou le buisson,
  et le courant ramène au bord ce qui tombe ou qu'on lâche dans l'eau profonde.
- **La caresse qui encourage ne changeait rien.** Mesuré sur 24 parties : 314 gestes avec, 342
  sans. La page le promettait pourtant. Une caresse laisse maintenant un élan d'une minute et
  demie. Sur 12 parties : le geste encouragé revient plus souvent dans 10, 250 fois contre 181.
- **Nager comptait comme un repos.** Celle qui aime l'eau prenait 84 bains par heure et restait
  transie 39 % du temps. Nager fatigue, et le froid du bain s'apprend. Maintenant : 3,8 % du temps
  dans l'eau, jamais transie en deux heures.
- **Une croyance empruntée n'était jamais démentie.** Un fruit tombé par hasard pendant qu'elle
  frappait une touffe d'herbe, et elle frappait une feuille 7 900 fois en deux heures de nuit,
  affamée. Le vécu prime maintenant aussi sur ce qu'un geste est censé faire apparaître.
- **Elle n'apprenait pas que l'amanite rend malade** : malade, elle lâchait tout, et un geste
  interrompu ne laisse pas de souvenir. Cinq amanites sur six sans leçon. Ce qu'elle avale, elle le
  retient : une ou deux amanites suffisent (2 en deux jours, contre 4 à 8).
- **La nuit, celle qui aime faire sonner frappait son caillou** : elle dormait 46 % de ses nuits.
  Plaisirs réduits la nuit : 89 à 95 % sur trois âmes.
- **Une sieste tirée au sort.** Quand plus rien ne lui disait, le hasard finissait par choisir
  « dormir » : deux minutes de sommeil à 14 h, devant le joueur.
- **Poussée ou touchée de dos, elle ne sentait rien** : le monde ne lui montrait l'autre que dans
  son champ de vision. Devant le joueur, elles regardent la main, pas l'autre : le bâton à deux ne
  partait plus (1 partie sur 4). Elle sent maintenant ce qu'on lui fait, et une compagne à moins de
  trois cases. Bâton : 3 parties sur 4. Balle : 6 échanges entre elles, contre 0 à 3.
- **Le départ s'ouvrait mal** : une Müne transie (0,71) qui filait au nid et refusait l'écho, puis
  deux Münes lassées du bâton. Le départ attend qu'elles soient sèches, sans froid, et pas au
  sortir d'une partie.
- **Le journal des causes ne notait pas** lancer, souffler, pousser comme effets.

### Mesures (85 essais, tous verts)

- **Deux Münes, deux heures, personne** : lancer 45, lancer à l'autre 3, dans l'eau 6, éclabousser
  22, bousculer 27, souffler sur l'autre 39, pousser 7, souffler 10. Pareille rendue 51 fois. Dans
  l'eau 3,8 % et 0,2 % du temps. Faim ou soif au pire 0,27.
- **Visite du cœur de jeu** : au repos 9 % et 3 % ; 53 % du temps à faire autre chose que l'autre.
- **Écho** : 9 réponses sur 12, toutes justes. **Encouragement** : 10 parties sur 12 (250 contre
  181) ; dix minutes après la dernière caresse, plus de différence (208 contre 194).
- **Balle**, trente lancers en trois parties : suivis 24, 27 coups, 11 renvois vers la main,
  6 échanges entre elles, rapportée 18 fois.
- **Bâton** : les deux croisent dans 3 parties sur 4 (77 coups, 42 provocations).
- **Qui imite qui** : la nouvelle-née regarde 44 fois et fait comme une aînée 13 fois ; les aînées,
  0 et 0.
- **Champignons**, deux jours : 6 cèpes, 2 amanites (une par jour).
- **Sommeil sur 24 heures** : 43 % et 40 % (nuit 95 % et 89 %, jour 9 % et 7 %).
- **Hésitations en 8 heures**, trois âmes : 3, 42, 20.
- **Coût** : 33 µs par pas à quatre Münes ; sept jours d'absence rattrapés en 40 s.

### Ce qui n'a pas pu être corrigé dans ce lot, et pourquoi

1. **Seule et sans joueur, elle se repose 40 à 70 % du jour.** C'est l'effet voulu de la présence
   (elle s'anime quand on vient), mais c'est trop pour un jeune animal. Y toucher déplace toutes
   les mesures de visite : à faire seul, dans un lot à part.
2. **Encourager « frapper » ne se voit pas chez celle qui frappe déjà sans cesse** (120 coups en
   dix minutes) : elle est au plafond. Chez l'autre, ils augmentent d'un quart au double selon la
   partie.
3. **D'une histoire à l'autre, les chiffres bougent beaucoup.** Le bâton : 1 à 4 parties sur 4
   selon le départ avant correction, 3 après. La visite : « pour toi » de 8 % à 48 % pour la même
   âme selon ce qu'elle a vécu avant. Trois essais mesurent maintenant plusieurs vies ; la visite,
   une seule encore.
4. **Méfiante et affamée, elle met dix minutes à manger dans la main** (605 s, contre 161 s
   mesurés le 5 décembre). L'essai passe, la cause n'est pas cherchée : dans le cœur du jeu, elles
   ont confiance.
5. **Les jeux à deux n'ont toujours ni règle ni but** : la page nomme l'échange et compte, c'est
   tout. Voulu pour l'instant.
6. **Rien n'a été vu par un humain, rien mesuré sur un vrai téléphone, aucune porte passée.**

### Prochaine tâche

Avis de Flo sur cette page. Puis : le repos quand elle est seule, la visite mesurée sur plusieurs
vies, et des jeux avec un but.

## 6 décembre 2026, après-midi — le monde des gestes

Demande de Flo à 10 h : que chaque élément ait des propriétés et des actions, comme en vrai ; au
moins dix activités dont cinq à deux ; aller plus loin pour voir le cerveau réagir ; et que le bâton
se voie (« on ne dirait pas qu'elles jouent, juste qu'elles tiennent »). Plan : `docs/LOT-MONDE.md`.
Choix : `docs/DECISIONS.md` (même date). Rien de ce lot n'a été vu par un humain.

### Fait

- Monde : gestes `lancer`, `souffler`, `pousser`, `nager` ; frapper l'eau éclabousse ; « plouf » ;
  élan rendu au cerveau ; cèpe, amanite, touffe d'herbe ; main remarquée de loin à son arrivée.
- Cerveau : les gestes nouveaux dans la liste des envies ; trois plaisirs de naissance ; rendre la
  pareille ; relance de la balle ; oubli des gestes vains ; « plus elle a vécu, moins elle copie ».
  **Aucune conduite n'a été écrite pour les gestes nouveaux** : elle les essaie, et sa mémoire des
  effets fait le reste.
- Mémoire : ressemblances et voisinages gardés. Un pas coûte 34 µs, contre 46 avant ce lot et 150
  au premier jet du monde enrichi.
- Page : cèpe, amanite, herbe dessinés ; fente et éclat au bâton ; objets lancés qui volent ; dix-neuf
  premières fois.
- Essais : `lois.test.ts` (lois du monde), `gestes.test.ts`, deux essais de mémoire. 75 essais.

### Mesures

- **Deux Münes, deux heures, personne** : lancer 97 fois, lancer à l'autre 19, lancer dans l'eau 3,
  pousser une chose 34, souffler 16, souffler sur l'autre 41, bousculer l'autre 25, éclabousser 34,
  nager 6 % du temps. La pareille rendue 44 fois. Faim ou soif au pire 0,26.
- **Ce qu'elles découvrent seules**, dans leurs mots : « lance (branche) → ça lui plaît », « souffle
  sur (coque) → elle n'y arrive pas », « pousse (pierre) → elle n'y arrive pas », « bouscule l'autre →
  ça lui plaît », « éclabousse → ça lui plaît ».
- **Champignons**, une Müne seule, deux jours : jour 1, 5 cèpes et 6 amanites ; jour 2, 3 cèpes et
  0 amanite. Sur l'autre graine essayée : 5 amanites puis 1.
- **Lois** : lancée, une feuille va à 4,2 cases, une branche à 3,0, la balle à 11,1.
- **Bâton** : les deux croisent dans 4 parties sur 4 (78 coups, 29 provocations).
- **Qui imite qui** : la nouvelle-née regarde 61 fois et fait comme une aînée 20 fois ; les aînées,
  0 et 0. Avant « plus elle a vécu, moins elle copie » : 29 contre 22.
- **Visite du cœur de jeu** : au repos 8 % et 0 % ; 55 % du temps à faire autre chose que l'autre.
  Yurasha nage 13 % de la visite.
- **Balle** : suivis 7 sur 10, 6 renvois vers la main, aucun échange entre elles, rapportée 3 fois.
  **Écho** : 9 sur 12, tous justes. **Encouragement** : 5 parties sur 6.

### Trouvé et corrigé en chemin

- **Les plaisirs nouveaux prenaient toute la place.** Au premier jet : 500 gestes de jeu en deux
  heures, l'outil plus découvert en une journée, plus d'appels, le bâton abandonné. Ramenés à
  l'ordre de grandeur de « porter », avec une lassitude commune.
- **Les aînées copiaient la nouvelle-née** dès que le monde offrait plus de gestes qu'elles n'en
  avaient essayé.
- **Une Müne partie jouer ne savait pas que la main était arrivée** : 178 s avant la première
  conduite tournée vers le joueur.
- **Le témoin mangeait des amanites en boucle** et ne dormait plus.
- **Le monde enrichi coûtait trois fois plus cher par pas.**

### Regard critique

1. **Elle lance une chose par minute.** 97 lancers en deux heures à deux : c'est beaucoup, et elle
   court souvent après ce qu'elle vient de lancer. Pas vu à l'écran ; peut-être lassant.
2. **L'équilibre entre besoins et plaisirs est fragile.** Dans une scène, à faim 0,8 et devant un
   joueur, frapper une écorce valait plus (0,109) qu'aller manger (0,084). Chaque geste plaisant
   ajouté est un concurrent de plus pour les besoins. Le réglage tient aux essais, pas à un principe.
3. **Les « activités » sont des gestes rendus, pas des jeux.** La lutte, c'est se pousser à tour de
   rôle ; la bataille d'eau, s'éclabousser ; le volley, se lancer la balle. Pas de règle, pas de but,
   pas de fin. C'est voulu (rien d'écrit), mais Flo attend peut-être des jeux reconnaissables.
4. **La natation n'est qu'un séjour dans le bassin.** Pas de nage dessinée, pas de traversée.
5. **Une jeune ne porte pas de pierre** : pas de ricochets, alors que Flo a cité les cailloux.
6. **Tous les éléments n'ont pas leurs actions.** L'eau, les feuilles, l'herbe, les champignons, la
   balle, les branches : oui. Le sol, les fleurs du décor, le buisson (hors secouer), la source : non.
7. **Le corps ne suit qu'au bâton et à la bousculade.** Souffler, lancer, nager n'ont pas de geste
   propre à l'écran : on lit le fil.
8. **Trois scènes d'essai ont encore été reposées**, et la liste de ce qui est « notable » pendant
   une visite a été allongée. Aucun seuil baissé, mais l'essai de visite juge maintenant un monde
   où il se passe plus de choses par construction.
9. **Rien n'a été vu par un humain, rien mesuré sur un vrai téléphone, aucune porte passée.**

### Prochaine tâche

Avis de Flo. Puis, selon ce qu'il voit : des gestes dessinés (souffler, lancer, nager), des jeux
avec une règle (but, tour), et un principe pour que les besoins gardent la main sur les plaisirs.

## 6 décembre 2026, matin — qui imite qui, et le bâton à deux

Retour de Flo à 8 h 44, après avoir joué : le lancer de la balle marche bien ; il reconnaît les Münes
à la couleur ; il ne voit pas ce que la nouvelle-née apprend des autres, et parfois ce sont les
aînées qui l'imitent. Choix dans `docs/DECISIONS.md` (même date).

### Fait

- Cerveau : l'intérêt pour le geste de l'autre dépend de ce qu'elle sait déjà ; notes « regarde X
  faire » et « fait comme X » ; `tenterLaJoute` et `jouerJoute` (le bâton à deux).
- Monde : frapper le bâton de l'autre ou la toucher du bout ; « toi » dans la perception quand le
  geste de l'autre la vise.
- Page : noms à la place des numéros dans le fil et le carnet ; douze premières fois.
- Essais : « Qui imite qui » et « Le bâton à deux » dans `ensemble.test.ts` ; 62 essais.

### Mesures

Sur le départ refait avec le cerveau final ; 62 essais passent.

- **Qui imite qui**, une nouvelle-née parmi les deux aînées, deux heures, deux âmes : elle regarde
  faire 25 fois et fait comme une aînée 17 fois ; les aînées la regardent 3 fois et ne font jamais
  comme elle. D'un départ à l'autre ce matin : 14 à 25 regards, 8 à 17 imitations, toujours 0 dans
  l'autre sens.
- **Bâton**, une branche posée par la main près de chacune, dix minutes, quatre parties : les deux
  croisent le bâton dans les 4 parties ; 133 coups croisés, 17 provocations. Avant que le bâton posé
  par la main ne « donne l'idée » : 1 à 3 parties sur 4.
- **Visite du cœur de jeu** : au repos 7 % et 0 % ; 49 % du temps à faire autre chose que l'autre.
- **Écho** : 10 réponses sur 12, toutes justes. **Encouragement** : refait davantage dans 5 parties
  sur 6. **Balle** : suivis 7 sur 10, 8 coups, 4 renvois vers la main, aucun échange entre elles,
  rapportée 4 fois, toutes par Nélle, celle qui aime porter.

### Trouvé et corrigé en chemin

- **Yurasha dormait encore au nid en pleine visite** (23 %). Elle se mouille en jouant dans l'eau,
  prend froid, et croyait que dormir réchauffe. De jour et sans sommeil, le froid ne compte plus
  pour dormir : elle rentre se tenir au nid, se réchauffe, repart. Effet de bord du « vécu prime » :
  ses nuits au nid lui avaient appris que c'est le sommeil qui réchauffe.
- **Le bâton ne partait qu'une partie sur quatre** : elles s'éloignaient des branches avant d'y
  penser. Une branche que la main vient de poser lui donne maintenant l'idée.
- **L'essai de la prise attendait trop** avant de rendre le fruit : elle était déjà partie en
  chercher un autre. On le lui rend pendant qu'elle réclame.

### Regard critique

1. **« Fait comme » dit qu'elle a refait le geste, pas qu'elle a compris.** L'intérêt la pousse vers
   la chose ; ce qu'elle en retient est ce que son propre essai lui apprend. C'est de l'imitation
   par attirance, pas par compréhension, sauf pour le buisson.
2. **Les aînées ne regardent presque plus la jeune** : 3 fois en quatre heures. C'est le sens voulu,
   mais un adulte jette quand même un œil ; le réglage est peut-être trop net.
3. **Le bâton est écrit, et il faut que le joueur pose les branches.** 133 coups croisés en quarante
   minutes, c'est beaucoup : pas vu à l'écran, peut-être lassant.
4. **Rien ne distingue une joute d'un coup sur un objet à l'écran**, sauf le bruit et le fil : même
   geste du bras, pas de recul, pas de posture.
5. **Les chiffres bougent d'un départ à l'autre** : aucun échange de balle entre elles ce matin, six
   hier soir. Les seuils tiennent, mais ce que Flo verra dépend de l'histoire tirée.
6. **Le « vécu prime » a des effets de bord** : la sieste pour se réchauffer en était un. Il peut y
   en avoir d'autres que les essais ne regardent pas.
7. **Les vraies constructions ne sont toujours pas faites.**
8. **Aucune porte passée.**

### Prochaine tâche

Avis de Flo. Puis une construction qui change ce qu'elles font, et un corps qui montre la joute.

## 6 décembre 2026, nuit — le vécu prime, apprendre en regardant, robes, nid à garnir

Flo est allé dormir en demandant de régler le défaut du cerveau et d'avancer seul, « en gardant
cette intelligence naturelle ». Il n'a pas pu essayer la balle : le soir, elles dorment.
Choix dans `docs/DECISIONS.md` (même date). Travail fait sans lui : rien de ce qui suit n'a été vu
par un humain.

### Fait

- Mémoire : le vécu prime sur la ressemblance (`Memoire.rappeler`) ; savoir observé (`Memoire.observer`).
- Cerveau : `regarderFaire` (ce que l'autre manipule l'intéresse ; elle retient l'outil qu'elle voit
  réussir) ; façon d'être près de la main pesée par l'âme ; premier écho et premier rapport décidés
  par la curiosité et le goût de porter ; sieste de jour plus coûteuse sans sommeil.
- Monde : `fait` (geste réussi, visible des autres) ; nid à garnir ; feuilles qui reviennent ;
  objet porté disparu sans casse.
- Page : robe et pompons par âme, pastille de couleur près du nom ; heure de jeu décalable (15 h le
  soir) ; « Faire naître une Müne de plus » ; nid garni dessiné ; onze premières fois.
- Essais : `memoire.test.ts`, `ensemble.test.ts` ; 60 essais.

### Mesures

- **Mémoire.** Quatre fruits mangés, puis dix échecs sur une chose qui ressemble à un fruit : la
  réussite attendue de « manger un fruit » reste entre 0,97 et 0,99 (trois âmes). Cas réel, ancienne
  balle remise, graine 7 : réussite 0,98 au lieu de 0,34 ; faim au pire 0,54 au lieu de 1,00.
- **Regarder.** Elle voit l'autre faire tomber un fruit avec une branche : réussite attendue du
  buisson avec une branche 0,15 → 0,70, sans l'avoir essayée. Dans la clairière, une nouvelle-née
  parmi les deux aînées, six heures, trois âmes : les trois comprennent en regardant (au bout de
  0,1 h, 0,5 h et 5,6 h) ; deux l'avaient déjà trouvé seules avant. Faim au pire 0,22 à 0,24.
- **Près de la main**, dix minutes : Yurasha tourne 15 %, sautille 12 %, te regarde 11 %, frappe
  11 % ; Nélle reste près de la main 18 %, te regarde 14 %, tourne 13 %, sautille 12 %. Temps passé
  à faire autre chose que l'autre : 35 % (18 à 26 % avant).
- **Balle**, dix lancers : suivis 9, 13 coups, 4 renvois vers la main, 2 échanges, rapportée 5 fois.
- **Écho**, douze essais : 8 réponses, 7 justes. **Encouragement** : refait davantage dans 4
  parties sur 6.
- **Nid** : trente secondes au nid, froid de 0,80 à 0,59 nu, à 0,44 garni de quatre feuilles.

### Trouvé et corrigé en chemin

- Le monde levait une erreur quand une Müne portait un objet retiré du monde. Trois essais tombaient.
- Mouillée, Yurasha allait dormir au nid en plein après-midi pour se réchauffer : 37 % d'une visite.
- Le premier écho dépendait de gestes voisins dans la mémoire : une réponse sur six sur un départ,
  cinq sur six sur un autre. Il dépend maintenant de sa seule curiosité.
- Deux scènes d'essai dépendaient encore du hasard de l'histoire (branches à quinze cases, objet
  jamais vu). Elles sont posées explicitement.

### Regard critique

1. **Le remède de la mémoire est un réglage, pas une compréhension.** Elle ne sait toujours pas
   pourquoi une balle ne se mange pas ; elle fait seulement davantage confiance à ce qu'elle a vécu.
   Une chose nouvelle qu'elle n'a jamais éprouvée hérite encore de ses voisines, en bien comme en mal.
2. **Apprendre en regardant ne vaut que pour le buisson.** C'est le seul cas où le monde lui montre
   à la fois le geste, l'outil et ce qui tombe. Pour le reste elle ne tire de l'autre qu'un intérêt
   pour la chose. Et dans la mesure à trois, deux nouvelles-nées sur trois avaient trouvé seules
   avant de voir : la preuve qu'un savoir passe vraiment de l'une à l'autre tient à une âme.
3. **Les robes ne sont pas du caractère.** On les distingue à la couleur, pas encore à la conduite :
   35 % d'écart près de la main, c'est mieux, mais les quatre mêmes conduites dominent chez les deux.
4. **Garnir le nid n'a pas de retour visible chez elles.** Elles y ont plus chaud, donc y restent
   moins longtemps pour se réchauffer. Aucune ne garnit exprès, et rien ne montre qu'elle apprécie.
5. **Le bâton et les vraies constructions ne sont pas faits.** Demandés deux fois par Flo.
6. **Trois Münes sur un téléphone : pas mesuré.** Ni la fluidité, ni la lisibilité.
7. **Le départ a été refait huit fois cette nuit**, et les mesures bougent à chaque fois. Les seuils
   des essais tiennent, mais ce que Flo verra dépend de l'histoire tirée.
8. **Aucune porte passée. Rien de ce lot n'a été vu par un humain.**

### Prochaine tâche

Avis de Flo, en journée ou avec l'heure décalée. Puis le bâton à deux et une construction qui change
ce qu'elles font, pas seulement leur confort.

## 5 décembre 2026, 23 h — la balle, et des buts pour le joueur

Retour de Flo à 21 h 16 sur le lot précédent : il ne reconnaît pas les deux Münes sans leur nom ;
il n'a pas compris ce qu'était l'écho ; il ne sait toujours pas quoi faire, à part caresser et
taper. « Pas d'objectif. » Il veut des choses à partager : la balle, le bâton, construire.
Choix dans `docs/DECISIONS.md` (même heure).

### Fait

- Monde : objet `balle`, élan des objets (`vit`), entrée `lancer`, pichenette de la main, coup de
  la Müne qui la fait rouler (visé si la décision porte `vers`). Perception : `roule`, `gesteMain`
  de genre « lancer ».
- Cerveau : `tenterLaBalle` (y court-elle ?) et `jouerBalle` (courir, taper, passer à l'autre,
  renvoyer vers la main, rapporter) ; elle pose la balle devant la main qui s'approche ; elle court
  après ce qu'elle vient de frapper au lieu de frapper dans le vide.
- Page : balle dessinée (violette, facettes qui tournent), lancer d'un geste du doigt, roulement
  sans à-coups, neuf « premières fois » avec leur mode d'emploi, étoile sur la fiche.
- Essais : `src/essais/balle.test.ts` ; essai direct du mécanisme d'encouragement.
- Départ « cœur du jeu » refait avec la balle (193 ko).

### Mesures

- Dix lancers entre les deux Münes, quarante secondes chacun : suivis 8 fois ; 14 coups dans la
  balle ; 3 renvois vers la main ; 1 échange entre elles ; rapportée 2 fois, une fois par chacune.
  D'un réglage à l'autre ce soir : suivis 5 à 9, échanges 0 à 6, rapportée 2 à 6.
- Dans la page, au doigt (téléphone simulé) : la balle part, elles courent, deux premières fois
  cochées en trois lancers.
- Écho : 4 réponses sur 6, les 4 justes. Encouragement : note comprise 6 fois sur 6 ; geste refait
  davantage dans 3 parties sur 6.
- Visite du cœur de jeu, main qui va de l'une à l'autre : au repos 0 % et 0 % ; 26 % du temps à
  faire autre chose que l'autre.

### Trouvé et corrigé en chemin

- **La balle ressemblait trop à un fruit.** La graine 7 a vu sa faim monter à 1,00 : ses échecs à
  manger la balle se reportaient sur « manger un fruit » (réussite crue 0,34). Balle rendue plus
  molle et plus grosse : réussite 0,96, faim au pire 0,49. La mémoire généralise par ressemblance
  sans garde-fou ; c'est une fragilité du cerveau, pas seulement de la balle.
- **Mauvais diagnostic d'abord** : j'ai cru à un défaut d'obstination devant le buisson et ajouté
  deux règles de faim. Elles cassaient la recherche de l'outil. Retirées.
- **Celle qui aime porter gardait la balle** : plus de jeu possible. Elle la pose maintenant devant
  la main qui s'approche.
- **Trois essais anciens dépendaient du hasard d'une histoire** (fruit pris à treize cases d'elle,
  fruit rendu hors de sa vue, « mains vides » qui ne l'étaient pas). Leur scène est maintenant posée
  explicitement. Aucun seuil n'a été baissé.
- **L'essai d'encouragement exigeait un effet que les mesures ne montrent pas.** Il exige
  maintenant le mécanisme (plaisir ajouté, borné, qui s'éteint) et consigne l'effet mesuré.

### Regard critique

1. **Le jeu de balle est écrit, pas appris.** Courir, taper, passer, rapporter sont des conduites
   programmées avec des tirages. Elle n'a rien découvert : c'est moi qui ai décidé qu'une balle se
   poursuit. Ce qui lui appartient est mince : y aller ou non, s'en lasser, le goût de rapporter.
2. **Les deux âmes ne se distinguent pas à la balle.** Nélle aime porter et Yurasha non, mais les
   deux rapportent à peu près autant. Flo ne les reconnaissait déjà pas sans leur nom ; ce lot n'y
   change rien. Rien dans leur corps, leur allure ou leur voix ne les sépare assez.
3. **Les chiffres bougent beaucoup d'un réglage à l'autre** (échanges 0 à 6). Un seul scénario de dix
   lancers ne suffit pas à dire ce que Flo verra.
4. **L'encouragement n'a pas d'effet démontré sur dix minutes** : 3 parties sur 6.
5. **Les premières fois sont une liste, pas un but de jeu.** Elles disent quoi essayer. Elles ne
   donnent ni enjeu ni progression, et rien de nouveau ne s'ouvre quand on en coche une.
6. **Rien à construire, pas de bâton.** Demandés par Flo, pas faits.
7. **La balle peut finir dans l'eau profonde.** La Müne ne l'y suivra pas ; le joueur peut la
   reprendre. Pas essayé.
8. **Toujours rien sur un vrai téléphone.** Le geste de lancer n'a été éprouvé qu'en simulation.
9. **Aucune porte passée.**

### Prochaine tâche

Avis de Flo sur la balle. Puis ce qu'il a demandé : le bâton à deux, garnir le nid, construire. Et
ce qui manque pour les reconnaître sans leur nom : allure, voix, gestes propres à chaque âme.

## 5 décembre 2026, nuit — le cœur du jeu : deux Münes, l'écho, l'encouragement

Demande de Flo : relire le cahier des charges, avancer, plus de possibilités. L'écart est dans
`docs/ECART.md`, les choix dans `docs/DECISIONS.md` (même date). Une seule discussion code désormais.

### Fait

- Départ « cœur du jeu » : `outils/coeur.ts` fabrique `src/donnees/coeur.json` (184 ko) : Yurasha
  (âme 2718, hardie, aime le bruit, indifférente à la main) et Nélle (âme 2, timide, aime porter,
  cherche la main), trois jours de vie, six visites, 155 notes de carnet. La page s'ouvre dessus.
- Page : plusieurs Münes, nom tiré de l'âme, choix de celle qu'on suit (la toucher ou toucher son
  nom), carnet et fiche par Müne, fil préfixé du nom, bouton « Cœur du jeu » dans le menu.
- Cerveau : compagnie d'une autre Müne (instinct éveillé à la première rencontre) ; encouragement
  par la caresse (`Memoire.encourager`, supplément borné à 0,25) ; jeu d'écho (`repondre`).
- Monde : perception `gesteMain` (elle voit la main frapper une chose) ; les fruits pourrissent
  après deux heures à terre.
- Essais : `src/essais/coeur.test.ts` (quatre essais). 50 essais passent, en neuf minutes.
- Outils : `outils/coeur.ts`, `outils/deux.ts`, `outils/visite-coeur.ts`.
- Recherche : ce qui a marché et raté dans Creatures et Black & White (voir plus bas).

### Mesures

| Sur le départ « cœur du jeu », dix minutes | Yurasha | Nélle |
| --- | --- | --- |
| Main qui va de l'une à l'autre : au repos | 0 % | 0 % |
| Main posée près de Yurasha : au repos | 0 % | 0 % |
| Personne : au repos | 20 % | 38 % |
| Main qui suit : ce qu'elles font surtout | sautille 15 %, tourne autour 15 %, te regarde 12 %, frappe 11 % | sautille 24 %, tourne autour 22 %, renifle 16 %, te regarde 12 % |
| Temps passé à faire autre chose que l'autre | 29 à 34 % | |

- Écho : trois coups de la main sur une chose posée près d'elle. Elle répond 5 fois sur 6, et les
  5 fois par trois coups. Dans la page, au doigt : deux essais, « 1 coup pour 1 » puis « 3 pour 3 ».
- Encouragement : sur 6 parties, la note « se sent encouragée » apparaît 6 fois ; le geste
  encouragé est refait davantage dans 4 parties (2 → 6, 2 → 6, 5 → 7, 9 → 17), moins dans 2
  (23 → 6, 16 → 10).
- Deux Münes, trois jours : faim relevée toutes les douze heures, 0,27 au plus ; onze fruits à terre
  à la fin. Le pire entre deux relevés n'a pas été mesuré sur cette version.
- Essai de visite (une Müne, inchangé) : il passe. Main posée, au repos 1 à 4 % ; seulement
  regardée, 10 à 30 % ; personne, 64 à 76 %.

### Trouvé et corrigé en chemin

- **Elles frappaient la moitié du temps quand la main les suivait** (54 % et 47 %). Cause : tout
  bruit entendu près de la main marquait la chose comme « montrée par la main », y compris les
  bruits que la Müne faisait elle-même. L'intérêt se rallumait à chaque coup et passait outre la
  lassitude. Seuls les vrais coups de la main comptent maintenant : 11 % et 3 %.
- **280 fruits à terre après trois jours** : rien ne les faisait disparaître.
- **Première version de l'encouragement sans borne** : après six visites où la main caressait sans
  choisir, Yurasha frappait 73 % du temps. C'est le défaut de Creatures 2. Le supplément est borné
  et s'éteint.
- **Écho par le son seul** : elle comptait mal et répondait aux coups de l'autre Müne.

### Ce que disent les jeux de référence

- Creatures : au début, la main ne sait que chatouiller ou taper ; c'est ce qui fait apprendre. Le
  Norn n'est pas obligé d'obéir. Creatures 2 a souffert d'un excès de signaux de récompense : les
  Norns faisaient des choses inutiles au lieu de manger et dormir.
- Black & White : apprendre par l'exemple, la pratique et le renforcement. Reproche fréquent des
  joueurs : on ne sait pas ce qu'on est en train de récompenser.
- Ce qu'on en tire ici : dire ce qui a été encouragé (fait) ; borner l'encouragement (fait) ;
  l'apprentissage par l'exemple reste à faire (démonstration, imitation).

### Regard critique

1. **Près de la main, elles font presque la même chose.** Sautiller, tourner autour, renifler,
   regarder : 60 à 75 % du temps pour les deux. C'est la suite tirée au sort de « la visite ». Deux
   âmes opposées ne se distinguent là que par les proportions. Un jeune animal apporterait un objet,
   provoquerait, se lasserait.
2. **L'encouragement n'est pas prouvé.** Quatre parties sur six, c'est le seuil de l'essai, et les
   comptes varient beaucoup d'une partie à l'autre. Sur un geste déjà fréquent, l'effet est nul ou
   inverse. Il faut le juger sur plusieurs visites, pas sur dix minutes.
3. **L'écho est une conduite écrite, pas apprise.** Elle compte juste parce que le compte est
   programmé. Ce qui lui appartient : y jouer ou non, et y prendre goût. Au doigt, le premier essai
   n'a compté qu'un coup sur trois : cause non cherchée.
4. **Les deux Münes s'ignorent presque.** Elles dorment au même nid et se regardent quand elles se
   retrouvent. Aucun jeu à deux, aucune imitation, aucune dispute pour un fruit.
5. **Celle dont la main est loin ne vient pas.** Elle sait que le joueur est là, elle s'active,
   mais elle ne cherche pas la main à plus de six cases.
6. **Le monde n'a pas grandi.** Six sortes d'objets, les mêmes gestes. Yurasha, seule, retombe en
   deux minutes sur « rien ne lui dit » : toutes ses envies sont négatives. C'est la pauvreté du
   monde, pas un réglage.
7. **La confiance est à 1,00 dès le premier jour** pour deux âmes opposées. Trop rapide, déjà noté.
8. **Le départ n'est pas rejoué par un essai** : le refaire prend cinq minutes. L'essai vérifie le
   fichier livré, pas qu'il sort bien du script.
9. **Aucune porte passée.** Rien n'a été mesuré sur un vrai téléphone avec deux Münes.

### Prochaine tâche

Attendre l'avis de Flo sur cette page. Puis, dans l'ordre de `docs/ECART.md` : objets nouveaux avec
un usage à découvrir, garnir et couvrir ; carnet des premières fois ; puis le lot J1d (demande
d'aide, couper et lancer, blessure, soin, imitation).

## 5 décembre 2026, soir — la visite : présence, contact, réaction à la main

Flo a dit oui à la proposition de 17 h. Choix de conception dans `docs/DECISIONS.md` (« la visite d'abord »).

### Fait

- Monde : entrée `presence` ; elle sent la main à six cases au lieu de trois ; la présence calme le
  manque de contact sans le combler.
- Cerveau (`vivant.ts`) : elle remarque l'arrivée du joueur, lui fait fête si elle a confiance, sort
  d'une sieste de jour ; sa présence la met en train ; près de la main, une suite de petites
  conduites ; une main qui vient d'arriver l'attire pendant une demi-minute ; confiance plus rapide,
  peur réservée à la main qui fonce ou s'agite tout contre elle ; la main lui prend ce qu'elle
  visait, elle regarde puis réclame, et se souvient qu'on le lui a rendu ; une caresse la réveille.
- Page : annonce de la présence, main bridée à douze cases par seconde sous le doigt, regard levé
  vers le joueur, poses (fête, sautille, renifle, réclame).
- Essais : `src/essais/visite.test.ts` (cinq essais à seuils) ; essai de l'outil réécrit ; 46 essais
  passent, en sept minutes environ.
- Outil : `outils/visite.ts`.

### Mesures (essai de visite, Müne d'un jour, dix minutes, âmes 2 et 5)

| | Main posée, calme | Seulement regardée | Personne |
| --- | --- | --- | --- |
| Au repos | 0 à 4 % | 23 à 32 % | 69 à 80 % |
| Plus long repos d'affilée | 0 à 25 s | 32 à 35 s | 38 à 60 s |
| Conduites tournées vers le joueur | 52 à 76 % | 0 à 7 % | 0 à 5 % |
| Première conduite vers la main | après 2 à 9 s | | |
| Minutes sans rien de notable | 0 | 0 | 0 à 2 |

- Confiance, dix minutes de main calme : 0,32 → 1,00. Main agitée tout contre elle : 0,32 → 0,00.
- La main prend le fruit visé : « te regarde faire → réclame » dans la demi-seconde.
- Dans la page construite, sur un écran de téléphone, un seul toucher à trois cases d'elle : elle
  s'approche, observe, vient renifler, sautille ; confiance 0,37 → 0,46 en vingt secondes.
- Seule, douze âmes, 24 heures : aucune au-dessus de 0,9 de faim, pire faim 0,32 à 0,56.

### Défauts trouvés en chemin

- **La vraie cause des famines** : un moyen de faire tomber les fruits dont elle attendait peu
  (fruit mangé une seule fois, secousse qui rate souvent) ne comptait pas comme un remède. Elle
  croyait donc sa faim sans remède et explorait des heures. Les deux corrections de l'après-midi
  ne traitaient qu'un cas voisin. Corrigé à la racine ; à surveiller quand même.
- **Un bruit entendu près du bord** l'envoyait vers un point hors de la clairière, jusqu'à renoncer. Corrigé.
- **Elle ne remarquait pas un doigt posé à trois cases** si elle regardait ailleurs, et s'en allait. Corrigé.
- **Le doigt allait trop vite pour elle** : tout glissement ordinaire tout près comptait comme un
  geste brusque. C'est très probablement la peur que Flo a vue.

### Regard critique

- **Je n'ai toujours rien vu en mouvement.** Poses sur captures, page pilotée par un toucher
  simulé, chiffres. Le verdict est à Flo.
- **Le jeu près de la main est une suite tirée au sort** de six conduites, pas un comportement
  appris : c'est exactement le genre de chose qui peut se sentir comme « un programme » au bout de
  quelques minutes. Sautiller et tourner occupent 25 à 40 % d'une visite main posée.
- **Seulement regardée, elle ne vient pas vers le joueur** : elle le remarque à l'arrivée, puis vit
  sa vie (0 à 7 % de conduites pour lui). Rien ne dit « regarde-moi ».
- **La confiance se gagne peut-être trop vite** : apprivoisée en une visite, il n'y a plus d'arc.
- **Elle réclame, mais ne vient pas forcément** prendre dans la main ensuite : méfiante, elle part
  manger ailleurs.
- **La nuit** (après 21 h 30 à l'heure du joueur) elle dort et seule une caresse la réveille : une
  visite du soir reste pauvre.
- **La page ouverte vaut présence**, même téléphone posé : l'entrain baisse au bout de cinq minutes
  sans geste, sans jamais retomber à zéro.
- **L'idée d'aller chercher un outil ne vient plus seule en un jour** (aucune âme sur douze) : elle
  mange assez sans cela. Le mécanisme marche quand la situation est posée.
- **Les hésitations et la surprise de l'étape 1 n'ont pas été rendues plus visibles** : elles se
  remarqueront peut-être mieux maintenant qu'elle fait quelque chose, ou pas.
- **Beaucoup de constantes réglées en une soirée sur deux à quatre âmes.**

### Prochaine tâche

1. Avis de Flo, dix minutes en vitesse normale : pose un doigt près d'elle et laisse-le ; prends-lui
   le fruit qu'elle va chercher, puis rends-le-lui ; regarde-la sans toucher.
2. Selon son avis. Pistes prêtes : qu'elle apporte une chose à la main ; qu'elle appelle le joueur
   qui regarde sans toucher ; ralentir la confiance ; la visite de nuit.

---

## 5 décembre 2026, 17 h — retour de Flo sur l'étape 1 : rien n'a changé à ses yeux

Flo a joué dix minutes en vitesse normale. Ses mots : il ne se passe pas grand-chose ; elle a peur
de sa main, donc le contact est difficile ; il a retiré un fruit, elle est allée prendre l'autre,
pas loin ; il n'a pas vu de changement avec avant. **L'étape 1 n'a pas atteint son but.**

### Ce que la mesure dit, après coup (`npx vite-node outils/visite.ts 1,2,5,6 20`)

Dix minutes de visite sur une Müne de vingt heures, quatre âmes, sans la main, la main posée, la
main qui la suit doucement :

- **Elle est immobile 76 à 93 % du temps**, et « se repose » 20 à 65 %, avec ou sans la main.
- 0 à 9 hésitations de deux à trois secondes, 0 ou 1 surprise : noyées dans le repos.
- Avec une main lente, elle n'a jamais peur et vient près de la main en 1 à 8 minutes, pour 1 à 7 %
  du temps seulement. La peur que Flo a vue n'est donc pas reproduite : soit son doigt arrive trop
  vite pour elle, soit sa Müne gardée d'hier se méfiait déjà. Sans sa partie, je ne peux pas trancher.

### Regard critique

- **J'ai mesuré la mauvaise chose.** Vingt-quatre heures seule, jamais dix minutes de visite. Le
  budget « repos 55 à 65 % » était même une cible de J1b : le défaut est voulu par construction.
- **L'essai de la surprise ne correspond à rien en jeu** : il efface le fruit sans que rien ne le
  prenne. En vrai elle voit la main le prendre, aucune attente n'est contredite, elle va ailleurs.
- **Trois retours de Flo disent la même chose** (4 décembre deux fois, 5 décembre) et j'ai répondu
  par des organes dont l'effet est rare. Ce qui manque est la densité de ce qui se voit et de ce
  qu'il peut faire en dix minutes.

### Proposé à Flo, accepté à 17 h 15 (voir l'entrée du soir, plus haut)

- Un essai de visite scripté, à passer avant de lui redonner la page, avec des seuils.
- Dans l'ordre : sa présence la met en train (le repos se prend quand il n'est pas là) ; un premier
  contact rapide avec un doigt calme ; une réaction à ce que la main fait devant elle.
- Pas de nouvel organe tant que la visite ne passe pas.

---

## 5 décembre 2026, après-midi — J1d étape 1 : espace de travail, oscillateurs, intention visible

Flo a accepté de fondre une première version de l'espace de travail et des oscillateurs dans
l'étape 1, et fixé le plafond de l'API à 0,10 € par jour. Choix de conception dans `docs/DECISIONS.md`.

### Fait

- `src/cerveau/organes/espace.ts` : les envies se disputent la place (accumulateurs concurrents à
  fuite). Le choix n'est plus un tirage d'un coup : il prend du temps, et ce temps dépend de l'écart
  entre les envies. Pendant ce temps elle regarde ce qui mène, s'y engage à demi, se ravise.
- `src/cerveau/organes/oscillateurs.ts` : quatre horloges propres à chaque âme (souffle, attention,
  agitation, élan), couplées entre elles et à l'éveil.
- `vivant.ts` : délibération, surprise (attente contredite), arrêt devant une chose jamais vue,
  « poser pour avoir les mains libres », lassitude de secouer séparée de celle de frapper.
- `Decision` : `rythme`, `tension`, `rival`, `rivalVers`, `surprise`, pour le jeu d'acteur et, plus
  tard, pour l'interprète.
- Page : le corps immobile se tourne après les yeux ; le regard glisse au lieu de sauter ; pose
  d'hésitation (mains jointes, une antenne vers chaque envie, balancement, coups d'œil vers l'autre
  chose) ; pose de surprise (yeux agrandis, bouche ronde, bras écartés, recul) ; souffle et petits
  gestes au repos réglés sur ses horloges.
- Essais : `src/essais/intention.test.ts` (sept essais). 41 essais passent, en cinq minutes environ.
- Outils : `outils/rythme.ts` (hésitations, surprises, tempo), `outils/outils-et-faim.ts` (outils
  compris, idée, faim, âme par âme).
- Page publiée sur le même artefact (`npm run build`, deux fichiers, ancien script retiré).

### Mesures (quatre âmes, 24 heures seules, `npx vite-node outils/rythme.ts 1,2,5,6 24`)

- **Hésitations visibles** (1,5 s ou plus, avec changement de meneuse, enjeu réel) : 5 à 14 par heure
  d'éveil selon l'âme, soit une toutes les quatre à douze minutes ; 1,5 à 4,8 secondes ; 0,2 à 0,5 %
  du temps d'éveil ; 9 à 27 % d'entre elles comportent des pas vers l'une des deux choses.
- **Temps passé à se décider** : 4 à 7 % de l'éveil ; une décision ordinaire prend 0,7 seconde.
- **Surprises** : 3 à 41 par jour. **Choses remarquées** : 29 à 88 par jour.
- **Tempo** : souffle de 2,9 à 4,5 secondes, attention de 1,8 à 2,5 secondes, agitation de 6 à
  12 secondes, élan de 26 à 29 minutes.
- **Journées** : sommeil 20 à 26 %, repos 53 à 61 %, comme avant l'étape (20 à 27 % et 53 à 65 %).
- **Douze âmes, 24 heures** (`outils/outils-et-faim.ts`) : aucune au-dessus de 0,9 de faim, pire faim
  de 0,33 à 0,55 (0,38 à 0,83 avant l'étape). Une âme a eu froid à 1,00 pendant une minute.
- **Coût d'un pas** : 39 microsecondes contre 26, parce qu'elle remet en question ce qu'elle fait
  plus souvent selon son horloge d'attention. Le rattrapage d'absence rejoue donc moins de temps
  dans ses six secondes.

### Défauts trouvés en chemin

- **Version intermédiaire ratée** : la délibération réveillait une Müne endormie à chaque somme
  achevé, d'où 23 000 décisions par jour et un tiers de l'éveil passé à se décider. Corrigé.
- **Boucle de sommeil, antérieure à cette étape et toujours là** : la nuit, reposée, son envie de
  dormir s'achève aussitôt et se rechoisit aussitôt, jusqu'à 150 000 fois par jour. Sans effet
  visible, mais c'est du calcul perdu et un signe que « dormir sans besoin » est mal posé.
- **Famine, une chose inutile en main** : antérieure elle aussi, apparue sur 2 parties sur 16 avec
  les nouveaux organes contre 0 sur 14 avant. L'écart n'est pas probant, la cause oui : elle ne
  pouvait ni secouer à mains nues ni lâcher ce qu'elle tenait, et partait explorer sans fin. Corrigé
  par les deux changements notés dans les décisions.

### Regard critique

- **Je n'ai pas vu la page en mouvement.** Les poses sont vérifiées sur captures, la page chargée
  sans erreur sur un téléphone émulé. Si l'hésitation se lit en vitesse normale, seul Flo peut le dire.
- **La pose d'hésitation est discrète** sur image fixe : mains jointes et antennes à peine écartées.
- **Beaucoup d'hésitations sont entre deux gestes sur la même chose** (prendre ou frapper la
  branche) : le regard n'a alors rien à alterner. Les plus lisibles, entre deux endroits, sont une
  minorité que je n'ai pas comptée.
- **Une à deux hésitations par visite de dix minutes** : c'est rare comme demandé, peut-être trop
  pour être remarqué.
- **L'élan ne se voit pas dans les mesures** : l'activité par tranche de cinq minutes varie autant
  avec ou sans oscillateurs. Aujourd'hui ils donnent un tempo au souffle, aux petits gestes et à
  l'attention, pas des périodes d'activité.
- **Avec enjeu, le choix est devenu presque toujours celui de la meilleure envie** ; la variété
  vient des choix sans enjeu. Le trait « température » du génome pèse donc moins qu'avant sur ce
  qui compte.
- **L'espace de travail ne diffuse encore qu'à la volonté et à l'affichage.** Mémoire et émotions n'y
  sont pas branchées : c'est une concurrence pour l'action, pas encore un espace commun aux organes.
- **Les outils sont compris beaucoup plus tôt** (dès la première heure pour la plupart, contre trois
  à onze heures) depuis que secouer n'est plus freiné par la lassitude du tambour. Cela retire peut-être
  au joueur le plaisir de montrer. À juger par Flo.
- **L'idée d'aller chercher un outil reste rare** : une âme sur douze en 24 heures.
- **Une surprise sans le joueur est rare et peu spectaculaire** ; celle qu'il provoque en retirant
  un fruit n'est vérifiée que par un essai automatique.
- **Sauvegardes anciennes** : elles se rechargent (horloges tirées de l'âme), sans avoir été essayées dans la page.

### Prochaine tâche

1. Avis de Flo sur la page en vitesse normale, sans panneau : voit-il l'intention avant le geste,
   l'hésitation, la surprise quand il retire un fruit ?
2. Selon son avis : renforcer la pose, ou la fréquence, ou passer à l'étape 2 (la demande d'aide).
3. Dus : boucle de sommeil, élan sans effet mesurable, diffusion de l'espace de travail aux autres organes.

---

## 5 décembre 2026, après-midi — conception : les cinq preuves, l'interprète

Aucun code dans cette session. Flo s'est demandé si un modèle de langue placé comme cerveau ferait
mieux que le cerveau maison. Réponse discutée : à court terme il paraîtrait plus intelligent, pas
plus vivant, et ce serait la créature de tout le monde. Décisions écrites dans `docs/DECISIONS.md`
(section du même nom) et reportées dans `docs/LOT-J1d.md` : cinq preuves observables, le modèle de
langue comme interprète du cerveau (et à l'œuvre la nuit), deux étapes ajoutées en tête du lot.

### Regard critique

- **Le lot grossit encore** : sept étapes au lieu de cinq, alors qu'il était déjà jugé gros ce matin.
  Raison d'accepter : les deux nouvelles étapes visent le défaut que Flo voit en premier (statique,
  « un programme »), que couper et lancer ne corrigeraient pas.
- **L'intention visible est du jeu d'acteur** : rien ne garantit que le dessin à facettes actuel
  suffise à faire lire un regard qui part avant le corps.
- **La parole n'a aucun support dans le code** : pas de modèle de langue branché. Flo a choisi
  Sonnet pour les phrases rares et a prévu la clé ; rien ne dit encore où la clé vivra, et une clé
  mise dans la page publiée serait lisible par tous. La demande d'aide sans mots est faisable tout
  de suite ; avec des mots, non.
- **Le cerveau est loin d'être complet**, constat fait avec Flo, qui n'a pas encore l'impression
  d'avoir quelqu'un : réseau liquide, oscillateurs, espace de travail et rêve ne sont pas commencés,
  la mémoire n'a qu'un niveau vu dans le code, l'âme une douzaine de variables. Proposition de
  Claude, sans réponse de Flo pour l'instant : fondre une première version de l'espace de travail
  et des oscillateurs dans l'étape 1, pour que l'hésitation naisse du cerveau et non de deux
  scores proches.
- **Les preuves 3 et 5 ne sont pas servies par ce lot** : l'idée de l'outil vient tard (J1c), et la
  divergence demande deux Münes.
- **Le buisson de J1c n'a toujours pas été joué par Flo**, et la demande d'aide s'appuie dessus.

### Prochaine tâche

Étape 1 du lot : l'intention visible. L'ordre de `docs/LOT-J1d.md` remplace la « Prochaine tâche »
de ce matin, plus bas. Les numéros ont changé : couper et lancer est l'étape 3, le monde
qui s'étend l'étape 7 (« étape 5 » dans l'entrée de ce matin).

---

## 5 décembre 2026, matin — conception : le lot J1d

Aucun code dans cette session. Flo a demandé si le jeu pouvait se modifier lui-même selon le désir
d'une Müne (les champignons), puis une synthèse de toute la discussion et son regroupement en lot.
Écrit : `docs/LOT-J1d.md` (synthèse, lot en cinq étapes, porte, questions ouvertes) et la décision
du 5 décembre dans `docs/DECISIONS.md`.

### Regard critique

- **Le lot est gros** : cinq étapes dont deux (imitation, monde qui s'étend) sont des morceaux de
  cerveau entiers. Il faudra le jouer étape par étape, pas le livrer d'un bloc.
- **L'étape 5 dépend de l'API** pour sa forme complète ; son repli sans API doit être écrit d'abord.
- **Le buisson de J1c n'a toujours pas été joué par Flo.**

### Prochaine tâche

Étape 1 du lot : couper et lancer, avec l'essai du jouet. L'ordre de `docs/LOT-J1d.md` remplace les
listes « Prochaine tâche » plus bas.

---

## 4 décembre 2026, nuit — J1c, un problème à résoudre : le buisson

Flo, de retour après 2,7 heures : **une fenêtre « elle a vécu sans toi » impossible à fermer**, donc
plus d'accès au menu. Puis : passer à la suite, faire évoluer le projet, corriger ce qui est mauvais.

**Écart à signaler.** Cette étape a été écrite sans avoir relu `docs/DECISIONS.md` : une autre
session avait entre-temps fixé avec Flo la boucle de jeu (outils du joueur, imitation) et proposé
l'ordre « couper et lancer, puis imitation, puis plan ». Le buisson va dans le sens de ces décisions
(un outil que la Müne finit par employer seule, un geste de la main qu'elle remarque et reprend,
une trace à lire au retour), mais il a pris la place prévue pour couper et lancer, et le plan est
arrivé avant l'imitation. Rien n'est à défaire ; l'ordre est repris ci-dessous.

### Le blocage au retour

Reproduit sur un téléphone émulé et ralenti : aucune erreur, mais rejouer 2,7 heures prenait
55 secondes, sans aucun bouton pendant ce temps. Corrigé :

- le bouton est là dès l'ouverture (« Passer et la retrouver ») ;
- le rattrapage s'arrête de lui-même après six secondes ; ce qui n'a pas pu être rejoué est sauté et dit ;
- l'affichage n'est plus redessiné à chaque image pendant le rattrapage (sept fois plus de pas par seconde) ;
- une erreur dans la boucle ne peut plus figer la page.

Même scène après correction : six secondes et demie, 98 minutes rejouées sur 2,7 heures.
**Le pas grossier hors écran reste à écrire** : sur un appareil lent, une longue absence est en partie sautée.

### La suite : pourquoi le buisson

Constat : le monde ne lui posait aucun problème. Tout se mangeait par terre ; prévoir plusieurs
gestes n'aurait rien changé à ce qu'on voit. Un cerveau plus capable ne se montre que devant une
difficulté.

- **Les fruits sont dans le buisson.** Il en porte jusqu'à quatre, visibles, un de plus toutes les
  dix minutes. Il faut le secouer : 5 % de chances par coup à mains nues, jusqu'à 85 % avec une
  chose longue et rigide (la branche ; l'écorce moins bien ; la feuille pas du tout).
- **La main du joueur peut secouer le buisson** (un tapotement) : un fruit tombe. Elle le remarque.
- **Mémoire de ce qu'un geste fait apparaître** : quand une chose nouvelle surgit près d'elle pendant
  un geste réussi, la trace le retient ; trois réussites sans rien, et elle n'y croit plus.
- **Voir plus loin que le geste** : la valeur d'un geste compte ce qu'il fait apparaître (secouer →
  un fruit à manger) et, pour « prendre », ce que la chose permettra une fois en main (une branche →
  secouer → manger). Trois gestes d'avance au plus, sur des valeurs apprises.
- **Outils par ressemblance** : le souvenir « secouer avec ceci » est un vecteur lié à ce qu'elle
  tient ; deux outils qui se ressemblent se valent. C'est le premier usage réel des vecteurs sur la conduite.
- **Instinct** : secouer à mains nues, sans grand espoir. L'outil, lui, se découvre. Affamée devant
  des fruits hors d'atteinte, elle essaie ce qu'elle n'a pas encore essayé.
- **Sommeil mieux tenu par la nuit** : plaisirs, curiosité et ennui pèsent moins la nuit, dormir
  sans grande fatigue y coûte moins et coûte plus le jour.
- 34 essais (environ cinq minutes), dont le monde du buisson, la découverte de l'outil, et un
  balayage de trois âmes.

### Mesures

- Monde, 200 coups : voir l'essai « BUISSON » (mains nues une dizaine de fruits, branche plus de 150).
- Âme 6, 24 heures seule : réussite attendue à mains nues 0,20, avec une branche 0,94 ; à 22 heures
  de vie, « a une idée : prendre branche pour secouer le buisson ». Âme 3 : 0,17 contre 0,96.
- Quatre âmes, 24 heures : faim au pire 0,43 à 0,80, jamais au-dessus de 0,9 ; 11 à 14 repas ;
  sommeil 22 à 27 % de la journée et 35 à 49 % de la nuit (28 à 36 % avant) ; actives 14 à 20 %.

### Regard critique

- **Le plan est étroit** : il ne connaît que deux enchaînements (un geste qui fait apparaître une
  chose à manger ; prendre une chose pour secouer le buisson). Ce n'est pas un planificateur général,
  et « ce que permet une chose en main » ne regarde que le buisson.
- **Elle ne pose pas ce qu'elle porte pour prendre un outil** : si elle tient une coque, l'idée ne vient pas.
- **L'idée vient tard** (22 heures pour l'âme 6) et pas chez toutes en une journée : elle découvre
  l'outil en tenant une branche par hasard, et secouer à mains nues en insistant marche assez pour
  qu'aller chercher une branche ne s'impose que quand la faim est forte.
- **Réglage fragile, encore** : à 3 % de chances à mains nues, une âme sur quatre se laissait mourir
  de faim sans plus rien tenter ; à 5 %, toutes mangent. La marge est mince.
- **Une âme a atteint 1,00 de faim une fois** dans une série précédente ; l'essai de balayage ne
  couvre que trois âmes sur douze heures.
- « Montrer » le buisson attire son attention ; elle n'apprend pas pour autant le geste en le voyant.
- La page n'a pas été rejouée par un humain depuis ces changements ; le dessin des fruits et la
  secousse du buisson ne sont vérifiés que sur capture.
- Toujours vrai : confiance tenue par un nombre, appel peu sensible aux réponses, tambour pour toutes.

### Prochaine tâche

Dans l'ordre des décisions de fin de soirée, sous réserve de l'accord de Flo :

1. Avis de Flo sur le buisson : voit-on une intention quand elle a faim ? A-t-on envie de secouer, de montrer ?
2. **Couper et lancer**, deux outils du joueur, joués d'abord sur le cerveau témoin (essai du jouet).
   Secouer le buisson est un premier geste de ce genre, à juger comme jouet lui aussi.
3. **Imitation** d'un geste de la main : aujourd'hui elle s'intéresse à ce que la main a touché, elle
   ne reprend pas le geste vu.
4. Généraliser le plan (poser pour prendre, remplir pour boire plus loin), blessure et soin.
5. Pas grossier hors écran. Mesure sur un vrai téléphone.

---

## 4 décembre 2026, fin de soirée — conception : la boucle de jeu

Aucun code dans cette session. Flo craint un jeu trop intellectuel, sans plaisir d'action. Décisions
écrites dans `docs/DECISIONS.md` (section du même nom) : plusieurs outils, chaque outil est une
question posée au cerveau, boucle en cinq temps (faire, réagir, imiter, faire seule, nouvel outil),
la main peut blesser ou tuer par inadvertance ou par volonté ; on commence par la blessure, plus ou
moins grave selon l'outil, et elle se soigne.

### Regard critique

- **Le prototype n'a aujourd'hui aucun geste plaisant en lui-même.** Déplacer, faire sonner, donner
  et caresser servent la relation ; aucun n'est un jouet. C'est le manque le plus grave pour le jeu.
- **L'imitation n'existe pas** (« montrer n'est pas enseigner », voir plus bas) : les temps 3 et 4
  de la boucle sont entièrement à écrire.
- **Rien ne dit encore que la boucle amuse** : elle est écrite, pas jouée.

### Prochaine tâche

Remplace l'ordre proposé plus bas, sous réserve de l'accord de Flo :

1. **Couper et lancer**, joués d'abord sur le cerveau témoin (essai du jouet).
2. **Réactions distinctes** des Münes à ces deux outils, puis **imitation** d'un geste de la main.
3. **Plan sur plusieurs gestes**, pour qu'elle refasse seule ce qu'elle a appris.
4. Toujours dus : balayage d'âmes en essai, mesure sur un vrai téléphone, à-coup du sol.

---

## 4 décembre 2026, soir — J1b, présence et apprivoisement

Retour de Flo après avoir joué J1a : la direction du dessin est bonne, le son convient, mais **elle
reste statique en vitesse normale, on voit une succession de gestes plutôt qu'une vie, on sent le
programme, et rien ne donne envie de rester dix minutes**. Il ne pouvait pas se promener dans la
clairière, la caresse ne se voyait pas, l'affichage n'était pas tout à fait fluide.

Lecture : le défaut n'est pas dans ce qu'elle apprend, mais dans l'absence de réaction au joueur,
dans un mouvement fait de blocs, et dans l'absence de but pour le joueur. L'ordre de J1 change donc :
la présence et la relation passent avant le plan sur plusieurs gestes et le réseau liquide.

### Fait

- **Attention** : un bruit, la main qui arrive ou qui surgit, une caresse l'interrompent. Elle
  s'arrête, se tourne, dresse les antennes, puis reprend ou change d'avis aussitôt.
- **Éveil** : une grandeur continue (émotions, sommeil, nuit, ennui) qui règle son allure, le temps
  qu'elle met à se mettre en route, la fréquence de ses petits gestes.
- **Allures** : `Decision.allure`. Elle flâne, marche, trotte vers ce qui presse, court quand elle a
  peur ; elle s'élance et ralentit au lieu de partir et de s'arrêter net.
- **Temps d'arrêt avant de partir** : elle regarde d'abord où elle va.
- **Flânerie** : quelques pas sans but, à la place d'une partie du repos assis.
- **Confiance envers la main**, de 0 à 1, qui part du génome (audace, goût de la main). Une main
  calme à portée la fait monter ; un geste brusque ou une main qui surgit tout près la fait chuter
  et l'effraie. Méfiante, elle se tient à distance et s'écarte si la main avance ; confiante, elle
  vient tout près.
- **Donner** : ce que la main tient peut être pris ou mangé. Elle n'ose que si la faim ou la
  confiance l'emporte, et rien ne gagne sa confiance plus vite.
- **Montrer** : ce que la main a tenu ou fait sonner l'intéresse pendant trois minutes ; elle va voir
  et essaie, de préférence le geste qu'elle a entendu.
- **Caresse** : elle crispe une Müne méfiante ; elle arrête une Müne confiante, qui en profite.
- La main se sent à moins de trois cases même sans être regardée.
- Page : glisser sur le sol promène la vue (un bouton ramène à elle), la main se pose sur sa tête
  pour la caresser avec des cœurs et un ronronnement, son corps dit la méfiance ou la confiance,
  la relation s'affiche en mots (« Elle se méfie de toi », « Elle te tolère »…), l'étiquette de ce
  qu'elle fait a quitté l'écran pour le panneau, le fil ne montre plus que les vraies découvertes.
- 31 essais passent (environ quatre minutes).
- Fluidité : le sol est peint une fois dans une image tampon ; flou d'arrière-plan des panneaux,
  vignette et taches de lumière ne sont plus recalculés à chaque image.

### Mesures

- Téléphone émulé, processeur ralenti quatre fois, sans carte graphique : de 115 à 55 millisecondes
  par image de près. Reste un à-coup quand l'image du sol est refaite (toutes les quelques secondes
  de marche). **Non mesuré sur un vrai téléphone.**
- Dix minutes de main calme à trois cases : confiance de 0,32 à 0,62. Dix minutes de main agitée :
  de 0,32 à 0,00, et 400 secondes passées à s'écarter.
- Affamée, sans autre fruit : elle vient manger dans la main après 161 secondes d'hésitation.
- Huit âmes sur 24 heures seules : actives 19 à 28 % de la journée (13 à 24 % avant), aucune en détresse.

### Second retour de Flo, le même soir

« Un peu mieux », « déjà plus envie », fluidité « un peu mieux ». Mais : **elle a peur à chaque fois
que je mets la main.** Cause : au doigt, la main surgissait à chaque contact et disparaissait dès
que le doigt se levait ; elle sursautait donc à chaque fois et la main ne restait jamais assez pour
la rassurer. Corrigé :

- une main qui apparaît n'effraie plus (sauf presque sur une Müne très méfiante) ;
- seul un geste vraiment brusque tout près effraie (seuil relevé, la souris qui traverse l'écran ne compte plus) ;
- au doigt, la main reste posée trente secondes après le contact, et rejoint sans hâte un nouvel endroit ;
- confiance gagnée plus vite par une main calme : de 0,32 à 0,81 en dix minutes ;
- un fruit tendu tente davantage une Müne affamée : mangé après 161 secondes à confiance 0,50.

Rejoué au doigt sur un téléphone émulé : trois contacts à deux cases, aucune frayeur ; méfiante,
elle s'écarte quand la main est à moins d'une case et demie, sans peur.

### Regard critique

- **Je ne sais pas si cela suffit à donner l'impression de vie** : c'est exactement ce qu'un essai
  automatique ne dit pas. Seul l'avis de Flo en vitesse normale compte ici.
- **La confiance est un seul nombre, avec des règles écrites** (distance de confort, recul). C'est
  lisible et cela se joue, mais ce n'est pas un apprentissage émergent comme le reste de sa mémoire.
- **Le rythme d'apprivoisement n'est réglé sur aucun vrai joueur.** Trop rapide, il n'y a pas
  d'histoire ; trop lent, on abandonne.
- **Une souris qui survole la scène est une main toujours présente** : sur ordinateur, on l'effraie
  sans le vouloir en traversant l'écran.
- **Montrer n'est pas enseigner** : elle s'intéresse à ce que la main touche, elle n'imite pas un geste vu.
- L'appel reste presque aussi fréquent sans réponse qu'avec (82 contre 72 en seize heures).
- Toujours vrai : un seul geste prévu à la fois, envies issues d'une grammaire écrite, sommeil mal
  tenu par la nuit, tambour comme remède universel à l'ennui, âmes au rythme trop semblable.
- Toujours pas de but de jeu au-delà de la relation : ni besoin que le joueur seul comble, ni
  progression visible, ni seconde Müne.

### Prochaine tâche

Flo valide le passage à la suite. Ordre proposé :

1. **Plan sur plusieurs gestes** (la volonté complète) : qu'elle enchaîne pour un but, par exemple
   prendre une coque, la remplir, la porter et boire plus loin, ou garnir son nid pour mieux dormir.
   C'est ce qui fera voir une intention plutôt qu'une suite de gestes.
2. **Un rôle que seul le joueur remplit** : lui apprendre un geste en le montrant (imitation de ce
   que fait la main), répondre à ses appels.
3. Transformer le balayage d'âmes en essai ; mesurer sur un vrai téléphone ; à-coup du sol.

---

## 4 décembre 2026 — J1a, premier cerveau qui apprend

Jalon en cours : **J1 · Une Müne**, première étape (vecteurs et volonté), sur la branche `j1-une-mune`.
J0 n'est pas fermé : sa porte (essai joué par Flo, mesure sur téléphone) reste à passer.

### Fait

- `src/genome/genome.ts` : l'âme. Un tirage donne le besoin de présence, sept préférences (deux ou
  trois nettes, les autres faibles) et cinq traits de tempérament. `lectureAstrale` en tire une
  constellation, des bagages et un défi : c'est une lecture du génome, jamais une donnée à part.
- `src/cerveau/organes/vecteurs.ts` : calcul hyperdimensionnel (512 dimensions, alphabet propre à chaque âme).
- `src/cerveau/organes/memoire.ts` : mémoire d'effets. Chaque geste achevé laisse une trace de ce
  qu'il a changé (neuf besoins, plaisir, échec). Rappel par ressemblance, fusion des expériences
  proches, lassitude, instincts qui pèsent comme trois expériences puis se diluent.
- `src/cerveau/organes/chemin.ts` : recherche de chemin (A*) sur sa carte mentale. Un endroit craint
  coûte cher, il n'est pas un mur.
- `src/cerveau/vivant/vivant.ts` : le cerveau. Il pèse chaque envie possible par le besoin qu'elle
  comblerait, le plaisir attendu, l'inconnu à lever, moins le chemin, l'effort et la peur. Il tient
  à ce qu'il a choisi et ne change d'avis que si autre chose l'emporte nettement. Six émotions
  (joie, peur, colère, tristesse, ennui, inquiétude) naissent de ce qui arrive. Craintes de lieu
  apprises d'un coup et éteintes lentement. Mémoire des endroits où elle a trouvé à manger.
- Monde : jour et nuit (une journée de jeu dure une vraie journée), nuits fraîches hors du nid,
  caresse, main qui frappe un objet, remise à l'heure. Les notes du cerveau (« découvre… »,
  « apprend… ») entrent au journal des causes avec le « pourquoi » de chaque décision.
- Interrupteurs : `vivant-sans-vecteurs` (souvenir exact seulement) et `vivant-sans-curiosite`.
  Le témoin reste le repli complet.
- Page : plein écran, caméra qui suit la Müne, trois vues et zoom libre (pincement, molette),
  portrait et paysage, décor à facettes éclairé (sol, eau qui miroite, herbes, fleurs, troncs, rochers,
  nid, buisson), nuit avec antennes qui luisent et lucioles, personnage refait (corps à facettes,
  grands yeux, joues, antennes à ressort, respiration, clignements, manies au repos, marche, sommeil,
  gestes, expressions des six émotions), main, sons synthétisés (percussions, babil), fil des
  découvertes, carnet, fiche d'âme, sauvegarde automatique, rattrapage de l'absence avec récit au
  retour, essai à l'aveugle.
- 29 essais passent (environ trois minutes et demie). Le socle (rejouer, sauvegarde, non-omniscience,
  journée seule) est joué avec les deux cerveaux.

### Mesures : 24 heures seule, plusieurs âmes et le témoin

Dernier balayage, huit âmes tirées au sort, après les derniers réglages
(`npx vite-node outils/balayage.ts 1,2,5,6`, à transformer en essai) :

| | cerveau vivant, huit âmes | témoin |
|---|---|---|
| active | 13 à 24 % de la journée | 7 % |
| repos éveillé | 55 à 66 % | 73 % |
| sommeil | 21 à 22 % (32 à 35 % de la nuit) | 20 % (38 % de la nuit) |
| exploration | 2 à 5 % | flânerie 7 % |
| coups frappés | 3 400 à 6 500 | 124 |
| prises d'objet | 270 à 730 | 0 |
| remplir une coque | 5 à 370 selon l'âme | 0 |
| manger, boire | 13 à 39, 20 à 100 | 9, 12 |
| se soulager | 50 à 210 | 4 |
| chemin (cases) | 5 700 à 15 200 | 12 800 |
| faim, soif au pire | 0,37 et 0,49 au plus | 0,62 et 0,73 |

- Aucune de ces âmes ne dépasse 0,9 de faim, de soif ou de froid.
- Un pas : 30 à 38 microsecondes pour une Müne, contre 8 pour le témoin.
- Vecteurs : après trois coups sur une coque, un bol jamais vu est abordé avec une confiance de 0,63 ;
  une feuille, 0,00. Vecteurs coupés : 0,00 pour le bol.
- En six heures, elle sait que le fruit nourrit (faim −0,30, réussite 0,96) et que la feuille ne se
  mange pas (réussite 0,00).
- Appel : si la main vient à chaque appel, l'effet qu'elle en attend sur la solitude passe à −0,10 ;
  sans réponse, il tombe à 0,00.
- Page : environ 50 images par seconde de près comme de loin, dans un navigateur sans carte graphique.

Un balayage plus large (dix-huit âmes) a trouvé trois dérives que trois âmes seules n'avaient pas
montrées, corrigées depuis :
une quête sans fin née de la solitude (38 % du temps à chercher, jusqu'à en oublier de manger), un
soulagement compulsif (jusqu'à 4 400 fois par jour) quand ce geste est devenu le moins coûteux, et
une âme qui passait sa journée à entrer et sortir de l'eau profonde, faute de l'avoir vue en y tombant.

### Regard critique : le cerveau

Ce qui est réellement appris : la valeur de chaque geste sur chaque sorte de chose, les endroits à
éviter, les endroits où manger, si appeler sert à quelque chose. Ce qui ne l'est pas :

- **Elle ne planifie qu'un geste à la fois.** Remplir une coque, la porter, boire plus loin : cela
  n'arrive que par hasard ou par plaisir. C'est la forme la plus simple de l'inférence active, pas
  la version complète décidée pour J1.
- **Les envies possibles viennent d'une grammaire écrite** (un geste sur une chose). Elle apprend ce
  qu'elles valent, elle n'en invente pas. Le catalogue d'une centaine d'envies n'est pas fait.
- **Neuf instincts, sept plaisirs de naissance, un réflexe (se débattre hors de l'eau profonde) et
  une règle (ne pas s'installer dans l'eau) sont écrits à la main.**
- **Une conséquence tardive n'est pas apprise.** Le froid qui suit un bain n'est relié à rien, sauf
  par l'aversion du lieu. Une première version attribuait le froid au dernier geste : elle créait de
  fausses croyances (« frapper donne envie d'uriner »), je l'ai retirée.
- **Le sommeil tient mal à la nuit** : elle ne dort qu'un tiers de la nuit, et encore un dixième du jour.
- **Les âmes se ressemblent trop dans leur rythme.** Repos, sommeil et exploration varient peu de
  l'une à l'autre. Elles diffèrent surtout par ce avec quoi elles jouent (l'eau, le tambour, porter).
- **Une fois la clairière connue, elle explore peu** : 2 à 5 % du temps, et « l'Éclaireuse » se
  distingue à peine des autres.
- **Le tambour est le remède à l'ennui de toutes**, pas seulement du Tambour : 3 400 coups par jour au moins.
- **L'appel sans réponse s'estompe sans s'éteindre** : elle n'en attend plus rien, mais appelle
  encore 81 fois en seize heures, presque autant que celle à qui l’on répond (70).
- **Trop de gestes sans but** : 270 à 730 prises et poses par jour. Porter ne sert encore à rien.
- **Seule toute la journée, la solitude plafonne** (0,8 en moyenne) et rien ne la soulage : attendu
  sans joueur, mais l'effet de vraies visites n'est pas mesuré.
- **Tristesse et inquiétude se voient mais ne changent presque rien à ses choix.**
- **Beaucoup de réglages faits à la main, et l'équilibre est fragile** : changer un seul coût a
  suffi deux fois à dérégler une conduite. Le balayage de dix-huit âmes doit devenir un essai.
- **Vecteurs : l'apport sur la conduite n'est pas mesuré**, seulement sur la mémoire. Avec six sortes
  d'objets, la généralisation sert peu ; elle comptera avec la Forge.
- Réseau liquide, oscillateurs, espace de travail : pas commencés.

### Regard critique : la page

- **Non vérifiée sur un vrai téléphone**, seulement en émulation (390 × 844 et 844 × 390).
- **Le son n'a été entendu par personne** : je ne peux pas l'écouter.
- Dessin en deux dimensions. De dos, elle n'a qu'une petite marque ; les gestes sont des poses
  calculées, pas une animation dessinée.
- **Absence : seules les six dernières heures sont rejouées** (environ huit secondes). Au-delà, le
  temps est sauté. Le pas grossier hors écran reste à écrire.
- Dans la page publiée, le stockage du navigateur peut être refusé : alors ni sauvegarde automatique
  ni absence.
- La simulation tourne toujours dans le fil d'affichage ; stockage simple, pas IndexedDB.
- L'essai à l'aveugle masque les notes et les humeurs, mais le témoin n'a pas d'émotions : son
  visage neutre peut le trahir.

### Prochaine tâche

1. Porte de J0 et premier avis de Flo sur cette page (lisibilité, échelle, mouvement, son, téléphone).
2. J1b : plan sur plusieurs gestes (la vraie volonté), puis instinct en réseau liquide câblé par le génome.
3. Corriger ce que la grille montre : sommeil de nuit, gestes sans but, appel.
4. Pas grossier hors écran, fil séparé, IndexedDB.

### Page publiée

`npm run build`, puis publier `dist/index.html` et `dist/assets/*.js` sur l'artefact
`6c7cf54a-30c4-426e-917b-91eb405852d1` (https://claude.ai/artifact/EQ15bnMssdHuVofoBEYddr), en retirant
l'ancien fichier de `assets/`.

---

## 4 décembre 2026 — J0, page jouable

Jalon : **J0 · Socle**, sur la branche `j0-socle`.

### Fait

- `src/sim/hasard.ts`, `src/sim/journal.ts` : hasard à graine et journal des causes.
- `src/sim/types.ts` : types partagés entre le monde et les cerveaux.
- `src/sim/monde.ts` : clairière de 40 par 28, cinq lieux, six modèles d'objets à neuf propriétés,
  treize gestes, neuf besoins, perception locale (vue en cône, ouïe sans auteur, poids senti en portant).
- `src/cerveau/interface.ts` et `src/cerveau/temoin/` : interface de cerveau et cerveau témoin à seuils.
- `src/sim/simulation.ts` : boucle d'un pas, entrées du joueur datées, sauvegarde, bifurcation.
- `src/essais/` : Rejouer, Sauvegarde, Non-omniscience, une journée du témoin, mesures, grille du
  vivant (`vivant.test.ts`), besoin de présence (`contact.test.ts`). 18 essais passent.
- `index.html`, `src/ui/` : page jouable. Rendu en facettes, vue de trois quarts, main à la souris et
  au toucher (saisir, porter, poser), vitesses 1, 8 et 60, sauvegarde dans le navigateur, export et
  import d'un fichier, panneau de diagnostic. Vérifiée dans un navigateur sans affichage : rendu sans
  erreur, saisie et dépôt d'une coque, sauvegarde et rechargement.

### Mesures (machine de développement dans le nuage, cerveau témoin)

- Un pas avec une Müne : environ 8 microsecondes. Avec quatre Münes : environ 27 à 32 microsecondes.
- Rattrapage de sept jours d'absence au pas fin (1,2 million de pas, quatre Münes) : 32 à 38 secondes.
  Le cerveau complet sera bien plus lourd que le témoin : un pas grossier hors écran sera nécessaire.

### Regard critique du 4 décembre : une journée du cerveau témoin

Mesuré sur 24 heures de jeu et trois graines, avant corrections :

- 80 % du temps à flâner, sans jamais s'arrêter : 138 000 cases parcourues en une journée.
- Soif, froid, peur et besoin de contact bloqués au maximum.
- Près de 8 000 pas passés dans l'eau profonde, faute de l'éviter.
- Pour boire, elle devait entrer dans le bassin, donc se tremper et prendre froid.
- Elle ne se réveillait pas quand la soif devenait urgente.

Corrigé : boire depuis le bord, dépense ralentie pendant le sommeil, réveil sur urgence, nid qui
réchauffe, eau profonde contournée et ralentissante, pauses après chaque déplacement, mise à l'abri
quand elle a froid ou peur.

Après corrections : repos éveillé 71 %, sommeil 20 %, flânerie 7 %, 13 000 cases par jour. Plus
aucun besoin bloqué, sauf le contact.

Ce qui reste mauvais, et que le cerveau témoin ne réglera pas :

- **Les trois graines donnent le même budget de temps, au dixième de point près.** Aucune individualité.
- **Les activités qui ont un but (boire, manger, rentrer) occupent 0,3 % de la journée.** Le reste est
  de l'attente et de la marche au hasard.
- **Elle visite les 70 zones de la carte de façon uniforme.** Un animal a des lieux favoris.
- **Le sommeil est un bloc fixe déclenché par un seuil**, sans lien avec le jour et la nuit.
- **Le besoin de contact monte à 1 et y reste** quand elle est seule : rien ne le soulage sans joueur.
  À décider : plafond, accoutumance, ou moteur voulu de l'appel au joueur.
- **Aucun jeu, aucune exploration dirigée** : elle frappe une coque au hasard une centaine de fois par jour.

Ces chiffres sont la ligne de base que le cerveau complet devra battre à J1.

### Regard critique : le besoin de présence

Première version mesurée sur cinq jours, deux Münes aux traits opposés :

- Elles appelaient 3 000 à 7 000 fois par jour, soit toutes les dix secondes.
- Toutes deux devenaient totalement muettes au troisième jour, avec la même habitude finale : le
  trait de naissance ne décidait que du délai, pas du caractère.
- Dix minutes de visite par jour n'auraient jamais suffi à défaire l'habitude.

Corrigé. Après correction, sur cinq jours de solitude : la très demandeuse appelle encore environ
200 fois par jour et son manque reste à 0,92 ; la peu demandeuse passe de 206 à 50 appels par jour
et s'installe dans la solitude. Non mesuré : l'effet réel de visites quotidiennes.

### Regard critique : la page jouable

- **La Müne est trop petite pour qu'on lise une expression.** On est loin de l'image de référence.
  Une caméra qui zoome sur elle sera nécessaire à J1.
- Le sol est fait de grandes plages carrées, et la main est grossière.
- La simulation tourne dans le fil d'affichage, pas encore dans un fil séparé.
- La sauvegarde utilise le stockage simple du navigateur, pas encore IndexedDB.
- Les entrées du joueur ne sont pas encore enregistrées pour rejouer une séance depuis la page.
- Rien n'avance quand la page est fermée : le rattrapage de l'absence n'est pas écrit.
- Les yeux suivent ce qu'elle regarde, mais aucune émotion n'est encore affichée.

### Simplifications à connaître

- La vue n'est pas arrêtée par les obstacles.
- Garnir améliore le sommeil. Couvrir (être au sec sous du large) n'est pas encore une loi.
- L'eau profonde signale un danger mais ne noie pas. Aucune mort à ce stade.
- Les âges ne changent pas encore avec le temps. Le stade est fixé à la naissance.
- La main du joueur déplace un objet d'un coup et peut se montrer. Pas encore de caresse ni de frappe.
- L'état d'un cerveau se sauvegarde en JSON, pas encore en binaire.

### Reste à faire pour J0

1. Porte de J0 à jouer par Flo : `npm install`, `npm run dev`, puis la page indiquée.
2. Mesure sur le téléphone de Flo.
3. Enregistrement des entrées du joueur et bouton « rejouer » dans la page.
4. Simulation dans un fil séparé, sauvegarde IndexedDB.
5. Passage des âges, loi de couverture.
6. Pas grossier hors écran et scène d'arrivée.

### Page publiée pour jouer sans installer

`npm run build`, puis publier `dist/index.html` et `dist/assets/*.js` sur l'artefact « MÜNES — J0 »
(identifiant `6c7cf54a-30c4-426e-917b-91eb405852d1`). Dans cette page publiée, le bouton Exporter ne
peut pas télécharger de fichier. Non vérifié à l'écran dans la page publiée, seulement en local.

### Porte de J0

Une vie de trente minutes rejouée à l'identique. Dix pas par seconde tenus sur téléphone.
