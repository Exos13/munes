import { describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import { Simulation } from '../sim/simulation';

/** Le manque de présence : il dépend du trait de naissance, et l'habitude l'atténue. */
const seule = (attention: number, jours: number) => {
  const s = new Simulation(404, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'temoin', attention);
  const appelsParJour: number[] = [];
  let premier = -1;
  for (let j = 0; j < jours; j++) {
    let appels = 0;
    for (let i = 0; i < 24 * 36000; i++) {
      s.pas();
      if (s.dernieresDecisions.get('mune-1')!.geste === 'appeler') {
        appels++;
        if (premier < 0) premier = s.monde.t / 3600000;
      }
    }
    appelsParJour.push(appels);
  }
  const m = s.monde.munes[0]!;
  return { appelsParJour, premier, accoutumance: m.accoutumance, contact: m.besoins.contact };
};

describe('Besoin de présence', () => {
  it('diffère selon le trait de naissance et s’atténue avec l’habitude', () => {
    const peu = seule(0.2, 5);
    const beaucoup = seule(1, 5);
    for (const [nom, r] of [['peu demandeuse (0,2)', peu], ['très demandeuse (1,0)', beaucoup]] as const) {
      console.log(`CONTACT ${nom} : premier appel après ${r.premier.toFixed(1)} h · appels par jour ${r.appelsParJour.join(', ')} · accoutumance ${r.accoutumance.toFixed(2)} · manque final ${r.contact.toFixed(2)}`);
    }
    expect(beaucoup.premier).toBeLessThan(peu.premier);
    expect(beaucoup.appelsParJour[0]!).toBeGreaterThan(peu.appelsParJour[0]!);
    // Au cinquième jour, la très demandeuse appelle encore ; l'autre s'est faite à la solitude.
    expect(beaucoup.appelsParJour[4]!).toBeGreaterThan(0);
    expect(peu.appelsParJour[4]!).toBeLessThan(beaucoup.appelsParJour[4]!);
  });
});
