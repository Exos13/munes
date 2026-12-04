import type { Cerveau } from '../interface';
import type { Decision, Effet, Lieu, Perception, Vec2 } from '../../sim/types';

/**
 * Cerveau témoin : seuils et priorités écrits, aucun apprentissage au-delà de ce qu'il a vu.
 * Il sert de point de comparaison, de repli quand un organe est coupé, et de pilote d'essai.
 * Il ne connaît que ce que le corps a perçu : lieux vus, objets vus, à leur dernière position vue.
 */
type Connu = { pos: Vec2; comestible: boolean; resonant: boolean };

export type EtatTemoin = {
  graine: number;
  tirages: number;
  lieux: Lieu[];
  objets: [string, Connu][];
  errance: Vec2 | null;
  errancePas: number;
};

const dist = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);

export class CerveauTemoin implements Cerveau {
  readonly genre = 'temoin';
  private graine: number;
  private tirages = 0;
  private lieux = new Map<string, Lieu>();
  private objets = new Map<string, Connu>();
  private errance: Vec2 | null = null;
  private errancePas = 0;
  private p: Perception | null = null;

  constructor(graine: number, etat?: EtatTemoin) {
    this.graine = graine;
    if (etat) {
      this.graine = etat.graine;
      this.tirages = etat.tirages;
      for (const l of etat.lieux) this.lieux.set(l.id, l);
      this.objets = new Map(etat.objets);
      this.errance = etat.errance;
      this.errancePas = etat.errancePas;
    }
  }

  /** Hasard propre au cerveau, indépendant de celui du monde (suite de Weyl hachée). */
  private reel(): number {
    this.tirages++;
    let z = (this.graine + Math.imul(this.tirages, 0x9e3779b9)) >>> 0;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return ((z ^ (z >>> 15)) >>> 0) / 4294967296;
  }

  percevoir(p: Perception): void {
    this.p = p;
    for (const l of p.lieux) this.lieux.set(l.id, l);
    const vus = new Set<string>();
    for (const o of p.objets) {
      vus.add(o.id);
      this.objets.set(o.id, { pos: o.pos, comestible: o.props.comestible > 0.5, resonant: o.props.resonant > 0.5 });
    }
    // Un objet cru tout proche et qui n'est plus là : la croyance tombe.
    for (const [id, c] of this.objets) {
      if (!vus.has(id) && dist(c.pos, p.soi.pos) < 1.1) this.objets.delete(id);
    }
  }

  private lieu(genre: Lieu['genre']): Lieu | undefined {
    for (const l of this.lieux.values()) if (l.genre === genre) return l;
    return undefined;
  }

  private errer(raison: string): Decision {
    const ici = this.p!.soi.pos;
    if (!this.errance || dist(this.errance, ici) < 1 || this.errancePas > 300) {
      this.errance = { x: 2 + this.reel() * 36, y: 2 + this.reel() * 24 };
      this.errancePas = 0;
    }
    this.errancePas++;
    return { geste: 'aller', vers: this.errance, regard: null, raison };
  }

  decider(): Decision {
    const p = this.p;
    if (!p) return { geste: 'attendre', regard: null, raison: 'rien perçu' };
    const { besoins: b, pos } = p.soi;

    if (p.soi.endormie && b.sommeil > 0.1) return { geste: 'dormir', regard: null, raison: 'dort' };

    if (b.vessie > 0.7 || b.intestin > 0.7) {
      const nid = this.lieu('nid');
      if (!nid || dist(nid.pos, pos) >= 5) return { geste: 'soulager', regard: null, raison: 'se soulage' };
      const loin = { x: nid.pos.x + (pos.x >= nid.pos.x ? 6 : -6), y: nid.pos.y + (pos.y >= nid.pos.y ? 3 : -3) };
      return { geste: 'aller', vers: loin, regard: null, raison: 's’éloigne du nid' };
    }

    if (b.soif > 0.5) {
      const eau = this.lieu('bassin') ?? this.lieu('source');
      if (eau) {
        if (dist(eau.pos, pos) <= eau.rayon - 0.2) return { geste: 'boire', regard: eau.id, raison: 'boit' };
        return { geste: 'aller', vers: eau.pos, regard: eau.id, raison: 'va boire' };
      }
      return this.errer('cherche de l’eau');
    }

    if (b.faim > 0.5) {
      let proche: [string, Connu] | null = null;
      for (const e of this.objets) {
        if (e[1].comestible && (!proche || dist(e[1].pos, pos) < dist(proche[1].pos, pos))) proche = e;
      }
      if (proche) {
        if (dist(proche[1].pos, pos) <= 0.9) return { geste: 'manger', cible: proche[0], regard: proche[0], raison: 'mange' };
        return { geste: 'aller', vers: proche[1].pos, regard: proche[0], raison: 'va manger' };
      }
      const buisson = this.lieu('buisson');
      if (buisson && dist(buisson.pos, pos) > 1) return { geste: 'aller', vers: buisson.pos, regard: buisson.id, raison: 'va au buisson' };
      return this.errer('cherche à manger');
    }

    if (b.sommeil > 0.7) {
      const nid = this.lieu('nid');
      if (nid && dist(nid.pos, pos) > nid.rayon - 0.3) return { geste: 'aller', vers: nid.pos, regard: nid.id, raison: 'rentre au nid' };
      if (nid || b.sommeil > 0.9) return { geste: 'dormir', regard: null, raison: 's’endort' };
      return this.errer('cherche où dormir');
    }

    // Rien ne presse : flâner, et parfois frapper ce qui résonne à portée.
    for (const o of p.objets) {
      if (o.props.resonant > 0.5 && o.porteur === null && dist(o.pos, pos) <= 0.9 && this.reel() < 0.02) {
        return { geste: 'frapper', cible: o.id, regard: o.id, raison: 'frappe pour entendre' };
      }
    }
    return this.errer('flâne');
  }

  ressentir(_e: Effet): void {
    // Le témoin n'apprend rien de ses effets : c'est précisément son rôle de référence.
  }

  etat(): EtatTemoin {
    return {
      graine: this.graine,
      tirages: this.tirages,
      lieux: [...this.lieux.values()],
      objets: [...this.objets.entries()],
      errance: this.errance,
      errancePas: this.errancePas,
    };
  }
}
