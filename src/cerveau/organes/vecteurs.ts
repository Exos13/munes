/**
 * Calcul hyperdimensionnel : tout ce qu'elle perçoit devient un grand vecteur de +1 et de -1.
 * Lier, superposer et comparer suffisent à former des souvenirs et à généraliser :
 * une chose creuse jamais vue ressemble à une coque.
 * L'alphabet vient de la graine du génome : deux Münes ne codent pas le monde de la même façon.
 */
export const D = 512;
export type HV = Int8Array;

const melange = (a: number): number => {
  let z = a >>> 0;
  z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
  z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
  return (z ^ (z >>> 15)) >>> 0;
};

const cleDe = (texte: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i++) h = Math.imul(h ^ texte.charCodeAt(i), 0x01000193);
  return h >>> 0;
};

export const lier = (a: HV, b: HV): HV => {
  const r = new Int8Array(D);
  for (let i = 0; i < D; i++) r[i] = a[i]! * b[i]!;
  return r;
};

export const superposer = (vs: HV[]): HV => {
  const r = new Int8Array(D);
  for (let i = 0; i < D; i++) {
    let s = 0;
    for (const v of vs) s += v[i]!;
    r[i] = s >= 0 ? 1 : -1;
  }
  return r;
};

export const ressemblance = (a: HV, b: HV): number => {
  let s = 0;
  for (let i = 0; i < D; i++) s += a[i]! * b[i]!;
  return s / D;
};

export class Alphabet {
  private cache = new Map<string, HV>();
  constructor(private graine: number) {}

  /** Vecteur d'un symbole : un rôle, un geste, un lieu. */
  symbole(nom: string): HV {
    let v = this.cache.get(nom);
    if (!v) {
      v = new Int8Array(D);
      const base = melange(this.graine ^ cleDe(nom));
      for (let i = 0; i < D; i++) v[i] = melange(base + Math.imul(i + 1, 0x9e3779b9)) & 1 ? 1 : -1;
      this.cache.set(nom, v);
    }
    return v;
  }

  /** Vecteur d'une valeur de 0 à 1 : deux valeurs proches donnent deux vecteurs proches. */
  niveau(nom: string, valeur: number): HV {
    const cran = Math.round(Math.min(1, Math.max(0, valeur)) * 10);
    const cle = `${nom}#${cran}`;
    let v = this.cache.get(cle);
    if (!v) {
      const bas = this.symbole(`${nom}:bas`);
      const haut = this.symbole(`${nom}:haut`);
      const seuil = (cran / 10) * D;
      v = new Int8Array(D);
      for (let i = 0; i < D; i++) v[i] = i < seuil ? haut[i]! : bas[i]!;
      this.cache.set(cle, v);
    }
    return v;
  }
}
