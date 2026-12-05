import { fabriquer } from '../src/cerveau/fabrique';
import { Simulation } from '../src/sim/simulation';
import { distance } from '../src/sim/types';

/**
 * Deux Münes d'âmes différentes dans la même clairière, sans joueur : vivent-elles, et que font-elles l'une de l'autre ?
 * Usage : npx vite-node outils/deux.ts 2718,5 72
 */
const [amesTxt = '2718,5', heuresTxt = '72'] = process.argv.slice(2);
const ames = amesTxt.split(',').map(Number);
const s = new Simulation(4242, fabriquer);
s.jouer({ pas: 0, genre: 'horloge', heure: 8 });
ames.forEach((a, i) => s.ajouterMune(`mune-${i + 1}`, 'jeune', { x: 19 + 2 * i, y: 14 }, 'vivant', undefined, a));
const t0 = Date.now();
const heures = Number(heuresTxt);
for (let h = 0; h < heures; h += 12) {
  const temps = new Map<string, Map<string, number>>();
  let pres = 0;
  const pire: Record<string, number> = {};
  for (let i = 0; i < 12 * 36000; i++) {
    s.pas();
    const [a, b] = s.monde.munes;
    if (a && b && distance(a.pos, b.pos) < 2) pres++;
    for (const c of s.monde.munes) {
      const d = s.dernieresDecisions.get(c.id)!;
      const m = temps.get(c.id) ?? new Map<string, number>();
      temps.set(c.id, m);
      m.set(d.raison, (m.get(d.raison) ?? 0) + 1);
      pire[c.id] = Math.max(pire[c.id] ?? 0, c.besoins.faim);
    }
  }
  console.log(`— ${h + 12} h · ensemble ${Math.round(100 * pres / (12 * 36000))} % · fruits au buisson ${s.monde.lieux.find((l) => l.genre === 'buisson')?.fruits}`);
  for (const c of s.monde.munes) {
    const top = [...temps.get(c.id)!].sort((x, y) => y[1] - x[1]).slice(0, 8).map(([r, n]) => `${r} ${Math.round(100 * n / (12 * 36000))} %`).join(' · ');
    console.log(`  ${c.id} faim ${c.besoins.faim.toFixed(2)} (pire ${pire[c.id]!.toFixed(2)}) soif ${c.besoins.soif.toFixed(2)} contact ${c.besoins.contact.toFixed(2)} santé ${(c as unknown as { sante?: number }).sante ?? '—'}\n    ${top}`);
  }
}
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s · sauvegarde ${(JSON.stringify(s.sauvegarder()).length / 1024).toFixed(0)} ko`);
