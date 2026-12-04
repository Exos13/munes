import { fabriquer } from '../src/cerveau/fabrique';
import { lectureAstrale, tirerGenome } from '../src/genome/genome';
import { Simulation } from '../src/sim/simulation';
import { BESOINS, besoinsVides, distance } from '../src/sim/types';

const [amesTxt, heuresTxt = '24'] = process.argv.slice(2);
for (const ame of amesTxt!.split(',').map(Number)) {
  const s = new Simulation(1000 + ame, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, ame);
  const temps = new Map<string, number>();
  const maxi = besoinsVides();
  const haut = besoinsVides();
  let chemin = 0, dort = 0, dortNuit = 0, nuit = 0;
  const total = Number(heuresTxt) * 36000;
  for (let i = 0; i < total; i++) {
    const avant = { ...s.monde.munes[0]!.pos };
    s.pas();
    const c = s.monde.munes[0]!;
    const r = s.dernieresDecisions.get('mune-1')!.raison;
    temps.set(r, (temps.get(r) ?? 0) + 1);
    chemin += distance(avant, c.pos);
    const sombre = s.monde.lumiere() < 0.5;
    if (sombre) nuit++;
    if (c.endormie) { dort++; if (sombre) dortNuit++; }
    for (const k of BESOINS) { maxi[k] = Math.max(maxi[k], c.besoins[k]); if (c.besoins[k] > 0.9) haut[k]++; }
  }
  const actif = Math.round(100 * (1 - (dort + (temps.get("se repose") ?? 0) + (temps.get("reste au nid") ?? 0)) / total));
  const part = (m: string[]): number => { let n = 0; for (const [r, v] of temps) if (m.some((x) => r.includes(x))) n += v; return Math.round(100 * n / total); };
  const eff = new Map<string, number>();
  for (const e of s.journal.exporter()) if (e.genre === 'effet') { const k = e.detail.evenement ? String(e.detail.evenement) : String(e.detail.geste); eff.set(k, (eff.get(k) ?? 0) + 1); }
  const l = lectureAstrale(tirerGenome(ame));
  const g = tirerGenome(ame);
  console.log(`âme ${ame} ${l.constellation.padEnd(13)} att ${g.attention.toFixed(2)} | actif ${actif}% repos ${part(['se repose', 'reste au nid'])}% sommeil ${Math.round(100 * dort / total)}% (nuit ${Math.round(100 * dortNuit / nuit)}%) explore ${part(['explore', 'regarde autour'])}% frappe ${part(['frappe'])}% guette ${part(['guette'])}% | chemin ${Math.round(chemin)} | manger ${eff.get('manger') ?? 0} boire ${eff.get('boire') ?? 0} soulager ${eff.get('soulager') ?? 0} frapper ${eff.get('frapper') ?? 0} prendre ${eff.get('prendre') ?? 0} remplir ${eff.get('remplir') ?? 0} chute ${eff.get('chute') ?? 0} fond ${eff.get('danger') ?? 0} | pire faim ${maxi.faim.toFixed(2)} soif ${maxi.soif.toFixed(2)} vessie ${maxi.vessie.toFixed(2)} froid ${maxi.chaleur.toFixed(2)} | minutes au-dessus de 0,9 : faim ${Math.round(haut.faim / 600)} soif ${Math.round(haut.soif / 600)} froid ${Math.round(haut.chaleur / 600)}`);
}
