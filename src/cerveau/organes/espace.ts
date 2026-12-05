/**
 * Espace de travail : une seule chose à la fois occupe son esprit, et les envies se disputent la place.
 *
 * Chaque envie en lice a une activation. À chaque pas, elle monte d'après ce que l'envie vaut,
 * retombe d'elle-même (fuite) et se fait rabattre par les autres (inhibition). La première qui
 * franchit le seuil s'embrase : elle entre dans l'espace de travail et devient ce qu'elle fait.
 *
 * Conséquence, sans règle écrite : une envie qui domine s'embrase en une demi-seconde ; deux envies
 * presque à égalité se tiennent en respect, la meneuse change, et la décision prend plusieurs
 * secondes. C'est de là que vient l'hésitation.
 *
 * Modèle : accumulateurs concurrents à fuite (Usher et McClelland, 2001). Première version : le
 * contenu diffusé n'est lu que par la volonté et par le jeu d'acteur ; mémoire et émotions n'y
 * sont pas encore branchées.
 */

export type EtatEspace = { cles: string[]; a: number[]; pas: number; meneuse: string | null; bascules: number };

export type Entree = {
  cle: string;
  /** Ce que vaut l'envie, de 0 à 1 : la meilleure vaut 1. */
  force: number;
  /** De 0 (elle sait ce que ça donne) à 1 (elle l'ignore) : l'inconnu rend l'activation plus agitée. */
  incertitude: number;
};

const SEUIL = 1;
const FUITE = 0.3;
const INHIBITION = 0.8;
const BRUIT = 0.045;
/** Passé ce nombre de pas, l'envie de trancher grandit : elle ne reste pas plantée là. */
const PATIENCE = 45;
const LIMITE = 90;

export class Espace {
  private cles: string[] = [];
  private a: number[] = [];
  /** Pas écoulés depuis l'ouverture de la concurrence. */
  pas = 0;
  meneuse: string | null = null;
  /** Nombre de fois où la meneuse a changé. */
  bascules = 0;

  constructor(etat?: EtatEspace) {
    if (etat) {
      this.cles = [...etat.cles];
      this.a = [...etat.a];
      this.pas = etat.pas;
      this.meneuse = etat.meneuse;
      this.bascules = etat.bascules;
    }
  }

  /** Vide l'espace : une nouvelle concurrence commence. */
  ouvrir(): void {
    this.cles = [];
    this.a = [];
    this.pas = 0;
    this.meneuse = null;
    this.bascules = 0;
  }

  /**
   * Un pas de concurrence. Rend la clé de l'envie qui s'embrase, ou null si rien n'est tranché.
   * « gain » règle la vitesse (l'éveil), « agitation » le bruit (le tempérament, l'âge),
   * « hasard » rend un réel entre 0 et 1.
   */
  avancer(entrees: Entree[], gain: number, agitation: number, hasard: () => number): string | null {
    // Les envies qui restent gardent leur activation ; les nouvelles partent de zéro.
    const a = entrees.map((e) => { const i = this.cles.indexOf(e.cle); return i >= 0 ? this.a[i]! : 0; });
    this.cles = entrees.map((e) => e.cle);
    this.pas++;
    let somme = 0;
    for (const v of a) somme += v;
    const presse = this.pas > PATIENCE ? (this.pas - PATIENCE) * 0.04 : 0;
    const suite = a.map((v, i) => {
      const e = entrees[i]!;
      const alea = (hasard() + hasard() - 1) * BRUIT * agitation * (1 + 1.5 * e.incertitude);
      const pousse = e.force + (this.cles[i] === this.meneuse ? presse : 0);
      return Math.max(0, v + gain * (pousse - FUITE * v - INHIBITION * (somme - v)) + alea);
    });
    this.a = suite;
    let tete = 0;
    for (let i = 1; i < suite.length; i++) if (suite[i]! > suite[tete]!) tete = i;
    const cle = this.cles[tete] ?? null;
    if (cle !== this.meneuse) {
      if (this.meneuse !== null && this.pas > 3) this.bascules++;
      this.meneuse = cle;
    }
    if (cle !== null && (suite[tete]! >= SEUIL || this.pas >= LIMITE)) return cle;
    return null;
  }

  /** L'envie qui talonne la meneuse, s'il y en a une. */
  get rivale(): string | null {
    let tete = -1;
    let second = -1;
    for (let i = 0; i < this.a.length; i++) {
      if (tete < 0 || this.a[i]! > this.a[tete]!) { second = tete; tete = i; }
      else if (second < 0 || this.a[i]! > this.a[second]!) second = i;
    }
    return second >= 0 && this.a[second]! > 0.02 ? this.cles[second]! : null;
  }

  /** De 0 (une envie domine) à 1 (deux envies à égalité). */
  get tension(): number {
    let tete = 0;
    let second = 0;
    for (const v of this.a) {
      if (v > tete) { second = tete; tete = v; }
      else if (v > second) second = v;
    }
    return tete > 0.05 ? second / tete : 0;
  }

  /** Activation de la meneuse, de 0 au seuil. */
  get avance(): number {
    let tete = 0;
    for (const v of this.a) if (v > tete) tete = v;
    return tete / SEUIL;
  }

  etat(): EtatEspace {
    return { cles: [...this.cles], a: [...this.a], pas: this.pas, meneuse: this.meneuse, bascules: this.bascules };
  }
}
