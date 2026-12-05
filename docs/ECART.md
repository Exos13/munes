# Écart entre le cahier des charges et le prototype

Relevé du 5 décembre 2026 au soir, à la demande de Flo, avant d'ajouter quoi que ce soit.

Relu pour ce relevé : le dossier complet, sections 1 à 17 (pas la liste des sources) ; le document de
démarrage, sections 1 à 4, 8, 9 et 11 (pas les structures de données ni le contrat du modèle de
langue) ; `docs/DECISIONS.md`, `docs/LOT-J1d.md` et le journal.

## Ce que le cahier des charges promet pour une visite de dix minutes

Dossier, section 2 : « nourrir, jouer en écho, répondre à un regard, montrer un geste », et ce qui
fait revenir est « une réponse que tu n'attendais pas ». La visite suit cinq temps :

| Temps de la visite | Ce qui existe | Ce qui manque |
| --- | --- | --- |
| 1. Tu arrives : la scène montre un fait survenu en ton absence | Une fenêtre liste ce qu'elle a appris | Rien n'est montré dans la scène ; une longue absence n'est rejouée qu'en partie |
| 2. Elle te regarde ou t'ignore | Elle remarque ton arrivée, te fait fête si elle a confiance | Aucun regard qui te demande, t'invite ou te prévient |
| 3. Tu agis avec la main | Déplacer, donner, faire sonner, caresser, secouer le buisson, lui prendre ce qu'elle visait | Encourager un geste, montrer un usage qu'elle imite, retenir, taper un rythme auquel elle répond, nommer, parler |
| 4. Elle réagit, un signe marque ce qu'elle retient | Bulle et ligne de texte à chaque découverte | Le signe est un texte, pas un comportement ; rien n'est attaché à ce que tu viens de faire |
| 5. Tu pars avec une question pour demain | | Rien ne change d'un jour à l'autre que tu puisses attendre |

## Ce qui est dans le périmètre du prototype et n'est pas fait

Le document de démarrage (section 2, colonne « dedans ») prévoit pour le prototype :

| Prévu | État |
| --- | --- |
| Jeu d'écho, don, démonstration, encouragement, refus | Don fait. Refus en partie (lui prendre une chose). Écho, démonstration, encouragement : rien |
| Construction par propriétés : garnir, couvrir, contenir | Contenir (la coque). Garnir existe comme loi, jamais employé exprès. Couvrir : rien |
| Quatre âges avec horloge accélérée | Un seul âge (jeune) ; l'âge n'avance pas |
| Dix émotions visibles | Six |
| Signaux propres, mots appris, voix par modèle local | Un babil sans sens. Aucun mot, aucune voix |
| Carnet des premières fois | Une liste de notes, pas de premières fois |
| Cerveau complet : sept organes, sommeil | Voir plus bas : moins de la moitié |
| Jusqu'à quatre Münes, imitation entre elles, transmission | Une seule Müne |
| Naissance et hérédité | Rien |
| Simulation dans un fil séparé, IndexedDB | Fil d'affichage, stockage simple |

## Le cerveau

| Organe (dossier, section 6) | État |
| --- | --- |
| Corps et chimie | Besoins, fatigue, éveil : fait, simple |
| Perception par vecteurs | Faite ; sert la mémoire et le choix d'un outil |
| Instinct en réseau liquide | Non commencé ; une dizaine de savoirs innés écrits |
| Mémoire à trois niveaux | Un niveau (ce que chaque geste lui a fait). Pas d'épisodes, pas de souvenirs marquants, pas de noyau |
| Volonté par inférence active | Forme simple : un geste, trois pour le buisson |
| Savoir-faire : programmes de gestes | Non commencé |
| Conscience : espace de travail, modèle de soi | Première version de l'espace de travail ; pas de modèle de soi |
| Sommeil : tri, compression, rêve, réflexion | Elle dort, rien ne s'y passe |
| Oscillateurs | Première version (quatre horloges) ; ne se cale pas sur le joueur |

## La méthode

- **Aucune porte n'a été passée**, et la règle « le jalon suivant ne commence pas avant » n'a pas
  été tenue : J1 a commencé sans la porte de J0.
- **Aucun des quatre essais à l'aveugle** (jumelles, deux âmes, âme déplacée, organe retiré) n'a été joué.
- **L'essai « entretien » échouerait** : il demande moins de 40 % du temps éveillé passé à manger,
  boire et se reposer ; seule, elle se repose 55 à 80 %.
- Les deux questions de fin de visite (« qu'a-t-elle compris de toi ? », « qu'as-tu envie d'essayer
  demain ? ») n'ont jamais été posées telles quelles.

## Ce que j'en tire

1. **Les possibilités qui manquent sont déjà écrites.** Le prototype n'a pas besoin d'idées
   nouvelles pour être plus riche : écho, encouragement, démonstration, garnir, couvrir, mots,
   carnet des premières fois, âges, deuxième Müne sont au cahier des charges et absents.
2. **Presque tout le travail est allé à une Müne seule**, alors que la visite du cahier des charges
   est faite de gestes du joueur et de réponses. Les quatre retours de Flo le disent à leur façon.
3. **Rien de ce qu'elle apprend ne passe par le joueur.** Elle apprend seule ; le joueur regarde.
   L'encouragement et la démonstration sont les deux gestes qui lui donnent prise sur le cerveau.
4. **Le test de Flo porte sur le cœur du jeu**, pas sur le début : il faut pouvoir ouvrir la page
   sur des Münes qui ont déjà vécu et lui font confiance.

## Ordre proposé

Chaque ligne vient du cahier des charges ; l'ordre est le mien.

1. **Ouvrir sur le cœur du jeu** : deux Münes d'âmes différentes, qui ont vécu trois jours et font confiance à la main.
2. **Encourager** : une caresse juste après un geste y attache du plaisir ; elle le refait.
3. **Jeu d'écho** : taper un rythme sur une coque, elle se cale et répond.
4. **Carnet des premières fois**, à la place de la liste de notes.
5. **Garnir et couvrir**, pour que porter serve.
6. Puis le lot J1d tel que décidé : demande d'aide, couper et lancer, blessure, soin, imitation, monde qui s'étend.

Ce relevé ne remet pas en cause la règle de la visite : rien n'est rendu à Flo sans que l'essai de
visite passe.
