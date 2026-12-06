import { describe, expect, it } from 'vitest';
import depart from '../donnees/coeur.json';
import { fabriquer } from '../cerveau/fabrique';
import { Simulation, type Sauvegarde } from '../sim/simulation';
import { distance } from '../sim/types';
import { ENCOURAGEMENT_MAX, Memoire } from '../cerveau/organes/memoire';
import { Alphabet } from '../cerveau/organes/vecteurs';

/**
 * Le cœur du jeu : la partie sur laquelle la page s'ouvre. Deux Münes d'âmes opposées, trois jours de vie,
 * une main qu'elles connaissent. Ces essais disent ce que le joueur peut y faire, pas seulement ce qu'il voit.
 */
const ouvrir = (): Simulation => {
  const d = structuredClone(depart.sauvegarde) as unknown as Sauvegarde;
  const s = new Simulation(d.graine, fabriquer, d);
  s.jouer({ pas: s.monde.pas, genre: 'horloge', heure: 17 });
  s.jouer({ pas: s.monde.pas, genre: 'presence', la: true });
  return s;
};
const confiance = (s: Simulation, id: string): number => (s.cerveau(id) as unknown as { apercu(): { confiance: number } }).apercu().confiance;
const PASSIF = new Set(['se repose', 'reste au nid', 'dort', 'dort au nid', 'reste près de l’autre']);

describe('Le départ « cœur du jeu »', () => {
  it('s’ouvre sur deux Münes en bon état, qui font confiance à la main, dans une clairière qui n’est pas encombrée', () => {
    const s = ouvrir();
    expect(s.monde.munes.length).toBe(2);
    for (const c of s.monde.munes) {
      expect(confiance(s, c.id)).toBeGreaterThan(0.8);
      expect(Math.max(c.besoins.faim, c.besoins.soif, c.besoins.sommeil)).toBeLessThan(0.7);
      // Ni transie ni trempée : sinon ses premières minutes devant le joueur se passent au nid.
      expect(c.besoins.chaleur).toBeLessThan(0.4);
      expect(c.endormie).toBe(false);
    }
    const fruits = [...s.monde.objets.values()].filter((o) => o.genre === 'fruit').length;
    console.log(`CŒUR fruits à terre ${fruits} · taille ${(JSON.stringify(depart).length / 1024).toFixed(0)} ko`);
    expect(fruits).toBeLessThan(15);
    expect(JSON.stringify(depart).length).toBeLessThan(700_000);
  });

  it('dix minutes, la main qui va de l’une à l’autre : aucune ne reste posée, et elles ne font pas la même chose', () => {
    const s = ouvrir();
    const temps = s.monde.munes.map(() => new Map<string, number>());
    for (let i = 0; i < 6000; i++) {
      // La main se tient à deux cases de l'une, puis de l'autre, deux minutes et demie chacune.
      if (i % 20 === 0) {
        const cible = s.monde.munes[Math.floor(i / 1500) % 2]!;
        const main = s.monde.main ?? { x: cible.pos.x + 4, y: cible.pos.y };
        const d = Math.max(0.01, distance(cible.pos, main));
        const vise = { x: cible.pos.x + ((main.x - cible.pos.x) / d) * 2, y: cible.pos.y + ((main.y - cible.pos.y) / d) * 2 };
        s.jouer({ pas: s.monde.pas, genre: 'main', vers: { x: main.x + (vise.x - main.x) * 0.3, y: main.y + (vise.y - main.y) * 0.3 } });
      }
      s.pas();
      s.monde.munes.forEach((c, k) => { const r = s.dernieresDecisions.get(c.id)!.raison; temps[k]!.set(r, (temps[k]!.get(r) ?? 0) + 1); });
    }
    const repos = temps.map((t) => [...t].reduce((n, [r, v]) => n + (PASSIF.has(r) ? v : 0), 0) / 6000);
    let ecart = 0;
    for (const r of new Set([...temps[0]!.keys(), ...temps[1]!.keys()])) ecart += Math.abs((temps[0]!.get(r) ?? 0) - (temps[1]!.get(r) ?? 0)) / 12000;
    const plus = temps.map((t) => [...t].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([r, n]) => `${r} ${Math.round(100 * n / 6000)} %`).join(', '));
    console.log(`CŒUR visite · au repos ${repos.map((r) => `${Math.round(100 * r)} %`).join(' et ')} · temps passé autrement ${Math.round(100 * ecart)} % · ${plus.join(' | ')}`);
    for (const r of repos) expect(r).toBeLessThan(0.35);
    // Deux âmes, deux conduites : au moins un cinquième du temps, elles ne font pas la même chose.
    expect(ecart).toBeGreaterThan(0.2);
  });
});

describe('Le jeu d’écho', () => {
  it('la main frappe trois coups sur une chose : elle écoute, vient, et répond de trois coups', () => {
    let reponses = 0, justes = 0;
    for (const id of ['mune-1', 'mune-2']) {
      for (let essai = 0; essai < 6; essai++) {
        const s = ouvrir();
        s.avancer(300 + 500 * essai);
        const c = s.monde.munes.find((m) => m.id === id)!;
        const autre = s.monde.munes.find((m) => m.id !== id)!;
        // Le joueur apporte près d'elle une chose qui sonne, la pose, et la frappe trois fois.
        const chose = [...s.monde.objets.values()].filter((o) => o.props.resonant >= 0.3 && o.porteur === null && distance(o.pos, autre.pos) > 3)
          .sort((a, b) => distance(a.pos, c.pos) - distance(b.pos, c.pos))[0]!;
        const pres = { x: c.pos.x + 1.3, y: c.pos.y };
        s.jouer({ pas: s.monde.pas, genre: 'main', vers: chose.pos });
        s.jouer({ pas: s.monde.pas, genre: 'saisir', objet: chose.id });
        s.jouer({ pas: s.monde.pas + 1, genre: 'main', vers: pres });
        s.jouer({ pas: s.monde.pas + 1, genre: 'deplacer', objet: chose.id, vers: pres });
        for (const k of [30, 34, 38]) s.jouer({ pas: s.monde.pas + k, genre: 'frapper', objet: chose.id });
        let coups = 0, ecoute = false;
        for (let i = 0; i < 400; i++) {
          s.pas();
          const d = s.dernieresDecisions.get(id)!;
          if (d.raison === 'écoute') ecoute = true;
          if (d.raison === 'répond' && d.geste === 'frapper') coups++;
        }
        if (coups > 0) { reponses++; if (coups === 3 && ecoute) justes++; }
      }
    }
    console.log(`ÉCHO réponses ${reponses} sur 12 · justes (trois coups pour trois) ${justes}`);
    // Elle n'est pas un automate : elle peut ne pas répondre. Mais quand elle répond, le compte y est.
    // Sa curiosité la fait répondre six à sept fois sur dix en moyenne ; sur douze essais on en exige cinq.
    expect(reponses).toBeGreaterThanOrEqual(5);
    // Une chose qu'elle n'avait encore jamais vue : elle ne compte les coups qu'à partir du moment où elle la remarque.
    expect(justes).toBeGreaterThanOrEqual(reponses - 2);
  });
});

describe('Encourager', () => {
  it('une caresse pendant un geste : elle comprend lequel, et le refait davantage tant qu’on l’encourage', { timeout: 300_000 }, () => {
    const GESTES = ['frapper', 'prendre', 'lancer', 'poser', 'toucher'];
    /**
     * Dix minutes où la main se tient à trois cases, puis dix minutes de plus. Si `caresser`, la main la caresse
     * une fois au début de chaque épisode du geste (repris après plus de cinq secondes), pendant les dix premières.
     * On compte les gestes réellement faits : chaque coup, chaque prise, chaque lancer.
     */
    const jouer = (id: string, decalage: number, geste: string | null, caresser: boolean) => {
      const s = ouvrir();
      s.avancer(decalage);
      const c = s.monde.munes.find((m) => m.id === id)!;
      const episodes = new Map<string, number>();
      const vu = new Map<string, number>();
      let pendant = 0, apres = 0, notes = 0, caresse = 0, prec = '';
      for (let i = 0; i < 12000; i++) {
        if (i % 50 === 0) s.jouer({ pas: s.monde.pas, genre: 'main', vers: { x: Math.min(37, c.pos.x + 3), y: c.pos.y } });
        if (caresse > 0 && i % 8 === 0) { s.jouer({ pas: s.monde.pas, genre: 'caresser', mune: id }); caresse--; }
        s.pas();
        const d = s.dernieresDecisions.get(id)!;
        if (GESTES.includes(d.geste)) {
          const neuf = i - (vu.get(d.geste) ?? -999) > 50;
          vu.set(d.geste, i);
          if (neuf) {
            if (i < 6000) episodes.set(d.geste, (episodes.get(d.geste) ?? 0) + 1);
            if (d.geste === geste && caresser && i < 6000) caresse = 4;
          }
          if (d.geste === geste && d.geste !== prec) { if (i < 6000) pendant++; else apres++; }
        }
        prec = d.geste;
        for (const n of d.notes ?? []) if (n.startsWith('se sent encouragée')) notes++;
      }
      return { episodes, pendant, apres, notes };
    };
    let mieux = 0, comprises = 0, parties = 0, avec = 0, sans = 0, apresAvec = 0, apresSans = 0;
    for (const id of ['mune-1', 'mune-2']) {
      for (const decalage of [0, 350, 700, 1050, 1400, 1750]) {
        // Un geste qu'elle fait d'elle-même sans en être déjà rassasiée : le deuxième en fréquence, à défaut le premier.
        const tri = [...jouer(id, decalage, null, false).episodes].sort((x, y) => y[1] - x[1]);
        const geste = (tri[1] ?? tri[0])?.[0];
        if (!geste) continue;
        const essai = jouer(id, decalage, geste, true);
        const temoin = jouer(id, decalage, geste, false);
        parties++;
        avec += essai.pendant; sans += temoin.pendant; apresAvec += essai.apres; apresSans += temoin.apres;
        if (essai.pendant > temoin.pendant) mieux++;
        if (essai.notes > 0) comprises++;
        console.log(`ENCOURAGER ${id} +${decalage} « ${geste} » : ${temoin.pendant} fois sans caresse, ${essai.pendant} fois encouragée · ensuite ${temoin.apres} et ${essai.apres} · compris ${essai.notes}`);
      }
    }
    console.log(`ENCOURAGER refait davantage dans ${mieux} parties sur ${parties} · en tout ${avec} contre ${sans} · dix minutes plus tard ${apresAvec} contre ${apresSans} · comprises ${comprises}`);
    expect(comprises).toBeGreaterThanOrEqual(parties - 1);
    // Ce que le joueur doit voir : sur l'ensemble des parties, le geste encouragé revient nettement plus souvent.
    expect(avec).toBeGreaterThan(1.2 * sans);
    expect(mieux).toBeGreaterThanOrEqual(parties / 2);
  });

  it('le plaisir ajouté par la caresse est réel, borné, et s’éteint si elle ne l’encourage plus', () => {
    const m = new Memoire(new Alphabet(5));
    const geste = { geste: 'frapper' as const, type: 'objet' as const, props: [0.9, 0.8, 0.2, 0, 0.3, 0, 0, 0.8] };
    const rien = new Array<number>(9).fill(0);
    m.inscrire(geste, rien, 0.1, true, 0);
    const avant = m.rappeler(geste).agrement;
    expect(m.encourager(geste, 0.08)).toBe(true);
    const une = m.rappeler(geste).agrement;
    expect(une).toBeGreaterThan(avant + 0.05);
    for (let i = 0; i < 40; i++) m.encourager(geste, 0.08);
    const plein = m.rappeler(geste).agrement;
    expect(plein).toBeLessThanOrEqual(avant + ENCOURAGEMENT_MAX + 1e-9);
    expect(plein).toBeGreaterThan(avant + 0.2);
    // Refait cent fois sans caresse : il ne reste presque rien du supplément.
    for (let i = 0; i < 100; i++) m.inscrire(geste, rien, 0.1, true, 1000 * (i + 1));
    expect(m.rappeler(geste).agrement).toBeLessThan(avant + 0.08);
    // Un geste inconnu ne s'encourage pas à vide.
    expect(m.encourager({ geste: 'verser', type: 'objet', props: [0, 0, 0, 1, 1, 0, 0, 0] }, 0.08)).toBe(false);
  });
});
