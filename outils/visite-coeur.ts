import { readFileSync } from 'node:fs';
import { fabriquer } from '../src/cerveau/fabrique';
import { Simulation, type Sauvegarde } from '../src/sim/simulation';
import { distance } from '../src/sim/types';

/**
 * Dix minutes de visite sur le départ « cœur du jeu » : ce que font les deux Münes, et en quoi elles diffèrent.
 * Usage : npx vite-node outils/visite-coeur.ts [seule|main|suit] [heure]
 */
const [mode = 'main', heureTxt = '17'] = process.argv.slice(2);
const brut = JSON.parse(readFileSync(new URL('../src/donnees/coeur.json', import.meta.url), 'utf8'));
const depart = (brut.sauvegarde ?? brut) as Sauvegarde;
const s = new Simulation(depart.graine, fabriquer, depart);
s.jouer({ pas: s.monde.pas, genre: 'horloge', heure: Number(heureTxt) });
if (mode !== 'absent') s.jouer({ pas: s.monde.pas, genre: 'presence', la: true });
const PASSIF = new Set(['se repose', 'reste au nid', 'dort', 'dort au nid', 'reste près de l’autre']);
const temps = new Map<string, Map<string, number>>();
const suites = new Map<string, string[]>();
let ensemble = 0;
const c0 = s.monde.munes[0]!;
for (let i = 0; i < 6000; i++) {
  const m = s.monde;
  if (mode === 'main' && i === 50) s.jouer({ pas: m.pas, genre: 'main', vers: { x: Math.min(36, c0.pos.x + 3), y: c0.pos.y } });
  if (mode === 'suit' && i % 20 === 0) {
    const cible = m.munes[Math.floor(i / 1500) % m.munes.length]!;
    const main = m.main ?? { x: cible.pos.x + 4, y: cible.pos.y };
    const d = Math.max(0.01, distance(cible.pos, main));
    const vise = { x: cible.pos.x + ((main.x - cible.pos.x) / d) * 2, y: cible.pos.y + ((main.y - cible.pos.y) / d) * 2 };
    s.jouer({ pas: m.pas, genre: 'main', vers: { x: main.x + (vise.x - main.x) * 0.3, y: main.y + (vise.y - main.y) * 0.3 } });
  }
  s.pas();
  const [a, b] = m.munes;
  if (a && b && distance(a.pos, b.pos) < 2.5) ensemble++;
  for (const c of m.munes) {
    const d = s.dernieresDecisions.get(c.id)!;
    const t = temps.get(c.id) ?? new Map<string, number>();
    temps.set(c.id, t);
    t.set(d.raison, (t.get(d.raison) ?? 0) + 1);
    const su = suites.get(c.id) ?? [];
    suites.set(c.id, su);
    if (su[su.length - 1] !== d.raison) su.push(d.raison);
  }
}
console.log(`mode ${mode} · ${heureTxt} h · ensemble ${Math.round(100 * ensemble / 6000)} %`);
const parts: Map<string, number>[] = [];
for (const c of s.monde.munes) {
  const t = temps.get(c.id)!;
  parts.push(t);
  let repos = 0;
  for (const [r, n] of t) if (PASSIF.has(r)) repos += n;
  const top = [...t].sort((x, y) => y[1] - x[1]).slice(0, 10).map(([r, n]) => `${r} ${Math.round(100 * n / 6000)} %`).join(' · ');
  console.log(`${c.id} · au repos ${Math.round(100 * repos / 6000)} % · ${t.size} conduites · ${suites.get(c.id)!.length} changements\n   ${top}`);
  if (process.argv[4] === 'suite') console.log('   ' + suites.get(c.id)!.slice(0, 120).join(' › '));
}
if (parts.length === 2) {
  let ecart = 0;
  for (const r of new Set([...parts[0]!.keys(), ...parts[1]!.keys()])) ecart += Math.abs((parts[0]!.get(r) ?? 0) - (parts[1]!.get(r) ?? 0)) / 6000;
  console.log(`écart entre elles : ${(ecart / 2 * 100).toFixed(0)} % du temps passé autrement`);
}
