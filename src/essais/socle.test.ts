import { beforeEach, describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import { VUE_PORTEE } from '../sim/monde';
import { Simulation } from '../sim/simulation';
import { distance } from '../sim/types';

const HEURE = 36000; // pas par heure de jeu

let genre = 'temoin';
const partie = (graine: number, munes = 1): Simulation => {
  const s = new Simulation(graine, fabriquer);
  for (let i = 0; i < munes; i++) s.ajouterMune(`mune-${i + 1}`, 'jeune', { x: 20 + i * 2, y: 14 }, genre);
  return s;
};

// Le socle vaut pour tout cerveau : chaque essai est joué avec le témoin, puis avec le cerveau vivant.
describe.each(['temoin', 'vivant'])('Socle avec le cerveau « %s »', (g) => {
  beforeEach(() => { genre = g; });


describe('Rejouer', () => {
  it('même graine et mêmes entrées : même journal', () => {
    const jouer = (): string => {
      const s = partie(1741, 2);
      s.jouer({ pas: 500, genre: 'deplacer', objet: 'coque-1', vers: { x: 21, y: 15 } });
      s.jouer({ pas: 900, genre: 'main', vers: { x: 20, y: 13 } });
      s.avancer(HEURE);
      return s.journal.empreinte();
    };
    expect(jouer()).toBe(jouer());
  });

  it('deux graines : deux vies', () => {
    const a = partie(1);
    const b = partie(2);
    a.avancer(HEURE);
    b.avancer(HEURE);
    expect(a.journal.empreinte()).not.toBe(b.journal.empreinte());
  });
});

describe('Sauvegarde', () => {
  it('exporter, réimporter, poursuivre : identique à la partie non interrompue', () => {
    const entiere = partie(77, 2);
    entiere.avancer(2 * HEURE);

    const coupee = partie(77, 2);
    coupee.avancer(HEURE);
    const fichier = JSON.parse(JSON.stringify(coupee.sauvegarder()));
    const reprise = new Simulation(77, fabriquer, fichier);
    reprise.avancer(HEURE);

    expect(reprise.journal.empreinte()).toBe(entiere.journal.empreinte());
    expect(reprise.monde.etat()).toEqual(entiere.monde.etat());
  });
});

describe('Non-omniscience', () => {
  it('un fait hors de sa perception ne change pas sa décision', () => {
    for (const graine of [3, 14, 159]) {
      const a = partie(graine);
      a.avancer(3000);
      const b = a.bifurquer();
      const mune = b.monde.munes[0]!;
      // On déplace, loin d'elle et vers un autre endroit loin d'elle, tout ce qu'elle ne peut pas percevoir.
      let deplaces = 0;
      for (const o of b.monde.objets.values()) {
        if (distance(o.pos, mune.pos) > VUE_PORTEE + 2) {
          const ailleurs = { x: mune.pos.x > 20 ? 3 : 37, y: mune.pos.y > 14 ? 3 : 25 };
          if (distance(ailleurs, mune.pos) > VUE_PORTEE + 2) { o.pos = ailleurs; deplaces++; }
        }
      }
      expect(deplaces).toBeGreaterThan(0);
      a.pas();
      b.pas();
      expect(b.dernieresDecisions.get('mune-1')).toEqual(a.dernieresDecisions.get('mune-1'));
      expect(b.monde.munes[0]!.pos).toEqual(a.monde.munes[0]!.pos);
    }
  });
});

describe('Une journée seule', () => {
  it('une jeune seule mange, boit, dort et se soulage en seize heures', () => {
    const s = partie(2026);
    s.avancer(16 * HEURE);
    const gestes = new Set<string>();
    for (const e of s.journal.exporter()) {
      if (e.genre === 'effet') gestes.add(String(e.detail.geste));
      if (e.genre === 'decision' && e.detail.geste === 'dormir') gestes.add('dormir');
    }
    expect([...gestes]).toEqual(expect.arrayContaining(['manger', 'boire', 'dormir', 'soulager']));
    const b = s.monde.munes[0]!.besoins;
    expect(b.faim).toBeLessThan(0.95);
    expect(b.soif).toBeLessThan(0.95);
  });
});
});
