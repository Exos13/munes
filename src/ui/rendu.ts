import { HAUTEUR, LARGEUR, type Monde } from '../sim/monde';
import type { Corps, Decision, Lieu, Objet, Vec2 } from '../sim/types';

/** Rendu en facettes, vue de trois quarts. Lit le monde, ne le modifie jamais. */
export const E = 24; // pixels par case
const APLAT = 0.62; // écrasement vertical de la vue de trois quarts
const MARGE_X = 24;
const MARGE_Y = 70;
export const LARGEUR_PX = LARGEUR * E + 2 * MARGE_X;
export const HAUTEUR_PX = Math.round(HAUTEUR * E * APLAT) + MARGE_Y + 40;

type Pt = [number, number];

export const ecran = (x: number, y: number, z = 0): Pt => [MARGE_X + x * E, MARGE_Y + y * E * APLAT - z * E];
export const versMonde = (sx: number, sy: number): Vec2 => ({ x: (sx - MARGE_X) / E, y: (sy - MARGE_Y) / (E * APLAT) });

const poly = (c: CanvasRenderingContext2D, pts: Pt[], couleur: string): void => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = couleur;
  c.fill();
};

/** Hachage d'affichage, stable. Sert à varier les facettes du décor, jamais la simulation. */
const hache = (a: number, b: number): number => {
  let h = (Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) / 4294967296 + 0.5;
};

const anneau = (cx: number, cy: number, r: number, n: number, dephasage = 0): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = dephasage + (i / n) * 2 * Math.PI;
    return ecran(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  });

const TERRE = ['#c08a55', '#bb854f', '#c48f59'];
const HERBE = ['#9aa857', '#93a352', '#a2ae5d'];
const EAUX: Record<string, [string, string]> = {
  bassin: ['#63bcd0', '#4da6c2'],
  source: ['#8fd6e0', '#74c6d6'],
  eauProfonde: ['#2f77a3', '#245f88'],
};

const arbre = (c: CanvasRenderingContext2D, x: number, y: number, graine: number): void => {
  const h = 1.6 + hache(graine, 7) * 1.2;
  const l = 0.9 + hache(graine, 3) * 0.5;
  const [bx, by] = ecran(x, y);
  poly(c, [[bx - 3, by], [bx + 3, by], [bx + 2, by - E * 0.5], [bx - 2, by - E * 0.5]], '#6b4a2f');
  const [sx, sy] = ecran(x, y, h);
  const base = by - E * 0.4;
  poly(c, [[sx, sy], [bx - l * E, base], [bx, base + 5]], hache(graine, 1) > 0.5 ? '#3f8a45' : '#377d40');
  poly(c, [[sx, sy], [bx, base + 5], [bx + l * E, base]], '#2a6a36');
};

/** Décor fixe : sol, eau, nid, buisson, lisière du fond. Dessiné une fois. */
export const dessinerDecor = (c: CanvasRenderingContext2D, lieux: Lieu[]): void => {
  poly(c, [[0, 0], [LARGEUR_PX, 0], [LARGEUR_PX, HAUTEUR_PX], [0, HAUTEUR_PX]], '#2f6f3a');
  const pas = 2;
  for (let j = 0; j < HAUTEUR; j += pas) {
    for (let i = 0; i < LARGEUR; i += pas) {
      const plage = hache(Math.floor(i / 8) + 3, Math.floor((j + 3) / 8)) > 0.62 ? HERBE : TERRE;
      const k = Math.floor(hache(i, j) * 3) % 3;
      const k2 = Math.floor(hache(j + 91, i + 17) * 3) % 3;
      poly(c, [ecran(i, j), ecran(i + pas, j), ecran(i, j + pas)], plage[k]!);
      poly(c, [ecran(i + pas, j), ecran(i + pas, j + pas), ecran(i, j + pas)], plage[k2]!);
    }
  }
  for (const l of lieux) {
    const eau = EAUX[l.genre];
    if (eau) {
      poly(c, anneau(l.pos.x, l.pos.y, l.rayon + 0.35, 10, 0.3), '#a98a5c');
      const bord = anneau(l.pos.x, l.pos.y, l.rayon, 10, 0.3);
      poly(c, bord, eau[0]);
      const centre = ecran(l.pos.x, l.pos.y);
      for (let i = 0; i < bord.length; i += 2) poly(c, [centre, bord[i]!, bord[(i + 1) % bord.length]!], eau[1]);
    } else if (l.genre === 'nid') {
      poly(c, anneau(l.pos.x, l.pos.y, l.rayon + 0.25, 8, 0.2), '#7a5536');
      poly(c, anneau(l.pos.x, l.pos.y, l.rayon, 8, 0.2), '#7fae4d');
      poly(c, anneau(l.pos.x - 0.2, l.pos.y - 0.1, l.rayon * 0.6, 6, 0.5), '#93bf5a');
    } else if (l.genre === 'buisson') {
      const [x, y] = ecran(l.pos.x, l.pos.y);
      const r = l.rayon * E;
      poly(c, [[x - r, y], [x - r * 0.5, y - r * 0.9], [x + r * 0.2, y - r * 1.1], [x + r, y - r * 0.3], [x + r * 0.8, y + r * 0.25], [x - r * 0.6, y + r * 0.3]], '#3f8a45');
      poly(c, [[x - r * 0.5, y - r * 0.9], [x + r * 0.2, y - r * 1.1], [x, y - r * 0.2]], '#56a352');
      poly(c, [[x + r * 0.2, y - r * 1.1], [x + r, y - r * 0.3], [x, y - r * 0.2]], '#2f7a3b');
    }
  }
  for (let i = 0; i <= LARGEUR; i += 1.6) arbre(c, i, 0.4 - hache(i * 10, 2) * 0.5, Math.round(i * 10));
  for (let j = 1; j < HAUTEUR; j += 1.8) {
    arbre(c, 0.2, j, Math.round(j * 10) + 500);
    arbre(c, LARGEUR - 0.2, j, Math.round(j * 10) + 900);
  }
};

/** Lisière du premier plan, dessinée après tout le reste. */
export const dessinerLisiereBasse = (c: CanvasRenderingContext2D): void => {
  for (let i = 0; i <= LARGEUR; i += 1.7) arbre(c, i, HAUTEUR + 0.6, Math.round(i * 10) + 1300);
};

const dessinerObjet = (c: CanvasRenderingContext2D, o: Objet, x: number, y: number, z: number): void => {
  const [sx, sy] = ecran(x, y, z);
  const u = E * 1.4;
  if (z === 0) poly(c, [[sx - u * 0.35, sy + 2], [sx, sy + 5], [sx + u * 0.35, sy + 2], [sx, sy - 1]], 'rgba(60,40,20,0.22)');
  switch (o.genre) {
    case 'coque':
      poly(c, [[sx - u * 0.42, sy - u * 0.12], [sx - u * 0.3, sy + u * 0.12], [sx + u * 0.3, sy + u * 0.12], [sx + u * 0.42, sy - u * 0.12]], '#8a5a34');
      poly(c, [[sx - u * 0.42, sy - u * 0.12], [sx, sy - u * 0.26], [sx + u * 0.42, sy - u * 0.12], [sx, sy]], o.contenu > 0.2 ? '#6fc3d6' : '#5e3b22');
      poly(c, [[sx - u * 0.3, sy + u * 0.12], [sx, sy + u * 0.18], [sx, sy], [sx - u * 0.42, sy - u * 0.12]], '#a06c40');
      break;
    case 'fruit':
      poly(c, [[sx - u * 0.2, sy - u * 0.1], [sx - u * 0.1, sy - u * 0.32], [sx + u * 0.12, sy - u * 0.32], [sx + u * 0.22, sy - u * 0.1], [sx + u * 0.08, sy + u * 0.06], [sx - u * 0.1, sy + u * 0.06]], '#d8453a');
      poly(c, [[sx - u * 0.1, sy - u * 0.32], [sx + u * 0.12, sy - u * 0.32], [sx, sy - u * 0.12]], '#ee6a55');
      break;
    case 'feuille':
      poly(c, [[sx - u * 0.45, sy], [sx, sy - u * 0.17], [sx + u * 0.45, sy], [sx, sy + u * 0.17]], '#d59a2f');
      poly(c, [[sx - u * 0.45, sy], [sx, sy - u * 0.17], [sx + u * 0.45, sy]], '#e6b043');
      break;
    case 'branche':
      poly(c, [[sx - u * 0.6, sy + u * 0.03], [sx - u * 0.55, sy - u * 0.07], [sx + u * 0.6, sy - u * 0.12], [sx + u * 0.62, sy - u * 0.02]], '#7a5536');
      poly(c, [[sx - u * 0.55, sy - u * 0.07], [sx + u * 0.6, sy - u * 0.12], [sx + u * 0.1, sy - u * 0.14]], '#946a45');
      break;
    case 'pierre':
      poly(c, [[sx - u * 0.35, sy], [sx - u * 0.22, sy - u * 0.3], [sx + u * 0.15, sy - u * 0.36], [sx + u * 0.38, sy - u * 0.08], [sx + u * 0.2, sy + u * 0.1], [sx - u * 0.2, sy + u * 0.1]], '#8d9096');
      poly(c, [[sx - u * 0.22, sy - u * 0.3], [sx + u * 0.15, sy - u * 0.36], [sx, sy - u * 0.08]], '#aeb1b6');
      poly(c, [[sx + u * 0.15, sy - u * 0.36], [sx + u * 0.38, sy - u * 0.08], [sx + u * 0.2, sy + u * 0.1], [sx, sy - u * 0.08]], '#72757b');
      break;
    default: // écorce
      poly(c, [[sx - u * 0.55, sy - u * 0.05], [sx - u * 0.4, sy + u * 0.12], [sx + u * 0.45, sy + u * 0.1], [sx + u * 0.58, sy - u * 0.08]], '#6f4c30');
      poly(c, [[sx - u * 0.55, sy - u * 0.05], [sx, sy - u * 0.2], [sx + u * 0.58, sy - u * 0.08], [sx, sy + u * 0.02]], o.contenu > 0.2 ? '#6fc3d6' : '#8b6240');
  }
};

const dessinerMune = (c: CanvasRenderingContext2D, m: Corps, d: Decision | undefined, t: number, regard: Vec2 | null): void => {
  const taille = m.stade === 'bebe' ? 0.75 : m.stade === 'jeune' ? 0.95 : 1.1;
  const u = E * 0.55 * taille * 1.8;
  const marche = d?.geste === 'aller';
  const couchee = m.endormie;
  const assise = d?.geste === 'attendre';
  const saut = marche ? Math.abs(Math.sin(t / 160)) * 0.1 : 0;
  const [x, sol] = ecran(m.pos.x, m.pos.y);
  const y = sol - saut * E;
  const haut = couchee ? 0.55 : assise ? 0.9 : 1;
  const large = couchee ? 1.2 : 1;
  const face = Math.cos(m.orientation) >= 0 ? 1 : -1;
  const P = (px: number, py: number): Pt => [x + px * u * large, y + py * u * haut];

  poly(c, [[x - u * 1.1, sol + 2], [x - u * 0.5, sol + u * 0.3], [x + u * 0.5, sol + u * 0.3], [x + u * 1.1, sol + 2], [x + u * 0.5, sol - u * 0.2], [x - u * 0.5, sol - u * 0.2]], 'rgba(60,40,20,0.25)');
  // Pieds
  poly(c, [P(-0.6, 0.02), P(-0.2, 0.02), P(-0.25, 0.22), P(-0.7, 0.2)], '#dcc588');
  poly(c, [P(0.2, 0.02), P(0.6, 0.02), P(0.7, 0.2), P(0.25, 0.22)], '#dcc588');
  // Corps en haricot
  const corps: Pt[] = [P(-0.85, 0), P(-1, -0.9), P(-0.72, -1.7), P(0, -2), P(0.72, -1.7), P(1, -0.9), P(0.85, 0), P(0, 0.15)];
  poly(c, corps, '#f0dda2');
  poly(c, [P(-1, -0.9), P(-0.72, -1.7), P(0, -2), P(-0.15, -1)], '#f8ecc4');
  poly(c, [P(1, -0.9), P(0.85, 0), P(0, 0.15), P(0.25, -0.8)], '#d9c283');
  poly(c, [P(0, -2), P(0.72, -1.7), P(1, -0.9), P(0.25, -0.8), P(-0.15, -1)], '#ecd795');
  // Bras
  poly(c, [P(-0.95, -0.85), P(-1.25, -0.45), P(-1.1, -0.3), P(-0.85, -0.6)], '#e6d191');
  poly(c, [P(0.95, -0.85), P(1.25, -0.45), P(1.1, -0.3), P(0.85, -0.6)], '#d2bb7d');
  // Antennes : elles oscillent, et retombent pendant le sommeil
  const balance = Math.sin(t / 420 + m.pos.x) * 0.08;
  const chute = couchee ? 0.45 : 0;
  for (const cote of [-1, 1]) {
    const pied = P(cote * 0.35, -1.85);
    const tete = P(cote * (0.6 + chute * 0.6) + balance, -2.75 + chute);
    c.beginPath();
    c.moveTo(pied[0], pied[1]);
    c.lineTo(tete[0], tete[1]);
    c.strokeStyle = '#e4d08f';
    c.lineWidth = Math.max(2, u * 0.12);
    c.stroke();
    const r = u * 0.24;
    poly(c, [[tete[0] - r, tete[1]], [tete[0] - r * 0.5, tete[1] - r * 0.9], [tete[0] + r * 0.5, tete[1] - r * 0.9], [tete[0] + r, tete[1]], [tete[0] + r * 0.5, tete[1] + r * 0.9], [tete[0] - r * 0.5, tete[1] + r * 0.9]], '#e0683a');
    poly(c, [[tete[0] - r * 0.5, tete[1] - r * 0.9], [tete[0] + r * 0.5, tete[1] - r * 0.9], [tete[0], tete[1]]], '#f08a5a');
  }
  // Yeux : la pupille se tourne vers ce qu'elle regarde
  let vx = face * 0.5;
  let vy = 0;
  if (regard) {
    const dx = regard.x - m.pos.x;
    const dy = regard.y - m.pos.y;
    const n = Math.hypot(dx, dy) || 1;
    vx = dx / n;
    vy = dy / n;
  }
  for (const cote of [-1, 1]) {
    const o = P(cote * 0.4 + face * 0.12, -1.22);
    const r = u * 0.3;
    if (couchee) {
      c.beginPath();
      c.moveTo(o[0] - r * 0.8, o[1]);
      c.lineTo(o[0] + r * 0.8, o[1]);
      c.strokeStyle = '#4a2340';
      c.lineWidth = 2;
      c.stroke();
      continue;
    }
    poly(c, [[o[0] - r, o[1]], [o[0] - r * 0.6, o[1] - r], [o[0] + r * 0.6, o[1] - r], [o[0] + r, o[1]], [o[0] + r * 0.6, o[1] + r], [o[0] - r * 0.6, o[1] + r]], '#ffffff');
    const px = o[0] + vx * r * 0.35;
    const py = o[1] + vy * r * 0.3;
    const q = r * 0.6;
    poly(c, [[px - q, py], [px - q * 0.5, py - q], [px + q * 0.5, py - q], [px + q, py], [px + q * 0.5, py + q], [px - q * 0.5, py + q]], '#4a2340');
    poly(c, [[px - q * 0.5, py - q * 0.6], [px - q * 0.1, py - q * 0.6], [px - q * 0.3, py - q * 0.2]], '#ffffff');
  }
  // Bouche : ouverte quand elle appelle ou mange
  if (d?.geste === 'appeler' || d?.geste === 'manger') poly(c, [P(-0.12 + face * 0.12, -0.72), P(0.12 + face * 0.12, -0.72), P(face * 0.12, -0.5)], '#8a3b3b');
};

const dessinerMain = (c: CanvasRenderingContext2D, pos: Vec2, tient: boolean): void => {
  const [x, sol] = ecran(pos.x, pos.y);
  const y = sol - E * 2.2;
  const u = E * 1.7;
  poly(c, [[x - u * 0.5, sol], [x, sol + u * 0.2], [x + u * 0.5, sol], [x, sol - u * 0.2]], 'rgba(60,40,20,0.18)');
  poly(c, [[x - u * 0.45, y - u * 0.9], [x + u * 0.5, y - u * 0.95], [x + u * 0.55, y - u * 0.1], [x + u * 0.2, y + u * 0.35], [x - u * 0.3, y + u * 0.3], [x - u * 0.55, y - u * 0.2]], '#f0b98d');
  poly(c, [[x - u * 0.45, y - u * 0.9], [x + u * 0.5, y - u * 0.95], [x, y - u * 0.3]], '#f7cba4');
  poly(c, [[x + u * 0.5, y - u * 0.95], [x + u * 0.55, y - u * 0.1], [x + u * 0.2, y + u * 0.35], [x, y - u * 0.3]], '#dfa377');
  const doigt = tient ? 0.15 : 0.45;
  for (const dx of [-0.3, 0, 0.3]) poly(c, [[x + dx * u - 3, y + u * 0.25], [x + dx * u + 3, y + u * 0.25], [x + dx * u + 2, y + u * (0.3 + doigt)], [x + dx * u - 2, y + u * (0.3 + doigt)]], '#eab088');
};

export type Onde = { pos: Vec2; ne: number };

/** Tout ce qui bouge, trié du fond vers l'avant. */
export const dessinerScene = (
  c: CanvasRenderingContext2D,
  monde: Monde,
  decisions: Map<string, Decision>,
  ondes: Onde[],
  tAffichage: number,
): void => {
  type Acteur = { y: number; trace: () => void };
  const liste: Acteur[] = [];
  const lieuOuObjet = (id: string | null): Vec2 | null => {
    if (!id) return null;
    if (id === 'joueur') return monde.main;
    return monde.objets.get(id)?.pos ?? monde.lieux.find((l) => l.id === id)?.pos ?? null;
  };
  for (const o of monde.objets.values()) {
    if (o.porteur === null) liste.push({ y: o.pos.y, trace: () => dessinerObjet(c, o, o.pos.x, o.pos.y, 0) });
  }
  for (const m of monde.munes) {
    const d = decisions.get(m.id);
    liste.push({
      y: m.pos.y,
      trace: () => {
        dessinerMune(c, m, d, tAffichage, lieuOuObjet(d?.regard ?? null));
        const porte = m.porte ? monde.objets.get(m.porte) : undefined;
        if (porte) dessinerObjet(c, porte, m.pos.x + (Math.cos(m.orientation) >= 0 ? 0.9 : -0.9), m.pos.y, 0.8);
      },
    });
  }
  if (monde.main) {
    const main = monde.main;
    const tenu = [...monde.objets.values()].find((o) => o.porteur === 'joueur');
    liste.push({
      y: main.y + 0.01,
      trace: () => {
        if (tenu) dessinerObjet(c, tenu, main.x, main.y, 1.2);
        dessinerMain(c, main, !!tenu);
      },
    });
  }
  liste.sort((a, b) => a.y - b.y);
  for (const a of liste) a.trace();
  // Sons : un losange qui s'élargit pendant une demi-seconde
  for (const o of ondes) {
    const age = (tAffichage - o.ne) / 500;
    if (age < 0 || age > 1) continue;
    const [x, y] = ecran(o.pos.x, o.pos.y, 0.6);
    const r = E * (0.4 + age * 1.2);
    c.beginPath();
    c.moveTo(x - r, y);
    c.lineTo(x, y - r * APLAT);
    c.lineTo(x + r, y);
    c.lineTo(x, y + r * APLAT);
    c.closePath();
    c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - age)})`;
    c.lineWidth = 2;
    c.stroke();
  }
};
