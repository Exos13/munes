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
  type: 'objet' | 'lieu' | 'main' | 'rien';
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
  /** Nombre d'expériences fusionnées, plafonné. */
  n: number;
  /** Part d'échecs. */
  echecs: number;
  /** Lassitude : monte à chaque répétition, retombe avec le temps. */
  lassitude: number;
  dernier: number;
  /** Vrai pour un savoir de naissance, que l'expérience remplace vite. */
  instinct: boolean;
};

export type Rappel = { delta: number[]; agrement: number; confiance: number; reussite: number; proche: Trace | null };

/** Lassitude d'une trace à l'instant t : elle retombe de moitié en trois minutes et demie environ. */
export const lassitudeDe = (tr: Trace | null, t: number): number => (tr ? tr.lassitude * Math.exp(-(t - tr.dernier) / 300000) : 0);

export const texteDe = (r: Recette): string => `${r.geste}|${r.type}|${r.genre ?? ''}|${r.props?.join(',') ?? ''}`;

export class Memoire {
  traces: Trace[] = [];
  private vecteurs = new Map<string, HV>();
  private rappels = new Map<string, Rappel>();

  /** « exact » coupe les vecteurs : seul le souvenir de la même chose compte, sans généralisation. */
  constructor(private alphabet: Alphabet, traces?: Trace[], private exact = false) {
    if (traces) this.traces = traces;
  }

  private proximite(a: Recette, b: Recette): number {
    if (this.exact) return texteDe(a) === texteDe(b) ? 1 : 0;
    return ressemblance(this.vecteur(a), this.vecteur(b));
  }

  vecteur(r: Recette): HV {
    const cle = texteDe(r);
    let v = this.vecteurs.get(cle);
    if (!v) {
      const a = this.alphabet;
      let cible: HV;
      if (r.type === 'objet' && r.props) cible = superposer(VISIBLES.map((p, i) => lier(a.symbole(`prop:${p}`), a.niveau(p, r.props![i]!))));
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
    for (const tr of this.traces) {
      const s = this.proximite(r, tr.recette);
      if (s < 0.45) continue;
      // Une trace vécue pèse bien plus qu'un savoir de naissance.
      const w = (s - 0.45) ** 2 * Math.min(tr.n, 6) * (tr.instinct ? 0.35 : 1);
      poids += w;
      for (let k = 0; k < 9; k++) delta[k]! += w * tr.delta[k]!;
      agrement += w * tr.agrement;
      echecs += w * tr.echecs;
      if (s > 0.9) proche = tr;
    }
    if (poids > 0) {
      for (let k = 0; k < 9; k++) delta[k]! /= poids;
      agrement /= poids;
      echecs /= poids;
    }
    const rappel = { delta, agrement, confiance: poids / (poids + 0.4), reussite: 1 - echecs, proche };
    this.rappels.set(cle, rappel);
    return rappel;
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

  /** Inscrit une expérience vécue. Elle fusionne avec une trace presque identique s'il y en a une. */
  inscrire(r: Recette, delta: number[], agrement: number, reussi: boolean, t: number, instinct = false, auFond?: boolean[]): boolean {
    let proche: Trace | null = null;
    for (const tr of this.traces) if (this.proximite(r, tr.recette) > 0.9) { proche = tr; break; }
    const nouvelle = !proche || (proche.instinct && !instinct);
    if (!proche) {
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
      proche.echecs = (proche.echecs * n + (reussi ? 0 : 1)) / (n + 1);
      proche.n = n + 1;
      proche.lassitude = proche.lassitude * Math.exp(-(t - proche.dernier) / 300000) + 1;
      proche.dernier = t;
    }
    this.rappels.clear();
    return nouvelle;
  }
}
