/**
 * Oscillateurs couplés : le rythme propre d'une Müne.
 *
 * Quatre horloges de phase, de la plus rapide à la plus lente :
 *  - le souffle (quelques secondes) ;
 *  - l'attention (deux secondes environ) : à chaque tour, elle remet en question ce qu'elle fait ;
 *  - l'agitation (une dizaine de secondes) : à chaque tour, un petit geste au repos ;
 *  - l'élan (un quart d'heure à trois quarts d'heure) : des périodes où elle s'active, d'autres où elle se pose.
 *
 * Leurs périodes viennent de l'âme : deux Münes n'ont pas le même tempo. Elles sont couplées de
 * deux façons : l'éveil, la lumière et l'élan pressent ou ralentissent les horloges, et les trois
 * plus rapides tirent sur la phase l'une de l'autre (terme de Kuramoto), si bien qu'elles
 * s'accrochent par moments et se décrochent à d'autres.
 *
 * Première version. Ce qui manque : le couplage entre deux Münes (appels, tambour), prévu quand il y en aura deux.
 */

export type EtatOscillateurs = { phases: number[]; battements: number };

const SOUFFLE = 0;
const ATTENTION = 1;
const AGITATION = 2;
const ELAN = 3;

/**
 * Couplages : [celle qui subit, celle qui tire, force, nombre de tours de la première pour un tour de la seconde].
 * L'attention tend à faire deux tours par souffle, le souffle trois par tour d'agitation.
 */
const COUPLAGES: [number, number, number, number][] = [
  [ATTENTION, SOUFFLE, 0.004, 2],
  [SOUFFLE, AGITATION, 0.002, 3],
];

const hacher = (graine: number, n: number): number => {
  let z = (graine + Math.imul(n, 0x9e3779b9)) >>> 0;
  z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
  z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
  return ((z ^ (z >>> 15)) >>> 0) / 4294967296;
};

export class Oscillateurs {
  /** Période propre de chaque horloge, en pas de simulation. */
  readonly periodes: number[];
  private phases: number[];
  /** Nombre de tours complets de l'agitation depuis la naissance. */
  battements = 0;
  /** Vrai le pas où l'horloge de l'attention boucle. */
  tic = false;

  constructor(graine: number, energie: number, etat?: EtatOscillateurs) {
    const h = (n: number): number => hacher((graine ^ 0x2545f491) >>> 0, n);
    this.periodes = [
      28 + 18 * h(1),
      14 + 12 * h(2),
      (60 + 80 * h(3)) * (1.25 - 0.5 * energie),
      (7200 + 16800 * h(4)) * (1.2 - 0.4 * energie),
    ];
    this.phases = etat ? [...etat.phases] : [h(5), h(6), h(7), h(8)];
    this.battements = etat?.battements ?? 0;
  }

  /** Un pas de simulation. L'éveil presse les horloges rapides ; la lumière porte l'élan. */
  avancer(eveil: number, lumiere: number, endormie: boolean): void {
    const p = this.phases;
    const vif = endormie ? 0.55 : 0.7 + 0.6 * eveil;
    const allures = [vif, vif, endormie ? 0.4 : (0.6 + 0.8 * eveil) * (0.8 + 0.4 * this.elan), 0.8 + 0.4 * lumiere];
    const avant = [...p];
    for (let i = 0; i < 4; i++) p[i] = avant[i]! + allures[i]! / this.periodes[i]!;
    for (const [qui, par, force, rapport] of COUPLAGES) {
      p[qui] = p[qui]! + force * Math.sin(2 * Math.PI * (avant[par]! * rapport - avant[qui]!));
    }
    this.tic = p[ATTENTION]! >= 1;
    if (p[AGITATION]! >= 1) this.battements++;
    for (let i = 0; i < 4; i++) p[i] = p[i]! - Math.floor(p[i]!);
  }

  /** Phase du souffle, de 0 à 1. */
  get souffle(): number {
    return this.phases[SOUFFLE]!;
  }

  /** Élan du moment, de 0 (se poser) à 1 (s'activer). */
  get elan(): number {
    return 0.5 + 0.5 * Math.sin(2 * Math.PI * this.phases[ELAN]!);
  }

  etat(): EtatOscillateurs {
    return { phases: [...this.phases], battements: this.battements };
  }
}
