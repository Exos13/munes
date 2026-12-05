import type { Cerveau } from './interface';
import { CerveauTemoin, type EtatTemoin } from './temoin/temoin';
import { CerveauVivant, type EtatVivant } from './vivant/vivant';

/**
 * Fabrique un cerveau par son genre.
 *  - « temoin » : seuils et priorités écrits, aucun apprentissage. Référence et repli.
 *  - « vivant » : premier cerveau de J1, qui apprend de ses gestes.
 *  - « vivant-sans-vecteurs », « vivant-sans-curiosite », « vivant-sans-oscillateurs »,
 *    « vivant-sans-espace » : le même, un organe coupé, pour comparer. Les suffixes se cumulent.
 */
export const fabriquer = (genre: string, graine: number, etat?: unknown): Cerveau => {
  if (genre === 'temoin') return new CerveauTemoin(graine, etat as EtatTemoin | undefined);
  if (genre.startsWith('vivant')) {
    return new CerveauVivant(graine, etat as EtatVivant | undefined, {
      vecteurs: !genre.includes('-sans-vecteurs'), curiosite: !genre.includes('-sans-curiosite'),
      oscillateurs: !genre.includes('-sans-oscillateurs'), espace: !genre.includes('-sans-espace'),
    });
  }
  throw new Error(`Genre de cerveau inconnu : ${genre}`);
};
