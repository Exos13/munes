/** Tirage propre au génome : une suite hachée, rejouable, sans rien devoir au monde. */
class Tirage {
  private n = 0;
  constructor(private graine: number) {}
  reel(): number {
    this.n++;
    let z = (this.graine + Math.imul(this.n, 0x9e3779b9)) >>> 0;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return ((z ^ (z >>> 15)) >>> 0) / 4294967296;
  }
  entre(min: number, max: number): number { return min + (max - min) * this.reel(); }
  indice(n: number): number { return Math.floor(this.reel() * n); }
}

/**
 * Le génome : l'âme d'une Müne, tirée au sort à la naissance.
 * Il règle ce qui l'attire et comment elle réagit. Il ne dicte aucun comportement.
 */
export type Genome = {
  graine: number;
  /** Besoin de présence, de 0 à 1. Utilisé par le corps. */
  attention: number;
  /** Préférences de naissance, de 0 à 1. La plupart sont faibles, deux ou trois sont nettes. */
  pref: { son: number; aigu: number; eau: number; porter: number; nouveau: number; familier: number; main: number };
  temperament: {
    /** Accepte le risque et s'éloigne du nid. */
    audace: number;
    /** Poids donné à ce qu'elle ne connaît pas encore. */
    curiosite: number;
    /** Hésitation : choix plus ou moins tranchés. */
    temperature: number;
    /** Tient à ce qu'elle a commencé. */
    persistance: number;
    /** Vivacité : se fatigue moins vite, se repose moins. */
    energie: number;
  };
};

export const PREFERENCES = ['son', 'aigu', 'eau', 'porter', 'nouveau', 'familier', 'main'] as const;

export const tirerGenome = (graine: number): Genome => {
  const h = new Tirage((graine ^ 0x5bd1e995) >>> 0);
  const faible = (): number => 0.35 * h.reel() * h.reel();
  const pref = { son: faible(), aigu: h.reel(), eau: faible(), porter: faible(), nouveau: faible(), familier: faible(), main: faible() };
  // Deux ou trois préférences nettes, tirées au sort : ce sont ses « bagages ».
  const nettes = 2 + h.indice(2);
  const choisies = new Set<string>();
  while (choisies.size < nettes) choisies.add(['son', 'eau', 'porter', 'nouveau', 'familier', 'main'][h.indice(6)]!);
  for (const k of choisies) pref[k as keyof typeof pref] = h.entre(0.6, 1);
  return {
    graine,
    attention: h.entre(0.15, 1),
    pref,
    temperament: {
      audace: h.reel(), curiosite: h.entre(0.2, 1), temperature: h.entre(0.04, 0.2),
      persistance: h.entre(0.05, 0.35), energie: h.entre(0.2, 1),
    },
  };
};

const NOMS: Record<string, [string, string]> = {
  son: ['le Tambour', 'aime faire sonner les choses'],
  eau: ['la Source', 'est attirée par l’eau'],
  porter: ['le Porteur', 'aime tenir et transporter'],
  nouveau: ['l’Éclaireuse', 'va vers ce qu’elle ne connaît pas'],
  familier: ['le Nid', 'tient à ses lieux'],
  main: ['la Main', 'cherche ta présence'],
};

/** Le thème astral : une lecture du génome, jamais une donnée à part. */
export const lectureAstrale = (g: Genome): { constellation: string; bagages: string[]; defi: string } => {
  const tri = (['son', 'eau', 'porter', 'nouveau', 'familier', 'main'] as const)
    .map((k) => [k, g.pref[k]] as const).sort((a, b) => b[1] - a[1]);
  const bagages = tri.filter(([, v]) => v >= 0.6).map(([k]) => NOMS[k]![1]);
  const t = g.temperament;
  let defi = 'trouver ce qui la tient en éveil';
  if (g.pref.nouveau >= 0.6 && t.audace < 0.35) defi = 'désirer l’inconnu et craindre de s’éloigner';
  else if (g.pref.eau >= 0.6 && t.audace < 0.35) defi = 'aimer l’eau et en avoir peur';
  else if (g.pref.main >= 0.6 && g.attention < 0.4) defi = 'chercher ta main sans savoir la réclamer';
  else if (g.attention > 0.75 && g.pref.main < 0.3) defi = 'avoir besoin de présence sans aimer être approchée';
  else if (g.pref.familier >= 0.6 && g.pref.nouveau >= 0.6) defi = 'tenir à son nid et vouloir partir';
  else if (t.persistance > 0.28 && t.temperature > 0.15) defi = 's’obstiner sans savoir choisir';
  return { constellation: NOMS[tri[0]![0]]![0], bagages, defi };
};

/** Un nom pour la reconnaître : deux ou trois syllabes tirées de son âme. Pure lecture du génome, comme le thème. */
export const nomDe = (graine: number): string => {
  const t = new Tirage((graine ^ 0x5eed) >>> 0);
  const debut = ['Ou', 'Mi', 'Lo', 'Né', 'Ta', 'Si', 'Yu', 'Bo', 'É', 'Ka', 'Pim', 'Ro', 'Lu', 'Fa', 'Zo', 'Na'];
  const milieu = ['', '', 'li', 'mo', 'ra', 'né', 'lou', 'bi'];
  const fin = ['na', 'ne', 'ko', 'mi', 'la', 'ri', 'sha', 'ta', 'lle', 'ou', 'pa', 'no'];
  return debut[t.indice(debut.length)]! + milieu[t.indice(milieu.length)]! + fin[t.indice(fin.length)]!;
};
