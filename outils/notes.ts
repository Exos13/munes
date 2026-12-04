import { fabriquer } from '../src/cerveau/fabrique';
import { Simulation } from '../src/sim/simulation';
// Journal des idées d'une âme : npx vite-node outils/notes.ts <âme> <heures> <motif>
const [ame = '3', heures = '12', motif = 'comprend|idée|buisson'] = process.argv.slice(2);
const s = new Simulation(1000 + Number(ame), fabriquer);
s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, Number(ame));
const temps = new Map<string, number>();
let pire = 0, somme = 0;
const total = Number(heures) * 36000;
for (let i = 0; i < total; i++) {
  s.pas();
  const r = s.dernieresDecisions.get('mune-1')!.raison;
  temps.set(r, (temps.get(r) ?? 0) + 1);
  const f = s.monde.munes[0]!.besoins.faim; pire = Math.max(pire, f); somme += f / total;
}
const re = new RegExp(motif);
const eff = new Map<string, number>();
for (const e of s.journal.exporter()) {
  if (e.genre === 'cerveau' && re.test(String(e.detail.note))) console.log(`${(e.t / 3600000).toFixed(2)} h  ${e.detail.note}`);
  if (e.genre === 'effet') eff.set(String(e.detail.geste), (eff.get(String(e.detail.geste)) ?? 0) + 1);
}
const part = (m: string) => { let n = 0; for (const [r, v] of temps) if (r.includes(m)) n += v; return (100 * n / total).toFixed(1); };
console.log(`âme ${ame} · ${heures} h · faim moyenne ${somme.toFixed(2)}, au pire ${pire.toFixed(2)} · manger ${eff.get('manger') ?? 0} · secoue le buisson ${part('secoue le buisson')} % · va secouer ${part('va secouer')} % · dort ${part('dort')} % · fruits au buisson ${s.monde.lieux.find((l) => l.genre === 'buisson')!.fruits}`);
const m = (s.cerveau('mune-1') as any).souvenir.bind(s.cerveau('mune-1'));
const nues = m({ geste: 'frapper', type: 'lieu', genre: 'buisson', props: [0, 0, 0, 0, 0, 0, 0, 0] });
const branche = m({ geste: 'frapper', type: 'lieu', genre: 'buisson', props: [0, 0.8, 0.9, 0.1, 0.1, 0, 0, 0.4] });
console.log(`buisson à mains nues : confiance ${nues.confiance.toFixed(2)}, réussite ${nues.reussite.toFixed(2)} · avec une branche : confiance ${branche.confiance.toFixed(2)}, réussite ${branche.reussite.toFixed(2)}`);
