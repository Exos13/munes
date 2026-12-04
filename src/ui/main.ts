import { fabriquer } from '../cerveau/fabrique';
import { PAS_MS } from '../sim/monde';
import { Simulation, type Sauvegarde } from '../sim/simulation';
import { BESOINS, distance, type Besoin, type Vec2 } from '../sim/types';
import { HAUTEUR_PX, LARGEUR_PX, dessinerDecor, dessinerLisiereBasse, dessinerScene, versMonde, type Onde } from './rendu';

/**
 * Page jouable de J0. L'horloge réelle et le pointeur vivent ici, jamais dans sim/ ni cerveau/ :
 * la simulation ne reçoit que des entrées datées par numéro de pas.
 */
const CLE = 'munes-sauvegarde-j0';
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const toile = $<HTMLCanvasElement>('scene');
const dpr = Math.min(window.devicePixelRatio || 1, 2);
toile.width = LARGEUR_PX * dpr;
toile.height = HAUTEUR_PX * dpr;
const ctx = toile.getContext('2d')!;
const decor = document.createElement('canvas');
decor.width = toile.width;
decor.height = toile.height;

const nouvelle = (graine: number): Simulation => {
  const s = new Simulation(graine, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'temoin');
  return s;
};

let sim = nouvelle(1741);
let vitesse = 1;
let enPause = false;
let reste = 0;
let dernier = performance.now();
let ondes: Onde[] = [];
let mainPos: Vec2 | null = null;
let mainEnvoyee: Vec2 | null = null;
let tenu: string | null = null;

const peindreDecor = (): void => {
  const c = decor.getContext('2d')!;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  dessinerDecor(c, sim.monde.lieux);
};
peindreDecor();

const MOTS: Record<Besoin, string> = {
  faim: 'faim', soif: 'soif', sommeil: 'sommeil', vessie: 'envie pressante', intestin: 'envie pressante',
  proprete: 'besoin de se laver', chaleur: 'froid', securite: 'peur', contact: 'besoin de présence',
};

const fiche = (): void => {
  const m = sim.monde.munes[0];
  if (!m) return;
  const d = sim.dernieresDecisions.get(m.id);
  let pire: Besoin = 'faim';
  for (const k of BESOINS) if (m.besoins[k] > m.besoins[pire]) pire = k;
  const v = m.besoins[pire];
  const force = v < 0.3 ? 'Rien ne presse' : v < 0.6 ? `Un peu : ${MOTS[pire]}` : v < 0.85 ? `Nettement : ${MOTS[pire]}` : `Urgent : ${MOTS[pire]}`;
  const heures = Math.floor(sim.monde.t / 3600000);
  const minutes = Math.floor((sim.monde.t % 3600000) / 60000);
  $('fiche').textContent = `Müne · ${d?.raison ?? '…'} · ${force} · temps de jeu ${heures} h ${String(minutes).padStart(2, '0')}`;
  $('jauges').innerHTML = BESOINS.map((k) =>
    `<div class="jauge"><span>${k}</span><i style="width:${Math.round(m.besoins[k] * 100)}%"></i></div>`).join('') +
    `<div class="jauge"><span>accoutumance</span><i style="width:${Math.round(m.accoutumance * 100)}%"></i></div>` +
    `<p>Trait de naissance, besoin d'attention : ${m.attention.toFixed(2)} · journal : ${sim.journal.taille()} entrées · empreinte ${sim.journal.empreinte()}</p>`;
};

const avancer = (): void => {
  const pasAvant = sim.monde.pas;
  // La main : une entrée par pas au plus, seulement si elle a bougé.
  if (mainPos !== mainEnvoyee && (!mainPos || !mainEnvoyee || distance(mainPos, mainEnvoyee) > 0.15)) {
    sim.jouer({ pas: pasAvant, genre: 'main', vers: mainPos });
    mainEnvoyee = mainPos;
  }
  sim.pas();
  for (const s of sim.monde.sons) ondes.push({ pos: s.pos, ne: performance.now() });
};

const boucle = (maintenant: number): void => {
  const ecoule = Math.min(250, maintenant - dernier);
  dernier = maintenant;
  if (!enPause) {
    reste += (ecoule * vitesse) / PAS_MS;
    let n = Math.min(Math.floor(reste), 3000);
    reste -= Math.floor(reste);
    while (n-- > 0) avancer();
  }
  ondes = ondes.filter((o) => maintenant - o.ne < 500);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(decor, 0, 0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dessinerScene(ctx, sim.monde, sim.dernieresDecisions, ondes, maintenant);
  dessinerLisiereBasse(ctx);
  fiche();
  requestAnimationFrame(boucle);
};

// --- La main : souris et toucher ---
const position = (e: PointerEvent): Vec2 => {
  const r = toile.getBoundingClientRect();
  return versMonde(((e.clientX - r.left) / r.width) * LARGEUR_PX, ((e.clientY - r.top) / r.height) * HAUTEUR_PX + 24);
};
toile.addEventListener('pointermove', (e) => { mainPos = position(e); });
toile.addEventListener('pointerleave', () => { if (!tenu) mainPos = null; });
toile.addEventListener('pointerdown', (e) => {
  toile.setPointerCapture(e.pointerId);
  mainPos = position(e);
  let proche: string | null = null;
  let dmin = 1.1;
  for (const o of sim.monde.objets.values()) {
    const dd = distance(o.pos, mainPos);
    if (o.porteur === null && dd < dmin) { dmin = dd; proche = o.id; }
  }
  if (proche) {
    tenu = proche;
    sim.jouer({ pas: sim.monde.pas, genre: 'main', vers: mainPos });
    sim.jouer({ pas: sim.monde.pas, genre: 'saisir', objet: proche });
    mainEnvoyee = mainPos;
  }
});
toile.addEventListener('pointerup', (e) => {
  mainPos = position(e);
  if (tenu) sim.jouer({ pas: sim.monde.pas, genre: 'deplacer', objet: tenu, vers: mainPos });
  tenu = null;
});

// --- Commandes ---
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-vitesse]')) {
  b.addEventListener('click', () => {
    vitesse = Number(b.dataset.vitesse);
    enPause = vitesse === 0;
    document.querySelectorAll('[data-vitesse]').forEach((x) => x.classList.toggle('actif', x === b));
  });
}
const message = (texte: string): void => { $('message').textContent = texte; };
const charger = (s: Sauvegarde): void => {
  sim = new Simulation(s.graine, fabriquer, s);
  peindreDecor();
  message('Partie chargée.');
};
$('sauver').addEventListener('click', () => {
  localStorage.setItem(CLE, JSON.stringify(sim.sauvegarder()));
  message('Partie sauvegardée dans ce navigateur.');
});
$('charger').addEventListener('click', () => {
  const brut = localStorage.getItem(CLE);
  if (brut) charger(JSON.parse(brut) as Sauvegarde);
  else message('Aucune sauvegarde dans ce navigateur.');
});
$('exporter').addEventListener('click', () => {
  const lien = document.createElement('a');
  lien.href = URL.createObjectURL(new Blob([JSON.stringify(sim.sauvegarder())], { type: 'application/json' }));
  lien.download = `munes-pas-${sim.monde.pas}.json`;
  lien.click();
  URL.revokeObjectURL(lien.href);
});
$<HTMLInputElement>('importer').addEventListener('change', async (e) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (f) charger(JSON.parse(await f.text()) as Sauvegarde);
});
$('nouvelle').addEventListener('click', () => {
  sim = nouvelle(Math.floor(performance.now() * 1000) >>> 0);
  peindreDecor();
  message(`Nouvelle partie, graine ${sim.graine}.`);
});

// Accès pour les essais d'affichage.
(window as unknown as { munes: unknown }).munes = { get sim() { return sim; }, avancer: (n: number) => { for (let i = 0; i < n; i++) avancer(); } };

requestAnimationFrame(boucle);
