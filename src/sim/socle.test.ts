import { describe, expect, it } from 'vitest';
import { Hasard } from './hasard';
import { Journal } from './journal';

describe('hasard à graine', () => {
  it('donne la même suite pour la même graine', () => {
    const a = new Hasard(1741);
    const b = new Hasard(1741);
    for (let i = 0; i < 1000; i++) expect(a.entier32()).toBe(b.entier32());
  });

  it('donne des suites différentes pour deux graines', () => {
    const a = new Hasard(1);
    const b = new Hasard(2);
    const suiteA = Array.from({ length: 8 }, () => a.entier32());
    const suiteB = Array.from({ length: 8 }, () => b.entier32());
    expect(suiteA).not.toEqual(suiteB);
  });

  it('reste dans [0, 1) et couvre l’intervalle', () => {
    const h = new Hasard(7);
    let min = 1;
    let max = 0;
    for (let i = 0; i < 20000; i++) {
      const x = h.reel();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
      min = Math.min(min, x);
      max = Math.max(max, x);
    }
    expect(min).toBeLessThan(0.01);
    expect(max).toBeGreaterThan(0.99);
  });

  it('reprend à l’identique après sauvegarde de son état', () => {
    const h = new Hasard(99);
    for (let i = 0; i < 50; i++) h.entier32();
    const repris = new Hasard(h.etat());
    for (let i = 0; i < 100; i++) expect(repris.entier32()).toBe(h.entier32());
  });

  it('bifurque sans lier les deux branches', () => {
    const h = new Hasard(5);
    const branche = h.bifurquer();
    const attendu = branche.bifurquer().entier32();
    h.entier32();
    h.entier32();
    expect(branche.entier32()).toBe(attendu);
  });

  it('dérive des générateurs stables et distincts', () => {
    const h = new Hasard(3);
    expect(h.deriver(1).entier32()).toBe(h.deriver(1).entier32());
    expect(h.deriver(1).entier32()).not.toBe(h.deriver(2).entier32());
  });
});

describe('journal des causes', () => {
  const vie = (graine: number): Journal => {
    const h = new Hasard(graine);
    const j = new Journal();
    let precedent: number | null = null;
    for (let pas = 0; pas < 200; pas++) {
      precedent = j.ajouter(pas * 100 + h.indice(100), 'geste', 'mune-1', { force: h.reel() }, precedent);
    }
    return j;
  };

  it('a la même empreinte pour deux vies identiques', () => {
    expect(vie(11).empreinte()).toBe(vie(11).empreinte());
  });

  it('a une empreinte différente dès qu’un détail change', () => {
    expect(vie(11).empreinte()).not.toBe(vie(12).empreinte());
  });

  it('remonte la chaîne des causes jusqu’à l’origine', () => {
    const j = new Journal();
    const main = j.ajouter(0, 'main', 'joueur', { geste: 'offrir' });
    const vu = j.ajouter(120, 'perception', 'mune-1', { objet: 'feuille' }, main);
    const pris = j.ajouter(900, 'geste', 'mune-1', { geste: 'prendre' }, vu);
    expect(j.remonter(pris).map((e) => e.genre)).toEqual(['geste', 'perception', 'main']);
  });

  it('bifurque en copie indépendante', () => {
    const j = vie(4);
    const copie = j.bifurquer();
    copie.ajouter(99999, 'effet', 'monde');
    expect(copie.taille()).toBe(j.taille() + 1);
    expect(copie.empreinte()).not.toBe(j.empreinte());
  });
});
