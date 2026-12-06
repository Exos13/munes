import type { Corps, Decision, Emotions, Objet, Vec2 } from '../sim/types';
import { APLAT, h2, ombre, poly, rvb } from './decor';

/**
 * Les acteurs de la scène : la Müne et son jeu d'acteur, les objets, la main.
 * Tout le mouvement d'ici est de l'affichage : respiration, clignements, antennes à ressort,
 * manies au repos, pas, gestes, expressions. Il lit l'état de la simulation et ne le change jamais.
 */
type Ctx = CanvasRenderingContext2D;
export type RVB = [number, number, number];
const borne = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
const mel = (a: number, b: number, t: number): number => a + (b - a) * t;
const melC = (a: RVB, b: RVB, t: number): RVB => [mel(a[0], b[0], t), mel(a[1], b[1], t), mel(a[2], b[2], t)];
const doux = (t: number): number => t * t * (3 - 2 * t);
/** Cloche : 0 → 1 → 0 sur la durée d'un geste. */
const cloche = (t: number): number => Math.sin(Math.PI * borne(t));

export type Lueur = { x: number; y: number; r: number; couleur: string };
type Ressort = { x: number; y: number; vx: number; vy: number };

/** État d'affichage d'une Müne, d'une image à l'autre. */
export type Vue = {
  /** Sa robe et la couleur de ses pompons, tirées de son âme : on la reconnaît de loin. */
  robe?: RVB;
  pompon?: RVB;
  x: number; y: number;
  face: number; fond: number;
  cycle: number; allure: number;
  antennes: [Ressort, Ressort];
  clin: number;
  emo: Emotions;
  frappe: number;
  assise: number;
  immobile: number;
  manie: { genre: number; debut: number; duree: number } | null;
  prochaineManie: number;
  bulle: { signe: string; jusqua: number } | null;
  dernierT: number;
  sursaut: number;
  raison: string;
  peurAvant: number;
  /** Phase du souffle suivie d'une image à l'autre, et dernier battement d'agitation vu. */
  souffle: number;
  battement: number;
  /** Hésitation et surprise lissées, de 0 à 1. */
  hesite: number;
  etonne: number;
  /** Regard lissé : les yeux glissent d'une chose à l'autre au lieu de sauter. */
  rx: number;
  ry: number;
};

export const nouvelleVue = (c: Corps, t: number): Vue => ({
  x: c.pos.x, y: c.pos.y, face: 1, fond: 0.5, cycle: 0, allure: 0,
  antennes: [{ x: 0, y: 0, vx: 0, vy: 0 }, { x: 0, y: 0, vx: 0, vy: 0 }],
  clin: t + 1500, emo: { joie: 0, peur: 0, colere: 0, tristesse: 0, ennui: 0, anxiete: 0 },
  frappe: -1e9, assise: 0, immobile: 0, manie: null, prochaineManie: t + 2500, bulle: null, dernierT: t, sursaut: -1e9, raison: '', peurAvant: 0,
  souffle: 0, battement: -1, hesite: 0, etonne: 0, rx: 0, ry: 0,
});

const CREME: RVB = [246, 233, 200];
/** Taille dessinée selon l'âge. */
export const TAILLE: Record<string, number> = { bebe: 0.8, jeune: 1.25, adulte: 1.42, age: 1.36 };
const ORANGE: RVB = [242, 138, 58];
const OMBRE_CHAUDE: RVB = [205, 172, 124];
/** Ton d'une facette : vers une ombre chaude quand elle se détourne de la lumière, vers le blanc sinon. */
const ton = (teinte: RVB, k: number): string => rvb(k < 1 ? melC(teinte, OMBRE_CHAUDE, Math.min(1, (1 - k) * 2.6)) : melC(teinte, [255, 253, 244], Math.min(1, (k - 1) * 4)));

export type Scene = {
  /** Position de la main dans le monde, si elle est là. */
  main: Vec2 | null;
  t: number;
  lum: number;
  /** Position visée par son regard, dans le monde, si elle regarde quelque chose. */
  regard: Vec2 | null;
  /** L'autre chose qu'elle envisage quand elle hésite, dans le monde. */
  rival: Vec2 | null;
  /** Elle lève les yeux vers le joueur, hors de la clairière. */
  versToi?: boolean;
  porte: Objet | null;
  dansLEau: number;
  secousses: Map<string, number>;
  lueurs: Lueur[];
};

/** Dessine une Müne. Le contexte est en unités du monde. */
export const dessinerMune = (c: Ctx, corps: Corps, d: Decision | undefined, v: Vue, cible: Vec2, sc: Scene): void => {
  const t = sc.t;
  const dt = Math.min(0.05, Math.max(0.001, (t - v.dernierT) / 1000));
  v.dernierT = t;
  const taille = TAILLE[corps.stade] ?? 1.25;
  const raison = d?.raison ?? '';
  const geste = d?.geste ?? 'attendre';
  const dort = corps.endormie;

  // Position lissée, allure, direction.
  const dx = cible.x - v.x;
  const dy = cible.y - v.y;
  const fait = Math.hypot(dx, dy);
  v.x = cible.x;
  v.y = cible.y;
  const vitesse = fait / dt;
  v.allure += (Math.min(vitesse, 4) - v.allure) * Math.min(1, dt * 8);
  const marche = borne(v.allure / 1.0);
  // Trois allures : flâner, marcher, courir. La foulée s'allonge quand elle court.
  const course = borne((v.allure - 2.3) / 0.8);
  const flane = marche * borne((1.5 - v.allure) / 0.6);
  v.cycle += fait * 5.2 * (1 - 0.22 * course);
  const eveil = d?.eveil ?? 0.5;
  const confiance = d?.confiance ?? 1;
  // Immobile, le corps se tourne plus lentement que les yeux : on voit le regard partir d'abord.
  const tourne = marche > 0.15 ? 7 : 2.8;
  v.face += (Math.cos(corps.orientation) - v.face) * Math.min(1, dt * tourne);
  v.fond += (Math.sin(corps.orientation) - v.fond) * Math.min(1, dt * tourne);
  if (marche > 0.15 || dort) { v.immobile = 0; v.manie = null; } else v.immobile += dt;

  // Émotions lissées.
  const cibleEmo = d?.emotions;
  for (const k of Object.keys(v.emo) as (keyof Emotions)[]) v.emo[k] += ((cibleEmo?.[k] ?? 0) - v.emo[k]) * Math.min(1, dt * 3);
  const { joie, peur, colere, tristesse, ennui, anxiete } = v.emo;
  // Sursaut : quand la peur bondit, ou quand le cerveau le dit.
  const peurVraie = cibleEmo?.peur ?? 0;
  if (raison === 'sursaute' && v.raison !== 'sursaute') v.sursaut = t;
  if (peurVraie - v.peurAvant > 0.12) v.sursaut = t;
  v.peurAvant = peurVraie;
  v.raison = raison;
  // Aux aguets : un bruit, la main qui arrive. Sur le départ : elle regarde où elle va avant d'y aller.
  const auxAguets = raison === 'dresse les antennes' || raison === 'regarde la main' || raison === 'remarque quelque chose' || raison === 'te remarque' || raison === 'te regarde faire' || raison === 'te regarde' || raison === 'se réveille' ? 1 : 0;
  // Ce qu'elle fait pour le joueur : lui faire fête, sautiller près de sa main, la renifler, réclamer ce qu'il lui a pris.
  const fete = raison === 'te fait fête' ? 1 : 0;
  const sautille = raison === 'sautille' ? 1 : 0;
  const renifle = raison === 'renifle la main' ? 1 : 0;
  const reclame = raison === 'réclame' ? 1 : 0;
  // Hésitation : deux envies se disputent la place. Surprise : ce qui arrive contredit ce qu'elle attendait.
  v.hesite += ((raison === 'hésite' ? borne(((d?.tension ?? 0) - 0.3) * 2.2) : 0) - v.hesite) * Math.min(1, dt * 5);
  v.etonne += ((d?.surprise ?? 0) - v.etonne) * Math.min(1, dt * (d?.surprise ? 14 : 4));
  const hesite = v.hesite;
  const etonne = v.etonne;
  // De quel côté est l'autre chose qu'elle envisage.
  const coteRival = sc.rival ? Math.sign(sc.rival.x - v.x) || 1 : -(Math.sign(v.face) || 1);
  const surLeDepart = geste === 'attendre' && !!d?.vers && /^(va |explore|flâne|rentre|s’approche|rejoint|vient|s’éloigne)/.test(raison) ? 1 : 0;
  const recule = raison === 's’écarte de la main' ? 1 : 0;
  // La main près d'elle : selon sa confiance, elle se tasse ou se penche vers elle.
  const mainPres = sc.main && !dort ? borne(1.4 - Math.hypot(sc.main.x - v.x, sc.main.y - v.y) / 3) : 0;
  const crainte = mainPres * borne((0.5 - confiance) * 2.5);
  const elanVersMain = mainPres * borne((confiance - 0.55) * 2.5);
  const coteMain = sc.main ? Math.sign(sc.main.x - v.x) || 1 : 1;
  const caressee = corps.caresse > 0 && confiance >= 0.3 ? 1 : 0;
  const froid = borne((corps.besoins.chaleur - 0.45) * 2.2);
  const lasse = corps.besoins.sommeil;

  // Elle s'assoit quand le repos dure, et se relève dès qu'elle fait autre chose.
  const repos = !dort && marche < 0.1 && (raison === 'se repose' || raison === 'reste au nid' || raison === 'reste à l’abri') && v.immobile > 4;
  v.assise += ((repos ? 1 : 0) - v.assise) * Math.min(1, dt * 4);

  // Manies au repos : s'étirer, se gratter, sautiller, balancer, bâiller, frissonner.
  // Avec un cerveau qui a son tempo, c'est son battement d'agitation qui déclenche le petit geste.
  const battement = d?.rythme ? d.rythme.battement : -1;
  const bat = battement >= 0 && battement !== v.battement;
  if (battement >= 0 && bat) v.battement = battement;
  const aSonHeure = battement >= 0 ? bat && h2(battement, 11, 74) < 0.3 + 0.5 * eveil : t > v.prochaineManie;
  if (!dort && marche < 0.1 && geste === 'attendre' && !v.manie && aSonHeure && hesite < 0.2 && etonne < 0.2) {
    const tirage = h2(Math.floor(t / 97), Math.round(corps.pos.x * 31), 70);
    let genre = Math.floor(tirage * 5);
    if (froid > 0.4 && tirage < 0.6) genre = 6;
    else if ((lasse > 0.45 || ennui > 0.6) && tirage > 0.55) genre = 5;
    else if (joie > 0.5 && tirage > 0.3) genre = 2;
    v.manie = { genre, debut: t, duree: [1700, 1500, 900, 2000, 2200, 1900, 1400][genre]! };
  }
  let etire = 0, gratte = 0, saut = 0, balaie = 0, danse = 0, baille = 0, frisson = froid * 0.6;
  if (v.manie) {
    const p = (t - v.manie.debut) / v.manie.duree;
    if (p >= 1) {
      v.manie = null;
      v.prochaineManie = t + (1400 + h2(Math.floor(t), 3, 71) * (ennui > 0.5 ? 2500 : 4600)) * (1.45 - eveil);
    } else {
      const k = cloche(p);
      if (v.manie.genre === 0) etire = k;
      else if (v.manie.genre === 1) gratte = k;
      else if (v.manie.genre === 2) saut = Math.abs(Math.sin(p * Math.PI * 2));
      else if (v.manie.genre === 3) balaie = Math.sin(p * Math.PI * 2);
      else if (v.manie.genre === 4) danse = Math.sin(p * Math.PI * 4) * k;
      else if (v.manie.genre === 5) baille = k;
      else frisson = Math.max(frisson, k);
    }
  }

  // Gestes en cours.
  const frappeDepuis = t - v.frappe;
  const coup = frappeDepuis < 320 ? 1 - frappeDepuis / 320 : 0;
  const leve = raison === 'frappe' && coup === 0 ? 0.5 + 0.5 * Math.sin(t * 0.012) : 0;
  const mange = raison === 'mange';
  const boit = raison.startsWith('boit');
  const tend = raison === 'touche' || raison === 'prend' || raison === 'pose' || raison === 'verse' || raison === 'remplit';
  const appelle = geste === 'appeler' || (raison === 'appelle') || reclame > 0;
  const guette = raison === 'guette une réponse';
  const soulage = raison === 'se soulage';
  const panique = raison === 'se sauve de l’eau' || peur > 0.75;
  const sursaut = borne(1 - (t - v.sursaut) / 450);

  // ── Corps : respiration, rebond du pas, écrasement, inclinaison ──
  // Le souffle suit son horloge intérieure quand elle en a une : chaque Müne respire à son tempo.
  let onde = Math.sin(t * (dort ? 0.0019 : 0.0031 + 0.002 * peur + 0.001 * joie));
  if (d?.rythme) {
    let ecart = d.rythme.souffle - v.souffle;
    ecart -= Math.round(ecart);
    v.souffle += ecart * Math.min(1, dt * 12);
    v.souffle -= Math.floor(v.souffle);
    onde = Math.sin(v.souffle * 2 * Math.PI);
  }
  const souffle = onde * (dort ? 0.05 : 0.022 + 0.02 * ennui);
  const pas = Math.sin(v.cycle);
  let bond = Math.abs(pas) * (0.085 + 0.07 * course - 0.04 * flane) * marche + saut * 0.22 + sursaut * 0.16;
  if (joie > 0.55 && marche < 0.1 && !dort && v.assise < 0.3) bond += Math.abs(Math.sin(t * 0.0075)) * 0.07 * (joie - 0.55) * 2.2;
  // Petits bonds sur place : de joie quand il arrive, d'entrain près de sa main, d'impatience quand elle réclame.
  bond += Math.abs(Math.sin(t * 0.011)) * (0.2 * fete + 0.13 * sautille + 0.09 * reclame);
  let sy = 1 + souffle + etire * 0.1 - (1 - Math.abs(pas)) * 0.05 * marche - v.assise * 0.14 - (soulage ? 0.16 : 0) - peur * 0.06 - tristesse * 0.04 - coup * 0.06 + (guette ? 0.05 : 0) + (appelle ? 0.07 : 0)
    + auxAguets * 0.06 - surLeDepart * 0.05 - crainte * 0.07 + caressee * Math.sin(t * 0.012) * 0.03 - recule * 0.04
    + etonne * 0.09 - hesite * 0.03 + fete * 0.05 + renifle * Math.sin(t * 0.02) * 0.02;
  let sx = 1 - souffle * 0.7 - etire * 0.05 + (1 - Math.abs(pas)) * 0.04 * marche + v.assise * 0.1 + colere * 0.05 + coup * 0.05;
  let penche = v.face * (0.09 + 0.13 * course) * marche + Math.sin(t * 0.0012) * 0.025 * (1 - marche) + danse * 0.16
    + v.face * surLeDepart * 0.1 - coteMain * crainte * 0.14 + coteMain * elanVersMain * 0.08 + coteMain * caressee * 0.1 - coteMain * recule * 0.12 + v.face * (boit ? 0.42 : tend ? 0.2 : 0) + v.face * coup * 0.14 + tristesse * 0.05
    // Elle balance d'une envie à l'autre : le poids passe d'un pied sur l'autre. Surprise, elle a un mouvement de recul.
    + hesite * Math.sin(t * 0.0042) * 0.07 * (1 - marche) - v.face * etonne * 0.1
    // Elle se penche vers la main pour la renifler, ou vers ce qu'elle réclame.
    + coteMain * (renifle * 0.2 + reclame * 0.12) + fete * Math.sin(t * 0.011) * 0.06;
  let tremble = (Math.sin(t * 0.09) * 0.012 + Math.sin(t * 0.13) * 0.008) * Math.max(peur, frisson);
  let couche = 0;
  if (dort) { couche = 1; sy = 0.6 + souffle; sx = 1.22 - souffle * 0.5; penche = 0; bond = 0; tremble = 0; }

  const X = v.x + tremble;
  const Y = v.y * APLAT;
  const eau = sc.dansLEau;
  ombre(c, v.x, v.y, 0.44 * taille * (1 - bond * 0.8), 0.3 * (1 - eau * 0.6));

  c.save();
  c.translate(X, Y - bond * taille + eau * 0.34 * taille);
  c.scale(taille, taille);

  // ── Pieds ──
  if (!dort && v.assise < 0.6 && eau < 0.3) {
    for (const cote of [-1, 1]) {
      const ph = Math.sin(v.cycle + (cote > 0 ? Math.PI : 0));
      const px = cote * 0.17 + ph * 0.1 * marche * v.face;
      const py = -Math.max(0, ph) * 0.09 * marche;
      // Jambe courte, puis pied.
      c.strokeStyle = ton(v.robe ?? CREME, 0.86);
      c.lineWidth = 0.12;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(cote * 0.15, -0.26);
      c.lineTo(px, py - 0.06);
      c.stroke();
      c.fillStyle = ton(v.robe ?? CREME, 0.84);
      c.beginPath();
      c.ellipse(px, py - 0.035, 0.125, 0.07, 0, 0, 6.3);
      c.fill();
      c.fillStyle = ton(v.robe ?? CREME, 0.95);
      c.beginPath();
      c.ellipse(px - 0.02, py - 0.055, 0.085, 0.04, 0, 0, 6.3);
      c.fill();
    }
  }

  c.rotate(penche);
  c.scale(sx, sy);

  // Teinte du corps selon l'état.
  let teinte: RVB = v.robe ?? CREME;
  if (colere > 0.05) teinte = melC(teinte, [240, 150, 120], colere * 0.4);
  if (froid > 0.05) teinte = melC(teinte, [196, 214, 236], froid * 0.45);
  if (corps.mouille > 0.3) teinte = melC(teinte, [206, 196, 170], 0.35);
  if (peur > 0.3) teinte = melC(teinte, [232, 236, 226], (peur - 0.3) * 0.5);

  const cy = -0.7 + couche * 0.28;
  const forme = (a: number, k: number): [number, number] => [
    0.41 * (1 + 0.1 * Math.sin(a)) * Math.cos(a) * k,
    cy + 0.57 * Math.sin(a) * k + (1 - k) * -0.05,
  ];

  // ── Bras arrière (derrière le corps) ──
  const epaule = (cote: number): [number, number] => [cote * 0.35, cy - 0.1];
  const mainRepos = (cote: number): [number, number] => [cote * (0.43 + v.assise * 0.03), cy + 0.2 + v.assise * 0.1];
  const mains: [number, number][] = [mainRepos(-1), mainRepos(1)];
  const devant = v.face >= 0 ? 1 : 0; // la main du côté où elle regarde agit
  const sensF = v.face >= 0 ? 1 : -1;
  for (const i of [0, 1]) {
    const cote = i === 0 ? -1 : 1;
    const m = mains[i]!;
    const balance = Math.sin(v.cycle + (cote > 0 ? 0 : Math.PI)) * marche * (1 + 0.9 * course);
    m[0] += balance * 0.07 * sensF;
    m[1] -= Math.abs(balance) * 0.05;
    if (etire > 0) { m[0] = mel(m[0], cote * 0.34, etire); m[1] = mel(m[1], cy - 0.86, etire); }
    if (panique) { m[0] = cote * (0.46 + 0.05 * Math.sin(t * 0.03 + i * 2)); m[1] = cy - 0.55 + 0.1 * Math.sin(t * 0.035 + i); }
    if (appelle) { m[0] = cote * 0.2 + v.face * 0.08; m[1] = cy - 0.02; }
    if (mange) { m[0] = cote * 0.1 + v.face * 0.07; m[1] = cy + 0.05 + Math.sin(t * 0.02) * 0.015; }
    if (sc.porte && !mange) { m[0] = cote * 0.2 + v.face * 0.2; m[1] = cy + 0.36; }
    if (anxiete > 0.4 && !sc.porte && marche < 0.1) { m[0] = mel(m[0], cote * 0.07, anxiete); m[1] = mel(m[1], cy + 0.16, anxiete); }
    if (froid > 0.4 && marche < 0.1 && !sc.porte) { m[0] = mel(m[0], -cote * 0.12, froid); m[1] = mel(m[1], cy + 0.05, froid); }
    if (crainte > 0.3 && !sc.porte && marche < 0.3) { m[0] = mel(m[0], cote * 0.12, crainte); m[1] = mel(m[1], cy + 0.08, crainte); }
    // Elle hésite : les mains se rejoignent devant elle et se tortillent. Surprise : elles s'écartent.
    if (hesite > 0.25 && !sc.porte) { m[0] = mel(m[0], cote * (0.06 + 0.02 * Math.sin(t * 0.009 + i * 2.5)), hesite); m[1] = mel(m[1], cy + 0.14 + 0.02 * Math.sin(t * 0.011 + i), hesite); }
    if (etonne > 0.2 && !sc.porte) { m[0] = mel(m[0], cote * 0.5, etonne); m[1] = mel(m[1], cy - 0.08, etonne); }
    // Les bras en l'air pour lui faire fête ; tendus vers la main quand elle réclame ou renifle.
    if (fete) { m[0] = cote * (0.44 + 0.05 * Math.sin(t * 0.02 + i * 2)); m[1] = cy - 0.62 + 0.08 * Math.sin(t * 0.022 + i); }
    if (sautille && !sc.porte) { m[0] = cote * 0.46; m[1] = cy - 0.12 + 0.08 * Math.sin(t * 0.022 + i); }
    if (reclame) { m[0] = coteMain * (0.5 + 0.04 * i); m[1] = cy - 0.2 + 0.06 * Math.sin(t * 0.03 + i * 2); }
    if (renifle && i === (coteMain > 0 ? 1 : 0)) { m[0] = coteMain * 0.56; m[1] = cy + 0.1; }
    if (dort) { m[0] = cote * 0.25 + 0.1; m[1] = cy + 0.25; }
  }
  const active = mains[devant]!;
  if (leve > 0 || coup > 0) {
    active[0] = sensF * mel(0.4, 0.5, coup);
    active[1] = mel(cy - 0.3 - leve * 0.35, cy + 0.42, doux(coup));
  }
  if (tend || boit) { active[0] = sensF * 0.58; active[1] = cy + 0.3; }
  if (gratte > 0) { const m = mains[1 - devant]!; m[0] = mel(m[0], (devant ? -1 : 1) * 0.2 + Math.sin(t * 0.04) * 0.03, gratte); m[1] = mel(m[1], cy - 0.62, gratte); }
  if (guette) { active[0] = sensF * 0.2; active[1] = cy - 0.36; }

  const bras = (i: number): void => {
    const cote = i === 0 ? -1 : 1;
    const e = epaule(cote);
    const m = mains[i]!;
    c.strokeStyle = ton(teinte, 0.9);
    c.lineWidth = 0.11;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(e[0], e[1]);
    c.quadraticCurveTo((e[0] + m[0]) / 2 + cote * 0.08, (e[1] + m[1]) / 2 + 0.03, m[0], m[1]);
    c.stroke();
    c.fillStyle = ton(teinte, 0.98);
    c.beginPath();
    c.arc(m[0], m[1], 0.082, 0, 6.3);
    c.fill();
    c.fillStyle = ton(teinte, 0.9);
    for (let k = -1; k <= 1; k++) {
      c.beginPath();
      c.arc(m[0] + cote * 0.05 + k * 0.012, m[1] + 0.05 + k * 0.035 * cote, 0.03, 0, 6.3);
      c.fill();
    }
  };
  bras(1 - devant);

  // ── Corps à facettes : une couronne de plans éclairés par leur orientation, et une grande face avant ──
  const N = 10;
  const lx = -0.55, ly = -0.83;
  const ox = -0.035 + v.face * 0.03, oy = -0.035;
  const avantPts: number[] = [];
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * 6.2832 + 0.31;
    const a1 = ((i + 1) / N) * 6.2832 + 0.31;
    const am = (a0 + a1) / 2;
    const ecl = Math.cos(am) * lx + Math.sin(am) * ly;
    const p0 = forme(a0, 1), p1 = forme(a1, 1);
    const q0 = forme(a0, 0.66), q1 = forme(a1, 0.66);
    q0[0] += ox; q1[0] += ox; q0[1] += oy; q1[1] += oy;
    const bas = Math.sin(am) > 0.45 ? 0.05 : 0;
    const couleur = ton(teinte, 0.9 + 0.13 * ecl - bas);
    poly(c, [p0[0], p0[1], p1[0], p1[1], q1[0], q1[1], q0[0], q0[1]], couleur);
    c.strokeStyle = couleur;
    c.lineWidth = 0.014;
    c.stroke();
    avantPts.push(q0[0], q0[1]);
  }
  poly(c, avantPts, ton(teinte, 1.0));
  c.strokeStyle = ton(teinte, 1.0);
  c.lineWidth = 0.014;
  c.stroke();
  // Deux plans sur la face avant : la lumière vient d'en haut à gauche.
  poly(c, [avantPts[10]!, avantPts[11]!, avantPts[12]!, avantPts[13]!, avantPts[14]!, avantPts[15]!, avantPts[16]!, avantPts[17]!, ox - 0.02, cy - 0.1], ton(teinte, 1.06));
  poly(c, [avantPts[0]!, avantPts[1]!, avantPts[2]!, avantPts[3]!, avantPts[4]!, avantPts[5]!, ox + 0.05, cy + 0.12], ton(teinte, 0.955));
  // Ventre plus clair.
  c.fillStyle = 'rgba(255,251,236,0.5)';
  c.beginPath();
  c.ellipse(v.face * 0.06, cy + 0.27, 0.19, 0.19, 0, 0, 6.3);
  c.fill();

  // ── Visage ──
  // De dos seulement quand elle s'éloigne en marchant : au repos, on garde son visage.
  const deDos = v.fond < -0.6 && Math.abs(v.face) < 0.7 && marche > 0.2;
  const fx = v.face * 0.1;
  const fy = cy - 0.2 + Math.max(-0.5, v.fond) * 0.035 + (boit ? 0.05 : 0);
  if (deDos && !dort) {
    c.fillStyle = rvb(teinte, 0.9);
    c.beginPath();
    c.ellipse(0, cy + 0.34, 0.09, 0.07, 0, 0, 6.3);
    c.fill();
  } else {
    // Regard : vers ce qu'elle regarde, sinon de petits déplacements.
    let rx = 0, ry = 0;
    if (sc.regard) {
      const gx = sc.regard.x - v.x;
      const gy = (sc.regard.y - v.y) * APLAT + 0.6;
      const gn = Math.hypot(gx, gy) || 1;
      rx = (gx / gn) * 0.04;
      ry = (gy / gn) * 0.032;
      // En pleine hésitation, un coup d'œil vers l'autre chose, puis retour.
      if (sc.rival && hesite > 0.3 && Math.sin(t * 0.0042) > 0.55) {
        const hx = sc.rival.x - v.x;
        const hy = (sc.rival.y - v.y) * APLAT + 0.6;
        const hn = Math.hypot(hx, hy) || 1;
        rx = (hx / hn) * 0.04;
        ry = (hy / hn) * 0.032;
      }
    } else {
      rx = (h2(Math.floor(t / 1300), 5, 72) - 0.5) * 0.04 + balaie * 0.035;
      ry = (h2(Math.floor(t / 1700), 6, 72) - 0.5) * 0.02;
      // Par moments, quand elle a confiance, elle lève les yeux vers toi.
      if (confiance > 0.5 && h2(Math.floor(t / 4200), 8, 72) < 0.3) { rx = 0; ry = 0.012; }
    }
    if (anxiete > 0.4) rx += Math.sin(t * 0.011) * 0.025 * anxiete;
    if (soulage) rx = -v.face * 0.035;
    // Les yeux levés vers le joueur.
    if (sc.versToi) { rx = 0; ry = -0.022; }
    v.rx += (rx - v.rx) * Math.min(1, dt * 16);
    v.ry += (ry - v.ry) * Math.min(1, dt * 16);
    rx = v.rx;
    ry = v.ry;
    // Paupières : clignement, fatigue, ennui, tristesse.
    if (t > v.clin) v.clin = t + 1600 + h2(Math.floor(t), 9, 73) * 3800;
    const clin = v.clin - t < 130 ? 1 : 0;
    let ouvert = 1 - 0.42 * Math.max(ennui, tristesse * 0.8, borne((lasse - 0.5) * 2)) - baille * 0.6;
    ouvert = Math.max(0.3, ouvert) * (1 - clin);
    const ravie = joie > 0.78 || caressee > 0;
    const grand = 1 + 0.2 * peur + 0.14 * sursaut + 0.07 * auxAguets + 0.06 * crainte + 0.2 * etonne + 0.1 * fete + (sc.versToi ? 0.06 : 0);
    for (const cote of [-1, 1]) {
      const ex = fx + cote * 0.165;
      const ey = fy;
      // Joues.
      c.fillStyle = `rgba(240,130,120,${0.28 + 0.3 * joie + 0.2 * colere})`;
      c.beginPath();
      c.ellipse(ex + cote * 0.09, ey + 0.15, 0.062, 0.04, 0, 0, 6.3);
      c.fill();
      if (dort || ravie || ouvert < 0.06) {
        c.strokeStyle = '#3a2619';
        c.lineWidth = 0.028;
        c.lineCap = 'round';
        c.beginPath();
        if (ravie && !dort) c.arc(ex, ey + 0.035, 0.07, Math.PI * 1.12, Math.PI * 1.88);
        else c.arc(ex, ey - 0.04, 0.07, Math.PI * 0.15, Math.PI * 0.85);
        c.stroke();
        continue;
      }
      const rxE = 0.092 * grand;
      const ryE = 0.128 * grand;
      c.save();
      c.beginPath();
      c.ellipse(ex, ey, rxE, ryE, 0, 0, 6.3);
      c.clip();
      c.fillStyle = peur > 0.45 ? '#fbf7ec' : '#2c1c14';
      c.fillRect(ex - 0.2, ey - 0.2, 0.4, 0.4);
      if (peur > 0.45) {
        c.fillStyle = '#2c1c14';
        c.beginPath();
        c.arc(ex + rx, ey + ry, 0.045, 0, 6.3);
        c.fill();
      } else {
        c.fillStyle = '#5a3a26';
        c.beginPath();
        c.ellipse(ex + rx * 0.6, ey + 0.045 + ry * 0.6, rxE * 0.7, ryE * 0.55, 0, 0, 6.3);
        c.fill();
        c.fillStyle = '#fffdf6';
        c.beginPath();
        c.arc(ex - 0.028 + rx, ey - 0.048 + ry, 0.034, 0, 6.3);
        c.fill();
        c.beginPath();
        c.arc(ex + 0.03 + rx, ey + 0.035 + ry, 0.014, 0, 6.3);
        c.fill();
      }
      // Paupière.
      if (ouvert < 0.98) {
        c.fillStyle = rvb(teinte, 0.9);
        c.fillRect(ex - 0.2, ey - ryE - 0.01, 0.4, 2 * ryE * (1 - ouvert) + 0.01);
      }
      c.restore();
      // Sourcils : colère ou inquiétude.
      if (colere > 0.25 || anxiete > 0.45 || tristesse > 0.5) {
        const fache = colere > 0.25;
        c.strokeStyle = '#3a2619';
        c.lineWidth = 0.026;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(ex - cote * 0.075, ey - ryE - (fache ? 0.055 : 0.01));
        c.lineTo(ex + cote * 0.075, ey - ryE - (fache ? 0.005 : 0.05));
        c.stroke();
      }
    }
    // Bouche.
    const by = fy + 0.21;
    const ouverture = Math.max(appelle ? 1 : 0, baille, mange ? 0.35 + 0.35 * Math.sin(t * 0.022) : 0, panique ? 0.7 : 0, sursaut * 0.6, etonne * 0.55);
    if (ouverture > 0.12) {
      c.fillStyle = '#6a2f2a';
      c.beginPath();
      c.ellipse(fx, by, 0.045 + 0.02 * ouverture, 0.03 + 0.055 * ouverture, 0, 0, 6.3);
      c.fill();
      c.fillStyle = '#e88a86';
      c.beginPath();
      c.ellipse(fx, by + 0.03 * ouverture, 0.03, 0.02 * ouverture, 0, 0, 6.3);
      c.fill();
    } else {
      const sourire = borne(0.35 + joie * 0.9 - tristesse * 0.9 - colere * 0.7 - peur * 0.5 - ennui * 0.3, -1, 1);
      c.strokeStyle = '#3a2619';
      c.lineWidth = 0.024;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(fx - 0.05, by - sourire * 0.012);
      c.quadraticCurveTo(fx, by + sourire * 0.05, fx + 0.05, by - sourire * 0.012);
      c.stroke();
    }
    if (mange) {
      c.fillStyle = rvb(teinte, 1.02);
      c.beginPath();
      c.ellipse(fx + 0.2 * (v.face >= 0 ? 1 : -1), by - 0.03, 0.07 + 0.015 * Math.sin(t * 0.022), 0.06, 0, 0, 6.3);
      c.fill();
    }
  }

  // ── Antennes à ressort : elles traînent derrière le mouvement et disent l'humeur ──
  for (const i of [0, 1]) {
    const cote = i === 0 ? -1 : 1;
    const base: [number, number] = [cote * 0.15 + fx * 0.3, cy - 0.53];
    // Position de repos selon l'humeur : dressées (joie, curiosité), couchées (peur), tombantes (tristesse, ennui).
    const dresse = 0.2 * joie + (appelle || guette ? 0.25 : 0) + sursaut * 0.3 + etire * 0.1 + etonne * 0.6 + auxAguets * 0.45 + surLeDepart * 0.15 - crainte * 0.4 + (eveil - 0.5) * 0.3 - 0.4 * tristesse - 0.3 * ennui - 0.45 * peur - (dort ? 0.9 : 0) - lasse * 0.12;
    let rxA = cote * (0.2 + 0.12 * (1 - dresse) + colere * 0.06) + v.face * 0.03;
    let ryA = -0.44 * (1 + dresse * 0.55);
    if (peur > 0.4) { rxA -= v.face * 0.16 * peur; ryA += 0.14 * peur; }
    if (colere > 0.4) rxA += v.face * 0.1 * colere;
    if (sc.regard && !dort) rxA += borne(sc.regard.x - v.x, -1, 1) * 0.05;
    // Elle hésite : une antenne penche vers chaque envie.
    if (hesite > 0.1) rxA += hesite * 0.13 * (i === 0 ? (sc.regard ? Math.sign(sc.regard.x - v.x) || 1 : v.face) : coteRival);
    rxA += Math.sin(t * 0.0021 + i * 1.9) * (0.012 + 0.02 * eveil) + danse * 0.05 + balaie * 0.04 - coteMain * crainte * 0.12 + coteMain * caressee * 0.05;
    ryA += Math.sin(t * 0.0027 + i) * 0.012 + (joie > 0.5 ? Math.sin(t * 0.012 + i * 3) * 0.02 * joie : 0);
    const r = v.antennes[i]!;
    // Le ressort tire la boule vers sa position de repos ; le mouvement du corps la laisse en arrière.
    r.vx += (-(r.x) * 90 - r.vx * 9 - (dx / dt) * 2.4 * 0.3) * dt;
    r.vy += (-(r.y) * 90 - r.vy * 9 + (bond > 0.01 ? 6 : 0) * dt * 30 - coup * 12) * dt;
    r.x = borne(r.x + r.vx * dt, -0.3, 0.3);
    r.y = borne(r.y + r.vy * dt, -0.25, 0.25);
    const tx = base[0] + rxA + r.x;
    const ty = base[1] + ryA + r.y;
    c.strokeStyle = ton(teinte, 0.88);
    c.lineWidth = 0.05;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(base[0], base[1]);
    c.quadraticCurveTo(base[0] + rxA * 0.25 - r.x * 0.4, base[1] + ryA * 0.75, tx, ty);
    c.stroke();
    const rb = 0.1;
    c.fillStyle = rvb(v.pompon ?? ORANGE, 0.86);
    c.beginPath();
    c.arc(tx, ty, rb, 0, 6.3);
    c.fill();
    poly(c, [tx - rb * 0.95, ty - rb * 0.3, tx - rb * 0.3, ty - rb * 0.95, tx + rb * 0.5, ty - rb * 0.8, tx + rb * 0.1, ty, tx - rb * 0.6, ty + rb * 0.3], rvb(v.pompon ?? ORANGE, 1.05));
    poly(c, [tx - rb * 0.6, ty - rb * 0.55, tx - rb * 0.15, ty - rb * 0.8, tx - rb * 0.05, ty - rb * 0.35], rvb([255, 214, 160]));
    // La nuit, les boules luisent : on note où, la lueur se dessine après le voile de nuit.
    const m = c.getTransform();
    sc.lueurs.push({ x: m.a * tx + m.c * ty + m.e, y: m.b * tx + m.d * ty + m.f, r: Math.hypot(m.a, m.b) * 0.42, couleur: '255,170,90' });
  }

  // ── Bras avant, objet porté ──
  if (sc.porte) {
    c.save();
    c.translate(v.face * 0.2, cy + 0.42 + (mange ? -0.2 : 0));
    c.scale(0.72, 0.72);
    dessinerObjet(c, sc.porte, 0, 0, t, 0, true);
    c.restore();
  }
  bras(devant);
  c.restore();

  // ── Autour d'elle : eau, sommeil, bulle ──
  if (eau > 0.3) {
    c.strokeStyle = 'rgba(235,250,255,0.75)';
    c.lineWidth = 0.035;
    for (let k = 0; k < 2; k++) {
      const p = ((t * 0.0009 + k * 0.5) % 1);
      c.globalAlpha = 1 - p;
      c.beginPath();
      c.ellipse(X, Y + 0.02, (0.4 + p * 0.5) * taille, (0.4 + p * 0.5) * taille * 0.42, 0, 0, 6.3);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  if (dort) {
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.font = '700 0.26px system-ui, sans-serif';
    for (let k = 0; k < 3; k++) {
      const p = ((t * 0.00035 + k / 3) % 1);
      c.globalAlpha = Math.sin(p * Math.PI) * 0.9;
      c.font = `700 ${0.16 + p * 0.16}px system-ui, sans-serif`;
      c.fillText('z', X + (0.35 + p * 0.35 + Math.sin(p * 6) * 0.05) * taille, Y - (0.75 + p * 0.8) * taille);
    }
    c.globalAlpha = 1;
  }
  if (v.bulle && t < v.bulle.jusqua) {
    const p = borne((v.bulle.jusqua - t) / 300) * borne((t - (v.bulle.jusqua - 2400)) / 180);
    const bx = X + 0.5 * taille;
    const byy = Y - 1.95 * taille - bond * taille;
    c.globalAlpha = p;
    c.fillStyle = '#fffaf0';
    c.beginPath();
    c.ellipse(bx, byy, 0.3, 0.25, 0, 0, 6.3);
    c.fill();
    c.beginPath();
    c.arc(bx - 0.22, byy + 0.27, 0.07, 0, 6.3);
    c.fill();
    c.beginPath();
    c.arc(bx - 0.31, byy + 0.4, 0.04, 0, 6.3);
    c.fill();
    c.fillStyle = v.bulle.signe === '♥' ? '#e2553f' : v.bulle.signe === '?' ? '#7a6a55' : '#e08a2a';
    c.font = '800 0.34px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(v.bulle.signe, bx, byy + 0.02);
    c.textAlign = 'start';
    c.textBaseline = 'alphabetic';
    c.globalAlpha = 1;
  }
};

/** Un objet posé au sol, ou tenu (alors sans ombre, à l'origine du contexte). */
export const dessinerObjet = (c: Ctx, o: Objet, x: number, yMonde: number, t: number, z = 0, tenu = false, secousse = 0): void => {
  const k = h2(o.id.length * 7 + o.id.charCodeAt(o.id.length - 1), o.id.charCodeAt(0), 80);
  const tr = secousse > 0 ? Math.sin(t * 0.09) * 0.04 * secousse : 0;
  const y = tenu ? 0 : yMonde * APLAT - z;
  if (!tenu) ombre(c, x + 0.03, yMonde + 0.06, (o.genre === 'branche' ? 0.34 : o.genre === 'feuille' ? 0.26 : 0.3) * (1 - Math.min(0.6, z * 0.3)), 0.16);
  x += tr;
  switch (o.genre) {
    case 'coque': {
      const r = 0.33;
      poly(c, [x - r, y - 0.2, x - r * 0.8, y + 0.02, x - r * 0.35, y + 0.14, x + r * 0.35, y + 0.14, x + r * 0.8, y + 0.02, x + r, y - 0.2], '#a87b45');
      poly(c, [x - r, y - 0.2, x - r * 0.8, y + 0.02, x - r * 0.35, y + 0.14, x - r * 0.25, y - 0.12], '#cfa468');
      poly(c, [x + r * 0.35, y + 0.14, x + r * 0.8, y + 0.02, x + r, y - 0.2, x + r * 0.3, y - 0.1], '#835c31');
      c.fillStyle = '#e6c58c';
      c.beginPath();
      c.ellipse(x, y - 0.2, r, r * 0.4, 0, 0, 6.3);
      c.fill();
      c.fillStyle = '#6b4a2a';
      c.beginPath();
      c.ellipse(x, y - 0.19, r * 0.84, r * 0.31, 0, 0, 6.3);
      c.fill();
      if (o.contenu > 0.05) {
        c.fillStyle = '#66c3da';
        c.beginPath();
        c.ellipse(x, y - 0.18, r * 0.76, r * 0.26, 0, 0, 6.3);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.7)';
        c.beginPath();
        c.ellipse(x - 0.08, y - 0.2 + Math.sin(t * 0.004) * 0.01, 0.09, 0.025, 0, 0, 6.3);
        c.fill();
      }
      break;
    }
    case 'fruit': {
      const r = 0.2;
      const cy = y - r * 0.9;
      const pts: [number, number][] = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.28 + k;
        pts.push([x + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95]);
      }
      for (let i = 0; i < 7; i++) {
        const a = pts[i]!;
        const b = pts[(i + 1) % 7]!;
        const haut = (a[1] + b[1]) / 2 < cy;
        const gauche = (a[0] + b[0]) / 2 < x;
        poly(c, [x - 0.03, cy - 0.03, a[0], a[1], b[0], b[1]], haut ? (gauche ? '#f58a5a' : '#e9603f') : gauche ? '#d9483a' : '#b5332f');
      }
      poly(c, [x - 0.1, cy - 0.1, x - 0.04, cy - 0.14, x - 0.02, cy - 0.06], '#ffd9b8');
      poly(c, [x, cy - r * 0.9, x + 0.14, cy - r * 1.35, x + 0.05, cy - r * 0.8], '#5fa648');
      break;
    }
    case 'feuille': {
      const a = k * 3.1;
      const l = 0.36;
      const ax = Math.cos(a) * l, ay = Math.sin(a) * l * APLAT;
      const nx = -Math.sin(a) * 0.17, ny = Math.cos(a) * 0.17 * APLAT;
      const teintes = k < 0.5 ? ['#8fcb5a', '#63a844', '#4a8a3a'] : ['#e0b24a', '#c98a34', '#9a6a2a'];
      poly(c, [x - ax, y - ay, x + nx, y + ny - 0.03, x + ax, y + ay], teintes[0]!);
      poly(c, [x - ax, y - ay, x - nx, y - ny - 0.03, x + ax, y + ay], teintes[1]!);
      c.strokeStyle = teintes[2]!;
      c.lineWidth = 0.025;
      c.beginPath();
      c.moveTo(x - ax * 1.15, y - ay * 1.15);
      c.lineTo(x + ax, y + ay);
      c.stroke();
      break;
    }
    case 'branche': {
      const a = k * 3.1;
      const l = 0.48;
      const ax = Math.cos(a) * l, ay = Math.sin(a) * l * APLAT;
      const nx = -Math.sin(a) * 0.055, ny = Math.cos(a) * 0.055 + 0.02;
      poly(c, [x - ax - nx, y - ay - ny, x + ax - nx, y + ay - ny, x + ax + nx, y + ay + ny, x - ax + nx, y - ay + ny], '#7a5636');
      poly(c, [x - ax - nx, y - ay - ny, x + ax - nx, y + ay - ny, x + ax, y + ay, x - ax, y - ay], '#a47a4e');
      poly(c, [x + ax * 0.2, y + ay * 0.2 - 0.02, x + ax * 0.5 + nx * 4, y + ay * 0.5 - 0.22, x + ax * 0.4, y + ay * 0.4 - 0.02], '#8a623c');
      c.fillStyle = '#d9b98a';
      c.beginPath();
      c.ellipse(x + ax, y + ay, 0.05, 0.06, a, 0, 6.3);
      c.fill();
      break;
    }
    case 'pierre': {
      const r = 0.27;
      poly(c, [x - r, y, x - r * 0.75, y - r * 0.9, x + r * 0.1, y - r * 1.25, x + r * 0.85, y - r * 0.7, x + r, y, x + r * 0.5, y + r * 0.2, x - r * 0.5, y + r * 0.2], '#8b9390');
      poly(c, [x - r * 0.75, y - r * 0.9, x + r * 0.1, y - r * 1.25, x + r * 0.05, y - r * 0.5, x - r * 0.5, y - r * 0.3], '#c3cac2');
      poly(c, [x + r * 0.1, y - r * 1.25, x + r * 0.85, y - r * 0.7, x + r * 0.45, y - r * 0.25, x + r * 0.05, y - r * 0.5], '#a5ada7');
      poly(c, [x + r * 0.85, y - r * 0.7, x + r, y, x + r * 0.5, y + r * 0.2, x + r * 0.45, y - r * 0.25], '#687270');
      break;
    }
    case 'caillou': {
      // Un petit galet à trois facettes.
      poly(c, [x - 0.1, y, x + 0.1, y, x + 0.12, y - 0.07, x - 0.11, y - 0.06], '#8d9296');
      poly(c, [x - 0.11, y - 0.06, x + 0.12, y - 0.07, x + 0.06, y - 0.14, x - 0.05, y - 0.13], '#b9bec2');
      poly(c, [x - 0.05, y - 0.13, x + 0.06, y - 0.14, x + 0.01, y - 0.1], '#dfe3e6');
      break;
    }
    case 'fleur': {
      // Une fleur cueillie, couchée : tige courte, cinq pétales roses, cœur jaune.
      poly(c, [x - 0.16, y - 0.01, x - 0.15, y - 0.04, x + 0.04, y - 0.1, x + 0.05, y - 0.07], '#5f9e48');
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.283;
        const px = x + 0.08 + Math.cos(a) * 0.07, py = y - 0.12 + Math.sin(a) * 0.055;
        poly(c, [x + 0.08, y - 0.12, px - Math.sin(a) * 0.04, py + Math.cos(a) * 0.03, px + Math.cos(a) * 0.04, py + Math.sin(a) * 0.03, px + Math.sin(a) * 0.04, py - Math.cos(a) * 0.03], i % 2 === 0 ? '#f29bc4' : '#e77aae');
      }
      poly(c, [x + 0.05, y - 0.12, x + 0.08, y - 0.15, x + 0.11, y - 0.12, x + 0.08, y - 0.09], '#f6d24a');
      break;
    }
    case 'cepe': {
      // Trapu : pied clair, large chapeau brun.
      poly(c, [x - 0.07, y, x + 0.07, y, x + 0.05, y - 0.17, x - 0.05, y - 0.17], '#efe2c4');
      poly(c, [x - 0.24, y - 0.15, x - 0.14, y - 0.3, x, y - 0.33, x, y - 0.15], '#a8703c');
      poly(c, [x, y - 0.15, x, y - 0.33, x + 0.14, y - 0.3, x + 0.24, y - 0.15], '#8a5628');
      break;
    }
    case 'amanite': {
      // Haute et étroite : long pied blanc, petit chapeau rouge à points.
      poly(c, [x - 0.04, y, x + 0.04, y, x + 0.03, y - 0.34, x - 0.03, y - 0.34], '#f6f1e6');
      poly(c, [x - 0.13, y - 0.32, x - 0.07, y - 0.44, x, y - 0.46, x, y - 0.32], '#e2503c');
      poly(c, [x, y - 0.32, x, y - 0.46, x + 0.07, y - 0.44, x + 0.13, y - 0.32], '#c23a2c');
      poly(c, [x - 0.07, y - 0.38, x - 0.04, y - 0.41, x - 0.03, y - 0.37], '#fff');
      poly(c, [x + 0.03, y - 0.4, x + 0.06, y - 0.42, x + 0.07, y - 0.38], '#fff');
      break;
    }
    case 'herbe': {
      // Une touffe arrachée, couleur de paille pour ne pas se confondre avec l'herbe du sol : sept brins liés au pied.
      for (let i = -3; i <= 3; i++) {
        const px = x + i * 0.04;
        poly(c, [px - 0.025, y - 0.04, px + 0.025, y - 0.04, px + i * 0.09, y - 0.36 + Math.abs(i) * 0.04], i % 2 === 0 ? '#e0cf72' : '#c9b352');
      }
      poly(c, [x - 0.1, y, x + 0.1, y, x + 0.08, y - 0.07, x - 0.08, y - 0.07], '#a8904a');
      break;
    }
    case 'balle': {
      // Une boule à facettes ; ses facettes tournent avec le chemin parcouru, pour qu'on la voie rouler.
      const r = 0.23;
      const cy = y - r * 0.95;
      const tour = (o.pos.x + o.pos.y) * 2.4;
      const pts: [number, number][] = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.28 + tour;
        pts.push([x + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      const cx = x + Math.cos(tour * 0.7) * 0.05;
      const cz = cy + Math.sin(tour * 0.7) * 0.05;
      for (let i = 0; i < 8; i++) {
        const a = pts[i]!;
        const b = pts[(i + 1) % 8]!;
        const haut = (a[1] + b[1]) / 2 < cy;
        const gauche = (a[0] + b[0]) / 2 < x;
        poly(c, [cx, cz, a[0], a[1], b[0], b[1]], haut ? (gauche ? '#dcc0fa' : '#b78be8') : gauche ? '#8f5bd0' : '#6a3aa8');
      }
      poly(c, [x - 0.11, cy - 0.1, x - 0.05, cy - 0.15, x - 0.02, cy - 0.07], '#f6ecff');
      break;
    }
    default: { // écorce et toute chose inconnue : une plaque courbe
      const l = 0.4;
      poly(c, [x - l, y - 0.05, x - l * 0.7, y - 0.3, x + l * 0.75, y - 0.34, x + l, y - 0.08, x + l * 0.8, y + 0.1, x - l * 0.75, y + 0.12], '#7b5a3e');
      poly(c, [x - l * 0.7, y - 0.3, x + l * 0.75, y - 0.34, x + l * 0.55, y - 0.16, x - l * 0.5, y - 0.12], '#a98360');
      poly(c, [x - l * 0.8, y - 0.02, x - l * 0.5, y - 0.12, x + l * 0.55, y - 0.16, x + l * 0.8, y - 0.04, x + l * 0.6, y + 0.05, x - l * 0.6, y + 0.06], '#d2b48a');
      c.strokeStyle = 'rgba(70,48,30,0.5)';
      c.lineWidth = 0.02;
      for (let i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(x + i * 0.2 - 0.05, y - 0.3);
        c.lineTo(x + i * 0.2 + 0.02, y - 0.15);
        c.stroke();
      }
    }
  }
};

/** La main du joueur : grande, douce, au-dessus de la scène. Elle se referme quand elle tient, et se pose sur elle pour la caresser. */
export const dessinerMain = (c: Ctx, pos: Vec2, tient: boolean, t: number, sur: { x: number; y: number; taille: number } | null): void => {
  let z = tient ? 0.75 : 1.05 + Math.sin(t * 0.003) * 0.04;
  let x = pos.x;
  let yMonde = pos.y;
  if (sur) {
    // Posée sur sa tête, elle va et vient.
    x = sur.x + 0.5 + Math.sin(t * 0.008) * 0.2 * sur.taille;
    yMonde = sur.y + 0.02;
    z = 1.42 * sur.taille + Math.abs(Math.sin(t * 0.008)) * 0.05;
  }
  const y = yMonde * APLAT - z;
  if (!sur) ombre(c, pos.x, pos.y, 0.85, 0.2);
  c.save();
  c.translate(x, y);
  c.rotate(-0.25);
  const peau = '#f7e6cf';
  const ombree = '#e3c9a8';
  const claire = '#fff6e6';
  // Doigts.
  const plie = tient ? 0.55 : 1;
  for (let i = 0; i < 4; i++) {
    const fx = -0.36 + i * 0.24;
    const l = (0.62 + (i === 1 || i === 2 ? 0.12 : 0)) * plie;
    c.fillStyle = i % 2 ? peau : claire;
    c.beginPath();
    c.roundRect(fx - 0.1, -0.5 - l, 0.2, l + 0.2, 0.1);
    c.fill();
  }
  // Pouce.
  c.save();
  c.translate(0.52, -0.1);
  c.rotate(tient ? 0.2 : 0.75);
  c.fillStyle = ombree;
  c.beginPath();
  c.roundRect(-0.1, -0.5 * plie - 0.1, 0.22, 0.5 * plie + 0.25, 0.11);
  c.fill();
  c.restore();
  // Paume à facettes.
  poly(c, [-0.5, -0.5, 0.5, -0.5, 0.58, 0.05, 0.4, 0.45, -0.35, 0.45, -0.55, 0.05], peau);
  poly(c, [-0.5, -0.5, 0.5, -0.5, 0.2, -0.15, -0.3, -0.12], claire);
  poly(c, [0.5, -0.5, 0.58, 0.05, 0.4, 0.45, 0.2, -0.15], ombree);
  c.restore();
};

/** Onde d'un son : des anneaux qui s'ouvrent, ambrés pour le grave, clairs pour l'aigu. */
export const dessinerOnde = (c: Ctx, pos: Vec2, age: number, hauteur: number, voix: boolean): void => {
  const p = age / 700;
  if (p >= 1) return;
  const teinte = hauteur > 0.6 ? '150,230,240' : hauteur > 0.4 ? '255,236,170' : '255,190,120';
  c.lineWidth = 0.05 * (1 - p) + 0.012;
  for (let k = 0; k < 2; k++) {
    const q = p - k * 0.18;
    if (q <= 0) continue;
    c.strokeStyle = `rgba(${teinte},${(1 - q) * 0.85})`;
    c.beginPath();
    c.ellipse(pos.x, pos.y * APLAT - (voix ? 0.9 : 0.15), 0.25 + q * 1.5, (0.25 + q * 1.5) * (voix ? 0.8 : 0.45), 0, 0, 6.3);
    c.stroke();
  }
  if (voix) {
    c.fillStyle = `rgba(255,255,255,${1 - p})`;
    c.font = '700 0.34px system-ui, sans-serif';
    c.fillText('♪', pos.x + 0.45 + p * 0.5, pos.y * APLAT - 1.5 - p * 0.7);
  }
};
