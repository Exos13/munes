/**
 * Sons de la clairière : percussions naturelles pour ce qui est frappé, babil pour les appels.
 * Tout est synthétisé sur place. Le son ne démarre qu'après un premier geste du joueur.
 */
let ctx: AudioContext | null = null;
let sortie: GainNode | null = null;
let actif = true;

export const reveillerLeSon = (): void => {
  if (!ctx) {
    try {
      ctx = new AudioContext();
      sortie = ctx.createGain();
      sortie.gain.value = 0.55;
      sortie.connect(ctx.destination);
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
};
export const reglerLeSon = (oui: boolean): void => { actif = oui; };
export const sonActif = (): boolean => actif;

const bruitBlanc = (duree: number): AudioBufferSourceNode => {
  const n = Math.floor(ctx!.sampleRate * duree);
  const tampon = ctx!.createBuffer(1, n, ctx!.sampleRate);
  const d = tampon.getChannelData(0);
  let g = 22222;
  for (let i = 0; i < n; i++) { g = (Math.imul(g, 1103515245) + 12345) | 0; d[i] = ((g >>> 8) / 8388608 - 1) * (1 - i / n); }
  const s = ctx!.createBufferSource();
  s.buffer = tampon;
  return s;
};

/** Un coup sur un objet : hauteur de 0 (grave) à 1 (aigu), tenue de 0 (mat) à 0,8 (résonant). */
export const jouerCoup = (hauteur: number, tenue: number, volume: number): void => {
  if (!ctx || !sortie || !actif || volume < 0.03) return;
  const t = ctx.currentTime;
  const f = 170 * Math.pow(2, hauteur * 2.3);
  const duree = 0.07 + tenue * 0.42;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5 * volume * (0.4 + tenue), t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  g.connect(sortie);
  for (const [mult, part, forme] of [[1, 1, 'sine'], [2.76, 0.35, 'triangle'], [5.4, 0.12, 'sine']] as const) {
    const o = ctx.createOscillator();
    o.type = forme;
    o.frequency.setValueAtTime(f * mult * 1.04, t);
    o.frequency.exponentialRampToValueAtTime(f * mult, t + 0.03);
    const p = ctx.createGain();
    p.gain.value = part;
    o.connect(p).connect(g);
    o.start(t);
    o.stop(t + duree + 0.02);
  }
  // Le choc lui-même : un souffle très court, plus sourd pour les choses molles.
  const b = bruitBlanc(0.05);
  const filtre = ctx.createBiquadFilter();
  filtre.type = 'bandpass';
  filtre.frequency.value = 500 + 2600 * tenue + 900 * hauteur;
  filtre.Q.value = 0.8;
  const gb = ctx.createGain();
  gb.gain.value = 0.35 * volume * (1.1 - tenue * 0.6);
  b.connect(filtre).connect(gb).connect(sortie);
  b.start(t);
};

/** Un appel : deux ou trois syllabes qui montent, voix de petite créature. */
export const jouerBabil = (hauteur: number, volume: number, graine: number): void => {
  if (!ctx || !sortie || !actif || volume < 0.03) return;
  const base = 420 + hauteur * 380 + (graine % 7) * 12;
  const syllabes = 2 + (graine % 2);
  for (let i = 0; i < syllabes; i++) {
    const t = ctx.currentTime + i * 0.17;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    const monte = i === syllabes - 1 ? 1.28 : 1.1;
    o.frequency.setValueAtTime(base * (1 + i * 0.07), t);
    o.frequency.exponentialRampToValueAtTime(base * (1 + i * 0.07) * monte, t + 0.11);
    const vib = ctx.createOscillator();
    vib.frequency.value = 17;
    const vg = ctx.createGain();
    vg.gain.value = 9;
    vib.connect(vg).connect(o.frequency);
    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(900, t);
    formant.frequency.exponentialRampToValueAtTime(2100, t + 0.12);
    formant.Q.value = 2.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55 * volume, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    o.connect(formant).connect(g).connect(sortie);
    o.start(t);
    vib.start(t);
    o.stop(t + 0.17);
    vib.stop(t + 0.17);
  }
};

/** Un ronronnement bref : elle aime la caresse. */
export const jouerRonron = (volume: number): void => {
  if (!ctx || !sortie || !actif || volume < 0.03) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(96, t);
  o.frequency.linearRampToValueAtTime(112, t + 0.4);
  const trem = ctx.createOscillator();
  trem.frequency.value = 24;
  const tg = ctx.createGain();
  tg.gain.value = 0.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5 * volume, t + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
  const am = ctx.createGain();
  am.gain.value = 0.6;
  trem.connect(tg).connect(am.gain);
  o.connect(am).connect(g).connect(sortie);
  o.start(t);
  trem.start(t);
  o.stop(t + 0.5);
  trem.stop(t + 0.5);
};
