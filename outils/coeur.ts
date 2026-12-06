import { writeFileSync } from 'node:fs';
import { fabriquer } from '../src/cerveau/fabrique';
import { Simulation } from '../src/sim/simulation';
import { distance } from '../src/sim/types';

/**
 * Fabrique le départ « cœur du jeu » : deux Münes d'âmes opposées qui ont vécu trois jours ensemble,
 * visitées deux fois par jour par une main calme. Le résultat est écrit dans src/donnees/coeur.json.
 * Même graine, mêmes visites : le fichier se refait à l'identique.
 * Usage : npx vite-node outils/coeur.ts
 */
export const AMES = [2718, 2];
export const GRAINE = 4242;
const JOURS = 3;
const VISITES = [10, 18]; // heures de visite, dix minutes chacune

const s = new Simulation(GRAINE, fabriquer);
s.jouer({ pas: 0, genre: 'horloge', heure: 8 });
AMES.forEach((a, i) => s.ajouterMune(`mune-${i + 1}`, 'jeune', { x: 19 + 2 * i, y: 14 }, 'vivant', undefined, a));

const confiance = (id: string): number => (s.cerveau(id) as unknown as { apercu(): { confiance: number } }).apercu().confiance;

/** Dix minutes d'une main calme : elle va de l'une à l'autre, se tient à deux cases, caresse celle qui vient tout près. */
const visiter = (): void => {
  s.jouer({ pas: s.monde.pas, genre: 'presence', la: true });
  for (let i = 0; i < 6000; i++) {
    const m = s.monde;
    const cible = m.munes[Math.floor(i / 1500) % m.munes.length]!;
    if (i % 20 === 0) {
      const main = m.main ?? { x: cible.pos.x + 4, y: cible.pos.y };
      const d = Math.max(0.01, distance(cible.pos, main));
      const vise = { x: cible.pos.x + ((main.x - cible.pos.x) / d) * 2, y: cible.pos.y + ((main.y - cible.pos.y) / d) * 2 };
      s.jouer({ pas: m.pas, genre: 'main', vers: { x: main.x + (vise.x - main.x) * 0.3, y: main.y + (vise.y - main.y) * 0.3 } });
    }
    if (i % 8 === 0 && m.main && !cible.endormie && distance(cible.pos, m.main) < 1.3 && confiance(cible.id) > 0.5) {
      s.jouer({ pas: m.pas, genre: 'caresser', mune: cible.id });
    }
    s.pas();
  }
  s.jouer({ pas: s.monde.pas, genre: 'main', vers: null });
  s.jouer({ pas: s.monde.pas, genre: 'presence', la: false });
};

const t0 = Date.now();
for (let h = 8; h < 8 + JOURS * 24; h++) {
  if (VISITES.includes(h % 24)) { visiter(); s.avancer(30000); } else s.avancer(36000);
  if (h % 12 === 7) {
    console.log(`${h - 8 + 1} h : ` + s.monde.munes.map((c) => `${c.id} faim ${c.besoins.faim.toFixed(2)} confiance ${confiance(c.id).toFixed(2)}`).join(' · '));
  }
}
// Elle s'arrête en fin d'après-midi, les Münes éveillées, la main partie.
s.avancer(9 * 36000);
// Le cœur du jeu s'ouvre sur des Münes éveillées, reposées, sèches et qui n'ont pas froid : on attend ce moment, six heures au plus.
// Et qui ne sortent pas à l'instant d'une longue partie de bâton ou de balle : lassées, elles bouderaient l'invitation du joueur.
const lasse = (id: string): boolean => {
  const las = (s.cerveau(id) as unknown as { lasGeste: Map<string, { n: number; t: number }> }).lasGeste;
  return ['joute', 'balle'].some((k) => { const l = las.get(k); return !!l && l.n * Math.exp(-(s.monde.t - l.t) / 600000) > 1; });
};
for (let i = 0; i < 6 * 36000 && s.monde.munes.some((c) => c.endormie || c.besoins.sommeil > 0.3 || c.besoins.chaleur > 0.3 || c.mouille > 0.3 || lasse(c.id)); i++) s.pas();
// Le carnet garde ce qu'elles ont appris en trois jours : le journal allégé ne le contient plus.
const carnet: { t: number; heure: number; texte: string; qui: string }[] = [];
for (const c of s.monde.munes) {
  // Ni les hésitations ni les simples retouches : ce qu'elle a découvert, compris, appris, retenu.
  const notes = s.journal.exporter().filter((e) => e.genre === 'cerveau' && e.auteur === c.id && !/^(hésite|se ravise)/.test(String(e.detail.note)));
  for (const e of notes.slice(-80)) carnet.push({ t: e.t, heure: (s.monde.heure0 + e.t / 3600000) % 24, texte: String(e.detail.note), qui: c.id });
}
carnet.sort((a, b) => a.t - b.t);
s.journal.alleger(600);
const sauvegarde = s.sauvegarder();
const texte = JSON.stringify({ sauvegarde, carnet });
writeFileSync(new URL('../src/donnees/coeur.json', import.meta.url), texte);
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s · ${(texte.length / 1024).toFixed(0)} ko · heure ${s.monde.heure().toFixed(1)}`);
for (const c of s.monde.munes) {
  const notes = carnet.filter((n) => n.qui === c.id).length;
  console.log(`${c.id} confiance ${confiance(c.id).toFixed(2)} · besoins ${Object.entries(c.besoins).map(([k, v]) => `${k} ${(v as number).toFixed(2)}`).join(' ')} · endormie ${c.endormie} · notes gardées ${notes}`);
}
console.log(`fruits à terre ${[...s.monde.objets.values()].filter((o) => o.genre === 'fruit').length}`);
