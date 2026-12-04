import type { Vec2 } from '../../sim/types';

/**
 * Carte mentale : trouver un chemin qui contourne ce qu'elle a appris à éviter.
 * Recherche A* sur une grille d'une case. Un endroit craint n'est pas un mur : il coûte cher,
 * et elle le traverse quand même si c'est là qu'elle va ou s'il n'y a pas d'autre passage.
 */
export type Evite = { pos: Vec2; rayon: number; /** Surcoût par case à l'intérieur. */ dedans: number; /** Surcoût par case sur le bord. */ bord: number };

const L = 40;
const H = 28;
const N = L * H;
const cout = new Float32Array(N);
const g = new Float32Array(N);
const parent = new Int16Array(N);
const clos = new Uint8Array(N);
const tas: number[] = [];
const cle = new Float32Array(N);

const pousser = (i: number): void => {
  tas.push(i);
  let k = tas.length - 1;
  while (k > 0) {
    const p = (k - 1) >> 1;
    if (cle[tas[p]!]! <= cle[tas[k]!]!) break;
    [tas[p], tas[k]] = [tas[k]!, tas[p]!];
    k = p;
  }
};

const tirer = (): number => {
  const haut = tas[0]!;
  const dernier = tas.pop()!;
  if (tas.length) {
    tas[0] = dernier;
    let k = 0;
    for (;;) {
      const a = 2 * k + 1;
      const b = a + 1;
      let m = k;
      if (a < tas.length && cle[tas[a]!]! < cle[tas[m]!]!) m = a;
      if (b < tas.length && cle[tas[b]!]! < cle[tas[m]!]!) m = b;
      if (m === k) break;
      [tas[m], tas[k]] = [tas[k]!, tas[m]!];
      k = m;
    }
  }
  return haut;
};

const caseDe = (p: Vec2): number => Math.min(L - 1, Math.max(0, Math.floor(p.x))) + L * Math.min(H - 1, Math.max(0, Math.floor(p.y)));

/** Distance d'un point au segment [a, b]. */
const auSegment = (p: Vec2, a: Vec2, b: Vec2): number => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
};

/** Points de passage de « de » à « vers ». Le dernier est toujours la destination. */
export const tracer = (de: Vec2, vers: Vec2, evites: Evite[]): Vec2[] => {
  // La ligne droite ne frôle rien de craint : inutile de chercher.
  const genants = evites.filter((z) => auSegment(z.pos, de, vers) < z.rayon + 0.9);
  if (!genants.length) return [{ ...vers }];

  cout.fill(1);
  for (const z of evites) {
    const r = z.rayon + 0.9;
    for (let y = Math.max(0, Math.floor(z.pos.y - r)); y <= Math.min(H - 1, Math.ceil(z.pos.y + r)); y++) {
      for (let x = Math.max(0, Math.floor(z.pos.x - r)); x <= Math.min(L - 1, Math.ceil(z.pos.x + r)); x++) {
        const d = Math.hypot(x + 0.5 - z.pos.x, y + 0.5 - z.pos.y);
        if (d < z.rayon + 0.3) cout[x + L * y] = cout[x + L * y]! + z.dedans;
        else if (d < r) cout[x + L * y] = cout[x + L * y]! + z.bord;
      }
    }
  }
  const depart = caseDe(de);
  const but = caseDe(vers);
  if (depart === but) return [{ ...vers }];
  g.fill(Infinity);
  clos.fill(0);
  tas.length = 0;
  const bx = but % L;
  const by = (but - bx) / L;
  g[depart] = 0;
  cle[depart] = 0;
  parent[depart] = -1;
  pousser(depart);
  while (tas.length) {
    const c = tirer();
    if (c === but) break;
    if (clos[c]) continue;
    clos[c] = 1;
    const cx = c % L;
    const cy = (c - cx) / L;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= L || y >= H) continue;
        const v = x + L * y;
        if (clos[v]) continue;
        const pas = (dx && dy ? 1.4142 : 1) * cout[v]!;
        const note = g[c]! + pas;
        if (note < g[v]!) {
          g[v] = note;
          parent[v] = c;
          const ex = Math.abs(x - bx);
          const ey = Math.abs(y - by);
          cle[v] = note + Math.max(ex, ey) + 0.4142 * Math.min(ex, ey);
          pousser(v);
        }
      }
    }
  }
  if (g[but] === Infinity) return [{ ...vers }];
  const points: Vec2[] = [{ ...vers }];
  for (let c = parent[but]!; c >= 0 && c !== depart; c = parent[c]!) points.push({ x: (c % L) + 0.5, y: Math.floor(c / L) + 0.5 });
  points.reverse();
  // Lissage : on saute les points qu'une ligne droite sans surcoût permet d'éviter.
  const lisse: Vec2[] = [];
  let ici = de;
  let i = 0;
  while (i < points.length) {
    let j = points.length - 1;
    for (; j > i; j--) {
      const cible = points[j]!;
      if (!evites.some((z) => auSegment(z.pos, ici, cible) < z.rayon + 0.9 && (z.dedans > 0 || z.bord > 0) && !(Math.hypot(cible.x - z.pos.x, cible.y - z.pos.y) < z.rayon + 0.9 && j === points.length - 1 && auSegment(z.pos, ici, cible) >= Math.min(z.rayon, Math.hypot(cible.x - z.pos.x, cible.y - z.pos.y) - 0.05)))) break;
    }
    lisse.push(points[j]!);
    ici = points[j]!;
    i = j + 1;
  }
  return lisse;
};
