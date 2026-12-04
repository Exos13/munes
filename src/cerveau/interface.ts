import type { Decision, Effet, Perception } from '../sim/types';

/**
 * Le monde ne connaît un cerveau que par ces appels.
 * Tout cerveau qui les respecte se branche : le témoin, le cerveau complet, ou une variante.
 */
export interface Cerveau {
  readonly genre: string;
  /** Reçoit ce que le corps perçoit à ce pas. Jamais l'état réel du monde. */
  percevoir(p: Perception): void;
  /** Rend un geste, un regard et la raison lisible de ce choix. */
  decider(): Decision;
  /** Reçoit ce qui est réellement arrivé après le geste. */
  ressentir(e: Effet): void;
  /** État complet, sérialisable, réimportable à l'identique. */
  etat(): unknown;
}

/** Interrupteurs des organes expérimentaux. Chacun a un repli quand il est coupé. */
export type Interrupteurs = {
  vecteurs: boolean;
  liquide: boolean;
  oscillateurs: boolean;
  espace: boolean;
  inferenceActive: boolean;
  programmes: boolean;
  sommeil: boolean;
  langue: boolean;
};

export const TOUT_COUPE: Interrupteurs = {
  vecteurs: false, liquide: false, oscillateurs: false, espace: false,
  inferenceActive: false, programmes: false, sommeil: false, langue: false,
};
