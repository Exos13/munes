import { describe, expect, it } from 'vitest';
import { Monde } from '../sim/monde';
import { distance, type Decision, type Geste, type Vec2 } from '../sim/types';

/** Les lois du monde : ce que chaque geste fait à chaque chose, selon ce qu'elle est. */
const d = (geste: Geste, plus: Partial<Decision> = {}): Decision => ({ geste, regard: null, raison: '', ...plus });
const monde = (): { m: Monde; ici: Vec2 } => ({ m: new Monde(11), ici: { x: 12, y: 8 } });
const chose = (m: Monde, genre: string, pos: Vec2) => {
  const o = [...m.objets.values()].find((x) => x.genre === genre && x.porteur === null)!;
  o.pos = { ...pos };
  return o;
};
const laisser = (m: Monde, pas: number): void => { for (let i = 0; i < pas; i++) m.cloreLePas(); };

describe('Souffler', () => {
  it('une feuille s’envole, une pierre ne bronche pas', () => {
    const { m, ici } = monde();
    const c = m.ajouterMune('a', 'jeune', ici);
    const feuille = chose(m, 'feuille', { x: ici.x + 0.7, y: ici.y });
    const pierre = chose(m, 'pierre', { x: ici.x, y: ici.y + 0.7 });
    const e1 = m.appliquer(c, d('souffler', { cible: feuille.id }));
    const e2 = m.appliquer(c, d('souffler', { cible: pierre.id }));
    laisser(m, 40);
    expect(e1.reussi).toBe(true);
    expect(e1.elan ?? 0).toBeGreaterThan(0.1);
    expect(distance(feuille.pos, ici)).toBeGreaterThan(1.5);
    expect(e2.reussi).toBe(false);
    expect(distance(pierre.pos, ici)).toBeCloseTo(0.7, 5);
  });
});

describe('Lancer', () => {
  it('une chose légère part plus loin qu’une plus lourde, et là où elle vise', () => {
    const portee = (genre: string): number => {
      const { m, ici } = monde();
      const c = m.ajouterMune('a', 'jeune', ici);
      const o = chose(m, genre, ici);
      m.appliquer(c, d('prendre', { cible: o.id }));
      expect(c.porte).toBe(o.id);
      const e = m.appliquer(c, d('lancer', { cible: o.id, vers: { x: ici.x + 20, y: ici.y } }));
      expect(e.reussi).toBe(true);
      expect(c.porte).toBeNull();
      laisser(m, 80);
      expect(Math.abs(o.pos.y - ici.y)).toBeLessThan(0.3);
      return o.pos.x - ici.x;
    };
    const feuille = portee('feuille'), branche = portee('branche'), balle = portee('balle');
    console.log(`LOIS lancer · feuille ${feuille.toFixed(1)} cases, branche ${branche.toFixed(1)}, balle ${balle.toFixed(1)}`);
    expect(feuille).toBeGreaterThan(branche + 0.5);
    expect(balle).toBeGreaterThan(feuille);
  });

  it('visée de près, elle n’est pas lancée plus loin que la cible', () => {
    const { m, ici } = monde();
    const c = m.ajouterMune('a', 'jeune', ici);
    const o = chose(m, 'balle', ici);
    m.appliquer(c, d('prendre', { cible: o.id }));
    m.appliquer(c, d('lancer', { cible: o.id, vers: { x: ici.x + 4, y: ici.y } }));
    laisser(m, 100);
    expect(o.pos.x - ici.x).toBeGreaterThan(2.5);
    expect(o.pos.x - ici.x).toBeLessThan(6);
  });

  it('dans le bassin : la chose s’arrête, fait « plouf », et mouille celle qui est tout près', () => {
    const m = new Monde(11);
    const bassin = m.lieux.find((l) => l.genre === 'bassin')!;
    const bord = { x: bassin.pos.x - bassin.rayon - 2.5, y: bassin.pos.y };
    const c = m.ajouterMune('a', 'jeune', bord);
    const pres = m.ajouterMune('b', 'jeune', { x: bassin.pos.x - bassin.rayon + 0.3, y: bassin.pos.y + 0.4 });
    pres.mouille = 0;
    const o = chose(m, 'coque', bord);
    m.appliquer(c, d('prendre', { cible: o.id }));
    m.appliquer(c, d('lancer', { cible: o.id, vers: { ...bassin.pos } }));
    let plouf = false;
    for (let i = 0; i < 40; i++) { m.cloreLePas(); if (m.sons.length) plouf = true; }
    expect(plouf).toBe(true);
    expect(o.vit).toBeUndefined();
    expect(distance(o.pos, bassin.pos)).toBeLessThanOrEqual(bassin.rayon + 0.01);
    expect(pres.mouille).toBe(1);
  });
});

describe('Pousser', () => {
  it('l’autre recule d’une demi-case, et se voit visée ; une pierre lourde ne glisse pas, une feuille oui', () => {
    const { m, ici } = monde();
    const a = m.ajouterMune('a', 'jeune', ici);
    const b = m.ajouterMune('b', 'jeune', { x: ici.x + 1, y: ici.y });
    b.orientation = Math.PI;
    const e = m.appliquer(a, d('pousser', { cible: 'b' }));
    expect(e.reussi).toBe(true);
    expect(b.pos.x - ici.x).toBeCloseTo(1.6, 5);
    const vu = m.percevoir(b).acteurs.find((x) => x.id === 'a')!;
    expect(vu.geste).toBe('pousser');
    expect(vu.cible).toBe('toi');
    const pierre = chose(m, 'pierre', { x: ici.x, y: ici.y + 0.7 });
    const feuille = chose(m, 'feuille', { x: ici.x, y: ici.y - 0.7 });
    expect(m.appliquer(a, d('pousser', { cible: pierre.id })).reussi).toBe(false);
    expect(m.appliquer(a, d('pousser', { cible: feuille.id })).reussi).toBe(true);
  });

  it('jamais dans l’eau profonde', () => {
    const m = new Monde(11);
    const fond = m.lieux.find((l) => l.genre === 'eauProfonde')!;
    const bord = { x: fond.pos.x - fond.rayon - 0.3, y: fond.pos.y };
    const a = m.ajouterMune('a', 'jeune', { x: bord.x - 1, y: bord.y });
    const b = m.ajouterMune('b', 'jeune', bord);
    m.appliquer(a, d('pousser', { cible: 'b' }));
    expect(b.pos.x).toBeCloseTo(bord.x, 5);
  });
});

describe('L’eau', () => {
  it('nager dans le bassin mouille et lave ; hors de l’eau, on ne nage pas', () => {
    const m = new Monde(11);
    const bassin = m.lieux.find((l) => l.genre === 'bassin')!;
    const c = m.ajouterMune('a', 'jeune', { ...bassin.pos });
    c.besoins.proprete = 0.6;
    for (let i = 0; i < 50; i++) m.appliquer(c, d('nager'));
    expect(c.mouille).toBe(1);
    expect(c.besoins.proprete).toBeLessThan(0.45);
    const sec = m.ajouterMune('b', 'jeune', { x: 5, y: 5 });
    expect(m.appliquer(sec, d('nager')).reussi).toBe(false);
  });

  it('frapper l’eau éclabousse celle qui est à deux cases, qui se voit visée', () => {
    const m = new Monde(11);
    const bassin = m.lieux.find((l) => l.genre === 'bassin')!;
    const a = m.ajouterMune('a', 'jeune', { ...bassin.pos });
    const b = m.ajouterMune('b', 'jeune', { x: bassin.pos.x + 1.2, y: bassin.pos.y });
    const loin = m.ajouterMune('c', 'jeune', { x: bassin.pos.x + 6, y: bassin.pos.y });
    b.mouille = 0; loin.mouille = 0;
    b.orientation = Math.PI;
    expect(m.appliquer(a, d('frapper', { cible: bassin.id })).reussi).toBe(true);
    expect(b.mouille).toBe(1);
    expect(loin.mouille).toBe(0);
    expect(m.percevoir(b).acteurs.find((x) => x.id === 'a')!.cible).toBe('toi');
  });
});
