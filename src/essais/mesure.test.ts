import { describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import { Simulation } from '../sim/simulation';

/** Mesure du coût d'un pas. Le chronomètre vit ici, jamais dans sim/ ni cerveau/. */
const mesurer = (munes: number, pas: number): number => {
  const s = new Simulation(5, fabriquer);
  for (let i = 0; i < munes; i++) s.ajouterMune(`mune-${i + 1}`, 'jeune', { x: 18 + i * 2, y: 14 }, 'temoin');
  s.avancer(2000);
  const debut = performance.now();
  s.avancer(pas);
  return ((performance.now() - debut) * 1000) / pas;
};

describe('Mesures', () => {
  it('coût d’un pas avec le cerveau témoin', () => {
    const une = mesurer(1, 200000);
    const quatre = mesurer(4, 200000);
    const absence = (quatre * 1209600) / 1e6;
    console.log(`MESURE pas (1 Müne)  : ${une.toFixed(2)} µs`);
    console.log(`MESURE pas (4 Münes) : ${quatre.toFixed(2)} µs`);
    console.log(`MESURE rattrapage de 7 jours d'absence (1,2 million de pas, 4 Münes) : ${absence.toFixed(1)} s`);
    expect(quatre).toBeLessThan(1000);
  });
});
