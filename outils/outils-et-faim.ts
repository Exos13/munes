import { fabriquer } from '../src/cerveau/fabrique';
import { Simulation } from '../src/sim/simulation';
/**
 * Âme par âme : quand elle comprend un outil, si elle a l'idée d'aller le chercher, et si elle a eu faim.
 * Usage : npx vite-node outils/outils-et-faim.ts 1,2,3,4,5,6,7,8,9,10,11,12 24 vivant
 */
const [amesTxt, heuresTxt = '36', genre = 'vivant'] = process.argv.slice(2);
for (const ame of amesTxt!.split(',').map(Number)) {
  const s = new Simulation(1000 + ame, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genre, undefined, ame);
  let pire = 0, haut = 0;
  for (let i = 0; i < Number(heuresTxt) * 36000; i++) { s.pas(); const f = s.monde.munes[0]!.besoins.faim; pire = Math.max(pire, f); if (f > 0.9) haut++; }
  const notes = s.journal.exporter().filter((e) => e.genre === 'cerveau').map((e) => [e.t / 3600000, String(e.detail.note)] as const);
  const idee = notes.find(([, n]) => n.startsWith('a une idée'));
  const outils = notes.filter(([, n]) => n.startsWith('comprend : secoue')).map(([t, n]) => `${t.toFixed(1)}h ${n.match(/\((.*?)\)/)?.[1]}`);
  const repas = s.journal.exporter().filter((e) => e.genre === 'effet' && e.detail.geste === 'manger').length;
  console.log(`âme ${ame} · idée : ${idee ? `${idee[0].toFixed(1)}h ${idee[1]}` : 'aucune'} · outils compris : ${outils.join(', ') || 'aucun'} · repas ${repas} · pire faim ${pire.toFixed(2)} · minutes de faim > 0,9 : ${Math.round(haut / 600)}`);
}
