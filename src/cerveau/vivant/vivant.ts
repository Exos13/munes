import type { Cerveau } from '../interface';
import type { Decision, Effet, Emotions, Geste, Lieu, Perception, Vec2 } from '../../sim/types';
import { tirerGenome, type Genome } from '../../genome/genome';
import { tracer } from '../organes/chemin';
import { Espace, type EtatEspace } from '../organes/espace';
import { Oscillateurs, type EtatOscillateurs } from '../organes/oscillateurs';
import { Alphabet } from '../organes/vecteurs';
import { lassitudeDe, Memoire, texteDe, VISIBLES, type Recette, type Trace } from '../organes/memoire';

/**
 * Premier cerveau de J1 : il apprend ce que ses gestes lui font, et choisit d'après ce qu'il a appris.
 *
 *  - Perception : ce qu'elle voit devient un vecteur (organes/vecteurs). Deux choses qui se
 *    ressemblent ont des vecteurs proches : un savoir se transporte d'une chose à l'autre.
 *  - Mémoire : chaque geste achevé laisse une trace de ce qu'il a changé en elle (organes/memoire).
 *  - Volonté : elle pèse chaque envie possible par ce qu'elle en attend (besoin comblé, plaisir),
 *    par ce qu'elle ignore encore (curiosité), et par ce qu'il lui en coûte (chemin, fatigue, peur).
 *    C'est la forme à un coup de l'inférence active : pas encore de plan sur plusieurs gestes.
 *  - Émotions : nées de ce qui arrive, elles pèsent sur les choix et se lisent sur le corps.
 *  - Oscillateurs (organes/oscillateurs) : son tempo propre. Ils rythment le souffle, les petits
 *    gestes au repos, les moments où elle remet en question ce qu'elle fait, et ses périodes d'élan.
 *  - Espace de travail (organes/espace) : les envies s'y disputent la place. Quand deux envies se
 *    valent, la décision traîne et la meneuse change : c'est l'hésitation.
 *
 * Rien ici ne dit « si soif, aller boire ». À la naissance, quelques savoirs innés et peu sûrs
 * tiennent lieu d'instinct ; l'expérience les remplace dès le premier essai.
 */

const ORDRE = ['faim', 'soif', 'sommeil', 'vessie', 'intestin', 'proprete', 'chaleur', 'securite', 'contact'] as const;
const LISIBLE = ['faim', 'soif', 'fatigue', 'vessie', 'ventre', 'saleté', 'froid', 'peur', 'solitude'];
const POIDS = [1, 1.2, 0.8, 0.9, 0.9, 0.3, 0.8, 1, 0.7];

type Connu = { pos: Vec2; genre: string; props: number[]; sorte: string; porteur: string | null };
/** Un endroit qu'elle a appris à éviter : par peur (chute, eau profonde) ou par désagrément (se mouiller). */
type Danger = { pos: Vec2; rayon: number; force: number; sorte: 'peur' | 'mouille' };

type Envie = {
  cle: string;
  /** Le point qu'elle vise, pour un geste qui envoie quelque chose. */
  vise?: Vec2;
  /** Une caresse l'a déjà encouragée pendant ce geste. */
  encouragee?: boolean;
  recette: Recette;
  /** Texte de la recette : la clé du rappel. */
  texte: string;
  /** Verbe employé dans les notes. */
  verbe: string;
  /** Meilleure note disponible au moment du choix : rien ne la détourne à moins de la dépasser. */
  plafond: number;
  /** Étiquettes lisibles : en chemin, puis pendant le geste. */
  noms: [string, string];
  /** Nom de la chose visée, pour les notes. */
  quoi: string;
  cible?: string;
  regard: string | null;
  dest: Vec2 | null;
  rayon: number;
  /** Durée prévue du geste, en pas. */
  duree: number;
  phase: 'route' | 'geste';
  pasRoute: number;
  pasGeste: number;
  /** Variation réelle des besoins accumulée pendant le geste. */
  acc: number[];
  agrement: number;
  reussites: number;
  echecs: number;
  /** Ce qu'elle attendait, pour mesurer la surprise. */
  attendu: number[];
  confiance: number;
  /** Chance de réussir qu'elle se donnait, de 0 à 1. */
  espoir?: number;
  score: number;
  /** Ce qu'elle en espère, avant d'en retirer le coût. */
  attrait: number;
  pourquoi: string;
  /** Elle va voir un endroit où elle a déjà trouvé cette sorte de chose, sans savoir s'il y en a. */
  cachette?: number;
  /** Ce qu'elle vise est tenu par la main du joueur. */
  dansLaMain?: boolean;
  /** Temps d'arrêt avant de se mettre en route, en pas : elle regarde d'abord où elle va. */
  elan: number;
};

/** Ce qui vient de capter son attention : elle s'arrête et regarde, quoi qu'elle fût en train de faire. */
type Attention = { vers: Vec2; regard: string | null; pas: number; duree: number; raison: string };

export type EtatVivant = {
  graine: number;
  tirages: number;
  compte: number;
  lieux: Lieu[];
  objets: [string, Connu][];
  traces: Trace[];
  envie: Envie | null;
  emotions: Emotions;
  fatigue: number;
  dangers: Danger[];
  familier: number[];
  allure: number;
  notes: string[];
  projet: Vec2 | null;
  son: { vers: Vec2; pas: number } | null;
  ignoreSon: boolean;
  coupDOeil: Vec2 | null;
  nouveautes: number;
  instruite: boolean;
  connaitAutre?: boolean;
  autrePas?: number;
  fait?: Fait | null;
  echo?: Echo | null;
  balle?: Balle | null;
  balleVue?: number;
  joute?: Joute | null;
  jouteVue?: number;
  riposte?: { geste: Geste; de: string; pas: number } | null;
  elan?: { sorte: string; recette: Recette; pas: number; fois: number } | null;
  lache?: { objet: string; pas: number } | null;
  autrePos?: Vec2 | null;
  mouilleAvant: number;
  bain?: { depart: number; pire: number } | null;
  froidBain?: number;
  besoinSansRemede: number;
  lasGeste: [string, { n: number; t: number }][];
  route: Route | null;
  cachettes: Cachette[];
  fuite: { vers: Vec2; pas: number } | null;
  confiance: number;
  eveil: number;
  mainAvant: Vec2 | null;
  mainPas: number;
  interets: [string, { pas: number; frappe: boolean; social?: boolean; force?: number; de?: string; geste?: string; essaye?: boolean }][];
  attention: Attention | null;
  attDernier: Record<string, number>;
  allureCourante: number;
  balade: Vec2 | null;
  palier: number;
  nourrie: boolean;
  apparu: { props: number[]; genre: string } | null;
  idee: boolean;
  osc?: EtatOscillateurs;
  espace?: EtatEspace;
  lice?: Envie[] | null;
  etonnement?: { force: number; pas: number };
  hesitations?: number;
  choix?: number;
  presente?: boolean;
  mainArrivee?: number;
  jeu?: JeuMain | null;
  prise?: { objet: string; pas: number; rendu: boolean } | null;
  reclame?: { objet: string; pas: number } | null;
};

type Route = { dest: Vec2; pas: number; points: Vec2[] };
/** Un endroit où elle a déjà trouvé à manger : elle y retournera voir. */
type Cachette = { pos: Vec2; genre: string; props: number[]; sorte: string; foi: number };

/** Interrupteurs. Coupés, les oscillateurs laissent un tempo fixe et l'espace de travail un tirage immédiat. */
export type Reglages = { vecteurs: boolean; curiosite: boolean; oscillateurs?: boolean; espace?: boolean };

/** Près de la main, elle ne reste pas plantée : elle enchaîne de petites conduites, tirées selon sa confiance et son humeur. */
type Fait = { recette: Recette; verbe: string; quoi: string; pas: number; encouragee: boolean };
/** Le jeu d'écho : la main a frappé quelque chose, elle écoute, compte, puis répond d'autant de coups. */
type Echo = { objet: string; entendus: number; dernier: number; faits: number; phase: 'ecoute' | 'repond'; prochain: number };
/** Le jeu de balle : une chose roule, elle court après pour taper dedans, la passer à l'autre, ou la rapporter à la main. */
type Balle = { objet: string; pas: number; mode: 'tape' | 'rapporte' | 'relance'; phase: 'court' | 'revient'; essais: number };
/** Le bâton à deux : elles croisent leurs bâtons pour jouer. « hote » : c'est elle qui a provoqué. */
type Joute = { avec: string; pas: number; phase: 'arme' | 'duel'; baton: string | null; coups: number; croises: number; but: number; prochain: number; hote: boolean };
/** Un bâton : une chose longue et raide. */
const estBaton = (props: number[]): boolean => props[1]! >= 0.6 && props[2]! >= 0.6;
type JeuMain = { quoi: 'observe' | 'avance' | 'tourne' | 'renifle' | 'regarde' | 'sautille'; fin: number; angle: number; sens: number };

/** Nombre d'envies admises à se disputer l'espace de travail. */
const EN_LICE = 4;
/** Agitation de l'esprit selon l'âge : une jeune hésite plus qu'une adulte. */
const AGITATION: Record<string, number> = { bebe: 1.5, jeune: 1.2, adulte: 1, age: 1.1 };

const dist = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);
const borne = (v: number): number => Math.min(1, Math.max(0, v));
const parDuree = (g: Geste): boolean => g === 'attendre' || g === 'dormir' || g === 'nager';
/** Se poser : attendre ou dormir. Nager dure aussi, mais c'est un effort, pas un repos. */
const sePose = (g: Geste): boolean => g === 'attendre' || g === 'dormir';
/** Temps que prend un geste bref, en pas : elle ne fait pas dix choses par seconde. */
const TENUE: Partial<Record<Geste, number>> = { manger: 25, boire: 20, prendre: 6, poser: 6, toucher: 10, verser: 10, remplir: 12, soulager: 30, lancer: 10, souffler: 8, pousser: 8 };
/** Gestes qui occupent : ils soulagent l'ennui. Manger ou boire ne distraient pas. */
const JEUX = new Set<Geste>(['frapper', 'prendre', 'poser', 'toucher', 'verser', 'remplir', 'lancer', 'souffler', 'pousser', 'nager']);
/** Secouer le buisson sans rien tenir : la même expérience qu'avec un outil, mais « rien » en main. */
const MAINS_NUES = [0, 0, 0, 0, 0, 0, 0, 0];
/** Ce à quoi ressemble un fruit : ce qu'elle voit tomber quand l'autre secoue le buisson. */
const FRUIT_VU = [0, 0.3, 0.1, 0.2, 0.1, 0, 0.9, 0.1];
/** Chance de réussir en s'y reprenant à trois fois. */
const obstinee = (chance: number): number => 1 - (1 - chance) ** 3;
/** Sorte de geste, pour la lassitude. Secouer le buisson n'est pas frapper pour le plaisir : se lasser du tambour ne doit pas l'empêcher de se nourrir. */
const sorteDe = (r: Recette): string => (r.geste === 'aller' ? `aller:${r.genre}` : r.geste === 'frapper' && r.type === 'lieu' ? (r.genre === 'buisson' ? 'secouer' : 'eclabousser') : r.type === 'mune' ? (r.geste === 'pousser' || r.geste === 'souffler' ? 'chahut' : `${r.geste}:mune`) : r.geste === 'lancer' || r.geste === 'souffler' || r.geste === 'pousser' ? 'remuer' : r.geste);
/** Ce qu'elle peut croire perdre de chaleur en un bain, au plus : une série de bains ne doit pas l'en dégoûter à jamais. */
const FROID_BAIN_MAX = 0.35;
/** Durée de l'élan que donne une caresse reçue pour un geste : une minute et demie. */
const ELAN_PAS = 900;
/** Un geste qu'une caresse peut encourager : pas le repos, pas la simple compagnie. */
const actif = (r: Recette): boolean => (r.type !== 'main' || r.genre === 'echo' || r.genre === 'rapporte') && (r.type !== 'mune' || r.genre === 'joute' || r.genre === 'passe') && r.geste !== 'dormir' && r.geste !== 'attendre' && r.genre !== 'pres';
const zone = (p: Vec2): number => Math.min(9, Math.max(0, Math.floor(p.x / 4))) + 10 * Math.min(6, Math.max(0, Math.floor(p.y / 4)));

const NOMS: Partial<Record<Geste, [string, string]>> = {
  frapper: ['va frapper', 'frappe'], prendre: ['va prendre', 'prend'], manger: ['va manger', 'mange'],
  toucher: ['va toucher', 'touche'], poser: ['pose', 'pose'], remplir: ['va remplir', 'remplit'],
  verser: ['verse', 'verse'], boire: ['va boire', 'boit'], dormir: ['va dormir', 'dort'],
  soulager: ['s’éloigne pour se soulager', 'se soulage'], appeler: ['appelle', 'appelle'],
  lancer: ['lance', 'lance'], souffler: ['va souffler sur', 'souffle sur'], pousser: ['va pousser', 'pousse'], nager: ['va nager', 'nage'],
};

export class CerveauVivant implements Cerveau {
  readonly genre: string;
  readonly genome: Genome;
  private graine: number;
  private tirages = 0;
  private compte = 0;
  private lieux = new Map<string, Lieu>();
  private objets = new Map<string, Connu>();
  private memoire: Memoire;
  private envie: Envie | null = null;
  private emotions: Emotions = { joie: 0, peur: 0, colere: 0, tristesse: 0, ennui: 0, anxiete: 0 };
  /** Fatigue courte, de 0 à 1 : monte quand elle s'active, retombe au repos. */
  private fatigue = 0;
  private dangers: Danger[] = [];
  /** Familiarité de chaque zone de la clairière, de 0 à 1. */
  private familier: number[] = new Array<number>(70).fill(0);
  /** Sa propre allure, apprise en marchant : cases par pas. */
  private allure = 0.15;
  private notes: string[] = [];
  /** Endroit qu'elle projette d'aller voir. */
  private projet: Vec2 | null = null;
  private son: { vers: Vec2; pas: number } | null = null;
  private ignoreSon = false;
  private coupDOeil: Vec2 | null = null;
  private nouveautes = 0;
  private instruite = false;

  private p: Perception | null = null;
  private avant: Vec2 | null = null;
  private dernier: 'route' | 'geste' | 'reflexe' | 'rien' = 'rien';
  private besoinSansRemede = 0;
  private mouilleAvant = 0;
  /** Le bain en cours, tant qu'elle n'est pas sèche : sa chaleur en y entrant, et la pire depuis. */
  private bain: { depart: number; pire: number } | null = null;
  /** Ce qu'un bain lui coûte de chaleur, appris à l'usage. Zéro tant qu'elle ne s'est jamais baignée. */
  private froidBain = 0;
  /** Lassitude par sorte de geste : après plusieurs séances de tambour, elle passe à autre chose. */
  private lasGeste = new Map<string, { n: number; t: number }>();
  /** Besoins juste après le dernier pas : sert à savoir si un besoin a touché le fond. */
  private apres: number[] = new Array<number>(9).fill(0);
  /** Chemin en cours, retracé de temps en temps. */
  private route: Route | null = null;
  private cachettes: Cachette[] = [];
  private fuite: { vers: Vec2; pas: number } | null = null;
  /** Confiance envers la main du joueur, de 0 à 1 : elle se gagne par le calme, la caresse et la nourriture, et se perd par la brusquerie. */
  private confiance: number;
  /** Éveil, de 0 à 1 : il règle son allure, sa vivacité, le temps qu'elle met à se décider. */
  private eveil = 0.5;
  private mainAvant: Vec2 | null = null;
  private mainPas = -1000;
  private mainVitesse = 0;
  /** Ce que la main a touché ou fait sonner l'intéresse un moment. */
  private interets = new Map<string, { pas: number; frappe: boolean; social?: boolean; force?: number; de?: string; geste?: string; essaye?: boolean }>();
  private attention: Attention | null = null;
  private attDernier: Record<string, number> = {};
  private allureCourante = 0.3;
  /** Quelques pas plus loin : but d'une flânerie. */
  private balade: Vec2 | null = null;
  private palier = 0;
  private nourrie = false;
  /** Une chose qu'elle n'avait jamais vue vient d'apparaître près d'elle pendant son geste. */
  private apparu: { props: number[]; genre: string } | null = null;
  private idee = false;
  private osc: Oscillateurs;
  private espace: Espace;
  /** Les envies qui se disputent l'espace de travail, tant que rien n'est tranché. */
  private lice: Envie[] | null = null;
  /** Ce qui vient de la surprendre : sa force, et le pas où c'est arrivé. */
  private etonnement = { force: 0, pas: -1000 };
  /** Nombre d'hésitations visibles depuis la naissance, pour les mesures. */
  private hesitations = 0;
  /** Nombre d'envies adoptées depuis la naissance, pour les mesures. */
  private choix = 0;
  /** Le joueur était-il là au pas précédent ? Pour remarquer son arrivée. */
  private presente = false;
  /** À quel point sa présence la met en train, de 0 (personne) à 1 (il vient d'arriver ou de faire un geste). */
  private public = 0;
  /** Pas où la main est entrée dans la clairière pour la dernière fois. */
  private mainArrivee = -10000;
  /** Vrai le pas où l'arrivée du joueur la tire d'une sieste. */
  private reveillee = false;
  /** Ce qu'elle fait en ce moment près de la main. */
  private jeu: JeuMain | null = null;
  /** Ce que la main vient de lui prendre sous le nez. */
  private prise: { objet: string; pas: number; rendu: boolean } | null = null;
  /** Elle réclame ce qu'on lui a pris. */
  private reclame: { objet: string; pas: number } | null = null;
  /** Elle a déjà croisé une autre Müne : l'instinct de se tenir près d'elle est éveillé. */
  private connaitAutre = false;
  private autrePas = -1000;
  /** Où elle a vu l'autre Müne pour la dernière fois. */
  private autrePos: Vec2 | null = null;
  /** Le dernier geste qu'elle vient d'achever : une caresse dans les secondes qui suivent l'encourage. */
  private fait: Fait | null = null;
  private echo: Echo | null = null;
  private balle: Balle | null = null;
  private joute: Joute | null = null;
  /** L'autre vient de lui faire quelque chose pour jouer : un moment, elle a envie de le lui rendre. */
  private riposte: { geste: Geste; de: string; pas: number } | null = null;
  /** L'elan que laisse une caresse recue pour un geste : pendant une minute et demie, elle a envie de le refaire. */
  private elan: { sorte: string; recette: Recette; pas: number; fois: number } | null = null;
  /** La dernière chose qu'elle a lancée. */
  private jete: { objet: string; pas: number } | null = null;
  private jouteVue = -1000;
  /** Dernier pas où elle a vu une chose rouler : une même course ne la tente qu'une fois. */
  private balleVue = -1000;
  /** La chose qu'elle vient de poser devant la main : elle la lui laisse un moment au lieu de la reprendre. */
  private lache: { objet: string; pas: number } | null = null;
  private avecOsc: boolean;
  private avecEspace: boolean;

  constructor(graine: number, etat?: EtatVivant, private reglages: Reglages = { vecteurs: true, curiosite: true }) {
    this.graine = etat?.graine ?? graine;
    this.avecOsc = reglages.oscillateurs !== false;
    this.avecEspace = reglages.espace !== false;
    this.genre = `vivant${reglages.vecteurs ? '' : '-sans-vecteurs'}${reglages.curiosite ? '' : '-sans-curiosite'}${this.avecOsc ? '' : '-sans-oscillateurs'}${this.avecEspace ? '' : '-sans-espace'}`;
    this.genome = tirerGenome(this.graine);
    this.osc = new Oscillateurs(this.graine, this.genome.temperament.energie, etat?.osc);
    this.espace = new Espace(etat?.espace);
    this.memoire = new Memoire(new Alphabet(this.graine), etat ? structuredClone(etat.traces) : undefined, !reglages.vecteurs);
    // Méfiance de naissance : les audacieuses et celles qui aiment la main partent de plus haut.
    this.confiance = 0.12 + 0.3 * this.genome.temperament.audace + 0.3 * this.genome.pref.main;
    this.palier = this.confiance >= 0.85 ? 3 : this.confiance >= 0.6 ? 2 : this.confiance >= 0.35 ? 1 : 0;
    if (etat) {
      const e = structuredClone(etat);
      this.tirages = e.tirages;
      this.compte = e.compte;
      for (const l of e.lieux) this.lieux.set(l.id, l);
      this.objets = new Map(e.objets);
      this.envie = e.envie;
      this.emotions = e.emotions;
      this.fatigue = e.fatigue;
      this.dangers = e.dangers;
      this.familier = e.familier;
      this.allure = e.allure;
      this.notes = e.notes;
      this.projet = e.projet;
      this.son = e.son;
      this.ignoreSon = e.ignoreSon;
      this.coupDOeil = e.coupDOeil;
      this.nouveautes = e.nouveautes;
      this.instruite = e.instruite;
      this.connaitAutre = e.connaitAutre ?? false;
      this.autrePas = e.autrePas ?? -1000;
      this.fait = e.fait ?? null;
      this.echo = e.echo ?? null;
      this.balle = e.balle ?? null;
      this.joute = e.joute ?? null;
      this.riposte = e.riposte ?? null;
      this.elan = e.elan ?? null;
      this.jouteVue = e.jouteVue ?? -1000;
      this.balleVue = e.balleVue ?? -1000;
      this.lache = e.lache ?? null;
      this.autrePos = e.autrePos ?? null;
      this.mouilleAvant = e.mouilleAvant;
      this.bain = e.bain ?? null;
      this.froidBain = e.froidBain ?? 0;
      this.besoinSansRemede = e.besoinSansRemede;
      this.lasGeste = new Map(e.lasGeste);
      this.route = e.route;
      this.cachettes = e.cachettes;
      this.fuite = e.fuite;
      this.confiance = e.confiance;
      this.eveil = e.eveil;
      this.mainAvant = e.mainAvant;
      this.mainPas = e.mainPas;
      this.interets = new Map(e.interets);
      this.attention = e.attention;
      this.attDernier = e.attDernier;
      this.allureCourante = e.allureCourante;
      this.balade = e.balade;
      this.palier = e.palier;
      this.nourrie = e.nourrie;
      this.apparu = e.apparu ?? null;
      this.idee = e.idee ?? false;
      this.lice = e.lice ?? null;
      this.etonnement = e.etonnement ?? { force: 0, pas: -1000 };
      this.hesitations = e.hesitations ?? 0;
      this.choix = e.choix ?? 0;
      this.presente = e.presente ?? false;
      this.mainArrivee = e.mainArrivee ?? -10000;
      this.jeu = e.jeu ?? null;
      this.prise = e.prise ?? null;
      this.reclame = e.reclame ?? null;
    }
  }

  private reel(): number {
    this.tirages++;
    let z = (this.graine + Math.imul(this.tirages, 0x9e3779b9)) >>> 0;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return ((z ^ (z >>> 15)) >>> 0) / 4294967296;
  }

  // ───────────────────────── Savoirs de naissance ─────────────────────────

  /** Instincts : des traces peu sûres, que la première expérience réelle remplace. */
  private instruire(stade: string): void {
    this.instruite = true;
    const d = (v: Partial<Record<(typeof ORDRE)[number], number>>): number[] => ORDRE.map((k) => v[k] ?? 0);
    const m = this.memoire;
    const fruit = [0, 0.3, 0.1, 0.2, 0.1, 0, 0.9, 0.1];
    m.inscrire({ geste: 'manger', type: 'objet', props: fruit }, d({ faim: -0.3, intestin: 0.2 }), 0, true, 0, true);
    m.inscrire({ geste: 'dormir', type: 'rien', genre: 'ici' }, d({ sommeil: -0.007 }), 0, true, 0, true);
    m.inscrire({ geste: 'soulager', type: 'rien', genre: 'ailleurs' }, d({ vessie: -0.6, intestin: -0.6 }), 0, true, 0, true);
    m.inscrire({ geste: 'appeler', type: 'rien', genre: 'ici' }, d({ contact: -0.1 }), 0, true, 0, true);
    // Voir des fruits là-haut et secouer : elle le tente d'instinct, sans grand espoir. L'outil, lui, se découvre.
    m.inscrire({ geste: 'frapper', type: 'lieu', genre: 'buisson', props: MAINS_NUES }, d({}), 0, true, 0, true);
    const secouer = m.traces[m.traces.length - 1]!;
    secouer.echecs = 0.85;
    secouer.produit = fruit;
    if (stade === 'bebe') return;
    m.inscrire({ geste: 'boire', type: 'lieu', genre: 'bassin' }, d({ soif: -0.35, vessie: 0.25 }), 0, true, 0, true);
    m.inscrire({ geste: 'boire', type: 'lieu', genre: 'source' }, d({ soif: -0.35, vessie: 0.25 }), 0, true, 0, true);
    m.inscrire({ geste: 'dormir', type: 'lieu', genre: 'nid' }, d({ sommeil: -0.007, chaleur: -0.3 }), 0, true, 0, true);
    m.inscrire({ geste: 'attendre', type: 'lieu', genre: 'nid' }, d({ chaleur: -0.4, securite: -0.2 }), 0, true, 0, true);
    m.inscrire({ geste: 'attendre', type: 'main', genre: 'main' }, d({ contact: -0.8 }), 0, true, 0, true);
  }

  // ───────────────────────── Perception ─────────────────────────

  percevoir(p: Perception): void {
    this.avant = this.p ? this.p.soi.pos : null;
    this.p = p;
    this.compte++;
    const naissance = !this.instruite;
    if (!this.instruite) this.instruire(p.soi.stade);
    if (this.avecOsc) this.osc.avancer(this.eveil, p.lumiere, p.soi.endormie);
    const ici = p.soi.pos;
    // Le joueur est là : sa présence la met en train, pleinement tant qu'il fait des gestes, moins s'il ne fait que regarder.
    const visite = p.visite ?? null;
    this.public = visite ? Math.max(0.4, 1 - Math.max(0, visite.signe - 3000) / 9000) : 0;
    if (visite && !this.presente && p.soi.endormie && p.lumiere > 0.6 && p.soi.besoins.sommeil < 0.5 && this.envie) {
      // Il arrive pendant une sieste : elle a le sommeil léger en plein jour, elle se réveille.
      this.conclure(true);
      this.envie = null;
      this.reveillee = true;
    }
    if (visite && !this.presente && !naissance && (!p.soi.endormie || this.reveillee)) {
      // Il arrive : elle lève la tête. Selon ce qu'elle pense de lui, elle lui fait fête ou le regarde seulement.
      const fete = this.confiance >= 0.6;
      this.emotions.joie = borne(this.emotions.joie + (fete ? 0.4 : 0.12));
      this.attention = { vers: { ...ici }, regard: 'toi', pas: this.compte, duree: fete ? 24 : 14, raison: fete ? 'te fait fête' : 'te remarque' };
      this.eveil = borne(this.eveil + 0.35);
    }
    this.presente = !!visite;
    this.reveillee = false;
    if (this.avant && this.dernier !== 'rien') {
      const fait = dist(this.avant, ici);
      if (fait > 0.02) this.allure += (fait - this.allure) * 0.05;
    }
    for (const l of p.lieux) this.lieux.set(l.id, l);
    const vus = new Set<string>();
    // La main qui vient de saisir une chose ne lui fonce pas dessus : ce pas-là ne l'effraie pas.
    let vientDeSaisir = false;
    for (const o of p.objets) {
      vus.add(o.id);
      if (o.porteur === 'joueur' && this.objets.get(o.id)?.porteur === null) vientDeSaisir = true;
      const props = VISIBLES.map((k) => Math.round(o.props[k] * 10) / 10);
      if (!this.objets.has(o.id)) {
        this.nouveautes++;
        if (this.envie?.phase === 'geste' && dist(o.pos, ici) < 4) this.apparu = { props, genre: o.genre };
        // Une chose qu'elle n'avait jamais vue : elle s'arrête un instant pour la regarder.
        if (this.avecEspace && !naissance && o.porteur === null) this.attirer(o.pos, o.id, 8, 'remarque quelque chose', 'neuf');
      }
      const connu = this.objets.get(o.id);
      if (connu && !naissance && !p.soi.endormie) {
        const visee = this.envie?.cible === o.id || (!this.envie && this.lice?.[0]?.cible === o.id);
        if (connu.porteur === null && o.porteur === 'joueur' && visee && dist(o.pos, ici) < 7) {
          // La main prend sous son nez ce qu'elle allait chercher : elle s'arrête net et regarde.
          if (this.envie) this.conclure(true);
          this.lice = null;
          this.prise = { objet: o.id, pas: this.compte, rendu: false };
          this.etonnement = { force: 0.6, pas: this.compte };
          this.emotions.colere = borne(this.emotions.colere + 0.15 * (1 - this.confiance));
          this.attention = { vers: { ...o.pos }, regard: o.id, pas: this.compte, duree: 10, raison: 'te regarde faire' };
          this.eveil = borne(this.eveil + 0.3);
        } else if (connu.porteur === 'joueur' && o.porteur === null && this.prise?.objet === o.id && !this.prise.rendu && this.compte - this.prise.pas < 900 && dist(o.pos, ici) < 5) {
          // Il le lui rend : elle s'en souviendra.
          this.prise.rendu = true;
          this.reclame = null;
          this.emotions.joie = borne(this.emotions.joie + 0.3);
          this.confiance = borne(this.confiance + 0.05);
          this.interets.set(o.id, { pas: this.compte, frappe: false });
          this.notes.push(`tu lui rends ${o.genre} : elle te fait un peu plus confiance`);
        }
      }
      this.objets.set(o.id, { pos: o.pos, genre: o.genre, props, sorte: props.join(','), porteur: o.porteur });
    }
    if (p.soi.porte) {
      const c = this.objets.get(p.soi.porte.id);
      if (c) { c.pos = { ...ici }; c.porteur = 'moi'; }
    }
    for (const [id, c] of this.objets) {
      if (c.porteur === 'moi' && p.soi.porte?.id !== id) c.porteur = null;
      // Un objet cru tout proche et qui n'est plus là : la croyance tombe.
      if (!vus.has(id) && p.soi.porte?.id !== id && dist(c.pos, ici) < 1.1) this.objets.delete(id);
    }
    const z = zone(ici);
    this.familier[z] = this.familier[z]! + (1 - this.familier[z]!) * 0.002;
    // Ce qu'elle n'a pas revu depuis longtemps redevient un peu neuf : moitié moins familier en six heures.
    if (this.compte % 600 === 0) for (let i = 0; i < 70; i++) this.familier[i] = this.familier[i]! * 0.998;
    // Une autre Müne en vue : d'instinct, sa compagnie apaise. La revoir après un moment attire l'œil.
    const autre = this.autreProche();
    if (autre) {
      if (!this.connaitAutre) {
        this.connaitAutre = true;
        this.memoire.inscrire({ geste: 'attendre', type: 'mune', genre: 'mune' }, ORDRE.map((k) => (k === 'contact' ? -0.5 : 0)), 0, true, 0, true);
      }
      if (this.compte - this.autrePas > 300 && dist(autre.pos, ici) > 2) this.attirer(autre.pos, autre.id, 8, 'regarde l’autre', 'mune');
      this.autrePas = this.compte;
      this.autrePos = { ...autre.pos };
    }
    if (!p.soi.endormie) for (const a of p.acteurs) if (a.genre === 'mune' && a.geste) {
      // Bousculée, éclaboussée, taquinée : c'est une invitation.
      if (a.cible === 'toi' && (a.geste === 'pousser' || a.geste === 'souffler' || a.geste === 'frapper') && !this.joute) this.riposte = { geste: a.geste, de: a.id, pas: this.compte };
      this.regarderFaire(a);
    }
    // La main du joueur : sa façon de bouger fait ou défait la confiance.
    const main = p.acteurs.find((a) => a.genre === 'main');
    if (main) {
      const d = dist(main.pos, ici);
      const suivie = this.compte - this.mainPas <= 1 && this.mainAvant !== null;
      this.mainVitesse = suivie ? dist(main.pos, this.mainAvant!) : 0;
      // Ce qui effraie n'est pas une main rapide, mais une main qui lui fonce dessus.
      const fonce = suivie ? dist(this.mainAvant!, ici) - d : 0;
      if (!p.soi.endormie) {
        // Une main qui apparaît n'effraie pas : seulement si elle tombe presque sur une Müne encore très méfiante.
        const surgit = !suivie && this.compte - this.mainPas > 5 && d < 1.1 && this.confiance < 0.4;
        // La main vient d'entrer dans la clairière : pendant une demi-minute, rien ne l'intéresse autant.
        if (this.compte - this.mainPas > 80) this.mainArrivee = this.compte;
        if (this.compte - this.mainPas > 80 && !surgit && this.prise?.pas !== this.compte) this.attirer(main.pos, 'joueur', 6 + Math.round(10 * (1 - this.confiance)), 'regarde la main', 'main');
        if ((!vientDeSaisir && d < 1.8 && this.confiance < 0.9 && (fonce > 0.8 || this.mainVitesse > 1.4)) || surgit) {
          // Une main qui lui arrive dessus d'un coup, ou qui s'agite tout contre elle : elle sursaute, et s'en souvient un peu.
          const choc = (1 - this.confiance) * (surgit ? 0.35 : Math.min(1, Math.max(fonce - 0.3, this.mainVitesse - 0.9)));
          this.emotions.peur = borne(this.emotions.peur + 0.3 * choc);
          this.confiance = borne(this.confiance - 0.02 * choc);
          this.attirer(main.pos, 'joueur', 5, 'sursaute', 'peur');
        } else if (d < 4.5 && this.mainVitesse < 0.3 && this.emotions.peur < 0.35) {
          // Une main calme, pas trop loin : elle s'y fait en une minute ou deux.
          this.confiance = borne(this.confiance + (0.5 + this.genome.pref.main) / 2500);
        }
      }
      this.mainAvant = main.pos;
      this.mainPas = this.compte;
    }
    if (p.soi.caressee && p.soi.endormie && this.envie && this.confiance >= 0.3) {
      // Une caresse la tire du sommeil, même la nuit : elle ouvre les yeux sur lui, quitte à se rendormir ensuite.
      this.conclure(true);
      this.envie = null;
      this.attention = { vers: { ...ici }, regard: 'toi', pas: this.compte, duree: 20, raison: 'se réveille' };
      this.eveil = borne(this.eveil + 0.3);
    }
    if (p.soi.caressee && !p.soi.endormie) {
      // Une caresse rassure celle qui tolère déjà la main ; elle crispe celle qui s'en méfie encore.
      if (this.confiance < 0.3) { this.emotions.peur = borne(this.emotions.peur + 0.02); this.confiance = borne(this.confiance + 0.0004); }
      else {
        this.confiance = borne(this.confiance + 0.0025);
        this.encourager();
        // Elle s'arrête pour en profiter, tant que la main reste sur elle.
        if (!this.fuite) this.attention = { vers: main ? { ...main.pos } : { ...ici }, regard: 'joueur', pas: this.compte, duree: 6, raison: 'se laisse caresser' };
      }
    }
    for (const o of p.objets) if (o.porteur === 'joueur') this.interets.set(o.id, { pas: this.compte, frappe: this.interets.get(o.id)?.frappe ?? false });
    if (this.compte % 600 === 0) for (const [id, it] of this.interets) if (this.compte - it.pas > 1800) this.interets.delete(id);

    // Une chose roule : lancée par la main, poussée par l'autre, ou par elle-même. Court-elle après ?
    this.tenterLaBalle();
    this.tenterLaJoute();

    // Elle voit la main frapper une chose : elle compte les coups, pour y répondre peut-être.
    if (p.gesteMain?.geste === 'frapper' && !p.soi.endormie && this.objets.has(p.gesteMain.objet)) {
      // Ce que la main fait sonner devient intéressant. Seuls ses coups comptent : pas les bruits que la Müne fait elle-même près d'elle.
      this.interets.set(p.gesteMain.objet, { pas: this.compte, frappe: true });
      const ec = this.echo;
      if (ec && ec.phase === 'ecoute' && ec.objet === p.gesteMain.objet) {
        ec.entendus = Math.min(5, ec.entendus + 1);
        ec.dernier = this.compte;
      } else if (!ec || ec.phase === 'ecoute') this.echo = { objet: p.gesteMain.objet, entendus: 1, dernier: this.compte, faits: 0, phase: 'ecoute', prochain: 0 };
    }

    if (p.sons.length && !this.ignoreSon) {
      const s = p.sons[0]!;
      const a = s.secteur * (Math.PI / 4);
      // L'endroit visé reste dans la clairière : sinon elle marcherait vers un point qu'elle n'atteint jamais.
      this.son = { vers: { x: Math.min(37, Math.max(3, ici.x + Math.cos(a) * 5)), y: Math.min(25, Math.max(3, ici.y + Math.sin(a) * 5)) }, pas: this.compte };
      this.coupDOeil = this.son.vers;
      // D'où vient ce bruit ? La chose qui résonne dans cette direction devient intéressante.
      let source: string | null = null;
      let ecart = 0.5;
      for (const o of p.objets) {
        if (o.props.resonant < 0.2) continue;
        let dd = Math.atan2(o.pos.y - ici.y, o.pos.x - ici.x) - a;
        dd = Math.abs(Math.atan2(Math.sin(dd), Math.cos(dd)));
        if (dd < ecart) { ecart = dd; source = o.id; }
      }
      // Le buisson qu'on secoue bruisse aussi.
      for (const l of p.lieux) {
        if (l.genre !== 'buisson') continue;
        let dd = Math.atan2(l.pos.y - ici.y, l.pos.x - ici.x) - a;
        dd = Math.abs(Math.atan2(Math.sin(dd), Math.cos(dd)));
        if (dd < ecart + 0.2 && dist(l.pos, ici) < 9) source = l.id;
      }
      this.attirer(source ? this.objets.get(source)?.pos ?? this.lieux.get(source)?.pos ?? this.son.vers : this.son.vers, source, 7, 'dresse les antennes', 'bruit');
    }
    this.ignoreSon = false;
  }

  /**
   * Une caresse pendant un geste, ou dans les six secondes qui le suivent : ce geste lui plaît davantage.
   * C'est la seule chose qu'elle apprend de lui sans objet : ce qu'il aime la voir faire.
   */
  private encourager(): void {
    const valeur = (0.04 + 0.08 * this.genome.pref.main) * this.confiance;
    const e = this.envie;
    let cible: { recette: Recette; verbe: string; quoi: string } | null = null;
    if (e && e.phase === 'geste' && e.pasGeste > 0 && actif(e.recette)) {
      if (e.encouragee) return;
      e.encouragee = true;
      // Un geste qu'elle fait pour la première fois n'a pas encore de trace : le plaisir va à l'essai en cours.
      if (!this.memoire.encourager(e.recette, valeur)) e.agrement += valeur;
      cible = e;
    } else {
      const f = this.fait;
      if (!f || f.encouragee || this.compte - f.pas > 60) return;
      f.encouragee = true;
      if (!this.memoire.encourager(f.recette, valeur)) return;
      cible = f;
    }
    // Sur le moment, elle a envie de recommencer : c'est ce que le joueur voit de sa caresse.
    this.elan = { sorte: sorteDe(cible.recette), recette: cible.recette, pas: this.compte, fois: 0 };
    this.emotions.joie = borne(this.emotions.joie + 0.15);
    this.notes.push(`se sent encouragée : ${cible.verbe}${cible.quoi ? ` (${cible.quoi})` : ''}`);
  }

  /** Le bâton qu'elle tient, s'il en est un. */
  private monBaton(): string | null {
    const porte = this.p!.soi.porte;
    const c = porte ? this.objets.get(porte.id) : undefined;
    return porte && c && estBaton(c.props) ? porte.id : null;
  }

  /** Un bâton libre qu'elle connaît, à moins de « rayon » cases d'un point. */
  private batonLibre(pres: Vec2, rayon: number): string | null {
    let mieux: string | null = null;
    let dmin = rayon;
    for (const [id, o] of this.objets) {
      const d = dist(o.pos, pres);
      if (o.porteur === null && estBaton(o.props) && d < dmin) { dmin = d; mieux = id; }
    }
    return mieux;
  }

  /**
   * Le bâton à deux. Provoquée du bout d'un bâton, elle relève le défi ou non ; d'humeur à jouer, un bâton sous la main
   * et l'autre tout près, c'est elle qui provoque. La hardie et la vive y viennent plus souvent ; toutes s'en lassent.
   */
  private tenterLaJoute(): void {
    const p = this.p!;
    if (this.joute || this.balle || this.echo || p.soi.endormie || this.fuite) return;
    const b = p.soi.besoins;
    if (Math.max(b.faim, b.soif, b.sommeil, b.vessie, b.intestin, b.chaleur, b.securite) > 0.6) return;
    const ici = p.soi.pos;
    const t = this.genome.temperament;
    const lg = this.lasGeste.get('joute');
    const las = lg ? lg.n * Math.exp(-(p.t - lg.t) / 600000) : 0;
    const ouvrir = (avec: string, hote: boolean): void => {
      const arme = this.monBaton();
      const libre = arme ? null : this.batonLibre(ici, hote ? 6 : 8);
      if (!arme && !libre) return;
      this.joute = { avec, pas: this.compte, phase: arme ? 'duel' : 'arme', baton: arme ?? libre, coups: 0, croises: 0, but: 4 + Math.floor(this.reel() * 5), prochain: this.compte + 4, hote };
    };
    // L'autre vient de la toucher du bout de son bâton, ou de frapper le sien.
    const defi = p.acteurs.find((a) => a.genre === 'mune' && a.geste === 'frapper' && (a.cible === 'toi' || (!!p.soi.porte && a.cible === p.soi.porte.id)) && dist(a.pos, ici) < 2.5);
    if (defi) {
      if (this.compte - this.jouteVue < 40) return;
      this.jouteVue = this.compte;
      if (this.reel() < (0.55 + 0.4 * t.audace) * Math.exp(-0.3 * las)) ouvrir(defi.id, false);
      return;
    }
    if (this.compte - this.jouteVue < 150) return;
    const autre = this.autreProche();
    const sous = this.monBaton() ?? this.batonLibre(ici, 6);
    if (!autre || dist(autre.pos, ici) > 9 || !sous) return;
    this.jouteVue = this.compte;
    // Un bâton que la main vient de poser là lui donne l'idée : c'est ainsi que le joueur lance le jeu.
    const montre = this.interets.get(sous);
    const idee = montre && !montre.social && this.compte - montre.pas < 900 ? 0.3 : 0;
    // Invitée par la main, elle s'y remet plus volontiers, même si elle vient d'y jouer.
    if (this.reel() < (0.1 + idee + 0.35 * t.audace * t.energie + 0.15 * this.emotions.ennui) * Math.exp(-0.4 * las * (idee ? 0.4 : 1))) ouvrir(autre.id, true);
  }

  private jouerJoute(): Decision | null {
    const j = this.joute;
    if (!j) return null;
    const p = this.p!;
    const ici = p.soi.pos;
    const autre = p.acteurs.find((a) => a.id === j.avec);
    const finir = (): null => {
      if (j.coups > 0) {
        const lg = this.lasGeste.get('joute');
        this.lasGeste.set('joute', { n: (lg ? lg.n * Math.exp(-(p.t - lg.t) / 600000) : 0) + 1.5, t: p.t });
        this.emotions.ennui = borne(this.emotions.ennui - 0.25);
      }
      if (j.croises > 0) {
        const recette: Recette = { geste: 'frapper', type: 'mune', genre: 'joute' };
        const t = this.genome.temperament;
        if (this.memoire.inscrire(recette, new Array<number>(9).fill(0), 0.1 + 0.25 * t.audace, true, p.t)) this.notes.push(`découvre : croiser le bâton avec ${j.avec}`);
        this.emotions.joie = borne(this.emotions.joie + 0.15);
        this.fait = { recette, verbe: 'croise le bâton', quoi: '', pas: this.compte, encouragee: false };
      }
      this.joute = null;
      return null;
    };
    if (p.soi.endormie || this.fuite || this.compte - j.pas > 450 || j.coups >= j.but) return finir();
    if (this.envie) { this.conclure(true); this.envie = null; }
    this.dernier = 'rien';
    if (j.phase === 'arme') {
      const mien = this.monBaton();
      if (mien) { j.phase = 'duel'; j.baton = mien; }
      else {
        const o = j.baton ? this.objets.get(j.baton) : undefined;
        if (!o || o.porteur !== null) return finir();
        if (p.soi.porte) return this.rendre('poser', 'pose', {});
        if (dist(o.pos, ici) > 0.9) return this.aller(o.pos, j.baton, 'ramasse un bâton', 1.4);
        return this.rendre('prendre', 'ramasse un bâton', { cible: j.baton!, regard: j.baton });
      }
    }
    if (!this.monBaton()) return finir();
    if (!autre) {
      const ou = this.autrePos;
      if (!ou || this.compte - this.autrePas > 80) return finir();
      return this.aller(ou, null, 'rejoint l’autre', 1.3);
    }
    if (dist(autre.pos, ici) > 1.4) return this.aller(autre.pos, j.avec, j.croises === 0 && j.hote ? 'provoque l’autre' : 'croise le bâton', 1.4);
    if (this.compte < j.prochain) return this.rendre('attendre', j.croises > 0 ? 'croise le bâton' : 'provoque l’autre', { vers: autre.pos, regard: j.avec });
    // Elle frappe le bâton de l'autre si elle en tient un ; sinon elle la touche du bout du sien.
    const sien = p.objets.find((o) => o.porteur === j.avec && o.props.rigide >= 0.6 && o.props.long >= 0.6);
    j.coups++;
    if (sien) j.croises++;
    j.prochain = this.compte + 7 + Math.floor(this.reel() * 4);
    return this.rendre('frapper', sien ? 'croise le bâton' : 'provoque l’autre', { cible: sien ? sien.id : j.avec, regard: j.avec, vers: autre.pos });
  }

  /** Elle voit une chose rouler. Selon son entrain, sa lassitude et qui l'a lancée, elle décide d'y courir. Un tirage par course. */
  private tenterLaBalle(): void {
    const p = this.p!;
    if (this.balle || p.soi.endormie || this.fuite || this.echo) return;
    const lancee = p.gesteMain?.geste === 'lancer' ? p.gesteMain.objet : null;
    let objet: string | null = lancee && this.objets.has(lancee) ? lancee : null;
    if (!objet) for (const o of p.objets) if (o.roule && o.porteur === null && dist(o.pos, p.soi.pos) < 12) { objet = o.id; break; }
    if (!objet) return;
    // Ce qu'elle vient de lancer elle-même, elle le regarde partir : elle ne court pas après, sauf la balle.
    if (this.jete && this.jete.objet === objet && this.compte - this.jete.pas < 100 && this.objets.get(objet)?.genre !== 'balle') return;
    const nouvelleCourse = this.compte - this.balleVue > 25 || lancee !== null;
    this.balleVue = this.compte;
    if (!nouvelleCourse) return;
    const b = p.soi.besoins;
    if (Math.max(b.faim, b.soif, b.sommeil, b.vessie, b.intestin, b.chaleur, b.securite) > 0.7) return;
    const g = this.genome;
    const lg = this.lasGeste.get('balle');
    const las = lg ? lg.n * Math.exp(-(p.t - lg.t) / 600000) : 0;
    const main = p.acteurs.find((a) => a.genre === 'main');
    const deLaMain = lancee !== null && !!main && this.confiance >= 0.4;
    // Une balle lancée par la main la tente plus longtemps que celle qu'elle pousse toute seule.
    // Et l'autre à côté donne de l'entrain : on joue plus volontiers à deux.
    const aDeux = this.autreProche() ? 0.15 : 0;
    const envie = ((deLaMain ? 0.6 : 0.4) + aDeux + 0.4 * g.temperament.energie) * Math.exp(-(deLaMain ? 0.16 : 0.3) * las);
    if (this.reel() > envie) return;
    // La rapporter ? Selon son goût de porter, puis selon le plaisir qu'elle y a pris.
    let mode: Balle['mode'] = 'tape';
    if (deLaMain && this.confiance >= 0.6) {
      const r = this.memoire.rappeler({ geste: 'poser', type: 'main', genre: 'rapporte' });
      const gout = !r.proche ? 0.2 + 0.7 * g.pref.porter : 0.1 + 0.5 * g.pref.porter + 1.2 * r.agrement;
      if (this.reel() < gout) mode = 'rapporte';
    }
    // À deux, elle peut aussi l'attraper pour la relancer à l'autre.
    if (mode === 'tape' && !deLaMain && this.autreProche() && this.reel() < 0.35) mode = 'relance';
    // Elle a vu la main la lâcher : la chose n'est plus tenue, même si ses yeux ne l'ont pas encore retrouvée.
    const connue = this.objets.get(objet);
    if (lancee && connue) { connue.porteur = null; if (main) connue.pos = { ...main.pos }; }
    this.balle = { objet, pas: this.compte, mode, phase: 'court', essais: 0 };
  }

  /** Le jeu de balle, une fois lancée : courir, puis taper, passer à l'autre, ou rapporter à la main. */
  private jouerBalle(): Decision | null {
    const jb = this.balle;
    if (!jb) return null;
    const p = this.p!;
    const ici = p.soi.pos;
    const chose = this.objets.get(jb.objet);
    if (!chose || p.soi.endormie || this.fuite || this.compte - jb.pas > 260 || (chose.porteur !== null && p.soi.porte?.id !== jb.objet)) {
      this.balle = null;
      return null;
    }
    if (this.envie) { this.conclure(true); this.envie = null; }
    this.dernier = 'rien';
    const nom = chose.genre === 'balle' ? 'la balle' : 'la chose';
    const main = p.acteurs.find((a) => a.genre === 'main');
    const lasser = (): void => {
      const lg = this.lasGeste.get('balle');
      this.lasGeste.set('balle', { n: (lg ? lg.n * Math.exp(-(p.t - lg.t) / 600000) : 0) + 0.4, t: p.t });
      this.emotions.ennui = borne(this.emotions.ennui - 0.15);
    };
    const rien = new Array<number>(9).fill(0);
    if (jb.phase === 'court') {
      if (dist(chose.pos, ici) > 0.85) return this.aller(chose.pos, jb.objet, `court après ${nom}`, 1.6);
      if (((jb.mode === 'rapporte' && (main || this.mainAvant)) || jb.mode === 'relance') && jb.essais < 4) {
        jb.essais++;
        if (p.soi.porte && p.soi.porte.id !== jb.objet) return this.rendre('poser', 'pose', { regard: jb.objet });
        if (p.soi.porte?.id === jb.objet) { jb.phase = 'revient'; jb.pas = this.compte; return this.rendre('attendre', `attrape ${nom}`, { regard: 'joueur' }); }
        return this.rendre('prendre', `attrape ${nom}`, { cible: jb.objet, regard: jb.objet });
      }
      // Taper dedans : vers l'autre si elle sait où elle est, vers la main si elle lui fait confiance, sinon droit devant.
      const vue = this.autreProche();
      const ami = vue?.pos ?? (this.autrePos && this.compte - this.autrePas < 200 ? this.autrePos : null);
      const tir = this.reel();
      const passe = !!ami && dist(ami, ici) > 2 && dist(ami, ici) < 13 && tir < 0.55;
      const ou = main?.pos ?? (this.compte - this.mainPas < 300 ? this.mainAvant : null);
      const renvoi = !passe && !!ou && this.confiance >= 0.6 && dist(ou, ici) > 2 && dist(ou, ici) < 13 && tir < 0.85;
      const energie = this.genome.temperament.energie;
      if (this.memoire.inscrire({ geste: 'frapper', type: 'objet', props: chose.props }, rien, 0.08 + 0.3 * energie, true, p.t)) {
        this.notes.push(`découvre : taper dans ${nom} → elle roule, ça lui plaît`);
      }
      if (passe && this.memoire.inscrire({ geste: 'frapper', type: 'mune', genre: 'passe' }, rien, 0.1 + 0.2 * energie, true, p.t)) {
        this.notes.push(`découvre : envoyer ${nom} à l’autre`);
      }
      if (renvoi && this.memoire.inscrire({ geste: 'frapper', type: 'main', genre: 'renvoi' }, rien, 0.1 + 0.2 * this.genome.pref.main, true, p.t)) {
        this.notes.push(`découvre : renvoyer ${nom} vers la main`);
      }
      this.emotions.joie = borne(this.emotions.joie + 0.08);
      lasser();
      this.balle = null;
      const vers = passe ? ami! : renvoi ? ou! : null;
      return this.rendre('frapper', passe ? `passe ${nom}` : renvoi ? `te renvoie ${nom}` : `tape dans ${nom}`, { cible: jb.objet, regard: jb.objet, ...(vers ? { vers } : {}) });
    }
    // Elle la tient : elle la rapporte à la main, la pose devant elle, et lève les yeux.
    if (p.soi.porte?.id !== jb.objet) { this.balle = null; return null; }
    if (jb.mode === 'relance') {
      const vue = this.autreProche();
      const ami = vue?.pos ?? (this.autrePos && this.compte - this.autrePas < 200 ? this.autrePos : null);
      lasser();
      this.balle = null;
      this.emotions.joie = borne(this.emotions.joie + 0.08);
      return this.rendre('lancer', `relance ${nom}`, { cible: jb.objet, regard: vue?.id ?? null, ...(ami ? { vers: ami } : {}) });
    }
    if (!main) {
      // Elle ne voit plus la main : elle retourne là où elle l'a vue lancer. Si la main n'y est plus, elle pose la chose là.
      const ou = this.mainAvant;
      if (ou && dist(ou, ici) > 1.5) return this.aller(ou, null, `rapporte ${nom}`, 1.3);
      this.balle = null;
      return this.rendre('poser', 'pose', {});
    }
    if (dist(main.pos, ici) > 1.3) return this.aller(main.pos, 'joueur', `rapporte ${nom}`, 1.3);
    const recette: Recette = { geste: 'poser', type: 'main', genre: 'rapporte' };
    const g = this.genome;
    const nouvelle = this.memoire.inscrire(recette, rien, 0.1 + 0.2 * g.pref.porter + 0.1 * g.pref.main, true, p.t);
    this.notes.push(nouvelle ? `découvre : rapporter ${nom} à la main` : `rapporte ${nom} à la main`);
    this.fait = { recette, verbe: `rapporte ${nom}`, quoi: '', pas: this.compte, encouragee: false };
    this.emotions.joie = borne(this.emotions.joie + 0.12);
    lasser();
    this.lache = { objet: jb.objet, pas: this.compte };
    this.balle = null;
    this.attention = { vers: { ...main.pos }, regard: 'joueur', pas: this.compte + 1, duree: 16, raison: 'guette une réponse' };
    return this.rendre('poser', `rapporte ${nom}`, { regard: 'joueur' });
  }

  /**
   * Le jeu d'écho. La main a frappé une chose : elle se tourne et écoute tant que les coups se suivent,
   * puis vient frapper la même chose autant de fois. Elle n'y joue que si elle a confiance et que rien ne presse.
   * Le goût du jeu se retient comme un geste : une caresse après la réponse l'encourage.
   */
  private repondre(): Decision | null {
    const ec = this.echo;
    if (!ec) return null;
    const p = this.p!;
    const ici = p.soi.pos;
    const chose = this.objets.get(ec.objet);
    const b = p.soi.besoins;
    const presse = Math.max(b.faim, b.soif, b.sommeil, b.vessie, b.intestin, b.chaleur, b.securite) > 0.7;
    if (!chose || p.soi.endormie || this.fuite || this.confiance < 0.5 || presse || (chose.porteur !== null && chose.porteur !== 'joueur') || this.compte - ec.dernier > 400) {
      this.echo = null;
      return null;
    }
    const recette: Recette = { geste: 'frapper', type: 'main', genre: 'echo' };
    if (ec.phase === 'ecoute') {
      if (this.compte - ec.dernier < 14) {
        this.dernier = 'rien';
        return this.rendre('attendre', 'écoute', { vers: chose.pos, regard: ec.objet });
      }
      // Le silence est revenu : répond-elle ? La première fois par curiosité, ensuite selon le plaisir qu'elle y a pris.
      const r = this.memoire.rappeler(recette);
      // Tant qu'elle n'y a jamais joué, c'est sa curiosité qui décide ; ce qui ressemble à ce jeu ne compte pas.
      const envie = !r.proche ? 0.45 + 0.5 * this.genome.temperament.curiosite : 0.35 + 2.5 * r.agrement;
      if (this.reel() > envie) { this.echo = null; return null; }
      ec.phase = 'repond';
      if (this.envie) { this.conclure(true); this.envie = null; }
    }
    this.dernier = 'rien';
    if (dist(chose.pos, ici) > 0.9) return this.aller(chose.pos, ec.objet, 'vient répondre', 1.3);
    if (this.compte < ec.prochain) return this.rendre('attendre', 'répond', { vers: chose.pos, regard: ec.objet });
    ec.faits++;
    ec.prochain = this.compte + 4;
    if (ec.faits >= ec.entendus) {
      const n = ec.entendus;
      const nouvelle = this.memoire.inscrire(recette, new Array<number>(9).fill(0), 0.08 + 0.12 * this.genome.pref.son + 0.08 * this.genome.pref.main, true, p.t);
      this.notes.push(`${nouvelle ? 'découvre : répondre à la main' : 'répond à la main'} → ${n} coup${n > 1 ? 's' : ''} pour ${n}`);
      this.fait = { recette, verbe: 'répond à la main', quoi: '', pas: this.compte, encouragee: false };
      this.emotions.ennui = borne(this.emotions.ennui - 0.2);
      this.emotions.joie = borne(this.emotions.joie + 0.1);
      this.echo = null;
      // Puis elle lève les yeux vers la main : à toi.
      this.attention = { vers: { ...chose.pos }, regard: 'joueur', pas: this.compte + 1, duree: 14, raison: 'guette une réponse' };
    }
    return this.rendre('frapper', 'répond', { cible: ec.objet, regard: ec.objet, vers: chose.pos });
  }

  /**
   * Elle voit l'autre réussir un geste. La chose manipulée devient intéressante ; et si l'autre vient de faire tomber
   * un fruit du buisson, elle retient avec quoi. C'est ainsi qu'un savoir passe de l'une à l'autre sans que personne ne l'enseigne.
   */
  private regarderFaire(a: { id: string; pos: Vec2; geste?: Geste; cible?: string }): void {
    const p = this.p!;
    if (!a.geste || !a.cible || dist(a.pos, p.soi.pos) > 9) return;
    const chose = this.objets.get(a.cible);
    if (chose) {
      const deja = this.interets.get(a.cible);
      if (deja && this.compte - deja.pas < 300) return;
      // On ne regarde faire que ce qu'on ne sait pas : un geste déjà vécu quatre fois sur une chose pareille ne lui apprend rien.
      // C'est ce qui fait que la nouvelle-née copie les aînées, et pas l'inverse.
      const r = this.memoire.rappeler({ geste: a.geste, type: 'objet', props: chose.props });
      // Ce qu'elle sait d'un geste voisin sur une chose voisine compte aussi : qui a lancé dix branches n'apprend rien à voir lancer une feuille.
      const su = r.proche && !r.proche.instinct ? Math.min(1, r.proche.n / 4) : Math.min(1, r.confiance / 0.7);
      // Et plus elle a vécu, moins elle copie : c'est la jeune qui apprend en regardant, l'aînée a ses habitudes.
      const ouverture = Math.max(0, 1 - this.memoire.taille / 150);
      const force = (1 - su) * (0.2 + 0.8 * ouverture);
      if (force < 0.25 || chose.porteur !== null) return;
      this.interets.set(a.cible, { pas: this.compte, frappe: a.geste === 'frapper', social: true, force, de: a.id, geste: a.geste });
      this.notes.push(`regarde ${a.id} ${a.geste} (${chose.genre})`);
      if (this.compte - (this.attDernier.autre ?? -1000) > 250) this.attirer(chose.pos, a.cible, 6, 'regarde faire l’autre', 'autre');
      return;
    }
    const lieu = this.lieux.get(a.cible);
    if (a.geste !== 'frapper' || lieu?.genre !== 'buisson') return;
    // Ce que l'autre tient : l'outil. Un coup de chance à mains nues ne s'apprend pas en regardant.
    const tenu = p.objets.find((o) => o.porteur === a.id);
    if (!tenu) return;
    const props = VISIBLES.map((k) => Math.round(tenu.props[k] * 10) / 10);
    if (this.memoire.observer({ geste: 'frapper', type: 'lieu', genre: 'buisson', props }, FRUIT_VU, p.t)) {
      this.notes.push(`comprend en regardant ${a.id} : secouer le buisson avec ${tenu.genre} → fait tomber : fruit`);
      this.attirer(lieu.pos, a.cible, 10, 'regarde faire l’autre', 'autre');
    }
  }

  /** L'autre Müne la plus proche parmi celles qu'elle voit. */
  private autreProche(): { id: string; pos: Vec2 } | null {
    const p = this.p!;
    let mieux: { id: string; pos: Vec2 } | null = null;
    for (const a of p.acteurs) if (a.genre === 'mune' && (!mieux || dist(a.pos, p.soi.pos) < dist(mieux.pos, p.soi.pos))) mieux = a;
    return mieux;
  }

  /** Quelque chose capte son attention : elle s'interrompt un instant pour regarder. */
  private attirer(vers: Vec2, regard: string | null, duree: number, raison: string, source: string): void {
    if (this.p!.soi.endormie || this.fuite) return;
    if (this.compte - (this.attDernier[source] ?? -1000) < (source === 'peur' ? 15 : 70)) return;
    this.attDernier[source] = this.compte;
    this.attention = { vers: { ...vers }, regard, pas: this.compte, duree, raison };
    this.eveil = borne(this.eveil + 0.25);
  }

  /** Le monde vient de contredire ce qu'elle croyait : elle se fige un instant, les yeux sur la chose. */
  private etonner(force: number, vers: Vec2 | null | undefined, regard: string | null): void {
    this.etonnement = { force, pas: this.compte };
    this.attention = { vers: { ...(vers ?? this.p!.soi.pos) }, regard, pas: this.compte, duree: 9, raison: 'reste surprise' };
    this.eveil = borne(this.eveil + 0.2);
  }

  /** Distance à laquelle elle se tient de la main : loin quand elle se méfie, tout près quand elle a confiance. */
  private confort(): number {
    return 0.9 + 2.4 * (1 - this.confiance) * (1 - this.confiance);
  }

  private lieu(genre: Lieu['genre']): Lieu | undefined {
    for (const l of this.lieux.values()) if (l.genre === genre) return l;
    return undefined;
  }

  // ───────────────────────── Volonté ─────────────────────────

  private poids(k: number): number {
    const g = this.genome;
    const p = this.p!;
    if (k === 2) return POIDS[2]! * (0.7 + 0.9 * (1 - p.lumiere)); // le sommeil pèse plus la nuit
    if (k === 7) return POIDS[7]! * (1.5 - g.temperament.audace) * (1 + this.emotions.peur);
    if (k === 8) return 0.3 + 0.8 * g.attention;
    return POIDS[k]!;
  }

  /** Toutes les envies possibles à cet instant, d'après ce qu'elle perçoit et ce dont elle se souvient. */
  private candidats(): Envie[] {
    const p = this.p!;
    const ici = p.soi.pos;
    const liste: Envie[] = [];
    const faire = (recette: Recette, quoi: string, dest: Vec2 | null, rayon: number, duree: number, plus: Partial<Envie> = {}): void => {
      const noms = plus.noms ?? NOMS[recette.geste] ?? ['va', 'fait'];
      const tenue = TENUE[recette.geste];
      if (tenue && duree === 1) duree = tenue;
      liste.push({
        cle: `${recette.geste}|${recette.type}|${recette.genre ?? ''}|${plus.cible ?? quoi}`, recette, texte: texteDe(recette),
        verbe: noms[1], plafond: 0, quoi, regard: plus.cible ?? null,
        dest, rayon, duree, phase: 'route', pasRoute: 0, pasGeste: 0, acc: new Array<number>(9).fill(0), agrement: 0,
        reussites: 0, echecs: 0, attendu: [], confiance: 0, score: 0, attrait: 0, pourquoi: '', elan: 0, ...plus, noms,
      });
    };

    const vain = (r: Recette): boolean => {
      const k = this.memoire.rappeler(r).proche;
      return !!k && !k.instinct && k.n >= 3 && k.echecs > 0.85;
    };

    // Les objets connus : pour chaque sorte, le plus proche suffit.
    const tempo = 4 + Math.round(this.genome.pref.aigu * 4);
    const proches = new Map<string, [string, Connu]>();
    for (const e of this.objets) {
      const c = e[1];
      if (c.porteur !== null) continue;
      const deja = proches.get(c.sorte);
      if (!deja || dist(c.pos, ici) < dist(deja[1].pos, ici)) proches.set(c.sorte, e);
    }
    for (const [id, c] of proches.values()) {
      const base = { type: 'objet' as const, props: c.props };
      faire({ geste: 'frapper', ...base }, c.genre, c.pos, 0.8, 6 * tempo, { cible: id });
      faire({ geste: 'toucher', ...base }, c.genre, c.pos, 0.8, 1, { cible: id });
      if (!p.soi.porte) faire({ geste: 'prendre', ...base }, c.genre, c.pos, 0.8, 1, { cible: id });
      // Manger, souffler dessus, pousser : ce que la chose en fait dépend de ce qu'elle est, et cela s'apprend.
      // Ce qu'elle a essayé trois fois sans jamais y arriver, elle n'y pense plus : on ne souffle pas deux jours sur une pierre.
      for (const geste of ['manger', 'souffler', 'pousser'] as const) {
        const recette = { geste, ...base };
        if (!vain(recette)) faire(recette, c.genre, c.pos, geste === 'souffler' ? 0.9 : 0.8, 1, { cible: id });
      }
    }

    // Rien à manger en vue : retourner là où elle en a déjà trouvé.
    this.cachettes.forEach((c, i) => {
      if (proches.has(c.sorte)) return;
      faire({ geste: 'manger', type: 'objet', props: c.props }, c.genre, c.pos, 1.2, 1, { cachette: i, noms: ['va voir s’il y a à manger', 'mange'] });
    });

    // Ce que la main lui tend.
    const laMain = p.acteurs.find((a) => a.genre === 'main');
    if (laMain) {
      for (const [id, c] of this.objets) {
        if (c.porteur !== 'joueur') continue;
        const base = { type: 'objet' as const, props: c.props };
        faire({ geste: 'manger', ...base }, c.genre, c.pos, 0.8, 1, { cible: id, dansLaMain: true, noms: ['vient manger dans la main', 'mange dans la main'] });
        faire({ geste: 'toucher', ...base }, c.genre, c.pos, 0.8, 1, { cible: id, dansLaMain: true });
        if (!p.soi.porte) faire({ geste: 'prendre', ...base }, c.genre, c.pos, 0.8, 1, { cible: id, dansLaMain: true, noms: ['vient prendre dans la main', 'prend dans la main'] });
      }
    }

    // Ce qu'elle porte.
    if (p.soi.porte) {
      const id = p.soi.porte.id;
      const c = this.objets.get(id);
      if (c) {
        const base = { type: 'objet' as const, props: c.props };
        const etat = p.soi.porte.contenu > 0.2 ? 'plein' : 'vide';
        faire({ geste: 'poser', ...base }, c.genre, null, 0, 1, { cible: id });
        // La lancer : au loin, dans l'eau, à l'autre, à la main.
        faire({ geste: 'lancer', ...base, genre: 'loin' }, c.genre, null, 0, 1, { cible: id });
        const bain = this.lieu('bassin');
        if (bain && dist(bain.pos, ici) < 9 && dist(bain.pos, ici) > bain.rayon) faire({ geste: 'lancer', ...base, genre: 'eau' }, c.genre, null, 0, 1, { cible: id, vise: bain.pos, noms: ['lance dans l’eau', 'lance dans l’eau'] });
        const amie = this.autreProche();
        if (amie && dist(amie.pos, ici) > 2 && dist(amie.pos, ici) < 9) faire({ geste: 'lancer', ...base, genre: 'autre' }, c.genre, null, 0, 1, { cible: id, vise: amie.pos, regard: amie.id, noms: ['lance à l’autre', 'lance à l’autre'] });
        if (laMain && this.confiance >= 0.6 && dist(laMain.pos, ici) > 1.5) faire({ geste: 'lancer', ...base, genre: 'main' }, c.genre, null, 0, 1, { cible: id, vise: laMain.pos, regard: 'joueur', noms: ['te lance', 'te lance'] });
        faire({ geste: 'frapper', ...base }, c.genre, null, 0, 6 * tempo, { cible: id });
        faire({ geste: 'manger', ...base }, c.genre, null, 0, 1, { cible: id });
        faire({ geste: 'verser', ...base, genre: etat }, c.genre, null, 0, 1, { cible: id });
        faire({ geste: 'boire', ...base, genre: etat }, c.genre, null, 0, 1, { cible: id, noms: ['boit', 'boit dans ce qu’elle porte'] });
        const eau = this.lieu('bassin') ?? this.lieu('source');
        if (eau) {
          const d = dist(eau.pos, ici) || 1;
          const r = Math.max(0, eau.rayon - 0.6);
          const dedans = { x: eau.pos.x + ((ici.x - eau.pos.x) / d) * Math.min(r, d), y: eau.pos.y + ((ici.y - eau.pos.y) / d) * Math.min(r, d) };
          faire({ geste: 'remplir', ...base, genre: 'eau' }, c.genre, dedans, 0.3, 1, { cible: id });
        }
      }
    }

    // Les lieux connus.
    for (const l of this.lieux.values()) {
      if (l.genre === 'bassin' || l.genre === 'source') {
        const d = dist(l.pos, ici) || 1;
        const bord = l.rayon + 0.5;
        const dest = d <= bord ? null : { x: l.pos.x + ((ici.x - l.pos.x) / d) * bord, y: l.pos.y + ((ici.y - l.pos.y) / d) * bord };
        faire({ geste: 'boire', type: 'lieu', genre: l.genre }, l.genre === 'bassin' ? 'au bassin' : 'à la source', dest, 0.3, 1, { regard: l.id });
      }
      if (l.genre === 'source') {
        // La source aussi s'éclabousse.
        const d = dist(l.pos, ici) || 1;
        const bord = l.rayon + 0.5;
        const dest = d <= bord ? null : { x: l.pos.x + ((ici.x - l.pos.x) / d) * bord, y: l.pos.y + ((ici.y - l.pos.y) / d) * bord };
        faire({ geste: 'frapper', type: 'lieu', genre: 'source' }, '', dest, 0.3, 2 * tempo, { cible: l.id, regard: l.id, noms: ['va éclabousser', 'éclabousse'] });
      }
      if (l.genre === 'bassin') {
        // Dans le bassin : nager, ou frapper l'eau pour éclabousser.
        const d = dist(l.pos, ici) || 1;
        const r = Math.max(0, l.rayon - 0.8);
        const dedans = d <= r ? null : { x: l.pos.x + ((ici.x - l.pos.x) / d) * r, y: l.pos.y + ((ici.y - l.pos.y) / d) * r };
        faire({ geste: 'nager', type: 'lieu', genre: 'bassin' }, 'dans le bassin', dedans, 0.4, 90, { regard: l.id });
        faire({ geste: 'frapper', type: 'lieu', genre: 'bassin' }, '', dedans, 0.4, 2 * tempo, { cible: l.id, regard: l.id, noms: ['va éclabousser', 'éclabousse'] });
      }
      if (l.genre === 'buisson' && (l.fruits ?? 0) > 0) {
        // Les fruits sont là-haut : il faut secouer. Avec ce qu'elle tient, ou à mains nues.
        const d = dist(l.pos, ici) || 1;
        const bord = l.rayon + 0.7;
        const dest = d <= bord + 0.2 ? null : { x: l.pos.x + ((ici.x - l.pos.x) / d) * bord, y: l.pos.y + ((ici.y - l.pos.y) / d) * bord };
        const tenu = p.soi.porte ? this.objets.get(p.soi.porte.id) : undefined;
        faire({ geste: 'frapper', type: 'lieu', genre: 'buisson', props: tenu ? tenu.props : MAINS_NUES }, tenu ? `avec ${tenu.genre}` : 'à mains nues', dest, 0.3, 4 * tempo, {
          cible: l.id, regard: l.id, noms: ['va secouer le buisson', 'secoue le buisson'],
        });
      }
      if (l.genre === 'nid') {
        faire({ geste: 'attendre', type: 'lieu', genre: 'nid' }, 'au nid', l.pos, 0.8, Math.round((600 + 2400 * Math.max(p.soi.besoins.chaleur, p.soi.besoins.securite)) * (1 - 0.8 * this.public)), { regard: l.id, noms: ['rentre au nid', 'reste au nid'] });
        faire({ geste: 'dormir', type: 'lieu', genre: 'nid' }, 'au nid', l.pos, 0.8, this.dureeSommeil(), { regard: l.id, noms: ['va dormir au nid', 'dort au nid'] });
      }
    }

    // Sans rien ni personne.
    // Regardée, elle ne se pose que brièvement : le vrai repos se prend quand il n'y a personne.
    faire({ geste: 'attendre', type: 'rien', genre: 'ici' }, 'sur place', null, 0, Math.round(400 * (1 - 0.65 * this.public)), { noms: ['se repose', 'se repose'] });
    faire({ geste: 'dormir', type: 'rien', genre: 'ici' }, 'sur place', null, 0, this.dureeSommeil(), { noms: ['dort', 'dort'] });
    faire({ geste: 'appeler', type: 'rien', genre: 'ici' }, '', null, 0, 150);
    const nid = this.lieu('nid');
    const presDuNid = !!nid && dist(nid.pos, ici) < 4.5;
    faire({ geste: 'soulager', type: 'rien', genre: presDuNid ? 'nid' : 'ailleurs' }, presDuNid ? 'près du nid' : 'à l’écart', null, 0, 1, { noms: ['se soulage', 'se soulage'] });
    if (nid && presDuNid) {
      const d = dist(nid.pos, ici) || 1;
      const loin = { x: nid.pos.x + ((ici.x - nid.pos.x) / d) * 6, y: nid.pos.y + ((ici.y - nid.pos.y) / d) * 6 };
      faire({ geste: 'soulager', type: 'rien', genre: 'ailleurs' }, 'à l’écart', loin, 0.5, 1);
    }

    // La main, si elle est là.
    const main = laMain;
    if (main) {
      faire({ geste: 'attendre', type: 'main', genre: 'main' }, 'près de la main', main.pos, this.confort(), 300, {
        regard: 'joueur', noms: this.confiance < 0.4 ? ['s’approche prudemment', 'observe la main'] : ['rejoint la main', 'reste près de la main'],
      });
    }

    // Une autre Müne : se tenir près d'elle.
    const autre = this.autreProche();
    if (autre) {
      faire({ geste: 'attendre', type: 'mune', genre: 'mune' }, 'près de l’autre', autre.pos, 1.4, 200, {
        regard: autre.id, noms: ['rejoint l’autre', 'reste près de l’autre'],
      });
    }

    // L'autre Müne, pour jouer : la bousculer, lui souffler dessus.
    if (autre && !p.soi.endormie) {
      faire({ geste: 'pousser', type: 'mune', genre: 'lutte' }, '', autre.pos, 1.0, 1, { cible: autre.id, regard: autre.id, noms: ['va bousculer l’autre', 'bouscule l’autre'] });
      faire({ geste: 'souffler', type: 'mune', genre: 'taquine' }, '', autre.pos, 1.2, 1, { cible: autre.id, regard: autre.id, noms: ['va souffler sur l’autre', 'souffle sur l’autre'] });
    }

    // Quelques pas sans but : flâner.
    if (!this.balade || dist(this.balade, ici) < 0.8 || dist(this.balade, ici) > 6) {
      const a = this.reel() * 2 * Math.PI;
      const r = 1.5 + this.reel() * 2.5;
      this.balade = { x: Math.min(38, Math.max(2, ici.x + Math.cos(a) * r)), y: Math.min(26, Math.max(2, ici.y + Math.sin(a) * r)) };
    }
    faire({ geste: 'aller', type: 'rien', genre: 'pres' }, 'quelques pas', this.balade, 0.5, 25, { noms: ['flâne', 'regarde autour d’elle'], verbe: 'flâne' });

    // L'inconnu : un coin peu familier, ou un bruit entendu.
    if (!this.projet || dist(this.projet, ici) < 1.5) this.projet = this.tirerProjet();
    faire({ geste: 'aller', type: 'rien', genre: 'inconnu' }, 'un coin de la clairière', this.projet, 1, 40, { noms: ['explore', 'regarde autour d’elle'], verbe: 'explore' });
    if (this.son && this.compte - this.son.pas < 80) {
      faire({ geste: 'aller', type: 'rien', genre: 'bruit' }, 'un bruit', this.son.vers, 1.5, 30, { noms: ['va voir le bruit', 'cherche d’où vient le bruit'], verbe: 'va voir' });
    }
    // Ce qu'elle vient de donner à la main, elle ne le reprend pas aussitôt.
    const lache = this.lache;
    if (lache && this.compte - lache.pas < 200) return liste.filter((e) => !(e.cible === lache.objet && e.recette.geste === 'prendre'));
    return liste;
  }

  private dureeSommeil(): number {
    return Math.min(144000, Math.max(3000, Math.round(this.p!.soi.besoins.sommeil * 144000)));
  }

  /** Trois endroits tirés au sort : elle retient le moins familier. */
  private tirerProjet(): Vec2 {
    let meilleur: Vec2 = { x: 20, y: 14 };
    let note = Infinity;
    for (let i = 0; i < 3; i++) {
      const c = { x: 2.5 + this.reel() * 35, y: 2.5 + this.reel() * 23 };
      let n = this.familier[zone(c)]! * (0.5 + this.genome.pref.nouveau) + this.reel() * 0.3;
      for (const g of this.dangers) if (dist(c, g.pos) < g.rayon + 1) n += g.force * 2;
      if (n < note) { note = n; meilleur = c; }
    }
    return meilleur;
  }

  /** Ce que vaut une envie : besoin comblé, plaisir, inconnu à lever, moins ce qu'il en coûte. */
  private peser(e: Envie, soulage: number[] | null): number {
    const p = this.p!;
    const g = this.genome;
    const b = p.soi.besoins;
    const r = this.memoire.rappeler(e.recette, e.texte);
    const reste = e.phase === 'geste' ? Math.max(1, e.duree - e.pasGeste) : e.duree;
    const k = parDuree(e.recette.geste) ? reste / 1000 : 1;
    const d = e.dest ? Math.max(0, dist(e.dest, p.soi.pos) - e.rayon) : 0;
    const pasDeRoute = e.phase === 'geste' ? 0 : d / Math.max(0.05, this.allure);

    let gain = 0;
    const sur = r.confiance * r.reussite;
    for (let i = 0; i < 9; i++) {
      const maintenant = b[ORDRE[i]!];
      const apres = borne(maintenant + r.delta[i]! * k);
      gain += this.poids(i) * (maintenant * maintenant - apres * apres);
      if (soulage && sur * (maintenant - apres) > soulage[i]!) soulage[i] = sur * (maintenant - apres);
    }
    gain *= sur * (e.cachette !== undefined ? this.cachettes[e.cachette]!.foi : 1);

    // La fatigue se prévoit sans souvenir : marcher fatigue, se poser repose.
    const f = this.fatigue;
    let fApres = borne(f + pasDeRoute * this.coutMarche());
    if (sePose(e.recette.geste)) fApres = borne(fApres - Math.min(reste, 600) / 1500);
    else if (e.recette.geste === 'nager') fApres = borne(fApres + Math.min(reste, 600) * 0.0005);
    gain += 0.5 * (f * f - fApres * fApres);

    const geste = e.recette.geste;
    // Le froid du bain : elle sait ce que l'eau lui coûtera de chaleur une fois sortie. Déjà transie, elle s'en passe.
    const jeuDEau = geste === 'nager' || (geste === 'frapper' && e.recette.type === 'lieu' && e.recette.genre !== 'buisson');
    if (jeuDEau && this.froidBain > 0) {
      const apresBain = borne(b.chaleur + this.froidBain * (geste === 'nager' ? 1 : 0.5) * (p.soi.mouille > 0.3 ? 0.4 : 1));
      gain -= this.poids(6) * (apresBain * apresBain - b.chaleur * b.chaleur);
    }
    const lg = this.lasGeste.get(sorteDe(e.recette));
    // Regardée, elle se lasse moins de ce qu'elle connaît : elle a un public.
    const pub = p.soi.endormie ? 0 : this.public;
    const lasse = Math.pow(Math.exp(-0.6 * lassitudeDe(r.proche, p.t) - (lg ? 0.35 * lg.n * Math.exp(-(p.t - lg.t) / 600000) : 0)), 1 - 0.6 * pub);
    // L'ennui pèse comme un besoin : se poser l'aggrave, s'occuper le soulage.
    // En train parce qu'on la regarde, elle a envie de s'occuper comme si elle s'ennuyait.
    const ennui = Math.max(this.emotions.ennui, 0.55 * pub);
    let ennuiApres = ennui;
    if (geste === 'attendre' && e.recette.type !== 'main') ennuiApres = borne(ennui + Math.min(reste, 100) / 500);
    else if (e.recette.type === 'main') ennuiApres = borne(ennui - 0.5 * lasse);
    else if (e.recette.genre === 'pres') ennuiApres = borne(ennui - 0.14 * lasse);
    else if (geste === 'aller') ennuiApres = borne(ennui - (0.2 + 0.45 * (e.dest ? 1 - this.familier[zone(e.dest)]! : 0)) * lasse);
    else if (JEUX.has(geste) && r.reussite > 0.3) ennuiApres = borne(ennui - 0.22 * lasse);
    // La nuit, plaisirs, curiosité et ennui pèsent moins : c'est l'heure de dormir.
    const nuit = 1 - p.lumiere;
    gain += (0.2 + 0.3 * g.temperament.curiosite) * (ennui * ennui - ennuiApres * ennuiApres) * (1 - 0.7 * nuit);
    if (geste === 'dormir') gain += 0.09 * nuit;
    // Son élan du moment : par périodes elle tient moins en place, par périodes elle se pose plus volontiers.
    if (this.avecOsc && sePose(geste) && e.recette.type !== 'main') gain += 0.05 * (0.5 - this.osc.elan) * p.lumiere;
    // Sa présence la met en train : se poser l'attire moins, sauf fatigue ; la main l'attire plus.
    if (pub > 0) {
      if (geste === 'attendre' && e.recette.type !== 'main') gain -= 0.07 * pub * (1 - f) * p.lumiere;
      // Elle ne fait pas la sieste devant lui, sauf vraie fatigue.
      else if (geste === 'dormir') gain -= 0.1 * pub * (1 - b.sommeil) * p.lumiere;
      else if (e.recette.type === 'main') gain += 0.06 * pub * lasse;
      // Jouer, toucher, prendre, se promener : elle en a envie pour elle-même, d'autant plus que c'est moins rabâché.
      else if ((geste === 'frapper' && e.recette.type === 'objet') || geste === 'toucher' || geste === 'prendre' || geste === 'aller') gain += 0.04 * pub * lasse;
    }
    // L'appel compte aussi : si la main vient pendant qu'elle appelle, c'est l'appel qui doit en garder le mérite.
    if ((e.recette.type === 'main' || geste === 'appeler') && !p.soi.endormie) gain += 0.15 * Math.max(0, 1 - (this.compte - this.mainArrivee) / 300);
    // Ventre affamé n'a pas d'oreilles : quand un besoin presse, les plaisirs comptent moins, jusqu'à cinq fois moins.
    const presse = Math.max(b.faim, b.soif, b.sommeil, b.chaleur, b.securite);
    const retenuePlaisir = 1 - 0.8 * Math.min(1, Math.max(0, (presse - 0.55) / 0.35));
    const plaisir = retenuePlaisir * r.confiance * r.agrement * 0.5 * lasse * (1 + 2 * ennui + 0.8 * pub) * (1 - 0.85 * nuit);
    let curiosite = 0;
    if (this.reglages.curiosite && !parDuree(e.recette.geste) && !p.soi.endormie) {
      curiosite = g.temperament.curiosite * (1 - r.confiance) * (0.03 + 0.15 * ennui + 0.25 * this.besoinSansRemede) * lasse;
      // L'ennui et le besoin sans remède la mettent en route, même vers rien de précis.
      if (e.recette.genre === 'inconnu') curiosite += 0.4 * this.besoinSansRemede + 0.05 * g.pref.nouveau * lasse;
    }

    // Ce que la main vient de toucher ou de faire sonner l'attire : c'est par là qu'on lui montre les choses.
    // Rendre la pareille : ce que l'autre vient de lui faire pour jouer, elle a envie de le lui faire. Une envie, pas un ordre.
    const rip = this.riposte;
    let rend = false;
    if (rip && this.compte - rip.pas < 80 && geste === rip.geste) {
      rend = (e.recette.type === 'mune' && e.cible === rip.de) || (rip.geste === 'frapper' && e.recette.type === 'lieu' && e.recette.genre !== 'buisson');
      if (rend) curiosite += (0.12 + 0.2 * this.genome.temperament.audace) * lasse;
    }
    const interet = e.cible ? this.interets.get(e.cible) : undefined;
    if (interet && !p.soi.endormie && this.compte - interet.pas < 1800) {
      // Ce que l'autre Müne manipule attire aussi, mais elle s'en lasse : sinon elles s'entraîneraient l'une l'autre sans fin.
      curiosite += (interet.social ? 0.16 * (interet.force ?? 1) * lasse : 0.05 + 0.09 * this.confiance) * (1 - (this.compte - interet.pas) / 1800) * (interet.frappe && geste === 'frapper' ? 2 : 1);
    }

    // Encouragée d'une caresse, elle a envie de refaire ce geste tout de suite : une envie, pas un ordre. L'élan retombe
    // en une minute et demie si la main ne l'encourage plus, chaque reprise l'use, et un besoin qui presse le retient.
    let elan = 0;
    const el = this.elan;
    if (el && !p.soi.endormie && this.compte - el.pas < ELAN_PAS) {
      const reste = 1 - (this.compte - el.pas) / ELAN_PAS;
      const force = (0.1 + 0.1 * g.pref.main) * this.confiance * reste * retenuePlaisir * 0.6 ** el.fois;
      if (sorteDe(e.recette) === el.sorte) elan = force * (texteDe(e.recette) === texteDe(el.recette) ? 1 : 0.7);
      // Pour relancer, il faut d'abord reprendre quelque chose ; pour reprendre, avoir les mains libres.
      else if (el.recette.geste === 'lancer' && geste === 'prendre' && !p.soi.porte) elan = 0.8 * force;
      else if (el.recette.geste === 'prendre' && geste === 'poser' && p.soi.porte) elan = 0.8 * force;
    }

    curiosite *= 1 - 0.5 * nuit;
    // Affamée devant des fruits hors d'atteinte, elle essaie ce qu'elle n'a pas encore essayé : c'est ainsi qu'on trouve un outil.
    if (e.recette.type === 'lieu' && geste === 'frapper' && b.faim > 0.55) curiosite += 0.35 * b.faim * b.faim * (1 - r.confiance) * lasse;

    // Voir plus loin que le geste : ce qu'il fait apparaître, ou ce qu'il permettra une fois la chose en main.
    let suite = 0;
    if (!p.soi.endormie) {
      // Secouer peut se recommencer : elle compte sur trois essais, pas sur un seul.
      if (r.produit && geste !== 'aller' && !parDuree(geste)) suite = 0.9 * r.confiance * (e.recette.type === 'lieu' ? obstinee(r.reussite) : r.reussite) * this.valeurDeManger(r.produit);
      else if (geste === 'prendre' && e.recette.props && e.dest) suite = 0.9 * sur * this.valeurDuBuisson(e.recette.props, e.dest);
      // Poser ce qu'elle tient, quand cela ne fait pas tomber les fruits : les mains libres permettront d'essayer autrement.
      else if (geste === 'poser' && e.recette.props) suite = 0.9 * this.valeurMainsLibres(e.recette.props);
      // Un moyen connu de faire venir à manger est un remède, même s'il rate souvent et qu'elle en attend peu :
      // sinon elle part chercher ailleurs pendant des heures au lieu de réessayer.
      if (suite > 0.004 && soulage) soulage[0] = Math.max(soulage[0]!, 0.1);
    }

    let cout = d * 0.004 * (1 + 1.5 * f) * (1.6 - 0.6 * p.lumiere);
    // Aller jusque dans la main demande de la confiance, ou une grande faim.
    if (e.dansLaMain) cout += (1 - this.confiance) * 0.25;
    if (e.dest) {
      for (const z of this.dangers) {
        const dz = dist(e.dest, z.pos);
        if (dz < z.rayon) cout += z.force * (z.sorte === 'peur' ? 1 : 0.4);
        else if (dz < z.rayon + 0.8 && z.sorte === 'peur') cout += z.force * (1.3 - g.temperament.audace) * 0.4;
      }
    }
    // Tout geste demande un effort ; se poser n'en demande pas.
    // On ne s'installe pas les pieds dans l'eau.
    const trempe = !e.dest && p.soi.mouille >= 1 && e.recette.type !== 'main' ? 0.3 : 0;
    if (geste === 'attendre') cout += trempe;
    else if (geste === 'dormir') cout += trempe + 0.12 * Math.max(0, 1 - b.sommeil / 0.3) * (1 - 0.85 * nuit) + 0.35 * p.lumiere * Math.max(0, 1 - b.sommeil / 0.6);
    // Le froid ne se soigne pas en dormant : de jour et sans sommeil, c'est se tenir au nid qui réchauffe, pas s'y coucher.
    if (geste === 'dormir') cout += 0.8 * b.chaleur * b.chaleur * p.lumiere * Math.max(0, 1 - b.sommeil / 0.5);
    else if (geste === 'poser') cout += 0.04 + 0.06 * g.pref.porter;
    else cout += e.recette.genre === 'pres' ? 0.008 : geste === 'aller' || geste === 'soulager' || suite > 0.02 ? 0.03 : 0.06;
    e.attendu = r.delta;
    e.confiance = r.confiance;
    e.espoir = r.reussite;
    e.attrait = gain + plaisir + curiosite + suite + elan;
    e.score = e.attrait - cout;

    // La cause, en clair : le besoin que cette envie soulage le plus, sinon le plaisir ou la curiosité.
    let fort = -1;
    let part = 0.02;
    for (let i = 0; i < 9; i++) {
      const v = -r.delta[i]! * k * b[ORDRE[i]!] * sur;
      if (v > part) { part = v; fort = i; }
    }
    if (fort >= 0) e.pourquoi = `${LISIBLE[fort]} ${b[ORDRE[fort]!].toFixed(2)}`;
    else if (elan > Math.max(plaisir, curiosite) && elan > 0.01) e.pourquoi = 'encouragée';
    else if (plaisir > curiosite && plaisir > 0.01) e.pourquoi = 'plaisir';
    else if (curiosite > 0.01) e.pourquoi = r.confiance < 0.2 ? 'curiosité : jamais essayé' : 'curiosité';
    else if (fApres < f) e.pourquoi = `lassitude ${f.toFixed(2)}`;
    else e.pourquoi = 'sans raison forte';
    if (suite > 0.03 && suite >= Math.max(part, plaisir, curiosite)) e.pourquoi = geste === 'prendre' ? 'pour secouer le buisson' : geste === 'poser' ? 'pour avoir les mains libres' : 'pour faire tomber un fruit';
    if (rend && e.attrait > 0) e.pourquoi = 'pour le lui rendre';
    return e.score;
  }

  /** Ce que vaudrait, là, de manger une chose de cette sorte : d'après ce qu'elle en sait et sa faim du moment. */
  private valeurDeManger(props: number[]): number {
    const r = this.memoire.rappeler({ geste: 'manger', type: 'objet', props });
    const b = this.p!.soi.besoins;
    let gain = 0;
    for (let i = 0; i < 9; i++) {
      const maintenant = b[ORDRE[i]!];
      const apres = borne(maintenant + r.delta[i]!);
      gain += this.poids(i) * (maintenant * maintenant - apres * apres);
    }
    return Math.max(0, gain * r.confiance * r.reussite);
  }

  /** Ce que vaudrait de secouer le buisson en tenant une chose de cette sorte, partie de là où est la chose. */
  private valeurDuBuisson(props: number[], depuis: Vec2): number {
    const l = this.lieu('buisson');
    if (!l || (l.fruits ?? 0) <= 0) return 0;
    const avec = this.memoire.rappeler({ geste: 'frapper', type: 'lieu', genre: 'buisson', props });
    if (!avec.produit) return 0;
    // Si les mains suffisaient, secouer tout de suite l'emporterait de lui-même : aller chercher un outil coûte un détour.
    return Math.max(0, 0.9 * avec.confiance * obstinee(avec.reussite) * this.valeurDeManger(avec.produit) - dist(depuis, l.pos) * 0.004);
  }

  /**
   * Ce qu'elle gagnerait à avoir les mains libres devant le buisson, comparé à ce qu'elle espère de ce qu'elle tient.
   * Affamée, ce qu'elle n'a pas encore essayé compte aussi : c'est ce qui lui fait lâcher une chose qui ne marche pas.
   */
  private valeurMainsLibres(tenu: number[]): number {
    const l = this.lieu('buisson');
    if (!l || (l.fruits ?? 0) <= 0) return 0;
    const faim = this.p!.soi.besoins.faim;
    const espoir = (props: number[]): number => {
      const r = this.memoire.rappeler({ geste: 'frapper', type: 'lieu', genre: 'buisson', props });
      const sait = r.produit ? 0.9 * r.confiance * obstinee(r.reussite) * this.valeurDeManger(r.produit) : 0;
      return sait + (faim > 0.55 ? 0.35 * faim * faim * (1 - r.confiance) : 0);
    };
    return Math.max(0, espoir(MAINS_NUES) - espoir(tenu));
  }

  private coutMarche(): number {
    return 1 / (2000 + 6000 * this.genome.temperament.energie);
  }

  /** Pèse toutes les envies possibles et les rend de la meilleure à la moins bonne. */
  private classer(): Envie[] {
    const liste = this.candidats();
    const soulage = new Array<number>(9).fill(0);
    for (const e of liste) this.peser(e, soulage);
    this.mesurerSansRemede(soulage);
    // Ce dont elle n'espère rien n'est pas une envie : seul se poser reste possible sans raison.
    const envies = liste.filter((e) => e.attrait > 0.012 || (e.recette.geste === 'attendre' && e.recette.type === 'rien'));
    envies.sort((a, b) => b.score - a.score);
    // On ne s'endort pas par hasard : dormir ne reste en lice que si c'est ce qu'elle veut le plus, ou si elle y gagne.
    // Sinon, quand plus rien ne lui dit, le tirage finissait par tomber sur une sieste de deux minutes, en plein jour.
    return envies.filter((e, i) => e.recette.geste !== 'dormir' || i === 0 || e.score > 0);
  }

  private temperature(): number {
    return this.genome.temperament.temperature * 0.1 * (1 + this.emotions.colere);
  }

  /** L'envie retenue devient ce qu'elle fait. « haut » est la meilleure note qui était disponible. */
  private adopter(elue: Envie, haut: number, elan: number): void {
    // La durée réelle d'un moment de repos ou de jeu varie d'une fois à l'autre.
    if (elue.recette.geste !== 'dormir' && elue.duree > 1) elue.duree = Math.round(elue.duree * (0.6 + 0.8 * this.reel()));
    if (!elue.dest) elue.phase = 'geste';
    // Avant de partir, un temps d'arrêt : court quand elle est vive, long quand elle somnole.
    else elue.elan = elan;
    elue.plafond = haut;
    this.envie = elue;
    this.choix++;
    this.apparu = null;
    if (!this.idee && elue.pourquoi === 'pour secouer le buisson') {
      this.idee = true;
      this.notes.push(`a une idée : prendre ${elue.quoi} pour secouer le buisson`);
    }
  }

  /**
   * Repli sans espace de travail : pèse tout, puis tire d'un coup parmi les meilleures envies.
   * Plus une envie domine, plus elle est sûre d'être choisie.
   */
  private choisir(): void {
    const tete = this.classer().slice(0, 6);
    const temperature = this.temperature();
    const haut = tete[0]!.score;
    let somme = 0;
    const parts = tete.map((e) => { const v = Math.exp((e.score - haut) / temperature); somme += v; return v; });
    let tirage = this.reel() * somme;
    let elue = tete[0]!;
    for (let i = 0; i < tete.length; i++) {
      tirage -= parts[i]!;
      if (tirage <= 0) { elue = tete[i]!; break; }
    }
    this.adopter(elue, haut, Math.round(3 + 9 * (1 - this.eveil)));
  }

  /**
   * Un pas de concurrence dans l'espace de travail. Tant que rien ne s'embrase, elle n'a pas
   * d'envie : elle regarde ce qui mène, s'y engage à demi, se ravise si une autre prend la tête.
   * Rend ce qu'elle fait pendant ce temps, ou null quand une envie vient de l'emporter.
   */
  private deliberer(): Decision | null {
    const p = this.p!;
    // Les notes sont refaites à l'ouverture, puis de loin en loin : le monde bouge pendant qu'elle balance.
    if (!this.lice || this.espace.pas % 6 === 0) {
      if (!this.lice) this.espace.ouvrir();
      this.lice = this.classer().slice(0, EN_LICE);
    }
    const lice = this.lice;
    const haut = lice[0]!.score;
    const temperature = this.temperature();
    const entrees = lice.map((e) => ({ cle: e.cle, force: Math.exp((e.score - haut) / temperature), incertitude: 1 - e.confiance }));
    const gain = 0.2 * (0.6 + 0.8 * this.eveil);
    // Quand rien ne compte vraiment, elle ne pèse pas longtemps : le hasard tranche vite. Elle n'hésite que si l'enjeu est là.
    // L'entrain que donne un public ne compte pas comme un enjeu : il ne doit pas la faire hésiter pour des riens.
    const enjeu = borne(Math.max(0, lice[0]!.attrait - 0.045 * this.public) / 0.08);
    const agitation = (AGITATION[p.soi.stade] ?? 1) * (0.6 + 4 * this.genome.temperament.temperature) * (1 + 3 * (1 - enjeu));
    const gagnante = this.espace.avancer(entrees, gain, agitation, () => this.reel());
    const meneuse = lice.find((e) => e.cle === this.espace.meneuse) ?? lice[0]!;
    if (gagnante) {
      const elue = lice.find((e) => e.cle === gagnante) ?? lice[0]!;
      if (this.espace.pas >= 15 && this.espace.bascules > 0 && enjeu > 0.4) {
        this.hesitations++;
        const autre = lice.find((e) => e.cle === this.espace.rivale && e.cle !== elue.cle) ?? lice.find((e) => e.cle !== elue.cle);
        const dire = (e: Envie): string => `${e.noms[0]} ${e.quoi}`.replace(/  +/g, ' ').trim();
        if (autre) this.notes.push(`hésite ${(this.espace.pas / 10).toFixed(1)} s : ${dire(elue)}, plutôt que ${dire(autre)}`);
      }
      this.lice = null;
      this.espace.ouvrir();
      // Elle a déjà pris le temps de regarder : il ne reste qu'un bref élan avant de partir.
      this.adopter(elue, haut, Math.round(1 + 3 * (1 - this.eveil)));
      return null;
    }
    this.dernier = 'rien';
    const tension = this.espace.tension;
    const hesite = this.espace.pas >= 10 && tension > 0.45 && enjeu > 0.4;
    const rivale = hesite ? lice.find((e) => e.cle === this.espace.rivale) : undefined;
    const plus: Partial<Decision> = { regard: meneuse.regard, tension: Math.round(tension * 100) / 100 };
    if (meneuse.dest) plus.vers = meneuse.dest;
    if (rivale) {
      plus.rival = rivale.regard ?? null;
      if (rivale.dest) plus.rivalVers = rivale.dest;
      plus.pourquoi = `entre ${meneuse.noms[0]} ${meneuse.quoi} et ${rivale.noms[0]} ${rivale.quoi}`.replace(/  +/g, ' ').trim();
    }
    const raison = hesite ? 'hésite' : meneuse.noms[0];
    // À demi décidée, elle fait déjà quelques pas vers ce qui mène ; si la meneuse change, elle s'arrête et se retourne.
    if (hesite && meneuse.dest && this.espace.avance > 0.6 && dist(meneuse.dest, p.soi.pos) > meneuse.rayon + 0.3 && !p.soi.endormie) {
      const d = this.aller(meneuse.dest, meneuse.regard, raison, 0.45);
      Object.assign(d, { tension: plus.tension, rival: plus.rival, rivalVers: plus.rivalVers, pourquoi: plus.pourquoi });
      return d;
    }
    return this.rendre('attendre', raison, plus);
  }

  /** Le plus fort besoin que rien de connu ne soulage : il la rend inquiète et la pousse à chercher. */
  private mesurerSansRemede(soulage: number[]): void {
    const b = this.p!.soi.besoins;
    let pire = 0;
    for (let i = 0; i < 9; i++) {
      // La solitude et la saleté ne se règlent pas en cherchant plus loin : elles ne lancent pas de quête.
      if (i === 8 || i === 5) continue;
      const v = b[ORDRE[i]!];
      if (v > 0.4 && soulage[i]! < 0.04) pire = Math.max(pire, v * v);
    }
    this.besoinSansRemede = pire;
  }

  /** En cours de route ou de geste : change-t-elle d'avis ? Seulement si autre chose l'emporte nettement. */
  private reconsiderer(): void {
    const e = this.envie!;
    const liste = this.candidats();
    const soulage = new Array<number>(9).fill(0);
    let mieux = -Infinity;
    for (const c of liste) {
      if (c.cle === e.cle) continue;
      const note = this.peser(c, soulage);
      if (c.attrait > 0.012) mieux = Math.max(mieux, note);
    }
    const actuelle = this.peser(e, soulage);
    this.mesurerSansRemede(soulage);
    const endormie = this.p!.soi.endormie;
    const seuil = 0.03 + 0.3 * this.genome.temperament.persistance + (endormie ? 0.08 + 0.15 * this.p!.soi.besoins.sommeil : 0);
    // Dans les premiers instants, elle tient à ce qu'elle vient de choisir, même si ce n'était pas le mieux noté.
    const tenue = e.pasRoute + e.pasGeste < 150 ? Math.max(actuelle, e.plafond) : actuelle;
    if (mieux > tenue + seuil) {
      this.conclure(true);
      // Avec l'espace de travail, l'envie est lâchée et la concurrence reprend au pas suivant.
      // Endormie, elle ne délibère pas : le choix se fait d'un coup, sans la réveiller pour rien.
      if (!this.avecEspace || endormie) this.choisir();
    }
  }

  // ───────────────────────── Décision ─────────────────────────

  private rendre(geste: Geste, raison: string, plus: Partial<Decision> = {}): Decision {
    const d: Decision = { geste, regard: null, raison, ...plus, emotions: { ...this.emotions } };
    for (const k of Object.keys(d.emotions!) as (keyof Emotions)[]) d.emotions![k] = Math.round(d.emotions![k] * 100) / 100;
    if (this.envie) d.pourquoi = this.envie.pourquoi;
    if (this.notes.length) { d.notes = this.notes; this.notes = []; }
    if (geste !== 'aller') this.allureCourante = Math.max(0.2, this.allureCourante - 0.35);
    d.eveil = Math.round(this.eveil * 100) / 100;
    d.confiance = Math.round(this.confiance * 100) / 100;
    if (this.avecOsc) d.rythme = { souffle: Math.round(this.osc.souffle * 1000) / 1000, battement: this.osc.battements, elan: Math.round(this.osc.elan * 100) / 100 };
    const etonnee = this.etonnement.force * (1 - (this.compte - this.etonnement.pas) / 18);
    if (etonnee > 0.03) d.surprise = Math.round(etonnee * 100) / 100;
    return d;
  }

  /** L'allure ne change pas d'un coup : elle s'élance et ralentit. Vive, elle va plus vite ; lasse, moins. */
  private regler(voulue: number): number {
    const v = voulue * (0.75 + 0.5 * this.eveil) * (1 - 0.3 * this.fatigue);
    this.allureCourante += Math.max(-0.3, Math.min(0.18, v - this.allureCourante));
    return Math.round(this.allureCourante * 100) / 100;
  }

  /** Va vers une destination en contournant ce qui lui a fait peur, sauf si c'est là qu'elle va. */
  private aller(dest: Vec2, regard: string | null, raison: string, voulue = 1): Decision {
    const ici = this.p!.soi.pos;
    const resteAFaire = dist(dest, ici);
    if (resteAFaire < 1) voulue = Math.min(voulue, 0.35 + resteAFaire * 0.8);
    const r = this.route;
    // Le chemin se retrace si la destination a bougé, s'il date, ou si elle vient d'apprendre une crainte.
    if (!r || dist(r.dest, dest) > 0.8 || this.compte - r.pas > 60 || !r.points.length) {
      const audace = this.genome.temperament.audace;
      const evites = this.dangers.filter((z) => z.force >= 0.2).map((z) => (z.sorte === 'peur'
        ? { pos: z.pos, rayon: z.rayon, dedans: 30 * z.force, bord: 6 * z.force * (1.3 - audace) }
        : { pos: z.pos, rayon: z.rayon, dedans: 10 * z.force, bord: 0 }));
      this.route = { dest: { ...dest }, pas: this.compte, points: tracer(ici, dest, evites) };
    }
    const points = this.route!.points;
    while (points.length > 1 && dist(points[0]!, ici) < 0.7) points.shift();
    const vers = points.length ? points[0]! : dest;
    return this.rendre('aller', raison, { vers, regard, allure: this.regler(voulue) });
  }

  decider(): Decision {
    const p = this.p;
    if (!p) return { geste: 'attendre', regard: null, raison: 'rien perçu' };
    const ici = p.soi.pos;

    // Réflexe : dans l'eau profonde, elle se débat vers le bord et ne s'arrête qu'une fois bien sortie.
    // Ce n'est pas un choix. Elle retient l'endroit, même si elle y est entrée sans l'avoir vu.
    const fond = p.lieux.find((l) => l.genre === 'eauProfonde' && dist(l.pos, ici) <= l.rayon);
    if (fond) {
      this.envie = null;
      const d = dist(fond.pos, ici) || 1;
      const ux = d < 0.1 ? 1 : (ici.x - fond.pos.x) / d;
      const uy = d < 0.1 ? 0 : (ici.y - fond.pos.y) / d;
      this.fuite = { vers: { x: fond.pos.x + ux * (fond.rayon + 1.6), y: fond.pos.y + uy * (fond.rayon + 1.6) }, pas: 0 };
      const connu = this.dangers.find((z) => z.sorte === 'peur' && dist(z.pos, fond.pos) < 0.5);
      if (connu) connu.force = Math.max(connu.force, 0.7);
      else {
        this.dangers.push({ pos: { ...fond.pos }, rayon: fond.rayon, force: 0.8, sorte: 'peur' });
        this.notes.push('apprend : cette eau est trop profonde');
        this.projet = null;
      }
      this.route = null;
    }
    if (this.fuite) {
      this.fuite.pas++;
      if (dist(this.fuite.vers, ici) > 0.4 && this.fuite.pas < 120) {
        this.dernier = 'reflexe';
        return this.rendre('aller', 'se sauve de l’eau', { vers: this.fuite.vers, allure: this.regler(1.6) });
      }
      this.fuite = null;
    }

    // Attention captée : elle s'arrête et regarde, puis reprend ou change d'avis.
    const att = this.attention;
    if (att) {
      if (this.compte - att.pas < att.duree && (!p.soi.endormie || att.regard === 'toi')) {
        this.dernier = 'rien';
        return this.rendre('attendre', att.raison, { vers: att.vers, regard: att.regard });
      }
      this.attention = null;
      // Ce qu'on vient de lui prendre, elle le réclame : un appel, les yeux sur la chose.
      if (att.raison === 'te regarde faire' && this.prise && !this.prise.rendu) this.reclame = { objet: this.prise.objet, pas: this.compte };
      if (this.envie) this.reconsiderer();
    }
    const rec = this.reclame;
    if (rec) {
      const chose = this.objets.get(rec.objet);
      const n = this.compte - rec.pas;
      if (chose && chose.porteur === 'joueur' && n < 16 && !p.soi.endormie) {
        this.dernier = 'rien';
        return this.rendre(n === 0 ? 'appeler' : 'attendre', 'réclame', { regard: rec.objet, vers: chose.pos });
      }
      this.reclame = null;
    }

    const duel = this.jouerJoute();
    if (duel) return duel;
    const course = this.jouerBalle();
    if (course) return course;
    // Elle tient la balle et la main s'approche : elle vient la lui poser devant. C'est ainsi qu'on la lui redemande.
    const tenue = p.soi.porte ? this.objets.get(p.soi.porte.id) : undefined;
    const laMain = p.acteurs.find((a) => a.genre === 'main');
    if (tenue?.genre === 'balle' && laMain && !p.soi.endormie && this.confiance >= 0.6 && dist(laMain.pos, ici) < 2.4) {
      this.dernier = 'rien';
      if (dist(laMain.pos, ici) > 1.3) return this.aller(laMain.pos, 'joueur', 'apporte la balle', 1.1);
      if (this.envie) { this.conclure(true); this.envie = null; }
      this.lache = { objet: p.soi.porte!.id, pas: this.compte };
      this.attention = { vers: { ...laMain.pos }, regard: 'joueur', pas: this.compte + 1, duree: 16, raison: 'guette une réponse' };
      return this.rendre('poser', 'te donne la balle', { regard: 'joueur' });
    }
    const reponse = this.repondre();
    if (reponse) return reponse;

    // La main trop près pour sa confiance : elle s'écarte jusqu'à la distance où elle se sent bien.
    const main = p.acteurs.find((a) => a.genre === 'main');
    if (main && !p.soi.endormie && this.confiance < 0.6 && !this.envie?.dansLaMain) {
      const d = dist(main.pos, ici);
      // Effrayée, elle veut plus de champ encore.
      if (d < this.confort() * (0.6 + 0.6 * this.emotions.peur)) {
        const ux = d < 0.05 ? 1 : (ici.x - main.pos.x) / d;
        const uy = d < 0.05 ? 0 : (ici.y - main.pos.y) / d;
        this.dernier = 'reflexe';
        return this.rendre('aller', 's’écarte de la main', {
          vers: { x: ici.x + ux * 2, y: ici.y + uy * 2 }, regard: 'joueur', allure: this.regler(this.emotions.peur > 0.4 ? 1.4 : 0.7),
        });
      }
    }

    // Elle remet en question ce qu'elle fait au rythme de son attention, pas à heure fixe.
    if (this.envie) {
      const moment = p.soi.endormie || !this.avecOsc ? this.compte % (p.soi.endormie ? 200 : 20) === 0 : this.osc.tic;
      if (moment) this.reconsiderer();
    }
    if (!this.envie) {
      // Endormie, elle ne délibère pas : un somme qui s'achève se prolonge ou cède la place d'un coup.
      if (this.avecEspace && (!p.soi.endormie || this.lice)) {
        const enAttendant = this.deliberer();
        if (enAttendant) return enAttendant;
      } else this.choisir();
    }
    const e = this.envie!;

    if (e.phase === 'route') {
      // La main bouge : elle la suit des yeux et du pas.
      if (e.recette.type === 'main' && main) { e.dest = main.pos; e.rayon = this.confort(); }
      if (e.recette.type === 'mune') { const a = this.autreProche(); if (a) e.dest = a.pos; }
      if (e.dansLaMain && e.cible) { const c = this.objets.get(e.cible); if (c) e.dest = c.pos; }
      if (e.dest && dist(e.dest, ici) > e.rayon && e.pasRoute < 900) {
        e.pasRoute++;
        this.dernier = 'route';
        // D'abord elle regarde où elle va.
        if (e.pasRoute <= e.elan) return this.rendre('attendre', e.noms[0], { vers: e.dest, regard: e.regard });
        // Puis elle y va, à l'allure de son envie : flâner, trotter vers ce qui presse, s'approcher sans hâte d'une main qu'elle craint.
        const presse = e.score > 0.25 || this.emotions.peur > 0.4;
        const voulue = e.recette.genre === 'pres' ? 0.5 : e.recette.genre === 'inconnu' ? 0.8
          : e.recette.type === 'main' || e.dansLaMain ? (this.confiance > 0.6 ? 1.3 : 0.5) : presse ? 1.35 : 1;
        return this.aller(e.dest, e.regard, e.noms[0], voulue);
      }
      if (e.pasRoute >= 900) {
        // Elle n'y arrive pas : elle renonce.
        this.emotions.colere = borne(this.emotions.colere + 0.2);
        this.envie = null;
        this.dernier = 'rien';
        return this.rendre('attendre', 'renonce');
      }
      // Arrivée à une cachette : y a-t-il de quoi ?
      if (e.cachette !== undefined && !e.cible) {
        const c = this.cachettes[e.cachette];
        const vu = c ? p.objets.find((o) => o.porteur === null && this.objets.get(o.id)?.sorte === c.sorte) : undefined;
        if (c && vu) {
          c.foi = borne(c.foi + 0.15);
          e.cible = vu.id;
          e.regard = vu.id;
          e.dest = vu.pos;
          e.rayon = 0.8;
          e.pasRoute++;
          this.dernier = 'route';
          return this.aller(vu.pos, vu.id, e.noms[0]);
        }
        if (c) {
          c.foi -= 0.25;
          if (c.foi < 0.15) this.cachettes.splice(e.cachette, 1);
        }
        this.emotions.colere = borne(this.emotions.colere + 0.1);
        this.envie = null;
        this.dernier = 'rien';
        // Plus elle y croyait, plus elle est surprise de ne rien trouver.
        if (this.avecEspace && c && c.foi + 0.25 > 0.6) this.etonner(Math.min(0.8, c.foi + 0.25), e.dest, null);
        return this.rendre('attendre', 'ne trouve rien à manger ici', { vers: this.regarderAutour(0) });
      }
      // Arrivée. Ce qu'elle venait chercher est-il encore là ?
      if (e.cible && e.recette.type === 'objet' && p.soi.porte?.id !== e.cible && !p.objets.some((o) => o.id === e.cible && (o.porteur === null || (e.dansLaMain && o.porteur === 'joueur')))) {
        this.objets.delete(e.cible);
        this.envie = null;
        this.dernier = 'rien';
        // Elle était sûre de la trouver là.
        if (this.avecEspace) this.etonner(0.8, e.dest, null);
        return this.rendre('attendre', 'ne trouve plus ce qu’elle cherchait');
      }
      e.phase = 'geste';
    }

    this.dernier = 'geste';
    const g = e.recette.geste;
    const n = e.pasGeste;
    const nom = e.noms[1];
    switch (g) {
      case 'frapper': {
        // Ce qu'elle vient de frapper a filé : elle court après plutôt que de frapper dans le vide.
        const visee = e.cible ? this.objets.get(e.cible) : undefined;
        if (visee && e.recette.type === 'objet' && e.reussites > 0 && visee.porteur === null && dist(visee.pos, this.p!.soi.pos) > 1.05) {
          return this.aller(visee.pos, e.cible!, 'court après', 1.4);
        }
        const tempo = 4 + Math.round(this.genome.pref.aigu * 4);
        if (n % tempo === 0 && !(e.recette.type === 'lieu' && e.reussites > 0)) return this.rendre('frapper', nom, { cible: e.cible, regard: e.regard });
        return this.rendre('attendre', nom, { regard: e.regard });
      }
      case 'attendre': {
        if (e.recette.type === 'main') {
          if (main && dist(main.pos, ici) > this.confort() + 0.9) return this.aller(main.pos, 'joueur', e.noms[0], this.confiance > 0.6 ? 1.2 : 0.5);
          if (main && this.avecEspace) return this.jouerPresDeLaMain(main.pos, nom);
          return this.rendre('attendre', nom, { regard: main ? 'joueur' : null, vers: main?.pos });
        }
        return this.rendre('attendre', nom, { vers: this.regarderAutour(n) });
      }
      case 'dormir':
        return this.rendre('dormir', nom);
      case 'appeler': {
        if (n === 0) return this.rendre('appeler', nom, { regard: 'joueur' });
        const main = p.acteurs.find((a) => a.genre === 'main');
        if (main) {
          if (dist(main.pos, ici) > this.confort() + 0.4) return this.aller(main.pos, 'joueur', 'rejoint la main', this.confiance > 0.6 ? 1.3 : 0.5);
          return this.rendre('attendre', 'reste près de la main', { regard: 'joueur', vers: main.pos });
        }
        return this.rendre('attendre', 'guette une réponse', { vers: this.regarderAutour(n) });
      }
      case 'aller':
        return this.rendre('attendre', nom, { vers: this.regarderAutour(n) });
      case 'nager': {
        // Elle va et vient dans le bassin : un nouveau cap toutes les trois secondes.
        const bain = this.lieu('bassin');
        const cap = Math.floor(n / 30) * 2.4 + (this.genome.graine % 7);
        const vers = bain ? { x: bain.pos.x + Math.cos(cap) * bain.rayon * 0.55, y: bain.pos.y + Math.sin(cap) * bain.rayon * 0.55 } : undefined;
        return this.rendre('nager', nom, { regard: e.regard, ...(vers ? { vers } : {}) });
      }
      default:
        // Le geste lui-même tient en un pas ; le reste du temps, elle s'y attarde.
        if (n === 0) {
          if (g === 'lancer' && e.cible) this.jete = { objet: e.cible, pas: this.compte };
          return this.rendre(g, nom, { cible: e.cible, regard: e.regard, ...(e.vise ? { vers: e.vise } : {}) });
        }
        return this.rendre('attendre', nom, { regard: e.regard });
    }
  }

  /**
   * Près de la main : une suite de petites conduites, chacune de une à trois secondes, tirées selon
   * sa confiance et son humeur. Méfiante, elle observe et s'avance d'un pas. Confiante, elle tourne
   * autour, vient la renifler, lève les yeux vers le joueur, sautille.
   * Première version : la suite est tirée au sort, elle n'est pas encore apprise.
   */
  private jouerPresDeLaMain(main: Vec2, nom: string): Decision {
    const ici = this.p!.soi.pos;
    const dm = dist(main, ici);
    if (!this.jeu || this.compte >= this.jeu.fin) {
      const t = this.reel();
      const c = this.confiance;
      const gaie = 0.1 + 0.25 * this.emotions.joie;
      // Confiante, chacune a sa façon d'être près de la main : la vive tourne et sautille, la câline renifle,
      // celle qui a besoin de présence lève les yeux, la timide observe. C'est son âme qui pèse le tirage.
      const g = this.genome;
      const facons: [JeuMain['quoi'], number][] = [
        ['tourne', 0.1 + 0.35 * g.temperament.energie],
        ['renifle', 0.08 + 0.35 * g.pref.main],
        ['regarde', 0.1 + 0.25 * g.attention],
        ['sautille', 0.04 + gaie + 0.2 * g.temperament.audace * g.temperament.energie],
        ['observe', 0.08 + 0.3 * (1 - g.temperament.audace)],
      ];
      let reste = t * facons.reduce((n, f) => n + f[1], 0);
      let choisie: JeuMain['quoi'] = 'observe';
      for (const [f, w] of facons) { if (reste < w) { choisie = f; break; } reste -= w; }
      const quoi: JeuMain['quoi'] = c < 0.4 ? (t < 0.5 ? 'observe' : t < 0.8 ? 'avance' : 'regarde') : choisie;
      // La calme s'attarde, la vive passe vite à autre chose.
      this.jeu = { quoi, fin: this.compte + Math.round((10 + Math.floor(this.reel() * 20)) * (1.4 - 0.8 * g.temperament.energie)), angle: Math.atan2(ici.y - main.y, ici.x - main.x), sens: this.reel() < 0.5 ? 1 : -1 };
    }
    const j = this.jeu;
    const versMain = { regard: 'joueur', vers: main };
    switch (j.quoi) {
      case 'tourne': {
        const r = this.confort() + 0.3;
        let but = { x: main.x + Math.cos(j.angle) * r, y: main.y + Math.sin(j.angle) * r };
        if (dist(but, ici) < 0.35) {
          j.angle += j.sens * 0.9;
          but = { x: main.x + Math.cos(j.angle) * r, y: main.y + Math.sin(j.angle) * r };
        }
        return this.aller(but, 'joueur', 'tourne autour de la main', 0.9);
      }
      case 'renifle':
        if (dm > 0.8) return this.aller(main, 'joueur', 'vient renifler la main', 0.6);
        return this.rendre('attendre', 'renifle la main', versMain);
      case 'avance':
        if (dm > this.confort() * 0.8) return this.aller(main, 'joueur', 's’approche prudemment', 0.35);
        return this.rendre('attendre', 'observe la main', versMain);
      case 'regarde':
        return this.rendre('attendre', 'te regarde', { regard: 'toi' });
      case 'sautille':
        return this.rendre('attendre', 'sautille', versMain);
      default:
        return this.rendre('attendre', nom, versMain);
    }
  }

  /** Au repos, elle tourne la tête : vers un bruit, vers une chose connue, ou au hasard. */
  private regarderAutour(n: number): Vec2 | undefined {
    const ici = this.p!.soi.pos;
    if (n % 45 === 0) {
      if (this.son && this.compte - this.son.pas < 30) this.coupDOeil = this.son.vers;
      else {
        const a = this.reel() * 2 * Math.PI;
        this.coupDOeil = { x: ici.x + Math.cos(a) * 4, y: ici.y + Math.sin(a) * 4 };
      }
    }
    return this.coupDOeil ?? undefined;
  }

  // ───────────────────────── Effet ressenti, apprentissage ─────────────────────────

  ressentir(ef: Effet): void {
    const p = this.p!;
    const g = this.genome;
    const em = this.emotions;
    const b = p.soi.besoins;

    // Fatigue courte.
    if (ef.geste === 'aller') this.fatigue = borne(this.fatigue + this.coutMarche() * (0.4 + 0.6 * this.allureCourante * this.allureCourante));
    else if (ef.geste === 'attendre' || ef.geste === 'dormir') this.fatigue = borne(this.fatigue - 1 / 1500);
    else this.fatigue = borne(this.fatigue + 0.0005);

    // Plaisirs de naissance : ce qui lui plaît sans combler aucun besoin.
    let plaisir = 0;
    if (ef.son && ef.son.duree > 0.05) {
      this.ignoreSon = true;
      if (ef.geste === 'frapper') plaisir += g.pref.son * ef.son.duree * (1 - 0.6 * Math.abs(ef.son.hauteur - g.pref.aigu)) * 0.25;
    }
    if (ef.reussi && ef.geste === 'manger' && this.envie?.cible) {
      const c = this.objets.get(this.envie.cible);
      if (c) {
        const connue = this.cachettes.find((k) => k.sorte === c.sorte && dist(k.pos, c.pos) < 2.5);
        if (connue) connue.foi = borne(connue.foi + 0.2);
        else {
          this.cachettes.push({ pos: { ...c.pos }, genre: c.genre, props: c.props, sorte: c.sorte, foi: 0.6 });
          if (this.cachettes.length > 8) this.cachettes.shift();
          this.notes.push(`retient : il y avait à manger ici (${c.genre})`);
        }
      }
    }
    if (ef.reussi) {
      // Faire bouger le monde plaît, selon son énergie ; bousculer l'autre, selon sa hardiesse ; l'eau, selon son goût de l'eau.
      const aLAutre = this.envie?.recette.type === 'mune';
      // Des plaisirs modestes : du même ordre que porter ou faire sonner, pour qu'ils ne prennent pas toute la place.
      if (ef.elan) plaisir += ef.elan * (0.04 + 0.1 * g.temperament.energie) * (aLAutre ? 0.5 + g.temperament.audace : 1);
      if (ef.geste === 'souffler' && aLAutre) plaisir += 0.02 + 0.04 * g.temperament.curiosite;
      if (ef.geste === 'nager') plaisir += g.pref.eau * 0.0005;
      if (ef.geste === 'frapper' && this.envie?.recette.type === 'lieu' && this.envie.recette.genre !== 'buisson') plaisir += g.pref.eau * 0.12;
      if (ef.geste === 'prendre') plaisir += g.pref.porter * 0.4;
      if (ef.geste === 'remplir' || ef.geste === 'verser') plaisir += g.pref.eau * 0.5;
      if (ef.geste === 'boire' && this.envie?.recette.type === 'lieu') plaisir += g.pref.eau * 0.15;
    }
    if (p.soi.caressee) {
      plaisir += 0.004 + 0.008 * g.pref.main;
      em.joie = borne(em.joie + 0.02);
    }
    const e = this.envie;
    if (e && this.dernier === 'geste') {
      if (e.recette.type === 'main') plaisir += 0.001 * g.pref.main;
      if (e.recette.genre === 'nid' && e.recette.geste === 'attendre') plaisir += 0.0004 * g.pref.familier;
    }

    // Émotions : elles naissent de ce qui arrive et retombent d'elles-mêmes.
    let mieux = 0;
    for (let i = 0; i < 9; i++) {
      const d = ef.delta[ORDRE[i]!];
      if (d < -0.02) mieux += -d * this.poids(i);
    }
    em.joie = borne(em.joie * (ef.evenement ? 0.3 : 0.997) + plaisir + 0.6 * mieux);
    em.peur = borne(em.peur * 0.998 + (ef.evenement ? 0.6 : 0) + Math.max(0, ef.delta.securite) * 2);
    em.colere = borne(em.colere * 0.995);
    // La tristesse s'installe lentement et se dissipe plus vite quand le manque se comble.
    em.tristesse = borne(em.tristesse + (b.contact * b.contact - em.tristesse) / (b.contact * b.contact < em.tristesse ? 500 : 3000));
    em.anxiete = borne(em.anxiete + (this.besoinSansRemede - em.anxiete) / 600);
    // Éveil : monté par l'émotion et par ce qui capte son attention, retombé par le sommeil, la nuit, l'ennui.
    const vif = p.soi.endormie ? 0 : borne(0.42 + 0.45 * Math.max(em.joie, em.peur, em.colere) - 0.3 * b.sommeil - 0.12 * (1 - p.lumiere) - 0.12 * em.ennui);
    this.eveil += (vif - this.eveil) / 40;
    // Elle a pris ou mangé dans la main : rien ne gagne sa confiance plus vite.
    if (ef.reussi && this.envie?.dansLaMain && (ef.geste === 'manger' || ef.geste === 'prendre')) {
      this.confiance = borne(this.confiance + 0.12);
      em.joie = borne(em.joie + 0.25);
      if (!this.nourrie && ef.geste === 'manger') { this.nourrie = true; this.notes.push('ose manger dans ta main pour la première fois'); }
    }
    const palier = this.confiance >= 0.85 ? 3 : this.confiance >= 0.6 ? 2 : this.confiance >= 0.35 ? 1 : 0;
    if (palier > this.palier) this.notes.push(['', 'commence à tolérer ta main', 'fait confiance à ta main', 'est apprivoisée : elle vient à toi d’elle-même'][palier]!);
    else if (palier < this.palier) this.notes.push('se méfie de nouveau de ta main');
    this.palier = palier;
    const calme = Math.max(b.faim, b.soif, b.vessie, b.intestin, b.chaleur, b.securite) < 0.5;
    if (p.soi.endormie) em.ennui = borne(em.ennui - 1 / 2000);
    else em.ennui = borne(em.ennui + (this.dernier === 'geste' && e && sePose(e.recette.geste) ? (calme ? (0.25 + 0.75 * p.lumiere) / 500 : 0) : -1 / 3000) - plaisir * 3 - mieux);

    // Le danger s'apprend d'un coup et s'oublie lentement, plus vite si elle repasse sans mal.
    if (ef.evenement) {
      // L'eau profonde se retient par le réflexe, au pas suivant, quand elle s'y voit. Ici : la glissade.
      const pos = p.soi.pos;
      const connu = this.dangers.find((z) => z.sorte === 'peur' && dist(z.pos, pos) < z.rayon + 1);
      if (connu) connu.force = borne(connu.force + 0.3);
      else if (ef.evenement === 'chute') {
        this.dangers.push({ pos: { ...pos }, rayon: 1.5, force: 0.8, sorte: 'peur' });
        this.notes.push('apprend : on glisse ici');
        this.projet = null;
        this.route = null;
      }
    } else {
      // Le froid du bain s'apprend : mouillée par son propre jeu, elle mesure, une fois sèche, ce qu'elle y a perdu de chaleur.
      const jeuDEau = ef.reussi && (ef.geste === 'nager' || (ef.geste === 'frapper' && e?.recette.type === 'lieu' && e.recette.genre !== 'buisson'));
      if (jeuDEau && !this.bain) this.bain = { depart: b.chaleur, pire: b.chaleur };
      if (this.bain) {
        this.bain.pire = Math.max(this.bain.pire, b.chaleur);
        if (p.soi.mouille < 0.3 && !jeuDEau) {
          const perdu = Math.min(FROID_BAIN_MAX, this.bain.pire - this.bain.depart);
          const avant = this.froidBain;
          this.froidBain = avant === 0 ? perdu : 0.7 * avant + 0.3 * perdu;
          if (avant < 0.08 && this.froidBain >= 0.08) this.notes.push('retient : sortie de l’eau, elle a froid un bon moment');
          this.bain = null;
        }
      }
      // Se mouiller : qui n'aime pas l'eau retient l'endroit et le contournera.
      if (p.soi.mouille >= 1 && this.mouilleAvant < 1) {
        const eau = p.lieux.find((l) => (l.genre === 'bassin' || l.genre === 'source') && dist(l.pos, p.soi.pos) <= l.rayon);
        const degout = Math.max(0, 0.55 - g.pref.eau) * 1.1;
        if (eau && degout > 0.1) {
          const connu = this.dangers.find((z) => z.sorte === 'mouille' && dist(z.pos, eau.pos) < 0.5);
          if (connu) connu.force = Math.max(connu.force, degout);
          else {
            this.dangers.push({ pos: { ...eau.pos }, rayon: eau.rayon, force: degout, sorte: 'mouille' });
            this.notes.push('apprend : ici on se mouille, et elle n’aime pas ça');
          }
        }
      }
      for (let i = this.dangers.length - 1; i >= 0; i--) {
        const z = this.dangers[i]!;
        z.force *= 1 - 1 / 1200000;
        if (dist(z.pos, p.soi.pos) < z.rayon + 1.5) z.force -= (0.5 + g.temperament.audace) / 6000;
        if (z.force < 0.08) {
          this.dangers.splice(i, 1);
          this.notes.push(z.sorte === 'peur' ? 'n’a plus peur d’un endroit qui l’effrayait' : 'ne craint plus de se mouiller à cet endroit');
        }
      }
    }

    this.mouilleAvant = p.soi.mouille;
    for (let i = 0; i < 9; i++) this.apres[i] = b[ORDRE[i]!] + ef.delta[ORDRE[i]!];
    if (!e || this.dernier !== 'geste') return;
    // Le geste en cours : elle additionne ce qu'il lui fait.
    e.pasGeste++;
    for (let i = 0; i < 9; i++) e.acc[i] = e.acc[i]! + ef.delta[ORDRE[i]!];
    e.agrement += plaisir;
    const geste = e.recette.geste;
    if (ef.geste === geste && !parDuree(geste) && geste !== 'aller') {
      if (ef.reussi) e.reussites++;
      else e.echecs++;
    }
    let fini = e.pasGeste >= e.duree;
    if (geste === 'dormir' && b.sommeil < 0.04) fini = true;
    if (geste === 'appeler' && p.acteurs.some((a) => a.genre === 'main')) fini = e.pasGeste >= e.duree + 250;
    // Un fruit est tombé : elle s'arrête de secouer, le temps de le voir.
    if (e.recette.type === 'lieu' && geste === 'frapper') { if (e.reussites > 0 && e.duree > e.pasGeste + 4) e.duree = e.pasGeste + 4; }
    else if (e.echecs > 0) fini = true;
    if (fini) this.conclure(false);
  }

  /** Fin d'une envie : ce qu'elle a vécu devient un souvenir, comparé à ce qu'elle attendait. */
  private conclure(interrompue: boolean): void {
    const e = this.envie;
    this.envie = null;
    if (!e || e.phase !== 'geste' || e.pasGeste === 0) return;
    const p = this.p!;
    const g = e.recette.geste;
    const duree = parDuree(g);
    if (duree && e.pasGeste < 60) return;
    // Un geste interrompu ne laisse pas de souvenir. Sauf ce qu'elle a avalé : l'effet est déjà là, et elle le retient.
    // Sinon l'amanite, qui la rend malade au point de tout lâcher, était justement ce qu'elle n'apprenait pas.
    const avale = (g === 'manger' || g === 'boire') && e.reussites > 0;
    if (interrompue && !duree && g !== 'frapper' && !avale) return;
    const k = duree ? 1000 / e.pasGeste : 1;
    // Pour un moment qui dure, seul ce qui s'améliore s'apprend : la faim qui monte est le temps qui passe.
    const delta = e.acc.map((v) => (duree ? Math.min(0, v) : v) * k);
    let agrement = e.agrement * k;
    const reussi = duree || g === 'aller' || g === 'appeler' ? true : e.reussites > 0;

    if (g === 'aller' && e.recette.genre !== 'pres') {
      // Explorer plaît d'autant plus que le coin était neuf et qu'elle y a trouvé des choses.
      const neuf = 1 - this.familier[zone(p.soi.pos)]!;
      agrement += this.genome.pref.nouveau * neuf * 0.5 + Math.min(3, this.nouveautes) * 0.08 * this.genome.temperament.curiosite;
    }
    this.nouveautes = 0;

    let surprise = 0;
    for (let i = 0; i < 9; i++) surprise += Math.abs(delta[i]! - e.attendu[i]! * e.confiance) * (duree ? e.pasGeste / 1000 : 1);
    // Un besoin tombé à zéro ne dit pas tout ce que le geste aurait pu combler.
    const auFond = this.apres.map((v, i) => v <= 0.001 && delta[i]! < 0);
    const nouvelle = this.memoire.inscrire(e.recette, delta, Math.min(1, agrement), reussi, p.t, false, auFond);
    // Elle vient d'essayer ce qu'elle a vu l'autre faire sur cette chose : on le dit, une fois.
    const vu = e.cible ? this.interets.get(e.cible) : undefined;
    if (vu?.social && !vu.essaye && vu.geste === e.recette.geste && this.compte - vu.pas < 1800) {
      vu.essaye = true;
      this.notes.push(`fait comme ${vu.de} : ${e.verbe}${e.quoi ? ` (${e.quoi})` : ''}`);
    }
    if (reussi && !interrompue && actif(e.recette)) this.fait = { recette: e.recette, verbe: e.verbe, quoi: e.quoi, pas: this.compte, encouragee: e.encouragee ?? false };
    if (reussi && this.apparu && !duree && g !== 'aller' && g !== 'manger') {
      if (this.memoire.noterProduit(e.recette, this.apparu.props)) this.notes.push(`comprend : ${e.verbe}${e.quoi ? ` (${e.quoi})` : ''} → fait tomber : ${this.apparu.genre}`);
    }
    else if (reussi && !this.apparu && !duree) this.memoire.dementirProduit(e.recette);
    this.apparu = null;
    const sorte = sorteDe(e.recette);
    // Chaque reprise du geste encouragé use l'élan que la caresse a donné.
    if (this.elan && sorte === this.elan.sorte) this.elan.fois++;
    const lg = this.lasGeste.get(sorte);
    // Lancer, souffler, pousser lassent deux fois plus vite : sinon elle lance une chose par minute.
    this.lasGeste.set(sorte, { n: (lg ? lg.n * Math.exp(-(p.t - lg.t) / 600000) : 0) + (sorte === 'remuer' ? 2.5 : 1), t: p.t });
    if (e.recette.type === 'main') this.emotions.ennui = borne(this.emotions.ennui - 0.25);
    else if (e.recette.genre === 'pres') this.emotions.ennui = borne(this.emotions.ennui - 0.07);
    else if (g === 'aller') this.emotions.ennui = borne(this.emotions.ennui - 0.12 - 0.28 * (1 - this.familier[zone(p.soi.pos)]!));
    else if (JEUX.has(g) && reussi) this.emotions.ennui = borne(this.emotions.ennui - 0.1);
    const em = this.emotions;
    if (!reussi) {
      const attendue = e.confiance > 0.3;
      em.colere = borne(em.colere + (attendue ? 0.25 : 0.05));
    } else if (surprise > 0.1 || agrement > 0.15) em.joie = borne(em.joie + Math.min(0.4, 0.5 * surprise + agrement));

    // Ce qui arrive contredit ce qu'elle attendait : elle reste un instant interdite, les yeux sur la chose.
    // On compare à ce qu'elle pouvait espérer vu son état : boire sans grande soif n'a rien d'étonnant.
    // Une première fois n'est pas une surprise mais une découverte : il faut qu'elle ait cru savoir.
    if (this.avecEspace && !interrompue && !duree && !p.soi.endormie) {
      let ecart = 0;
      for (let i = 0; i < 9; i++) {
        const avant = borne(this.apres[i]! - e.acc[i]!);
        ecart += Math.abs(delta[i]! - (borne(avant + e.attendu[i]!) - avant));
      }
      const decue = !reussi && (e.espoir ?? 0) > 0.6;
      const force = e.confiance * (decue ? 0.8 : ecart > 0.2 ? Math.min(1, 0.3 + ecart) : 0);
      if (force > 0.25) this.etonner(force, e.cible ? this.objets.get(e.cible)?.pos ?? this.lieux.get(e.cible)?.pos ?? e.dest : e.dest, e.regard);
    }

    if (nouvelle || surprise > 0.25) {
      const effets: string[] = [];
      for (let i = 0; i < 9; i++) {
        const v = delta[i]! * (duree ? e.pasGeste / 1000 : 1);
        if (Math.abs(v) > 0.05) effets.push(`${v < 0 ? 'moins de' : 'plus de'} ${LISIBLE[i]}`);
      }
      if (!reussi) effets.push('elle n’y arrive pas');
      else if (agrement > 0.12) effets.push('ça lui plaît');
      if (effets.length) this.notes.push(`${nouvelle ? 'découvre' : 'se ravise'} : ${e.verbe}${e.quoi ? ` (${e.quoi})` : ''} → ${effets.join(', ')}`);
    }
  }

  // ───────────────────────── État ─────────────────────────

  etat(): EtatVivant {
    return {
      graine: this.graine, tirages: this.tirages, compte: this.compte,
      lieux: [...this.lieux.values()], objets: [...this.objets.entries()], traces: this.memoire.traces,
      envie: this.envie, emotions: this.emotions, fatigue: this.fatigue, dangers: this.dangers,
      familier: this.familier, allure: this.allure, notes: this.notes, projet: this.projet, son: this.son,
      ignoreSon: this.ignoreSon, coupDOeil: this.coupDOeil, nouveautes: this.nouveautes, instruite: this.instruite, connaitAutre: this.connaitAutre, autrePas: this.autrePas, fait: this.fait, echo: this.echo, balle: this.balle, balleVue: this.balleVue, joute: this.joute, jouteVue: this.jouteVue, riposte: this.riposte, elan: this.elan, lache: this.lache, autrePos: this.autrePos,
      mouilleAvant: this.mouilleAvant, bain: this.bain, froidBain: this.froidBain, besoinSansRemede: this.besoinSansRemede, lasGeste: [...this.lasGeste], route: this.route, cachettes: this.cachettes, fuite: this.fuite,
      confiance: this.confiance, eveil: this.eveil, mainAvant: this.mainAvant, mainPas: this.mainPas, interets: [...this.interets],
      attention: this.attention, attDernier: this.attDernier, allureCourante: this.allureCourante, balade: this.balade,
      palier: this.palier, nourrie: this.nourrie, apparu: this.apparu, idee: this.idee,
      osc: this.osc.etat(), espace: this.espace.etat(), lice: this.lice, etonnement: this.etonnement, hesitations: this.hesitations, choix: this.choix,
      presente: this.presente, mainArrivee: this.mainArrivee, jeu: this.jeu, prise: this.prise, reclame: this.reclame,
    };
  }

  /** Les envies du moment et leur note, pour le diagnostic. Ne change rien à son état. */
  examen(): string[] {
    if (!this.p) return [];
    const tirages = this.tirages;
    const projet = this.projet;
    const balade = this.balade;
    const sans = this.besoinSansRemede;
    const liste = this.candidats();
    for (const e of liste) this.peser(e, null);
    this.tirages = tirages;
    this.projet = projet;
    this.balade = balade;
    this.besoinSansRemede = sans;
    return liste.sort((a, b) => b.score - a.score).slice(0, 8).map((e) => `${e.score.toFixed(3)} ${e.noms[0]} ${e.quoi} [${e.pourquoi}]`);
  }

  /** Ce qu'elle attend d'un geste, pour les essais et le diagnostic. */
  souvenir(recette: Recette): { delta: number[]; agrement: number; confiance: number; reussite: number } {
    return this.memoire.rappeler(recette);
  }

  /** Lecture pour l'affichage et le diagnostic : jamais utilisée par la simulation. */
  apercu(): { envie: string; pourquoi: string; fatigue: number; souvenirs: number; peurs: number; confiance: number; eveil: number; hesitations: number; choix: number; elan: number; periodes: number[] } {
    return {
      confiance: this.confiance, eveil: this.eveil, hesitations: this.hesitations, choix: this.choix, elan: this.osc.elan, periodes: this.osc.periodes,
      envie: this.envie ? this.envie.noms[this.envie.phase === 'route' ? 0 : 1] : this.lice ? 'se décide' : '',
      pourquoi: this.envie?.pourquoi ?? '', fatigue: this.fatigue,
      souvenirs: this.memoire.traces.filter((t) => !t.instinct).length, peurs: this.dangers.length,
    };
  }
}
