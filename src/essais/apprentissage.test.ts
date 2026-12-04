import { describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import { Memoire } from '../cerveau/organes/memoire';
import { Alphabet } from '../cerveau/organes/vecteurs';
import type { CerveauVivant } from '../cerveau/vivant/vivant';
import { lectureAstrale, tirerGenome } from '../genome/genome';
import { Simulation } from '../sim/simulation';

const HEURE = 36000;
// Propriétés visibles, dans l'ordre : creux, rigide, long, souple, large, tranchant, comestible, resonant.
const COQUE = [0.9, 0.8, 0.2, 0, 0.3, 0, 0, 0.8];
const BOL = [0.8, 0.7, 0.2, 0, 0.4, 0, 0, 0.7]; // jamais vu, proche d'une coque
const FEUILLE = [0.1, 0, 0.3, 0.9, 0.8, 0, 0.1, 0];
const FRUIT = [0, 0.3, 0.1, 0.2, 0.1, 0, 0.9, 0.1];
const rien = new Array<number>(9).fill(0);

const vie = (graine: number, heures: number, genre = 'vivant'): { s: Simulation; cerveau: CerveauVivant } => {
  const s = new Simulation(graine, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genre);
  s.avancer(heures * HEURE);
  return { s, cerveau: s.cerveau('mune-1') as CerveauVivant };
};

describe('Vecteurs : un savoir se transporte vers ce qui ressemble', () => {
  it('ce qu’elle sait d’une coque vaut un peu pour un bol jamais vu, pas pour une feuille', () => {
    const m = new Memoire(new Alphabet(42));
    for (let i = 0; i < 3; i++) m.inscrire({ geste: 'frapper', type: 'objet', props: COQUE }, rien, 0.5, true, i);
    const bol = m.rappeler({ geste: 'frapper', type: 'objet', props: BOL });
    const feuille = m.rappeler({ geste: 'frapper', type: 'objet', props: FEUILLE });
    const autreGeste = m.rappeler({ geste: 'manger', type: 'objet', props: COQUE });
    console.log(`VECTEURS confiance : bol ${bol.confiance.toFixed(2)} · feuille ${feuille.confiance.toFixed(2)} · autre geste ${autreGeste.confiance.toFixed(2)}`);
    expect(bol.confiance).toBeGreaterThan(0.3);
    expect(bol.agrement).toBeCloseTo(0.5, 5);
    expect(feuille.confiance).toBeLessThan(0.05);
    expect(autreGeste.confiance).toBe(0);
  });

  it('vecteurs coupés : plus aucun transport, seul le souvenir exact reste', () => {
    const m = new Memoire(new Alphabet(42), undefined, true);
    for (let i = 0; i < 3; i++) m.inscrire({ geste: 'frapper', type: 'objet', props: COQUE }, rien, 0.5, true, i);
    expect(m.rappeler({ geste: 'frapper', type: 'objet', props: BOL }).confiance).toBe(0);
    expect(m.rappeler({ geste: 'frapper', type: 'objet', props: COQUE }).confiance).toBeGreaterThan(0.5);
  });
});

describe('Apprentissage par le vécu', () => {
  it('en six heures, elle a appris ce qui se mange et ce qui ne se mange pas', () => {
    const { cerveau, s } = vie(7, 6);
    const fruit = cerveau.souvenir({ geste: 'manger', type: 'objet', props: FRUIT });
    const feuille = cerveau.souvenir({ geste: 'manger', type: 'objet', props: FEUILLE });
    const notes = s.journal.exporter().filter((e) => e.genre === 'cerveau').length;
    console.log(`APPRIS manger fruit : faim ${fruit.delta[0]!.toFixed(2)}, réussite ${fruit.reussite.toFixed(2)} · manger feuille : réussite ${feuille.reussite.toFixed(2)} · ${notes} notes au journal`);
    expect(fruit.delta[0]!).toBeLessThan(-0.15);
    expect(fruit.reussite).toBeGreaterThan(0.8);
    expect(feuille.reussite).toBeLessThan(0.3);
    expect(notes).toBeGreaterThan(5);
  });

  it('un appel auquel la main répond se renforce ; un appel sans réponse s’éteint', () => {
    const appels = (repond: boolean): { valeur: number; nombre: number } => {
      const s = new Simulation(31, fabriquer);
      s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', 1);
      let nombre = 0;
      let retrait = -1;
      for (let i = 0; i < 16 * HEURE; i++) {
        s.pas();
        const d = s.dernieresDecisions.get('mune-1')!;
        if (d.geste === 'appeler') {
          nombre++;
          if (repond) {
            // La main arrive deux secondes après l'appel, tout près d'elle, et reste quarante secondes.
            const pos = s.monde.munes[0]!.pos;
            s.jouer({ pas: s.monde.pas + 20, genre: 'main', vers: { x: pos.x + 1, y: pos.y } });
            retrait = s.monde.pas + 420;
          }
        }
        if (s.monde.pas === retrait) s.jouer({ pas: s.monde.pas, genre: 'main', vers: null });
      }
      const r = (s.cerveau('mune-1') as CerveauVivant).souvenir({ geste: 'appeler', type: 'rien', genre: 'ici' });
      return { valeur: r.delta[8]!, nombre };
    };
    const avec = appels(true);
    const sans = appels(false);
    console.log(`APPEL avec réponse : ${avec.nombre} appels, effet attendu sur la solitude ${avec.valeur.toFixed(2)} · sans réponse : ${sans.nombre} appels, effet attendu ${sans.valeur.toFixed(2)}`);
    expect(avec.valeur).toBeLessThan(sans.valeur - 0.05);
    expect(sans.valeur).toBeGreaterThan(-0.05);
  });
});

describe('Âmes', () => {
  it('le même tirage redonne la même âme ; deux tirages donnent deux âmes', () => {
    expect(tirerGenome(5)).toEqual(tirerGenome(5));
    expect(tirerGenome(5)).not.toEqual(tirerGenome(6));
    const lectures = new Set<string>();
    for (let g = 1; g <= 40; g++) lectures.add(lectureAstrale(tirerGenome(g)).constellation);
    expect(lectures.size).toBeGreaterThanOrEqual(5);
  });
});
