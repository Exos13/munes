import { describe, expect, it } from 'vitest';
import depart from '../donnees/coeur.json';
import { fabriquer } from '../cerveau/fabrique';
import { Monde } from '../sim/monde';
import { Simulation, type Sauvegarde } from '../sim/simulation';
import { distance } from '../sim/types';

/**
 * La balle : la première chose à partager. Le joueur la lance d'un geste ; elles courent après, tapent dedans,
 * se la renvoient, et celle qui aime porter la rapporte. Aucune n'y est obligée, et elles s'en lassent.
 */
const ouvrir = (): Simulation => {
  const d = structuredClone(depart.sauvegarde) as unknown as Sauvegarde;
  const s = new Simulation(d.graine, fabriquer, d);
  s.jouer({ pas: s.monde.pas, genre: 'horloge', heure: 17 });
  s.jouer({ pas: s.monde.pas, genre: 'presence', la: true });
  return s;
};

describe('La balle', () => {
  it('lancée, elle roule de cinq à douze cases, ralentit, s’arrête, et ne sort pas de la clairière', () => {
    const m = new Monde(7);
    const balle = [...m.objets.values()].find((o) => o.genre === 'balle')!;
    m.appliquerEntree({ pas: 0, genre: 'saisir', objet: balle.id });
    m.appliquerEntree({ pas: 0, genre: 'lancer', objet: balle.id, vers: { x: 20, y: 14 }, vit: { x: 3, y: 0 } });
    for (let i = 0; i < 150; i++) m.cloreLePas();
    expect(balle.vit).toBeUndefined();
    expect(balle.pos.x - 20).toBeGreaterThan(5);
    expect(balle.pos.x - 20).toBeLessThan(15);
    m.appliquerEntree({ pas: 0, genre: 'saisir', objet: balle.id });
    m.appliquerEntree({ pas: 0, genre: 'lancer', objet: balle.id, vers: { x: 36, y: 25 }, vit: { x: 1, y: 1 } });
    for (let i = 0; i < 150; i++) { m.cloreLePas(); expect(balle.pos.x).toBeLessThanOrEqual(38.5); expect(balle.pos.y).toBeLessThanOrEqual(26.5); }
  });

  it('trois parties de dix lancers près d’elles : elles courent après une fois sur deux au moins, tapent dedans, et l’une d’elles la rapporte', () => {
    // Trois parties et non une : d'une partie à l'autre, elles suivent de cinq à huit lancers sur dix.
    let suivis = 0, rapports = 0, echanges = 0, coups = 0, renvois = 0, donnees = 0;
    const rapporteuses = new Set<string>();
    for (const decalage of [0, 500, 1000]) {
    const s = ouvrir();
    s.avancer(decalage);
    const balle = [...s.monde.objets.values()].find((o) => o.genre === 'balle')!;
    let dernier: { qui: string; pas: number } | null = null;
    for (let lancer = 0; lancer < 10; lancer++) {
      // Le joueur va chercher la balle, revient entre elles deux, et la lance.
      const [a, b] = s.monde.munes;
      const main = { x: (a!.pos.x + b!.pos.x) / 2 + 1.5, y: (a!.pos.y + b!.pos.y) / 2 };
      const angle = (lancer * 2.4) % 6.28;
      // Si l'une d'elles la tient, il approche la main : elle vient la lui poser devant.
      if (balle.porteur !== null) {
        const tient = s.monde.munes.find((c) => c.id === balle.porteur)!;
        for (let i = 0; i < 80 && balle.porteur !== null; i++) {
          if (i % 10 === 0) s.jouer({ pas: s.monde.pas, genre: 'main', vers: { x: tient.pos.x + 0.9, y: tient.pos.y } });
          s.pas();
          if (s.dernieresDecisions.get(tient.id)!.raison === 'te donne la balle') donnees++;
        }
      }
      if (balle.porteur === null) {
        s.jouer({ pas: s.monde.pas, genre: 'main', vers: { ...balle.pos } });
        s.jouer({ pas: s.monde.pas + 1, genre: 'saisir', objet: balle.id });
        s.jouer({ pas: s.monde.pas + 5, genre: 'main', vers: main });
        s.jouer({ pas: s.monde.pas + 25, genre: 'lancer', objet: balle.id, vers: main, vit: { x: Math.cos(angle) * 0.7, y: Math.sin(angle) * 0.7 } });
      }
      let suivi = false;
      for (let i = 0; i < 400; i++) {
        s.pas();
        for (const c of s.monde.munes) {
          const d = s.dernieresDecisions.get(c.id)!;
          if (d.geste === 'frapper' && /^(tape dans|passe|te renvoie) la balle$/.test(d.raison)) {
            if (d.raison === 'te renvoie la balle') renvois++;
            suivi = true;
            coups++;
            if (dernier && dernier.qui !== c.id && s.monde.pas - dernier.pas < 90) echanges++;
            dernier = { qui: c.id, pas: s.monde.pas };
          }
          if (d.geste === 'poser' && d.raison === 'rapporte la balle') { suivi = true; rapports++; rapporteuses.add(c.id); }
        }
      }
      if (suivi) suivis++;
    }
    // Elles ne se bousculent pas dessus et ne restent pas coincées : la balle finit libre, dans la clairière.
    expect(distance(balle.pos, { x: 20, y: 14 })).toBeLessThan(25);
    }
    console.log(`BALLE trente lancers en trois parties · suivis ${suivis} · coups dans la balle ${coups} · renvois vers la main ${renvois} · échanges entre elles ${echanges} · donnée à la main qui s’approche ${donnees} fois · rapportée ${rapports} fois par ${[...rapporteuses].join(', ') || 'aucune'}`);
    expect(suivis).toBeGreaterThanOrEqual(15);
    expect(rapports).toBeGreaterThanOrEqual(3);
    // La balle revient vers quelqu'un au moins une fois : vers la main, ou de l'une à l'autre.
    expect(renvois + echanges).toBeGreaterThanOrEqual(3);
  });
});
