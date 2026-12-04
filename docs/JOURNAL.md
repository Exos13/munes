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
- `src/essais/` : Rejouer, Sauvegarde, Non-omniscience, une journée du témoin, mesures. 16 essais passent.

### Mesures (machine de développement dans le nuage, cerveau témoin)

- Un pas avec une Müne : environ 8 microsecondes. Avec quatre Münes : environ 32 microsecondes.
- Rattrapage de sept jours d'absence au pas fin (1,2 million de pas, quatre Münes) : environ 38 secondes.
  Le cerveau complet sera bien plus lourd que le témoin : un pas grossier hors écran sera nécessaire.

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
