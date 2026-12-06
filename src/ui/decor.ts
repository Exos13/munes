import type { Lieu } from '../sim/types';

/**
 * Décor de la clairière : sol à facettes éclairé, eau qui miroite, herbes, trèfles,
 * grands troncs et racines en lisière pour donner l'échelle. Tout est dessiné en unités du monde,
 * net à tout niveau de zoom. Rien ici ne touche à la simulation.
 */
export const APLAT = 0.6;

/** Caméra : centre visé dans le monde, taille d'une case en pixels, taille de la vue en pixels. */
export type Camera = { x: number; y: number; e: number; l: number; h: number };

export const versEcran = (cam: Camera, x: number, y: number, z = 0): { x: number; y: number } => ({
  x: (x - cam.x) * cam.e + cam.l / 2,
  y: ((y - cam.y) * APLAT - z) * cam.e + cam.h / 2,
});
export const versMonde = (cam: Camera, sx: number, sy: number): { x: number; y: number } => ({
  x: (sx - cam.l / 2) / cam.e + cam.x,
  y: (sy - cam.h / 2) / cam.e / APLAT + cam.y,
});

type RVB = [number, number, number];
const hex = (h: string): RVB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mel = (a: RVB, b: RVB, t: number): RVB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const rvb = (c: RVB, k = 1): string => `rgb(${Math.round(Math.min(255, c[0] * k))},${Math.round(Math.min(255, c[1] * k))},${Math.round(Math.min(255, c[2] * k))})`;
const borne = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));

/** Hasard d'affichage : fixe, sans rapport avec celui de la simulation. */
export const h2 = (x: number, y: number, s = 0): number => {
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const bruit = (x: number, y: number, s: number): number => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = h2(xi, yi, s) + (h2(xi + 1, yi, s) - h2(xi, yi, s)) * u;
  const b = h2(xi, yi + 1, s) + (h2(xi + 1, yi + 1, s) - h2(xi, yi + 1, s)) * u;
  return a + (b - a) * v;
};

const HERBE_SOMBRE = hex('#3f7a3a');
const HERBE = hex('#6fae45');
const HERBE_CLAIRE = hex('#a5cf5c');
const MOUSSE = hex('#4f9a63');
const TERRE = hex('#b08a58');
const TERRE_CLAIRE = hex('#d2b27c');
const SABLE = hex('#e3d3a2');
const SOUS_BOIS = hex('#18301f');

type Facette = { ax: number; ay: number; bx: number; by: number; cx: number; cy: number; couleur: string };
type Eau = { lieu: Lieu; bord: [number, number][]; rive: [number, number][]; phases: number[]; profonde: boolean };
export type Element = { x: number; y: number; genre: string; g: number; t: number };

export type Decor = {
  x0: number; y0: number; nx: number; ny: number;
  facettes: Facette[];
  eaux: Eau[];
  elements: Element[];
  lieux: Lieu[];
};

const X0 = -9;
const Y0 = -8;
const NX = 58;
const NY = 44;

export const batirDecor = (lieux: Lieu[]): Decor => {
  const eauA = (x: number, y: number, marge: number): number => {
    let m = Infinity;
    for (const l of lieux) if (l.genre === 'bassin' || l.genre === 'source' || l.genre === 'eauProfonde') m = Math.min(m, Math.hypot(x - l.pos.x, y - l.pos.y) - l.rayon - marge);
    return m;
  };
  const nid = lieux.find((l) => l.genre === 'nid');
  const sommet = (i: number, j: number): [number, number, number] => {
    const x = X0 + i + (h2(i, j, 1) - 0.5) * 0.62;
    const y = Y0 + j + (h2(i, j, 2) - 0.5) * 0.62;
    return [x, y, bruit(x * 0.16, y * 0.16, 3) * 1.6 + bruit(x * 0.55, y * 0.55, 4) * 0.5];
  };
  const facettes: Facette[] = [];
  const lumiere = [-0.48, -0.62, 0.62];
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const s00 = sommet(i, j);
      const s10 = sommet(i + 1, j);
      const s01 = sommet(i, j + 1);
      const s11 = sommet(i + 1, j + 1);
      const tris = (i + j) % 2 === 0 ? [[s00, s10, s11], [s00, s11, s01]] : [[s00, s10, s01], [s10, s11, s01]];
      for (const [a, b, c] of tris as [number, number, number][][]) {
        const mx = (a![0] + b![0] + c![0]) / 3;
        const my = (a![1] + b![1] + c![1]) / 3;
        // Nature du sol : herbe, mousse, terre battue, sable près de l'eau.
        const n = bruit(mx * 0.11 + 7, my * 0.11, 5);
        const fin = bruit(mx * 0.7, my * 0.7, 6);
        let col = mel(HERBE_SOMBRE, HERBE, borne(n * 1.6));
        col = mel(col, HERBE_CLAIRE, borne((n - 0.55) * 2.2) * 0.8);
        if (bruit(mx * 0.2, my * 0.2 + 9, 7) > 0.62) col = mel(col, MOUSSE, 0.55);
        const terre = borne((0.36 - bruit(mx * 0.13, my * 0.13, 8)) * 6);
        col = mel(col, mel(TERRE, TERRE_CLAIRE, fin), terre * 0.9);
        if (nid) col = mel(col, mel(TERRE, TERRE_CLAIRE, fin), borne(1.4 - (Math.hypot(mx - nid.pos.x, my - nid.pos.y) - nid.rayon) / 2.2) * 0.85);
        const rive = eauA(mx, my, 0);
        if (rive < 1.5) col = mel(col, mel(SABLE, TERRE_CLAIRE, fin * 0.6), borne(1 - rive / 1.5) * 0.9);
        // Éclairage de la facette par sa pente.
        const ux = b![0] - a![0], uy = b![1] - a![1], uz = (b![2] - a![2]) * 0.55;
        const vx = c![0] - a![0], vy = c![1] - a![1], vz = (c![2] - a![2]) * 0.55;
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const nn = Math.hypot(nx, ny, nz) || 1;
        const eclat = borne((nx * lumiere[0]! + ny * lumiere[1]! + nz * lumiere[2]!) / nn, 0.2, 1);
        let k = 0.62 + 0.62 * eclat + (fin - 0.5) * 0.08;
        // Hors de la clairière, le sous-bois s'assombrit.
        const dehors = Math.max(1 - mx, mx - 39, 1 - my, my - 27, 0);
        if (dehors > 0) { col = mel(col, SOUS_BOIS, borne(dehors / 4.5) * 0.9); k *= 1 - borne(dehors / 9) * 0.35; }
        facettes.push({ ax: a![0], ay: a![1] * APLAT, bx: b![0], by: b![1] * APLAT, cx: c![0], cy: c![1] * APLAT, couleur: rvb(col, k) });
      }
    }
  }

  const eaux: Eau[] = [];
  for (const l of lieux) {
    if (l.genre !== 'bassin' && l.genre !== 'source' && l.genre !== 'eauProfonde') continue;
    const n = l.rayon > 2 ? 18 : 11;
    const bord: [number, number][] = [];
    const rive: [number, number][] = [];
    const phases: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = l.rayon * (0.94 + 0.12 * h2(i, Math.round(l.pos.x * 7), 11));
      bord.push([l.pos.x + Math.cos(a) * r, (l.pos.y + Math.sin(a) * r) * APLAT]);
      rive.push([l.pos.x + Math.cos(a) * (r + 0.28), (l.pos.y + Math.sin(a) * (r + 0.28)) * APLAT]);
      phases.push(h2(i, Math.round(l.pos.y * 5), 12) * 6.28);
    }
    eaux.push({ lieu: l, bord, rive, phases, profonde: l.genre === 'eauProfonde' });
  }

  // Petits éléments : herbes, fleurs, cailloux, champignons, trèfles. Grands éléments en lisière.
  const elements: Element[] = [];
  for (let k = 0; k < 520; k++) {
    const x = -4 + h2(k, 1, 20) * 48;
    const y = -3 + h2(k, 2, 20) * 35;
    if (eauA(x, y, 0.35) < 0) continue;
    if (nid && Math.hypot(x - nid.pos.x, y - nid.pos.y) < nid.rayon + 0.4) continue;
    const dehors = Math.max(1 - x, x - 39, 1 - y, y - 27, 0);
    const t = h2(k, 3, 20);
    const terre = bruit(x * 0.13, y * 0.13, 8) < 0.33;
    // Le décor ne porte plus ni fleurs, ni cailloux, ni champignons : tous ceux qu'on voit sont de vraies choses, que l'on peut prendre.
    let genre = t < 0.72 ? 'touffe' : 'trefle';
    if (terre) genre = 'touffe';
    if (dehors > 0.5) genre = t < 0.6 ? 'fougere' : 'touffe';
    if (eauA(x, y, 0.35) < 0.5 && t < 0.6) genre = 'roseau';
    elements.push({ x, y, genre, g: 0.7 + h2(k, 4, 20) * 0.7, t: h2(k, 6, 20) });
  }
  const grands: [number, number, string, number][] = [
    [-3.2, 5.5, 'tronc', 3.4], [10.5, -3.6, 'tronc', 3], [27, -4.4, 'tronc', 3.8], [43.4, 7, 'tronc', 3.2],
    [44, 22, 'tronc', 3.6], [-3.8, 21.5, 'tronc', 3], [18.5, -2.6, 'rocher', 2.2], [36.5, -1.6, 'rocher', 1.7],
    [-1.4, 13.2, 'rocher', 1.5], [41.4, 14.6, 'rocher', 1.6], [6, 30.4, 'rocher', 1.8], [31, 30.8, 'rocher', 1.4],
    [15, 30.6, 'grandefeuille', 2.4], [24, 31.4, 'grandefeuille', 2.8], [38.5, 29.6, 'grandefeuille', 2.2], [0.5, 29.4, 'grandefeuille', 2.4],
    [2.2, -1.2, 'grandefeuille', 2], [34, -2.4, 'grandefeuille', 1.8],
  ];
  for (const [x, y, genre, g] of grands) elements.push({ x, y, genre, g, t: h2(Math.round(x * 3), Math.round(y * 3), 21) });
  elements.sort((a, b) => a.y - b.y);
  return { x0: X0, y0: Y0, nx: NX, ny: NY, facettes, eaux, elements, lieux };
};

type Ctx = CanvasRenderingContext2D;

const poly = (c: Ctx, pts: number[], couleur: string): void => {
  c.beginPath();
  c.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i]!, pts[i + 1]!);
  c.closePath();
  c.fillStyle = couleur;
  c.fill();
};
export { poly };

const facettes = (c: Ctx, d: Decor, i0: number, i1: number, j0: number, j1: number, trait: number): void => {
  c.lineWidth = trait;
  c.lineJoin = 'round';
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      for (let k = 0; k < 2; k++) {
        const f = d.facettes[(j * d.nx + i) * 2 + k]!;
        c.beginPath();
        c.moveTo(f.ax, f.ay);
        c.lineTo(f.bx, f.by);
        c.lineTo(f.cx, f.cy);
        c.closePath();
        c.fillStyle = f.couleur;
        c.strokeStyle = f.couleur;
        c.fill();
        c.stroke();
      }
    }
  }
};

/**
 * Le sol est peint dans une image qui déborde de l'écran, puis recopié à chaque image : repeindre
 * des centaines de facettes soixante fois par seconde coûterait trop. L'image n'est refaite que
 * lorsque la vue sort de ses bords ou que le zoom a nettement changé.
 */
type CacheSol = { decor: Decor; echelle: number; petits: boolean; x0: number; y0: number; x1: number; y1: number; toile: HTMLCanvasElement };
let cache: CacheSol | null = null;
const PETITS = new Set(['touffe', 'fleur', 'caillou', 'champignon', 'trefle', 'roseau']);

/** Vrai si les petits éléments sont peints avec le sol : il ne faut alors pas les redessiner. */
export const petitsDansLeSol = (cam: Camera): boolean => cam.e < 26;

const solEnCache = (d: Decor, cam: Camera, pixels: number, stable: boolean): CacheSol => {
  const demiL = cam.l / 2 / cam.e;
  const demiH = cam.h / 2 / cam.e / APLAT;
  const petits = petitsDansLeSol(cam);
  // Très net n'est pas utile pour de grands aplats : au-delà de 90 points par case, on peint un peu moins fin.
  const voulue = Math.min(cam.e * pixels, 80 + (cam.e * pixels - 80) * 0.35);
  if (cache && cache.decor === d && cache.petits === petits
    && Math.max(d.x0, cam.x - demiL) >= cache.x0 && Math.min(d.x0 + d.nx, cam.x + demiL) <= cache.x1
    && Math.max(d.y0, cam.y - demiH) >= cache.y0 && Math.min(d.y0 + d.ny, cam.y + demiH) <= cache.y1
    && Math.abs(voulue / cache.echelle - 1) < (stable ? 0.04 : 0.3)) return cache;
  const mx = Math.max(4, demiL * 0.5);
  const my = Math.max(4.5, demiH * 0.3);
  const x0 = Math.max(d.x0, Math.floor(cam.x - demiL - mx));
  const y0 = Math.max(d.y0, Math.floor(cam.y - demiH - my));
  const x1 = Math.min(d.x0 + d.nx, Math.ceil(cam.x + demiL + mx));
  const y1 = Math.min(d.y0 + d.ny, Math.ceil(cam.y + demiH + my));
  const toile = cache?.toile ?? document.createElement('canvas');
  toile.width = Math.ceil((x1 - x0) * voulue);
  toile.height = Math.ceil((y1 - y0) * APLAT * voulue);
  const c = toile.getContext('2d')!;
  c.setTransform(voulue, 0, 0, voulue, -x0 * voulue, -y0 * APLAT * voulue);
  facettes(c, d, Math.max(0, x0 - d.x0 - 1), Math.min(d.nx - 1, x1 - d.x0), Math.max(0, y0 - d.y0 - 1), Math.min(d.ny - 1, y1 - d.y0), 1.2 / voulue);
  if (petits) for (const e of d.elements) if (PETITS.has(e.genre)) dessinerElement(c, e, 0);
  cache = { decor: d, echelle: voulue, petits, x0, y0, x1, y1, toile };
  return cache;
};

/** Le sol et l'eau : la couche du fond. Le contexte est en unités du monde ; « pixels » est le rapport d'écran. */
export const dessinerSol = (c: Ctx, d: Decor, cam: Camera, t: number, lum: number, pixels = 1, stable = true): void => {
  const demiL = cam.l / 2 / cam.e + 1.5;
  const demiH = cam.h / 2 / cam.e / APLAT + 1.5;
  const k = solEnCache(d, cam, pixels, stable);
  c.drawImage(k.toile, k.x0, k.y0 * APLAT, k.x1 - k.x0, (k.y1 - k.y0) * APLAT);
  // L'eau : une rive claire, puis des facettes qui miroitent.
  for (const e of d.eaux) {
    const l = e.lieu;
    if (Math.abs(l.pos.x - cam.x) > demiL + l.rayon + 1 || Math.abs(l.pos.y - cam.y) > demiH + l.rayon + 1) continue;
    if (!e.profonde || true) poly(c, e.rive.flat(), e.profonde ? 'rgba(60,84,74,0.55)' : 'rgba(240,228,186,0.75)');
    const fond: RVB = e.profonde ? hex('#1f5f86') : hex('#4fb4cf');
    const clair: RVB = e.profonde ? hex('#3a86ad') : hex('#8fdcea');
    const cx = l.pos.x;
    const cy = l.pos.y * APLAT;
    const n = e.bord.length;
    for (let i = 0; i < n; i++) {
      const a = e.bord[i]!;
      const b = e.bord[(i + 1) % n]!;
      const onde = 0.5 + 0.5 * Math.sin(t * 0.0011 + e.phases[i]!);
      const ma: [number, number] = [cx + (a[0] - cx) * 0.52, cy + (a[1] - cy) * 0.52];
      const mb: [number, number] = [cx + (b[0] - cx) * 0.52, cy + (b[1] - cy) * 0.52];
      poly(c, [a[0], a[1], b[0], b[1], mb[0], mb[1], ma[0], ma[1]], rvb(mel(fond, clair, 0.55 + 0.4 * onde)));
      const onde2 = 0.5 + 0.5 * Math.sin(t * 0.0008 + e.phases[(i + 3) % n]! * 1.7);
      poly(c, [ma[0], ma[1], mb[0], mb[1], cx, cy], rvb(mel(fond, clair, e.profonde ? 0.05 + 0.25 * onde2 : 0.25 + 0.35 * onde2)));
    }
    // Reflets : de petits éclats blancs qui glissent.
    if (lum > 0.2) {
      c.fillStyle = `rgba(255,255,255,${0.5 * lum})`;
      for (let i = 0; i < Math.round(l.rayon * 3); i++) {
        const a = h2(i, Math.round(cx * 3), 30) * 6.28 + t * 0.00005 * (i % 2 ? 1 : -1);
        const r = l.rayon * (0.2 + 0.6 * h2(i, 7, 31));
        const scint = Math.sin(t * 0.002 + i * 2.1);
        if (scint < 0.2) continue;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * APLAT;
        const g = 0.09 * scint;
        poly(c, [x - g * 1.8, y, x, y - g * 0.5, x + g * 1.8, y, x, y + g * 0.5], c.fillStyle as string);
      }
    }
  }
};

/** Taches de lumière qui glissent lentement : le soleil à travers les feuilles. Une seule image, recopiée. */
let tache: HTMLCanvasElement | null = null;
export const dessinerTaches = (c: Ctx, cam: Camera, t: number, lum: number): void => {
  if (lum < 0.15) return;
  if (!tache) {
    tache = document.createElement('canvas');
    tache.width = tache.height = 96;
    const k = tache.getContext('2d')!;
    const g = k.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, 'rgba(255,248,190,0.55)');
    g.addColorStop(1, 'rgba(255,248,190,0)');
    k.fillStyle = g;
    k.fillRect(0, 0, 96, 96);
  }
  c.globalAlpha = 0.34 * lum;
  for (let i = 0; i < 16; i++) {
    const x = h2(i, 1, 40) * 44 - 2 + Math.sin(t * 0.00007 + i) * 1.2;
    const y = h2(i, 2, 40) * 32 - 2 + Math.cos(t * 0.00006 + i * 1.7) * 0.8;
    const r = 1.8 + h2(i, 3, 40) * 2.6;
    if (Math.abs(x - cam.x) > cam.l / 2 / cam.e + r || Math.abs(y - cam.y) > cam.h / 2 / cam.e / APLAT + r) continue;
    c.drawImage(tache, x - r, (y - r) * APLAT, r * 2, r * 2 * APLAT);
  }
  c.globalAlpha = 1;
};

export const ombre = (c: Ctx, x: number, y: number, rx: number, force = 0.28): void => {
  c.fillStyle = `rgba(20,36,24,${force})`;
  c.beginPath();
  c.ellipse(x, y * APLAT, rx, rx * 0.42, 0, 0, 6.3);
  c.fill();
};

/** Un petit élément du décor, posé au sol. */
export const dessinerElement = (c: Ctx, e: Element, t: number): void => {
  const x = e.x;
  const y = e.y * APLAT;
  const g = e.g;
  const vent = Math.sin(t * 0.0013 + e.x * 0.9 + e.y * 0.6) * 0.05;
  switch (e.genre) {
    case 'touffe': {
      const vert = e.t < 0.5 ? '#4f9440' : '#77b548';
      const clair = e.t < 0.5 ? '#86c452' : '#a9d862';
      for (let i = -1; i <= 1; i++) {
        const h = (0.26 + 0.12 * h2(i, Math.round(e.x * 9), 50)) * g;
        const bx = x + i * 0.08 * g;
        const px = bx + i * 0.09 * g + vent * h * 4;
        poly(c, [bx - 0.045 * g, y, bx + 0.045 * g, y, px, y - h], i === 0 ? clair : vert);
      }
      break;
    }
    case 'roseau': {
      for (let i = 0; i < 3; i++) {
        const h = (0.55 + 0.25 * h2(i, Math.round(e.x * 9), 51)) * g;
        const bx = x + (i - 1) * 0.1 * g;
        const px = bx + vent * h * 3;
        poly(c, [bx - 0.03, y, bx + 0.03, y, px, y - h], i === 1 ? '#8fc060' : '#5c9a4a');
        if (i === 1) poly(c, [px - 0.035, y - h * 0.98, px + 0.035, y - h * 0.98, px + 0.03, y - h * 0.72, px - 0.03, y - h * 0.72], '#8a5a34');
      }
      break;
    }
    case 'fleur': {
      const h = 0.3 * g;
      const px = x + vent * h * 3;
      const teintes = [['#f6d04a', '#fff3b0'], ['#f29ac0', '#ffd6e6'], ['#f5f3ea', '#f6d04a'], ['#b79af0', '#e6dbff']][Math.floor(e.t * 4)]!;
      c.strokeStyle = '#4f9440';
      c.lineWidth = 0.03;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(px, y - h);
      c.stroke();
      const r = 0.085 * g;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.28 + e.t * 3;
        poly(c, [px, y - h, px + Math.cos(a - 0.5) * r, y - h + Math.sin(a - 0.5) * r * 0.7, px + Math.cos(a) * r * 1.35, y - h + Math.sin(a) * r * 0.95, px + Math.cos(a + 0.5) * r, y - h + Math.sin(a + 0.5) * r * 0.7], teintes[0]!);
      }
      c.fillStyle = teintes[1]!;
      c.beginPath();
      c.arc(px, y - h, r * 0.42, 0, 6.3);
      c.fill();
      break;
    }
    case 'caillou': {
      const r = 0.13 * g;
      poly(c, [x - r, y, x - r * 0.6, y - r * 0.8, x + r * 0.3, y - r, x + r, y - r * 0.3, x + r * 0.8, y + r * 0.1], '#a7a79c');
      poly(c, [x - r * 0.6, y - r * 0.8, x + r * 0.3, y - r, x + r * 0.1, y - r * 0.3, x - r * 0.5, y - r * 0.25], '#cfd0c4');
      break;
    }
    case 'champignon': {
      const h = 0.2 * g;
      poly(c, [x - 0.03 * g, y, x + 0.03 * g, y, x + 0.025 * g, y - h, x - 0.025 * g, y - h], '#f0e7d2');
      const rouge = e.t < 0.5;
      poly(c, [x - 0.12 * g, y - h, x - 0.07 * g, y - h - 0.09 * g, x + 0.05 * g, y - h - 0.1 * g, x + 0.12 * g, y - h], rouge ? '#d9553b' : '#c98d4f');
      poly(c, [x - 0.07 * g, y - h - 0.09 * g, x + 0.05 * g, y - h - 0.1 * g, x + 0.02 * g, y - h - 0.03 * g, x - 0.06 * g, y - h - 0.03 * g], rouge ? '#ef7a5c' : '#e0ab6d');
      break;
    }
    case 'trefle': {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * 6.28 + e.t * 2;
        c.fillStyle = i ? '#5fa648' : '#7dc257';
        c.beginPath();
        c.ellipse(x + Math.cos(a) * 0.07 * g, y - 0.02 + Math.sin(a) * 0.04 * g, 0.07 * g, 0.045 * g, a, 0, 6.3);
        c.fill();
      }
      break;
    }
    case 'fougere': {
      for (let i = -2; i <= 2; i++) {
        const a = -1.57 + i * 0.42 + vent * 2;
        const h = (0.9 - Math.abs(i) * 0.12) * g;
        const px = x + Math.cos(a) * h;
        const py = y + Math.sin(a) * h * 0.9;
        const nx = -Math.sin(a) * 0.13 * g;
        const ny = Math.cos(a) * 0.13 * g;
        poly(c, [x, y, x + Math.cos(a) * h * 0.5 + nx, y + Math.sin(a) * h * 0.45 + ny, px, py], i % 2 ? '#2f6b3a' : '#3f8446');
        poly(c, [x, y, x + Math.cos(a) * h * 0.5 - nx, y + Math.sin(a) * h * 0.45 - ny, px, py], i % 2 ? '#3f8446' : '#57a052');
      }
      break;
    }
    case 'rocher': {
      const r = g;
      ombre(c, x + r * 0.15, e.y + 0.1, r * 1.05, 0.3);
      poly(c, [x - r, y, x - r * 0.75, y - r * 0.85, x - r * 0.1, y - r * 1.25, x + r * 0.7, y - r * 0.9, x + r, y - r * 0.1, x + r * 0.6, y + r * 0.15, x - r * 0.6, y + r * 0.15], '#7d8683');
      poly(c, [x - r * 0.75, y - r * 0.85, x - r * 0.1, y - r * 1.25, x + r * 0.05, y - r * 0.55, x - r * 0.55, y - r * 0.35], '#b4bcb4');
      poly(c, [x - r * 0.1, y - r * 1.25, x + r * 0.7, y - r * 0.9, x + r * 0.45, y - r * 0.35, x + r * 0.05, y - r * 0.55], '#98a19c');
      poly(c, [x - r, y, x - r * 0.75, y - r * 0.85, x - r * 0.55, y - r * 0.35, x - r * 0.6, y + r * 0.15], '#8f9893');
      poly(c, [x + r * 0.7, y - r * 0.9, x + r, y - r * 0.1, x + r * 0.6, y + r * 0.15, x + r * 0.45, y - r * 0.35], '#5f6a68');
      poly(c, [x - r * 0.5, y - r * 0.95, x - r * 0.15, y - r * 1.2, x + r * 0.25, y - r * 1.02, x - r * 0.1, y - r * 0.85], '#5d9a52');
      break;
    }
    case 'grandefeuille': {
      for (let i = -1; i <= 1; i++) {
        const a = -1.57 + i * 0.75 + vent * 1.2;
        const h = g * (1 - Math.abs(i) * 0.15);
        const px = x + Math.cos(a) * h * 1.5;
        const py = y + Math.sin(a) * h * 0.95;
        const nx = -Math.sin(a) * h * 0.42;
        const ny = Math.cos(a) * h * 0.3;
        const mx = x + Math.cos(a) * h * 0.75;
        const my = y + Math.sin(a) * h * 0.5;
        poly(c, [x, y, mx + nx, my + ny, px, py], '#2c6a3b');
        poly(c, [x, y, mx - nx, my - ny, px, py], '#3d8748');
        c.strokeStyle = '#6bb061';
        c.lineWidth = 0.04;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(px, py);
        c.stroke();
      }
      break;
    }
    case 'tronc': {
      const r = g;
      ombre(c, x + r * 0.3, e.y + 0.2, r * 1.5, 0.35);
      // Racines.
      for (let i = 0; i < 5; i++) {
        const a = 0.25 + (i / 4) * 2.64;
        const lx = x + Math.cos(a) * r * 1.9;
        const ly = y + Math.sin(a) * r * 1.9 * APLAT;
        poly(c, [x + Math.cos(a - 0.3) * r * 0.9, y + Math.sin(a - 0.3) * r * 0.5, lx, ly, x + Math.cos(a + 0.3) * r * 0.9, y + Math.sin(a + 0.3) * r * 0.5, x + Math.cos(a) * r * 0.6, y - r * 1.1], i % 2 ? '#5a4030' : '#6b4d39');
      }
      // Fût à pans, qui monte hors du cadre.
      const pans = ['#4a3427', '#5f4534', '#7a5a42', '#8c694c', '#6b4d39', '#4f382a'];
      const haut = 30;
      for (let i = 0; i < 6; i++) {
        const xa = x - r + (i / 6) * 2 * r;
        const xb = x - r + ((i + 1) / 6) * 2 * r;
        const ya = y + Math.sin((i / 6) * Math.PI) * r * 0.5;
        const yb = y + Math.sin(((i + 1) / 6) * Math.PI) * r * 0.5;
        poly(c, [xa, ya, xb, yb, xb * 0.97 + x * 0.03, yb - haut, xa * 0.97 + x * 0.03, ya - haut], pans[i]!);
      }
      // Mousse au pied, en petites plaques.
      for (let i = 0; i < 4; i++) {
        const mx = x - r * 0.85 + i * r * 0.55;
        const my = y + Math.sin(((i + 0.5) / 4) * Math.PI) * r * 0.5 - 0.05;
        poly(c, [mx - r * 0.24, my, mx - r * 0.08, my - r * (0.3 + 0.15 * h2(i, Math.round(x), 63)), mx + r * 0.2, my - r * 0.12, mx + r * 0.26, my + 0.04], i % 2 ? '#4c8f4d' : '#3d7a45');
      }
      break;
    }
  }
};

/** Le nid : un creux de brindilles tressées, garni de feuilles. */
export const dessinerNid = (c: Ctx, l: Lieu, devant: boolean): void => {
  const x = l.pos.x;
  const y = l.pos.y * APLAT;
  const r = l.rayon;
  if (!devant) {
    ombre(c, x, l.pos.y + 0.15, r * 1.25, 0.3);
    c.fillStyle = '#6e4f33';
    c.beginPath();
    c.ellipse(x, y, r * 1.12, r * 1.12 * APLAT, 0, 0, 6.3);
    c.fill();
    c.fillStyle = '#c9a56b';
    c.beginPath();
    c.ellipse(x, y + 0.03, r * 0.86, r * 0.86 * APLAT, 0, 0, 6.3);
    c.fill();
    // Garniture de feuilles et de duvet.
    for (let i = 0; i < 9; i++) {
      const a = h2(i, 3, 60) * 6.28;
      const d = h2(i, 4, 60) * r * 0.6;
      const fx = x + Math.cos(a) * d;
      const fy = y + Math.sin(a) * d * APLAT;
      c.fillStyle = i % 3 === 0 ? '#e6d6ad' : i % 3 === 1 ? '#9ec46a' : '#d8bc85';
      c.beginPath();
      c.ellipse(fx, fy, 0.3, 0.14, a, 0, 6.3);
      c.fill();
    }
  }
  // Les feuilles qu'on y a posées : un coussin vert qui déborde un peu.
  if (!devant) {
    for (let i = 0; i < (l.garni ?? 0) * 3; i++) {
      const a = h2(i, 7, 62) * 6.28;
      const d = (0.25 + h2(i, 8, 62) * 0.6) * r;
      c.fillStyle = i % 3 === 0 ? '#7fbf52' : i % 3 === 1 ? '#5fa648' : '#a5d46e';
      c.beginPath();
      c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * APLAT - 0.04, 0.36, 0.17, a, 0, 6.3);
      c.fill();
    }
  }
  // Bord tressé : l'arrière se dessine avant elle, l'avant après.
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28;
    if ((Math.sin(a) > 0.08) !== devant) continue;
    const bx = x + Math.cos(a) * r * 1.04;
    const by = y + Math.sin(a) * r * 1.04 * APLAT;
    const h = 0.3 + 0.12 * h2(i, 1, 61);
    const l1 = 0.42;
    const tx = -Math.sin(a) * l1;
    const ty = Math.cos(a) * l1 * APLAT;
    poly(c, [bx - tx, by - ty, bx + tx, by + ty, bx + tx * 0.9, by + ty * 0.9 - h, bx - tx * 0.9, by - ty * 0.9 - h], ['#8a623c', '#a67a4c', '#74512f', '#b98a58'][i % 4]!);
    c.strokeStyle = 'rgba(60,40,22,0.5)';
    c.lineWidth = 0.035;
    c.beginPath();
    c.moveTo(bx - tx, by - ty - h * 0.5);
    c.lineTo(bx + tx, by + ty - h * 0.35);
    c.stroke();
  }
};

/** Le buisson à fruits : des masses de feuilles à facettes. */
export const dessinerBuisson = (c: Ctx, l: Lieu, t: number, secousse = 0): void => {
  const x = l.pos.x + Math.sin(t * 0.07) * 0.07 * secousse;
  const y = l.pos.y * APLAT;
  const r = l.rayon;
  ombre(c, x + 0.2, l.pos.y + 0.25, r * 1.2, 0.32);
  const masses: [number, number, number][] = [[-0.75, -0.55, 0.75], [0.7, -0.6, 0.8], [0, -1.15, 0.95], [-0.35, -0.2, 0.7], [0.45, -0.15, 0.65]];
  masses.forEach(([mx, my, mr], k) => {
    const cx = x + mx * r * 0.8 + Math.sin(t * 0.001 + k) * 0.02;
    const cy = y + my * r * 0.8;
    const rr = mr * r * 0.72;
    const pts: [number, number][] = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.28 + k;
      const d = rr * (0.85 + 0.25 * h2(i, k, 62));
      pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.82]);
    }
    for (let i = 0; i < 7; i++) {
      const a = pts[i]!;
      const b = pts[(i + 1) % 7]!;
      const haut = (a[1] + b[1]) / 2 < cy;
      const gauche = (a[0] + b[0]) / 2 < cx;
      poly(c, [cx, cy, a[0], a[1], b[0], b[1]], haut ? (gauche ? '#7cc05a' : '#5fa64d') : gauche ? '#4b8f45' : '#33703a');
    }
  });
  // Les fruits encore accrochés : on les voit, mais ils sont hors d'atteinte.
  const places: [number, number][] = [[-0.55, -1.0], [0.6, -1.15], [0.05, -1.75], [-0.1, -0.75]];
  for (let k = 0; k < Math.min(4, l.fruits ?? 0); k++) {
    const fx = x + places[k]![0] * r * 0.8;
    const fy = y + places[k]![1] * r * 0.8 + Math.sin(t * 0.09 + k) * 0.04 * secousse;
    c.strokeStyle = '#3d6b34';
    c.lineWidth = 0.03;
    c.beginPath();
    c.moveTo(fx, fy - 0.22);
    c.lineTo(fx, fy - 0.1);
    c.stroke();
    poly(c, [fx - 0.15, fy, fx - 0.08, fy - 0.14, fx + 0.08, fy - 0.14, fx + 0.15, fy, fx + 0.08, fy + 0.13, fx - 0.08, fy + 0.13], '#d9483a');
    poly(c, [fx - 0.15, fy, fx - 0.08, fy - 0.14, fx + 0.08, fy - 0.14, fx, fy - 0.02], '#f58a5a');
    poly(c, [fx - 0.09, fy - 0.07, fx - 0.04, fy - 0.11, fx - 0.02, fy - 0.04], '#ffd9b8');
  }
};

/** La source : quelques pierres et un filet d'eau. */
export const dessinerSource = (c: Ctx, l: Lieu, t: number): void => {
  const x = l.pos.x - l.rayon * 0.2;
  const y = (l.pos.y - l.rayon * 0.9) * APLAT;
  poly(c, [x - 0.7, y + 0.1, x - 0.5, y - 0.65, x + 0.05, y - 0.95, x + 0.6, y - 0.55, x + 0.75, y + 0.12], '#8b938f');
  poly(c, [x - 0.5, y - 0.65, x + 0.05, y - 0.95, x + 0.1, y - 0.4, x - 0.35, y - 0.25], '#bcc4bc');
  poly(c, [x + 0.05, y - 0.95, x + 0.6, y - 0.55, x + 0.4, y - 0.2, x + 0.1, y - 0.4], '#a2aaa5');
  poly(c, [x - 0.35, y - 0.9, x - 0.05, y - 1.02, x + 0.2, y - 0.9, x - 0.1, y - 0.78], '#5d9a52');
  const glisse = (t * 0.004) % 1;
  c.strokeStyle = 'rgba(190,240,250,0.9)';
  c.lineWidth = 0.09;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x + 0.08, y - 0.38);
  c.quadraticCurveTo(x + 0.2, y - 0.1, x + 0.22, y + 0.28);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.85)';
  c.beginPath();
  c.arc(x + 0.12 + glisse * 0.1, y - 0.3 + glisse * 0.55, 0.045, 0, 6.3);
  c.fill();
};

/** Voile de l'heure : chaud à l'aube et au crépuscule, bleu profond la nuit. */
export const voileDuJour = (c: Ctx, l: number, h: number, lum: number, heure: number): void => {
  const nuit = 1 - lum;
  if (nuit > 0.02) {
    c.save();
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = rvb(mel([255, 255, 255], [58, 74, 138], borne(nuit * 1.05)));
    c.fillRect(0, 0, l, h);
    c.restore();
  }
  const dore = borne(1 - Math.abs(lum - 0.45) / 0.45) * (heure < 12 ? 0.16 : 0.26);
  if (dore > 0.01) {
    c.save();
    c.globalCompositeOperation = 'soft-light';
    c.fillStyle = heure < 12 ? `rgba(255,214,170,${dore})` : `rgba(255,150,80,${dore})`;
    c.fillRect(0, 0, l, h);
    c.restore();
  }
};
