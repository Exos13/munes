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
  repos: number;
  auChaud: boolean;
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
  /** Pas de repos restants avant de repartir. */
  private repos = 0;
  /** Vrai tant qu'elle reste au nid pour se réchauffer ou se rassurer. */
  private auChaud = false;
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
      this.repos = etat.repos;
      this.auChaud = etat.auChaud;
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
      // Règle écrite : le témoin ne mange pas l'amanite. Il ne peut pas l'apprendre ; on le lui dit.
      this.objets.set(o.id, { pos: o.pos, comestible: o.props.comestible > 0.5 && o.genre !== 'amanite', resonant: o.props.resonant > 0.5 });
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

  /** Va vers une destination en contournant l'eau profonde qu'elle connaît. */
  private aller(dest: Vec2, regard: string | null, raison: string): Decision {
    const ici = this.p!.soi.pos;
    const fond = this.lieu('eauProfonde');
    let vers = dest;
    if (fond) {
      const marge = fond.rayon + 0.8;
      const dx = dest.x - ici.x;
      const dy = dest.y - ici.y;
      const d = Math.hypot(dx, dy) || 1;
      const devant = { x: ici.x + (dx / d) * Math.min(1.5, d), y: ici.y + (dy / d) * Math.min(1.5, d) };
      const rx = ici.x - fond.pos.x;
      const ry = ici.y - fond.pos.y;
      const r = Math.hypot(rx, ry) || 1;
      if (r < marge) {
        // Dedans ou au bord : sortir droit vers l'extérieur.
        vers = { x: ici.x + (rx / r) * 2, y: ici.y + (ry / r) * 2 };
      } else if (dist(devant, fond.pos) < marge) {
        // La route passe par l'eau : longer le bord du côté de la destination.
        const sens = -ry * dx + rx * dy >= 0 ? 1 : -1;
        vers = { x: ici.x + ((-ry * sens) / r) * 2, y: ici.y + ((rx * sens) / r) * 2 };
      }
    }
    return { geste: 'aller', vers, regard, raison };
  }

  private flaner(raison: string): Decision {
    const ici = this.p!.soi.pos;
    if (this.repos > 0) {
      this.repos--;
      return { geste: 'attendre', regard: null, raison: 'se repose' };
    }
    const arrivee = this.errance !== null && dist(this.errance, ici) < 1;
    if (arrivee && raison === 'flâne') {
      // Arrivée quelque part sans urgence : une pause de 20 à 120 secondes.
      this.errance = null;
      this.repos = 200 + Math.floor(this.reel() * 1000);
      return { geste: 'attendre', regard: null, raison: 'se repose' };
    }
    if (!this.errance || arrivee || this.errancePas > 400) {
      const fond = this.lieu('eauProfonde');
      let essai: Vec2;
      do {
        essai = { x: 2 + this.reel() * 36, y: 2 + this.reel() * 24 };
      } while (fond && dist(essai, fond.pos) < fond.rayon + 1);
      this.errance = essai;
      this.errancePas = 0;
    }
    this.errancePas++;
    return this.aller(this.errance, null, raison);
  }

  decider(): Decision {
    const p = this.p;
    if (!p) return { geste: 'attendre', regard: null, raison: 'rien perçu' };
    const { besoins: b, pos } = p.soi;

    // Une urgence la réveille. Sinon elle dort jusqu'à être reposée.
    const urgence = b.soif > 0.85 || b.faim > 0.85 || b.vessie > 0.9 || b.intestin > 0.9;
    if (p.soi.endormie && b.sommeil > 0.1 && !urgence) return { geste: 'dormir', regard: null, raison: 'dort' };

    if (b.vessie > 0.7 || b.intestin > 0.7) {
      const nid = this.lieu('nid');
      if (!nid || dist(nid.pos, pos) >= 5) return { geste: 'soulager', regard: null, raison: 'se soulage' };
      const loin = { x: nid.pos.x + (pos.x >= nid.pos.x ? 6 : -6), y: nid.pos.y + (pos.y >= nid.pos.y ? 3 : -3) };
      return this.aller(loin, null, 's’éloigne du nid');
    }

    if (b.soif > 0.5) {
      const eau = this.lieu('bassin') ?? this.lieu('source');
      if (eau) {
        // Elle boit depuis le bord, sans entrer dans l'eau.
        if (dist(eau.pos, pos) <= eau.rayon + 0.6) return { geste: 'boire', regard: eau.id, raison: 'boit' };
        return this.aller(eau.pos, eau.id, 'va boire');
      }
      return this.flaner('cherche de l’eau');
    }

    if (b.faim > 0.5) {
      let proche: [string, Connu] | null = null;
      for (const e of this.objets) {
        if (e[1].comestible && (!proche || dist(e[1].pos, pos) < dist(proche[1].pos, pos))) proche = e;
      }
      if (proche) {
        if (dist(proche[1].pos, pos) <= 0.9) return { geste: 'manger', cible: proche[0], regard: proche[0], raison: 'mange' };
        return this.aller(proche[1].pos, proche[0], 'va manger');
      }
      // Règle écrite : pas de fruit à terre, alors aller au buisson et le secouer tant qu'il en porte.
      const buisson = this.lieu('buisson');
      if (buisson && dist(buisson.pos, pos) > buisson.rayon + 0.8) return this.aller(buisson.pos, buisson.id, 'va au buisson');
      if (buisson && (buisson.fruits ?? 0) > 0) return { geste: 'frapper', cible: buisson.id, regard: buisson.id, raison: 'secoue le buisson' };
      return this.flaner('cherche à manger');
    }

    // Froid ou peur : rester au nid jusqu'à ce que cela passe.
    if (b.chaleur > 0.6 || b.securite > 0.7) this.auChaud = true;
    if (this.auChaud && b.chaleur < 0.3 && b.securite < 0.3) this.auChaud = false;
    const nid = this.lieu('nid');
    if (this.auChaud && nid) {
      if (dist(nid.pos, pos) > nid.rayon - 0.3) return this.aller(nid.pos, nid.id, 'rentre se mettre à l’abri');
      return { geste: 'attendre', regard: null, raison: 'reste à l’abri' };
    }

    // Manque de présence : rejoindre la main si elle est là, sinon appeler de temps en temps.
    if (b.contact > 0.6 && b.sommeil < 0.85) {
      const main = p.acteurs.find((a) => a.genre === 'main');
      if (main) {
        if (dist(main.pos, pos) > 1.5) return this.aller(main.pos, 'joueur', 'rejoint la main');
        return { geste: 'attendre', regard: 'joueur', raison: 'reste près de la main' };
      }
      // Plus le manque est fort, plus elle appelle souvent : d'un appel toutes les deux heures à un toutes les quatre minutes.
      const insistance = (b.contact - 0.6) / 0.4;
      if (this.reel() < 0.00001 + 0.0004 * insistance) return { geste: 'appeler', regard: 'joueur', raison: 'appelle' };
    }

    if (b.sommeil > 0.7) {
      if (nid && dist(nid.pos, pos) > nid.rayon - 0.3) return this.aller(nid.pos, nid.id, 'rentre au nid');
      if (nid || b.sommeil > 0.9) return { geste: 'dormir', regard: null, raison: 's’endort' };
      return this.flaner('cherche où dormir');
    }

    // Rien ne presse : flâner, se reposer, et parfois frapper ce qui résonne à portée.
    for (const o of p.objets) {
      if (o.props.resonant > 0.5 && o.porteur === null && dist(o.pos, pos) <= 0.9 && this.reel() < 0.02) {
        return { geste: 'frapper', cible: o.id, regard: o.id, raison: 'frappe pour entendre' };
      }
    }
    return this.flaner('flâne');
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
      repos: this.repos,
      auChaud: this.auChaud,
    };
  }
}
