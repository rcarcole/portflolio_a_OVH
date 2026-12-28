/* PolitiCards · música original, sintetizada al vuelo. Cada nota es «nombre:duración» en semicorcheas; «-» es silencio. */
const MUS = (() => {
  const NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + NN[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
  const chord = c => { const m = /^([A-G][#b]?)(.*)$/.exec(c), r = midi(m[1] + '2'); return { r: r < 40 ? r : r - (r > 47 ? 12 : 0), t: CH[m[2]] }; };
  /* melodía por compases separados por «|» */
  const mel = (s, at = 0, L = 16) => { const o = []; s.split('|').forEach((b, i) => { let x = at + i * L; for (const k of b.trim().split(/\s+/)) { const [n, d] = k.split(':'); if (n !== '-') o.push([x, midi(n), +d]); x += +d; } }); return o; };
  const near = (r, t, lo) => t.map(i => { let n = r + i; while (n < lo) n += 12; return n; });

  const T = {
    paseillo: { n: 'Paseíllo', d: 'Pasodoble de plaza, con metales y castañuelas', bpm: 116, L: 8, v: .8,
      ch: 'Am Am G G F F E E Am Am Dm Dm F E Am Am A A E7 E7 E7 E7 A A A A D D A E7 A A',
      m: [['brass', 'A4:2 C5:1 B4:1 A4:2 E4:2|A4:2 C5:2 E5:4|D5:2 F5:1 E5:1 D5:2 B4:2|G4:2 B4:2 D5:4|C5:2 E5:1 D5:1 C5:2 A4:2|F4:2 A4:2 C5:4|B4:1 C5:1 B4:1 A4:1 G#4:2 B4:2|E5:6 -:2|E5:3 D5:1 C5:2 B4:2|A4:2 B4:2 C5:4|F5:3 E5:1 D5:2 C5:2|D5:2 E5:2 F5:4|A5:2 G5:2 F5:2 E5:2|F5:1 E5:1 D5:1 E5:1 G#4:2 B4:2|A4:3 B4:1 C5:2 E5:2|A5:4 -:4'],
        ['clar', 'C#5:4 B4:2 A4:2|E5:6 C#5:2|D5:4 C#5:2 B4:2|G#4:6 -:2|B4:4 C#5:2 D5:2|F#5:4 E5:2 D5:2|C#5:6 B4:2|A4:6 -:2|C#5:4 B4:2 A4:2|E5:4 A5:4|F#5:4 E5:2 D5:2|F#5:6 -:2|E5:3 F#5:1 E5:2 C#5:2|B4:3 C#5:1 D5:2 G#4:2|A4:4 C#5:2 E5:2|A5:4 -:4', 16]],
      back: (c, b, E) => { E(0, 'tuba', c.r, 3); E(4, 'tuba', c.r + 7 > 47 ? c.r - 5 : c.r + 7, 3); for (const s of [2, 6]) near(c.r, c.t, 57).forEach(n => E(s, 'horn', n, 1.3, .5)); for (const [s, v] of [[0, .5], [2, .3], [3, .22], [4, .5], [6, .35], [7, .25]]) E(s, 'snare', 0, 1, v * .6); E(0, 'kick', 0, 1, .7); if (b % 2) for (const s of [0, 1, 2, 4, 6]) E(s, 'cast', 0, 1, .5); else for (const s of [0, 4]) E(s, 'cast', 0, 1, .6); } },
    charanga: { n: 'Charanga de barrio', d: 'Verbena alegre, con tuba y clarinete', bpm: 134, L: 16, v: .8,
      ch: 'F F C7 C7 C7 C7 F F Bb F C7 F Bb F C7 F',
      m: [['clar', 'C5:2 C5:2 A4:2 C5:2 F5:4 C5:4|D5:2 C5:2 A4:2 F4:2 A4:6 -:2|Bb4:2 Bb4:2 G4:2 Bb4:2 E5:4 Bb4:4|C5:2 Bb4:2 G4:2 E4:2 G4:6 -:2|G4:2 A4:2 Bb4:2 C5:2 D5:4 Bb4:4|G5:3 F5:1 E5:2 D5:2 C5:6 -:2|A4:2 C5:2 F5:2 A5:2 G5:2 F5:2 D5:2 C5:2|F5:4 C5:2 C5:2 F5:4 -:4'],
        ['brass', 'D5:4 D5:2 F5:2 Bb5:4 F5:4|C5:4 C5:2 F5:2 A5:6 -:2|G5:4 G5:2 E5:2 C5:4 E5:4|F5:4 A5:4 F5:6 -:2|D5:4 F5:4 Bb5:4 A5:4|A5:4 G5:2 F5:2 C5:6 -:2|E5:2 F5:2 G5:2 E5:2 C5:2 D5:2 E5:4|F5:4 C5:2 A4:2 F4:4 -:4', 8]],
      back: (c, b, E) => { for (const s of [0, 8]) { E(s, 'tuba', s ? c.r + 7 > 47 ? c.r - 5 : c.r + 7 : c.r, 3.2); E(s, 'kick', 0, 1, .8); } for (const s of [4, 12]) { near(c.r, c.t, 57).forEach(n => E(s, 'horn', n, 2, .5)); E(s, 'snare', 0, 1, .4); } for (let s = 0; s < 16; s += 2) E(s, 'hat', 0, 1, s % 4 ? .35 : .2); } },
    telediario: { n: 'Última hora', d: 'Sintonía de informativo, urgente y solemne', bpm: 126, L: 16, v: .8,
      ch: 'Dm Dm Bb C Dm Gm Bb A',
      m: [['brass', 'D5:6 A4:2 D5:4 F5:4|E5:6 D5:2 A4:8|D5:6 Bb4:2 D5:4 F5:4|G5:8 E5:8|F5:6 E5:2 D5:4 A4:4|Bb4:4 D5:4 G5:8|F5:6 E5:2 D5:8|C#5:8 E5:4 A5:4']],
      back: (c, b, E) => { const n = near(c.r, c.t, 62), a = [n[0], n[1], n[2], n[1] + 12]; for (let s = 0; s < 16; s++) E(s, 'chip', a[[0, 2, 1, 2][s % 4]] + (s % 8 > 5 ? 12 : 0), .8, s % 4 ? .28 : .45); near(c.r, c.t, 50).forEach(x => E(0, 'pad', x, 15.5, .5)); for (const s of [0, 3, 6, 8, 11, 14]) E(s, 'bass', c.r, 1.6, .8); E(0, 'kick', 0, 1, 1); E(8, 'kick', 0, 1, .8); E(6, 'kick', 0, 1, .5); for (const s of [4, 12]) E(s, 'snare', 0, 1, .45); for (let s = 0; s < 16; s += 2) E(s, 'hat', 0, 1, .22); } },
    guinol: { n: 'Entre bambalinas', d: 'Pizzicato travieso de teatro de marionetas', bpm: 104, L: 16, v: 1, sw: .12,
      ch: 'Cm G7 Cm G7 Fm Cm Ab Cm',
      m: [['pizz', 'C5:2 -:2 G4:2 -:2 Eb5:2 D5:2 C5:2 -:2|B4:2 -:2 G4:2 -:2 D5:2 C5:2 B4:2 -:2|C5:2 Eb5:2 G5:2 -:2 Ab5:2 G5:2 Eb5:2 -:2|D5:2 B4:2 G4:4 F5:2 D5:2 B4:4|F5:2 -:2 C5:2 -:2 Ab5:2 G5:2 F5:2 -:2|Eb5:2 -:2 C5:2 -:2 G5:2 F5:2 Eb5:2 -:2|C5:2 Eb5:2 Ab5:2 -:2 G5:2 F5:2 Eb5:2 D5:2|C5:2 G4:2 Eb4:2 G4:2 C5:4 -:4']],
      back: (c, b, E) => { E(0, 'tuba', c.r, 2.4, .8); E(8, 'tuba', c.r + 7 > 47 ? c.r - 5 : c.r + 7, 2.4, .8); for (const s of [4, 12]) near(c.r, c.t, 55).forEach(n => E(s, 'pizz', n, 2, .45)); for (const s of [4, 7, 12]) E(s, 'cast', 0, 1, .35); if (b % 4 === 3) E(14, 'cast', 0, 1, .5); } },
    tertulia: { n: 'Tertulia de madrugada', d: 'Jazz tranquilo de fondo, sin molestar', bpm: 104, L: 16, v: .95, sw: .3,
      ch: 'Gm7 C7 FM7 D7 Gm7 C7 FM7 FM7',
      m: [['vib', '-:4 D5:4 F5:2 D5:2 Bb4:4|A4:2 Bb4:2 G4:4 E4:8|-:4 A4:2 C5:2 E5:4 C5:4|F#5:4 D5:4 C5:2 A4:6|Bb4:6 A4:2 G4:4 D5:4|E5:4 D5:2 Bb4:2 G4:8|A4:12 -:4|-:16']],
      back: (c, b, E) => { const w = [c.r, c.r + c.t[1], c.r + c.t[2], c.r + c.t[c.t.length - 1] - (b % 2 ? 0 : 1)]; w.forEach((n, i) => E(i * 4, 'bass', n < 38 ? n + 12 : n, 3.6, .9)); const v = near(c.r, c.t.slice(1), 55); for (const s of b % 2 ? [6] : [2, 10]) v.forEach(n => E(s, 'ep', n, 4, .4)); for (const s of [0, 4, 6, 8, 12, 14]) E(s, 'hat', 0, 1, s % 4 ? .22 : .32); for (const s of [4, 12]) E(s, 'brush', 0, 1, .4); } },
    pasillos: { n: 'Pasillos del Congreso', d: 'Espías y susurros, tensión de fondo', bpm: 92, L: 16, v: 1, sw: .15,
      ch: 'Em Em Am Am Em C B7 Em',
      m: [['vib', 'B4:6 A#4:2 B4:4 G4:4|E5:8 -:8|C5:6 B4:2 C5:4 A4:4|E5:8 C5:2 A4:6|G5:6 F#5:2 E5:4 B4:4|C5:4 B4:2 A4:2 G4:8|F#4:4 A4:4 D#5:4 B4:4|E4:12 -:4']],
      back: (c, b, E) => { const r = c.r, f = c.t[1]; [[0, 0], [4, f], [6, 5], [8, 7], [11, 6], [12, 5], [14, f]].forEach(([s, i]) => E(s, 'bass', r + i, 1.8, .85)); for (const s of [4, 12]) { E(s, 'snap', 0, 1, .5); } for (let s = 2; s < 16; s += 4) E(s, 'hat', 0, 1, .2); if (b % 2) near(r, c.t, 59).forEach(n => E(10, 'pizz', n, 1.5, .35)); } },
    recuento: { n: 'Noche de recuento', d: 'Recreativa de 8 bits, a juego con el pixel art', bpm: 128, L: 16, v: .75,
      ch: 'Am F C G Am F Dm E',
      m: [['lead', 'A4:2 C5:2 E5:4 D5:2 C5:2 D5:2 E5:2|C5:4 A4:4 F4:2 A4:2 C5:4|G4:2 C5:2 E5:4 D5:2 E5:2 G5:4|D5:4 B4:4 G4:2 B4:2 D5:4|E5:4 A5:4 G5:2 E5:2 C5:4|F5:4 E5:2 C5:2 A4:8|D5:4 F5:4 E5:2 D5:2 F5:4|E5:4 G#4:4 B4:8']],
      back: (c, b, E) => { const n = near(c.r, c.t, 57); for (let s = 0; s < 16; s++) E(s, 'chip', n[s % 3] + (s % 6 > 2 ? 12 : 0), .7, .25); for (const s of [0, 2, 4, 6, 8, 10, 12, 14]) E(s, 'sqb', c.r + (s % 4 === 2 ? 12 : 0), 1.5, .6); for (const s of [0, 8, 10]) E(s, 'kick', 0, 1, .8); for (const s of [4, 12]) E(s, 'snare', 0, 1, .4); for (let s = 2; s < 16; s += 4) E(s, 'hat', 0, 1, .28); } },
    sobremesa: { n: 'Sobremesa', d: 'Guitarra flamenca y palmas, con calma', bpm: 96, L: 16, v: 1.1,
      ch: 'Am G F E Am G F E',
      m: [['gtr', 'E5:3 F5:1 E5:4 C5:4 A4:4|D5:3 E5:1 D5:4 B4:4 G4:4|C5:3 D5:1 C5:4 A4:4 F4:4|E4:2 G#4:2 B4:2 D5:2 E5:8|A5:4 G5:2 F5:2 E5:8|D5:4 E5:2 D5:2 B4:8|E5:2 F5:2 E5:2 C5:2 A4:8|B4:2 C5:2 B4:2 A4:2 G#4:8']],
      back: (c, b, E) => { const n = near(c.r, c.t, 52); E(0, 'bass', c.r, 5, .8); E(6, 'bass', c.r, 1.8, .6); E(8, 'bass', c.r + 7 > 47 ? c.r - 5 : c.r + 7, 5, .7); [0, 1, 2, 1, 2, 1, 0, 1].forEach((k, i) => E(i * 2, 'gtr', n[k] + (i % 4 === 2 ? 12 : 0), 3, .42)); for (const s of [4, 7, 12, 15]) E(s, 'clap', 0, 1, s % 8 === 4 ? .45 : .25); E(0, 'caj', 0, 1, .7); E(10, 'caj', 0, 1, .5); } },
    jura: { n: 'Toma de posesión', d: 'Fanfarria de palacio', bpm: 92, L: 16, v: .9, hide: 1,
      ch: 'D G A D Bm G A7 D',
      m: [['brass', 'A4:4 D5:4 F#5:6 E5:2|D5:4 G5:4 F#5:4 E5:4|E5:4 A4:4 C#5:4 E5:4|F#5:12 -:4|F#5:4 D5:4 B4:4 D5:4|G5:6 F#5:2 E5:4 D5:4|C#5:4 E5:4 A5:6 G5:2|F#5:12 -:4']],
      back: (c, b, E) => { near(c.r, c.t, 57).forEach(n => { E(0, 'horn', n, 7, .5); E(8, 'horn', n, 7, .45); }); E(0, 'tuba', c.r, 7); E(8, 'tuba', c.r, 7, .8); for (const [s, v] of [[0, .6], [6, .2], [7, .25], [8, .5], [12, .3], [14, .25], [15, .25]]) E(s, 'snare', 0, 1, v * .7); E(0, 'kick', 0, 1, 1); if (b % 4 === 0) E(0, 'cym', 0, 1, .35); } }
  };
  /* sintonías de fin de partida: suenan una vez y se callan */
  const J = {
    gana: { bpm: 152, v: 1.15, L: 8, len: 32, m: [
      ['lead', 'F4:1 Bb4:1 D5:1 F5:1 D5:1 F5:1 Bb5:2|G5:1 Eb5:1 G5:1 C6:1 Bb5:1 A5:1 G5:1 A5:1|Bb5:2 F5:1 Bb5:1 D6:4'],
      ['chip', 'D4:1 F4:1 Bb4:1 D5:1 Bb4:1 D5:1 F5:2|Eb5:1 C5:1 Eb5:1 G5:1 F5:1 F5:1 Eb5:1 F5:1|F5:2 D5:1 F5:1 Bb5:4'],
      ['sqb', 'Bb2:2 F2:2 Bb2:2 D3:2|Eb3:2 C3:2 F2:2 F2:2|Bb2:2 F2:2 Bb2:4']],
      p: [[0, 'kick', .7], [4, 'snare', .4], [6, 'snare', .4], [8, 'kick', .7], [12, 'snare', .4], [13, 'snare', .3], [14, 'snare', .4], [15, 'snare', .5], [16, 'kick', .8], [18, 'snare', .4], [19, 'snare', .4], [20, 'kick', .9], [20, 'cym', .8]] },
    pierde: { bpm: 116, v: 1.15, L: 8, len: 32, m: [
      ['lead', 'D5:1 -:1 Bb4:1 -:1 G4:2 F#4:2|F4:2 E4:2 Eb4:2 D4:2|C#4:1 D4:1 -:2 G3:4'],
      ['chip', 'Bb4:1 -:1 G4:1 -:1 D4:2 D4:2|D4:2 C#4:2 C4:2 Bb3:2|A3:1 A3:1 -:2 D3:4'],
      ['sqb', 'G2:4 D3:4|Bb2:2 A2:2 Ab2:2 G2:2|A2:1 D3:1 -:2 G2:4']],
      p: [[0, 'kick', .6], [8, 'kick', .5], [16, 'snare', .4], [17, 'snare', .5], [20, 'kick', 1], [20, 'cym', .35]] }
  };
  /* redoble del telón: crece durante 2,5 s y acaba en el golpe de platillo (paso 25, a 0,1 s por paso) */
  J.redoble = { bpm: 150, L: 32, v: 1, m: [], p: [...Array.from({ length: 50 }, (_, i) => [i / 2, 'snare', .24 + .8 * (i / 49) ** 1.4 + (i % 4 ? 0 : .12)]), [0, 'kick', .7], [8, 'kick', .5], [16, 'kick', .65], [20, 'kick', .75], [23, 'kick', .85], [25, 'kick', 1.2], [25, 'snare', 1], [25, 'cym', 1]] };
  const jev = j => [...j.m.flatMap(([i, s]) => mel(s, 0, j.L).map(([x, n, d]) => [x, i, n, d * .92, i === 'chip' ? .9 : 1])), ...j.p.map(([x, i, v]) => [x, i, 0, 1, v])];
  function build(t) {
    if (t.ev) return t; const cs = t.ch.split(' ').map(chord), ev = []; cs.forEach((c, b) => t.back(c, b, (s, i, n, d, v = .7) => ev.push([b * t.L + s, i, n, d, v])));
    for (const [i, s, at = 0] of t.m) for (const [x, n, d] of mel(s, at * t.L, t.L)) ev.push([x, i, n, d * .94, .95, 1]);
    t.len = cs.length * t.L; t.ev = ev.sort((a, b) => a[0] - b[0]); return t;
  }
  /* ---------- instrumentos ---------- */
  const NB = new WeakMap(), KS = new WeakMap();
  const nb = a => { if (!NB.has(a)) { const b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NB.set(a, b); } return NB.get(a); };
  const pluck = (a, n) => { let m = KS.get(a); if (!m) KS.set(a, m = {}); if (m[n]) return m[n]; const N = Math.round(a.sampleRate / hz(n)), L = Math.round(a.sampleRate * 1.6), b = a.createBuffer(1, L, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1; for (let i = 1; i < N; i++) d[i] = d[i] * .55 + d[i - 1] * .45; for (let i = N; i < L; i++) d[i] = .4975 * (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]); return m[n] = b; };
  function osc(a, o, w, f, t, d, v, A, R, lp, q) {
    const g = a.createGain(), F = lp ? a.createBiquadFilter() : null; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + A); g.gain.setValueAtTime(v, Math.max(t + A, t + d - .01)); g.gain.exponentialRampToValueAtTime(.0004, t + d + R);
    if (F) { F.type = 'lowpass'; F.Q.value = q || .7; F.frequency.setValueAtTime(lp[0], t); F.frequency.exponentialRampToValueAtTime(lp[1], t + lp[2]); F.connect(g); }
    for (const [ty, dt, gg = 1] of w) { const x = a.createOscillator(), y = a.createGain(); x.type = ty; x.frequency.value = f; x.detune.value = dt; y.gain.value = gg; x.connect(y).connect(F || g); x.start(t); x.stop(t + d + R + .03); } g.connect(o);
  }
  function dec(a, o, w, f, t, d, v) { const g = a.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); for (const [ty, k, gg] of w) { const x = a.createOscillator(), y = a.createGain(); x.type = ty; x.frequency.value = f * k; y.gain.value = gg; x.connect(y).connect(g); x.start(t); x.stop(t + d + .02); } g.connect(o); }
  function nz(a, o, ty, f, q, t, d, v) { const s = a.createBufferSource(), F = a.createBiquadFilter(), g = a.createGain(); s.buffer = nb(a); F.type = ty; F.frequency.value = f; F.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(F).connect(g).connect(o); s.start(t, Math.random() * .7, d + .05); }
  const thump = (a, o, f, f2, t, d, v) => { const x = a.createOscillator(), g = a.createGain(); x.frequency.setValueAtTime(f, t); x.frequency.exponentialRampToValueAtTime(f2, t + d * .6); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); x.connect(g).connect(o); x.start(t); x.stop(t + d + .02); };
  const I = {
    brass: (a, o, n, t, d, v) => osc(a, o, [['sawtooth', -6, .5], ['sawtooth', 7, .5]], hz(n), t, d, .17 * v, .025, .07, [900, 2600, .07]),
    horn: (a, o, n, t, d, v) => osc(a, o, [['sawtooth', 0, .7]], hz(n), t, d, .1 * v, .015, .06, [700, 1300, .05]),
    clar: (a, o, n, t, d, v) => osc(a, o, [['square', 0, .6], ['sine', 3, .4]], hz(n), t, d, .13 * v, .03, .06, [1500, 1900, .1]),
    tuba: (a, o, n, t, d, v) => osc(a, o, [['sawtooth', 0, .7], ['sine', 0, .7]], hz(n), t, d, .3 * v, .02, .07, [260, 460, .05]),
    bass: (a, o, n, t, d, v) => osc(a, o, [['triangle', 0, 1], ['sawtooth', 0, .18]], hz(n), t, d, .3 * v, .008, .06, [700, 380, .12]),
    pad: (a, o, n, t, d, v) => osc(a, o, [['sawtooth', -9, .5], ['sawtooth', 9, .5]], hz(n), t, d, .055 * v, .18, .25, [500, 950, .6]),
    chip: (a, o, n, t, d, v) => osc(a, o, [['square', 0, 1]], hz(n), t, d, .07 * v, .004, .03, [3200, 2200, .06]),
    lead: (a, o, n, t, d, v) => osc(a, o, [['square', 0, .6], ['square', 9, .4]], hz(n), t, d, .1 * v, .006, .05, [3800, 2600, .15]),
    sqb: (a, o, n, t, d, v) => osc(a, o, [['square', 0, 1]], hz(n), t, d, .16 * v, .005, .03, [900, 420, .1]),
    vib: (a, o, n, t, d, v) => dec(a, o, [['sine', 1, 1], ['sine', 4, .22]], hz(n), t, Math.max(.7, d * 1.5), .2 * v),
    ep: (a, o, n, t, d, v) => dec(a, o, [['sine', 1, 1], ['triangle', 2, .18], ['sine', 7, .04]], hz(n), t, Math.max(.4, d), .12 * v),
    pizz: (a, o, n, t, d, v) => { dec(a, o, [['triangle', 1, 1], ['sine', 2, .3]], hz(n), t, .24, .26 * v); nz(a, o, 'bandpass', hz(n) * 3, 2, t, .02, .12 * v); },
    gtr: (a, o, n, t, d, v) => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = pluck(a, n); g.gain.setValueAtTime(.42 * v, t); g.gain.setValueAtTime(.42 * v, t + d); g.gain.exponentialRampToValueAtTime(.0004, t + d + .35); s.connect(g).connect(o); s.start(t); s.stop(t + d + .4); },
    kick: (a, o, n, t, d, v) => thump(a, o, 130, 44, t, .2, .5 * v), caj: (a, o, n, t, d, v) => { thump(a, o, 150, 65, t, .16, .4 * v); nz(a, o, 'lowpass', 900, 1, t, .05, .2 * v); },
    snare: (a, o, n, t, d, v) => { nz(a, o, 'highpass', 1500, .7, t, .12, .32 * v); thump(a, o, 220, 150, t, .07, .16 * v); }, brush: (a, o, n, t, d, v) => nz(a, o, 'bandpass', 3200, .6, t, .2, .16 * v),
    hat: (a, o, n, t, d, v) => nz(a, o, 'highpass', 7500, .7, t, .045, .22 * v), cym: (a, o, n, t, d, v) => nz(a, o, 'highpass', 5000, .5, t, 1.4, .3 * v),
    cast: (a, o, n, t, d, v) => { nz(a, o, 'bandpass', 2300, 7, t, .035, .9 * v); nz(a, o, 'bandpass', 2900, 7, t + .018, .03, .5 * v); }, snap: (a, o, n, t, d, v) => nz(a, o, 'bandpass', 1900, 4, t, .07, .6 * v),
    clap: (a, o, n, t, d, v) => [0, .011, .022].forEach(x => nz(a, o, 'bandpass', 1400, 1.6, t + x, .06, .38 * v))
  };
  function bus(a, vol) { const o = a.createGain(), m = a.createGain(), w = a.createGain(), c = a.createConvolver(), k = a.createDynamicsCompressor(), L = a.sampleRate * 1.1 | 0, b = a.createBuffer(2, L, a.sampleRate); for (const h of [0, 1]) { const d = b.getChannelData(h); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 3; } c.buffer = b; w.gain.value = .16; m.gain.value = vol; o.connect(k); o.connect(w).connect(c).connect(k); k.connect(m).connect(a.destination); return { in: o, m }; }
  const play = (a, o, t, e, at, st) => { const w = t.sw && e[0] % 4 === 2 ? st * 4 * t.sw * .5 : 0; I[e[1]](a, o, e[2], at + w, e[3] * st, e[4] * t.v); };

  let a = null, cur = null, B = null, timer = 0, i = 0, base = 0, vol = .5;
  function stop(f = .35) { clearInterval(timer); timer = 0; if (B && a) { const g = B.m.gain, x = B; g.cancelScheduledValues(a.currentTime); g.setValueAtTime(g.value, a.currentTime); g.linearRampToValueAtTime(0, a.currentTime + f); setTimeout(() => { try { x.m.disconnect(); } catch { } }, f * 1000 + 100); } B = null; cur = null; }
  function start(id, ctx) {
    if (cur === id && B) return; stop(); if (!id || !T[id] || !ctx) return; a = ctx; cur = id; const t = build(T[id]), st = 60 / t.bpm / 4; B = bus(a, vol); i = 0; base = a.currentTime + .12; const me = B; let lap = 0;
    const tick = () => { if (B !== me || a.state !== 'running') return; if (a.currentTime > base + (t.ev[i]?.[0] ?? 0) * st + 1) base = a.currentTime + .1 - (t.ev[i]?.[0] ?? 0) * st; while (true) { if (i >= t.ev.length) { i = 0; lap++; base += t.len * st; } const e = t.ev[i], at = base + e[0] * st; if (at > a.currentTime + .4) break; if (!e[5] || lap % 3 < 2) play(a, me.in, t, e, at, st); i++; /* una vuelta de cada tres respira sin melodía */ } };
    tick(); timer = setInterval(tick, 90);
  }
  function once(id, ctx, v) { stop(.12); if (!ctx) return; const j = J[id], st = 60 / j.bpm / 4; a = ctx; cur = 'fin'; B = bus(a, v); for (const e of jev(j)) play(a, B.in, j, e, a.currentTime + .22 + e[0] * st, st); }
  async function sample(id) { const j = J[id], st = 60 / j.bpm / 4, o = new OfflineAudioContext(1, 44100 * 5, 44100), b = bus(o, 1); for (const e of jev(j)) play(o, b.in, j, e, .05 + e[0] * st, st); return o.startRendering(); }
  return { T, J, once, sample, start, stop, build, get cur() { return cur; }, volume(v) { vol = v; if (B && a) B.m.gain.setTargetAtTime(v, a.currentTime, .05); },
    async render(id, secs = 0) { const t = build(T[id]), st = 60 / t.bpm / 4, L = secs || t.len * st + 1, o = new OfflineAudioContext(1, 44100 * L, 44100), b = bus(o, 1); for (const e of t.ev) { const at = .05 + e[0] * st; if (at < L - .5) play(o, b.in, t, e, at, st); } return o.startRendering(); } };
})();
