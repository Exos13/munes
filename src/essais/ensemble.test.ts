import { describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import type { CerveauVivant } from '../cerveau/vivant/vivant';
import { Monde } from '../sim/monde';

/** Ce qui se passe entre elles, et ce que le joueur peut leur construire. */
const BRANCHE = [0, 0.8, 0.9, 0.1, 0.1, 0.4, 0, 0.4];
const secouer = { geste: 'frapper' as const, type: 'lieu' as const, genre: 'buisson', props: BRANCHE };

describe('Apprendre en regardant l’autre', () => {
  it('elle voit l’autre faire tomber un fruit avec une branche : elle retient l’outil sans l’avoir jamais essayé', () => {
    const m = new Monde(11);
    const buisson = m.lieux.find((l) => l.genre === 'buisson')!;
    const savante = m.ajouterMune('mune-1', 'jeune', { x: buisson.pos.x, y: buisson.pos.y + buisson.rayon + 0.6 });
    const eleve = m.ajouterMune('mune-2', 'jeune', { x: buisson.pos.x - 2.5, y: buisson.pos.y + buisson.rayon + 2.5 });
    eleve.orientation = Math.atan2(savante.pos.y - eleve.pos.y, savante.pos.x - eleve.pos.x);
    const branche = [...m.objets.values()].find((o) => o.genre === 'branche')!;
    branche.porteur = savante.id;
    branche.pos = { ...savante.pos };
    savante.porte = branche.id;
    const cerveau = fabriquer('vivant', 5) as CerveauVivant;
    // Elle regarde d'abord la scène sans que rien ne s'y passe.
    for (let i = 0; i < 5; i++) { cerveau.percevoir(m.percevoir(eleve)); cerveau.decider(); }
    const avant = cerveau.souvenir(secouer);
    // L'autre secoue le buisson avec sa branche, et un fruit tombe.
    savante.fait = { geste: 'frapper', cible: buisson.id };
    cerveau.percevoir(m.percevoir(eleve));
    const notes = cerveau.decider().notes ?? [];
    const apres = cerveau.souvenir(secouer);
    console.log(`REGARDER réussite attendue du buisson avec une branche : ${avant.reussite.toFixed(2)} → ${apres.reussite.toFixed(2)} · ${notes.join(' | ')}`);
    expect(notes.some((n) => n.startsWith('comprend en regardant'))).toBe(true);
    expect(apres.reussite).toBeGreaterThan(avant.reussite + 0.3);
    // Revoir la même scène ne lui apprend rien de plus.
    cerveau.percevoir(m.percevoir(eleve));
    expect((cerveau.decider().notes ?? []).some((n) => n.startsWith('comprend en regardant'))).toBe(false);
  });
});

describe('Garnir le nid', () => {
  it('une feuille posée dans le nid le garnit et disparaît ; la balle, non ; un nid garni réchauffe plus vite', () => {
    const m = new Monde(11);
    const nid = m.lieux.find((l) => l.genre === 'nid')!;
    const feuilles = [...m.objets.values()].filter((o) => o.genre === 'feuille');
    const balle = [...m.objets.values()].find((o) => o.genre === 'balle')!;
    const poser = (id: string): void => {
      m.appliquerEntree({ pas: 0, genre: 'saisir', objet: id });
      m.appliquerEntree({ pas: 0, genre: 'deplacer', objet: id, vers: { ...nid.pos } });
    };
    poser(balle.id);
    expect(nid.garni ?? 0).toBe(0);
    expect(m.objets.has(balle.id)).toBe(true);
    const tiedir = (): number => {
      const c = m.ajouterMune(`m-${m.munes.length}`, 'jeune', { ...nid.pos });
      c.besoins.chaleur = 0.8;
      for (let i = 0; i < 300; i++) m.appliquer(c, { geste: 'attendre', regard: null, raison: '' });
      return c.besoins.chaleur;
    };
    const nu = tiedir();
    for (const f of feuilles.slice(0, 4)) poser(f.id);
    expect(nid.garni).toBe(4);
    expect(m.objets.has(feuilles[0]!.id)).toBe(false);
    const garni = tiedir();
    console.log(`NID froid après trente secondes au nid : ${nu.toFixed(2)} nu, ${garni.toFixed(2)} garni de quatre feuilles`);
    expect(garni).toBeLessThan(nu - 0.05);
  });
});

describe('Le bâton à deux', () => {
  it('une branche près de chacune, elles ensemble : dans les dix minutes, l’une provoque et elles croisent le bâton', async () => {
    const { default: depart } = await import('../donnees/coeur.json');
    const { Simulation } = await import('../sim/simulation');
    let parties = 0, croisees = 0, total = 0, provocations = 0;
    for (const decalage of [0, 900, 1800, 2700]) {
      const d = structuredClone(depart.sauvegarde) as unknown as import('../sim/simulation').Sauvegarde;
      const s = new Simulation(d.graine, fabriquer, d);
      s.jouer({ pas: s.monde.pas, genre: 'horloge', heure: 15 });
      s.jouer({ pas: s.monde.pas, genre: 'presence', la: true });
      s.avancer(decalage);
      const [a, b] = s.monde.munes;
      // Le joueur pose une branche à côté de chacune, et elles sont à trois cases l'une de l'autre.
      b!.pos = { x: a!.pos.x + 3, y: a!.pos.y };
      const branches = [...s.monde.objets.values()].filter((o) => o.genre === 'branche' && o.porteur === null);
      const poser = (id: string, vers: { x: number; y: number }): void => {
        // Comme au doigt : il la saisit, la porte une seconde et demie sous leurs yeux, puis la pose.
        s.jouer({ pas: s.monde.pas, genre: 'main', vers });
        s.jouer({ pas: s.monde.pas, genre: 'saisir', objet: id });
        s.avancer(15);
        s.jouer({ pas: s.monde.pas, genre: 'deplacer', objet: id, vers });
        s.avancer(15);
      };
      poser(branches[0]!.id, { x: a!.pos.x + 0.8, y: a!.pos.y + 0.6 });
      poser(branches[1]!.id, { x: b!.pos.x - 0.8, y: b!.pos.y + 0.6 });
      const coups = new Map<string, number>();
      for (let i = 0; i < 6000; i++) {
        s.pas();
        for (const c of s.monde.munes) {
          const dd = s.dernieresDecisions.get(c.id)!;
          if (dd.geste !== 'frapper') continue;
          if (dd.raison === 'croise le bâton') coups.set(c.id, (coups.get(c.id) ?? 0) + 1);
          if (dd.raison === 'provoque l’autre') provocations++;
        }
      }
      parties++;
      const deux = [...coups.values()].filter((n) => n >= 2).length === 2;
      if (deux) croisees++;
      total += [...coups.values()].reduce((n, v) => n + v, 0);
    }
    console.log(`BÂTON ${croisees} parties sur ${parties} où les deux croisent le bâton · ${total} coups croisés · ${provocations} provocations`);
    expect(croisees).toBeGreaterThanOrEqual(2);
  });
});

describe('Qui imite qui', () => {
  it('une nouvelle-née parmi deux aînées, deux heures : c’est elle qui regarde et fait comme elles, pas l’inverse', async () => {
    const { default: depart } = await import('../donnees/coeur.json');
    const { Simulation } = await import('../sim/simulation');
    let jeune = 0, ainees = 0, regards = 0, regardsAinees = 0;
    for (const ame of [5, 77]) {
      const d = structuredClone(depart.sauvegarde) as unknown as import('../sim/simulation').Sauvegarde;
      const s = new Simulation(d.graine, fabriquer, d);
      s.jouer({ pas: s.monde.pas, genre: 'horloge', heure: 10 });
      const nid = s.monde.lieux.find((l) => l.genre === 'nid')!;
      s.ajouterMune('mune-3', 'jeune', { x: nid.pos.x - 2.5, y: nid.pos.y + 1 }, 'vivant', undefined, ame);
      for (let i = 0; i < 2 * 36000; i++) {
        s.pas();
        for (const c of s.monde.munes) {
          for (const n of s.dernieresDecisions.get(c.id)!.notes ?? []) {
            const copie = n.startsWith('fait comme ');
            const regard = n.startsWith('regarde mune-');
            if (c.id === 'mune-3') { if (copie) jeune++; if (regard) regards++; }
            else if (n.includes('mune-3')) { if (copie) ainees++; if (regard) regardsAinees++; }
          }
        }
      }
    }
    console.log(`IMITER la nouvelle-née regarde faire ${regards} fois et fait comme une aînée ${jeune} fois · les aînées la regardent ${regardsAinees} fois et font comme elle ${ainees} fois`);
    expect(jeune).toBeGreaterThanOrEqual(2);
    expect(jeune).toBeGreaterThan(2 * ainees);
  });
});
