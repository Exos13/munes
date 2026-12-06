import { describe, expect, it } from 'vitest';
import { fabriquer } from '../cerveau/fabrique';
import { Simulation } from '../sim/simulation';
import { distance } from '../sim/types';

/**
 * La visite : ce que le joueur voit en dix minutes, en vitesse normale, sur une Müne qui a déjà vécu.
 * Ces seuils doivent passer avant de redonner la page à Flo. Ils ne remplacent pas son avis :
 * ils écartent seulement le cas où il ne se passe rien.
 */
const HEURE = 36000;
const VISITE = 6000;

const PASSIF = new Set(['se repose', 'reste au nid', 'dort', 'dort au nid']);
const POUR_TOI = new Set([
  's’approche prudemment', 'rejoint la main', 'observe la main', 'reste près de la main', 'se laisse caresser', 'te remarque', 'te fait fête',
  'te regarde faire', 'réclame', 'regarde la main', 'vient manger dans la main', 'mange dans la main', 'vient prendre dans la main', 'prend dans la main',
  'guette une réponse', 'appelle', 'te lance', 'tourne autour de la main', 'vient renifler la main', 'renifle la main', 'te regarde', 'sautille', 's’écarte de la main',
]);
const NOTABLE = new Set([...POUR_TOI, 'frappe', 'secoue le buisson', 'hésite', 'reste surprise', 'prend', 'mange', 'boit', 'touche', 'pose', 'remarque quelque chose', 'dresse les antennes', 'remplit', 'verse',
  // Le monde des gestes : ce qui se voit autant qu'un coup ou une prise.
  'lance', 'lance dans l’eau', 'te lance', 'souffle sur', 'pousse', 'nage', 'éclabousse', 'tape dans la chose', 'tape dans la balle']);

const grandie = (ame: number, heures: number): string => {
  const s = new Simulation(1000 + ame, fabriquer);
  s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, ame);
  s.avancer(heures * HEURE);
  return JSON.stringify(s.sauvegarder());
};

const visiter = (depart: string, graine: number, mode: 'absent' | 'regarde' | 'main') => {
  const s = new Simulation(graine, fabriquer, JSON.parse(depart));
  if (mode !== 'absent') s.jouer({ pas: s.monde.pas, genre: 'presence', la: true });
  const c0 = s.monde.munes[0]!;
  // La main se pose à trois cases d'elle, cinq secondes après l'arrivée, et ne bouge plus.
  if (mode === 'main') s.jouer({ pas: s.monde.pas + 50, genre: 'main', vers: { x: Math.min(36, c0.pos.x + 3), y: c0.pos.y } });
  let repos = 0, calme = 0, pireCalme = 0, pourToi = 0, premier = -1, peur = 0;
  const conduites = new Map<string, number>();
  const minutes = new Array<boolean>(10).fill(false);
  let accueil = '';
  for (let i = 0; i < VISITE; i++) {
    s.pas();
    const d = s.dernieresDecisions.get('mune-1')!;
    conduites.set(d.raison, (conduites.get(d.raison) ?? 0) + 1);
    if (i < 30 && (d.raison === 'te remarque' || d.raison === 'te fait fête')) accueil = d.raison;
    if (PASSIF.has(d.raison)) { repos++; calme++; pireCalme = Math.max(pireCalme, calme); } else calme = 0;
    if (POUR_TOI.has(d.raison)) { pourToi++; if (premier < 0 && i > 50 && d.raison !== 'te remarque' && d.raison !== 'te fait fête') premier = i; }
    if (NOTABLE.has(d.raison)) minutes[Math.floor(i / 600)] = true;
    if ((d.emotions?.peur ?? 0) > 0.3) peur++;
  }
  return {
    repos: repos / VISITE, pireCalme: pireCalme / 10, pourToi: pourToi / VISITE, premier: premier < 0 ? Infinity : (premier - 50) / 10,
    surtout: [...conduites].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([r, n]) => `${r} ${Math.round(100 * n / VISITE)} %`).join(', '),
    conduites: conduites.size, minutesVides: minutes.filter((m) => !m).length, peur: peur / VISITE, accueil,
  };
};

describe.each([2, 5])('Visite de dix minutes, âme %i', (ame) => {
  // Trente heures : née à huit heures, elle a un jour et une nuit derrière elle, et il est quatorze heures.
  const depart = grandie(ame, 30);
  const dire = (nom: string, v: ReturnType<typeof visiter>): void => console.log(
    `VISITE âme ${ame} ${nom} · au repos ${Math.round(100 * v.repos)} % (au plus ${v.pireCalme.toFixed(0)} s de suite) · pour toi ${Math.round(100 * v.pourToi)} %`
    + ` · première conduite vers la main après ${Number.isFinite(v.premier) ? `${v.premier.toFixed(0)} s` : 'jamais'} · ${v.conduites} conduites · minutes sans rien de notable ${v.minutesVides} · peur ${Math.round(100 * v.peur)} % · accueil « ${v.accueil} » · surtout : ${v.surtout}`);

  it('la main posée, calme : elle vient, elle s’occupe de toi, elle ne reste pas posée', () => {
    const v = visiter(depart, 1000 + ame, 'main');
    dire('main posée', v);
    expect(v.accueil).not.toBe('');
    expect(v.repos).toBeLessThan(0.35);
    expect(v.pireCalme).toBeLessThan(60);
    expect(v.premier).toBeLessThan(120);
    expect(v.pourToi).toBeGreaterThan(0.15);
    expect(v.conduites).toBeGreaterThanOrEqual(20);
    expect(v.minutesVides).toBe(0);
    expect(v.peur).toBeLessThan(0.1);
  });

  it('sans la toucher : elle te remarque et s’active plus que si tu n’étais pas là', () => {
    const v = visiter(depart, 1000 + ame, 'regarde');
    const sans = visiter(depart, 1000 + ame, 'absent');
    dire('regardée', v);
    dire('absent', sans);
    expect(v.accueil).not.toBe('');
    expect(sans.accueil).toBe('');
    expect(v.repos).toBeLessThan(0.5);
    expect(v.repos).toBeLessThan(sans.repos);
    expect(v.pireCalme).toBeLessThan(150);
    expect(v.minutesVides).toBeLessThanOrEqual(1);
  });
});

describe('La main lui prend ce qu’elle allait chercher', () => {
  it('elle s’arrête, regarde, réclame ; si on le lui rend, elle fait un peu plus confiance', () => {
    const s = new Simulation(56, fabriquer);
    s.ajouterMune('mune-1', 'jeune', { x: 20, y: 14 }, 'vivant', undefined, 3);
    s.avancer(HEURE);
    const mune = s.monde.munes[0]!;
    const buisson = s.monde.lieux.find((l) => l.genre === 'buisson')!;
    s.jouer({ pas: s.monde.pas, genre: 'presence', la: true });
    const offrir = () => s.monde.ajouterObjet('fruit', { x: Math.min(36, mune.pos.x + 6), y: mune.pos.y });
    let fruit = offrir();
    let partie = false;
    for (let i = 0; i < 3000 && !partie; i++) {
      buisson.fruits = 0;
      // Si elle l'a mangé en passant, sans être partie le chercher, on lui en présente un autre.
      if (!s.monde.objets.has(fruit.id)) fruit = offrir();
      for (const o of [...s.monde.objets.values()]) if (o.props.comestible > 0.5 && o.id !== fruit.id) s.monde.objets.delete(o.id);
      mune.besoins.faim = Math.max(mune.besoins.faim, 0.8);
      s.pas();
      const d = s.dernieresDecisions.get('mune-1')!;
      // Elle y va, et elle en est assez près pour voir la main le prendre : à plus de sept cases, elle ne verrait rien.
      partie = d.geste === 'aller' && d.regard === fruit.id && distance(mune.pos, fruit.pos) < 5;
    }
    expect(partie).toBe(true);
    // La main vient sur le fruit et le prend, comme le fait un doigt posé dessus.
    const avant = (s.cerveau('mune-1') as unknown as { apercu(): { confiance: number } }).apercu().confiance;
    s.jouer({ pas: s.monde.pas, genre: 'main', vers: { ...fruit.pos } });
    s.jouer({ pas: s.monde.pas, genre: 'saisir', objet: fruit.id });
    const vues: string[] = [];
    // On attend qu'elle réclame, puis on le lui rend pendant qu'elle réclame encore : si on tarde, elle part chercher ailleurs.
    let reclame = 0;
    for (let i = 0; i < 40 && reclame < 4; i++) {
      buisson.fruits = 0;
      s.pas();
      const r = s.dernieresDecisions.get('mune-1')!.raison;
      if (vues[vues.length - 1] !== r) vues.push(r);
      if (r === 'réclame') reclame++;
    }
    console.log(`PRISE · ${vues.join(' → ')}`);
    expect(vues).toContain('te regarde faire');
    expect(vues).toContain('réclame');
    expect(vues.indexOf('te regarde faire')).toBeLessThan(5);
    // On le lui rend, à une case et demie d'elle.
    // Devant elle, entre elle et la main : là où elle regarde.
    const ecart = Math.max(0.1, distance(mune.pos, fruit.pos));
    const devant = { x: mune.pos.x + ((fruit.pos.x - mune.pos.x) / ecart) * Math.min(1.5, ecart), y: mune.pos.y + ((fruit.pos.y - mune.pos.y) / ecart) * Math.min(1.5, ecart) };
    s.jouer({ pas: s.monde.pas, genre: 'deplacer', objet: fruit.id, vers: devant });
    s.avancer(20);
    const notes = s.journal.exporter().filter((e) => e.genre === 'cerveau').map((e) => String(e.detail.note));
    const apres = (s.cerveau('mune-1') as unknown as { apercu(): { confiance: number } }).apercu().confiance;
    expect(notes.some((n) => n.startsWith('tu lui rends'))).toBe(true);
    expect(apres).toBeGreaterThan(avant);
  });
});
