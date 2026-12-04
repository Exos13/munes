import { fabriquer } from '../src/cerveau/fabrique';
import { Simulation } from '../src/sim/simulation';
import { BESOINS, besoinsVides, distance } from '../src/sim/types';

const [genre = 'vivant', heuresTxt = '24', grainesTxt = '2026', notesTxt = '0'] = process.argv.slice(2);
const heures = Number(heuresTxt);
for (const graine of grainesTxt.split(',').map(Number)) {
  const s = new Simulation(graine, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genre);
  const temps = new Map<string, number>();
  const maxi = besoinsVides();
  const moy = besoinsVides();
  let chemin = 0, bascules = 0, precedente = '';
  const cases = new Set<string>();
  const total = heures * 36000;
  const t0 = performance.now();
  for (let i = 0; i < total; i++) {
    const avant = { ...s.monde.munes[0]!.pos };
    s.pas();
    const c = s.monde.munes[0]!;
    const raison = s.dernieresDecisions.get('mune-1')!.raison;
    temps.set(raison, (temps.get(raison) ?? 0) + 1);
    if (raison !== precedente) { bascules++; precedente = raison; }
    chemin += distance(avant, c.pos);
    cases.add(`${Math.floor(c.pos.x / 4)},${Math.floor(c.pos.y / 4)}`);
    for (const k of BESOINS) { maxi[k] = Math.max(maxi[k], c.besoins[k]); moy[k] += c.besoins[k] / total; }
    if (process.env.EXAMEN && i % Number(process.env.EXAMEN) === 0) {
      const cv = s.cerveau('mune-1') as any;
      const d = s.dernieresDecisions.get('mune-1')!;
      console.log(`-- ${(i / 36000).toFixed(2)} h · fait : ${d.raison} · émotions ${JSON.stringify(d.emotions)} · fatigue ${cv.apercu().fatigue.toFixed(2)}\n   ${cv.examen().join('\n   ')}`);
    }
  }
  const ms = performance.now() - t0;
  const parts = [...temps].sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${(100 * n / total).toFixed(1)}%`);
  const effets = new Map<string, number>();
  const notes: string[] = [];
  for (const e of s.journal.exporter()) {
    if (e.genre === 'effet') { const k = `${e.detail.geste}${e.detail.evenement ? ':' + e.detail.evenement : ''}`; effets.set(k, (effets.get(k) ?? 0) + 1); }
    if (e.genre === 'cerveau') notes.push(`${(e.t / 3600000).toFixed(2)}h ${e.detail.note}`);
  }
  console.log(`\n== ${genre} graine ${graine} · ${heures} h · ${(ms / 1000).toFixed(1)} s (${(ms * 1000 / total).toFixed(1)} µs/pas) · journal ${s.journal.taille()}`);
  console.log(`temps : ${parts.slice(0, 22).join(' · ')}`);
  console.log(`chemin ${chemin.toFixed(0)} · bascules ${bascules} · zones ${cases.size}/70`);
  console.log(`effets : ${[...effets].map(([g, n]) => `${g} ${n}`).join(' · ')}`);
  console.log(`pire : ${BESOINS.map((k) => `${k} ${maxi[k].toFixed(2)}`).join(' · ')}`);
  console.log(`moyen : ${BESOINS.map((k) => `${k} ${moy[k].toFixed(2)}`).join(' · ')}`);
  console.log(`notes (${notes.length}) :\n  ${notes.slice(0, Number(notesTxt)).join('\n  ')}`);
}
