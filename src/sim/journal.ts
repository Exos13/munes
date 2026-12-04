/**
 * Journal des causes : tout événement du monde et toute décision d'un cerveau s'y ajoutent,
 * dans l'ordre, avec leur cause. Rien n'y est modifié après coup.
 * Il sert au carnet du joueur, à la provenance d'un savoir, aux essais et au diagnostic.
 */
export type Entree = {
  /** Numéro d'ordre, attribué par le journal. */
  n: number;
  /** Instant en millisecondes de jeu. Plus fin que le pas de simulation, pour le rythme. */
  t: number;
  /** Nature de l'événement, par exemple « geste », « effet », « decision », « main ». */
  genre: string;
  /** Qui en est l'auteur : identifiant d'une Müne, « joueur » ou « monde ». */
  auteur: string;
  /** Numéro de l'entrée qui a causé celle-ci, si elle est connue. */
  cause: number | null;
  /** Détails propres au genre. Valeurs simples uniquement, pour une empreinte stable. */
  detail: Record<string, string | number | boolean | null>;
};

export class Journal {
  private entrees: Entree[] = [];

  ajouter(
    t: number,
    genre: string,
    auteur: string,
    detail: Entree['detail'] = {},
    cause: number | null = null,
  ): number {
    const n = this.entrees.length;
    this.entrees.push({ n, t, genre, auteur, cause, detail });
    return n;
  }

  taille(): number {
    return this.entrees.length;
  }

  lire(n: number): Entree | undefined {
    return this.entrees[n];
  }

  /** Remonte la chaîne des causes d'une entrée, de la plus récente à l'origine. */
  remonter(n: number): Entree[] {
    const chaine: Entree[] = [];
    let courant = this.entrees[n];
    while (courant) {
      chaine.push(courant);
      courant = courant.cause === null ? undefined : this.entrees[courant.cause];
    }
    return chaine;
  }

  /** Empreinte du journal entier (FNV-1a sur 32 bits). Deux vies identiques ont la même. */
  empreinte(): string {
    let h = 0x811c9dc5;
    for (const e of this.entrees) {
      const cles = Object.keys(e.detail).sort();
      const ligne =
        `${e.n}|${e.t}|${e.genre}|${e.auteur}|${e.cause}|` +
        cles.map((c) => `${c}=${String(e.detail[c])}`).join(',');
      for (let i = 0; i < ligne.length; i++) {
        h ^= ligne.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  /** Toutes les entrées, pour la sauvegarde. */
  exporter(): Entree[] {
    return this.entrees.map((e) => ({ ...e, detail: { ...e.detail } }));
  }

  static depuis(entrees: Entree[]): Journal {
    const j = new Journal();
    j.entrees = entrees.map((e) => ({ ...e, detail: { ...e.detail } }));
    return j;
  }

  /** Copie indépendante, pour la bifurcation d'une partie. */
  bifurquer(): Journal {
    const copie = new Journal();
    copie.entrees = this.entrees.map((e) => ({ ...e, detail: { ...e.detail } }));
    return copie;
  }
}
