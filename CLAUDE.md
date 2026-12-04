# MÜNES — journal de bord pour reprendre le travail

MÜNES est un jeu où l'on élève des créatures (les Münes) dont le cerveau n'est pas écrit d'avance.
Ce dépôt contient le prototype jouable : une clairière, une main, jusqu'à quatre Münes.
Branche de travail actuelle : `j1-une-mune`. Le cerveau qui apprend est dans `src/cerveau/vivant/`.

## À lire avant de toucher au code

1. `docs/DECISIONS.md` : les décisions prises, datées. En cas de conflit, la plus récente prime.
2. `docs/JOURNAL.md` : où en est le travail, ce qui marche, ce qui est fragile, la prochaine tâche.
3. Les deux documents de référence, hors dépôt :
   - Dossier complet du jeu : https://claude.ai/artifact/TKdaJjJSajYVymsQbERd92
   - Démarrer le prototype jouable : https://claude.ai/artifact/2nEDmyc6PobgpgVFxmc71b

## Règles non négociables

- **Déterminisme.** Aucun `Math.random` ni `Date.now` dans `src/sim/` et `src/cerveau/`. Tout hasard
  passe par `src/sim/hasard.ts`. Même graine et mêmes entrées du joueur donnent le même journal.
- **Cloison.** `src/cerveau/` n'importe de `src/sim/` que les types de perception. Un cerveau ne lit
  jamais l'état réel du monde.
- **Journal des causes.** Tout événement et toute décision s'ajoutent à `Journal`, avec leur cause.
- **Un interrupteur et un repli par organe.** Chaque piste expérimentale se débranche sans casser le reste.
- **Une seule scène.** Aucun atelier séparé : tout s'éprouve dans la clairière, sur le cerveau témoin.
- **Regard critique.** Chaque lot se termine par une mesure sur la grille du vivant
  (`src/essais/vivant.test.ts`) et par la liste de ce qui ne va pas, écrite dans `docs/JOURNAL.md`.
  Un essai qui passe ne suffit pas : on compare la conduite à celle d'un jeune animal.
- **Une porte par jalon.** Un jalon se ferme par un essai à l'aveugle joué par Flo. Un essai
  automatique réussi ne ferme jamais un jalon à lui seul.

## Conventions

- Code, noms et commentaires en français, sans accents dans les identifiants.
- TypeScript strict. Tableaux typés pour les données du cerveau.
- Une branche par jalon (`j0-socle`, `j1-une-mune`, …), fusionnée dans `main` quand la porte est passée.
- À la fin de chaque session : mettre à jour `docs/JOURNAL.md`.

## Commandes

- `npm install` : installer les outils.
- `npm run dev` : lancer la page jouable.
- `npm test` : lancer tous les essais (environ trois minutes et demie).
- `npm run build` : construire la page dans `dist/`, à publier (voir `docs/JOURNAL.md`).
- `npm run typecheck` : vérifier les types.
