import { fabriquer } from '../src/cerveau/fabrique';
import { lectureAstrale, tirerGenome } from '../src/genome/genome';
import { Simulation } from '../src/sim/simulation';
import { BESOINS, besoinsVides } from '../src/sim/types';

/**
 * Mesure des deux organes de l'étape 1 du lot J1d : hésitations, surprises, tempo propre.
 * Usage : npx vite-node outils/rythme.ts 1,2,5,6 12 vivant
 */
const [amesTxt = '1,2,5,6', heuresTxt = '12', genre = 'vivant'] = process.argv.slice(2);
for (const ame of amesTxt.split(',').map(Number)) {
  const s = new Simulation(1000 + ame, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genre, undefined, ame);
  const total = Number(heuresTxt) * 36000;
  const maxi = besoinsVides();
  let eveillee = 0, hesite = 0, enMarche = 0, surprise = 0, remarque = 0, decide = 0, dort = 0, repos = 0;
  let enCours = 0;
  const durees: number[] = [];
  let avant = '';
  // Part d'activité par tranche de cinq minutes, pour voir les périodes d'élan.
  const tranches: number[] = [];
  let actifTranche = 0;
  for (let i = 0; i < total; i++) {
    s.pas();
    const c = s.monde.munes[0]!;
    const d = s.dernieresDecisions.get('mune-1')!;
    for (const k of BESOINS) maxi[k] = Math.max(maxi[k], c.besoins[k]);
    if (c.endormie) dort++; else eveillee++;
    if (d.raison === 'se repose' || d.raison === 'reste au nid') repos++;
    else if (!c.endormie) actifTranche++;
    if (d.tension !== undefined) { decide++; enCours++; } else if (enCours) { durees.push(enCours); enCours = 0; }
    if (d.raison === 'hésite') { hesite++; if (d.geste === 'aller') enMarche++; }
    if (d.raison === 'reste surprise' && avant !== 'reste surprise') surprise++;
    if (d.raison === 'remarque quelque chose' && avant !== 'remarque quelque chose') remarque++;
    avant = d.raison;
    if (i % 3000 === 2999) { tranches.push(actifTranche / 3000); actifTranche = 0; }
  }
  const a = (s.cerveau('mune-1') as unknown as { apercu(): { hesitations: number; choix: number; periodes: number[] } }).apercu();
  durees.sort((x, y) => x - y);
  const q = (p: number): string => durees.length ? (durees[Math.min(durees.length - 1, Math.floor(p * durees.length))]! / 10).toFixed(1) : '-';
  const longues = durees.filter((x) => x >= 15).length;
  const moy = tranches.reduce((x, y) => x + y, 0) / tranches.length;
  const ecart = Math.sqrt(tranches.reduce((x, y) => x + (y - moy) ** 2, 0) / tranches.length);
  const g = tirerGenome(ame);
  const heuresEveil = eveillee / 36000;
  const notes = s.journal.exporter().filter((e) => e.genre === 'cerveau' && String(e.detail.note).startsWith('hésite')).map((e) => String(e.detail.note));
  console.log(`âme ${ame} ${lectureAstrale(g).constellation.padEnd(13)} temp ${g.temperament.temperature.toFixed(2)} pers ${g.temperament.persistance.toFixed(2)} | tempo : souffle ${(a.periodes[0]! / 10).toFixed(1)} s, attention ${(a.periodes[1]! / 10).toFixed(1)} s, agitation ${(a.periodes[2]! / 10).toFixed(0)} s, élan ${(a.periodes[3]! / 600).toFixed(0)} min`
    + `\n   éveillée ${heuresEveil.toFixed(1)} h · sommeil ${Math.round(100 * dort / total)} % · repos ${Math.round(100 * repos / total)} % · activité par tranche de 5 min : ${Math.round(100 * moy)} % ± ${Math.round(100 * ecart)}`
    + `\n   envies adoptées ${a.choix} · décisions ${durees.length} (médiane ${q(0.5)} s, 9e décile ${q(0.9)} s, la plus longue ${q(1)} s) · temps à se décider ${(100 * decide / Math.max(1, eveillee)).toFixed(1)} % de l'éveil`
    + `\n   hésitations visibles ${a.hesitations} (${(a.hesitations / heuresEveil).toFixed(1)} par heure d'éveil ; ${longues} décisions de 1,5 s ou plus) · temps « hésite » ${(100 * hesite / Math.max(1, eveillee)).toFixed(2)} % dont ${Math.round(100 * enMarche / Math.max(1, hesite))} % en marchant`
    + `\n   surprises ${surprise} · « remarque quelque chose » ${remarque} · pire faim ${maxi.faim.toFixed(2)} soif ${maxi.soif.toFixed(2)} froid ${maxi.chaleur.toFixed(2)}`
    + (notes.length ? `\n   ex. : ${notes.slice(0, 4).join(' | ')}` : ''));
}
