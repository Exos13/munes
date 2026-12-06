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
            // La main arrive deux secondes après l'appel, à portée de présence, et reste quarante secondes.
            const pos = s.monde.munes[0]!.pos;
            s.jouer({ pas: s.monde.pas + 20, genre: 'main', vers: { x: pos.x + 2.8, y: pos.y } });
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

describe('Le buisson : un problème à résoudre', () => {
  it('dans le monde, un outil long et rigide fait tomber les fruits bien mieux que les mains', () => {
    const tombes = (outil: string | null): number => {
      const s = new Simulation(77, fabriquer);
      s.ajouterMune('mune-1', 'jeune', { x: 22, y: 8 }, 'temoin');
      const c = s.monde.munes[0]!;
      if (outil) {
        const o = [...s.monde.objets.values()].find((x) => x.genre === outil)!;
        o.porteur = c.id;
        c.porte = o.id;
      }
      const buisson = s.monde.lieux.find((l) => l.genre === 'buisson')!;
      let n = 0;
      for (let i = 0; i < 200; i++) {
        buisson.fruits = 4;
        if (s.monde.appliquer(c, { geste: 'frapper', cible: 'buisson', regard: null, raison: 'essai' }).reussi) n++;
      }
      return n;
    };
    const nues = tombes(null);
    const branche = tombes('branche');
    const feuille = tombes('feuille');
    console.log(`BUISSON fruits tombés sur 200 coups · mains nues ${nues} · branche ${branche} · feuille ${feuille}`);
    expect(nues).toBeLessThan(25);
    expect(branche).toBeGreaterThan(150);
    expect(feuille).toBeLessThan(25);
  });

  it('en une journée, elle découvre l’outil ; affamée et les mains vides, elle va le chercher exprès', () => {
    const s = new Simulation(1003, fabriquer);
    s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, 3);
    s.avancer(24 * HEURE);
    const cerveau = s.cerveau('mune-1') as CerveauVivant;
    const nues = cerveau.souvenir({ geste: 'frapper', type: 'lieu', genre: 'buisson', props: [0, 0, 0, 0, 0, 0, 0, 0] });
    const branche = cerveau.souvenir({ geste: 'frapper', type: 'lieu', genre: 'buisson', props: [0, 0.8, 0.9, 0.1, 0.1, 0, 0, 0.4] });
    const lire = (): string[] => s.journal.exporter().filter((e) => e.genre === 'cerveau').map((e) => String(e.detail.note));
    expect(branche.reussite).toBeGreaterThan(nues.reussite + 0.3);
    expect(lire().some((n) => n.startsWith('comprend : secoue le buisson'))).toBe(true);
    // Seule, bien nourrie, l'idée lui vient rarement dans la journée (aucune âme sur douze au 5 décembre).
    // On pose donc la situation : la faim, des fruits là-haut, rien par terre. Elle a un quart d'heure.
    const mune = s.monde.munes[0]!;
    const buisson = s.monde.lieux.find((l) => l.genre === 'buisson')!;
    // Les mains vides : ce qu'elle tenait est posé à ses pieds. Reste à savoir si elle le reprend pour le buisson.
    if (mune.porte) {
      const tenu = s.monde.objets.get(mune.porte)!;
      tenu.porteur = null;
      tenu.pos = { ...mune.pos };
      mune.porte = null;
    }
    // Et une branche à deux cases devant elle. Si elles sont toutes à quinze cases, secouer à mains nues reste le bon choix.
    const proche = [...s.monde.objets.values()].find((o) => o.genre === 'branche' && o.porteur === null)!;
    proche.pos = { x: mune.pos.x + Math.cos(mune.orientation) * 2, y: mune.pos.y + Math.sin(mune.orientation) * 2 };
    let apres = -1;
    for (let i = 0; i < 9000 && apres < 0; i++) {
      mune.besoins.faim = Math.max(mune.besoins.faim, 0.8);
      buisson.fruits = 4;
      for (const o of [...s.monde.objets.values()]) if (o.genre === 'fruit' && o.porteur === null) s.monde.objets.delete(o.id);
      s.pas();
      if (s.dernieresDecisions.get('mune-1')!.pourquoi === 'pour secouer le buisson') apres = i;
    }
    const idee = lire().find((n) => n.startsWith('a une idée'));
    console.log(`OUTIL réussite attendue · mains nues ${nues.reussite.toFixed(2)} · branche ${branche.reussite.toFixed(2)} · ${idee ?? 'aucune idée notée'} · ${apres < 0 ? 'jamais' : `${(apres / 10).toFixed(0)} s après la faim`}`);
    expect(apres).toBeGreaterThanOrEqual(0);
    // L'idée notée au carnet dépend de l'histoire : elle est consignée, pas exigée. Ce qui est exigé, c'est qu'elle aille chercher l'outil.
  });
});

describe('Apprivoisement', () => {
  it('une main calme gagne sa confiance, une main brusque la perd', () => {
    const dix = (brusque: boolean): { debut: number; fin: number; ecarts: number } => {
      const s = new Simulation(55, fabriquer);
      s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, 3);
      s.avancer(300);
      const cerveau = s.cerveau('mune-1') as CerveauVivant;
      const debut = cerveau.apercu().confiance;
      let main = { x: 24, y: 14 };
      let ecarts = 0;
      for (let i = 0; i < 6000; i++) {
        const pos = s.monde.munes[0]!.pos;
        if (brusque) {
          // La main s'agite tout près d'elle, d'un côté puis de l'autre.
          main = { x: pos.x + (i % 6 < 3 ? 1.6 : -1.6), y: pos.y + 0.4 };
        } else {
          // La main la suit sans hâte et se tient à trois cases.
          const dx = pos.x + 3 - main.x;
          const dy = pos.y - main.y;
          const d = Math.hypot(dx, dy);
          if (d > 0.05) main = { x: main.x + (dx / d) * Math.min(0.08, d), y: main.y + (dy / d) * Math.min(0.08, d) };
        }
        s.jouer({ pas: s.monde.pas, genre: 'main', vers: main });
        s.pas();
        if (s.dernieresDecisions.get('mune-1')!.raison === 's’écarte de la main') ecarts++;
      }
      return { debut, fin: cerveau.apercu().confiance, ecarts };
    };
    const calme = dix(false);
    const brusque = dix(true);
    console.log(`CONFIANCE en dix minutes · main calme : ${calme.debut.toFixed(2)} → ${calme.fin.toFixed(2)}, ${(calme.ecarts / 10).toFixed(0)} s à s'écarter · main brusque : ${brusque.debut.toFixed(2)} → ${brusque.fin.toFixed(2)}, ${(brusque.ecarts / 10).toFixed(0)} s à s'écarter`);
    expect(calme.fin).toBeGreaterThan(calme.debut + 0.1);
    expect(brusque.fin).toBeLessThan(brusque.debut);
    expect(brusque.ecarts).toBeGreaterThan(calme.ecarts + 100);
  });

  it('elle mange dans la main quand elle a assez faim ou assez confiance', () => {
    const s = new Simulation(56, fabriquer);
    s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, 3);
    s.avancer(HEURE);
    // Elle a faim, et il n'y a plus rien d'autre à manger que le fruit que la main lui tend, immobile, à trois cases d'elle.
    s.monde.munes[0]!.besoins.faim = 0.75;
    const pos = s.monde.munes[0]!.pos;
    const fruit = s.monde.ajouterObjet('fruit', { x: pos.x + 3, y: pos.y });
    const buisson = s.monde.lieux.find((l) => l.genre === 'buisson')!;
    s.jouer({ pas: s.monde.pas, genre: 'main', vers: { x: pos.x + 3, y: pos.y } });
    s.jouer({ pas: s.monde.pas, genre: 'saisir', objet: fruit.id });
    let mange = -1;
    for (let i = 0; i < 12000 && mange < 0; i++) {
      buisson.fruits = 0;
      // Ni autre fruit ni champignon : depuis que la clairière en fait pousser, elle allait se nourrir ailleurs.
      for (const o of [...s.monde.objets.values()]) if (o.props.comestible > 0.5 && o.id !== fruit.id) s.monde.objets.delete(o.id);
      s.pas();
      if (!s.monde.objets.has(fruit.id)) mange = i;
    }
    s.avancer(5);
    const notes = s.journal.exporter().filter((e) => e.genre === 'cerveau').map((e) => String(e.detail.note));
    console.log(`DON faim ${s.monde.munes[0]!.besoins.faim.toFixed(2)} · fruit mangé dans la main après ${mange < 0 ? 'jamais' : `${(mange / 10).toFixed(0)} s`} · confiance ${(s.cerveau('mune-1') as CerveauVivant).apercu().confiance.toFixed(2)}`);
    expect(mange).toBeGreaterThanOrEqual(0);
    expect(notes).toContain('ose manger dans ta main pour la première fois');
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
