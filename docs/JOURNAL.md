# Journal d'avancement

## 4 décembre 2026 — J0, deuxième lot

Jalon en cours : **J0 · Socle**, sur la branche `j0-socle`.

### Fait

- `src/sim/hasard.ts`, `src/sim/journal.ts` : hasard à graine et journal des causes.
- `src/sim/types.ts` : types partagés entre le monde et les cerveaux.
- `src/sim/monde.ts` : clairière de 40 par 28, cinq lieux, six modèles d'objets à neuf propriétés,
  treize gestes, neuf besoins, perception locale (vue en cône, ouïe sans auteur, poids senti en portant).
- `src/cerveau/interface.ts` et `src/cerveau/temoin/` : interface de cerveau et cerveau témoin à seuils.
- `src/sim/simulation.ts` : boucle d'un pas, entrées du joueur datées, sauvegarde, bifurcation.
- `src/essais/` : Rejouer, Sauvegarde, Non-omniscience, une journée du témoin, mesures. 17 essais passent, dont la grille du vivant (`vivant.test.ts`).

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

### Simplifications à connaître

- La vue n'est pas arrêtée par les obstacles.
- Garnir améliore le sommeil. Couvrir (être au sec sous du large) n'est pas encore une loi.
- L'eau profonde signale un danger mais ne noie pas. Aucune mort à ce stade.
- Les âges ne changent pas encore avec le temps. Le stade est fixé à la naissance.
- La main du joueur déplace un objet d'un coup et peut se montrer. Pas encore de caresse ni de frappe.
- L'état d'un cerveau se sauvegarde en JSON, pas encore en binaire.

### Reste à faire pour J0

1. Rendu en facettes simples, vue de trois quarts, et page jouable (`npm run dev`).
2. Main du joueur à la souris et au toucher.
3. Sauvegarde dans le navigateur, export et import d'un fichier.
4. Horloge accélérée et bifurcation depuis l'interface.
5. Passage des âges, loi de couverture.
6. Mesure sur le téléphone de Flo.

### Porte de J0

Une vie de trente minutes rejouée à l'identique. Dix pas par seconde tenus sur téléphone.
