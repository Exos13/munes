import { describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import { Simulation } from '../sim/simulation';
import { BESOINS, besoinsVides, distance } from '../sim/types';

/**
 * Grille du vivant : ce que fait une Müne de sa journée, comparé à ce que ferait un jeune animal.
 * Cet essai mesure et affiche. Les seuils viendront avec le cerveau complet.
 */
export const budget = (graine: number, genre: string, heures: number) => {
  const s = new Simulation(graine, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genre);
  const temps = new Map<string, number>();
  const maxi = besoinsVides();
  let chemin = 0;
  let bascules = 0;
  let precedente = '';
  const cases = new Set<string>();
  const total = heures * 36000;
  for (let i = 0; i < total; i++) {
    const avant = { ...s.monde.munes[0]!.pos };
    s.pas();
    const c = s.monde.munes[0]!;
    const raison = s.dernieresDecisions.get('mune-1')!.raison;
    temps.set(raison, (temps.get(raison) ?? 0) + 1);
    if (raison !== precedente) { bascules++; precedente = raison; }
    chemin += distance(avant, c.pos);
    cases.add(`${Math.floor(c.pos.x / 4)},${Math.floor(c.pos.y / 4)}`);
    for (const k of BESOINS) maxi[k] = Math.max(maxi[k], c.besoins[k]);
  }
  const parts = [...temps].sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${(100 * n / total).toFixed(1)} %`);
  const effets = new Map<string, number>();
  for (const e of s.journal.exporter()) if (e.genre === 'effet') effets.set(String(e.detail.geste), (effets.get(String(e.detail.geste)) ?? 0) + 1);
  return { parts, chemin, bascules, zones: cases.size, maxi, effets, journal: s.journal.taille() };
};

describe('Grille du vivant', () => {
  it('budget de temps du cerveau témoin sur 24 heures', () => {
    for (const graine of [2026, 7, 99]) {
      const b = budget(graine, 'temoin', 24);
      console.log(`VIVANT graine ${graine}`);
      console.log(`  temps : ${b.parts.join(' · ')}`);
      console.log(`  chemin parcouru : ${b.chemin.toFixed(0)} cases · changements d'activité : ${b.bascules} · zones visitées : ${b.zones} sur 70`);
      console.log(`  effets : ${[...b.effets].map(([g, n]) => `${g} ${n}`).join(' · ')}`);
      console.log(`  besoins au pire : ${BESOINS.map((k) => `${k} ${b.maxi[k].toFixed(2)}`).join(' · ')}`);
      expect(b.journal).toBeGreaterThan(0);
    }
  });
});
