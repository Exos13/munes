import { Hasard, type EtatHasard } from './hasard';
import {
  BESOINS, besoinsVides, borner, distance,
  type Besoins, type Corps, type Decision, type Effet, type Lieu, type Objet, type ObjetVu,
  type Perception, type Proprietes, type Son, type Stade, type Vec2,
} from './types';

export const LARGEUR = 40;
export const HAUTEUR = 28;
/** Durée d'un pas de simulation, en millisecondes de jeu. */
export const PAS_MS = 100;
const PAS_PAR_HEURE = 36000;

export const VUE_PORTEE = 8;
export const VUE_DEMI_ANGLE = Math.PI / 3; // cône de 120 degrés
export const OUIE_PORTEE = 12;

const p = (
  creux: number, rigide: number, long: number, souple: number, large: number,
  lourd: number, tranchant: number, comestible: number, resonant: number,
): Proprietes => ({ creux, rigide, long, souple, large, lourd, tranchant, comestible, resonant });

/** Modèles d'objets : section 4 du document de démarrage. */
export const MODELES: Record<string, Proprietes> = {
  coque: p(0.9, 0.8, 0.2, 0, 0.3, 0.2, 0, 0, 0.8),
  fruit: p(0, 0.3, 0.1, 0.2, 0.1, 0.1, 0, 0.9, 0.1),
  feuille: p(0.1, 0, 0.3, 0.9, 0.8, 0, 0, 0.1, 0),
  branche: p(0, 0.8, 0.9, 0.1, 0.1, 0.4, 0, 0, 0.4),
  pierre: p(0, 1, 0.1, 0, 0.2, 0.9, 0.3, 0, 0.3),
  ecorce: p(0.6, 0.6, 0.7, 0.2, 0.5, 0.3, 0, 0, 0.5),
  // Deux champignons qui ont tous deux l'air bons à manger. Le cèpe est trapu ; l'amanite est haute et étroite, et rend malade.
  cepe: p(0, 0.3, 0.2, 0.5, 0.5, 0.1, 0, 0.9, 0),
  amanite: p(0, 0.2, 0.7, 0.5, 0.1, 0.1, 0, 0.9, 0),
  // Une touffe d'herbe arrachée : souple et large, elle garnit le nid comme une feuille.
  herbe: p(0, 0, 0.4, 0.9, 0.7, 0.05, 0, 0, 0),
  // Un caillou : petit, dur, assez léger pour être porté et lancé. C'est lui qui fait les beaux « plouf ».
  caillou: p(0, 1, 0.05, 0, 0.05, 0.25, 0.1, 0, 0.5),
  // Une fleur cueillie : presque rien, elle s'envole au moindre souffle.
  fleur: p(0, 0, 0.3, 0.8, 0.2, 0.02, 0, 0, 0),
  // Une boule de mousse serrée : légère, ronde, elle roule quand on la pousse.
  balle: p(0, 0.1, 0, 0.9, 0.6, 0.1, 0, 0, 0.1),
};

/** Les gestes qu'une Müne peut voir une autre réussir. */
const VISIBLES_DES_AUTRES = new Set(['frapper', 'prendre', 'manger', 'boire', 'remplir', 'verser', 'lancer', 'souffler', 'pousser', 'nager']);

/** Un fruit tombé se garde deux heures. */
const DUREE_FRUIT = 2 * PAS_PAR_HEURE;

/** Montée de chaque besoin par pas, pour une jeune. Un bébé monte deux fois plus vite. */
const MONTEE: Besoins = {
  faim: 1 / (6 * PAS_PAR_HEURE),
  soif: 1 / (4 * PAS_PAR_HEURE),
  sommeil: 1 / (14 * PAS_PAR_HEURE),
  vessie: 0,
  intestin: 0,
  proprete: 1 / (24 * PAS_PAR_HEURE),
  chaleur: 0,
  securite: 0,
  contact: 1 / (10 * PAS_PAR_HEURE),
};

/** Entrée du joueur, datée par le numéro de pas où elle s'applique. */
export type EntreeJoueur =
  | { pas: number; genre: 'saisir'; objet: string }
  | { pas: number; genre: 'deplacer'; objet: string; vers: Vec2 }
  /** La main lâche ce qu'elle tient avec de l'élan : la chose part, roule ou glisse. « vit » est en cases par pas. */
  | { pas: number; genre: 'lancer'; objet: string; vers: Vec2; vit: Vec2 }
  | { pas: number; genre: 'main'; vers: Vec2 | null }
  /** La main frappe un objet : il sonne. */
  | { pas: number; genre: 'frapper'; objet: string }
  /** La main caresse une Müne. */
  | { pas: number; genre: 'caresser'; mune: string }
  /** La main secoue le buisson : un fruit tombe s'il en reste. */
  | { pas: number; genre: 'secouer'; lieu: string }
  /** Remise à l'heure : l'heure du jour du jeu rejoint celle du joueur. */
  | { pas: number; genre: 'horloge'; heure: number }
  /** Le joueur arrive devant la clairière, ou s'en va. */
  | { pas: number; genre: 'presence'; la: boolean };

export type EtatMonde = {
  pas: number;
  hasard: EtatHasard;
  objets: Objet[];
  lieux: Lieu[];
  munes: Corps[];
  sons: (Son & { pos: Vec2 })[];
  main: Vec2 | null;
  prochainId: number;
  heure0: number;
  /** Pas de l'arrivée du joueur et de son dernier geste, tant qu'il est là. */
  visite?: { arrivee: number; signe: number } | null;
};

export class Monde {
  pas = 0;
  hasard: Hasard;
  objets = new Map<string, Objet>();
  lieux: Lieu[] = [];
  munes: Corps[] = [];
  /** Sons émis au pas précédent, entendus à ce pas. */
  sons: (Son & { pos: Vec2 })[] = [];
  /** La chose que la main a frappée pendant ce pas. Ne dure qu'un pas : rien à sauvegarder. */
  private coupMain: { geste: 'frapper' | 'lancer'; objet: string } | null = null;
  /** Le pas où la main s'est posée dans la clairière. Ne sert que quatre secondes : rien à sauvegarder. */
  private mainVenue = -1000;
  private sonsNouveaux: (Son & { pos: Vec2 })[] = [];
  main: Vec2 | null = null;
  visite: { arrivee: number; signe: number } | null = null;
  private prochainId = 1;
  /** Heure du jour au premier pas, de 0 à 24. */
  heure0 = 8;
  /** Son produit par le geste en cours d'application. */
  private sonDuGeste: { hauteur: number; duree: number } | null = null;

  constructor(graine: number | EtatMonde) {
    if (typeof graine === 'number') {
      this.hasard = new Hasard(graine);
      this.poserClairiere();
    } else {
      this.hasard = new Hasard(graine.hasard);
      this.pas = graine.pas;
      for (const o of graine.objets) this.objets.set(o.id, structuredClone(o));
      this.lieux = structuredClone(graine.lieux);
      this.munes = structuredClone(graine.munes);
      for (const c of this.munes) c.caresse ??= 0;
      this.heure0 = graine.heure0 ?? 8;
      this.sons = structuredClone(graine.sons);
      this.main = graine.main ? { ...graine.main } : null;
      this.visite = graine.visite ? { ...graine.visite } : null;
      this.prochainId = graine.prochainId;
    }
  }

  get t(): number {
    return this.pas * PAS_MS;
  }

  /** Heure du jour, de 0 à 24. Une journée de jeu dure une vraie journée. */
  heure(): number {
    return (this.heure0 + this.t / 3600000) % 24;
  }

  /** Lumière du jour, de 0 (nuit) à 1 (plein jour). Aube vers 6 h, crépuscule vers 21 h. */
  lumiere(): number {
    const h = this.heure();
    return borner((h - 5.5) / 1.5) * borner((21.5 - h) / 1.5);
  }

  etat(): EtatMonde {
    return structuredClone({
      pas: this.pas,
      hasard: this.hasard.etat(),
      objets: [...this.objets.values()],
      lieux: this.lieux,
      munes: this.munes,
      sons: this.sons,
      main: this.main,
      prochainId: this.prochainId,
      heure0: this.heure0,
      visite: this.visite,
    });
  }

  private poserClairiere(): void {
    this.lieux = [
      { id: 'source', genre: 'source', pos: { x: 8, y: 7 }, rayon: 1 },
      { id: 'bassin', genre: 'bassin', pos: { x: 9, y: 9.5 }, rayon: 3 },
      { id: 'eau-profonde', genre: 'eauProfonde', pos: { x: 5, y: 14 }, rayon: 2.5 },
      { id: 'nid', genre: 'nid', pos: { x: 30, y: 18 }, rayon: 1.5 },
      { id: 'buisson', genre: 'buisson', pos: { x: 22, y: 6 }, rayon: 1.5, fruits: 3 },
    ];
    this.ajouterObjet('coque', { x: 13, y: 11 });
    this.ajouterObjet('coque', { x: 14.2, y: 12 });
    this.ajouterObjet('ecorce', { x: 12, y: 6 });
    // Un seul fruit à terre au départ : les autres sont dans le buisson, et il faut le secouer.
    this.ajouterObjet('fruit', { x: 21.2, y: 7.9 });
    for (let i = 0; i < 6; i++) this.ajouterObjet('feuille', this.auHasard());
    for (let i = 0; i < 4; i++) this.ajouterObjet('branche', this.auHasard());
    for (let i = 0; i < 3; i++) this.ajouterObjet('pierre', this.auHasard());
    this.ajouterObjet('balle', { x: 17.5, y: 16.5 });
    for (let i = 0; i < 2; i++) { this.ajouterObjet('cepe', this.auHasard()); this.ajouterObjet('amanite', this.auHasard()); }
    for (let i = 0; i < 4; i++) this.ajouterObjet('herbe', this.auHasard());
    for (let i = 0; i < 4; i++) { this.ajouterObjet('caillou', this.auHasard()); this.ajouterObjet('fleur', this.auHasard()); }
  }

  /** Un endroit de la clairiere ou une chose peut pousser ou tomber : ni dans l'eau, ni dans le nid, ni dans le buisson. */
  private auHasard(): Vec2 {
    let pos: Vec2 = { x: this.hasard.entre(3, LARGEUR - 3), y: this.hasard.entre(3, HAUTEUR - 3) };
    for (let essai = 0; essai < 12 && this.lieux.some((l) => distance(l.pos, pos) <= l.rayon + 0.9); essai++) {
      pos = { x: this.hasard.entre(3, LARGEUR - 3), y: this.hasard.entre(3, HAUTEUR - 3) };
    }
    return pos;
  }

  /** Le courant ramene au bord ce qui se trouve dans l'eau profonde : rien n'y reste hors d'atteinte. */
  private ramenerAuBord(o: Objet, eau: Lieu): void {
    const loin = distance(o.pos, eau.pos);
    // Au centre exact, il n'y a pas de cote plus proche : elle sort vers la clairiere.
    const ux = loin > 0.01 ? (o.pos.x - eau.pos.x) / loin : 1;
    const uy = loin > 0.01 ? (o.pos.y - eau.pos.y) / loin : 0;
    // Assez loin de l'eau pour qu'une Mune qui la craint ose venir la chercher.
    o.pos = { x: eau.pos.x + ux * (eau.rayon + 0.9), y: eau.pos.y + uy * (eau.rayon + 0.9) };
    delete o.dansLEau;
    delete o.vit;
    delete o.jete;
  }

  /** Un fruit se détache du buisson et tombe devant lui. */
  private faireTomber(buisson: Lieu): void {
    buisson.fruits = (buisson.fruits ?? 0) - 1;
    const a = this.hasard.entre(0.15 * Math.PI, 0.85 * Math.PI);
    const d = buisson.rayon + this.hasard.entre(0.3, 1);
    this.ajouterObjet('fruit', { x: buisson.pos.x + Math.cos(a) * d, y: buisson.pos.y + Math.sin(a) * d });
  }

  private pres(c: Vec2, r: number): Vec2 {
    const a = this.hasard.entre(0, 2 * Math.PI);
    const d = this.hasard.entre(0, r);
    return { x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d };
  }

  ajouterObjet(genre: string, pos: Vec2): Objet {
    const modele = MODELES[genre];
    if (!modele) throw new Error(`Modèle d'objet inconnu : ${genre}`);
    const o: Objet = { id: `${genre}-${this.prochainId++}`, genre, props: { ...modele }, pos: { ...pos }, contenu: 0, porteur: null, ne: this.pas };
    this.objets.set(o.id, o);
    return o;
  }

  ajouterMune(id: string, stade: Stade, pos: Vec2, attention?: number): Corps {
    const bebe = stade === 'bebe';
    const c: Corps = {
      id, stade, pos: { ...pos }, orientation: 0,
      vitesse: bebe ? 1 : 2, force: bebe ? 0.25 : 0.6, portee: 1,
      besoins: besoinsVides(), porte: null, endormie: false, mouille: 0, danger: false,
      attention: attention ?? this.hasard.entre(0.2, 1), accoutumance: 0, caresse: 0,
    };
    this.munes.push(c);
    return c;
  }

  lieuA(pos: Vec2, genre: Lieu['genre']): Lieu | undefined {
    return this.lieux.find((l) => l.genre === genre && distance(l.pos, pos) <= l.rayon);
  }

  private dansEau(pos: Vec2): boolean {
    return !!(this.lieuA(pos, 'bassin') || this.lieuA(pos, 'source') || this.lieuA(pos, 'eauProfonde'));
  }

  /** À portée d'une eau buvable, depuis le bord. */
  private presDeLEau(pos: Vec2): boolean {
    return this.lieux.some((l) => (l.genre === 'bassin' || l.genre === 'source') && distance(l.pos, pos) <= l.rayon + 0.8);
  }

  /** Bord de l'eau : glissant. */
  private surBerge(pos: Vec2): boolean {
    return this.lieux.some((l) =>
      (l.genre === 'bassin' || l.genre === 'eauProfonde') &&
      distance(l.pos, pos) > l.rayon && distance(l.pos, pos) <= l.rayon + 1.2);
  }

  /** Ce que le corps perçoit, et rien d'autre. */
  percevoir(c: Corps): Perception {
    const voit = (cible: Vec2): boolean => {
      const d = distance(c.pos, cible);
      if (d > VUE_PORTEE) return false;
      if (d < 1.2) return true; // tout contre elle : perçu sans regarder
      let ecart = Math.atan2(cible.y - c.pos.y, cible.x - c.pos.x) - c.orientation;
      ecart = Math.atan2(Math.sin(ecart), Math.cos(ecart));
      return Math.abs(ecart) <= VUE_DEMI_ANGLE;
    };
    const objets: ObjetVu[] = [];
    for (const o of this.objets.values()) {
      if (o.id === c.porte || !voit(o.pos)) continue;
      objets.push({ id: o.id, genre: o.genre, props: { ...o.props, lourd: -1 }, pos: { ...o.pos }, porteur: o.porteur, ...(o.vit && o.porteur === null ? { roule: true } : {}) });
    }
    const porte = c.porte ? this.objets.get(c.porte) : undefined;
    const acteurs: Perception['acteurs'] = [];
    for (const m of this.munes) {
      if (m.id === c.id) continue;
      // Ce qu'une autre lui fait, elle le sent sans le voir : touchée, poussée, soufflée, éclaboussée, même de dos.
      const visee = !!m.fait && !m.endormie && (m.fait.cible === c.id || !!m.fait.atteintes?.includes(c.id));
      if (voit(m.pos) || visee) acteurs.push({ id: m.id, genre: 'mune', pos: { ...m.pos }, ...(m.fait && !m.endormie ? { geste: m.fait.geste, ...(m.fait.cible ? { cible: visee ? 'toi' : m.fait.cible } : {}) } : {}) });
      // Une compagne à moins de trois cases se sent aussi sans la regarder : elle sait qu'elle est là, pas ce qu'elle fait.
      else if (distance(m.pos, c.pos) < 3) acteurs.push({ id: m.id, genre: 'mune', pos: { ...m.pos } });
    }
    // La main est grande : à moins de six cases, elle la sent même sans la regarder.
    // Un doigt se pose où il peut ; à trois cases, elle passait à côté sans la remarquer.
    // Une main qui vient de se poser se remarque de loin : pendant quatre secondes, jusqu'à seize cases.
    const vientDArriver = this.pas - this.mainVenue < 40;
    if (this.main && (voit(this.main) || distance(this.main, c.pos) < (vientDArriver ? 16 : 6))) acteurs.push({ id: 'joueur', genre: 'main', pos: { ...this.main } });
    const sons: Son[] = [];
    for (const s of this.sons) {
      if (distance(s.pos, c.pos) > OUIE_PORTEE) continue;
      const angle = Math.atan2(s.pos.y - c.pos.y, s.pos.x - c.pos.x);
      const secteur = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
      sons.push({ secteur, hauteur: s.hauteur, duree: s.duree, t: s.t });
    }
    return {
      t: this.t,
      soi: {
        pos: { ...c.pos }, orientation: c.orientation, stade: c.stade, besoins: { ...c.besoins },
        endormie: c.endormie, mouille: c.mouille, caressee: c.caresse > 0,
        porte: porte ? { id: porte.id, poids: this.poids(porte), contenu: porte.contenu } : null,
      },
      objets,
      lieux: this.lieux.filter((l) => voit(l.pos) || distance(l.pos, c.pos) <= l.rayon).map((l) => ({ ...l, pos: { ...l.pos } })),
      acteurs,
      sons,
      ...(this.coupMain && acteurs.some((x) => x.genre === 'main') ? { gesteMain: { ...this.coupMain } } : {}),
      lumiere: this.lumiere(),
      visite: this.visite ? { depuis: this.pas - this.visite.arrivee, signe: this.pas - this.visite.signe } : null,
    };
  }

  private poids(o: Objet): number {
    return o.props.lourd + 0.5 * o.contenu;
  }

  private aPortee(c: Corps, id: string | undefined): Objet | undefined {
    if (!id) return undefined;
    const o = this.objets.get(id);
    if (!o) return undefined;
    if (o.porteur === c.id) return o;
    // Ce que la main du joueur tient se touche, se prend et se mange aussi : c'est ainsi qu'on lui donne.
    return (o.porteur === null || o.porteur === 'joueur') && distance(o.pos, c.pos) <= c.portee ? o : undefined;
  }

  /** Applique le geste décidé selon les lois du monde, et rend ce qui est réellement arrivé. */
  appliquer(c: Corps, d: Decision): Effet {
    // Ce qu'elle portait n'existe plus (mangé par une autre, retiré du monde) : ses mains sont vides.
    if (c.porte && !this.objets.has(c.porte)) c.porte = null;
    const avant = { ...c.besoins };
    let reussi = false;
    let evenement: Effet['evenement'] = null;
    let elan = 0;
    let atteintes: string[] = [];
    delete c.nage;
    const b = c.besoins;
    c.endormie = d.geste === 'dormir';
    this.sonDuGeste = null;
    // Hors déplacement, elle se tourne vers ce qu'elle regarde ou ce qu'elle vise.
    if (d.geste !== 'aller' && d.geste !== 'dormir') {
      const visee = d.vers ?? (d.cible && d.cible !== c.porte ? this.objets.get(d.cible)?.pos : undefined);
      if (visee && distance(visee, c.pos) > 0.05) c.orientation = Math.atan2(visee.y - c.pos.y, visee.x - c.pos.x);
    }

    switch (d.geste) {
      case 'aller': {
        if (!d.vers) break;
        const dx = d.vers.x - c.pos.x;
        const dy = d.vers.y - c.pos.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1e-6) { reussi = true; break; }
        const charge = c.porte ? this.poids(this.objets.get(c.porte)!) : 0;
        const allure = (c.vitesse * PAS_MS / 1000) * borner(d.allure ?? 1, 0.2, 1.6) * (1 - 0.5 * borner(charge / c.force)) * (this.lieuA(c.pos, 'eauProfonde') ? 0.3 : 1);
        const pasFait = Math.min(allure, dist);
        c.orientation = Math.atan2(dy, dx);
        // La lisière borne la clairière.
        c.pos.x = borner(c.pos.x + (dx / dist) * pasFait, 1, LARGEUR - 1);
        c.pos.y = borner(c.pos.y + (dy / dist) * pasFait, 1, HAUTEUR - 1);
        reussi = true;
        if (this.surBerge(c.pos)) {
          const risque = c.stade === 'bebe' ? 0.002 : 0.0003;
          if (this.hasard.reel() < risque) {
            evenement = 'chute';
            b.securite = borner(b.securite + 0.4);
            c.mouille = 1;
          }
        }
        break;
      }
      case 'prendre': {
        const o = this.aPortee(c, d.cible);
        if (o && !c.porte && o.porteur !== c.id && this.poids(o) <= c.force) {
          o.porteur = c.id;
          c.porte = o.id;
          reussi = true;
        }
        break;
      }
      case 'poser': {
        const o = c.porte ? this.objets.get(c.porte) : undefined;
        if (o) {
          o.porteur = null;
          o.pos = { ...c.pos };
          c.porte = null;
          reussi = true;
          this.garnir(o);
        }
        break;
      }
      case 'manger': {
        const o = this.aPortee(c, d.cible);
        if (o && o.props.comestible > 0.5) {
          if (c.porte === o.id) c.porte = null;
          this.objets.delete(o.id);
          if (o.genre === 'amanite') {
            // Elle cale à peine et tord le ventre.
            b.faim = borner(b.faim - 0.08);
            b.intestin = borner(b.intestin + 0.6);
          } else {
            b.faim = borner(b.faim - 0.35);
            b.intestin = borner(b.intestin + 0.25);
          }
          reussi = true;
        }
        break;
      }
      case 'boire': {
        const o = c.porte ? this.objets.get(c.porte) : undefined;
        if (this.presDeLEau(c.pos)) {
          reussi = true;
        } else if (o && o.contenu > 0.2) {
          o.contenu = 0;
          reussi = true;
        }
        if (reussi) {
          b.soif = borner(b.soif - 0.4);
          b.vessie = borner(b.vessie + 0.3);
        }
        break;
      }
      case 'remplir': {
        const o = c.porte ? this.objets.get(c.porte) : undefined;
        if (o && o.props.creux > 0.3 && this.dansEau(c.pos)) {
          o.contenu = o.props.creux;
          reussi = true;
        }
        break;
      }
      case 'verser': {
        const o = c.porte ? this.objets.get(c.porte) : undefined;
        if (o && o.contenu > 0) {
          o.contenu = 0;
          reussi = true;
        }
        break;
      }
      case 'frapper': {
        // Frapper l'eau : elle éclabousse toutes celles qui sont à deux cases.
        const eau = this.lieux.find((l) => l.id === d.cible && (l.genre === 'bassin' || l.genre === 'source'));
        if (eau) {
          if (distance(eau.pos, c.pos) <= eau.rayon + c.portee) {
            this.emettre(c.pos, 0.55, 0.3);
            atteintes = this.munes.filter((m) => m.id !== c.id && distance(m.pos, c.pos) <= 2).map((m) => m.id);
            for (const m of this.munes) if (atteintes.includes(m.id)) m.mouille = 1;
            c.mouille = Math.max(c.mouille, 0.6);
            reussi = true;
          }
          break;
        }
        const buisson = this.lieux.find((l) => l.id === d.cible && l.genre === 'buisson');
        if (buisson) {
          // Secouer le buisson : à mains nues un fruit tombe rarement ; avec quelque chose de long et de rigide, presque à chaque coup.
          if (distance(buisson.pos, c.pos) <= buisson.rayon + c.portee) {
            this.emettre(c.pos, 0.35, 0.12);
            const outil = c.porte ? this.objets.get(c.porte) : undefined;
            const chance = 0.05 + (outil ? 0.8 * Math.min(1, (outil.props.rigide * outil.props.long) / 0.7) : 0);
            if ((buisson.fruits ?? 0) > 0 && this.hasard.reel() < chance) {
              this.faireTomber(buisson);
              reussi = true;
            }
          }
          break;
        }
        // Le bâton à deux : du sien, frapper le bâton que l'autre tient, ou la toucher du bout pour la provoquer. Rien ne blesse.
        const rivale = this.munes.find((m) => m.id !== c.id && (m.id === d.cible || (m.porte !== null && m.porte === d.cible)));
        if (rivale) {
          if (c.porte && !rivale.endormie && distance(c.pos, rivale.pos) <= 1.8) {
            const croise = rivale.porte === d.cible;
            this.emettre(c.pos, croise ? 0.75 : 0.4, croise ? 0.5 : 0.15);
            reussi = true;
          }
          break;
        }
        const o = this.aPortee(c, d.cible);
        if (o) {
          this.emettre(c.pos, borner(0.3 + 0.7 * (1 - o.props.large) - 0.2 * o.contenu), o.props.resonant * (1 - 0.5 * o.contenu));
          reussi = true;
          // Taper dans la balle la fait rouler : droit devant, ou vers l'endroit visé.
          if (o.genre === 'balle' && o.porteur === null) {
            const ux = d.vers ? d.vers.x - o.pos.x : o.pos.x - c.pos.x;
            const uy = d.vers ? d.vers.y - o.pos.y : o.pos.y - c.pos.y;
            const loin = Math.hypot(ux, uy);
            const a = (loin < 0.05 ? c.orientation : Math.atan2(uy, ux)) + this.hasard.entre(-0.2, 0.2);
            const v = d.vers ? Math.min(0.8, 0.2 + 0.075 * loin) : this.hasard.entre(0.35, 0.6);
            o.vit = { x: Math.cos(a) * v, y: Math.sin(a) * v };
          }
        }
        break;
      }
      case 'lancer': {
        // Ce qu'elle tient part vers le point visé, ou droit devant : d'autant plus vite que c'est léger.
        const o = c.porte ? this.objets.get(c.porte) : undefined;
        if (!o) break;
        const loin = d.vers ? distance(d.vers, c.pos) : 0;
        const a = d.vers && loin > 0.2 ? Math.atan2(d.vers.y - c.pos.y, d.vers.x - c.pos.x) : c.orientation;
        const max = 0.25 + 0.6 * (1 - o.props.lourd);
        const frein = o.genre === 'balle' ? 0.93 : 0.8;
        // Assez d'élan pour atteindre ce qu'elle vise, pas plus que sa force ne le permet.
        const v = d.vers ? Math.min(max, 0.1 + loin * (1 - frein)) : max;
        o.porteur = null;
        c.porte = null;
        o.pos = { ...c.pos };
        o.vit = { x: Math.cos(a) * v, y: Math.sin(a) * v };
        o.jete = true;
        c.orientation = a;
        elan = v;
        reussi = true;
        break;
      }
      case 'souffler': {
        const autre = this.munes.find((m) => m.id === d.cible && m.id !== c.id);
        if (autre) {
          // Sur une autre : une taquinerie, rien de plus.
          if (distance(autre.pos, c.pos) <= 1.6 && !autre.endormie) { reussi = true; atteintes = [autre.id]; this.emettre(c.pos, 0.9, 0.08); }
          break;
        }
        const o = this.aPortee(c, d.cible);
        if (!o || o.porteur !== null) break;
        this.emettre(c.pos, 0.9, 0.08);
        // Seul ce qui est très léger s'envole ; le reste ne bronche pas.
        if (o.props.lourd <= 0.15) {
          const a = Math.atan2(o.pos.y - c.pos.y, o.pos.x - c.pos.x) + this.hasard.entre(-0.4, 0.4);
          const v = 0.12 + 0.25 * (1 - o.props.lourd / 0.15) * (0.5 + 0.5 * o.props.souple);
          o.vit = { x: Math.cos(a) * v, y: Math.sin(a) * v };
          o.jete = true;
          elan = v;
          reussi = true;
        }
        break;
      }
      case 'pousser': {
        const autre = this.munes.find((m) => m.id === d.cible && m.id !== c.id);
        if (autre) {
          // Bousculer l'autre : elle recule d'une demi-case, jamais dans l'eau profonde.
          if (distance(autre.pos, c.pos) <= 1.3 && !autre.endormie) {
            const a = Math.atan2(autre.pos.y - c.pos.y, autre.pos.x - c.pos.x);
            const la = { x: borner(autre.pos.x + Math.cos(a) * 0.6, 1.5, LARGEUR - 1.5), y: borner(autre.pos.y + Math.sin(a) * 0.6, 1.5, HAUTEUR - 1.5) };
            if (!this.lieuA(la, 'eauProfonde')) autre.pos = la;
            this.emettre(c.pos, 0.3, 0.1);
            reussi = true;
            atteintes = [autre.id];
            elan = 0.5;
          }
          break;
        }
        const o = this.aPortee(c, d.cible);
        if (!o || o.porteur !== null) break;
        // Une chose légère glisse ; une lourde résiste.
        if (o.props.lourd <= 0.5) {
          const a = Math.atan2(o.pos.y - c.pos.y, o.pos.x - c.pos.x) + this.hasard.entre(-0.15, 0.15);
          const v = (o.genre === 'balle' ? 0.45 : 0.3) * (1 - o.props.lourd);
          o.vit = { x: Math.cos(a) * v, y: Math.sin(a) * v };
          elan = v;
          reussi = true;
        }
        break;
      }
      case 'nager': {
        // Dans le bassin : elle se mouille, se lave, et prend froid à la longue.
        const bain = this.lieuA(c.pos, 'bassin');
        if (bain) {
          // Elle avance dans l'eau, lentement, vers le point qu'elle vise, sans sortir du bassin.
          if (d.vers && distance(d.vers, bain.pos) < bain.rayon - 0.2) {
            const loin = distance(d.vers, c.pos);
            if (loin > 0.08) {
              c.orientation = Math.atan2(d.vers.y - c.pos.y, d.vers.x - c.pos.x);
              c.pos = { x: c.pos.x + ((d.vers.x - c.pos.x) / loin) * 0.05, y: c.pos.y + ((d.vers.y - c.pos.y) / loin) * 0.05 };
            }
          }
          c.nage = true;
          c.mouille = 1;
          c.besoins.proprete = borner(c.besoins.proprete - 0.004);
          reussi = true;
        }
        break;
      }
      case 'appeler':
        this.emettre(c.pos, c.stade === 'bebe' ? 0.9 : 0.7, 0.3);
        reussi = true;
        break;
      case 'toucher':
        reussi = !!this.aPortee(c, d.cible);
        break;
      case 'dormir': {
        const garni = [...this.objets.values()].some((o) => o.porteur === null && o.props.souple > 0.6 && distance(o.pos, c.pos) < 0.6);
        b.sommeil = borner(b.sommeil - (garni ? 1.3 : 1) / (4 * PAS_PAR_HEURE));
        reussi = true;
        break;
      }
      case 'soulager': {
        b.vessie = 0;
        b.intestin = 0;
        const nid = this.lieux.find((l) => l.genre === 'nid');
        if (nid && distance(nid.pos, c.pos) < 4) b.proprete = borner(b.proprete + 0.2);
        reussi = true;
        break;
      }
      case 'attendre':
        reussi = true;
        break;
    }

    this.vieillirBesoins(c);
    const auFond = !!this.lieuA(c.pos, 'eauProfonde');
    if (auFond) {
      if (!c.danger) evenement = 'danger';
      b.securite = borner(b.securite + 0.02);
    }
    c.danger = auFond;
    if (c.porte) {
      const o = this.objets.get(c.porte);
      if (o) o.pos = { ...c.pos };
    }
    const delta = besoinsVides();
    for (const k of BESOINS) delta[k] = b[k] - avant[k];
    // Ce qu'elle vient de réussir se voit : une autre Müne peut l'apprendre en la regardant.
    if (reussi && VISIBLES_DES_AUTRES.has(d.geste)) c.fait = { geste: d.geste, ...(d.cible ? { cible: d.cible } : {}), ...(atteintes.length ? { atteintes } : {}) };
    else delete c.fait;
    return { geste: d.geste, reussi, delta, evenement, son: this.sonDuGeste, ...(elan > 0 ? { elan: Math.min(1, elan) } : {}) };
  }

  private vieillirBesoins(c: Corps): void {
    const b = c.besoins;
    const facteur = c.stade === 'bebe' ? 2 : 1;
    for (const k of BESOINS) {
      if (k === 'sommeil' && c.endormie) continue;
      if (k === 'contact') continue;
      const ralenti = c.endormie && (k === 'faim' || k === 'soif') ? 0.4 : 1;
      // Le sommeil vient surtout la nuit.
      const rythme = k === 'sommeil' ? 1.8 - 1.2 * this.lumiere() : 1;
      b[k] = borner(b[k] + MONTEE[k] * facteur * ralenti * rythme);
    }
    if (c.caresse > 0) {
      c.caresse--;
      b.contact = borner(b.contact - 0.004);
      b.securite = borner(b.securite - 0.002);
    }
    // Le besoin de contact dépend du trait de naissance et de l'habitude prise.
    // Une Müne laissée seule finit par moins réclamer ; une Müne entourée reste demandeuse.
    const entouree = (this.main !== null && distance(this.main, c.pos) <= 3) ||
      this.munes.some((m) => m.id !== c.id && distance(m.pos, c.pos) <= 2);
    // L'habitude a un plafond propre à chacune : une Müne très demandeuse ne s'habitue jamais tout à fait.
    const habitudeMax = 1 - 0.8 * c.attention;
    const plafond = 1 - 0.5 * c.accoutumance;
    if (entouree) {
      b.contact = borner(b.contact - 0.001);
      // Dix minutes de présence défont la moitié de l'habitude prise.
      c.accoutumance = borner(c.accoutumance - 0.05 / 600);
    } else if (this.visite) {
      // Le joueur est là sans la toucher : le manque ne grandit plus et se calme un peu, sans que l'habitude se défasse.
      if (b.contact > 0.35) b.contact = borner(b.contact - 0.0003);
    } else {
      const montee = MONTEE.contact * facteur * (0.4 + 1.2 * c.attention);
      b.contact = Math.min(plafond, b.contact + montee);
      // Le manque qui dure installe l'habitude, lentement : environ trois jours.
      if (b.contact >= Math.min(0.6, plafond - 0.02)) {
        c.accoutumance = borner(c.accoutumance + (habitudeMax - c.accoutumance) / (72 * PAS_PAR_HEURE));
      }
    }
    if (this.dansEau(c.pos)) {
      c.mouille = 1;
      b.proprete = borner(b.proprete - 0.002);
    } else {
      c.mouille = borner(c.mouille - 0.0005);
    }
    // La nuit est fraîche hors du nid.
    const auNid = !!this.lieuA(c.pos, 'nid');
    // Un nid garni réchauffe plus vite : jusqu'à deux fois et demie.
    const garni = auNid ? this.lieuA(c.pos, 'nid')?.garni ?? 0 : 0;
    b.chaleur = borner(b.chaleur + (c.mouille > 0.3 ? 0.0002 : -0.0002) - (auNid ? 0.0005 * (1 + 0.25 * garni) : -0.00021 * (1 - this.lumiere())));
    b.securite = borner(b.securite - 0.0003);
  }

  private emettre(pos: Vec2, hauteur: number, duree: number): void {
    // L'instant précis dans le pas est tiré au hasard à graine : plus fin que le pas, et rejouable.
    this.sonsNouveaux.push({ pos: { ...pos }, secteur: 0, hauteur, duree, t: this.t + this.hasard.indice(PAS_MS) });
    this.sonDuGeste = { hauteur, duree };
  }

  appliquerEntree(e: EntreeJoueur): void {
    if (e.genre === 'presence') {
      this.visite = e.la ? { arrivee: this.pas, signe: this.pas } : null;
      return;
    }
    // Tout geste du joueur dit qu'il est encore là.
    if (this.visite && e.genre !== 'horloge' && !(e.genre === 'main' && !e.vers)) this.visite.signe = this.pas;
    if (e.genre === 'main') {
      if (this.main === null && e.vers) this.mainVenue = this.pas;
      this.main = e.vers ? { ...e.vers } : null;
      // Ce que la main tient la suit. Si la main se retire, l'objet reste où il était.
      for (const o of this.objets.values()) {
        if (o.porteur !== 'joueur') continue;
        if (this.main) o.pos = { ...this.main };
        else o.porteur = null;
      }
      return;
    }
    if (e.genre === 'secouer') {
      const l = this.lieux.find((x) => x.id === e.lieu && x.genre === 'buisson');
      if (!l) return;
      this.emettre(l.pos, 0.35, 0.12);
      if ((l.fruits ?? 0) > 0) this.faireTomber(l);
      return;
    }
    if (e.genre === 'horloge') {
      this.heure0 = (((e.heure - this.t / 3600000) % 24) + 24) % 24;
      return;
    }
    if (e.genre === 'caresser') {
      const c = this.munes.find((m) => m.id === e.mune);
      if (c) c.caresse = 15;
      return;
    }
    if (e.genre === 'frapper') {
      const o = this.objets.get(e.objet);
      if (o) { this.emettre(o.pos, borner(0.3 + 0.7 * (1 - o.props.large) - 0.2 * o.contenu), o.props.resonant * (1 - 0.5 * o.contenu)); this.coupMain = { geste: 'frapper', objet: o.id };
        // Une pichenette dans la balle la fait rouler.
        if (o.genre === 'balle' && o.porteur === null) {
          const a = this.hasard.entre(0, 2 * Math.PI);
          o.vit = { x: Math.cos(a) * 0.4, y: Math.sin(a) * 0.4 };
          this.coupMain = { geste: 'lancer', objet: o.id };
        }
      }
      return;
    }
    const o = this.objets.get(e.objet);
    if (!o || (o.porteur !== null && o.porteur !== 'joueur')) return;
    if (e.genre === 'saisir') {
      o.porteur = 'joueur';
      delete o.vit;
      return;
    }
    if (e.genre === 'lancer') {
      o.porteur = null;
      o.pos = { x: borner(e.vers.x, 1, LARGEUR - 1), y: borner(e.vers.y, 1, HAUTEUR - 1) };
      // La balle part vite et loin ; le reste glisse un peu et s'arrête.
      const v = Math.hypot(e.vit.x, e.vit.y);
      const max = o.genre === 'balle' ? 1 : 0.45;
      const k = v > max ? max / v : 1;
      if (v > 0.05) o.vit = { x: e.vit.x * k, y: e.vit.y * k };
      this.coupMain = { geste: 'lancer', objet: o.id };
      return;
    }
    o.porteur = null;
    o.pos = { x: borner(e.vers.x, 1, LARGEUR - 1), y: borner(e.vers.y, 1, HAUTEUR - 1) };
    this.garnir(o);
  }

  /**
   * Une chose souple et large posée dans le nid s'y tasse : elle le garnit, jusqu'à six.
   * C'est la première chose que le joueur, ou une Müne, peut construire.
   */
  private garnir(o: Objet): void {
    if (o.props.souple < 0.8 || o.props.large < 0.7) return;
    const nid = this.lieuA(o.pos, 'nid');
    if (!nid || (nid.garni ?? 0) >= 6) return;
    nid.garni = (nid.garni ?? 0) + 1;
    this.objets.delete(o.id);
  }

  /** Fin d'un pas : les sons deviennent audibles, le buisson redonne un fruit toutes les dix minutes. */
  cloreLePas(): void {
    this.sons = this.sonsNouveaux;
    this.sonsNouveaux = [];
    this.coupMain = null;
    // Ce qui a de l'élan avance, ralentit, rebondit mollement au bord de la clairière.
    for (const o of this.objets.values()) {
      if (!o.vit) continue;
      if (o.porteur !== null) { delete o.vit; continue; }
      o.pos.x += o.vit.x;
      o.pos.y += o.vit.y;
      if (o.pos.x < 1.5 || o.pos.x > LARGEUR - 1.5) { o.vit.x = -0.6 * o.vit.x; o.pos.x = borner(o.pos.x, 1.5, LARGEUR - 1.5); }
      if (o.pos.y < 1.5 || o.pos.y > HAUTEUR - 1.5) { o.vit.y = -0.6 * o.vit.y; o.pos.y = borner(o.pos.y, 1.5, HAUTEUR - 1.5); }
      // Ce qui entre dans l'eau s'y arrête net, avec un « plouf » qui mouille autour.
      const eau = this.lieuA(o.pos, 'bassin') ?? this.lieuA(o.pos, 'eauProfonde');
      if (eau && !o.dansLEau) {
        o.dansLEau = true;
        this.sonsNouveaux.push({ pos: { ...o.pos }, secteur: 0, hauteur: 0.25 + 0.5 * (1 - o.props.lourd), duree: 0.2 + 0.3 * o.props.lourd, t: this.t });
        for (const m of this.munes) if (distance(m.pos, o.pos) <= 1.5) m.mouille = 1;
        // Dans l'eau profonde, personne n'irait la chercher : le courant la ramène au bord.
        if (eau.genre === 'eauProfonde') this.ramenerAuBord(o, eau);
        delete o.vit;
        delete o.jete;
        continue;
      }
      if (!eau) delete o.dansLEau;
      const frein = o.genre === 'balle' ? 0.93 : o.jete ? 0.8 : 0.6;
      o.vit.x *= frein;
      o.vit.y *= frein;
      if (Math.hypot(o.vit.x, o.vit.y) < 0.012) { delete o.vit; delete o.jete; }
    }
    this.pas++;
    if (this.pas % 10 === 0) {
      // Une chose posee ou lachee dans l'eau profonde (par une Mune, par la main) n'y reste pas non plus.
      const fond = this.lieux.find((l) => l.genre === 'eauProfonde');
      if (fond) for (const o of this.objets.values()) if (o.porteur === null && !o.vit && distance(o.pos, fond.pos) <= fond.rayon) this.ramenerAuBord(o, fond);
    }
    if (this.pas % 6000 === 0) {
      // Le buisson refait un fruit toutes les dix minutes, jusqu'à quatre.
      const buisson = this.lieux.find((l) => l.genre === 'buisson');
      if (buisson && (buisson.fruits ?? 0) < 4) buisson.fruits = (buisson.fruits ?? 0) + 1;
    }
    if (this.pas % (2 * PAS_PAR_HEURE) === 0) {
      // Le buisson perd une feuille toutes les deux heures, tant qu'il y en a moins de six à terre.
      const buisson = this.lieux.find((l) => l.genre === 'buisson');
      let feuilles = 0;
      for (const o of this.objets.values()) if (o.genre === 'feuille') feuilles++;
      if (buisson && feuilles < 6) this.ajouterObjet('feuille', this.pres(buisson.pos, buisson.rayon + 2));
      // L'herbe repousse et les champignons reviennent : jamais plus de quatre touffes, ni plus de quatre champignons.
      let herbes = 0, champignons = 0, fleurs = 0;
      for (const o of this.objets.values()) { if (o.genre === 'herbe') herbes++; else if (o.genre === 'fleur') fleurs++; else if (o.genre === 'cepe' || o.genre === 'amanite') champignons++; }
      if (fleurs < 4) this.ajouterObjet('fleur', this.auHasard());
      if (herbes < 4) this.ajouterObjet('herbe', this.auHasard());
      if (champignons < 4) this.ajouterObjet(this.hasard.entre(0, 1) < 0.5 ? 'cepe' : 'amanite', this.auHasard());
      // La garniture du nid se tasse : une feuille de moins par jour.
      if (this.pas % (24 * PAS_PAR_HEURE) === 0) for (const l of this.lieux) if (l.genre === 'nid' && (l.garni ?? 0) > 0) l.garni = l.garni! - 1;
    }
    if (this.pas % 600 === 0) {
      // Un fruit resté deux heures à terre pourrit et disparaît : la clairière ne se couvre pas de fruits.
      for (const o of [...this.objets.values()]) {
        if (o.genre === 'fruit' && o.porteur === null && this.pas - (o.ne ?? 0) > DUREE_FRUIT) this.objets.delete(o.id);
      }
    }
  }
}
