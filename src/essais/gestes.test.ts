import { describe, expect, it } from 'vitest';
import depart from '../donnees/coeur.json';
import { fabriquer } from '../cerveau/fabrique';
import { Simulation, type Sauvegarde } from '../sim/simulation';

/**
 * Le monde des gestes : laissées à elles-mêmes dans un monde où l'on peut lancer, souffler, pousser, nager,
 * éclabousser, que font-elles de ces gestes, sans que personne ne leur ait rien montré ?
 */
describe('Deux Münes, deux heures, personne', () => {
  it('elles essaient les gestes nouveaux, se rendent la pareille, et n’en oublient pas de manger', () => {
    const d = structuredClone(depart.sauvegarde) as unknown as Sauvegarde;
    const s = new Simulation(d.graine, fabriquer, d);
    s.jouer({ pas: s.monde.pas, genre: 'horloge', heure: 10 });
    const faits = new Map<string, number>();
    const compter = (k: string): void => { faits.set(k, (faits.get(k) ?? 0) + 1); };
    let pire = 0, rendus = 0;
    const decouvertes: string[] = [];
    for (let i = 0; i < 2 * 36000; i++) {
      s.pas();
      for (const c of s.monde.munes) {
        const dd = s.dernieresDecisions.get(c.id)!;
        pire = Math.max(pire, c.besoins.faim, c.besoins.soif);
        const autre = s.monde.munes.some((m) => m.id === dd.cible);
        const eau = s.monde.lieux.some((l) => l.id === dd.cible && l.genre === 'bassin');
        if (c.fait?.geste === dd.geste) {
          if (dd.geste === 'lancer') compter(dd.raison === 'lance à l’autre' || dd.raison.startsWith('relance') ? 'lancer à l’autre' : dd.raison === 'lance dans l’eau' ? 'lancer dans l’eau' : 'lancer');
          if (dd.geste === 'souffler') compter(autre ? 'souffler sur l’autre' : 'souffler');
          if (dd.geste === 'pousser') compter(autre ? 'bousculer l’autre' : 'pousser');
          if (dd.geste === 'frapper' && eau) compter('éclabousser');
          if (dd.pourquoi === 'pour le lui rendre' && (autre || eau)) rendus++;
        }
        if (dd.geste === 'nager' && c.nage && dd.raison === 'nage') compter('nager (pas)');
        for (const n of dd.notes ?? []) if (/^découvre : (lance|souffle|pousse|nage|éclabousse|bouscule)/.test(n)) decouvertes.push(`${c.id} ${n}`);
      }
    }
    console.log(`GESTES en deux heures · ${[...faits].map(([k, n]) => `${k} ${n}`).join(' · ')} · pareille rendue ${rendus} fois · faim ou soif au pire ${pire.toFixed(2)}`);
    console.log(`GESTES découvertes · ${decouvertes.slice(0, 14).join(' | ')}`);
    expect(pire).toBeLessThan(0.9);
    expect(faits.size).toBeGreaterThanOrEqual(5);
  });
});

describe('Deux champignons qui se ressemblent', () => {
  it('seule, en deux jours : elle goûte les deux, puis laisse l’amanite et garde le cèpe', () => {
    const s = new Simulation(3, fabriquer);
    s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, 2718);
    const c = s.monde.munes[0]!;
    const repas: [number, string][] = [];
    let pire = 0;
    for (let i = 0; i < 48 * 36000; i++) {
      s.pas();
      pire = Math.max(pire, c.besoins.faim);
      const dd = s.dernieresDecisions.get('mune-1')!;
      if (dd.geste === 'manger' && c.fait?.geste === 'manger' && dd.cible) repas.push([i, dd.cible.split('-')[0]!]);
    }
    const compte = (jour: number, genre: string): number => repas.filter(([i, g]) => Math.floor(i / (24 * 36000)) === jour && g === genre).length;
    console.log(`CHAMPIGNONS jour 1 : ${compte(0, 'cepe')} cèpes, ${compte(0, 'amanite')} amanites · jour 2 : ${compte(1, 'cepe')} cèpes, ${compte(1, 'amanite')} amanites · faim au pire ${pire.toFixed(2)}`);
    expect(compte(0, 'amanite')).toBeGreaterThanOrEqual(2);
    expect(compte(1, 'amanite')).toBeLessThan(compte(0, 'amanite'));
    expect(compte(1, 'amanite')).toBeLessThan(compte(1, 'cepe'));
    expect(pire).toBeLessThan(0.9);
  }, 300_000);
});
