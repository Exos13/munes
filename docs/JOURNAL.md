# Journal d'avancement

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
