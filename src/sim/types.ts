/** Types partagés entre le monde et les cerveaux. Un cerveau n'importe que des types d'ici. */

export type Vec2 = { x: number; y: number };

export const PROPRIETES = [
  'creux', 'rigide', 'long', 'souple', 'large', 'lourd', 'tranchant', 'comestible', 'resonant',
] as const;
export type Propriete = (typeof PROPRIETES)[number];
export type Proprietes = Record<Propriete, number>;

export type Objet = {
  id: string;
  genre: string;
  props: Proprietes;
  pos: Vec2;
  /** Quantité d'eau contenue, entre 0 et la valeur de « creux ». */
  contenu: number;
  /** Identifiant de la Müne qui le porte, « joueur », ou null. */
  porteur: string | null;
  /** Pas où il est apparu. Un fruit resté à terre finit par pourrir. */
  ne?: number;
  /** Élan, en cases par pas, tant qu'il roule ou glisse. */
  vit?: Vec2;
  /** Il a été lancé ou soufflé : il vole avant de retomber. */
  jete?: boolean;
  /** Il est tombé à l'eau : le « plouf » ne se fait qu'une fois. */
  dansLEau?: boolean;
};

export type GenreLieu = 'source' | 'bassin' | 'eauProfonde' | 'nid' | 'buisson';
/** « fruits » : ce que porte encore le buisson, visibles mais hors d'atteinte tant qu'on ne le secoue pas. */
/** « garni » : feuilles posées dans le nid, de 0 à 6. Un nid garni tient plus chaud. */
export type Lieu = { id: string; genre: GenreLieu; pos: Vec2; rayon: number; fruits?: number; garni?: number };

export const BESOINS = [
  'faim', 'soif', 'sommeil', 'vessie', 'intestin', 'proprete', 'chaleur', 'securite', 'contact',
] as const;
export type Besoin = (typeof BESOINS)[number];
/** 0 = comblé, 1 = urgent. */
export type Besoins = Record<Besoin, number>;

export type Stade = 'bebe' | 'jeune' | 'adulte' | 'age';

export type Corps = {
  id: string;
  stade: Stade;
  pos: Vec2;
  /** Direction du regard, en radians. */
  orientation: number;
  /** Cases par seconde. */
  vitesse: number;
  force: number;
  portee: number;
  besoins: Besoins;
  porte: string | null;
  endormie: boolean;
  /** 0 = sèche, 1 = trempée. */
  mouille: number;
  /** Vrai tant qu'elle est dans l'eau profonde. */
  danger: boolean;
  /** Trait de naissance : à quel point elle a besoin de présence, de 0 à 1. Viendra du génome. */
  attention: number;
  /** Habitude de la solitude, de 0 à 1. Monte quand le manque dure, redescend au contact. */
  accoutumance: number;
  /** Pas de caresse restants : la main vient de la toucher. */
  caresse: number;
  /** Le geste qu'elle vient de réussir, à ce pas : c'est ce que les autres peuvent la voir faire. */
  fait?: { geste: Geste; cible?: string; atteintes?: string[] };
  /** Elle nage, à ce pas. */
  nage?: boolean;
};

export type Geste =
  | 'aller' | 'prendre' | 'poser' | 'frapper' | 'remplir' | 'verser' | 'manger' | 'boire'
  | 'toucher' | 'appeler' | 'attendre' | 'dormir' | 'soulager'
  | 'lancer' | 'souffler' | 'pousser' | 'nager';

export type Decision = {
  geste: Geste;
  /** Identifiant de l'objet visé, s'il y en a un. */
  cible?: string;
  /** Destination d'un déplacement. */
  vers?: Vec2;
  /** Ce qu'elle regarde : un objet, un acteur, ou rien. */
  regard: string | null;
  /** Courte étiquette lisible, pour le journal et le diagnostic. */
  raison: string;
  /** Ce qui a fait pencher le choix, en clair. Va au journal des causes. */
  pourquoi?: string;
  /** Ce qu'elle vient d'apprendre ou de ressentir de marquant. Va au journal des causes. */
  notes?: string[];
  /** Émotions du moment, de 0 à 1. Servent au jeu d'acteur, jamais aux lois du monde. */
  emotions?: Emotions;
  /** Allure voulue pour un déplacement : 1 = le pas normal, moins pour flâner, plus pour courir. */
  allure?: number;
  /** Éveil, de 0 (somnolente) à 1 (très vive), et confiance envers la main, de 0 à 1 : pour le jeu d'acteur. */
  eveil?: number;
  confiance?: number;
  /** Son tempo propre, pour le jeu d'acteur : phase du souffle (0 à 1), compte des battements d'agitation, élan (0 à 1). */
  rythme?: { souffle: number; battement: number; elan: number };
  /** Dispute dans l'espace de travail : de 0 (une envie domine) à 1 (deux envies à égalité). */
  tension?: number;
  /** L'autre chose qu'elle envisage pendant qu'elle hésite : ce qu'elle regarderait, et où elle irait. */
  rival?: string | null;
  rivalVers?: Vec2;
  /** Surprise du moment, de 0 à 1 : ce qui vient d'arriver contredit ce qu'elle attendait. */
  surprise?: number;
};

export const EMOTIONS = ['joie', 'peur', 'colere', 'tristesse', 'ennui', 'anxiete'] as const;
export type Emotion = (typeof EMOTIONS)[number];
export type Emotions = Record<Emotion, number>;

export type ObjetVu = {
  id: string;
  genre: string;
  /** Propriétés visibles. Le poids (« lourd ») ne se connaît qu'en portant l'objet : il vaut -1 ici. */
  props: Proprietes;
  pos: Vec2;
  porteur: string | null;
  /** Elle la voit rouler ou glisser. */
  roule?: boolean;
};

export type Son = {
  /** Secteur d'où vient le son, de 0 à 7. L'auteur n'est pas connu. */
  secteur: number;
  hauteur: number;
  duree: number;
  /** Instant précis, en millisecondes de jeu. */
  t: number;
};

export type Perception = {
  t: number;
  soi: {
    pos: Vec2;
    orientation: number;
    stade: Stade;
    besoins: Besoins;
    endormie: boolean;
    mouille: number;
    /** Vrai tant que la main la caresse. */
    caressee: boolean;
    /** Ce qu'elle porte : son poids et son contenu se sentent. */
    porte: { id: string; poids: number; contenu: number } | null;
  };
  objets: ObjetVu[];
  lieux: Lieu[];
  /** Pour une autre Müne : le geste qu'on vient de la voir réussir, et sur quoi (« toi » si c'est sur elle-même). */
  acteurs: { id: string; genre: 'mune' | 'main'; pos: Vec2; geste?: Geste; cible?: string }[];
  /** Ce que la main vient de faire sous ses yeux, à ce pas : elle a frappé une chose, ou l'a lancée. Absent si elle ne perçoit pas la main. */
  gesteMain?: { geste: 'frapper' | 'lancer'; objet: string };
  sons: Son[];
  /** Lumière du jour, de 0 (nuit) à 1 (plein jour). */
  lumiere: number;
  /**
   * Le joueur est là, penché sur la clairière : depuis combien de pas, et combien de pas depuis
   * son dernier geste. Absent ou null : personne ne regarde.
   */
  visite?: { depuis: number; signe: number } | null;
};

export type Effet = {
  geste: Geste;
  reussi: boolean;
  /** Variation réelle de chaque besoin pendant ce pas. */
  delta: Besoins;
  /** Événement marquant survenu pendant le pas, s'il y en a un. */
  evenement: 'chute' | 'danger' | null;
  /** Le son que son geste vient de produire, s'il y en a un. */
  son?: { hauteur: number; duree: number } | null;
  /** Ce qu'elle vient de mettre en mouvement, de 0 à 1 : une chose lancée, poussée, soufflée ; une autre Müne bousculée. */
  elan?: number;
};

export const besoinsVides = (): Besoins => ({
  faim: 0, soif: 0, sommeil: 0, vessie: 0, intestin: 0, proprete: 0, chaleur: 0, securite: 0, contact: 0,
});

export const distance = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);
export const borner = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
