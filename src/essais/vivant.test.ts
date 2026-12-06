import { describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import { lectureAstrale, tirerGenome } from '../genome/genome';
import { Simulation } from '../sim/simulation';
import { BESOINS, besoinsVides, distance } from '../sim/types';

/**
 * Grille du vivant : ce que fait une Müne de sa journée, comparé à ce que ferait un jeune animal.
 * Cet essai mesure et affiche. La lecture critique s'écrit dans docs/JOURNAL.md.
 */
export const budget = (graine: number, genre: string, heures: number) => {
  const s = new Simulation(graine, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genre);
  const temps = new Map<string, number>();
  const maxi = besoinsVides();
  let chemin = 0;
  let bascules = 0;
  let precedente = '';
  let nuit = 0;
  let dortLaNuit = 0;
  let dortLeJour = 0;
  const cases = new Set<string>();
  const total = heures * 36000;
  for (let i = 0; i < total; i++) {
    const avant = { ...s.monde.munes[0]!.pos };
    s.pas();
    const c = s.monde.munes[0]!;
    const raison = s.dernieresDecisions.get('mune-1')!.raison;
    temps.set(raison, (temps.get(raison) ?? 0) + 1);
    if (raison !== precedente) { bascules++; precedente = raison; }
    chemin += distance(avant, c.pos);
    cases.add(`${Math.floor(c.pos.x / 4)},${Math.floor(c.pos.y / 4)}`);
    for (const k of BESOINS) maxi[k] = Math.max(maxi[k], c.besoins[k]);
    const sombre = s.monde.lumiere() < 0.5;
    if (sombre) nuit++;
    if (c.endormie) { if (sombre) dortLaNuit++; else dortLeJour++; }
  }
  const part = (motifs: string[]): number => {
    let n = 0;
    for (const [r, v] of temps) if (motifs.some((m) => r.includes(m))) n += v;
    return n / total;
  };
  const parts = [...temps].sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${(100 * n / total).toFixed(1)} %`);
  const effets = new Map<string, number>();
  let notes = 0;
  for (const e of s.journal.exporter()) {
    if (e.genre === 'effet') effets.set(String(e.detail.geste), (effets.get(String(e.detail.geste)) ?? 0) + 1);
    if (e.genre === 'cerveau') notes++;
  }
  return {
    parts, chemin, bascules, zones: cases.size, maxi, effets, notes, journal: s.journal.taille(),
    sommeil: part(['dort']), repos: part(['se repose', 'reste au nid', 'reste à l’abri']),
    sommeilDeNuit: nuit ? dortLaNuit / nuit : 0, sommeilDeJour: total - nuit ? dortLeJour / (total - nuit) : 0,
  };
};

const afficher = (titre: string, b: ReturnType<typeof budget>): void => {
  console.log(`VIVANT ${titre}`);
  console.log(`  temps : ${b.parts.slice(0, 14).join(' · ')}`);
  console.log(`  sommeil ${(100 * b.sommeil).toFixed(0)} % (nuit ${(100 * b.sommeilDeNuit).toFixed(0)} %, jour ${(100 * b.sommeilDeJour).toFixed(0)} %) · repos ${(100 * b.repos).toFixed(0)} % · actif ${(100 * (1 - b.sommeil - b.repos)).toFixed(0)} %`);
  console.log(`  chemin : ${b.chemin.toFixed(0)} cases · changements d'activité : ${b.bascules} · zones visitées : ${b.zones} sur 70 · découvertes notées : ${b.notes}`);
  console.log(`  effets : ${[...b.effets].map(([g, n]) => `${g} ${n}`).join(' · ')}`);
  console.log(`  besoins au pire : ${BESOINS.map((k) => `${k} ${b.maxi[k].toFixed(2)}`).join(' · ')}`);
};

describe('Grille du vivant', () => {
  it('le cerveau témoin sur 24 heures', () => {
    const b = budget(2026, 'temoin', 24);
    afficher('témoin, graine 2026', b);
    expect(b.journal).toBeGreaterThan(0);
  });

  it('le cerveau vivant sur 24 heures : deux âmes, deux journées', { timeout: 300_000 }, () => {
    const a = budget(7, 'vivant', 24);
    const c = budget(99, 'vivant', 24);
    for (const [g, b] of [[7, a], [99, c]] as const) {
      const l = lectureAstrale(tirerGenome((g + 7919) >>> 0));
      afficher(`vivant, graine ${g} · ${l.constellation} · ${l.bagages.join(', ')} · défi : ${l.defi}`, b);
    }
    // Garde-fous larges : la lecture fine est critique et se fait à la main.
    for (const b of [a, c]) {
      expect(b.maxi.faim).toBeLessThan(0.95);
      expect(b.maxi.soif).toBeLessThan(0.95);
      expect(b.sommeil).toBeGreaterThan(0.1);
      expect(b.sommeil + b.repos).toBeLessThan(0.97);
      expect(b.notes).toBeGreaterThan(10);
    }
    // Deux âmes ne passent pas leur journée de la même façon.
    const ecart = Math.abs((a.effets.get('frapper') ?? 0) - (c.effets.get('frapper') ?? 0)) + Math.abs((a.effets.get('remplir') ?? 0) - (c.effets.get('remplir') ?? 0));
    expect(ecart).toBeGreaterThan(50);
  });

  it('balayage : trois autres âmes vivent douze heures sans détresse', () => {
    for (const ame of [1, 2, 5]) {
      const s = new Simulation(1000 + ame, fabriquer);
      s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, ame);
      let faim = 0;
      let soif = 0;
      let froid = 0;
      let mange = 0;
      for (let i = 0; i < 12 * 36000; i++) {
        s.pas();
        const b = s.monde.munes[0]!.besoins;
        if (b.faim > 0.9) faim++;
        if (b.soif > 0.9) soif++;
        if (b.chaleur > 0.9) froid++;
      }
      for (const e of s.journal.exporter()) if (e.genre === 'effet' && e.detail.geste === 'manger') mange++;
      console.log(`BALAYAGE âme ${ame} · minutes au-dessus de 0,9 : faim ${Math.round(faim / 600)}, soif ${Math.round(soif / 600)}, froid ${Math.round(froid / 600)} · repas ${mange}`);
      expect(faim / 600).toBeLessThan(45);
      expect(soif / 600).toBeLessThan(45);
      expect(mange).toBeGreaterThan(2);
    }
  });
});
