import type { Cerveau } from './interface';
import { CerveauTemoin, type EtatTemoin } from './temoin/temoin';

/** Fabrique un cerveau par son genre. Les cerveaux expérimentaux s'ajouteront ici. */
export const fabriquer = (genre: string, graine: number, etat?: unknown): Cerveau => {
  if (genre === 'temoin') return new CerveauTemoin(graine, etat as EtatTemoin | undefined);
  throw new Error(`Genre de cerveau inconnu : ${genre}`);
};
