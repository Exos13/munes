import { fabriquer } from '../cerveau/fabrique';
import type { CerveauVivant } from '../cerveau/vivant/vivant';
import coeur from '../donnees/coeur.json';
import { lectureAstrale, nomDe, tirerGenome } from '../genome/genome';
import { PAS_MS } from '../sim/monde';
import { Simulation, type Sauvegarde } from '../sim/simulation';
import { BESOINS, EMOTIONS, distance, type Besoin, type Corps, type Emotion, type Vec2 } from '../sim/types';
import { dessinerMain, dessinerMune, dessinerObjet, dessinerOnde, nouvelleVue, TAILLE, type Lueur, type RVB, type Scene, type Vue } from './acteurs';
import {
  APLAT, batirDecor, dessinerBuisson, dessinerElement, dessinerNid, dessinerSol, dessinerSource, dessinerTaches,
  h2, petitsDansLeSol, versMonde, voileDuJour, type Camera, type Decor,
} from './decor';
import { jouerBabil, jouerCoup, jouerRonron, reglerLeSon, reveillerLeSon, sonActif } from './son';

/**
 * Page jouable. L'horloge réelle, le pointeur, le son et le stockage vivent ici, jamais dans sim/
 * ni cerveau/ : la simulation ne reçoit que des entrées datées par numéro de pas.
 */
const CLE = 'munes-j1';
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const borne = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

const toile = $<HTMLCanvasElement>('scene');
const ctx = toile.getContext('2d')!;
let dpr = 1;
const cam: Camera = { x: 20, y: 14, e: 50, l: 800, h: 600 };
/** 0 : de près, 1 : à mi-distance, 2 : vue d'ensemble, -1 : zoom libre. */
let niveau = 0;
let zoomCible = 50;

const echelle = (n: number): number => {
  const proche = borne(Math.min(cam.l, cam.h) / 6.6, 46, 112);
  // Vue d'ensemble : toute la clairière si l'écran est large ; en portrait, toute sa profondeur et on suit en largeur.
  const ensemble = Math.max(Math.min(cam.l / 43.5, cam.h / (31.5 * APLAT)), (cam.h * 0.5) / (31.5 * APLAT));
  return n === 0 ? proche : n === 2 ? ensemble : Math.sqrt(proche * ensemble);
};
const mesurer = (): void => {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  cam.l = window.innerWidth;
  cam.h = window.innerHeight;
  toile.width = Math.round(cam.l * dpr);
  toile.height = Math.round(cam.h * dpr);
  if (niveau >= 0) zoomCible = echelle(niveau);
  else zoomCible = borne(zoomCible, echelle(2) * 0.9, echelle(0) * 1.5);
};
window.addEventListener('resize', mesurer);
window.addEventListener('orientationchange', () => setTimeout(mesurer, 120));
window.visualViewport?.addEventListener('resize', mesurer);

// ───────────────────────── Partie ─────────────────────────

const alea = (): number => (crypto.getRandomValues(new Uint32Array(1))[0]! >>> 0) || 1;
const heureReelle = (): number => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };
/**
 * L'heure du jeu suit celle du joueur. Pour essayer le prototype le soir, quand elles dorment, on peut la décaler :
 * le décalage est gardé par le navigateur, la simulation ne voit qu'une heure.
 */
const CLE_DECALAGE = 'munes-j1-decalage';
let decalage = 0;
try { decalage = Number(localStorage.getItem(CLE_DECALAGE) ?? '0') || 0; } catch { /* pas de stockage */ }
const heureLocale = (): number => (((heureReelle() + decalage) % 24) + 24) % 24;
const faitNuit = (): boolean => { const h = heureReelle(); return h >= 20.5 || h < 8; };
const reglerLeJour = (enPlein: boolean): void => {
  decalage = enPlein ? 15 - heureReelle() : 0;
  try { localStorage.setItem(CLE_DECALAGE, String(decalage)); } catch { /* pas de stockage */ }
};

let genreCerveau = 'vivant';
const nouvelle = (graine: number, ame: number): Simulation => {
  const s = new Simulation(graine, fabriquer);
  s.jouer({ pas: 0, genre: 'horloge', heure: heureLocale() });
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genreCerveau, undefined, ame);
  return s;
};

let sim = nouvelle(1741, 2718);
let decor: Decor = batirDecor(sim.monde.lieux);
let vitesse = 1;
let reste = 0;
let dernier = performance.now();
const vues = new Map<string, Vue>();
const avant = new Map<string, Vec2>();
const secousses = new Map<string, number>();
type Onde = { pos: Vec2; ne: number; hauteur: number; voix: boolean };
let ondes: Onde[] = [];
type Note = { t: number; heure: number; texte: string; qui: string };
let carnet: Note[] = [];
let silencieux = false;
let aideVue = false;
/** Essai à l'aveugle : le cerveau est tiré au sort et tout ce qui le trahirait est masqué. */
let aveugle = false;
/** La Müne que la vue suit et dont la fiche parle. Toucher une Müne, ou son nom, la choisit. */
let choisie = 0;
const laMune = (): Corps | undefined => sim.monde.munes[choisie] ?? sim.monde.munes[0];
const nomDeMune = (id: string): string => {
  const ame = sim.ames.get(id);
  return ame === undefined || !sim.cerveau(id)?.genre.startsWith('vivant') ? 'Müne' : nomDe(ame);
};
/** Six robes et six couleurs de pompons : chaque âme a les siennes. Le cerveau témoin reste crème et orange. */
const ROBES: RVB[] = [[246, 233, 200], [250, 212, 188], [212, 236, 204], [228, 214, 246], [204, 228, 246], [250, 238, 168]];
const POMPONS: RVB[] = [[242, 138, 58], [48, 168, 188], [216, 82, 150], [238, 196, 52], [112, 116, 232], [226, 66, 56]];
const habitDe = (id: string): [RVB, RVB] | null => {
  const ame = sim.ames.get(id);
  if (ame === undefined || !sim.cerveau(id)?.genre.startsWith('vivant') || aveugle) return null;
  const a = Math.imul(ame ^ 0x9e37, 0x85ebca6b) >>> 0;
  return [ROBES[(a >>> 5) % 6]!, POMPONS[(a >>> 8) % 6]!];
};
const choisir = (i: number): void => {
  if (!sim.monde.munes[i]) return;
  choisie = i;
  suivre = true;
  derniereFiche = 0;
};

let mainPos: Vec2 | null = null;
let mainEnvoyee: Vec2 | null = null;
/** Où le joueur veut sa main. Au doigt, elle y va sans hâte et y reste un moment après que le doigt s'est levé. */
let mainVoulue: Vec2 | null = null;
let retraitMain = 0;
const poserMain = (pos: Vec2 | null, enDouceur = false): void => {
  mainVoulue = pos;
  retraitMain = 0;
  if (!pos || !mainPos || !enDouceur) mainPos = pos;
};
let tenu: { id: string; origine: Vec2; depuis: number; depart: Vec2 } | null = null;
/** Les derniers points du doigt pendant qu'il tient une chose : un geste vif en la lâchant la lance. */
let traine: { pos: Vec2; t: number }[] = [];
/** Où étaient, au pas d'avant, les choses qui roulent : pour les dessiner sans à-coups. */
const avantChoses = new Map<string, Vec2>();
const souffles: { t: number; x: number; y: number; ux: number; uy: number }[] = [];
/**
 * Le jeu en cours entre elles : même geste, chacune son tour, moins de dix secondes entre deux réponses.
 * Rien n'est écrit dans le cerveau : la page ne fait que reconnaître qu'elles se répondent, et compter.
 */
let jeuEnCours: { nom: string; dernier: string; pas: number; echanges: number; joueuses: Set<string> } | null = null;
const CLE_RECORDS = 'munes-j1-records';
let records: Record<string, number> = {};
try { records = JSON.parse(localStorage.getItem(CLE_RECORDS) ?? '{}') as Record<string, number>; } catch { /* pas de stockage */ }
const echange = (nom: string, qui: string, pas: number): void => {
  const j = jeuEnCours;
  if (j && j.nom === nom && pas - j.pas < 100) {
    j.pas = pas;
    if (j.dernier === qui) return;
    j.dernier = qui;
    j.joueuses.add(qui);
    j.echanges++;
    if (silencieux) return;
    if (j.echanges === 3 || j.echanges === 6 || j.echanges === 10 || j.echanges === 15) afficherNote(`⚑ ${nom} : ${[...j.joueuses].map(nomDeMune).join(' et ')} se répondent, ${j.echanges} fois de suite`);
    if (j.echanges >= 3 && j.echanges > (records[nom] ?? 0)) {
      records[nom] = j.echanges;
      try { localStorage.setItem(CLE_RECORDS, JSON.stringify(records)); } catch { /* pas de stockage */ }
    }
  } else jeuEnCours = { nom, dernier: qui, pas, echanges: 1, joueuses: new Set([qui]) };
};
/** Le dernier coup porté vers l'autre par chaque Müne : pour la fente du corps et l'éclat du choc. */
const assauts = new Map<string, { t: number; ux: number; uy: number; croise: boolean }>();
let caresse: string | null = null;
/** La caméra suit la Müne, ou reste où le joueur l'a fait glisser. */
let suivre = true;
const libre = { x: 20, y: 14 };
let glisse: { sx: number; sy: number; cx: number; cy: number; bouge: boolean; depuis: number } | null = null;
type Coeur = { x: number; y: number; ne: number; d: number };
let coeurs: Coeur[] = [];
let dernierCoeur = 0;
let derniereLigne = 0;
let derniereFiche = 0;

const installer = (s: Simulation): void => {
  sim = s;
  decor = batirDecor(sim.monde.lieux);
  vues.clear();
  avant.clear();
  ondes = [];
  carnet = [];
  choisie = 0;
  for (const e of sim.journal.exporter()) if (e.genre === 'cerveau') carnet.push({ t: e.t, heure: (sim.monde.heure0 + e.t / 3600000) % 24, texte: String(e.detail.note), qui: e.auteur });
  $('fil').innerHTML = '';
  if (!aideVue && sim.monde.munes.length === 1) afficherNote('Elle ne te connaît pas encore. Pose ta main près d’elle et laisse-la : elle s’y fait. Les fruits sont dans le buisson : tapote-le pour en faire tomber, tends-lui en un.');
  aideVue = true;
  const m = sim.monde.munes[0];
  if (m) { cam.x = m.pos.x; cam.y = m.pos.y; }
  genreCerveau = sim.cerveau(m?.id ?? 'mune-1')?.genre.startsWith('vivant') ? 'vivant' : 'temoin';
  $('temoin').textContent = genreCerveau === 'vivant' ? 'Cerveau témoin' : 'Cerveau vivant';
};

// ───────────────────────── Un pas de simulation ─────────────────────────

/**
 * Les premières fois : ce que le joueur peut vivre avec elles, coché quand cela arrive sous ses yeux.
 * Ce sont ses buts. Rien n'y est donné d'avance : chaque ligne se gagne dans la clairière.
 */
const PREMIERES: { id: string; titre: string; comment: string }[] = [
  { id: 'course', titre: 'Elle court après la balle', comment: 'Prends la balle violette et lâche-la d’un geste vif du doigt, près d’elle.' },
  { id: 'rapporte', titre: 'Elle te rapporte la balle', comment: 'Lance-la plusieurs fois. Celle qui aime porter te la ramène ; une caresse à ce moment-là, et elle y prendra goût.' },
  { id: 'renvoi', titre: 'Elle te renvoie la balle', comment: 'Lance la balle pas trop loin : celle qui te fait confiance peut taper dedans vers ta main.' },
  { id: 'passe', titre: 'Elles se renvoient la balle', comment: 'Lance la balle quand elles sont toutes les deux près de toi.' },
  { id: 'echo', titre: 'Elle répond à tes coups', comment: 'Tapote deux ou trois fois une coque, une branche ou une pierre près d’elle, puis attends.' },
  { id: 'encourage', titre: 'Tu l’encourages', comment: 'Caresse-la pendant qu’elle fait quelque chose : elle le refera plus volontiers.' },
  { id: 'main', titre: 'Elle mange dans ta main', comment: 'Prends un fruit, tiens-le près d’elle sans le lâcher.' },
  { id: 'rendu', titre: 'Tu lui rends ce que tu lui as pris', comment: 'Prends la chose qu’elle allait chercher, laisse-la réclamer, puis repose-la devant elle.' },
  { id: 'nid', titre: 'Tu garnis leur nid', comment: 'Pose trois feuilles dans le nid, une à une : elles y auront plus chaud, et cela se voit.' },
  { id: 'regarde', titre: 'Elle fait comme une aînée', comment: 'Fais naître une Müne de plus (menu). Elle ne sait rien : le fil dit qui elle regarde, puis quand elle essaie à son tour.' },
  { id: 'joute', titre: 'Elles croisent le bâton', comment: 'Pose une branche près de chacune quand elles sont ensemble et de bonne humeur. La plus hardie provoque l’autre.' },
  { id: 'lance', titre: 'Elle lance quelque chose', comment: 'Laisse-la porter une feuille, une branche, un fruit : elle finit par essayer de les lancer.' },
  { id: 'plouf', titre: 'Elle lance une chose dans l’eau', comment: 'Près du bassin, avec quelque chose dans les mains. Écoute le « plouf ».' },
  { id: 'souffle', titre: 'Elle fait voler une feuille en soufflant', comment: 'Une feuille ou une touffe d’herbe s’envole ; une coque ne bouge pas. Elle l’apprend en essayant.' },
  { id: 'nage', titre: 'Elle nage', comment: 'Celle qui aime l’eau y va d’elle-même. Elle en sort mouillée et finit par avoir froid.' },
  { id: 'eau', titre: 'Elles s’éclaboussent', comment: 'Quand l’une frappe l’eau à côté de l’autre. L’autre peut le lui rendre.' },
  { id: 'lutte', titre: 'Elles se bousculent pour jouer', comment: 'La plus hardie commence. Regarde si l’autre le lui rend.' },
  { id: 'volley', titre: 'Elles se lancent la balle', comment: 'Lance la balle entre elles : l’une l’attrape et la relance à l’autre.' },
  { id: 'caillou', titre: 'Elle lance un caillou', comment: 'Les cailloux sont assez légers pour elle, les pierres non. Elle l’apprend en essayant de les prendre.' },
  { id: 'outil', titre: 'Elle fait tomber un fruit avec un outil', comment: 'Laisse-la avoir faim près du buisson, une branche à portée. Ne l’aide pas.' },
];
const CLE_PREMIERES = 'munes-j1-premieres';
let premieres = new Set<string>();
try { premieres = new Set(JSON.parse(localStorage.getItem(CLE_PREMIERES) ?? '[]') as string[]); } catch { /* pas de stockage */ }
let dernierCoupBalle: { qui: string; pas: number } | null = null;
const gagner = (id: string): void => {
  if (premieres.has(id) || silencieux || aveugle) return;
  premieres.add(id);
  try { localStorage.setItem(CLE_PREMIERES, JSON.stringify([...premieres])); } catch { /* pas de stockage */ }
  const p = PREMIERES.find((x) => x.id === id);
  if (p) afficherNote(`★ Première fois : ${p.titre.charAt(0).toLowerCase()}${p.titre.slice(1)} (${premieres.size} sur ${PREMIERES.length})`);
  try { navigator.vibrate?.([20, 60, 20]); } catch { /* sans vibreur */ }
  derniereFiche = 0;
};
const afficherPremieres = (): void => {
  const html = PREMIERES.map((p) => premieres.has(p.id)
    ? `<li class="eu"><b>✓</b><span>${p.titre}</span></li>`
    : `<li><b>○</b><span>${p.titre}<small>${p.comment}</small></span></li>`).join('');
  if ($('premieres').innerHTML !== html) $('premieres').innerHTML = html;
  const meilleurs = Object.entries(records).sort((a, b) => b[1] - a[1]).map(([n, v]) => `${n} ${v}`).join(' · ');
  const texteRecords = meilleurs ? `Leurs plus longs échanges : ${meilleurs}` : 'Quand elles se répondent trois fois de suite, c’est un jeu : il s’inscrira ici.';
  if ($('records').textContent !== texteRecords) $('records').textContent = texteRecords;
  const titre = `À vivre avec elles · ${premieres.size} sur ${PREMIERES.length}`;
  if ($('premieresTitre').textContent !== titre) $('premieresTitre').textContent = titre;
};

const VERBES_VUS: Record<string, string> = { frapper: 'frapper', prendre: 'prendre', manger: 'manger', boire: 'boire', remplir: 'remplir', verser: 'verser' };
const signeDe = (note: string): string =>
  note.includes('ça lui plaît') || note.startsWith('se sent encouragée') || note.startsWith('n’a plus peur') || note.startsWith('ne craint plus') ? '♥'
    : note.includes('n’y arrive pas') || note.startsWith('se ravise') ? '?' : '!';

/** Ce qui mérite d'être dit au joueur : les vraies découvertes et ce qui touche à la relation. */
/** Ce qui va au fil et en bulle. Une hésitation se lit sur son corps : elle reste dans le carnet. */
const digne = (texte: string): boolean => !texte.startsWith('se ravise') && !texte.startsWith('hésite');

const afficherNote = (texte: string): void => {
  const fil = $('fil');
  const ligne = document.createElement('div');
  ligne.className = 'ligne verre';
  const i = texte.indexOf(' : ');
  if (i > 0) { const b = document.createElement('b'); b.textContent = texte.slice(0, i); ligne.append(b, texte.slice(i)); } else ligne.textContent = texte;
  fil.append(ligne);
  while (fil.children.length > 3) fil.firstElementChild!.remove();
  setTimeout(() => ligne.classList.add('ancienne'), 9000);
  setTimeout(() => ligne.remove(), 40000);
};

const unPas = (maintenant: number): void => {
  const m = sim.monde;
  for (const c of m.munes) avant.set(c.id, { x: c.pos.x, y: c.pos.y });
  avantChoses.clear();
  for (const o of m.objets.values()) if (o.vit && o.porteur === null) avantChoses.set(o.id, { x: o.pos.x, y: o.pos.y });
  // La main rejoint sans hâte l'endroit voulu quand le doigt l'a posée plus loin.
  if (mainPos && mainVoulue && mainPos !== mainVoulue) {
    const dd = distance(mainPos, mainVoulue);
    mainPos = dd < 0.45 ? mainVoulue : { x: mainPos.x + ((mainVoulue.x - mainPos.x) / dd) * 0.45, y: mainPos.y + ((mainVoulue.y - mainPos.y) / dd) * 0.45 };
  }
  // La main : une entrée par pas au plus, seulement si elle a bougé.
  if (mainPos !== mainEnvoyee && (!mainPos || !mainEnvoyee || distance(mainPos, mainEnvoyee) > 0.12)) {
    // Un doigt va plus vite qu'une main : sans rien tenir, la main suit le doigt à douze cases par seconde au plus.
    let envoi = mainPos;
    if (mainPos && mainEnvoyee && !tenu) {
      const dd = distance(mainPos, mainEnvoyee);
      if (dd > 1.2) envoi = { x: mainEnvoyee.x + ((mainPos.x - mainEnvoyee.x) / dd) * 1.2, y: mainEnvoyee.y + ((mainPos.y - mainEnvoyee.y) / dd) * 1.2 };
    }
    sim.jouer({ pas: m.pas, genre: 'main', vers: envoi });
    mainEnvoyee = envoi;
  }
  if (caresse && m.pas % 8 === 0) sim.jouer({ pas: m.pas, genre: 'caresser', mune: caresse });
  sim.pas();
  for (const c of m.munes) {
    const d = sim.dernieresDecisions.get(c.id);
    if (!d) continue;
    const v = vues.get(c.id);
    // Les premières fois se gagnent sur ce qu'elle fait vraiment, pas sur une note.
    if (d.geste === 'frapper' && (d.raison === 'tape dans la balle' || d.raison === 'passe la balle' || d.raison === 'te renvoie la balle')) {
      if (d.raison === 'te renvoie la balle') gagner('renvoi');
      gagner('course');
      if (dernierCoupBalle && dernierCoupBalle.qui !== c.id && m.pas - dernierCoupBalle.pas < 90) gagner('passe');
      dernierCoupBalle = { qui: c.id, pas: m.pas };
    }
    if (d.geste === 'poser' && d.raison === 'rapporte la balle') gagner('rapporte');
    if (d.geste === 'frapper' && (d.raison === 'croise le bâton' || d.raison === 'provoque l’autre' || d.raison === 'bouscule l’autre') || d.geste === 'pousser' || (d.geste === 'lancer' && c.fait?.geste === 'lancer')) {
      // Le corps suit le geste : une fente vers l'autre.
      const vers = d.vers ?? m.munes.find((x) => x.id === d.cible)?.pos;
      if (vers) { const dd = Math.max(0.01, distance(vers, c.pos)); assauts.set(c.id, { t: maintenant, ux: (vers.x - c.pos.x) / dd, uy: (vers.y - c.pos.y) / dd, croise: d.raison === 'croise le bâton' }); }
    }
    if (d.geste === 'frapper' && d.raison === 'croise le bâton') gagner('joute');
    if (c.fait?.geste === d.geste) {
      const surAutre = m.munes.some((x) => x.id === d.cible);
      if (d.geste === 'lancer' && d.cible?.startsWith('caillou')) gagner('caillou');
      if (d.geste === 'lancer') gagner(d.raison === 'lance à l’autre' || d.raison === 'relance la balle' ? 'volley' : d.raison === 'lance dans l’eau' ? 'plouf' : 'lance');
      if (d.geste === 'souffler' && !surAutre && m.objets.get(d.cible ?? '')?.vit) gagner('souffle');
      if (d.geste === 'pousser' && surAutre) gagner('lutte');
      if (d.geste === 'frapper' && m.lieux.some((l) => l.id === d.cible && l.genre === 'bassin') && c.fait.atteintes?.length) gagner('eau');
    }
    if (d.geste === 'nager' && c.nage) gagner('nage');
    // Le souffle se voit : trois petites bouffées qui partent vers ce qu'elle vise.
    if (d.geste === 'souffler' && c.fait?.geste === 'souffler') {
      const vers = m.objets.get(d.cible ?? '')?.pos ?? m.munes.find((x) => x.id === d.cible)?.pos;
      if (vers) { const dd = Math.max(0.01, distance(vers, c.pos)); souffles.push({ t: maintenant, x: c.pos.x, y: c.pos.y, ux: (vers.x - c.pos.x) / dd, uy: (vers.y - c.pos.y) / dd }); }
    }
    // Un jeu à deux se reconnaît à ce qu'elles se répondent : on compte les échanges et on le dit.
    if (c.fait?.geste === d.geste) {
      const surAutre = m.munes.some((x) => x.id === d.cible);
      const jeu = d.geste === 'frapper' && d.raison === 'croise le bâton' ? 'Bâton'
        : d.geste === 'pousser' && surAutre ? 'Bousculade'
        : d.geste === 'souffler' && surAutre ? 'Taquinerie'
        : d.geste === 'frapper' && c.fait.atteintes?.length ? 'Bataille d’eau'
        : d.geste === 'lancer' && (d.raison === 'lance à l’autre' || d.raison === 'relance la balle') ? 'Balle à la main'
        : d.geste === 'frapper' && (d.raison === 'passe la balle' || d.raison === 'tape dans la balle') ? 'Balle au pied' : null;
      if (jeu) echange(jeu, c.id, m.pas);
    }
    if (d.geste === 'frapper' && d.raison === 'répond') gagner('echo');
    if (d.raison === 'mange dans la main') gagner('main');
    // Lancer, pousser, souffler : le bras part comme pour un coup.
    if (v && c.fait?.geste === d.geste && (d.geste === 'lancer' || d.geste === 'pousser' || d.geste === 'souffler')) v.frappe = maintenant;
    if (d.geste === 'frapper') {
      if (v) v.frappe = maintenant;
      if (d.cible) secousses.set(d.cible, maintenant);
    }
    if (d.notes) {
      for (const brut of d.notes) {
        // Le cerveau ne connaît les autres que par leur numéro : la page leur rend leur nom.
        const texte = brut.replace(/mune-\d+/g, (id) => nomDeMune(id)).replace(/^regarde (\S+) (\w+) /, (_, qui: string, geste: string) => `regarde ${qui} ${VERBES_VUS[geste] ?? geste} `);
        carnet.push({ t: m.t, heure: m.heure(), texte, qui: c.id });
        if (texte.startsWith('se sent encouragée')) gagner('encourage');
        else if (texte.startsWith('tu lui rends')) gagner('rendu');
        else if (texte.startsWith('comprend : secoue le buisson (avec')) gagner('outil');
        else if (texte.startsWith('comprend en regardant') || texte.startsWith('fait comme ')) gagner('regarde');
        if (silencieux || aveugle || !digne(texte)) continue;
        if (v) v.bulle = { signe: signeDe(texte), jusqua: maintenant + 2400 };
        // Pas de rafale : une ligne toutes les trois secondes au plus, sauf pour ce qui touche à la main.
        if (maintenant - derniereLigne > 3000 || texte.includes('main')) { derniereLigne = maintenant; afficherNote(m.munes.length > 1 ? `${nomDeMune(c.id)} ${texte}` : texte); }
      }
    }
  }
  if (m.pas % 20 === 0 && (m.lieux.find((l) => l.genre === 'nid')?.garni ?? 0) >= 3) gagner('nid');
  if (silencieux) return;
  for (const s of m.sons) {
    const auteur = m.munes.find((c) => distance(c.pos, s.pos) < 0.01);
    const voix = !!auteur && sim.dernieresDecisions.get(auteur.id)?.geste === 'appeler';
    ondes.push({ pos: s.pos, ne: maintenant, hauteur: s.hauteur, voix });
    if (auteur && !voix) { const v = vues.get(auteur.id); if (v && maintenant - v.frappe > 50) v.sursaut = v.sursaut; }
    if (vitesse <= 8) {
      const volume = borne(1.25 - Math.hypot(s.pos.x - cam.x, (s.pos.y - cam.y) * APLAT) / (cam.l / cam.e), 0, 1);
      if (voix) jouerBabil(s.hauteur, volume, sim.ames.get(auteur!.id) ?? 0);
      else jouerCoup(s.hauteur, s.duree, volume);
    }
  }
};

// ───────────────────────── Dessin ─────────────────────────

type Piece = { y: number; dessiner: () => void };
const lucioles = Array.from({ length: 22 }, (_, i) => ({ x: h2(i, 1, 90) * 40, y: h2(i, 2, 90) * 28, p: h2(i, 3, 90) * 6.28 }));

const dessiner = (maintenant: number, alpha: number): void => {
  const m = sim.monde;
  const lum = m.lumiere();
  const mune = laMune();

  // Position affichée : entre le pas d'avant et le pas présent.
  const affiche = new Map<string, Vec2>();
  for (const c of m.munes) {
    const a = avant.get(c.id) ?? c.pos;
    affiche.set(c.id, { x: a.x + (c.pos.x - a.x) * alpha, y: a.y + (c.pos.y - a.y) * alpha });
  }

  // Caméra : elle suit la Müne en douceur, sans sortir de la clairière.
  cam.e += (zoomCible - cam.e) * 0.14;
  const demiL = cam.l / 2 / cam.e;
  const demiH = cam.h / 2 / cam.e / APLAT;
  let vx = 20;
  let vy = 14;
  if (mune && suivre) { const p = affiche.get(mune.id)!; vx = p.x; vy = p.y - 0.75 / APLAT; libre.x = vx; libre.y = vy; } else { vx = libre.x; vy = libre.y; }
  vx = demiL * 2 >= 47 ? 20 : borne(vx, -3.5 + demiL, 43.5 - demiL);
  vy = demiH * 2 >= 35 ? 13.2 : borne(vy, -4.5 + demiH, 30.5 - demiH);
  libre.x = suivre ? libre.x : vx;
  libre.y = suivre ? libre.y : vy;
  const raideur = glisse?.bouge ? 1 : 0.09;
  cam.x += (vx - cam.x) * raideur;
  cam.y += (vy - cam.y) * raideur;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#16261b';
  ctx.fillRect(0, 0, toile.width, toile.height);
  const k = dpr * cam.e;
  ctx.setTransform(k, 0, 0, k, dpr * (cam.l / 2 - cam.x * cam.e), dpr * (cam.h / 2 - cam.y * APLAT * cam.e));

  dessinerSol(ctx, decor, cam, maintenant, lum, dpr, Math.abs(zoomCible / cam.e - 1) < 0.01);
  dessinerTaches(ctx, cam, maintenant, lum);
  for (const l of m.lieux) if (l.genre === 'nid') dessinerNid(ctx, l, false);

  const lueurs: Lueur[] = [];
  const pieces: Piece[] = [];
  const sansPetits = petitsDansLeSol(cam);
  for (const e of decor.elements) {
    if (sansPetits && e.g < 1.41 && e.genre !== 'fougere' && e.genre !== 'rocher' && e.genre !== 'grandefeuille' && e.genre !== 'tronc') continue;
    const marge = e.genre === 'tronc' ? 34 : e.genre === 'rocher' || e.genre === 'grandefeuille' ? 4 : 1;
    if (Math.abs(e.x - cam.x) > demiL + marge || e.y < cam.y - demiH - 1 || e.y > cam.y + demiH + marge) continue;
    pieces.push({ y: e.y, dessiner: () => dessinerElement(ctx, e, maintenant) });
  }
  for (const l of m.lieux) {
    if (l.genre === 'nid') pieces.push({ y: l.pos.y + l.rayon * 0.2, dessiner: () => dessinerNid(ctx, l, true) });
    if (l.genre === 'buisson') {
      const sb = secousses.get(l.id);
      pieces.push({ y: l.pos.y + 0.5, dessiner: () => dessinerBuisson(ctx, l, maintenant, sb ? Math.max(0, 1 - (maintenant - sb) / 450) : 0) });
    }
    if (l.genre === 'source') pieces.push({ y: l.pos.y - l.rayon * 0.8, dessiner: () => dessinerSource(ctx, l, maintenant) });
  }
  for (const o of m.objets.values()) {
    if (o.porteur && o.porteur !== 'joueur') continue;
    const s = secousses.get(o.id);
    const secousse = s ? Math.max(0, 1 - (maintenant - s) / 260) : 0;
    // Ce qui vient d'être lancé ou soufflé vole un instant avant de retomber.
    const z = o.porteur === 'joueur' ? 0.55 : o.jete && o.vit ? Math.min(0.8, Math.hypot(o.vit.x, o.vit.y) * 1.8) : 0;
    const a = avantChoses.get(o.id);
    const ox = a ? a.x + (o.pos.x - a.x) * alpha : o.pos.x;
    const oy = a ? a.y + (o.pos.y - a.y) * alpha : o.pos.y;
    pieces.push({ y: oy + (z ? 0.3 : 0), dessiner: () => dessinerObjet(ctx, o, ox, oy, maintenant, z, false, secousse) });
  }
  for (const c of m.munes) {
    let v = vues.get(c.id);
    if (!v) { v = nouvelleVue(c, maintenant); const habit = habitDe(c.id); if (habit) { v.robe = habit[0]; v.pompon = habit[1]; } vues.set(c.id, v); }
    const d = sim.dernieresDecisions.get(c.id);
    const p = affiche.get(c.id)!;
    let regard: Vec2 | null = null;
    if (d?.regard === 'joueur') regard = m.main;
    else if (d?.regard) regard = m.objets.get(d.regard)?.pos ?? m.lieux.find((l) => l.id === d.regard)?.pos ?? null;
    else if (d?.vers && d.geste !== 'aller') regard = d.vers;
    const versToi = d?.regard === 'toi';
    if (!regard && !versToi && m.main && distance(m.main, c.pos) < 5 && !c.endormie && d?.tension === undefined) regard = m.main;
    let rival: Vec2 | null = null;
    if (d?.rival === 'joueur') rival = m.main;
    else if (d?.rival) rival = m.objets.get(d.rival)?.pos ?? m.lieux.find((l) => l.id === d.rival)?.pos ?? null;
    if (!rival && d?.rivalVers) rival = d.rivalVers;
    let dansLEau = 0;
    for (const l of m.lieux) {
      if (distance(l.pos, c.pos) > l.rayon) continue;
      if (l.genre === 'eauProfonde') dansLEau = 1;
      else if (l.genre === 'bassin' || l.genre === 'source') dansLEau = Math.max(dansLEau, 0.45);
    }
    // Au bâton, le corps part en avant à chaque coup, et un éclat marque le choc.
    const as = assauts.get(c.id);
    const age = as ? maintenant - as.t : 1e9;
    const elan = as && age < 260 ? 0.3 * Math.sin((Math.PI * age) / 260) : 0;
    const pp = elan ? { x: p.x + as!.ux * elan, y: p.y + as!.uy * elan } : { x: p.x, y: p.y };
    if (as && as.croise && age < 130) {
      const ex = p.x + as.ux * 0.7, ey = p.y + as.uy * 0.7, r = 0.1 + 0.25 * (age / 130);
      pieces.push({ y: ey + 0.5, dessiner: () => {
        ctx.fillStyle = `rgba(255,244,196,${1 - age / 130})`;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283, rr = k % 2 === 0 ? r : r * 0.35; ctx.lineTo(ex + Math.cos(a) * rr, ey - 0.45 + Math.sin(a) * rr * 0.8); }
        ctx.fill();
      } });
    }
    // Elle nage : le corps s'enfonce dans l'eau et tangue.
    if (c.nage) { dansLEau = Math.max(dansLEau, 0.72); pp.y += 0.05 * Math.sin(maintenant / 280); }
    const scene: Scene = { main: m.main, t: maintenant, lum, regard, rival, versToi, porte: c.porte ? m.objets.get(c.porte) ?? null : null, dansLEau, secousses, lueurs };
    const vue = v;
    pieces.push({ y: p.y, dessiner: () => dessinerMune(ctx, c, d, vue, pp, scene) });
  }
  for (let i = souffles.length - 1; i >= 0; i--) {
    const sf = souffles[i]!;
    const k = (maintenant - sf.t) / 450;
    if (k > 1) { souffles.splice(i, 1); continue; }
    pieces.push({ y: sf.y + 0.6, dessiner: () => {
      ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - k)})`;
      for (let n = 0; n < 3; n++) {
        const loin = 0.4 + k * (0.6 + 0.3 * n);
        ctx.beginPath();
        ctx.arc(sf.x + sf.ux * loin, sf.y + sf.uy * loin - 0.55 + 0.05 * n, 0.05 + 0.05 * k + 0.02 * n, 0, 6.3);
        ctx.fill();
      }
    } });
  }
  pieces.sort((a, b) => a.y - b.y);
  for (const p of pieces) p.dessiner();

  ondes = ondes.filter((o) => maintenant - o.ne < 700);
  for (const o of ondes) dessinerOnde(ctx, o.pos, maintenant - o.ne, o.hauteur, o.voix);
  // Caresse : la main se pose sur elle ; si elle l'accepte, des cœurs montent et elle ronronne.
  const caressee = caresse ? m.munes.find((c) => c.id === caresse) : undefined;
  const pc = caressee ? affiche.get(caressee.id) : undefined;
  if (caressee && pc && (sim.dernieresDecisions.get(caressee.id)?.confiance ?? 1) >= 0.3 && maintenant - dernierCoeur > 380) {
    dernierCoeur = maintenant;
    coeurs.push({ x: pc.x + (h2(Math.floor(maintenant), 1, 95) - 0.5) * 0.8, y: pc.y, ne: maintenant, d: h2(Math.floor(maintenant), 2, 95) - 0.5 });
    if (vitesse <= 8) jouerRonron(0.8);
  }
  coeurs = coeurs.filter((k) => maintenant - k.ne < 1300);
  ctx.font = '800 0.34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const k of coeurs) {
    const q = (maintenant - k.ne) / 1300;
    ctx.globalAlpha = Math.sin(Math.PI * q);
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText('♥', k.x + k.d * q * 0.8 + Math.sin(q * 8 + k.d * 6) * 0.08, k.y * APLAT - 1.7 - q * 1.3);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'start';
  if (m.main) {
    dessinerMain(ctx, m.main, [...m.objets.values()].some((o) => o.porteur === 'joueur'), maintenant,
      caressee && pc ? { x: pc.x, y: pc.y, taille: TAILLE[caressee.stade] ?? 1.25 } : null);
  }

  // Par-dessus : l'heure du jour, puis ce qui luit dans la nuit.
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  voileDuJour(ctx, cam.l, cam.h, lum, m.heure());
  const nuit = 1 - lum;
  if (nuit > 0.15) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (const l of lueurs) {
      const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      g.addColorStop(0, `rgba(${l.couleur},${0.85 * nuit})`);
      g.addColorStop(0.25, `rgba(${l.couleur},${0.35 * nuit})`);
      g.addColorStop(1, `rgba(${l.couleur},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    for (const f of lucioles) {
      const eclat = Math.sin(maintenant * 0.0016 + f.p * 3);
      if (eclat < 0.1) continue;
      const fx = f.x + Math.sin(maintenant * 0.0003 + f.p) * 1.6;
      const fy = f.y + Math.cos(maintenant * 0.00023 + f.p * 2) * 1.2;
      const sx = dpr * ((fx - cam.x) * cam.e + cam.l / 2);
      const sy = dpr * (((fy - cam.y) * APLAT - 0.9 - Math.sin(maintenant * 0.0007 + f.p) * 0.4) * cam.e + cam.h / 2);
      const r = dpr * cam.e * 0.3;
      if (sx < -r || sy < -r || sx > toile.width + r || sy > toile.height + r) continue;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      g.addColorStop(0, `rgba(215,255,150,${0.9 * eclat * nuit})`);
      g.addColorStop(0.2, `rgba(190,255,120,${0.3 * eclat * nuit})`);
      g.addColorStop(1, 'rgba(190,255,120,0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
};

// ───────────────────────── Fiche et panneau ─────────────────────────

const MOTS: Record<Besoin, string> = {
  faim: 'faim', soif: 'soif', sommeil: 'sommeil', vessie: 'vessie', intestin: 'ventre',
  proprete: 'saleté', chaleur: 'froid', securite: 'peur', contact: 'solitude',
};
const HUMEURS: Record<Emotion, [string, string]> = {
  joie: ['Joie', '#ffd166'], peur: ['Peur', '#b79af0'], colere: ['Colère', '#ef6a4a'],
  tristesse: ['Tristesse', '#6fa8dc'], ennui: ['Ennui', '#a9b3a6'], anxiete: ['Inquiétude', '#f0a05a'],
};
const maj = (s: string): string => (s ? s[0]!.toUpperCase() + s.slice(1) : s);
const hhmm = (h: number): string => `${String(Math.floor(h)).padStart(2, '0')} h ${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
let panneauOuvert = false;

const fiche = (): void => {
  const m = laMune();
  if (!m) return;
  const d = sim.dernieresDecisions.get(m.id);
  const ame = sim.ames.get(m.id);
  const lecture = ame !== undefined && genreCerveau === 'vivant' ? lectureAstrale(tirerGenome(ame)) : null;
  const plusieurs = sim.monde.munes.length > 1;
  const nom = aveugle ? 'Müne' : nomDeMune(m.id);
  if ($('nomTexte').textContent !== nom) $('nomTexte').textContent = nom;
  const puces = plusieurs ? sim.monde.munes.map((c, i) => `<button data-i="${i}" class="${i === choisie ? 'la' : ''}"><i style="background:rgb(${(habitDe(c.id)?.[1] ?? [242, 138, 58]).join(',')})"></i>${nomDeMune(c.id)}</button>`).join('') : '';
  if ($('qui').innerHTML !== puces) $('qui').innerHTML = puces;
  $('astre').textContent = aveugle ? 'cerveau caché' : lecture ? `née sous ${lecture.constellation}` : 'cerveau témoin';
  const conf = d?.confiance;
  const lien = conf === undefined || aveugle ? '' : conf < 0.35 ? 'Elle se méfie de toi' : conf < 0.6 ? 'Elle te tolère' : conf < 0.85 ? 'Elle te fait confiance' : 'Apprivoisée';
  if ($('fait').textContent !== lien) $('fait').textContent = lien;
  const em = d?.emotions;
  const fortes = em ? EMOTIONS.filter((k) => em[k] > 0.25).sort((a, c) => em[c] - em[a]).slice(0, 2) : [];
  const humeurs = fortes.length
    ? fortes.map((k) => `<span class="humeur"><i style="background:${HUMEURS[k][1]}"></i>${HUMEURS[k][0]}</span>`).join('')
    : `<span class="humeur"><i style="background:#8fcf7a"></i>${m.endormie ? 'Endormie' : 'Paisible'}</span>`;
  if ($('humeurs').innerHTML !== humeurs) $('humeurs').innerHTML = humeurs;
  const h = sim.monde.heure();
  const heure = `${sim.monde.lumiere() > 0.5 ? '☀' : '☾'} ${hhmm(h)}`;
  if ($('heure').textContent !== heure) $('heure').textContent = heure;
  $('suivre').style.display = suivre ? 'none' : '';
  const buts = `★ ${premieres.size} sur ${PREMIERES.length}`;
  if ($('buts').textContent !== buts) $('buts').textContent = buts;
  if (!panneauOuvert) return;
  afficherPremieres();

  $('titre').textContent = aveugle ? 'Müne' : lecture ? `${nom}, née sous ${lecture.constellation}` : 'Müne';
  $('ame').innerHTML = aveugle
    ? '<p>Essai à l’aveugle. Regarde-la vivre, joue avec elle, puis dis lequel des deux cerveaux tu crois voir : celui qui apprend, ou le témoin à seuils.</p><p><button class="bouton fort" id="reveler" style="width:100%">Révéler le cerveau</button></p>'
    : lecture
    ? `<p>${lecture.bagages.length ? `Ses bagages : elle ${lecture.bagages.join(', elle ')}.` : 'Aucun penchant marqué.'}</p><p>Son défi : ${lecture.defi}.</p><p class="note">Besoin de présence : ${Math.round(m.attention * 100)} sur 100 · habitude de la solitude : ${Math.round(m.accoutumance * 100)} sur 100.</p>`
    : '<p class="note">Le cerveau témoin n’a pas d’âme : il suit des seuils écrits et n’apprend rien. Il sert de point de comparaison.</p>';
  let jauges = BESOINS.map((k) => `<div class="jauge"><span>${maj(MOTS[k])}</span><div><i style="width:${Math.round(m.besoins[k] * 100)}%"></i></div><em>${Math.round(m.besoins[k] * 100)}</em></div>`).join('');
  if (em) jauges += '<p class="note" style="margin-top:10px">Émotions</p>' + EMOTIONS.map((k) => `<div class="jauge"><span>${HUMEURS[k][0]}</span><div><i style="width:${Math.round(em[k] * 100)}%;background:${HUMEURS[k][1]}"></i></div><em>${Math.round(em[k] * 100)}</em></div>`).join('');
  $('jauges').innerHTML = jauges;
  // Ce qu'elle fait et pourquoi, en mots : c'est un outil de lecture, rangé ici pour ne pas la réduire à une étiquette.
  const cause = (d?.pourquoi ?? '').replace(/ [0-9.]+$/, '');
  const DIT: Record<string, string> = { faim: 'elle a faim', soif: 'elle a soif', fatigue: 'elle a sommeil', vessie: 'une envie pressante', ventre: 'une envie pressante', froid: 'elle a froid', peur: 'elle a peur', solitude: 'elle se sent seule', lassitude: 'elle est lasse', plaisir: 'par plaisir', 'curiosité': 'par curiosité', 'curiosité : jamais essayé': 'pour essayer' };
  $('moment').textContent = aveugle ? '' : `En ce moment : ${d?.raison ?? '…'}${DIT[cause] ? `, ${DIT[cause]}` : ''}.`;
  const cerveau = sim.cerveau(m.id) as Partial<CerveauVivant> | undefined;
  const a = cerveau?.apercu?.();
  $('bilan').textContent = a ? `${a.souvenirs} souvenirs de gestes · ${a.peurs} endroit${a.peurs > 1 ? 's' : ''} qu’elle évite · ${carnet.filter((n) => n.qui === m.id).length} découvertes notées.` : 'Rien à noter : ce cerveau n’apprend pas.';
  $('carnet').innerHTML = carnet.filter((n) => n.qui === m.id).slice(-40).reverse().map((n) => `<li><time>${hhmm(n.heure)}</time>${n.texte.replace(/</g, '&lt;')}</li>`).join('');
  $('technique').textContent = `Temps vécu : ${(sim.monde.t / 3600000).toFixed(1)} h · graine ${sim.graine} · âme ${ame ?? '—'} · journal ${sim.journal.taille()} entrées.`;
};

const ouvrir = (oui: boolean): void => {
  panneauOuvert = oui;
  $('panneau').classList.toggle('ouvert', oui);
  $('voile').classList.toggle('ouvert', oui);
  if (oui) { fiche(); $('jour').textContent = decalage === 0 ? 'Faire comme s’il était 15 h' : 'Revenir à l’heure réelle'; }
};
$('menu').addEventListener('click', () => ouvrir(true));
$('buts').addEventListener('click', () => ouvrir(true));
$('fermer').addEventListener('click', () => ouvrir(false));
$('voile').addEventListener('click', () => ouvrir(false));

const VITESSES = [1, 8, 60, 0];
$('vitesse').addEventListener('click', () => {
  vitesse = VITESSES[(VITESSES.indexOf(vitesse) + 1) % VITESSES.length]!;
  $('vitesse').textContent = vitesse === 0 ? '❚❚' : `×${vitesse}`;
  $('vitesse').classList.toggle('actif', vitesse !== 1);
});
$('suivre').addEventListener('click', () => { suivre = true; });
$('qui').addEventListener('click', (e) => {
  const i = (e.target as HTMLElement).dataset?.i;
  if (i !== undefined) choisir(Number(i));
});
$('zoom').addEventListener('click', () => {
  niveau = niveau < 0 ? 0 : (niveau + 1) % 3;
  zoomCible = echelle(niveau);
});
$('son').addEventListener('click', () => {
  reveillerLeSon();
  reglerLeSon(!sonActif());
  $('son').style.opacity = sonActif() ? '1' : '.45';
  (document.getElementById('ondes') as unknown as SVGElement).style.display = sonActif() ? '' : 'none';
});

// ───────────────────────── Sauvegarde et absence ─────────────────────────

const message = (texte: string): void => { $('message').textContent = texte; };
const lire = (): { quand: number; sauvegarde: Sauvegarde } | null => {
  try { const brut = localStorage.getItem(CLE); return brut ? JSON.parse(brut) : null; } catch { return null; }
};
const ecrire = (): boolean => {
  try {
    sim.journal.alleger(5000);
    localStorage.setItem(CLE, JSON.stringify({ quand: Date.now(), sauvegarde: sim.sauvegarder() }));
    return true;
  } catch { return false; }
};
setInterval(() => { if (!rattrapage) ecrire(); }, 30000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { annoncer(false); if (!rattrapage) { unPas(performance.now()); ecrire(); } }
});
window.addEventListener('pagehide', () => { if (!rattrapage) ecrire(); });

$('sauver').addEventListener('click', () => message(ecrire() ? 'Partie sauvegardée dans ce navigateur. Elle l’est aussi toute seule, toutes les trente secondes.' : 'Ce navigateur refuse le stockage ici : utilise Exporter.'));
$('charger').addEventListener('click', () => {
  const s = lire();
  if (s) { installer(new Simulation(s.sauvegarde.graine, fabriquer, s.sauvegarde)); message('Partie chargée.'); } else message('Aucune sauvegarde dans ce navigateur.');
});
$('exporter').addEventListener('click', () => {
  const lien = document.createElement('a');
  lien.href = URL.createObjectURL(new Blob([JSON.stringify(sim.sauvegarder())], { type: 'application/json' }));
  lien.download = `munes-${Math.round(sim.monde.t / 3600000)}h.json`;
  lien.click();
  URL.revokeObjectURL(lien.href);
});
$<HTMLInputElement>('importer').addEventListener('change', async (e) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (!f) return;
  try { const s = JSON.parse(await f.text()) as Sauvegarde; installer(new Simulation(s.graine, fabriquer, s)); message('Partie importée.'); } catch { message('Ce fichier n’est pas une partie de MÜNES.'); }
});
$('ame').addEventListener('click', (e) => {
  if ((e.target as HTMLElement).id !== 'reveler') return;
  aveugle = false;
  document.body.classList.remove('aveugle');
  message(`C’était le cerveau ${genreCerveau === 'vivant' ? 'vivant, celui qui apprend' : 'témoin, celui à seuils'}.`);
  fiche();
});
$('aveugle').addEventListener('click', () => {
  aveugle = true;
  document.body.classList.add('aveugle');
  genreCerveau = alea() % 2 ? 'vivant' : 'temoin';
  installer(nouvelle(alea(), alea()));
  $('temoin').textContent = 'Cerveau témoin';
  message('Un cerveau a été tiré au sort. Les notes, les humeurs et les jauges sont masquées.');
  ouvrir(false);
});
/**
 * Le cœur du jeu : deux Münes d'âmes opposées qui ont déjà vécu trois jours et connaissent la main.
 * La partie est fabriquée d'avance par outils/coeur.ts. Celle qu'on quitte est mise de côté, jamais perdue.
 */
const ouvrirLeCoeur = (): void => {
  aveugle = false;
  document.body.classList.remove('aveugle');
  try { const brut = localStorage.getItem(CLE); if (brut && !brut.includes('"mune-2"')) localStorage.setItem(`${CLE}-seule`, brut); } catch { /* pas de stockage */ }
  premieres = new Set();
  records = {};
  jeuEnCours = null;
  try { localStorage.removeItem(CLE_PREMIERES); localStorage.removeItem(CLE_RECORDS); } catch { /* pas de stockage */ }
  const depart = structuredClone(coeur.sauvegarde) as unknown as Sauvegarde;
  installer(new Simulation(depart.graine, fabriquer, depart));
  carnet = structuredClone(coeur.carnet) as Note[];
  sim.jouer({ pas: sim.monde.pas, genre: 'horloge', heure: heureLocale() });
  // Le soir, elles dormiraient : le cœur du jeu s'ouvre alors en plein après-midi.
  if (faitNuit() && decalage === 0) { reglerLeJour(true); sim.jouer({ pas: sim.monde.pas, genre: 'horloge', heure: heureLocale() }); afficherNote('Il fait nuit chez toi : ici, il est 15 h, pour que tu puisses jouer. Le menu permet de revenir à l’heure réelle.'); }
  afficherNote(`${sim.monde.munes.map((c) => nomDeMune(c.id)).join(' et ')} vivent ici depuis trois jours et te connaissent. Prends la balle violette et lance-la d’un geste du doigt. L’étoile, en haut, liste ${PREMIERES.length} choses à vivre avec elles.`);
};
$('coeur').addEventListener('click', () => { ouvrirLeCoeur(); ouvrir(false); });
// Une Müne de plus : elle naît près du nid, ne connaît ni la main ni la clairière, et grandit au milieu des aînées.
$('naitre').addEventListener('click', () => {
  if (sim.monde.munes.length >= 4) { message('La clairière est pleine : quatre Münes au plus.'); return; }
  const nid = sim.monde.lieux.find((l) => l.genre === 'nid');
  const id = `mune-${sim.monde.munes.length + 1}`;
  sim.ajouterMune(id, 'jeune', { x: (nid?.pos.x ?? 20) - 2.5, y: (nid?.pos.y ?? 14) + 1 }, 'vivant', undefined, alea());
  choisir(sim.monde.munes.length - 1);
  ouvrir(false);
  afficherNote(`${nomDeMune(id)} vient de naître. Elle ne te connaît pas et ne sait rien : regarde ce qu’elle prend des autres.`);
});
const libelleJour = (): void => { $('jour').textContent = decalage === 0 ? 'Faire comme s’il était 15 h' : 'Revenir à l’heure réelle'; };
libelleJour();
$('jour').addEventListener('click', () => {
  reglerLeJour(decalage === 0);
  sim.jouer({ pas: sim.monde.pas, genre: 'horloge', heure: heureLocale() });
  libelleJour();
  message(decalage === 0 ? 'L’heure du jeu suit de nouveau la tienne.' : 'Il est 15 h dans la clairière. Celles qui dormaient se réveilleront à ton arrivée ou sous une caresse.');
});
$('nouvelle').addEventListener('click', () => {
  aveugle = false;
  document.body.classList.remove('aveugle');
  genreCerveau = 'vivant';
  installer(nouvelle(alea(), alea()));
  message('Une nouvelle Müne est née : une autre âme, tirée au sort.');
  ouvrir(false);
});
$('temoin').addEventListener('click', () => {
  aveugle = false;
  document.body.classList.remove('aveugle');
  genreCerveau = genreCerveau === 'vivant' ? 'temoin' : 'vivant';
  installer(nouvelle(alea(), alea()));
  message(genreCerveau === 'temoin' ? 'Nouvelle partie avec le cerveau témoin, pour comparer.' : 'Nouvelle partie avec le cerveau vivant.');
  ouvrir(false);
});

/**
 * Rattrapage d'une absence : la vie continue sans le joueur, puis on lui raconte.
 * Il ne bloque jamais : il s'arrête de lui-même après quelques secondes, et un bouton le passe à tout moment.
 * Ce qui n'a pas pu être rejoué est sauté ; l'heure du jeu rejoint ensuite celle du joueur.
 */
let rattrapage: { reste: number; total: number; debut: number; limite: number } | null = null;
const PLAFOND_ABSENCE = 6 * 36000;
const DUREE_RATTRAPAGE = 6000;
const lancerRattrapage = (absenceMs: number): void => {
  const pas = Math.min(PLAFOND_ABSENCE, Math.floor(absenceMs / PAS_MS));
  if (pas < 600) return;
  rattrapage = { reste: pas, total: pas, debut: carnet.length, limite: performance.now() + DUREE_RATTRAPAGE };
  silencieux = true;
  const heures = absenceMs / 3600000;
  $('retourTexte').textContent = `Tu es parti ${heures >= 1 ? `${heures.toFixed(1).replace('.', ',')} h` : `${Math.round(heures * 60)} min`}. Elle a continué de vivre : je rejoue ce qu'elle a fait.`;
  $('retourListe').innerHTML = '';
  $('retourOk').textContent = 'Passer et la retrouver';
  $('retour').classList.add('ouvert');
};
const finirRattrapage = (): void => {
  const r = rattrapage;
  if (!r) return;
  rattrapage = null;
  silencieux = false;
  try { sim.jouer({ pas: sim.monde.pas, genre: 'horloge', heure: heureLocale() }); } catch { /* l'heure restera décalée */ }
  const rejoue = (r.total - r.reste) / 600;
  const vecu = carnet.slice(r.debut).filter((n) => digne(n.texte));
  $('retourTexte').textContent += r.reste > 0 ? ` Seules les ${Math.round(rejoue)} premières minutes ont pu être rejouées sur cet appareil ; le reste est passé.` : '';
  $('retourListe').innerHTML = vecu.length
    ? vecu.slice(-6).map((n) => `<li>${n.texte.replace(/</g, '&lt;')}</li>`).join('')
    : '<li>Rien de neuf : elle a mangé, bu, dormi, et t’a peut-être attendu.</li>';
  ($('progres').firstElementChild as HTMLElement).style.width = '100%';
  $('retourOk').textContent = 'La retrouver';
  avant.clear();
  const m = laMune();
  if (m) { cam.x = m.pos.x; cam.y = m.pos.y; }
};
const poursuivreRattrapage = (): void => {
  const r = rattrapage!;
  const fin = performance.now() + 32;
  while (r.reste > 0 && performance.now() < fin) { unPas(0); r.reste--; }
  ($('progres').firstElementChild as HTMLElement).style.width = `${Math.round(100 * (1 - r.reste / r.total))}%`;
  if (r.reste <= 0 || performance.now() > r.limite) finirRattrapage();
};
/** Dit à la clairière que le joueur est là, ou qu'il s'en va : elle le sent. */
let annonce: { pas: number; la: boolean; sim: Simulation } | null = null;
const annoncer = (la: boolean): void => {
  if (rattrapage) return;
  if ((sim.monde.visite !== null) === la) return;
  // Une seule annonce par pas : elle ne prend effet qu'au pas suivant.
  if (annonce && annonce.sim === sim && annonce.pas === sim.monde.pas && annonce.la === la) return;
  annonce = { pas: sim.monde.pas, la, sim };
  sim.jouer({ pas: sim.monde.pas, genre: 'presence', la });
};
// Le bouton ferme toujours : pendant le rattrapage il l'interrompt, après il congédie le récit.
// C'est en la retrouvant que le joueur arrive : elle le remarque à ce moment-là, pas derrière le panneau.
$('retourOk').addEventListener('click', () => { finirRattrapage(); $('retour').classList.remove('ouvert'); annoncer(true); });

// ───────────────────────── La main : souris, doigt, pincement ─────────────────────────

const pointeurs = new Map<number, { x: number; y: number }>();
let pince: { ecart: number; zoom: number } | null = null;
const auSol = (e: PointerEvent): Vec2 => versMonde(cam, e.clientX, e.clientY);

const lacher = (pos: Vec2 | null, maintenant: number): void => {
  if (tenu) {
    const bref = maintenant - tenu.depuis < 320 && (!pos || distance(pos, tenu.depart) < 0.45);
    if (bref) {
      // Tapotement : l'objet reste en place et sonne.
      sim.jouer({ pas: sim.monde.pas, genre: 'deplacer', objet: tenu.id, vers: tenu.origine });
      sim.jouer({ pas: sim.monde.pas, genre: 'frapper', objet: tenu.id });
      secousses.set(tenu.id, maintenant);
    } else {
      // L'élan du doigt au moment de lâcher, en cases par pas de jeu.
      const vieux = traine.find((p) => maintenant - p.t < 140);
      const dt = vieux ? maintenant - vieux.t : 0;
      const vit = pos && vieux && dt > 25 ? { x: ((pos.x - vieux.pos.x) / dt) * PAS_MS, y: ((pos.y - vieux.pos.y) / dt) * PAS_MS } : null;
      if (pos && vit && Math.hypot(vit.x, vit.y) > 0.22) sim.jouer({ pas: sim.monde.pas, genre: 'lancer', objet: tenu.id, vers: pos, vit });
      else sim.jouer({ pas: sim.monde.pas, genre: 'deplacer', objet: tenu.id, vers: pos ?? tenu.origine });
    }
  }
  traine = [];
  tenu = null;
  caresse = null;
};

toile.addEventListener('pointerdown', (e) => {
  reveillerLeSon();
  toile.setPointerCapture(e.pointerId);
  pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const maintenant = performance.now();
  if (pointeurs.size === 2) {
    // Deux doigts : on zoome, la main se retire.
    lacher(null, maintenant);
    glisse = null;
    poserMain(null);
    const [a, b] = [...pointeurs.values()];
    pince = { ecart: Math.hypot(a!.x - b!.x, a!.y - b!.y), zoom: zoomCible };
    return;
  }
  const pos = auSol(e);
  const auDoigt = e.pointerType !== 'mouse';
  const ancienne = mainPos;
  poserMain(pos);
  // Elle, sous le doigt ? Son corps s'élève au-dessus du point où elle se tient.
  for (const c of sim.monde.munes) {
    const t = TAILLE[c.stade] ?? 1.25;
    if (Math.abs(pos.x - c.pos.x) < 0.55 * t && pos.y < c.pos.y + 0.35 && pos.y > c.pos.y - (1.5 * t) / APLAT) {
      caresse = c.id;
      if (sim.monde.munes.length > 1) { choisie = sim.monde.munes.indexOf(c); derniereFiche = 0; }
      try { navigator.vibrate?.(12); } catch { /* sans vibreur */ }
      return;
    }
  }
  let proche: string | null = null;
  let dmin = 0.6;
  for (const o of sim.monde.objets.values()) {
    if (o.porteur !== null) continue;
    const dd = Math.hypot(pos.x - o.pos.x, (pos.y - o.pos.y) * APLAT + 0.12);
    if (dd < dmin) { dmin = dd; proche = o.id; }
  }
  if (proche) {
    tenu = { id: proche, origine: { ...sim.monde.objets.get(proche)!.pos }, depuis: maintenant, depart: pos };
    sim.jouer({ pas: sim.monde.pas, genre: 'main', vers: pos });
    sim.jouer({ pas: sim.monde.pas, genre: 'saisir', objet: proche });
    mainEnvoyee = pos;
    return;
  }
  // Rien sous le doigt : glisser déplace la vue. La main vient se poser là, sans hâte si elle était ailleurs.
  if (auDoigt && ancienne) { mainPos = ancienne; poserMain(pos, true); }
  glisse = { sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, bouge: false, depuis: maintenant };
});
toile.addEventListener('pointermove', (e) => {
  if (pointeurs.has(e.pointerId)) pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pince && pointeurs.size === 2) {
    const [a, b] = [...pointeurs.values()];
    niveau = -1;
    zoomCible = borne(pince.zoom * (Math.hypot(a!.x - b!.x, a!.y - b!.y) / pince.ecart), echelle(2) * 0.9, echelle(0) * 1.5);
    return;
  }
  if (glisse && pointeurs.has(e.pointerId)) {
    const dx = e.clientX - glisse.sx;
    const dy = e.clientY - glisse.sy;
    if (!glisse.bouge && Math.hypot(dx, dy) > 9) { glisse.bouge = true; suivre = false; }
    if (glisse.bouge) { libre.x = glisse.cx - dx / cam.e; libre.y = glisse.cy - dy / cam.e / APLAT; }
    return;
  }
  if (e.pointerType !== 'mouse' && !pointeurs.has(e.pointerId)) return;
  poserMain(auSol(e));
  if (tenu) { traine.push({ pos: auSol(e), t: performance.now() }); if (traine.length > 12) traine.shift(); }
});
const fin = (e: PointerEvent): void => {
  const etait = pointeurs.size;
  pointeurs.delete(e.pointerId);
  if (pince) { if (pointeurs.size < 2) pince = null; if (etait === 2) return; }
  const pos = auSol(e);
  // Un tapotement sur le buisson le secoue : un fruit tombe s'il en reste.
  if (glisse && !glisse.bouge && performance.now() - glisse.depuis < 350) {
    const b = sim.monde.lieux.find((l) => l.genre === 'buisson' && Math.abs(pos.x - l.pos.x) < l.rayon + 0.2 && pos.y < l.pos.y + 0.9 && pos.y > l.pos.y - 3.8);
    if (b) { sim.jouer({ pas: sim.monde.pas, genre: 'secouer', lieu: b.id }); secousses.set(b.id, performance.now()); }
  }
  glisse = null;
  lacher(pos, performance.now());
  // La souris reste au-dessus de la scène. Au doigt, la main reste posée une demi-minute, puis se retire.
  if (e.pointerType === 'mouse') poserMain(pos);
  else retraitMain = performance.now() + 30000;
};
toile.addEventListener('pointerup', fin);
toile.addEventListener('pointercancel', fin);
toile.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !tenu) poserMain(null); });
toile.addEventListener('wheel', (e) => {
  e.preventDefault();
  niveau = -1;
  zoomCible = borne(zoomCible * Math.exp(-e.deltaY * 0.0015), echelle(2) * 0.9, echelle(0) * 1.5);
}, { passive: false });
toile.addEventListener('contextmenu', (e) => e.preventDefault());

// ───────────────────────── Boucle ─────────────────────────

let images = 0;
const boucle = (maintenant: number): void => {
  try {
    const ecoule = Math.min(250, maintenant - dernier);
    dernier = maintenant;
    images++;
    if (retraitMain && maintenant > retraitMain) poserMain(null);
    // Le joueur est devant la clairière dès que la page est visible et que rien ne la masque.
    if (!document.hidden && !$('retour').classList.contains('ouvert')) annoncer(true);
    if (rattrapage) poursuivreRattrapage();
    else if (vitesse > 0) {
      reste += (ecoule * vitesse) / PAS_MS;
      let n = Math.min(Math.floor(reste), 1200);
      reste -= Math.floor(reste);
      while (n-- > 0) unPas(maintenant);
    }
    // Pendant le rattrapage, tout le temps va à la simulation : une image sur vingt suffit.
    if (!rattrapage || images % 20 === 0) dessiner(maintenant, vitesse === 1 && !rattrapage ? reste : 1);
    if (maintenant - derniereFiche > 200) { derniereFiche = maintenant; fiche(); }
  } catch (erreur) {
    // Une erreur ne doit jamais figer la page : on abandonne le rattrapage en cours et on continue.
    console.error(erreur);
    if (rattrapage) { rattrapage.reste = 0; try { finirRattrapage(); } catch { rattrapage = null; silencieux = false; } }
  } finally {
    requestAnimationFrame(boucle);
  }
};

// Démarrage : reprendre la partie gardée par ce navigateur, sinon faire naître une Müne.
mesurer();
const gardee = lire();
if (gardee) {
  try {
    installer(new Simulation(gardee.sauvegarde.graine, fabriquer, gardee.sauvegarde));
    // Pendant son absence, le joueur n'était pas là : une partie gardée en pleine visite ne doit pas le croire présent.
    if (sim.monde.visite) sim.jouer({ pas: sim.monde.pas, genre: 'presence', la: false });
    lancerRattrapage(Date.now() - gardee.quand);
    if (!rattrapage) sim.jouer({ pas: sim.monde.pas, genre: 'horloge', heure: heureLocale() });
  } catch { ouvrirLeCoeur(); }
} else ouvrirLeCoeur();
cam.e = zoomCible;

// Accès pour les essais d'affichage.
(window as unknown as { munes: unknown }).munes = {
  get sim() { return sim; },
  avancer: (n: number) => { for (let i = 0; i < n; i++) unPas(performance.now()); },
  partie: (graine: number, ame: number, genre = 'vivant') => { genreCerveau = genre; installer(nouvelle(graine, ame)); },
  coeur: () => ouvrirLeCoeur(),
  choisir,
  vue: (n: number) => { niveau = n; zoomCible = echelle(n); cam.e = zoomCible; },
  heure: (h: number) => sim.jouer({ pas: sim.monde.pas, genre: 'horloge', heure: h }),
  cam,
};

requestAnimationFrame(boucle);
