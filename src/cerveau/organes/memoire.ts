import type { Geste } from '../../sim/types';
import { Alphabet, lier, ressemblance, superposer, type HV } from './vecteurs';

/**
 * Mémoire d'effets : ce que tel geste, sur telle sorte de chose, lui a fait.
 * Le rappel se fait par ressemblance. Deux expériences presque identiques fusionnent en une trace.
 */
export const VISIBLES = ['creux', 'rigide', 'long', 'souple', 'large', 'tranchant', 'comestible', 'resonant'] as const;

/** De quoi reconstruire le vecteur d'une expérience : c'est ce qui est sauvegardé. */
export type Recette = {
  geste: Geste;
  type: 'objet' | 'lieu' | 'main' | 'mune' | 'rien';
  /** Propriétés visibles de l'objet, arrondies au dixième. */
  props?: number[];
  /** Genre du lieu, ou contexte d'un geste sans cible (« nid », « ailleurs »). */
  genre?: string;
};

export type Trace = {
  recette: Recette;
  /** Variation moyenne des neuf besoins. */
  delta: number[];
  /** Plaisir moyen qui ne vient pas d'un besoin : un son qui plaît, une nouveauté. */
  agrement: number;
  /** Ce que la main y a ajouté en l'encourageant : borné, et qui s'éteint si elle ne l'encourage plus. */
  encourage?: number;
  /** Nombre d'expériences fusionnées, plafonné. */
  n: number;
  /** Part d'échecs. */
  echecs: number;
  /** Lassitude : monte à chaque répétition, retombe avec le temps. */
  lassitude: number;
  dernier: number;
  /** Vrai pour un savoir de naissance, que l'expérience remplace vite. */
  instinct: boolean;
  /** Ce que ce geste a fait apparaître près d'elle : les propriétés visibles de la chose. */
  produit?: number[];
  manques?: number;
};

export type Rappel = { delta: number[]; agrement: number; confiance: number; reussite: number; proche: Trace | null; produit: number[] | null };

/** Lassitude d'une trace à l'instant t : elle retombe de moitié en trois minutes et demie environ. */
export const lassitudeDe = (tr: Trace | null, t: number): number => (tr ? tr.lassitude * Math.exp(-(t - tr.dernier) / 300000) : 0);

export const ENCOURAGEMENT_MAX = 0.25;
export const texteDe = (r: Recette): string => `${r.geste}|${r.type}|${r.genre ?? ''}|${r.props?.join(',') ?? ''}`;

export class Memoire {
  traces: Trace[] = [];
  private vecteurs = new Map<string, HV>();
  private rappels = new Map<string, Rappel>();

  /** « exact » coupe les vecteurs : seul le souvenir de la même chose compte, sans généralisation. */
  constructor(private alphabet: Alphabet, traces?: Trace[], private exact = false) {
    if (traces) this.traces = traces;
  }

  /** Le texte d'une recette et la ressemblance entre deux recettes ne changent jamais : on ne les calcule qu'une fois. */
  private textes = new WeakMap<Recette, string>();
  private paires = new Map<string, number>();
  /** Combien de choses elle a déjà éprouvées : ce qui mesure son vécu. */
  get taille(): number { return this.traces.length; }

  /** Change chaque fois qu'une trace s'ajoute ou disparaît. */
  private structure = 0;
  private voisinages = new Map<string, { structure: number; liste: [Trace, number][] }>();
  private texte(r: Recette): string {
    let t = this.textes.get(r);
    if (t === undefined) { t = texteDe(r); this.textes.set(r, t); }
    return t;
  }

  private proximite(a: Recette, b: Recette, ca = this.texte(a), cb = this.texte(b)): number {
    if (this.exact) return ca === cb ? 1 : 0;
    const k = ca < cb ? `${ca}¦${cb}` : `${cb}¦${ca}`;
    let s = this.paires.get(k);
    if (s === undefined) {
      s = ressemblance(this.vecteur(a), this.vecteur(b));
      if (this.paires.size > 200000) this.paires.clear();
      this.paires.set(k, s);
    }
    return s;
  }

  vecteur(r: Recette): HV {
    const cle = texteDe(r);
    let v = this.vecteurs.get(cle);
    if (!v) {
      const a = this.alphabet;
      let cible: HV;
      const choses = (): HV => superposer(VISIBLES.map((p, i) => lier(a.symbole(`prop:${p}`), a.niveau(p, r.props![i]!))));
      if (r.type === 'objet' && r.props) cible = choses();
      // Un geste sur un lieu avec quelque chose en main : le lieu, lié à ce qu'elle tient. Deux outils qui se ressemblent se valent.
      else if (r.props) cible = lier(a.symbole(`${r.type}:${r.genre ?? ''}`), choses());
      else cible = a.symbole(`${r.type}:${r.genre ?? ''}`);
      // L'état d'un objet porté (plein, vide) en fait une autre expérience.
      if (r.type === 'objet' && r.genre) cible = lier(cible, a.symbole(`etat:${r.genre}`));
      v = lier(a.symbole(`geste:${r.geste}`), cible);
      this.vecteurs.set(cle, v);
    }
    return v;
  }

  /** Ce qu'elle attend d'un geste, d'après les expériences qui lui ressemblent. */
  rappeler(r: Recette, cle = texteDe(r)): Rappel {
    const connu = this.rappels.get(cle);
    if (connu) return connu;
    const delta = new Array<number>(9).fill(0);
    let agrement = 0;
    let poids = 0;
    let echecs = 0;
    let proche: Trace | null = null;
    let produit: number[] | null = null;
    let voisin = 0;
    // Ce qu'elle a vécu avec cette chose-là prime sur ce qui lui ressemble : plus elle l'a éprouvée, moins les
    // voisines pèsent. Sans cela, dix échecs à manger une balle faisaient douter qu'un fruit se mange.
    // Les traces voisines d'une recette ne changent que si une trace s'ajoute ou disparaît : on garde la liste.
    let voisinage = this.voisinages.get(cle);
    if (!voisinage || voisinage.structure !== this.structure) {
      const liste: [Trace, number][] = [];
      for (const tr of this.traces) {
        const s = this.proximite(r, tr.recette, cle);
        if (s >= 0.45) liste.push([tr, s]);
      }
      voisinage = { structure: this.structure, liste };
      if (this.voisinages.size > 4000) this.voisinages.clear();
      this.voisinages.set(cle, voisinage);
    }
    const voisines = voisinage.liste;
    for (const [tr, s] of voisines) if (s > 0.9) proche = tr;
    const vecu = proche ? (proche.instinct ? 3 : Math.min(proche.n, 6)) : 0;
    const retenue = 1 / (1 + 1.5 * vecu);
    for (const [tr, s] of voisines) {
      // Une trace vécue pèse bien plus qu'un savoir de naissance.
      const w = (s - 0.45) ** 2 * Math.min(tr.n, 6) * (tr.instinct ? 0.35 : 1) * (tr === proche ? 1 : retenue);
      poids += w;
      for (let k = 0; k < 9; k++) delta[k]! += w * tr.delta[k]!;
      agrement += w * (tr.agrement + (tr.encourage ?? 0));
      echecs += w * tr.echecs;
      if (tr.produit && s > 0.55 && s > voisin) { voisin = s; produit = tr.produit; }
    }
    if (poids > 0) {
      for (let k = 0; k < 9; k++) delta[k]! /= poids;
      agrement /= poids;
      echecs /= poids;
    }
    // Le vécu prime aussi sur ce qu'un geste fait apparaître : ce qu'elle a fait elle-même trois fois à une chose
    // sans rien voir venir, elle n'en attend plus rien, quoi que promette un geste voisin. Sans cela, un fruit tombé
    // par hasard pendant qu'elle frappait une touffe d'herbe lui faisait frapper une feuille des heures, affamée.
    if (r.type !== 'lieu' && proche && !proche.instinct && !proche.produit && proche.n >= 3) produit = null;
    const rappel = { delta, agrement, confiance: poids / (poids + 0.4), reussite: 1 - echecs, proche, produit };
    this.rappels.set(cle, rappel);
    return rappel;
  }

  /** Retient ce qu'un geste a fait apparaître. Rend vrai si c'est la première fois. */
  noterProduit(r: Recette, props: number[]): boolean {
    for (const tr of this.traces) {
      if (this.proximite(r, tr.recette) <= 0.9) continue;
      const premiere = !tr.produit;
      tr.produit = props;
      delete tr.manques;
      this.rappels.clear();
      return premiere;
    }
    return false;
  }

  /** Le geste a réussi sans rien faire apparaître : au bout de trois fois, elle n'y croit plus. */
  dementirProduit(r: Recette): void {
    for (const tr of this.traces) {
      if (!tr.produit || this.proximite(r, tr.recette) <= 0.9) continue;
      tr.manques = (tr.manques ?? 0) + 1;
      if (tr.manques >= 3) { delete tr.produit; delete tr.manques; this.rappels.clear(); }
      return;
    }
  }

  /** Ajoute à une trace ce qui a suivi le geste : une conséquence tardive, attribuée après coup. */
  ajuster(r: Recette, suite: number[]): void {
    for (const tr of this.traces) {
      if (this.proximite(r, tr.recette) <= 0.9) continue;
      const n = Math.min(tr.n, 8);
      for (let k = 0; k < 9; k++) tr.delta[k] = tr.delta[k]! + suite[k]! / n;
      this.rappels.clear();
      return;
    }
  }

  /**
   * On l'a caressée pendant ce geste ou juste après : il lui plaît un peu plus. Le supplément est borné
   * (ENCOURAGEMENT_MAX) : il ne doit jamais peser plus qu'un vrai besoin. Vrai si le geste est connu.
   */
  encourager(r: Recette, valeur: number): boolean {
    for (const tr of this.traces) {
      if (this.proximite(r, tr.recette) <= 0.9) continue;
      const deja = tr.encourage ?? 0;
      tr.encourage = Math.min(ENCOURAGEMENT_MAX, deja + valeur * (1 - deja / ENCOURAGEMENT_MAX));
      this.rappels.clear();
      return true;
    }
    return false;
  }

  /**
   * Elle a vu une autre réussir ce geste et ce qu'il a fait apparaître. Ce n'est pas du vécu : cela pèse comme
   * un savoir de naissance, et le premier essai de sa main le remplacera. Ce qu'elle a déjà éprouvé elle-même
   * n'est pas touché. Vrai si elle en retient quelque chose de neuf.
   */
  observer(r: Recette, produit: number[] | null, t: number): boolean {
    for (const tr of this.traces) {
      if (this.proximite(r, tr.recette) <= 0.9) continue;
      if (!tr.instinct) return false;
      const neuf = tr.echecs > 0.4 || (!!produit && !tr.produit);
      tr.echecs = Math.min(tr.echecs, 0.3);
      if (produit) { tr.produit = produit; delete tr.manques; }
      this.rappels.clear();
      return neuf;
    }
    this.structure++;
    this.traces.push({ recette: r, delta: new Array<number>(9).fill(0), agrement: 0, n: 1, echecs: 0.3, lassitude: 0, dernier: t, instinct: true, ...(produit ? { produit } : {}) });
    this.rappels.clear();
    return true;
  }

  /** Inscrit une expérience vécue. Elle fusionne avec une trace presque identique s'il y en a une. */
  inscrire(r: Recette, delta: number[], agrement: number, reussi: boolean, t: number, instinct = false, auFond?: boolean[]): boolean {
    let proche: Trace | null = null;
    for (const tr of this.traces) if (this.proximite(r, tr.recette) > 0.9) { proche = tr; break; }
    const nouvelle = !proche || (proche.instinct && !instinct);
    if (!proche) {
      this.structure++;
    this.traces.push({ recette: r, delta: [...delta], agrement, n: 1, echecs: reussi ? 0 : 1, lassitude: instinct ? 0 : 1, dernier: t, instinct });
      if (this.traces.length > 300) this.traces.sort((a, b) => b.dernier - a.dernier).length = 300;
    } else {
      // Un besoin tombé à zéro pendant le geste : l'effet réel vaut au moins ce qu'elle croyait déjà.
      const vu = delta.map((v, k) => (auFond?.[k] ? Math.min(v, proche!.delta[k]!) : v));
      // Un instinct ne s'efface pas d'un coup : il pèse comme trois expériences, que le vécu dilue peu à peu.
      if (proche.instinct && !instinct) { proche.instinct = false; proche.n = 3; }
      const n = Math.min(proche.n, 8);
      for (let k = 0; k < 9; k++) proche.delta[k] = (proche.delta[k]! * n + vu[k]!) / (n + 1);
      proche.agrement = (proche.agrement * n + agrement) / (n + 1);
      // Refait sans être encouragée, le supplément s'éteint peu à peu : de moitié en une cinquantaine de fois.
      if (proche.encourage) proche.encourage *= 0.986;
      proche.echecs = (proche.echecs * n + (reussi ? 0 : 1)) / (n + 1);
      proche.n = n + 1;
      proche.lassitude = proche.lassitude * Math.exp(-(t - proche.dernier) / 300000) + 1;
      proche.dernier = t;
    }
    this.rappels.clear();
    return nouvelle;
  }
}
