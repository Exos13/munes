import type { Cerveau } from '../cerveau/interface';
import { Journal, type Entree } from './journal';
import { Monde, type EntreeJoueur, type EtatMonde } from './monde';
import { tirerGenome } from '../genome/genome';
import type { Decision, Stade, Vec2 } from './types';

/** Fabrique un cerveau d'un genre donné, neuf ou restauré depuis un état sauvegardé. */
export type Fabrique = (genre: string, graine: number, etat?: unknown) => Cerveau;

export type Sauvegarde = {
  version: 1;
  graine: number;
  monde: EtatMonde;
  cerveaux: { id: string; genre: string; etat: unknown }[];
  journal: Entree[];
  entrees: EntreeJoueur[];
  derniers: [string, string][];
  ames?: [string, number][];
};

/**
 * Fait avancer le monde et les cerveaux, pas après pas.
 * À chaque pas : entrées du joueur, perception de toutes, décisions, gestes, effets ressentis.
 */
export class Simulation {
  readonly monde: Monde;
  readonly journal: Journal;
  private cerveaux = new Map<string, Cerveau>();
  private entrees: EntreeJoueur[] = [];
  /** Dernière décision journalisée par Müne, pour n'écrire que les changements. */
  private derniers = new Map<string, string>();
  /** Décisions du dernier pas, pour les essais et le diagnostic. */
  dernieresDecisions = new Map<string, Decision>();
  /** Graine du génome de chaque Müne. */
  ames = new Map<string, number>();

  constructor(readonly graine: number, private fabrique: Fabrique, sauvegarde?: Sauvegarde) {
    if (sauvegarde) {
      this.monde = new Monde(sauvegarde.monde);
      this.journal = Journal.depuis(sauvegarde.journal);
      for (const c of sauvegarde.cerveaux) this.cerveaux.set(c.id, fabrique(c.genre, graine, c.etat));
      this.entrees = structuredClone(sauvegarde.entrees);
      this.derniers = new Map(sauvegarde.derniers);
      this.ames = new Map(sauvegarde.ames ?? []);
    } else {
      this.monde = new Monde(graine);
      this.journal = new Journal();
    }
  }

  /**
   * Fait naître une Müne. « ame » est la graine de son génome : sans elle, la graine vient de la partie.
   * Le besoin de présence du corps vient du génome quand le cerveau en a un.
   */
  ajouterMune(id: string, stade: Stade, pos: Vec2, genreCerveau: string, attention?: number, ame?: number): void {
    const rang = this.monde.munes.length + 1;
    const graineAme = (ame ?? this.graine + rang * 7919) >>> 0;
    const trait = attention ?? (genreCerveau.startsWith('vivant') ? tirerGenome(graineAme).attention : undefined);
    this.monde.ajouterMune(id, stade, pos, trait);
    this.cerveaux.set(id, this.fabrique(genreCerveau, graineAme));
    this.ames.set(id, graineAme);
    this.journal.ajouter(this.monde.t, 'naissance', id, { stade, cerveau: genreCerveau, ame: graineAme });
  }

  /** Le cerveau d'une Müne, pour le diagnostic et l'affichage seulement. */
  cerveau(id: string): Cerveau | undefined {
    return this.cerveaux.get(id);
  }

  /** Programme une entrée du joueur pour un pas à venir. */
  jouer(e: EntreeJoueur): void {
    this.entrees.push(e);
  }

  pas(): void {
    const m = this.monde;
    // 1. Entrées du joueur prévues pour ce pas, dans leur ordre d'arrivée.
    if (this.entrees.length) {
      const reste: EntreeJoueur[] = [];
      for (const e of this.entrees) {
        if (e.pas > m.pas) { reste.push(e); continue; }
        const visibleAvant = m.main !== null;
        m.appliquerEntree(e);
        // Les simples déplacements de la main ne sont pas journalisés : seulement ses gestes
        // et ses entrées ou sorties de scène.
        if (e.genre === 'horloge') this.journal.ajouter(m.t, 'monde', 'joueur', { horloge: e.heure });
        else if (e.genre === 'secouer') this.journal.ajouter(m.t, 'main', 'joueur', { geste: 'secouer', lieu: e.lieu });
        else if (e.genre === 'frapper') this.journal.ajouter(m.t, 'main', 'joueur', { geste: 'frapper', objet: e.objet });
        else if (e.genre === 'caresser') this.journal.ajouter(m.t, 'main', 'joueur', { geste: 'caresser', mune: e.mune });
        else if (e.genre === 'saisir') this.journal.ajouter(m.t, 'main', 'joueur', { geste: 'saisir', objet: e.objet });
        else if (e.genre === 'lancer') this.journal.ajouter(m.t, 'main', 'joueur', { geste: 'lancer', objet: e.objet });
        else if (e.genre === 'deplacer') this.journal.ajouter(m.t, 'main', 'joueur', { geste: 'poser', objet: e.objet, x: e.vers.x, y: e.vers.y });
        else if (e.genre === 'presence') this.journal.ajouter(m.t, 'monde', 'joueur', { presence: e.la });
        else if (visibleAvant !== (e.vers !== null)) this.journal.ajouter(m.t, 'main', 'joueur', { geste: e.vers ? 'entre' : 'sort' });
      }
      this.entrees = reste;
    }
    // 2. Toutes perçoivent le même instant, puis décident.
    const decisions: [string, Decision][] = [];
    for (const c of m.munes) {
      const cerveau = this.cerveaux.get(c.id)!;
      cerveau.percevoir(m.percevoir(c));
      decisions.push([c.id, cerveau.decider()]);
    }
    // 3. Les gestes s'appliquent dans l'ordre des naissances. Chacune ressent son effet réel.
    for (const [id, d] of decisions) {
      const c = m.munes.find((x) => x.id === id)!;
      const effet = m.appliquer(c, d);
      this.cerveaux.get(id)!.ressentir(effet);
      this.dernieresDecisions.set(id, d);
      const cle = `${d.geste}|${d.cible ?? ''}|${d.raison}`;
      let cause: number | null = null;
      if (this.derniers.get(id) !== cle) {
        this.derniers.set(id, cle);
        const detail: Record<string, string | null> = { geste: d.geste, cible: d.cible ?? null, raison: d.raison };
        if (d.pourquoi) detail.pourquoi = d.pourquoi;
        cause = this.journal.ajouter(m.t, 'decision', id, detail);
      }
      if (d.notes) for (const note of d.notes) this.journal.ajouter(m.t, 'cerveau', id, { note }, cause);
      const marquant = effet.evenement !== null ||
        (effet.reussi && ['manger', 'boire', 'frapper', 'soulager', 'prendre', 'poser', 'remplir', 'verser', 'lancer', 'souffler', 'pousser'].includes(d.geste));
      if (marquant) {
        this.journal.ajouter(m.t, 'effet', id,
          { geste: d.geste, cible: d.cible ?? null, evenement: effet.evenement, x: Math.round(c.pos.x * 100) / 100, y: Math.round(c.pos.y * 100) / 100 }, cause);
      }
    }
    m.cloreLePas();
  }

  avancer(nPas: number): void {
    for (let i = 0; i < nPas; i++) this.pas();
  }

  sauvegarder(): Sauvegarde {
    return {
      version: 1,
      graine: this.graine,
      monde: this.monde.etat(),
      cerveaux: [...this.cerveaux].map(([id, c]) => ({ id, genre: c.genre, etat: structuredClone(c.etat()) })),
      journal: this.journal.exporter(),
      entrees: structuredClone(this.entrees),
      derniers: [...this.derniers],
      ames: [...this.ames],
    };
  }

  /** Copie indépendante de la partie entière, à cet instant. */
  bifurquer(): Simulation {
    return new Simulation(this.graine, this.fabrique, this.sauvegarder());
  }
}
