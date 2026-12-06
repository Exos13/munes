import { describe, expect, it } from 'vitest';
import { Memoire, type Recette } from '../cerveau/organes/memoire';
import { Alphabet } from '../cerveau/organes/vecteurs';

/**
 * La mémoire généralise par ressemblance : c'est ce qui lui fait essayer sur une chose nouvelle ce qui a marché
 * sur une chose voisine. Mais ce qu'elle a vécu avec une chose doit primer sur ce qui lui ressemble.
 */
const FRUIT = [0, 0.3, 0.1, 0.2, 0.1, 0, 0.9, 0.1];
// La première balle : presque un fruit, sauf qu'elle ne se mange pas.
const FAUX_FRUIT = [0, 0.3, 0, 0.7, 0.3, 0, 0, 0.2];
const manger = (props: number[]): Recette => ({ geste: 'manger', type: 'objet', props });
const d = (faim: number): number[] => [faim, 0, 0, 0, 0, 0, 0, 0, 0];

describe('Mémoire : le vécu prime sur la ressemblance', () => {
  it.each([5, 7, 2718])('dix échecs sur une chose qui ressemble à un fruit ne font pas douter du fruit (âme %i)', (ame) => {
    const m = new Memoire(new Alphabet(ame));
    for (let i = 0; i < 4; i++) m.inscrire(manger(FRUIT), d(-0.3), 0, true, i * 1000);
    const avant = m.rappeler(manger(FRUIT));
    for (let i = 0; i < 10; i++) m.inscrire(manger(FAUX_FRUIT), d(0), 0, false, 10000 + i * 1000);
    const apres = m.rappeler(manger(FRUIT));
    console.log(`MÉMOIRE âme ${ame} · manger un fruit : réussite ${avant.reussite.toFixed(2)} → ${apres.reussite.toFixed(2)}, faim ${avant.delta[0]!.toFixed(2)} → ${apres.delta[0]!.toFixed(2)}`);
    expect(apres.reussite).toBeGreaterThan(0.85);
    expect(apres.delta[0]!).toBeLessThan(-0.25);
  });

  it('un savoir de naissance résiste aussi, moins bien', () => {
    const m = new Memoire(new Alphabet(7));
    m.inscrire(manger(FRUIT), d(-0.3), 0, true, 0, true);
    for (let i = 0; i < 10; i++) m.inscrire(manger(FAUX_FRUIT), d(0), 0, false, 1000 + i * 1000);
    expect(m.rappeler(manger(FRUIT)).reussite).toBeGreaterThan(0.5);
  });

  it('la ressemblance sert toujours : une chose jamais goûtée, voisine du fruit, hérite de ce qu’elle sait du fruit', () => {
    const m = new Memoire(new Alphabet(7));
    for (let i = 0; i < 4; i++) m.inscrire(manger(FRUIT), d(-0.3), 0, true, i * 1000);
    const baie = m.rappeler(manger([0, 0.2, 0.1, 0.3, 0.1, 0, 0.9, 0.1]));
    expect(baie.confiance).toBeGreaterThan(0.2);
    expect(baie.delta[0]!).toBeLessThan(-0.15);
    // Et une chose sans rapport n'hérite de rien.
    expect(m.rappeler(manger([0, 1, 0.1, 0, 0.2, 0.3, 0, 0.3])).confiance).toBeLessThan(0.2);
  });
});

describe('Mémoire : ce qu’un geste fait apparaître', () => {
  const HERBE = [0, 0, 0.4, 0.9, 0.7, 0, 0, 0];
  const FEUILLE = [0.1, 0, 0.3, 0.9, 0.8, 0, 0.1, 0];
  const frapper = (props: number[]) => ({ geste: 'frapper' as const, type: 'objet' as const, props });
  const rien = new Array<number>(9).fill(0);

  it.each([5, 7, 99])('un fruit tombé par hasard pendant qu’elle frappait une touffe d’herbe ne lui fait pas croire qu’une feuille en donne (âme %i)', (ame) => {
    const m = new Memoire(new Alphabet(ame));
    m.inscrire(frapper(HERBE), rien, 0.05, true, 0);
    m.noterProduit(frapper(HERBE), [0, 0.3, 0.1, 0.2, 0.1, 0, 0.9, 0.1]);
    // Jamais frappée, la feuille hérite de la croyance : c'est la ressemblance, et c'est voulu.
    expect(m.rappeler(frapper(FEUILLE)).produit).not.toBeNull();
    // Frappée trois fois sans que rien ne vienne : elle sait à quoi s'en tenir. Comme le cerveau le fait à la fin
    // d'un geste, chaque fois est inscrite puis démentie ; selon l'âme, feuille et herbe sont ou non la même chose.
    for (let i = 1; i <= 3; i++) { m.inscrire(frapper(FEUILLE), rien, 0.05, true, i * 1000); m.dementirProduit(frapper(FEUILLE)); }
    expect(m.rappeler(frapper(FEUILLE)).produit).toBeNull();
    // Et la touffe d'herbe elle-même, démentie trois fois, ne promet plus rien non plus.
    for (let i = 0; i < 3; i++) m.dementirProduit(frapper(HERBE));
    expect(m.rappeler(frapper(HERBE)).produit).toBeNull();
  });
});

describe('Mémoire : deux choses qui se ressemblent sans être pareilles', () => {
  const CEPE = [0, 0.3, 0.2, 0.5, 0.5, 0, 0.9, 0];
  const AMANITE = [0, 0.2, 0.7, 0.5, 0.1, 0, 0.9, 0];
  it.each([5, 7, 2718])('le cèpe nourrit, l’amanite rend malade : après trois de chaque, elle ne les confond pas (âme %i)', (ame) => {
    const m = new Memoire(new Alphabet(ame));
    for (let i = 0; i < 3; i++) {
      m.inscrire(manger(CEPE), [-0.35, 0, 0, 0, 0.25, 0, 0, 0, 0], 0, true, i * 2000);
      m.inscrire(manger(AMANITE), [-0.08, 0, 0, 0, 0.6, 0, 0.2, 0, 0], 0, true, i * 2000 + 1000);
    }
    const cepe = m.rappeler(manger(CEPE)), amanite = m.rappeler(manger(AMANITE));
    console.log(`CHAMPIGNONS âme ${ame} · cèpe : faim ${cepe.delta[0]!.toFixed(2)}, ventre ${cepe.delta[4]!.toFixed(2)} · amanite : faim ${amanite.delta[0]!.toFixed(2)}, ventre ${amanite.delta[4]!.toFixed(2)}`);
    expect(cepe.delta[0]!).toBeLessThan(-0.28);
    expect(amanite.delta[0]!).toBeGreaterThan(-0.16);
    expect(amanite.delta[4]!).toBeGreaterThan(cepe.delta[4]! + 0.2);
  });
});
