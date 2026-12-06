import { describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import { Espace } from '../cerveau/organes/espace';
import { Oscillateurs } from '../cerveau/organes/oscillateurs';
import type { CerveauVivant } from '../cerveau/vivant/vivant';
import { Simulation } from '../sim/simulation';

/**
 * Étape 1 du lot J1d : l'espace de travail, les oscillateurs, et ce qu'ils donnent à voir.
 * Ces essais vérifient le mécanisme. Ils ne disent pas si elle paraît vivante : cela se juge à l'écran.
 */
const HEURE = 36000;

const tirage = (graine: number): (() => number) => {
  let n = 0;
  return () => {
    n++;
    let z = (graine + Math.imul(n, 0x9e3779b9)) >>> 0;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return ((z ^ (z >>> 15)) >>> 0) / 4294967296;
  };
};

/** Laisse deux envies se disputer l'espace. Rend la gagnante, la durée en pas et le nombre de changements de meneuse. */
const dispute = (forceA: number, forceB: number, graine: number, agitation = 1): { gagnante: string; pas: number; bascules: number } => {
  const e = new Espace();
  const h = tirage(graine);
  for (;;) {
    const g = e.avancer([{ cle: 'a', force: forceA, incertitude: 0 }, { cle: 'b', force: forceB, incertitude: 0 }], 0.2, agitation, h);
    if (g) return { gagnante: g, pas: e.pas, bascules: e.bascules };
  }
};

describe('Espace de travail', () => {
  it('une envie qui domine s’embrase en moins d’une seconde, sans changement de meneuse', () => {
    for (let graine = 1; graine <= 30; graine++) {
      const r = dispute(1, 0.02, graine);
      expect(r.gagnante).toBe('a');
      expect(r.pas).toBeLessThanOrEqual(10);
      expect(r.bascules).toBe(0);
    }
  });

  it('deux envies à égalité se tiennent en respect : la décision traîne et la meneuse change', () => {
    let duree = 0, longues = 0, avecBascule = 0, pourA = 0;
    const n = 200;
    for (let graine = 1; graine <= n; graine++) {
      const r = dispute(1, 1, graine);
      duree += r.pas;
      if (r.pas >= 15) longues++;
      if (r.bascules > 0) avecBascule++;
      if (r.gagnante === 'a') pourA++;
      expect(r.pas).toBeLessThanOrEqual(90);
    }
    console.log(`ESPACE égalité · durée moyenne ${(duree / n / 10).toFixed(1)} s · ${longues} décisions sur ${n} d'au moins 1,5 s · ${avecBascule} avec changement de meneuse · ${pourA} gagnées par la première`);
    expect(duree / n).toBeGreaterThan(18);
    expect(longues).toBeGreaterThan(n * 0.6);
    expect(avecBascule).toBeGreaterThan(n * 0.3);
    // Aucune des deux n'est favorisée par son rang.
    expect(pourA).toBeGreaterThan(n * 0.35);
    expect(pourA).toBeLessThan(n * 0.65);
  });

  it('quand l’enjeu est là, la meilleure de deux envies proches l’emporte ; quand rien ne compte, le hasard s’en mêle', () => {
    let serieux = 0, leger = 0;
    for (let graine = 1; graine <= 200; graine++) {
      if (dispute(1, 0.85, graine, 1).gagnante === 'a') serieux++;
      // Sans enjeu, le cerveau quadruple l'agitation : elle ne pèse pas longtemps.
      if (dispute(1, 0.85, graine, 4).gagnante === 'a') leger++;
    }
    console.log(`ESPACE 1 contre 0,85 · la meilleure gagne ${serieux} fois sur 200 avec enjeu, ${leger} sans`);
    expect(serieux).toBeGreaterThan(195);
    expect(leger).toBeGreaterThan(120);
    expect(leger).toBeLessThan(190);
  });
});

describe('Oscillateurs', () => {
  it('chaque âme a son tempo, et il reprend à l’identique après sauvegarde', () => {
    const a = new Oscillateurs(1, 0.5);
    const b = new Oscillateurs(2, 0.5);
    expect(a.periodes).not.toEqual(b.periodes);
    let tics = 0;
    let bas = 1, haut = 0;
    for (let i = 0; i < 2 * HEURE; i++) {
      a.avancer(0.5, 1, false);
      if (a.tic) tics++;
      expect(a.souffle).toBeGreaterThanOrEqual(0);
      expect(a.souffle).toBeLessThan(1);
      bas = Math.min(bas, a.elan);
      haut = Math.max(haut, a.elan);
    }
    // L'attention boucle toutes les deux secondes environ ; l'élan passe par ses deux extrêmes en deux heures.
    expect(tics).toBeGreaterThan(2 * HEURE / 40);
    expect(tics).toBeLessThan(2 * HEURE / 8);
    expect(bas).toBeLessThan(0.1);
    expect(haut).toBeGreaterThan(0.9);
    expect(a.battements).toBeGreaterThan(100);
    const copie = new Oscillateurs(1, 0.5, JSON.parse(JSON.stringify(a.etat())));
    for (let i = 0; i < 1000; i++) { a.avancer(0.7, 0.3, false); copie.avancer(0.7, 0.3, false); }
    expect(copie.etat()).toEqual(a.etat());
  });
});

describe('Intention visible', () => {
  const vie = (genre: string, heures: number, ame = 5) => {
    const s = new Simulation(1000 + ame, fabriquer);
    s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genre, undefined, ame);
    let eveil = 0, hesite = 0, enLice = 0, enLiceEndormie = 0, surprises = 0;
    for (let i = 0; i < heures * HEURE; i++) {
      s.pas();
      const d = s.dernieresDecisions.get('mune-1')!;
      const endormie = s.monde.munes[0]!.endormie;
      if (!endormie) eveil++;
      if (d.raison === 'hésite') hesite++;
      if (d.tension !== undefined) { enLice++; if (d.geste === 'dormir') enLiceEndormie++; }
      if (d.surprise !== undefined) surprises++;
    }
    const a = (s.cerveau('mune-1') as CerveauVivant).apercu();
    return { eveil, hesite, enLice, enLiceEndormie, surprises, hesitations: a.hesitations, faim: s.monde.munes[0]!.besoins.faim };
  };

  it('elle hésite, mais rarement : quelques fois par heure, moins de 2 % de son temps d’éveil', { timeout: 120_000 }, () => {
    // Trois vies et non une : le nombre d'hésitations d'une seule matinée tient au hasard de ce qu'elle y croise.
    let total = 0;
    for (const ame of [5, 7, 2718]) {
      const v = vie('vivant', 8, ame);
      const parHeure = v.hesitations / (v.eveil / HEURE);
      console.log(`INTENTION âme ${ame}, 8 h · ${v.hesitations} hésitations (${parHeure.toFixed(1)} par heure d'éveil) · « hésite » ${(100 * v.hesite / v.eveil).toFixed(2)} % de l'éveil · à se décider ${(100 * v.enLice / v.eveil).toFixed(1)} %`);
      total += v.hesitations;
      expect(parHeure).toBeLessThan(40);
      expect(v.hesite / v.eveil).toBeLessThan(0.02);
      expect(v.enLice / v.eveil).toBeLessThan(0.15);
      // Endormie, elle ne délibère pas.
      expect(v.enLiceEndormie).toBe(0);
    }
    // La même exigence qu'avant, en moyenne : plus de trois par vie de huit heures.
    expect(total).toBeGreaterThan(9);
  });

  it('interrupteur coupé : ni concurrence, ni hésitation, ni surprise', () => {
    const v = vie('vivant-sans-espace', 3);
    expect(v.enLice).toBe(0);
    expect(v.hesite).toBe(0);
    expect(v.surprises).toBe(0);
    expect(v.hesitations).toBe(0);
  });

  it('le fruit qu’elle venait chercher a disparu : elle reste surprise', () => {
    const s = new Simulation(56, fabriquer);
    s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, 3);
    s.avancer(HEURE);
    const mune = s.monde.munes[0]!;
    mune.besoins.faim = 0.8;
    const buisson = s.monde.lieux.find((l) => l.genre === 'buisson')!;
    const fruit = s.monde.ajouterObjet('fruit', { x: Math.min(36, mune.pos.x + 6), y: mune.pos.y });
    // Elle se met en route vers le seul fruit de la clairière.
    let partie = false;
    for (let i = 0; i < 3000 && !partie; i++) {
      buisson.fruits = 0;
      for (const o of [...s.monde.objets.values()]) if (o.genre === 'fruit' && o.id !== fruit.id) s.monde.objets.delete(o.id);
      mune.besoins.faim = Math.max(mune.besoins.faim, 0.8);
      s.pas();
      const d = s.dernieresDecisions.get('mune-1')!;
      partie = d.geste === 'aller' && d.regard === fruit.id && s.monde.objets.has(fruit.id);
    }
    expect(partie).toBe(true);
    // On le lui retire pendant qu'elle y va.
    s.monde.objets.delete(fruit.id);
    let surprise = 0;
    for (let i = 0; i < 600 && !surprise; i++) {
      buisson.fruits = 0;
      s.pas();
      const d = s.dernieresDecisions.get('mune-1')!;
      if (d.raison === 'reste surprise') surprise = d.surprise ?? 0;
    }
    console.log(`INTENTION fruit retiré en route · surprise ${surprise.toFixed(2)}`);
    expect(surprise).toBeGreaterThan(0.3);
  });
});
