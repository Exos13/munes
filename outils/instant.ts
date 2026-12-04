import { fabriquer } from '../src/cerveau/fabrique';
import { Simulation } from '../src/sim/simulation';
// Ce qu'elle pèse à l'instant où un besoin est au plus haut : npx vite-node outils/instant.ts <âme> <heures> <besoin>
const [ame = '3', heures = '24', besoin = 'faim'] = process.argv.slice(2);
const vie = () => { const s = new Simulation(1000 + Number(ame), fabriquer); s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, Number(ame)); return s; };
let s = vie();
let pire = 0, quand = 0;
for (let i = 0; i < Number(heures) * 36000; i++) { s.pas(); const v = (s.monde.munes[0]!.besoins as any)[besoin]; if (v > pire) { pire = v; quand = i; } }
s = vie();
s.avancer(quand - 600);
for (const k of [0, 600]) {
  s.avancer(k);
  const c = s.monde.munes[0]!;
  const cv = s.cerveau('mune-1') as any;
  console.log(`${(s.monde.t / 3600000).toFixed(2)} h (heure ${s.monde.heure().toFixed(1)}, lumière ${s.monde.lumiere().toFixed(2)}) · ${besoin} ${(c.besoins as any)[besoin].toFixed(2)} · fait : ${s.dernieresDecisions.get('mune-1')!.raison} · porte ${c.porte ?? 'rien'} · pos ${c.pos.x.toFixed(0)},${c.pos.y.toFixed(0)} · fruits au buisson ${s.monde.lieux.find((l) => l.genre === 'buisson')!.fruits} · fruits à terre ${[...s.monde.objets.values()].filter((o) => o.genre === 'fruit').length}`);
  console.log('   ' + cv.examen().join('\n   '));
}
