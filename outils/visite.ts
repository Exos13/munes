import { fabriquer } from '../src/cerveau/fabrique';
import { Simulation } from '../src/sim/simulation';
import { distance } from '../src/sim/types';

/**
 * Ce que voit un joueur pendant une visite : dix minutes en vitesse normale, sur une Müne qui a déjà vécu.
 * Usage : npx vite-node outils/visite.ts 1,2,5,6 20 vivant
 * Trois visites par âme : sans la main, la main posée immobile à trois cases, la main qui la suit à deux cases.
 */
const [amesTxt = '1,2,5,6', ageTxt = '20', genre = 'vivant'] = process.argv.slice(2);
const VISITE = 6000;
for (const ame of amesTxt.split(',').map(Number)) {
  const base = new Simulation(1000 + ame, fabriquer);
  base.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, genre, undefined, ame);
  base.avancer(Number(ageTxt) * 36000);
  const depart = JSON.stringify(base.sauvegarder());
  for (const mode of ['seule', 'main immobile', 'main qui suit']) {
    const s = new Simulation(1000 + ame, fabriquer, JSON.parse(depart));
    s.jouer({ pas: s.monde.pas, genre: 'horloge', heure: 17 });
    if (process.argv[5] !== 'absent') s.jouer({ pas: s.monde.pas, genre: 'presence', la: true });
    const c0 = s.monde.munes[0]!;
    const pose = { x: Math.min(36, c0.pos.x + 3), y: c0.pos.y };
    const temps = new Map<string, number>();
    let avant = '', changements = 0, hesite = 0, surprise = 0, chemin = 0, pres = 0, peur = 0, dort = 0, immobile = 0, contact = -1;
    let passive = 0, versToi = 0, approche = -1, calme = 0, pireCalme = 0;
    const PASSIF = new Set(['se repose', 'reste au nid', 'dort', 'dort au nid']);
    const TOI = new Set(['s’approche prudemment', 'rejoint la main', 'observe la main', 'reste près de la main', 'se laisse caresser', 'te remarque', 'te fait fête', 'te regarde faire', 'réclame', 'regarde la main', 'vient manger dans la main', 'mange dans la main', 'vient prendre dans la main', 'prend dans la main', 'guette une réponse', 'appelle', 'tourne autour de la main', 'vient renifler la main', 'renifle la main', 'te regarde', 'sautille', 's’écarte de la main']);
    let prec = { ...c0.pos };
    const suite: string[] = [];
    for (let i = 0; i < VISITE; i++) {
      const c = s.monde.munes[0]!;
      if (mode === 'main immobile' && i === 0) s.jouer({ pas: s.monde.pas, genre: 'main', vers: pose });
      if (mode === 'main qui suit' && i % 20 === 0) {
        // La main se tient à deux cases d'elle et s'en approche doucement.
        const d = Math.max(0.01, distance(c.pos, s.monde.main ?? pose));
        const m = s.monde.main ?? pose;
        const vise = { x: c.pos.x + (m.x - c.pos.x) / d * 2, y: c.pos.y + (m.y - c.pos.y) / d * 2 };
        s.jouer({ pas: s.monde.pas, genre: 'main', vers: { x: m.x + (vise.x - m.x) * 0.3, y: m.y + (vise.y - m.y) * 0.3 } });
      }
      s.pas();
      const d = s.dernieresDecisions.get('mune-1')!;
      temps.set(d.raison, (temps.get(d.raison) ?? 0) + 1);
      if (d.raison !== avant) { changements++; if (suite.length < 400) suite.push(d.raison); avant = d.raison; if (d.raison === 'hésite') hesite++; if (d.raison === 'reste surprise') surprise++; }
      const pas = distance(c.pos, prec);
      chemin += pas; prec = { ...c.pos };
      if (pas < 0.002) immobile++;
      if (PASSIF.has(d.raison)) { passive++; calme++; pireCalme = Math.max(pireCalme, calme); } else calme = 0;
      if (TOI.has(d.raison)) { versToi++; if (approche < 0 && s.monde.main && d.raison !== 'te remarque' && d.raison !== 'te fait fête') approche = i; }
      if (c.endormie) dort++;
      if ((d.emotions?.peur ?? 0) > 0.3) peur++;
      if (s.monde.main && distance(c.pos, s.monde.main) < 1.2) { pres++; if (contact < 0) contact = i; }
    }
    const top = [...temps].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([r, n]) => `${r} ${Math.round(100 * n / VISITE)} %`).join(' · ');
    const conf = (s.cerveau('mune-1') as unknown as { apercu(): { confiance: number } }).apercu().confiance;
    console.log(`âme ${ame} · ${mode.padEnd(14)} au repos ${Math.round(100 * passive / VISITE)} % (plus long ${(pireCalme / 10).toFixed(0)} s) · tournée vers toi ${Math.round(100 * versToi / VISITE)} %${approche >= 0 ? ` (dès ${(approche / 10).toFixed(0)} s)` : ''} · immobile ${Math.round(100 * immobile / VISITE)} % · endormie ${Math.round(100 * dort / VISITE)} % · chemin ${chemin.toFixed(0)} cases · ${new Set(suite).size} conduites différentes, ${changements} changements · hésitations ${hesite} · surprises ${surprise} · peur ${Math.round(100 * peur / VISITE)} % · près de la main ${Math.round(100 * pres / VISITE)} %${contact >= 0 ? ` (dès ${(contact / 600).toFixed(1)} min)` : ''} · confiance ${conf.toFixed(2)}\n      ${top}`);
  }
}
