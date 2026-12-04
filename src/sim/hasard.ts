/**
 * Hasard à graine (générateur sfc32).
 * Seule source de hasard autorisée dans sim/ et cerveau/ : ni Math.random ni Date.now.
 * L'état tient en quatre entiers, se copie et se sauvegarde tel quel.
 */
export type EtatHasard = [number, number, number, number];

export class Hasard {
  private a: number;
  private b: number;
  private c: number;
  private d: number;

  constructor(graine: number | EtatHasard) {
    if (typeof graine === 'number') {
      // Dérive quatre mots à partir d'une graine entière (splitmix32).
      let s = graine >>> 0;
      const mot = (): number => {
        s = (s + 0x9e3779b9) >>> 0;
        let z = s;
        z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
        z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
        return (z ^ (z >>> 15)) >>> 0;
      };
      this.a = mot();
      this.b = mot();
      this.c = mot();
      this.d = 1;
      for (let i = 0; i < 12; i++) this.entier32();
    } else {
      [this.a, this.b, this.c, this.d] = graine;
    }
  }

  /** Entier non signé sur 32 bits. */
  entier32(): number {
    const t = (((this.a + this.b) >>> 0) + this.d) >>> 0;
    this.d = (this.d + 1) >>> 0;
    this.a = (this.b ^ (this.b >>> 9)) >>> 0;
    this.b = (this.c + (this.c << 3)) >>> 0;
    this.c = ((this.c << 21) | (this.c >>> 11)) >>> 0;
    this.c = (this.c + t) >>> 0;
    return t;
  }

  /** Réel dans [0, 1). */
  reel(): number {
    return this.entier32() / 4294967296;
  }

  /** Réel dans [min, max). */
  entre(min: number, max: number): number {
    return min + (max - min) * this.reel();
  }

  /** Entier dans [0, n). */
  indice(n: number): number {
    return Math.floor(this.reel() * n);
  }

  /** Copie de l'état, pour la sauvegarde et la bifurcation. */
  etat(): EtatHasard {
    return [this.a, this.b, this.c, this.d];
  }

  /** Générateur indépendant, identique à celui-ci à cet instant. */
  bifurquer(): Hasard {
    return new Hasard(this.etat());
  }

  /** Générateur dérivé, propre à un usage (une Müne, un organe) et stable d'une exécution à l'autre. */
  deriver(etiquette: number): Hasard {
    return new Hasard((this.a ^ Math.imul(etiquette + 1, 0x85ebca6b)) >>> 0);
  }
}
