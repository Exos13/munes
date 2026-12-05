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
    expect(notes.some((n) => n.startsWith('comprend en regardant l’autre'))).toBe(true);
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
