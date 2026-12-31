/* PolitiCards · interfaz */
{
const $ = s => document.querySelector(s), app = $('#app'), modal = $('#modal'), insp = $('#insp'), fx = $('#fx'), habla = $('#habla');
const wait = ms => new Promise(r => setTimeout(r, ms * (set.fast ? .5 : 1) * (Q.length ? .7 : 1)));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pc-' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { v === null ? localStorage.removeItem('pc-' + k) : localStorage.setItem('pc-' + k, JSON.stringify(v)); } catch { } };
const set = load('set', { mute: false, fast: false, lvl: 1 });
PXON = set.px !== false;
const MAXMZ = 10; let MZ = load('mazos', null), camp = null, rec = load('rec', { w: 0, l: 0, runs: 0 });
let M = null, S = null, view = 0, sel = null, busy = false, seen = new Set(), run = 0;
/* cola de animaciones: la partida (S) va siempre por delante y lo que se ve la sigue */
let Q = [], cur = null, pumping = 0, aiOn = 0;

/* ---------- nombres y fotos propios ---------- */
document.body.insertAdjacentHTML('afterbegin', DEFS);
const ALLC = [...Object.values(HERO), ...Object.values(C)], ORIG = Object.fromEntries(ALLC.map(c => [c.id, { n: c.n, q: c.q }]));
const clean = s => String(s).replace(/[<>&"'`]/g, '').trim().slice(0, 40), norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const okImg = i => typeof i === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(i);
/* con nombre propio, la carta se queda sin frase inventada: nadie real «dice» nada aquí */
function applyCus() { ALLC.forEach(c => { const o = ORIG[c.id], n = CUS[c.id]?.n; c.n = n || o.n; c.q = n || CUS[c.id]?.i ? '' : o.q; }); }
{ const d = load('cus', {}); for (const k in d) if (ORIG[k]) { const e = {}; if (d[k].n) e.n = clean(d[k].n); if (okImg(d[k].i)) e.i = d[k].i; if (e.n || e.i) CUS[k] = e; } applyCus(); }
const saveCus = () => { applyCus(); try { localStorage.setItem('pc-cus', JSON.stringify(CUS)); return true; } catch { return false; } };
const shrink = async f => { const b = await createImageBitmap(f), s = Math.min(b.width, b.height), c = document.createElement('canvas'); c.width = c.height = 300; c.getContext('2d').drawImage(b, (b.width - s) / 2, (b.height - s) * .2, s, s, 0, 0, 300, 300); return c.toDataURL('image/jpeg', .8); };

/* ---------- sonido: todo sintetizado ---------- */
let ac; const audio = () => { if (set.mute) return null; try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume().catch(() => { }); return ac; } catch { return null; } };
function tone(f, t = .1, type = 'square', v = .06, at = 0, f2 = f) { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), T = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), T + t); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0008, T + t); o.connect(g).connect(a.destination); o.start(T); o.stop(T + t + .02); }
function noise(t = .15, v = .12, f = 900, at = 0) { const a = audio(); if (!a) return; const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * t, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const q = a.createBiquadFilter(), g = a.createGain(); q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; n.buffer = b; n.connect(q).connect(g).connect(a.destination); n.start(a.currentTime + at); }
/* puerta de jaula, calculada muestra a muestra: cada golpe hace vibrar los barrotes con los tonos propios de una barra de hierro. k: duración */
function jaula(sr, k) {
  const z = .24 * k + .9 * k, N = Math.ceil(sr * (z + 1.5)), d = new Float32Array(N);
  /* un modo que suena y se apaga: frecuencia, volumen, segundos que dura */
  const modo = (at, f, v, s) => { const n0 = Math.floor(at * sr), w = 2 * Math.PI * f / sr, r = Math.exp(-6.9 / (s * sr)), c = 2 * r * Math.cos(w); let y1 = 0, y2 = -v * Math.sin(w) / r; for (let n = n0, e = Math.min(N, n0 + Math.ceil(s * sr)); n < e; n++) { const y = c * y1 - r * r * y2; d[n] += y1; y2 = y1; y1 = y; } };
  const roce = (at, s, v, g) => { const n0 = Math.floor(at * sr), L = Math.floor(s * sr); let a = 0; for (let n = 0; n < L && n0 + n < N; n++) { const x = Math.random() * 2 - 1; a += (x - a) * g; d[n0 + n] += (x - a) * v * (1 - n / L) ** 2; } };
  const barra = (at, f, v, s) => [[1, 1, 1], [2.756, .75, .7], [5.404, .5, .42], [8.933, .28, .22]].forEach(([m, a, q]) => f * m < sr * .45 && modo(at, f * m, v * a, s * q));
  /* cerrojo: gira la llave y salta el pestillo */
  roce(0, .02, .35, .5); barra(0, 1240, .16, .09); roce(.035 * k, .09 * k, .12, .7); roce(.13 * k, .03, .8, .35); barra(.13 * k, 610, .34, .2); barra(.13 * k, 865, .26, .15);
  /* bisagra: se engancha y se suelta cada vez más deprisa, y frena al final */
  for (let x = 0; x < 1;) { const at = (.26 + .84 * x) * k, h = x < .18 ? 45 + x * 500 : 135 + 250 * Math.sin((x - .18) / .82 * Math.PI) + 26 * Math.sin(x * 47), v = (.05 + .1 * Math.sin(Math.PI * x)) * (.55 + .45 * Math.sin(x * 21) ** 2) * (.75 + Math.random() * .5);
    [[980, 1, .016], [1570, .8, .013], [2390, .6, .01], [3620, .35, .007]].forEach(([f, a, s]) => modo(at, f * (1 + .16 * Math.sin(Math.PI * x)), v * a, s)); x += (1 + (Math.random() - .5) * .22) / h / (.84 * k); }
  for (let n = 0; n < 7; n++) barra((.3 + n * .11 + Math.random() * .05) * k, 420 + Math.random() * 260, .035, .25);
  /* la puerta pega contra los barrotes y rebota */
  [[0, 1], [.105, .42], [.175, .2]].forEach(([dt, v]) => { roce(z + dt, .035, .9 * v, .3); [196, 287, 331, 418].forEach((f, n) => barra(z + dt + n * .003, f, .3 * v, 1.25 - n * .14)); });
  /* eco de la celda, y volumen */
  for (const [s, v] of [[.031, .26], [.053, .2], [.083, .14]]) { const m = Math.floor(s * sr); for (let n = N - 1; n >= m; n--) d[n] += d[n - m] * v; }
  let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); for (let n = 0; n < N; n++) d[n] = Math.tanh(d[n] / p * 2.2) * .62 * Math.min(1, (N - n) / 2000); return d;
}
const JAULA = {};
function reja() {
  const a = audio(); if (!a) return; const k = set.fast ? .55 : 1; if (!JAULA[k]) { const d = jaula(a.sampleRate, k); (JAULA[k] = a.createBuffer(1, d.length, a.sampleRate)).getChannelData(0).set(d); }
  const n = a.createBufferSource(); n.buffer = JAULA[k]; n.connect(a.destination); n.start();
}
const sfx = {
  reja, punetazo: (k, gordo) => { const f = [130, 170, 105, 150][k % 4]; noise(gordo ? .2 : .07, gordo ? .8 : .55, 340 + k % 3 * 160); noise(.03, .3, 1900 + k % 4 * 350); tone(f, gordo ? .28 : .1, 'sine', .28, 0, 45); noise(.13, .12, 700 + Math.random() * 900, .04); if (k % 3 === 1) tone(250 + Math.random() * 120, .1, 'sawtooth', .03, .03, 170); },
  card: () => noise(.09, .2, 2600), hit: () => { noise(.13, .45, 380); tone(150, .12, 'sine', .22, 0, 55); }, coin: () => { tone(988, .07, 'square', .04); tone(1319, .16, 'square', .04, .07); },
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, .13, 'sine', .08, i * .06)), die: () => tone(420, .35, 'triangle', .12, 0, 70),
  gavel: () => [0, .16].forEach(t => { noise(.07, .6, 700, t); tone(210, .08, 'sine', .25, t, 110); }),
  win: () => { [392, 392, 440, 494, 587, 494, 587, 784].forEach((f, i) => tone(f, .2, 'sawtooth', .055, i * .14)); for (let i = 0; i < 34; i++) noise(.05, .16, 1500, .5 + Math.random() * 1.7); },
  lose: () => [392, 370, 349, 330].forEach((f, i) => tone(f, i === 3 ? .8 : .28, 'sawtooth', .055, i * .3, i === 3 ? 290 : f)),
  talk: s => { const b = 130 + (s.charCodeAt(0) * 7 + s.length * 23) % 190; for (let i = 0; i < 7; i++) tone(b * (1 + Math.random() * .7), .07, 'sawtooth', .035, i * .085, b * (.8 + Math.random() * .6)); }
};

/* ---------- música: una pieza para el menú y otra para la partida, a elegir ---------- */
set.mm ??= 'paseillo'; set.mg ??= 'recuento'; set.mv ??= 45;
/* antes la de partida era «tertulia»: quien la tenga guardada sin haber elegido otra pasa a la nueva, una sola vez */
if (!set.mgv) { if (String(set.mg) === 'tertulia') set.mg = 'recuento'; set.mgv = 1; }
/* mm y mg son listas: con varias marcadas suena una al azar cada vez que se entra, sin repetir la anterior */
for (const k of ['mm', 'mg']) set[k] = [].concat(set[k] || []).filter(i => MUS.T[i] && !MUS.T[i].hide);
const now = {}, roll = k => { const L = set[k], P = L.length > 1 ? L.filter(i => i !== set.last?.[k]) : L; now[k] = P.length ? pick(P) : ''; if (now[k]) { set.last = { ...set.last, [k]: now[k] }; save('set', set); } };
let scene = 'menu', telon = null; const mvol = () => (set.mv / 100) ** 1.5 * .9;
const music = (s = scene, fresh) => { const k = s === 'game' ? 'mg' : 'mm'; if (s !== 'jura' && (fresh || s !== scene || !set[k].includes(now[k]))) roll(k); scene = s; if (telon) return; if (s === 'fin' || set.mute || !set.mv || document.hidden) return MUS.stop(); const id = s === 'jura' ? 'jura' : now[k]; if (!id) return MUS.stop(); if (!ac || ac.state !== 'running') return; MUS.volume(mvol()); MUS.start(id, ac); };
const wake = () => { if (!set.mute && audio()) (ac.state === 'running' ? Promise.resolve() : ac.resume()).then(() => { if (!MUS.cur) music(); }).catch(() => { }); };
['pointerup', 'keydown'].forEach(e => addEventListener(e, wake)); document.addEventListener('visibilitychange', () => document.hidden ? MUS.stop() : music());
const ALLM = Object.keys(MUS.T).filter(i => !MUS.T[i].hide);
function musicDlg() {
  const row = ([id, t]) => `<li class="${MUS.cur === id ? 'on' : ''}"><button class="pl" data-pl="${id}" aria-label="${MUS.cur === id ? 'Parar' : 'Escuchar'} ${t.n}">${MUS.cur === id ? '<i></i><i></i><i></i>' : '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>'}</button><div><b>${t.n}</b><span>${t.d}</span></div><button class="tg" data-mm="${id}" aria-pressed="${set.mm.includes(id)}">Menú</button><button class="tg" data-mg="${id}" aria-pressed="${set.mg.includes(id)}">Partida</button></li>`;
  const sc = [modal, modal.querySelector('.box')], old = modal.querySelector('.mus') && !modal.hidden, y = old && sc.map(e => e?.scrollTop || 0), fo = old && ['pl', 'mm', 'mg', 'all'].map(k => document.activeElement?.dataset?.[k] && `[data-${k}=${document.activeElement.dataset[k]}]`).find(Boolean);
  dialog('Música', `<p>Marca todas las que quieras. Si hay varias, suena una al azar cada vez que entras.</p><label class="vol">Volumen <input type="range" id="mv" min="0" max="100" value="${set.mv}"></label><div class="mal">${[['mm', 'Menú'], ['mg', 'Partida']].map(([k, n]) => `<div><b>${n}</b><span>${set[k].length > 1 ? `${set[k].length} canciones, al azar` : set[k].length ? MUS.T[set[k][0]].n : 'Sin música'}</span><button class="tg" data-all="${k}">${set[k].length === ALLM.length ? 'Ninguna' : 'Todas'}</button></div>`).join('')}</div><ul class="mus">${ALLM.map(i => row([i, MUS.T[i]])).join('')}</ul>`, [['Listo', () => { close(); const k = scene === 'game' ? 'mg' : 'mm'; if (set[k].includes(MUS.cur)) now[k] = MUS.cur; music(); }]]);
  if (fo) modal.querySelector(fo)?.focus({ preventScroll: true }); if (old) [modal, modal.querySelector('.box')].forEach((e, i) => { if (e) e.scrollTop = y[i]; });
  modal.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { const id = b.dataset.pl; if (MUS.cur === id) MUS.stop(); else { if (set.mute) { set.mute = false; save('set', set); for (const q of ['#tm', '#n11']) if ($(q)) $(q).innerHTML = ico('snd') + '<span>Sonido: sí</span>'; } if (!set.mv) { set.mv = 45; save('set', set); } const a = audio(); if (a) (a.state === 'running' ? Promise.resolve() : a.resume()).then(() => { MUS.volume(mvol()); MUS.start(id, a); if (!modal.hidden && modal.querySelector('.mus')) musicDlg(); }); return; } musicDlg(); });
  for (const k of ['mm', 'mg']) modal.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { const id = b.dataset[k]; set[k] = set[k].includes(id) ? set[k].filter(i => i !== id) : [...set[k], id]; save('set', set); musicDlg(); });
  modal.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { const k = b.dataset.all; set[k] = set[k].length === ALLM.length ? [] : [...ALLM]; save('set', set); musicDlg(); });
  $('#mv').oninput = e => { set.mv = +e.target.value; save('set', set); MUS.volume(mvol()); };
}

/* ---------- piezas ---------- */
const nm = id => (C[id] || HERO[id]).n;
/* tipo que cuenta para sinergias y etiqueta visible */
const synT = c => SYN[c.t] ? c.t : c.t2, synTs = c => c.sp ? [] : [c.t, c.t2].filter(t => SYN[t]);
const synN = (st, p, c) => Math.max(0, ...synTs(c).map(t => cnt(st, p, t))), synB = (st, p, c) => synTs(c).sort((a, b) => cnt(st, p, b) - cnt(st, p, a))[0];
const tyL = (c, big) => !c.t2 ? c.t : big ? `${c.t2} ${/^I/.test(c.t) ? 'e' : 'y'} ${c.t}` : `<span class="t2">${c.t2}<br>${c.t === 'Internacional' ? 'internac.' : c.t}</span>`;
const bold = x => x.replace(/(Corrupción|Apagón|Volcán|Ola|Primera medida|Último escándalo:?|Bloquear|Vía urgente|cárcel|[Cc]ensura(?= a)|imputa|Inmune)/g, '<b>$1</b>');
/* daño de las maniobras: el número del texto ya sale con lo que suman los esbirros como Escolapio, y resaltado */
const subeD = (x, n) => x.replace(/(salpica )?(\d+)( de daño| a tu líder)?/g, (t, a, d, b) => a || b ? `${a || ''}<b class="mas">${+d + n}</b>${b || ''}` : t), pega = c => c.sp && subeD(c.x, 0) !== c.x;
const texto = (c, n) => n && c.sp ? subeD(c.x, n) : c.x;
/* cartas cuyo efecto depende de la mesa: qué harían si se jugaran ahora */
const nInf = (n, t) => `${n} ${t}${n === 1 ? '' : 's'}`, yes = (ok, a, b) => ok ? a : b;
const perInf = s => { const n = cnt(s, view, 'Influencer'); return `<b>${n + 1} de daño</b>${n ? ` (${nInf(n, 'Influencer')} en tu mesa y este)` : ' (solo cuenta este)'}`; };
const oneInf = s => yes(cnt(s, view, 'Influencer'), '<b>obtiene +1 de Ataque</b>', 'sin mejora: no tienes otro Influencer');
const oneTer = s => yes(cnt(s, view, 'Tertuliano'), '<b>robas una carta</b>', 'no robas: no tienes otro Tertuliano');
const noSpy = s => spyable(s, view).length ? '' : 'tu rival no tiene ninguna carta que puedas copiar';
const NOW = { gayarda: perInf, escalera: oneInf, indalecio: oneTer, alan: s => yes(cnt(s, view, 'Tertuliano') || cnt(s, view, 'Influencer'), '<b>obtiene +1/+2</b>', 'sin mejora: no tienes otro Tertuliano ni Influencer'),
  toni: s => yes(s.p[view].hp < s.p[1 - view].hp, '<b>2 de daño a un enemigo aleatorio</b>', 'nada: tu líder no va por detrás en Vida'), botella: s => `<b>hasta ${2 * Math.min(MAXB, s.p[view].board.length + 1)} de Vida</b>`,
  juanma: s => yes(s.p[view].board.length, '<b>obtiene +2/+2</b>', 'sin mejora: tu mesa está vacía'), montaraz: s => yes(!s.p[view].board.length, '<b>obtiene +3/+3</b>', 'sin mejora: no estaría sola'),
  hemeroteca: s => yes(s.p[1 - view].last, `<b>copia ${s.p[1 - view].last ? nm(s.p[1 - view].last) : ''}</b>`, 'tu rival aún no ha jugado maniobras'), fontanera: noSpy, kitchen: s => s.p[1 - view].hand.length ? '' : 'tu rival no tiene cartas en la mano' };
const ESC = '<svg viewBox="0 0 100 122" preserveAspectRatio="none" aria-hidden="true"><path d="M50 1Q64 9 80 7L99 0Q94 13 96 29 101 62 86 91 72 112 50 122 28 112 14 91-1 62 4 29 6 13 1 0L20 7Q36 9 50 1Z" fill="#3a1f02"/><path d="M50 5Q64 12.5 81 10.500L94 6Q91 17 92.5 30 97 61 83 89 70 108 50 117.500Z" fill="#d98f12"/><path d="M50 5Q36 12.5 19 10.500L6 6Q9 17 7.5 30 3 61 17 89 30 108 50 117.500Z" fill="#ffd64a"/><path d="M50 5Q36 12.5 19 10.500L6 6 9 11 20 14.500Q37 16 50 9 63 16 80 14.500L91 11 94 6 81 10.500Q64 12.5 50 5Z" fill="#fff3b0"/><path d="M50 14Q64 20.5 84 18 82 25 83.5 34 86 61 75 84 65 100 50 108 35 100 25 84 14 61 16.5 34 18 25 16 18 36 20.5 50 14Z" fill="#6b3c05"/><g fill="#fff7cf" stroke="#6b3c05" stroke-width="1.4"><circle cx="11.5" cy="42" r="2.8"/><circle cx="88.5" cy="42" r="2.8"/><circle cx="16" cy="70" r="2.8"/><circle cx="84" cy="70" r="2.8"/></g></svg>';
function cardH(id, o = {}) {
  const c = C[id], co = o.co ?? c.c;
  return `<span class="card ${o.s || c.s} ${o.big ? 'big' : ''}"><span class="im" style="display:block">${o.big && OBJ.includes(id) ? entera(artS(id, o.s)) : artS(id, o.s)}</span><span class="nm">${nm(id)}</span><span class="ty">${tyL(c, o.big)}</span>${o.big && HINT[id] ? `<em class="pista">${HINT[id]}</em>` : ''}${o.big ? `${o.sil ? `<p><s>${c.x}</s></p><p><b>Censurado</b>: su texto no tiene efecto.</p>` : `<p>${c.x ? bold(texto(c, o.mas)) : 'Sin efecto.'}</p>${o.now ? `<p class="now">Ahora: ${o.now}</p>` : ''}`}` : ''}${c.bl && !o.sil ? `<span class="esc" title="Bloquear">${ESC}</span>` : ''}<i class="co ${co > c.c ? 'up' : co < c.c ? 'dn' : ''}">${co}</i>${c.sp ? '' : `<i class="at">${c.a}</i><i class="hp">${c.h}</i>`}</span>`;
}
const KW = { 'pelea con': 'los dos se infligen a la vez su Ataque.', 'un enemigo': 'un esbirro rival o su líder.', 'Corrupción': 'al llegar a la mesa desde tu mano, otro Político de tu mesa que aún pueda atacar (al azar) obtiene +1 de Ataque. Solo dura este turno.', Bloquear: 'hay que atacarle antes que a los demás.', 'Vía urgente': 'puede atacar el mismo turno en que llega, sin esperar.', Censura: 'anula el texto, las palabras clave y las mejoras de un esbirro, que vuelve a sus números de carta.', 'Último escándalo': 'se activa cuando el esbirro cae.', Aforamiento: 'aguanta el daño antes que la Vida.', Inmune: 'no recibe daño.', 'esbirro enemigo': 'uno de la mesa de tu rival. Su líder no cuenta.', 'tus esbirros': 'tus cartas que están en la mesa. No cuentan tu líder, tu mano ni tu mazo.', 'tus demás esbirros': 'tus otras cartas de la mesa. No cuentan tu líder, tu mano ni tu mazo.', 'esbirro aliado': 'una carta de tu mesa. Tu líder no cuenta.', 'esbirros aliados': 'cartas de tu mesa. Tu líder no cuenta.', maniobra: 'carta sin Ataque ni Apoyo: hace su efecto y se gasta.', Sobre: 'maniobra de coste 0 que da 1 de Oro este turno.', Imputa: 'el esbirro no puede atacar en su próximo turno.', 'Primera medida': 'se activa al llegar a la mesa desde tu mano.' };
const synG = (c, inHand) => synTs(c).map(t => {
  const n = inHand && S ? cnt(S, view, t) : 0, k = n + 1, act = n && k < 4 ? `<div class="gl syg"><b>${SYN[t][0]} ${k}/3 si la juegas</b>: ${SYN[t][k - 1]}</div>` : '';
  return act || `<div class="gl"><b>${t}, «${SYN[t][0]}»</b>. Con 2: ${SYN[t][1]} Con 3: ${SYN[t][2]}</div>`;
}).join('');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
/* rayos entre cartas del mismo tipo, del color del partido del líder */
let zap = 0;
const unlink = () => { clearInterval(zap); zap = 0; $('#links').innerHTML = ''; document.querySelectorAll('.lk').forEach(e => e.classList.remove('lk')); };
/* rayo quebrado entre dos puntos; se redibuja varias veces por segundo */
function bolt([x1, y1], [x2, y2], amp) {
  const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(4, Math.round(L / 20)), nx = -(y2 - y1) / L, ny = (x2 - x1) / L; let d = `M${x1.toFixed(1)} ${y1.toFixed(1)}`;
  for (let i = 1; i < n; i++) { const t = i / n, o = (Math.random() - .5) * amp * Math.sin(t * Math.PI) * 2; d += `L${(x1 + (x2 - x1) * t + nx * o).toFixed(1)} ${(y1 + (y2 - y1) * t + ny * o).toFixed(1)}`; }
  return d + `L${x2.toFixed(1)} ${y2.toFixed(1)}`;
}
function link(els, p, star) {
  unlink(); if (els.length < 2) return; const col = PARTY[S.p[p].hero], hand = star || !!els[0].dataset.h; document.documentElement.style.setProperty('--lk', col);
  const P = els.map(e => { e.classList.add('lk'); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * (e.dataset.h ? .06 : .42)]; }), pairs = P.slice(1).map((b, i) => [hand ? P[0] : P[i], b]);
  const paint = () => { $('#links').innerHTML = pairs.map(([a, b]) => { const m = bolt(a, b, 17), s = bolt(a, b, 26); return `<path class="gw" d="${m}"/><path class="md" d="${m}"/><path class="th" d="${s}"/><path class="co" d="${m}"/>`; }).join('') + P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${5 + Math.random() * 4}"/>`).join(''); };
  paint(); if (!calm.matches) zap = setInterval(paint, 75);
}
/* Trúm en la mano y un InMaduro enfrente: foco intermitente sobre el objetivo */
function aim(el, T) { unlink(); document.documentElement.style.setProperty('--lk', '#ff3b30'); el.classList.add('lk'); const c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .42, r.width]; }, a = c(el); $('#links').innerHTML = T.map(e => { e.classList.add('lk'); const b = c(e); return `<path class="am" d="M${a[0]} ${a[1] - 40}L${b[0]} ${b[1]}"/><circle class="tg" cx="${b[0]}" cy="${b[1]}" r="${b[2] * .5}"/>`; }).join(''); }
const mates = (st, p, c) => st.p[p].board.filter(m => (c.id ? synTs(c) : [c]).some(t => isT(m.id, t))).map(m => $('#m' + m.u)).filter(Boolean);
function linkFor(id, el) { const c = C[id]; if (S && $('#game') && c && el.dataset.h && pega(c)) { const L = suman(S, view).map(m => $('#m' + m.u)).filter(Boolean); return L.length ? link([el, ...L], view) : unlink(); } if (!S || !$('#game') || !c || !synTs(c).length) return unlink();
  if (id === 'trum' && el.dataset.h) { const T = S.p[1 - view].board.filter(m => m.id === 'inmaduro').map(m => $('#m' + m.u)).filter(Boolean); if (T.length) return aim(el, T); } if (el.dataset.h) { const L = mates(S, view, c); return L.length ? link([el, ...L], view) : unlink(); } if (el.dataset.m) { const p = S.p[0].board.some(m => m.u === +el.dataset.m) ? 0 : 1; const L = mates(S, p, c); return synTs(c).length > 1 ? link([el, ...L.filter(e => e !== el)], p, true) : link(L, p); } unlink(); }
/* por qué un esbirro de la mesa no tiene los números de su carta */
const sg_ = n => (n < 0 ? '−' : '+') + Math.abs(n), dlt = (a, h) => a && h ? `${sg_(a)}/${sg_(h)}` : a ? `${sg_(a)} de Ataque` : `${sg_(h)} de Apoyo`;
const srcN = e => e.k === 'hero' ? `«${HERO[e.id].pn}», el poder de ${HERO[e.id].n}` : e.k === 'law' ? NEWS[e.id].n : e.k === 'syn' ? `Sinergia «${SYN[e.id][0]}»` : e.k === 'perk' ? PERK[e.id][0] : nm(e.id);
function whyBox(m) {
  const c = C[m.id], L = (m.log || []).map(e => `<li><b${!e.f && ((e.a || 0) < 0 || (e.h || 0) < 0) ? ' class="ma"' : ''}>${e.f ? `${e.f} → ${e.t}` : dlt(e.a, e.h)}</b> ${srcN(e)}</li>`);
  if (m.tmp) L.push(`<li><b>+${-m.tmp} de Ataque</b> Solo este turno</li>`); if (m.tx) L.push(`<li><b class="ma">−${m.tx} de Ataque</b> Hasta el final de su turno</li>`); if (m.au) L.push(`<li><b>+1 de Ataque</b> Sinergia «${SYN.Influencer[0]}»</li>`); if (m.h < m.mh) L.push(`<li><b class="ma">−${m.mh - m.h} de Apoyo</b> Daño recibido</li>`);
  return L.length ? `<div class="gl why">Ahora <b>${m.a}/${m.h}</b>, su carta es ${c.a}/${c.h}:<ul>${L.join('')}</ul></div>` : '';
}
/* las mismas palabras cuando la carta es del rival: sus enemigos son los tuyos */
const KWR = { 'un enemigo': 'uno de tus esbirros o tu líder.', 'esbirro enemigo': 'uno de los tuyos, porque la carta es del rival. Tu líder no cuenta.', 'tus esbirros': 'los de la mesa del rival, porque la carta es suya.', 'tus demás esbirros': 'los otros de la mesa del rival, porque la carta es suya.', 'esbirro aliado': 'uno de la mesa del rival, porque la carta es suya. Su líder no cuenta.', 'esbirros aliados': 'los de la mesa del rival, porque la carta es suya. Su líder no cuenta.', 'Corrupción': KW['Corrupción'].replaceAll('tu mesa', 'su mesa').replace('tu mano', 'su mano'), 'Primera medida': 'se activa al llegar a la mesa desde su mano.' };
const gloss = (x, riv) => { const T = x.toLowerCase(), L = Object.entries(KW).map(([k, v]) => [T.indexOf(k.toLowerCase()), k, riv && KWR[k] || v]).filter(e => e[0] >= 0).sort((a, b) => a[0] - b[0]); return L.length ? `<div class="gl qs">Qué significa el texto</div>` + L.map(([, k, v]) => `<div class="gl"><b>${k[0].toUpperCase() + k.slice(1)}</b>: ${v}</div>`).join('') : ''; };
let mirado = null;
function inspect(id, el, btn, mini) {
  mirado = el?.dataset ? { ...el.dataset } : null;
  if ($('.mn.atk') && !drag?.held) return;
  const c = C[id], h = HERO[id]; insp.classList.remove('hpop'); insp.classList.toggle('mini', !!mini); linkFor(id, el);
  const bm = S && el.dataset.m && [...S.p[0].board, ...S.p[1].board].find(m => m.u === +el.dataset.m), sg = c ? synG(c, !!el.dataset.h) : '';
  if (mini) { insp.innerHTML = `<div class="gl"><b>${c.n}</b>: ${texto(c, S && el.dataset.h ? sumaD(S, view) : 0)}${S && el.dataset.h && NOW[id] ? `<br><b>Ahora</b>: ${NOW[id](S)}.` : ''}<br>Elige un objetivo marcado en rojo.${btn || ''}</div>`; insp.hidden = false; const r = $('#s0').getBoundingClientRect(); insp.style.left = Math.max(8, (innerWidth - insp.offsetWidth) / 2) + 'px'; insp.style.top = r.top + r.height / 2 - insp.offsetHeight / 2 + 'px'; return; }
  insp.innerHTML = (c ? cardH(id, { big: 1, mas: S && el.dataset.h ? sumaD(S, view) : 0, s: bm?.sd, sil: bm && bm.sil, now: S && el.dataset.h ? NOW[id]?.(S) : bm?.fug && !bm.sil ? 'ya ha gastado su fuga' : '' }) + (bm ? whyBox(bm) : '') + (bm?.pom ? '<div class="gl"><b>Pompa</b>: ignora el próximo daño que reciba.</div>' : '') + gloss(bm && bm.sil ? 'censura a' : c.x, !!S && !!el.closest?.('#b1')) + sg : `<div class="gl"><b>${h.n}</b>. ${HINT[id]}.<br><b>${h.pn}</b>: ${h.px}${S && el.closest?.('.side') && S.p[el.closest('#s1') ? 1 - view : view].imm ? `<br><b>Inmune</b>: no recibe daño hasta su próximo turno.` : ''}${S && el.closest?.('.side') ? (P => (P.eng ? '<br><b>Engorde de bellota</b>: su próximo esbirro entra con +2/+2.' : '') + (P.veto ? '<br><b>Prohibido</b>: su próxima maniobra cuesta 2 más.' : ''))(S.p[el.closest('#s1') ? 1 - view : view]) : ''}</div>${S && el.closest?.('.side') ? advBox(el.closest('#s1') ? 1 - view : view) : ''}`) + (btn || '');
  insp.hidden = false; const r = el.getBoundingClientRect(), H = insp.offsetHeight, W = innerWidth;
  let x = r.right + 14, y = r.top + r.height / 2 - H / 2;
  if (h) { x = r.left + r.width / 2 - 125; y = r.top > innerHeight / 2 ? r.top - H - 10 : r.bottom + 14; }
  else if ($('#game') && W > 1000 && el.dataset.h) { x = 12; y = innerHeight / 2 - H / 2; }
  if (x + 250 > W) x = r.left - 264; if (x < 4) { x = Math.max(6, Math.min(W - 256, r.left + r.width / 2 - 125)); y = r.top > innerHeight / 2 ? r.top - H - 16 : r.bottom + 12; }
  insp.style.left = x + 'px'; insp.style.top = Math.max(6, Math.min(innerHeight - H - 6, y)) + 'px';
}
const unspect = () => { insp.hidden = true; mirado = null; unlink(); if (!sel) nofc(); };
/* ---------- previsión: se juega la acción en una copia de la partida y se enseña lo que le pasaría a cada uno ---------- */
const nofc = () => { $('#fc').innerHTML = ''; };
function result(A) {
  let runs = 1, out = null;
  for (let i = 0; i < runs; i++) {
    const c = snap(S), mr = Math.random, R = {}; c.live = 1; c.ev = []; let used = 0; Math.random = () => { used = 1; return mr(); };
    try { act(c, A); } finally { Math.random = mr; }
    if (used) runs = 10; // con azar solo se enseña lo que sale siempre igual
    const D = r => c.ev.reduce((n, e) => n + (e.t === 'dmg' && e.r === r ? e.n : 0), 0);
    for (const p of [0, 1]) {
      const P = S.p[p], Q = c.p[p], h = 'h' + p, d = D(h), L = [];
      if (Q.hp <= 0) L.push('†'); if (d) L.push('−' + d); if (Q.hp + d > P.hp + (P.arm - Q.arm > 0 ? P.arm - Q.arm : 0)) L.push('+' + (Q.hp + d - P.hp) + ' Vida'); if (Q.arm > P.arm) L.push('+' + (Q.arm - P.arm) + ' Aforamiento'); if (P.imm && A.g === h || Q.imm && !P.imm) L.push('Inmune'); if (L.length) R[h] = L.join(' ');
      for (const m of P.board) {
        const r = ref(m), n = mOf(c, r), k = D(r), T = [], die = c.ev.some(e => e.t === 'die' && e.u === m.u);
        if (c.ev.some(e => e.t === 'raid' && e.u === m.u)) T.push('Capturado'); else if (die) T.push('†' + (k ? ' −' + k : ''));
        else if (!n) T.push('A la mano'); else if (n.id !== m.id) T.push(nm(n.id) + ' ' + n.a + '/' + n.h);
        else { if (own(c, n) !== p) T.push('Fichado'); if (n.sil && !m.sil) T.push('Censurado'); else if (m.sil && c.ev.some(e => e.t === 'fx' && e.r === r && e.x === 'Ya estaba censurado')) T.push('Ya censurado'); if (n.fz && !m.fz) T.push('Imputado'); if (m.pom && !n.pom && !n.sil) T.push('Pompa'); if (n.fug && !m.fug) T.push('Se fuga'); else if (k) T.push('−' + k); if (n.a !== m.a || n.mh !== m.mh || n.h !== m.h - k) T.push(n.a + '/' + n.h); }
        if (T.length) R[r] = T.join(' ');
      }
    }
    if (!out) out = R; else for (const r in out) if (out[r] !== R[r]) delete out[r];
  }
  return out;
}
const actOf = (s, g) => s.k === 'hand' ? { t: 'play', u: s.u, g } : s.k === 'min' ? { t: 'atk', u: s.u, g } : { t: 'pow', g };
function foresee(s, over) {
  if (!s || s.no || !myTurn()) return nofc(); let R = {};
  if (!s.g.length) R = result(actOf(s)); else if (over && s.g.includes(over)) R = result(actOf(s, over)); else for (const g of s.g) { const x = result(actOf(s, g))[g]; if (x) R[g] = x; }
  $('#fc').innerHTML = Object.entries(R).map(([r, x]) => { const e = $('#' + r); if (!e) return ''; const b = e.getBoundingClientRect(), bad = /[†−]/.test(x), good = /^\+/.test(x); return `<span class="${bad ? 'bad' : good ? 'good' : ''} ${x.length > 6 ? 'lg' : ''}" style="max-width:${b.width + 8}px;left:${b.left + b.width / 2}px;top:${b.top + b.height * .44}px">${x.replace('†', hic('skull'))}</span>`; }).join('');
}
let fcO = null; const hoverT = el => { const r = el?.closest?.('[data-r]')?.dataset.r || null, k = sel && r && sel.g.includes(r) ? r : null; if (k !== fcO) { fcO = k; foresee(sel, k); } };
const IC = { flag: 'M5 21V4M5 4h13l-3 4.5 3 4.5H5', redo: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5', note: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', log: 'M4 6h2M10 6h10M4 12h2M10 12h10M4 18h2M10 18h10', snd: 'M4 9v6h4l5 4V5L8 9zM16 9q3 3 0 6M18 6q6 6 0 12', mute: 'M4 9v6h4l5 4V5L8 9zM16 9l6 6M22 9l-6 6', x: 'M5 5l14 14M19 5L5 19', ff: 'M3 6l8 6-8 6zM12 6l8 6-8 6z' };
const ico = (k, d = IC[k]) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

/* ---------- hemiciclo: 350 escaños según la diferencia de Vida ---------- */
const DOTS = (() => { const R = [...Array(8)].map((_, i) => 42 + i * 8.6), T = R.reduce((a, b) => a + b), n = R.map(r => Math.round(SEATS * r / T)); n[7] += SEATS - n.reduce((a, b) => a + b); return R.flatMap((r, k) => [...Array(n[k])].map((_, i) => [i / (n[k] - 1), r])).sort((a, b) => a[0] - b[0] || a[1] - b[1]); })();
const hemiSvg = id => `<svg id="${id}" class="hemi" viewBox="0 0 214 110" role="img">${DOTS.map(([t, r]) => `<circle cx="${(107 - Math.cos(t * Math.PI) * r).toFixed(1)}" cy="${(106 - Math.sin(t * Math.PI) * r).toFixed(1)}" r="3.1"/>`).join('')}<text x="107" y="106" text-anchor="middle"></text></svg>`;
/* duelo del mismo bando: quien es de otro partido lleva su color (Nox verde, Restar rosa, Pudimos lila) para no confundirse */
const TONO = { mariscal: 'pV', yoli: 'pR', ione: 'pM', tabernero: 'pM' }, CLARO = { D: '#9fd2f5', I: '#ffb3a6', pM: '#e0c8f7', pV: '#b5e39b', pR: '#ffb0d8' };
const lados = (a, b) => [a, b].map(h => HERO[a].s === HERO[b].s && TONO[h] || HERO[h].s);
function fillHemi(el, a, [sa, sb]) {
  const c = el.children, cb = sa === sb ? CLARO[sb] : `var(--${sb})`; for (let i = 0; i < SEATS; i++) c[i].style.fill = i < a ? `var(--${sa})` : cb;
  el.querySelector('text').textContent = el.id === 'hf' ? Math.max(a, SEATS - a) : `${a}-${SEATS - a}`; el.setAttribute('aria-label', `${a} escaños a ${SEATS - a}`);
}
const nextVote = r => Math.ceil((r + 1) / 3) * 3;
function congress() {
  const a = S.p[view], b = S.p[1 - view], r = nextVote(S.round), w = a.hp === b.hp ? 'Vais empatados: se decidiría a suertes.' : `Ahora mismo elegiría ${a.hp > b.hp ? HERO[a.hero].n : HERO[b.hero].n}.`;
  const sa = seats(S, view);
  dialog('El Congreso', `<p>${HERO[a.hero].n}: <b>${sa}</b> escaños. ${HERO[b.hero].n}: <b>${SEATS - sa}</b>.</p><dl><dt>Qué mide</dt><dd>La diferencia de Vida entre los líderes. Con la misma Vida hay 175 a 175, y cada punto de ventaja vale 3 escaños.</dd><dt>Votación</dt><dd>En las rondas 3, 6, 9… quien tenga más escaños elige la ley. Próxima: ronda ${r}. ${w}</dd><dt>Premio</dt><dd>La primera vez que empieces tu turno con ${MAJ} escaños o más (12 de Vida de ventaja), recibes la carta Real Decreto: ${C.decreto.x} ${S.dec ? `Contra el jefe final, solo desde la ronda ${S.dec}, y vale para los dos. ` : ''}${a.pres ? 'Ya lo has recibido.' : ''}</dd></dl>`, [['Vale', close]]);
}
/* ---------- sinergias ---------- */
const PLU = { 'Político': 'Políticos', 'Tertuliano': 'Tertulianos', 'Medio': 'Medios', 'Influencer': 'Influencers', 'Internacional': 'Internac<span>ionales</span>' };
function synH(st, p) { return TYPES.map(t => [t, cnt(st, p, t)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<button data-syn="${t}" class="${n > 2 ? 'x3' : n > 1 ? 'x2' : ''}" aria-label="${PLU[t].replace(/<.?span>/g, '')}, ${n} de 3. Sinergia «${SYN[t][0]}»">${PLU[t]} ${Math.min(3, n)}/${n > 1 ? 3 : 2}</button>`).join(''); }
/* con jugador: ordena por progreso y resalta en amarillo lo que ya tiene activo; sin él (ayuda), lista neutra */
const synInfo = (p, focus) => `<div class="syl">${TYPES.map(t => [t, p === undefined ? -1 : cnt(S, p, t)]).sort((a, b) => (b[0] === focus) - (a[0] === focus) || b[1] - a[1]).map(([t, n]) => {
  const line = k => `<p class="${n >= k ? 'got' : n > 0 && n === k - 1 ? 'nxt' : ''}"><b>Con ${k}:</b> ${SYN[t][k - 1]}${n >= k ? ' <em>Activo</em>' : n > 0 && n === k - 1 ? ' <em>Falta 1</em>' : ''}</p>`;
  return `<section class="${n > 1 ? 'on' : n === 0 ? 'off' : ''}"><h3>${SYN[t][0]}${n >= 0 ? ` <span>${n}/3</span>` : ''}</h3><small>${t === 'Medio' ? 'Medios' : t === 'Internacional' ? 'Internacionales' : t + 's'}</small><div>${line(2)}${line(3)}</div></section>`; }).join('')}</div>`;

/* ---------- tablero ---------- */
function layout() { const g = $('#game'); if (!g) return; const W = g.clientWidth, H = g.clientHeight - (W <= 560 ? 42 + 48 : 0), f = W <= 560 ? 7.94 : 7.82, mide = q => Math.max(46, Math.min((W - 22) / 5.45, (H - 34 - q) / f, 150)), /* las sinergias, al lado del líder si caben; si no, en fila junto a él */ fila = W <= 700 || W / 2 - 2.46 * mide(0) < 150, q = fila ? 50 : 0, u = mide(q), root = document.documentElement; root.style.setProperty('--u', u + 'px'); root.style.setProperty('--hw', Math.min(u * 1.45, u + Math.max(0, H - 34 - q - f * u) * .5) + 'px'); g.classList.toggle('sm', u < 84); g.classList.toggle('fila', fila); if (S) hand(S); }
function shell() {
  app.innerHTML = `<div id="game"><div class="rmano" id="hc${1 - view}" aria-hidden="true"></div><div class="side" id="s1"></div><div class="bd" id="b1"></div><div class="mid"><button class="news" id="news"></button><button class="poll" id="poll" aria-label="Ver el Congreso">${hemiSvg('hm')}</button><button class="btn end" id="end">Fin de turno</button></div><div class="bd" id="b0"></div><div style="width:100%"><div class="side" id="s0"></div><div class="hand" id="hand"></div></div><div class="strip" id="strip"></div><div class="tools"><button id="td" aria-label="Menú" aria-expanded="false" aria-controls="tl"><svg width="24" height="24" viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="5" r="2.3"/><circle cx="12" cy="12" r="2.3"/><circle cx="12" cy="19" r="2.3"/></svg></button><div id="tl" hidden>${[['th', 'log', 'Historial'], ['tn', 'note', 'Música'], ['tm', set.mute ? 'mute' : 'snd', set.mute ? 'Sonido: no' : 'Sonido: sí'], ['tf', 'ff', set.fast ? 'Rápido: sí' : 'Rápido: no'], ...(M.camp ? [] : [['tr', 'redo', 'Revancha']]), ...(M.net ? [] : [['tg', 'flag', 'Rendirse']]), ['tx', M.net ? 'flag' : 'x', M.net ? 'Rendirse' : 'Salir']].map(([i, k, t]) => `<button id="${i}">${ico(k)}<span>${t}</span></button>`).join('')}</div></div></div>`;
  const tl = $('#tl'), td = $('#td'), tog = v => { tl.hidden = v ?? !tl.hidden; td.setAttribute('aria-expanded', !tl.hidden); if (!tl.hidden) tl.querySelector('button').focus({ preventScroll: true }); };
  td.onclick = e => { e.stopPropagation(); tog(); }; $('#game').addEventListener('pointerdown', e => { if (!tl.hidden && !e.target.closest('.tools')) tog(true); }, true); tl.onkeydown = e => { if (e.key === 'Escape') { tog(true); td.focus(); } };
  const go = (id, f) => { if ($(id)) $(id).onclick = () => { tog(true); f(); }; }, lab = (id, k, t) => { $(id).innerHTML = ico(k) + `<span>${t}</span>`; };
  $('#end').onclick = () => myTurn() && doAct({ t: 'end' });
  go('#th', history_); go('#tn', musicDlg);
  $('#tm').onclick = () => { set.mute = !set.mute; save('set', set); lab('#tm', set.mute ? 'mute' : 'snd', set.mute ? 'Sonido: no' : 'Sonido: sí'); set.mute ? MUS.stop() : wake(); };
  $('#tf').onclick = () => { set.fast = !set.fast; save('set', set); lab('#tf', 'ff', set.fast ? 'Rápido: sí' : 'Rápido: no'); };
  const again = () => otraVez(); if (M.net) $('#tr').hidden = true;
  go('#tr', () => dialog('¿Revancha?', `<p>Esta partida se pierde y empieza otra: ${HERO[M.a.hero].n} contra ${HERO[M.b.hero].n}.</p>`, [['Empezar otra', again], ['Seguir con esta', close]]));
  if (!M.net) go('#tg', () => mano ? tip($('#td'), 'La partida aún no ha empezado') : S.over ? 0 : dialog('¿Te rindes?', `<p>Pierdes la partida y no se guarda.${M.camp ? ' Podrás repetir el combate.' : ''}</p>`, [['Rendirse', rinde], ['Seguir jugando', close]]));
  go('#tx', () => M.net ? dialog('¿Te rindes?', '<p>Pierdes la partida y gana tu rival.</p>', [['Rendirse', () => { close(); if (mano || !RED.di({ t: 'rinde' })) menu(); }], ['Seguir jugando', close]]) : dialog('¿Abandonas el hemiciclo?', `<p>${mano ? 'La partida aún no ha empezado, así que no se guarda.' : M.prueba ? 'Las pruebas no se guardan.' : 'Si sales, la partida queda guardada y podrás seguir desde la portada.'}${M.net || M.camp || mano ? '' : ' Si pides la revancha, esta se pierde y empiezas otra con los mismos líderes.'}</p>`, [['Salir', menu], ...(M.net || M.camp || !M.a ? [] : [['Revancha', again]]), ['Seguir jugando', close]]));
  $('#poll').onclick = congress; $('#news').onclick = () => S.news ? dialog(NEWS[S.news].n + (S.x2 ? ' ×2' : ''), `<p><b>${leyX(S.news, S.x2)}</b>${S.x2 ? ' Efecto doble, por «Se compran votos».' : ''} Vale para los dos hasta la votación de la ronda ${nextVote(S.round)}.</p>${NEWS[S.news].r ? `<p>En la vida real: ${NEWS[S.news].r}</p>` : ''}`, [['Vale', close]]) : congress();
  layout();
}
const myTurn = () => S && !busy && !S.over && !S.vote && S.act === view && !(M.ai && S.act === 1);
/* dorso de las cartas: siempre con el color y el nombre del partido del líder, sea cual sea el rival */
const PARTIDO = { pedro: ['dI', 'PSAE'], yoli: ['dR', 'Restar'], ione: ['dM', 'Pudimos'], tabernero: ['dM', 'Pudimos'], mariscal: ['dV', 'Nox'], mariano: ['dD', 'PAPE'], rojas: ['dD', 'PAPE'], canas: ['dD', 'PAPE'] };
const dorso = (p, c = 'back') => { const h = S.p[p].hero, [k, n] = PARTIDO[HERO[h].ba ? base(h) : h]; return `class="${c} ${k}" data-p="${n}"`; };
/* mano del rival: en PC asoma en abanico por arriba; en el móvil, una fila entera bajo los botones */
function dorsos(n, el, p) {
  if (el.children.length === n) return; const m = (n - 1) / 2;
  el.innerHTML = Array.from({ length: n }, (_, i) => `<i ${dorso(p)} style="--k:${i - m};--k2:${(i - m) ** 2};--n:${Math.max(1, n - 1)}"></i>`).join('');
}
function side(st, p, el) {
  const P = st.p[p], h = HERO[P.hero], co = lados(P.hero, st.p[1 - p].hero)[0], me = p === view, go = me && myTurn() && canPow(st, p);
  el.innerHTML = `<div class="meta l">${me ? `<strong>${P.gold}/${P.maxg}</strong>Oro<div class="coins">${Array.from({ length: P.maxg }, (_, i) => `<i class="${i < P.gold ? 'on' : ''}"></i>`).join('')}</div>` : `<strong class="${P.hand.length >= MAXH ? 'full' : ''}">${P.hand.length}/${MAXH}</strong>en mano`}</div>
  <div class="ld ${co} ${P.imm ? 'imm' : ''} ${P.pres ? 'pres' : ''}" id="h${p}" data-r="h${p}" data-insp="${P.hero}"><div class="im">${artS(P.hero, co)}</div>${P.imm ? `<i class="cup" style="--d:-${Math.round(performance.now() % 3200)}ms"></i><em class="inm">Inmune</em>` : ''}<b>${P.hp}</b>${P.arm ? `<u>${P.arm}</u>` : ''}${adv(p).length ? '<em class="vt" title="Tiene ventajas de campaña">★</em>' : ''}</div>
  <button class="pw ${co} ${go ? 'go' : ''}" ${P.pu || st.news === 'apagon' ? 'data-off' : ''} ${me ? 'data-pow' : ''} data-insp="${P.hero}"><s>${powCost(st, p)}</s>${h.pn}</button>
  <div ${dorso(p, 'deck')} id="dk${p}" aria-hidden="true">${'<i></i>'.repeat(Math.min(3, Math.ceil(P.deck.length / 8)))}</div><div class="meta"><strong>${P.deck.length}</strong>${P.deck.length ? 'en mazo' : `<span class="full">Desgaste ${P.fat + 1}</span>`}<br>${me ? `<span class="mh ${P.hand.length >= MAXH ? 'full' : ''}">Mano ${P.hand.length}/${MAXH}</span>` : 'Oro ' + P.maxg}</div><div class="syn">${synH(st, p)}</div>`;
}
const CAND = '<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M11 21v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#14171b" stroke-width="9"/><path d="M11 21v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#cfd6dc" stroke-width="4.5"/><rect x="3" y="18" width="34" height="24" rx="5" fill="#f0b92b" stroke="#14171b" stroke-width="2.5"/></svg>';
function minion(st, m, p) {
  const c = C[m.id], go = p === view && myTurn() && canAtk(m), nw = !seen.has(m.u), stt = m.jail || p !== st.act || st.over ? '' : m.fz ? 'Imputado' : m.at ? 'Ya atacó' : m.a < 1 ? '' : m.zz && !m.di && !m.ad ? 'Espera' : 'Listo'; seen.add(m.u);
  return `<div class="mn ${m.sd || c.s} ${m.bl ? 'bl' : ''} ${stt === 'Espera' ? 'zz' : ''} ${stt === 'Ya atacó' ? 'atd' : ''} ${m.fz ? 'fz' : ''} ${m.jail ? 'preso' : ''} ${m.pom ? 'pom' : ''} ${go ? 'go' : ''} ${nw ? 'new' : ''}" id="m${m.u}" data-r="m${m.u}" data-m="${m.u}" data-insp="${m.id}" tabindex="0" role="button" aria-label="${c.n}${m.bl ? ', bloquea' : ''}${m.pom ? ', con pompa' : ''}, ${m.a} de ataque, ${m.h} de apoyo${m.jail ? `, en la cárcel, sale en ${m.jail} ${m.jail > 1 ? 'turnos' : 'turno'}` : stt ? ', ' + stt : ''}">${m.bl ? `<div class="esc ${st.news === 'eclipse' ? 'off' : ''}">${ESC}</div>` : ''}<div class="im">${artS(m.id, m.sd)}${m.jail ? '<div class="rejas"></div>' : ''}<span${/\S{11}|.{22}/.test(nm(m.id)) ? ' class="lw"' : ''}>${nm(m.id)}</span></div><b class="nom">${nm(m.id)}</b>${m.jail ? `<div class="tag">Cárcel</div><div class="cand">${CAND}<b>${m.jail}</b></div>` : m.fz && !stt ? '<div class="tag">Imputado</div>' : stt ? `<div class="tag ${stt === 'Listo' ? 'rdy' : ''}">${stt}</div>` : ''}${m.sil ? '<div class="tag two">Censurado</div>' : ''}${!m.jail && synN(st, p, c) > 1 ? `<em class="pip" title="${SYN[synB(st, p, c)][0]}">${Math.min(3, synN(st, p, c))}</em>` : ''}<i class="at ${m.a > c.a ? 'up' : ''}">${m.a}</i><i class="hp ${m.h < m.mh ? 'hurt' : m.h > c.h ? 'up' : ''}">${m.h}</i></div>`;
}
function hand(st) {
  const el = $('#hand'); if (!el) return; const P = st.p[view], n = P.hand.length, u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hw'));
  const ov = n > 1 ? Math.min(u * .1, (el.clientWidth - 26 - u) / (n - 1) - u) : 0; el.style.setProperty('--ov', ov + 'px');
  el.innerHTML = P.hand.map((h, i) => `<button class="hc ${myTurn() && canPlay(st, view, h) ? 'go' : ''}" data-h="${h.u}" data-insp="${h.id}" style="transform:rotate(${(i - (n - 1) / 2) * 2}deg) translateY(${Math.abs(i - (n - 1) / 2) * 3}px)" aria-label="${C[h.id].n}, cuesta ${cost(st, view, h)}">${cardH(h.id, { co: cost(st, view, h) })}</button>`).join('');
}
let shown = null;
function render(st = S) {
  shown = st; unlink();
  if (!$('#game')) return; const o = 1 - view;
  dorsos(st.p[o].hand.length, $('.rmano'), o); side(st, o, $('#s1')); side(st, view, $('#s0'));
  $('#b1').innerHTML = st.p[o].board.map(m => minion(st, m, o)).join(''); $('#b0').innerHTML = st.p[view].board.map(m => minion(st, m, view)).join('');
  hand(st);
  $('#news').innerHTML = st.news ? `<b>${st.x2 ? '<i>×2</i> ' : ''}${NEWS[st.news].n}</b><span>${leyX(st.news, st.x2)}</span>` : `<b>Ronda ${st.round}</b><span>Votación en la ronda ${nextVote(st.round)}</span>`;
  fillHemi($('#hm'), seats(st, view), lados(st.p[view].hero, st.p[o].hero));
  revisa(); strip(); mark(); live(); if (sel) foresee(sel); pintaMira();
}
/* los mandos miran la partida ya resuelta, aunque lo que se ve vaya unos pasos por detrás */
function live() {
  if (!S || !$('#game')) return; const e = $('#end'), mt = !!myTurn(), P = S.p[view];
  e.disabled = !mt; const tx = mt || !M.ai ? 'Fin de turno' : 'Turno rival'; if (e.textContent !== tx) e.textContent = tx; e.classList.toggle('done', mt && !legal(S).length);
  const wt = new Set(Q.map(b => b.A?.t === 'atk' ? b.A.u : 0));
  $('#b0').querySelectorAll('.mn').forEach(x => {
    const m = P.board.find(m => m.u === +x.dataset.m), t = x.querySelector('.tag:not(.two)'), go = mt && !!m && canAtk(m); x.classList.toggle('go', go);
    if (wt.has(+x.dataset.m)) { if (t) { t.textContent = 'En cola'; t.className = 'tag wt'; } } else if (t?.classList.contains('rdy') && !go && mt) t.remove();
  });
  $('#hand').querySelectorAll('.hc').forEach(x => { const h = P.hand.find(h => h.u === +x.dataset.h); x.classList.toggle('go', mt && !!h && canPlay(S, view, h)); x.classList.toggle('q', !h); });
  const w = $('#s0 [data-pow]'); if (w) { w.classList.toggle('go', mt && canPow(S, view)); if (P.pu) w.setAttribute('data-off', ''); }
  if (mt) { const g = $('#s0 .meta.l strong'); if (g) g.textContent = `${P.gold}/${P.maxg}`; $('#s0').querySelectorAll('.coins i').forEach((c, i) => c.classList.toggle('on', i < P.gold)); }
}
function mark() {
  nofc(); fcO = null;
  document.querySelectorAll('.ok,.sel,.drop,.suma').forEach(e => e.classList.remove('ok', 'sel', 'drop', 'suma')); if (!sel) { if (!drag) { arrow(); document.querySelectorAll('.apunta').forEach(e => e.classList.remove('apunta')); } return; }
  const e = sel.k === 'hand' ? $(`[data-h="${sel.u}"]`) : sel.k === 'min' ? $('#m' + sel.u) : $('[data-pow]'); e && e.classList.add('sel');
  sel.g.forEach(r => $('#' + r)?.classList.add('ok')); if (sel.k === 'hand' && !sel.g.length) $('#b0').classList.add('drop');
  const c = sel.k === 'hand' && C[S.p[view].hand.find(h => h.u === sel.u)?.id]; if (c && pega(c)) suman(S, view).forEach(m => $('#m' + m.u)?.classList.add('suma'));
}

/* ---------- historial: quién actúa, sobre quién y qué le pasa a cada uno ---------- */
const who = p => p === 0 ? 'Tú' : 'Rival';
function record(evs, p0) {
  if (M.log?.some(x => !x.fx)) M.log = []; const L = M.log ??= [], N = M.names ??= {}, note = s => s.p.forEach((P, i) => P.board.forEach(m => { N[m.u] = [m.id, i]; }));
  let cur = null, act = p0; const add = (k, id, p = act, src = null) => { cur = { r: evs.rd || S.round, p, k, id, src, fx: [], dr: [], nt: [] }; L.push(cur); };
  /* cada reacción (Escándalo, efecto de fin de turno) va en su propio paso, colgando de la jugada que la provoca */
  const sub = (k, id, p) => { if (!L.length || !cur) add('end', S.p[act].hero); const par = L.at(-1); (par.sub ??= []).push(cur = { r: par.r, p, k, id, src: null, fx: [], dr: [], nt: [] }); };
  const at = r => { if (!cur) add('end', S.p[act].hero); let f = cur.fx.find(x => x.r === r); if (!f) { const h = r[0] === 'h', n = N[r.slice(1)]; f = { r, id: h ? S.p[+r[1]].hero : n ? n[0] : null, p: h ? +r[1] : n ? n[1] : act, n: 0, x: [], dead: 0 }; if (!f.id) return f; cur.fx.push(f); } return f; };
  for (const e of evs) {
    if (e.t === 'sync') { note(e.s); if (cur && cur.k === 'play' && !cur.src && !C[cur.id].sp) { const m = e.s.p[cur.p].board.find(m => m.id === cur.id && !evs.ids[m.u]); if (m) cur.src = 'm' + m.u; } }
    else if (e.t === 'azar') { add('play', e.id); if (e.g) at(e.g); }
    else if (e.t === 'cast') { act = e.p; add('play', e.id); if (e.g) at(e.g); }
    else if (e.t === 'atk') { add('atk', evs.ids[e.u] || S.p[act].hero, act, 'm' + e.u); at(e.g); }
    else if (e.t === 'pow') { act = e.p; add('pow', S.p[e.p].hero, e.p); }
    else if (e.t === 'news') { add('law', e.id, e.p); cur.x2 = e.x2; }
    else if (e.t === 'turn') { act = e.p; add('turn', S.p[e.p].hero, e.p); cur.r = S.round; }
    else if (e.t === 'dmg') at(e.r).n -= e.n;
    else if (e.t === 'heal') at(e.r).n += e.n;
    else if (e.t === 'die') at('m' + e.u).dead = 1;
    else if (e.t === 'draw') { if (!cur || e.deck && ['turn', 'end'].includes(cur.k)) continue; if (e.deck) (cur.rb ??= [0, 0])[e.p]++; else cur.dr.push([e.p, e.id]); }
    else if (e.t === 'scandal') sub('sc', e.id, e.p);
    else if (e.t === 'src') sub(e.syn ? 'syn' : 'eff', e.id || e.syn, e.p);
    else if (e.t === 'maj') cur?.nt.push(`${HERO[S.p[e.p].hero].n} llega a 210 escaños y recibe un Real Decreto`);
    else if (e.t === 'raid') at('m' + e.u).x.push('Capturado');
    else if (e.t === 'fat') at('h' + e.p).x.push('Desgaste');
    else if (e.t === 'desalojo') at(e.r).x.push('Desalojado');
    else if (e.t === 'fx') at(e.r).x.push(e.x);
  }
  if (L.length > 240) L.splice(0, L.length - 240);
}
/* ejecuta una acción, la anota y devuelve los sucesos para animarlos */
function step(fn) { const p = S.act, rd = S.round, ids = {}; M.names ??= {}; S.p.forEach((P, i) => P.board.forEach(m => { ids[m.u] = m.id; M.names[m.u] = [m.id, i]; })); S.live = 1; S.ev = []; fn(); const e = S.ev; S.ev = []; e.ids = ids; e.rd = rd; record(e, p); e.last = M.log.at(-1); return e; }
const pcol = p => p === 0 ? 'me' : 'op';
const HI = { sc: 'M12 3l10 18H2zM12 10v5M12 18v.5', eff: 'M12 3v9l6 3M12 21a9 9 0 1 1 9-9', atk: 'M5 5l13 13M18 5L5 18M3 15l5 5M20 15l-5 5', skull: 'M6 16q-3-3-3-7 0-7 9-7t9 7q0 4-3 7v5H6zM8.5 10.5v1M15.5 10.5v1M10 21v-3M14 21v-3', play: 'M7 3h10v18H7zM10 7h4', pow: 'M13 2L5 14h6l-1 8 9-13h-6z', turn: 'M12 3v9l6 3M12 21a9 9 0 1 1 9-9', law: 'M4 20h16M6 16h12L12 4z' };
const hic = (k, c = '') => `<svg class="hic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${HI[k] || HI.turn}"/></svg>`;
/* una ficha del historial: retrato, golpe o cura encima, calavera si cae y etiquetas de estado */
const tile = (id, f, cap) => `<figure class="ht2 ${f?.dead ? 'dd' : ''}" data-info="${id}" tabindex="0"><div class="hi2">${art(id)}${f?.dead ? hic('skull', 'sk') : ''}${f?.n ? `<b class="${f.n < 0 ? 'neg' : 'pos'}">${f.n > 0 ? '+' : ''}${f.n}</b>` : ''}</div><figcaption>${cap || nm(id)}${f ? f.x.map(x => `<em>${x}</em>`).join('') : ''}</figcaption></figure>`;
const VERB = { play: 'juega', atk: 'ataca', pow: 'usa su poder', turn: 'empieza turno', end: 'fin de turno', law: 'aprueba una ley' };
function entry(x) {
  if (x.k === 'law') return `<div class="hrow"><div class="hlaw"><b>${NEWS[x.id].n}${x.x2 ? ' ×2' : ''}</b>${leyX(x.id, x.x2)}</div></div>`;
  const me = x.src && x.fx.find(f => f.r === x.src), T = x.fx.filter(f => f !== me), dr = x.dr.filter(d => !d[2]).map(([p, id]) => { const own = p === 0; return `<figure class="ht2" ${own ? `data-info="${id}" tabindex="0"` : ''}><div class="hi2">${own ? art(id) : `<span ${dorso(p)}></span>`}</div><figcaption>${own ? nm(id) : 'Carta'}<em>${own ? 'Recibes' : `${who(p)} recibe`}</em></figcaption></figure>`; }).join('');
  const bare = x.k === 'turn' || x.k === 'end', subs = (x.sub || []).filter(s => busyTurn(s)).map(s => `<div class="hsub">${entry(s)}</div>`).join('');
  if (bare && !busyTurn({ ...x, sub: null })) return `<div class="hrow"><div class="hk">${hic('turn')}<span>${x.k === 'turn' ? 'Inicio de turno' : 'Fin de turno'}</span></div></div>${subs}`;
  const say = x.k === 'syn' ? SYN[x.id].slice(1).join(' ') : x.k === 'pow' ? HERO[x.id].px : ['play', 'sc', 'eff'].includes(x.k) ? C[x.id].x : '';
  if (x.k === 'syn') return `<div class="hrow"><div class="hk wide">${hic('pow')}<span>${SYN[x.id][0]}</span></div><div class="htg">${T.filter(f => f.n).map(f => tile(f.id, { ...f, x: [] })).join('')}</div></div><p class="htx">${bold(say)}</p>`;
  return `<div class="hrow">${bare ? `<div class="hk">${hic('turn')}<span>${x.k === 'turn' ? 'Inicio de turno' : 'Fin de turno'}</span></div>` : tile(x.id, me)}${bare ? '' : `<div class="hk">${hic(x.k)}<span>${x.k === 'pow' ? HERO[x.id].pn : { play: T.length || dr ? 'Juega' : 'Entra en juego', atk: 'Ataca', sc: 'Último escándalo', eff: 'Fin de turno' }[x.k]}</span></div>`}<div class="htg">${T.map(f => tile(f.id, f)).join('')}${dr}</div></div>${say ? `<p class="htx">${bold(say)}</p>` : ''}${notes(x).length ? `<p class="hnt">${notes(x).join('. ')}.</p>` : ''}${subs}`;
}
const notes = x => [...(x.rb || []).map((n, p) => n ? `${p === 0 ? 'Robas' : who(p) + ' roba'} ${n} carta${n > 1 ? 's' : ''}` : '').filter(Boolean), ...x.nt];
const busyTurn = x => x.fx.length || x.dr.some(d => !d[2]) || x.rb || x.nt.length || (x.sub || []).some(busyTurn);
const anyDead = x => x.fx.some(f => f.dead) || (x.sub || []).some(anyDead);
/* ficha de cualquier carta del historial: al pasar el ratón, al tocarla o con el teclado */
function info(el) { if (!el) return unspect(); inspect(el.dataset.info, el); unlink(); }
/* los que ya enseñan su ficha al entrar (mazo, historial) se quedan fuera: pasar por el nombre, que es otro elemento, la cerraba */
modal.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !e.target.closest('[data-dl],[data-l]')) info(e.target.closest('[data-info]')); });
modal.addEventListener('click', e => { if (modal.querySelector('.hist')) info(e.target.closest('[data-info]')); });
modal.addEventListener('focusin', e => { const el = e.target.closest('[data-info]'); if (el && el.matches(':focus-visible')) info(el); });
/* en táctil, mantener pulsado también la enseña, sin esperar a soltar */
const HOLD = 350; let holdI = 0; const noHold = () => clearTimeout(holdI);
modal.addEventListener('pointerdown', e => { noHold(); const el = e.target.closest('[data-info]'); if (el && e.pointerType !== 'mouse') holdI = setTimeout(() => el.isConnected && info(el), HOLD); });
for (const t of ['pointerup', 'pointercancel']) modal.addEventListener(t, noHold);
modal.addEventListener('scroll', () => { noHold(); unspect(); }, true);

/* al señalar una jugada de la tira (o mantenerla pulsada en táctil): la carta con su texto y, al lado, lo que pasó */
function played(x, b) {
  unspect(); const c = x.k !== 'law' && C[x.id]; insp.classList.remove('mini'); insp.classList.add('hpop');
  insp.innerHTML = `${c ? cardH(x.id, { big: 1 }) : ''}<div class="hcol"><div class="hbox ${pcol(x.p)}"><h3>${who(x.p)}</h3>${entry(x)}</div>${c ? gloss(c.x, x.p !== view) : ''}</div>`; insp.hidden = false;
  const r = b.getBoundingClientRect(); if (innerWidth < 1000) { insp.style.left = '8px'; insp.style.top = Math.max(6, Math.min(innerHeight - insp.offsetHeight - 6, r.bottom + 8)) + 'px'; return; } insp.style.left = r.right + 12 + 'px'; insp.style.top = Math.max(6, Math.min(innerHeight - insp.offsetHeight - 6, r.top - 20)) + 'px';
}
/* la tira se redibuja con cada jugada: al levantar el dedo se cierra la ficha aunque su botón ya no exista */
let soltada = -1e4;
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, e => { if (e.pointerType !== 'mouse' && !insp.hidden && insp.classList.contains('hpop')) { soltada = performance.now(); unspect(); } }, true);
function strip() {
  const el = $('#strip'); if (!el) return; const A = M.log || [], z = cur?.last ? A.lastIndexOf(cur.last) + 1 : A.length, L = A.slice(0, z || A.length).filter(x => x.fx && x.k !== 'turn').slice(-7).reverse();
  el.innerHTML = L.map((x, i) => `<button class="${pcol(x.p)}" data-l="${i}" aria-label="${who(x.p)}: ${VERB[x.k]} ${x.k === 'law' ? NEWS[x.id].n : nm(x.id)}">${x.k === 'law' ? hic('law', 'lw') : art(x.id)}${x.k === 'atk' || x.k === 'pow' ? hic(x.k, 'mk') : ''}${anyDead(x) ? hic('skull', 'mk r') : ''}</button>`).join('') + (L.length ? '<button class="more">Historial</button>' : '');
  el.querySelectorAll('[data-l]').forEach(b => { const x = L[+b.dataset.l]; let hold = 0, held = false; const off = () => { clearTimeout(hold); unspect(); };
    b.onpointerenter = e => { if (e.pointerType === 'mouse') played(x, b); }; b.onpointerleave = b.onpointercancel = off;
    b.onpointerdown = e => { held = false; if (e.pointerType !== 'mouse') hold = setTimeout(() => { held = true; played(x, b); }, HOLD); };
    b.onclick = () => { if (held || performance.now() - soltada < 400) held = false; else history_(x); }; });
  const m = el.querySelector('.more'); if (m) m.onclick = history_;
}
/* con una jugada, se abre justo en ella y la deja marcada; sin ella, en lo último */
function history_(ver) {
  if (!modal.hidden) return; const G = []; for (const x of (M.log || []).filter(x => x.fx)) { if (x.k === 'turn' || !G.length || (x.k === 'law' && G.at(-1).p !== 2)) G.push({ r: x.r, p: x.k === 'law' ? 2 : x.p, by: x.p, l: [] }); if (x.k !== 'turn' || busyTurn(x)) G.at(-1).l.push(x); }
  dialog('Historial', `<p>Señala o toca cualquier carta para ver qué hace. Lo último, arriba.</p><div class="hist" tabindex="0">${G.reverse().map(g => `<section class="${g.p === 2 ? 'nw' : pcol(g.p)}"><h3><small>Ronda ${g.r}</small> ${g.p === 2 ? `${who(g.by) === 'Tú' ? 'Tú apruebas' : HERO[S.p[g.by].hero].n + ' aprueba'} una ley` : who(g.p) === 'Tú' ? 'Tu turno' : `Turno de ${HERO[S.p[g.p].hero].n}`}</h3>${g.l.length ? [...g.l].reverse().map(x => `<div class="hj ${x === ver ? 'ver' : ''}">${entry(x)}</div>`).join('') : '<p>Sin jugadas.</p>'}</section>`).join('') || '<p>Todavía no ha pasado nada.</p>'}</div>`, [['Volver a la partida', close]]);
  const h = modal.querySelector('.hist'), v = h.querySelector('.ver'); if (v) { const a = h.getBoundingClientRect(), b = v.getBoundingClientRect(); h.scrollTop += b.top - a.top - Math.max(8, (a.height - b.height) / 2); }
}

/* ---------- carrusel de frases: primero las que van con el rival o con quien hay en la mesa, y sin repetir hasta agotarlas ---------- */
const bag = load('bag', {});
function fresh(k, L) { const id = x => x[0].slice(0, 28), s = bag[k] ??= []; let p = L.filter(x => !s.includes(id(x))); if (!p.length) { const last = s.at(-1); bag[k] = s.filter(i => !L.some(x => id(x) === i)); p = L.length > 1 ? L.filter(x => id(x) !== last) : L; } const x = pick(p); bag[k].push(id(x)); save('bag', bag); return x; }
const onTable = ids => ids?.some(i => S.p.some(P => P.board.some(m => m.id === i))), fits = (x, riv) => x[2] && x[2].includes(riv) || onTable(x[4]);
const cusd = id => CUS[id]?.n || CUS[id]?.i;
function phrase(id, L, riv) { if (cusd(id)) return null; const q = (HERO[id] || C[id]).q, hot = L.filter(x => fits(x, riv)), all = [...L.filter(x => !x[2] && (!x[4] || C[id]) || hot.includes(x)), ...(q ? [[q]] : [])]; if (!all.length) return null; const left = hot.filter(x => !(bag[id] || []).includes(x[0].slice(0, 28))); return fresh(id, left.length ? left : all); }
/* dónde poner un bocadillo: pegado a quien habla, tapando caras si hace falta pero no los números de Ataque, Apoyo o Vida */
function hueco(d, m) {
  /* se mide con las cartas ya en su sitio, aunque aún estén entrando: se adelantan sus animaciones un instante y se devuelven */
  const A = document.getElementById('game').getAnimations({ subtree: true }).filter(a => a instanceof CSSAnimation && a.playState === 'running' && isFinite(a.effect.getComputedTiming().endTime)).map(a => [a, a.currentTime]);
  A.forEach(([a]) => { a.currentTime = a.effect.getComputedTiming().endTime; }); const r = hueco1(d, m); A.forEach(([a, t]) => { a.currentTime = t; }); return r;
}
function hueco1(d, m) {
  const b0 = m[2].getBoundingClientRect(); m[0] = b0.left + b0.width / 2; m[3] = b0;
  const W = d.offsetWidth, H = d.offsetHeight, b = m[3], st = Math.max(5, b.height * .08), rs = L => [...L].map(e => e.getBoundingClientRect()), N = rs(document.querySelectorAll('#game .mn .at,#game .mn .hp,#game .ld>b,#game .ld>u')), O = rs(habla.querySelectorAll('.bub')).filter((r, i) => habla.querySelectorAll('.bub')[i] !== d);
  let best = null;
  for (const low of [false, true]) for (let k = -4; k <= 9; k++) for (let i = -4; i <= 4; i++) {
    const X = Math.max(W / 2 + 6, Math.min(innerWidth - W / 2 - 6, m[0] + i / 4 * (W / 2 - 22))), Y = low ? b.bottom + 6 - k * st : b.top + 4 + k * st, t = low ? Y : Y - H; if (t < 4 || t + H > innerHeight - 4) continue;
    const tapa = L => L.reduce((s, r) => s + Math.max(0, Math.min(X + W / 2, r.right) - Math.max(X - W / 2, r.left)) * Math.max(0, Math.min(t + H, r.bottom) - Math.max(t, r.top)), 0), v = tapa(N) * 4 + tapa(O) + Math.abs(k) * 45 + Math.abs(X - m[0]) * 2 + (low ? 250 : 0);
    if (!best || v < best[3]) best = [X, Y, low, v];
  }
  return best || [Math.max(W / 2 + 6, Math.min(innerWidth - W / 2 - 6, m[0])), b.bottom + 6, true];
}
function bubble(r, x, k = '') {
  const m = mid(r); if (!m || !x) return; const z = r[0] === 'h' ? r : m[2].parentNode.id; habla.querySelectorAll(`.bub[data-z="${z}"]`).forEach(e => e.remove());
  const ms = x[1] ? Math.min(8000, 2600 + x[0].length * 55) : Math.max(2000, 1000 + x[0].length * 36), d = pop('bub ' + (x[1] ? 'real ' : '') + k, x[1] ? `«${x[0]}»<small>${x[1]}</small>` : x[0], m[0], m[3].top + 4, ms, `animation-duration:${ms}ms`);
  habla.append(d); d.dataset.z = z; const [X, Y, low] = hueco(d, m); d.style.left = X + 'px'; d.style.top = Y + 'px'; d.classList.toggle('low', low); d.style.setProperty('--px', Math.max(16, Math.min(d.offsetWidth - 16, m[0] - X + d.offsetWidth / 2)) + 'px');
}
/* el líder contesta cuando entra alguien a quien le dijo algo de verdad */
function reply(id) { const run0 = run; for (const p of [0, 1]) { const h = S.p[p].hero, L = LORE[h].filter(x => x[4]?.includes(id)), k = h + '>' + id; if (!L.length || cusd(h) || M.said?.[k]) continue; (M.said ??= {})[k] = 1; setTimeout(() => { if (run0 === run && $('#game')) { bubble('h' + p, fresh(k, L)); sfx.talk(HERO[h].n); } }, set.fast ? 900 : 1500); return; } }

/* Las Pancartas gritan siempre. Los Jinetes les contestan si están en la mesa; si no hay Pancartas enfrente, gritan lo suyo */
const say1 = (r, t, ms) => { const id = run; setTimeout(() => { if (id === run && $('#game') && $('#' + r)) bubble(r, [t]); }, set.fast ? ms * .6 : ms); };
const near = (p, id) => $(p === view ? '#b0' : '#b1')?.querySelector(`[data-insp=${id}]`);
function lema(p, r, x) { const j = near(1 - p, 'jinete'); bubble(r, x || fresh('lema', LEMAS)); if (!j) return; const q = fresh('pique', PIQUES); say1(j.id, q[0], 1500); say1(r, q[1], 3300); }
function jinete(p, r) { const o = near(1 - p, 'pancarta'); if (!o) return bubble(r, ['¡Por España!']); const q = fresh('pique', PIQUES); bubble(r, [q[0]]); say1(o.id, q[1], 1500); }
/* antes de caer, el mazo rival le pregunta a Rufete */
const GRITO = [.3, 1.22, .9, 1.25, .94, 1.2, .95, 1.14, .98, 1.06, 1];
/* un bocadillo que grita: letras grandes, crece y encoge deprisa y la mesa tiembla */
function grita(r, t) {
  bubble(r, [t], t.length > 14 ? 'grito largo' : 'grito'); const e = habla.lastElementChild; if (!e?.classList.contains('grito')) return;
  if (!calm.matches) e.animate(GRITO.map((s, i) => ({ scale: s, rotate: `${i === GRITO.length - 1 ? 0 : (i % 2 ? -1 : 1) * 3}deg` })), { duration: 1000, easing: 'ease-out' });
  quake(6); for (const [i, f] of [150, 290, 230].entries()) tone(f, .2, 'sawtooth', .09, i * .13, f * 1.35); noise(.25, .1, 1400);
}
async function udef(m) { const p = m.parentNode.id === 'b0' ? 1 - view : view, d = $('#dk' + p), id = run; grita(d?.getBoundingClientRect().width ? 'dk' + p : 'h' + p, UDEF[0]); await wait(1600); if (id !== run || !$('#game')) return; bubble(m.id, [UDEF[1], UDEF[2]]); sfx.talk(C.rufete.n); await wait(1300); }
const chant = (u, p, id) => id === 'pancarta' ? lema(p, u) : id === 'jinete' && jinete(p, u);
const chantAll = (p, id, ms) => { const n = run; setTimeout(() => { const e = n === run && $('#game') && near(p, id); if (e) chant(e.id, p, id); }, set.fast ? ms * .6 : ms); };

/* ---------- animación de sucesos ---------- */
const mid = r => { const e = $('#' + r); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, e, b]; };
function pop(cls, html, x, y, ms = 1100, st = '') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.cssText = `left:${x}px;top:${y}px;${st}`; fx.append(d); setTimeout(() => d.remove(), ms); return d; }
const anim = (el, k, ms, delay = 0) => el.animate(k, { duration: calm.matches ? 1 : set.fast ? ms * .55 : ms, delay: calm.matches ? 0 : delay, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }).finished.catch(() => { });
/* una carta sale boca abajo desde `from` y se gira al llegar a su sitio */
async function flip(card, from, ms) {
  const bk = document.createElement('span'); bk.className = 'back'; card.append(bk);
  setTimeout(() => bk.remove(), calm.matches ? 0 : (set.fast ? ms * .55 : ms) * .5);
  await anim(card, [{ transform: from + ' rotateY(0deg)' }, { transform: 'translate(0,-12px) rotateY(90deg) scale(1.06)', offset: .5, easing: 'ease-out' }, { transform: 'none' }], ms); card.getAnimations().forEach(a => a.cancel());
}
/* robo durante la partida: del mazo a la mano, enseñándola solo a su dueño */
async function flyDraw(e) {
  const mine = e.p === view, d = $('#dk' + e.p)?.getBoundingClientRect(), h = (mine ? $('#hand') : $('#hc' + e.p))?.getBoundingClientRect(); if (!d || !h) return;
  const w = mine ? Math.min(190, innerWidth * .42) : $('#hc' + e.p).firstElementChild?.offsetWidth || 44, X = d.left + d.width / 2, Y = d.top + d.height / 2, x2 = mine ? innerWidth / 2 : h.left + h.width / 2, y2 = mine ? h.top + h.height / 2 : h.top + h.height / 2;
  const el = document.createElement('div'); el.className = 'fly'; el.style.cssText = `--w:${w}px;left:${-w / 2}px;top:${-w * .69}px`; fx.append(el); const at = (x, y, s, r = 0) => `translate(${x}px,${y}px) scale(${s}) rotateY(${r}deg)`;
  sfx.card(); if (!e.deck && !mine) { el.remove(); return; }
  if (!mine) { el.innerHTML = `<span ${dorso(e.p)}></span>`; await anim(el, [{ transform: at(X, Y, .9) }, { transform: at(x2, y2, 1) }], 380); el.remove(); return; }
  el.innerHTML = cardH(e.id) + (e.deck ? `<span ${dorso(e.p)}></span>` : ''); const mx = innerWidth / 2, my = Math.max(w * .8, h.top - w * .95), bk = el.querySelector('.back');
  if (e.deck) { await anim(el, [{ transform: at(X, Y, .35) }, { transform: at((X + mx) / 2, (Y + my) / 2, .8, 90) }], 260); bk.remove(); await anim(el, [{ transform: at((X + mx) / 2, (Y + my) / 2, .8, -90) }, { transform: at(mx, my, 1) }], 260); }
  else await anim(el, [{ transform: at(mx, my, .2) }, { transform: at(mx, my, 1) }], 300);
  await wait(520); await anim(el, [{ transform: at(mx, my, 1) }, { transform: at(x2, y2, .6) }], 260); el.remove();
}
/* al entrar una carta que completa 2 o 3 del mismo tipo, se unen con un rayo y se anuncia */
async function cheer(u, t) {
  if (!SYN[t] || !shown) return; const p = shown.p.findIndex(P => P.board.some(m => m.u === u)), n = p < 0 ? 0 : cnt(shown, p, t); if (n !== 2 && n !== 3) return;
  const L = mates(shown, p, t); link(L, p); const r = L.map(e => e.getBoundingClientRect()), x = r.reduce((a, b) => a + b.left + b.width / 2, 0) / r.length;
  pop('fl x sy', `${SYN[t][0]} ${n}/3`, Math.max(110, Math.min(innerWidth - 110, x)), r[0].top + r[0].height / 2, 1500); sfx.heal(); await wait(950); unlink();
}
/* captura de InMaduro: helicóptero, dos agentes de guiñol bajan por cuerdas y se lo llevan volando */
const AGENT = `<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M30 0v26" stroke="#e9dcc3" stroke-width="3"/><path d="M12 90q-2-34 18-36q20 2 18 36z" fill="#2b3340"/><path d="M34 55q15 6 14 35h-10q3-20-4-35z" fill="#1a202a"/><path d="M17 58l13-32M43 58L30 26" stroke="#2b3340" stroke-width="7" stroke-linecap="round"/><circle cx="30" cy="25" r="5" fill="#e8ab82"/><ellipse cx="30" cy="45" rx="12" ry="12" fill="#e8ab82"/><path d="M16 44q0-17 14-17t14 17z" fill="#3c4656"/><path d="M15 42h30v4H15z" fill="#1a202a"/><rect x="19" y="44" width="22" height="6" rx="3" fill="#7fd0f0"/><path d="M25 54q5 3 10 0" stroke="#5e1420" stroke-width="2" fill="none"/><path d="M19 68h22v9H19z" fill="#f6b72e"/><path d="M23 72.5h14" stroke="#1a202a" stroke-width="2.5"/></svg>`;
const HELI = `<svg viewBox="0 0 220 90" aria-hidden="true"><path d="M58 40q8-24 52-24q46 0 52 26q0 26-50 26q-54 0-54-28z" fill="#3c4656"/><path d="M112 16q46 0 50 26q0 26-50 26q30-20 0-52z" fill="#2b3340"/><path d="M62 38q8-16 34-17v22H60z" fill="#9adcf5"/><path d="M158 34l50-10 6-14h5l-3 28-58 12z" fill="#2b3340"/><path d="M70 78h86M86 66v12M138 66v12" stroke="#1a202a" stroke-width="4" stroke-linecap="round"/><path d="M110 16V7" stroke="#1a202a" stroke-width="5"/><ellipse class="rot" cx="110" cy="6" rx="104" ry="4" fill="#1a202a" opacity=".7"/></svg>`;
async function raid(u) {
  const el = $('#m' + u); if (!el) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, w = r.width, up = -(r.bottom + 160);
  const box = document.createElement('div'); box.className = 'raid'; box.style.cssText = `left:${x}px;top:${r.top}px;--w:${w}px;--h:${r.height}px`; box.innerHTML = `<div class="beam"></div><div class="hl">${HELI}</div><div class="ag a1">${AGENT}</div><div class="ag a2">${AGENT}</div>`; fx.append(box);
  const hl = box.querySelector('.hl'), A = [...box.querySelectorAll('.ag')], bm = box.querySelector('.beam'), blades = setInterval(() => noise(.05, .22, 170), 85); unlink();
  const sky = -r.top + 4; /* el helicóptero se queda en el borde superior */
  await anim(hl, [{ transform: `translate(${innerWidth * .7}px,${sky}px) rotate(-7deg)` }, { transform: `translate(0,${sky}px) rotate(0)` }], 750);
  bm.style.opacity = .55; el.classList.add('shake'); await Promise.all(A.map((a, i) => anim(a, [{ transform: `translateY(${sky + 20}px)` }, { transform: 'translateY(0)' }], 620, i * 90)));
  pop('fl x', '¡Capturado!', x, r.bottom + 6, 1700); sfx.gavel(); await wait(330);
  const c = el.cloneNode(true); c.removeAttribute('id'); c.className = el.className.replace(/\b(new|shake|lk|go)\b/g, ''); c.style.cssText = `position:absolute;left:${-w / 2}px;top:0;margin:0`; box.insertBefore(c, A[0]); el.style.visibility = 'hidden'; bm.style.opacity = 0;
  await Promise.all([hl, c, ...A].map(e => { const s = e === hl ? sky : 0; return anim(e, [{ transform: `translate(0,${s}px)` }, { transform: `translate(${e === c ? 4 : 0}px,${s + up * .25}px) rotate(${e === c ? 6 : 0}deg)`, offset: .5 }, { transform: `translate(${-innerWidth * .25}px,${s + up}px) rotate(${e === hl ? 5 : 0}deg)` }], 1000); }));
  clearInterval(blades); box.remove();
}
/* Chaquetero: le cae una chaqueta, duda dando vueltas entre los dos colores y cruza la mesa con el de su nuevo bando */
const CHAQ = '<svg viewBox="0 16 100 68" aria-hidden="true"><path d="M34 19L8 31 2 80h18l3-28v30h54V52l3 28h18L92 31 66 19 50 42z" fill="var(--c)" stroke="#241a1c" stroke-width="4" stroke-linejoin="round"/><path d="M34 19l16 23 16-23-16 6z" fill="#fff" stroke="#241a1c" stroke-width="3" stroke-linejoin="round"/><path d="M34 19l-6 17 22 22 22-22-6-17M50 58v24" fill="none" stroke="#241a1c" stroke-width="3.500" stroke-linejoin="round"/><circle cx="56" cy="68" r="3" fill="#ffd23f"/></svg>';
async function chaqueta(e) {
  const el = $('#m' + e.u), row = $(e.p === view ? '#b0' : '#b1'); if (!el || !row || calm.matches) return; unlink();
  const r = el.getBoundingClientRect(), q = row.getBoundingClientRect(), z = row.lastElementChild?.getBoundingClientRect(), w = r.width, dx = (z ? z.right + 4 - w / 2 : innerWidth / 2 - w / 2) - r.left, dy = q.top + (q.height - r.height) / 2 - r.top;
  const box = document.createElement('div'), c = el.cloneNode(true), j = document.createElement('div'); box.className = 'chaq'; box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${w}px;height:${r.height}px`;
  c.removeAttribute('id'); c.className = el.className.replace(/\b(new|shake|lk|go|ok|atd|zz|fz)\b/g, ''); c.style.margin = 0; c.querySelectorAll('.tag').forEach(t => t.remove()); j.className = 'jk ' + e.de; j.innerHTML = CHAQ; box.append(c, j); fx.append(box); el.style.visibility = 'hidden';
  const up = 'translateY(-12px) scale(1.25)', tinte = s => [c, j].forEach(x => { x.classList.remove('D', 'I', 'N'); x.classList.add(s); if (x === c) c.querySelector('.im svg').outerHTML = artS(el.dataset.insp, s); });
  sfx.card(); anim(box, [{ transform: 'none' }, { transform: up }], 300); await anim(j, [{ transform: 'translateY(-260%) rotate(-25deg)', opacity: 0 }, { transform: 'translateY(8%) rotate(6deg)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], 480); sfx.hit();
  for (const s of [e.a, e.de, e.a]) { noise(.08, .14, 1300); await anim(box, [{ transform: `${up} perspective(700px) rotateY(0deg)` }, { transform: `${up} perspective(700px) rotateY(90deg)` }], 170); tinte(s); await anim(box, [{ transform: `${up} perspective(700px) rotateY(-90deg)` }, { transform: `${up} perspective(700px) rotateY(0deg)` }], 170); }
  pop('fl x', '¡Cambio de chaqueta!', Math.max(110, Math.min(innerWidth - 110, r.left + w / 2)), r.bottom + r.height * .62, 1700); sfx.coin(); papers(r.left + w / 2, r.top + r.height / 2, 10, 170); await wait(380);
  anim(j, [{ opacity: 1 }, { opacity: 0 }], 420, 120); await anim(box, [{ transform: up }, { transform: `translate(${dx * .5}px,${dy * .5 - 24}px) rotate(${e.p === view ? 8 : -8}deg) scale(1.3)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px)` }], 560); sfx.gavel(); box.remove();
}
const quake = n => { const g = $('#game'); if (g && !calm.matches) g.animate([0, 1, -1, .7, -.6, .3, 0].map((k, i) => ({ transform: `translate(${k * n}px,${(i % 2 ? 1 : -1) * k * n * .6}px)` })), { duration: 380 }); };
const papers = (x, y, n, spread = 240) => { for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.className = 'pbit'; d.style.cssText = `left:${x}px;top:${y}px;width:${8 + Math.random() * 16}px;height:${10 + Math.random() * 18}px`; fx.append(d); const a = Math.random() * 6.28, r = spread * (.35 + Math.random() * .75); d.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r * .7 - 40}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .5, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r * .7 + 190}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1150 }).finished.catch(() => { }).finally(() => d.remove()); } };
/* destrucción directa: se oscurece la mesa, cae el sello, tiembla todo y la carta se parte en dos */
async function doom(u) {
  const el = $('#m' + u); if (!el) return; unlink(); const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, w = r.width;
  const box = document.createElement('div'); box.className = 'doom'; box.innerHTML = `<div class="dim" style="background:radial-gradient(circle at ${x}px ${y}px,#0000 ${w * .75}px,#1b0508d9 ${w * 2.1}px)"></div><div class="stamp" style="left:${x}px;top:${y}px;font-size:${Math.max(17, w * .27)}px">Dimitido</div>`; fx.append(box); const st = box.querySelector('.stamp');
  tone(90, .5, 'sawtooth', .05, 0, 260); await anim(st, [{ transform: 'translate(-50%,-50%) rotate(-34deg) scale(7)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-20deg) scale(4)', opacity: .9, offset: .55, easing: 'cubic-bezier(.8,0,1,.6)' }, { transform: 'translate(-50%,-50%) rotate(-12deg) scale(1)', opacity: 1 }], 520);
  sfx.gavel(); sfx.hit(); quake(13); papers(x, y, 16); const ring = document.createElement('div'); ring.className = 'ring'; ring.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${w}px`; box.append(ring); anim(ring, [{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(3)', opacity: 0 }], 520); await wait(430);
  const half = clip => { const c = el.cloneNode(true); c.removeAttribute('id'); c.className = el.className.replace(/\b(new|shake|lk|go|ok)\b/g, ''); c.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;margin:0;clip-path:polygon(${clip})`; box.append(c); return c; };
  const A = half('-20% -20%,62% -20%,42% 30%,60% 55%,36% 120%,-20% 120%'), B = half('62% -20%,120% -20%,120% 120%,36% 120%,60% 55%,42% 30%'); el.style.visibility = 'hidden'; noise(.3, .5, 1900); papers(x, y, 22, 300); anim(st, [{ transform: 'translate(-50%,-50%) rotate(-12deg)', opacity: 1 }, { transform: 'translate(-50%,-50%) rotate(-12deg) scale(1.3)', opacity: 0 }], 420);
  await Promise.all([[A, -1], [B, 1]].map(([c, s]) => anim(c, [{ transform: 'none' }, { transform: `translate(${s * w * .35}px,-18px) rotate(${s * 9}deg)`, offset: .3 }, { transform: `translate(${s * w * .95}px,${innerHeight * .45}px) rotate(${s * 55}deg)`, opacity: 0 }], 780))); box.remove();
}
/* desgaste: del mazo vacío sale una papeleta con el nombre de quien lo sufre, arde de abajo arriba y la llama le salta al líder */
async function quemaVoto(e) {
  const P = S.p[e.p], co = lados(P.hero, S.p[1 - e.p].hero)[0], d = $('#dk' + e.p)?.getBoundingClientRect(), x = innerWidth / 2, y = innerHeight * .41; unlink();
  const b = document.createElement('div'); b.className = 'voto'; b.style.cssText = `left:${x}px;top:${y}px`;
  b.innerHTML = `<div class="vot1"><div class="vot2 ${co}"><small>Papeleta de votación</small><span>${artS(P.hero, co)}</span><p><i></i>Voto por<b>${HERO[P.hero].n}</b></p></div><canvas></canvas></div><div class="vot3"><b>Desgaste: ${e.n} de daño</b>Sin cartas en el mazo. La próxima, ${e.n + 1}.</div>`;
  fx.append(b); const h = b.querySelector('.vot1'), pie = b.querySelector('.vot3'); sfx.card(); anim(pie, [{ opacity: 0 }, { opacity: 1 }], 300, 250);
  await anim(h, [{ transform: d ? `translate(${d.left + d.width / 2 - x}px,${d.top + d.height / 2 - y}px) scale(.2) rotate(20deg)` : 'scale(.2)' }, { transform: 'rotate(-3deg)' }], 420);
  await wait(calm.matches ? 1500 : 900); if (!b.isConnected) return;
  if (calm.matches) { b.remove(); return; }
  noise(.25, .2, 4200); tone(140, .9, 'sawtooth', .03, 0, 60); arde(b.querySelector('.vot2'), b.querySelector('canvas'), 1150 * (set.fast ? .5 : 1) * (Q.length ? .7 : 1)); const chis = setInterval(() => noise(.12, .09, 1500 + Math.random() * 2500), 90);
  await wait(1000); clearInterval(chis); if (!b.isConnected) return; anim(pie, [{ opacity: 1 }, { opacity: 0 }], 250);
  const q = $('#h' + e.p)?.getBoundingClientRect(); if (q) { const f = document.createElement('div'); f.className = 'vot4'; f.style.cssText = `left:${x}px;top:${y - 60}px`; fx.append(f); noise(.3, .22, 900); await anim(f, [{ transform: 'translate(-50%,-50%) scale(.5)' }, { transform: `translate(-50%,-50%) translate(${q.left + q.width / 2 - x}px,${q.top + q.height / 2 - y + 60}px) scale(1.15)` }], 340); f.remove(); }
  setTimeout(() => b.remove(), 500);
}
/* carta descartada: sale de la mano al centro, siempre de espaldas, y arde */
async function quemaCarta(e) {
  const mia = e.p === view, R = $('.rmano'), o = mia ? $(`#hand [data-h="${e.u}"]`) : R?.children[Math.min(e.i, R.children.length - 1)], r = (o || $('#h' + e.p))?.getBoundingClientRect(); if (!r) return; unlink();
  const x = innerWidth / 2, y = innerHeight * .43, w = Math.min(170, innerWidth * .36, innerHeight * .24), b = document.createElement('div'); b.className = 'voto'; b.style.cssText = `left:${x}px;top:${y}px;--w:${w}px`;
  b.innerHTML = `<div class="tira"><i ${dorso(e.p)}></i><canvas></canvas></div>`; fx.append(b); const h = b.firstChild;
  if (o) { if (mia) o.style.visibility = 'hidden'; else dorsos(R.children.length - 1, R, e.p); } sfx.card();
  await anim(h, [{ transform: `translate(${r.left + r.width / 2 - x}px,${r.top + r.height / 2 - y}px) scale(${Math.min(1, r.width / w)}) rotate(${mia ? 8 : -8}deg)` }, { transform: 'translate(0,0) scale(1.12) rotate(4deg)', offset: .75 }, { transform: 'translate(0,0) scale(1) rotate(-3deg)' }], 560);
  await wait(calm.matches ? 900 : 300); if (!b.isConnected) return; if (calm.matches) { b.remove(); return; }
  noise(.25, .2, 4200); tone(140, .9, 'sawtooth', .03, 0, 60); arde(h.firstChild, h.lastChild, 1150 * (set.fast ? .5 : 1) * (Q.length ? .7 : 1)); const chis = setInterval(() => noise(.12, .09, 1500 + Math.random() * 2500), 90);
  await wait(1150); clearInterval(chis); setTimeout(() => b.remove(), 500);
}
/* quema un papel: lo recorta por un borde irregular que sube y pinta encima la brasa, las llamas y las pavesas */
function arde(el, c, ms) {
  const W = el.offsetWidth, H = el.offsetHeight, m = 70, D = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'), P = [], t0 = performance.now(), s0 = Math.random() * 9; let antes = t0;
  c.style.cssText = `left:${-m}px;top:${-m}px;width:${W + 2 * m}px;height:${H + 2 * m}px`; c.width = (W + 2 * m) * D; c.height = (H + 2 * m) * D;
  const pinta = t => {
    if (!c.isConnected) return; const p = (t - t0) / ms, dt = Math.min(.05, (t - antes) / 1000); antes = t; if (p >= 1) el.style.visibility = 'hidden';
    const borde = [...Array(41)].map((_, n) => { const x = W * n / 40; return [x, H * (1.12 - p * 1.35) + Math.sin(x * .031 + s0) * 13 + Math.sin(x * .083 + s0 * 2 + t * .002) * 6 + Math.sin(x * .21 + s0) * 3 - (2 * x / W - 1) ** 2 * 16]; });
    el.style.clipPath = `polygon(-9px -9px,${W + 9}px -9px,${[...borde].reverse().map(([x, y]) => `${(x === W ? W + 9 : x || -9).toFixed(1)}px ${Math.max(-9, y).toFixed(1)}px`).join()})`;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W + 2 * m, H + 2 * m); g.translate(m, m); g.lineCap = g.lineJoin = 'round';
    /* papel tostado, solo por dentro */
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const raya = (w, col, dy) => { g.beginPath(); borde.forEach(([x, y], n) => n ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    if (p < 1) { raya(34, '#7a430f3d', -13); raya(20, '#4a220a88', -7); raya(9, '#1c0c05', -2); raya(4, '#ff6a1a', 1); raya(1.8, '#ffe28a', 1.5); } g.restore();
    if (p < .95) for (let n = 3; n--;) { const [x, y] = borde[Math.floor(Math.random() * 41)]; if (y < -4 || y > H + 4) continue; P.push(Math.random() < .8 ? { x, y, vx: (Math.random() - .5) * 120, vy: -80 - Math.random() * 150, v: .9, d: .9, r: 1.2 + Math.random() * 1.5, f: 2 } : { x, y: y - 20, vx: (Math.random() - .5) * 20, vy: -60, v: 1, d: 1, r: 14, f: 0 }); }
    for (let n = P.length; n--;) { const q = P[n]; q.v -= dt; if (q.v <= 0) { P.splice(n, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; }
    for (const q of P) if (!q.f) { const a = q.v / q.d, R = q.r + (1 - a) * 26, G = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, R); G.addColorStop(0, `rgba(40,32,28,${a * .28})`); G.addColorStop(1, 'rgba(40,32,28,0)'); g.fillStyle = G; g.beginPath(); g.arc(q.x, q.y, R, 0, 7); g.fill(); }
    /* lenguas de fuego: cuatro capas, de la roja de fuera a la blanca de dentro */
    const viva = Math.min(1, p * 7) * Math.min(1, Math.max(0, (1.06 - p) * 7));
    if (viva) for (const [k, col] of [[1, '#d8330f'], [.8, '#ff7a14'], [.56, '#ffc02e'], [.3, '#fff3c0']]) {
      g.fillStyle = col; g.globalAlpha = k === 1 ? .82 : .95; g.beginPath();
      for (let n = 0; n <= 26; n++) { const [x, y] = borde[Math.min(40, Math.round(n * 40 / 26))]; if (y > H + 6 || y < -14) continue; const v = t * .009, h = (24 + 20 * Math.abs(Math.sin(v + n * 2.3)) + 16 * Math.abs(Math.sin(v * 1.7 + n * 5.1))) * k * viva, w = W / 26 * (.5 + k * .55), s = Math.sin(v * 1.3 + n * 1.9) * 8 * k; g.moveTo(x - w, y + 1); g.bezierCurveTo(x - w * .9, y - h * .45, x + s * .3 - w * .25, y - h * .55, x + s, y - h); g.bezierCurveTo(x + s * .3 + w * .45, y - h * .5, x + w * .9, y - h * .4, x + w, y + 1); g.quadraticCurveTo(x, y + 9 * k, x - w, y + 1); }
      g.fill();
    }
    for (const q of P) if (q.f) { const a = q.v / q.d; g.globalAlpha = a; g.fillStyle = a > .5 ? '#ffd257' : '#ff7a14'; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }
    g.globalAlpha = 1; if (p < 1 || P.length) requestAnimationFrame(pinta);
  };
  requestAnimationFrame(pinta);
}
/* elecciones anticipadas: todos fuera a la vez */
async function doomAll() {
  unlink(); const L = [...document.querySelectorAll('.mn')]; pop('ban', '¡A las urnas!', 0, innerHeight * .42, 1500, 'left:0;--d:1.5s;animation-duration:1.5s'); sfx.gavel(); quake(10); await wait(500); quake(18); noise(.6, .5, 500);
  for (let i = 0; i < 5; i++) papers(innerWidth * (.2 + i * .15), innerHeight * .45, 12, 330);
  await Promise.all(L.map((e, i) => { const s = Math.random() < .5 ? -1 : 1; return anim(e, [{ transform: 'none' }, { transform: `translate(${s * innerWidth * .6}px,${-innerHeight * (.3 + Math.random() * .4)}px) rotate(${s * 720}deg) scale(.5)`, opacity: 0 }], 850, i * 45); })); L.forEach(e => { e.style.visibility = 'hidden'; });
}
/* Las siete plagas: se va la luz, sale un volcán de la mesa y una ola se lleva lo que quede */
const PLAGA = {
  async apagon() {
    unlink(); const d = document.createElement('div'); d.className = 'apagon'; d.innerHTML = '<b>Se ha ido la luz</b>'; fx.append(d); tone(300, .7, 'sawtooth', .06, 0, 40); noise(.2, .3, 700);
    await anim(d, calm.matches ? [{ opacity: 0 }, { opacity: .96 }] : [{ opacity: 0 }, { opacity: .8, offset: .22 }, { opacity: .25, offset: .5 }, { opacity: .97 }], 900);
    setTimeout(() => anim(d, [{ opacity: .97 }, { opacity: 0 }], 700).then(() => d.remove()), set.fast ? 500 : 950); setTimeout(() => sfx.coin(), set.fast ? 600 : 1050); await wait(1500);
  },
  async volcan() {
    const r = $('.mid').getBoundingClientRect(), w = Math.min(innerWidth * .62, 380), x = innerWidth / 2, y = r.top + r.height / 2 + w * .3, L = [...document.querySelectorAll('.mn')];
    const v = document.createElement('div'); v.className = 'volcan'; v.style.cssText = `left:${x - w / 2}px;top:${y - w * .78}px;width:${w}px;height:${w * .8}px`;
    v.innerHTML = '<svg viewBox="0 0 200 160"><path d="M10 158l62-104q28-10 56 0l62 104z" fill="#5b3a2c"/><path d="M72 54q28-10 56 0l14 24-16 10-10-14-12 40-14-34-12 22-14-26z" fill="#ff6a1a"/><path d="M80 54q20-6 40 0l4 10-14 6-8 22-10-24-14-4z" fill="#ffc83a"/><ellipse cx="100" cy="53" rx="29" ry="7" fill="#7a1d0c"/><path d="M10 158l40-67 8 30-14 37z" fill="#744b38"/></svg>';
    fx.append(v); noise(1.1, .5, 180); tone(50, 1.1, 'sawtooth', .1, 0, 90); quake(6);
    await anim(v, [{ transform: 'translateY(70%) scale(.5)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', clipPath: 'inset(0 0 0 0)' }], 650);
    const top = y - w * .52, B = [...L.map(e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }), ...Array.from({ length: 14 }, () => [x + (Math.random() - .5) * innerWidth * .8, innerHeight * (.15 + Math.random() * .6)])];
    quake(14); noise(.7, .6, 320); tone(70, .6, 'square', .1, 0, 35);
    await Promise.all(B.map(([X, Y], i) => { const d = document.createElement('div'); d.className = 'lava'; const s = i < L.length ? 30 : 10 + Math.random() * 14; d.style.cssText = `width:${s}px;height:${s}px`; fx.append(d); return anim(d, [{ transform: `translate(${x}px,${top}px) scale(.4)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(top, Y) - innerHeight * .16}px) scale(1.1)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${X}px,${Y}px) scale(1)` }], 720, i * 14).then(() => d.remove()); }));
    quake(9); setTimeout(() => anim(v, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(45%) scale(.7)', opacity: 0 }], 600).then(() => v.remove()), set.fast ? 400 : 800);
  },
  async ola() {
    await wait(350); const L = [...document.querySelectorAll('.mn')], H = innerHeight, W = Math.max(innerWidth * 1.1, H * 1.25), T = 1700, d = document.createElement('div'); d.className = 'ola'; d.style.cssText = `width:${W}px;height:${H}px`;
    d.innerHTML = '<svg viewBox="0 0 600 400" preserveAspectRatio="none"><path d="M0 400V150C70 50 230 0 350 34 460 66 500 150 450 200 424 226 384 212 388 178 346 200 360 280 440 326 500 360 550 384 600 400Z" fill="#1c5f96"/><path d="M0 400V200C80 100 220 50 320 76 330 180 330 290 430 350 470 374 500 388 520 400Z" fill="#2f86c4"/><path d="M0 400V270C90 180 200 150 270 176 270 270 310 350 400 400Z" fill="#6cb8e6"/><path d="M0 150C70 50 230 0 350 34 460 66 500 150 450 200 424 226 384 212 388 178" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/><g fill="#fff"><circle cx="470" cy="120" r="14"/><circle cx="492" cy="168" r="10"/><circle cx="452" cy="222" r="13"/><circle cx="410" cy="236" r="9"/><circle cx="512" cy="210" r="7"/><circle cx="120" cy="300" r="8"/><circle cx="210" cy="250" r="6"/><circle cx="300" cy="330" r="9"/></g></svg>';
    fx.append(d); noise(1.7, .55, 900); tone(80, 1.6, 'sine', .12, 0, 50); quake(8);
    await Promise.all([anim(d, [{ transform: `translateX(${-W}px)` }, { transform: `translateX(${innerWidth}px)` }], T), ...L.map(e => { const b = e.getBoundingClientRect(); return anim(e, [{ transform: 'none' }, { transform: `translate(${innerWidth * .5}px,-30px) rotate(200deg)`, opacity: 1, offset: .6 }, { transform: `translate(${innerWidth}px,60px) rotate(420deg)`, opacity: 0 }], T * .45, T * .28 + (b.left / innerWidth) * T * .28); })]);
    L.forEach(e => { e.style.visibility = 'hidden'; }); d.remove();
  }
};
/* un esbirro se levanta, coge impulso y va a pegar al objetivo; devuelve la función que lo trae de vuelta */
async function strike(e) {
  const a = mid('m' + e.u), b = mid(e.g); if (!a || !b) return null; if (!sel && !drag?.held) { unspect(); unlink(); }
  const el = a[2], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, soft = calm.matches, z = (set.fast ? .62 : 1) * (Q.length ? .75 : 1);
  const k = Math.max(.35, 1 - (a[3].height + b[3].height) * .24 / d), X = dx * k, Y = dy * k, tilt = soft ? 0 : Math.max(-14, Math.min(14, ux * 16)), w = a[3].width;
  const T = (x, y, s, r) => `translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`, up = T(-ux * w * .16, -uy * w * .16 - 6, 1.16, -tilt * .5), hitT = T(X, Y, 1.1, tilt);
  const go = (n, f, ms, ea) => n.animate(f, { duration: ms * z, easing: ea, fill: 'forwards' }), end = x => x.finished.catch(() => { });
  const row = el.parentNode; row.classList.add('atkr'); el.style.zIndex = 60; el.classList.add('atk'); noise(.16, .1, 900);
  const a1 = go(el, [{ transform: 'none' }, { transform: up }], 260, 'cubic-bezier(.2,.8,.3,1)'); await end(a1);
  const a2 = go(el, [{ transform: up }, { transform: hitT }], 210, 'cubic-bezier(.6,0,.95,.6)'); await end(a2);
  const n = +el.querySelector('.at')?.textContent || 0, cx = a[0] + X + ux * w * .45, cy = a[1] + Y + uy * w * .5, s = w * (.85 + Math.min(n, 10) * .055);
  const P = Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 26 + (i * 7) % 6 : 44 + (i * 11) % 7, t = i / 24 * 6.283; return `${(50 + r * Math.cos(t)).toFixed(1)},${(50 + r * Math.sin(t)).toFixed(1)}`; }).join(' ');
  const st = pop('pum', `<svg viewBox="0 0 100 100"><polygon points="${P}" fill="#ffd23f" stroke="#d62f3e" stroke-width="5" stroke-linejoin="round"/><polygon points="${P}" fill="#fff6e0" transform="translate(50 50) scale(.55) translate(-50 -50)"/></svg>`, cx, cy, 420, `width:${s}px;height:${s}px`);
  st.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.08) rotate(8deg)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-50%) scale(1.2) rotate(12deg)', opacity: 0 }], { duration: 400, fill: 'forwards' });
  noise(.1, .5, 260); tone(95, .14, 'sine', .3, 0, 40);
  if (!soft) { const q = w * (.16 + Math.min(n, 8) * .022), c = x => `translate(${ux * q * x}px,${uy * q * x}px)`; b[2].animate([{ transform: 'none' }, { transform: `${c(1)} rotate(${tilt * .7 || 5}deg) scale(.94)`, offset: .16 }, { transform: `${c(.85)} rotate(${tilt * .5 || 3}deg) scale(.97)`, offset: .4 }, { transform: c(-.22), offset: .75 }, { transform: 'none' }], { duration: 520 * z, easing: 'ease-out' }); el.animate([{ translate: '0 0' }, { translate: `${ux * q * .55}px ${uy * q * .55}px`, offset: .3 }, { translate: `${ux * q * .3}px ${uy * q * .3}px`, offset: .7 }, { translate: '0 0' }], { duration: 300 * z }); if (n >= 5) quake(Math.min(14, 3 + n)); }
  return async () => { await wait(210); const a3 = go(el, [{ transform: hitT }, { transform: T(X * .45, Y * .45 - 4, 1.12, 0), offset: .5 }, { transform: 'none' }], 340, 'ease-in-out'); await end(a3); a1.cancel(); a2.cancel(); a3.cancel(); el.style.zIndex = ''; el.classList.remove('atk'); row.classList.remove('atkr'); };
}
/* sitio de los que acaban de caer: su último escándalo sale de ahí */
const SITIO = {};
const apunta = r => { const m = mid(r); if (m) SITIO[r] = [m[0], m[1]]; };
/* agrupa los golpes seguidos de una misma carta, para que lo lance todo a la vez. Devuelve: primer golpe → [[objetivo, cuántos]] */
function tandas(evs) {
  const T = new Map(), N = { gayarda: 1 }; let g = null, by = null;
  for (const e of evs) {
    if (!e.by || !LANZA[e.by[1]] || e.t === 'fx' && e.x[0] === '+') { if (e.t !== 'heal') by = null; continue; }
    if (e.by !== by) { by = e.by; T.set(e, g = []); }
    if (!g.some(x => x[0] === e.r)) g.push([e.r, 1]); if (e.t === 'dmg' && N[by[1]]) g.find(x => x[0] === e.r)[1] = Math.min(5, e.n);
  }
  return T;
}
async function lanza([r, id], L) {
  const o = mid(r) || (SITIO[r] && [...SITIO[r]]); if (!o || !L.length) return; unlink();
  const u = parseFloat(getComputedStyle($('#game')).getPropertyValue('--u')) || 90, w = Math.max(42, Math.min(96, u * .8)), z = (set.fast ? .6 : 1) * (Q.length ? .75 : 1), soft = calm.matches, P = [];
  if (o[2] && !soft) o[2].animate([{ scale: 1 }, { scale: 1.1, offset: .35 }, { scale: 1 }], { duration: 300 * z });
  noise(.12, .12, 1500);
  L.forEach(([t, n], i) => { for (let j = 0; j < n; j++) P.push(vuela(o, t, pick(LANZA[id]), w * (L.length > 3 ? .85 : 1), i * 55 + j * 170, z, soft, t === r, n > 1 ? j % 2 ? -1 : 1 : 0)); });
  await Promise.all(P);
}
/* lado: en una ráfaga, 1 abre la curva por la derecha y remata a la izquierda; -1, al revés; 0, tiro suelto */
async function vuela(o, t, k, w, ms, z, soft, yo, lado = 0) {
  const b = mid(t); if (!b) return; const d = tiroEl(k, w), dx = b[0] - o[0], dy = b[1] - o[1], D = Math.hypot(dx, dy), alto = yo ? w * 1.7 : Math.min(150, 34 + D * .2), giro = (lado || (dx < 0 ? -1 : 1)) * (k === 'motosierra' ? 1080 : ['at', 'tuit', 'reloj'].includes(k) ? 0 : yo ? 0 : 540), cv = lado * Math.min(170, 50 + D * .28) * (dy > 0 ? -1 : 1) / (D || 1);
  fx.append(d); const at = (x, y, s, g) => `translate(${o[0] + x - w / 2}px,${o[1] + y - w / 2}px) rotate(${g}deg) scale(${s})`;
  if (soft) { d.style.transform = at(dx, dy, 1, 0); await wait(260); return d.remove(); }
  const F = Array.from({ length: 13 }, (_, i) => { const q = i / 12, cu = cv * Math.sin(Math.PI * q); return { transform: at(dx * q - dy * cu, dy * q + dx * cu - alto * 4 * q * (1 - q), .55 + .6 * Math.sin(Math.min(1, q * 1.6) * Math.PI / 2), giro * q), opacity: 1 }; });
  await d.animate(F, { duration: (yo ? 560 : 420 + Math.min(260, D * .5)) * z, delay: ms * z, easing: 'cubic-bezier(.35,.1,.7,.9)', fill: 'both' }).finished.catch(() => { });
  if (!d.isConnected) return; tone(170, .08, 'square', .08, 0, 70); if (k === 'adoquin') { noise(.14, .5, 380); tone(80, .16, 'sine', .28, 0, 38); quake(4); } const c = SALPICA[k];
  for (let i = 0; i < (c ? 9 : 5); i++) { const s = document.createElement('i'), a = Math.random() * 6.28, q = w * (.5 + Math.random() * .8), m = 5 + Math.random() * (c ? 9 : 4); s.className = 'gota'; s.style.cssText = `left:${b[0]}px;top:${b[1]}px;width:${m}px;height:${m}px;background:${c || '#fff'};${PXON ? 'border-radius:0' : ''}`; fx.append(s); s.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(${Math.cos(a) * q}px,${Math.sin(a) * q * .8}px)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * q * 1.15}px,${Math.sin(a) * q + w * .5}px)`, opacity: 0 }], { duration: 480 }).finished.catch(() => { }).finally(() => s.remove()); }
  /* rebota y desaparece mientras sale el daño */
  const s = -lado || (Math.random() < .5 ? -1 : 1); d.animate([{ transform: at(dx, dy, 1.15, giro), opacity: 1 }, { transform: at(dx + s * w * .5, dy - w * .45, .9, giro + s * 90), opacity: 1, offset: .45 }, { transform: at(dx + s * w * .9, dy + w * .5, .7, giro + s * 200), opacity: 0 }], { duration: 380 * z, fill: 'both' }).finished.catch(() => { }).finally(() => d.remove());
}
/* ---------- subidas y bajadas: que se vea quién las causa ---------- */
/* junta las seguidas de una misma causa, para que salgan a la vez */
const sube = e => e.t === 'fx' && e.a !== undefined;
function brotes(evs) { const B = new Map(); let g = null, k = ''; for (const e of evs) { if (!sube(e)) { g = null; continue; } const q = String(e.by); if (!g || q !== k) { B.set(e, g = []); k = q; } g.push(e); } return B; }
/* por qué se sube solo, con las palabras de su texto */
const POR = { oj: 'Llega un enemigo', om: 'Maniobra jugada', oa: 'Cae un aliado', pre: 'Al atacar', end: 'Fin de turno', bc: 'Primera medida' };
function causa([o, id] = [], r) {
  if (!id) return ''; if (o === 'news') return NEWS[id].n; if (id === 'corrupcion') return 'Corrupción'; if (SYN[id]) return 'Sinergia de ' + PLU[id].replace(/<.?span>/g, ''); if (PERK[id]) return PERK[id][0];
  if (HERO[id]) return HERO[id].pn; if (!C[id]) return ''; const k = o === r && Object.keys(POR).find(k => C[id][k]); return k ? POR[k] : nm(id);
}
/* de dónde sale: la carta, el líder, el cartel de la ley o, en una sinergia, otro del mismo tipo */
function fuente(e, i) {
  const [o, t] = e.by || []; if (!o) return null; if (o !== 'syn') return mid(o) || (SITIO[o] && [...SITIO[o]]);
  const p = shown.p.findIndex(P => P.board.some(m => 'm' + m.u === e.r)), L = p < 0 ? [] : shown.p[t === 'Internacional' ? 1 - p : p].board.filter(m => isT(m.id, t) && !m.jail && 'm' + m.u !== e.r); return L.length ? mid('m' + L[i % L.length].u) : null;
}
const luz = (x, y, w, c, h = '') => { const d = document.createElement('div'); d.className = 'luz ' + c; d.style.cssText = `left:${x - w / 2}px;top:${y - w / 2}px;width:${w}px;height:${w}px`; d.innerHTML = h; fx.append(d); return d; };
/* la estela: una flecha con cola que vuela hasta quien sube o baja */
async function estela(o, b, mal, ms, z, u) {
  const dx = b[0] - o[0], dy = b[1] - o[1], D = Math.hypot(dx, dy), alto = Math.min(110, 26 + D * .18), F = Array.from({ length: 11 }, (_, i) => { const q = i / 10; return { transform: `translate(${dx * q}px,${dy * q - alto * 4 * q * (1 - q)}px)` }; }), dur = (380 + Math.min(240, D * .45)) * z, c = mal ? 'baja' : '';
  const L = Array.from({ length: 7 }, (_, i) => { const d = luz(o[0], o[1], u * (i ? .2 - i * .02 : .4), c + (i ? '' : ' fl0'), i ? '' : '<i></i>'); return d.animate(F.map((f, j) => ({ ...f, opacity: i ? .85 - i * .1 : 1 })), { duration: dur, delay: (ms + i * 26) * z, easing: 'cubic-bezier(.4,.05,.65,.95)', fill: 'both' }).finished.catch(() => { }).then(() => d.remove()); });
  await L[0];
}
/* llega: brinca, brilla, suben (o bajan) flechas y los números cambian en ese momento */
function llega(e, z, u, soft) {
  const m = mid(e.r); if (!m) return; const el = m[2], b = m[3], mal = e.a < 0 || !e.a && e.h < 0, c = mal ? 'baja' : '', q = causa(e.by, e.r);
  if (!e.ya) for (const [s, n] of [['.at', e.a], ['.hp', e.h]]) { const x = el.querySelector(s); if (x && n) { x.textContent = Math.max(0, +x.textContent + n); x.classList.toggle('up', n > 0); } }
  pop('fl x brt ' + c, `${/este turno/.test(e.x) ? `+${e.a} este turno` : e.a || e.h ? dlt(e.a, e.h) : 'Sin cambios'}${q ? `<small>${q}</small>` : ''}`, Math.max(60, Math.min(innerWidth - 60, m[0])), m[1] - 10, 1900, `max-width:${Math.max(86, u * 1.12)}px`);
  const r = document.createElement('div'); r.className = 'halo ' + c; r.style.cssText = `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`; fx.append(r); r.animate([{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1.04, offset: .25 }, { opacity: 0, scale: 1.16 }], { duration: 760 * z, easing: 'ease-out', fill: 'both' }).finished.catch(() => { }).then(() => r.remove());
  tone(mal ? 300 : 520, .12, 'triangle', .1, 0, mal ? 150 : 880); if (soft) return;
  el.animate(mal ? [{ scale: 1 }, { scale: .88, offset: .3 }, { scale: 1 }] : [{ scale: 1 }, { scale: 1.17, offset: .3 }, { scale: .97, offset: .7 }, { scale: 1 }], { duration: 420 * z, easing: 'ease-out' });
  for (let i = 0; i < 5; i++) { const x = b.left + b.width * (.12 + i * .19), y = mal ? b.top + b.height * .2 : b.bottom - b.height * .15, d = luz(x, y, u * .17, 'pta ' + c), s = mal ? 1 : -1; d.animate([{ transform: 'none', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translateY(${s * b.height * (.55 + i % 2 * .2)}px)`, opacity: 0 }], { duration: 620 * z, delay: i % 3 * 70 * z, fill: 'both' }).finished.catch(() => { }).then(() => d.remove()); }
}
/* lanzado: ya ha volado un objeto suyo, así que no hace falta la estela */
async function potencia(L, lanzado) {
  const id = run, soft = calm.matches, z = (set.fast ? .6 : 1) * (Q.length ? .75 : 1), u = parseFloat(getComputedStyle($('#game')).getPropertyValue('--u')) || 90, da = new Set(); unlink();
  await Promise.all(L.map(async (e, i) => {
    const t = mid(e.r), o = lanzado ? null : fuente(e, i); if (!t) return;
    if (o && o[2] !== t[2] && !soft) { if (o[2] && !da.has(o[2])) { da.add(o[2]); o[2].animate([{ scale: 1 }, { scale: 1.12, offset: .35 }, { scale: 1 }], { duration: 340 * z }); } await estela(o, t, e.a < 0 || !e.a && e.h < 0, i * 80, z, u); }
    if (id === run && $('#game')) llega(e, z, u, soft);
  }));
  if (id === run) await wait(420);
}
/* dos esbirros se pegan: se juntan, desaparecen en una nube de polvo a golpes y vuelven a su sitio */
async function rina(e) {
  const A = [mid(e.a), mid(e.b)]; if (!A[0] || !A[1]) return; const w = A[0][3].width, x = (A[0][0] + A[1][0]) / 2, y = (A[0][1] + A[1][1]) / 2, filas = new Set(A.map(m => m[2].parentNode));
  const van = A.map((m, i) => { const s = m[0] < x || m[0] === x && !i ? -1 : 1; return `translate(${x + s * w * .2 - m[0]}px,${y - m[1]}px) rotate(${-s * 10}deg)`; }), echa = A.map((m, i) => { const s = m[0] < x || m[0] === x && !i ? -1 : 1; return `translate(${s * w * .22}px,0) rotate(${s * 9}deg)`; });
  unlink(); filas.forEach(f => f.classList.add('atkr')); A.forEach(m => m[2].style.zIndex = 60); noise(.2, .16, 700);
  await Promise.all(A.map((m, i) => anim(m[2], [{ transform: 'none' }, { transform: echa[i], offset: .45 }, { transform: van[i] }], 420)));
  const d = document.createElement('div'); d.className = 'rina'; d.style.cssText = `left:${x}px;top:${y}px;--w:${w}px`;
  d.innerHTML = '<div>' + Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = i < 7 ? .3 : .74; return `<i class="${i % 3 ? '' : 'os'}" style="left:${Math.cos(a) * r * 1.2}em;top:${Math.sin(a) * r * .78}em;--t:${(i < 7 ? 1 : .55) + (i * 7 % 5) * .1};animation-delay:-${i * 67}ms"></i>`; }).join('') + '</div>' + Array.from({ length: 18 }, (_, i) => `<u style="--a:${i * 137}deg;--t:${.5 + i % 4 * .3};animation-delay:-${i * 53}ms"></u>`).join(''); fx.append(d);
  const T = (calm.matches ? .4 : set.fast ? .6 : 1) * 1300, fin = performance.now() + T, voces = shuffle(['¡Zas!', '¡Pum!', '¡Toma!', '¡Ay!', '¡Mentira!', '¡Fuera!']); let k = 0;
  anim(d, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], 200);
  const baila = calm.matches ? [] : A.map((m, i) => m[2].animate([0, 1, 2, 3, 4].map(j => ({ transform: `${van[i]} translate(${(j % 2 ? 1 : -1) * w * .09}px,${(j % 3 - 1) * w * .07}px) rotate(${(j % 2 ? 1 : -1) * 13}deg)` })), { duration: 260, iterations: Infinity }));
  while (performance.now() < fin && d.isConnected) {
    sfx.punetazo(k); if (k % 2 === 0) quake(4 + k % 3 * 2);
    const a = k * 2.2 + Math.random(), v = document.createElement(k % 2 ? 'em' : 'b'); if (k % 2) v.textContent = '★'; else v.textContent = voces[k / 2 % voces.length]; fx.append(v); v.className = 'golpe'; v.style.cssText = `left:${x}px;top:${y}px;font-size:${w * (k % 2 ? .34 : .3)}px`;
    const u = Math.cos(a) * w * 1.05, z = Math.sin(a) * w * .72; anim(v, [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(-50%,-50%) translate(${u}px,${z}px) scale(1.15) rotate(${Math.random() * 30 - 15}deg)`, opacity: 1, offset: .45 }, { transform: `translate(-50%,-50%) translate(${u * 1.12}px,${z * 1.12}px) scale(1)`, opacity: 0 }], 620).then(() => v.remove());
    k++; await new Promise(r => setTimeout(r, 105 + Math.random() * 60));
  }
  baila.forEach(b => b.cancel()); sfx.punetazo(0, 1); quake(12);
  anim(d, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], 380).then(() => d.remove());
  await Promise.all(A.map((m, i) => anim(m[2], [{ transform: van[i] }, { transform: 'none' }], 300))); A.forEach(m => { m[2].getAnimations().forEach(a => a.cancel()); m[2].style.zIndex = ''; }); filas.forEach(f => f.classList.remove('atkr'));
}
/* Dani Desalojo: dos porteros de guiñol, inventados, entran por los lados, levantan la carta y la llevan a la mano de su dueño */
const PORTERO = (piel, pelo, izq) => {
  const g = izq ? '' : ' transform="matrix(-1 0 0 1 120 0)"', k = 'stroke="#14100e" stroke-width="3" stroke-linejoin="round"';
  return [`<svg viewBox="0 0 120 170" aria-hidden="true"><g${g}><g class="pierna"><path d="M38 108h22l-2 50h-20z" fill="#2b3340" ${k}/><path d="M34 156h28v10H30q0-8 4-10z" fill="#14171b" ${k}/></g><g class="pierna otra"><path d="M62 108h22l0 50h-20z" fill="#343e4d" ${k}/><path d="M60 156h28q5 2 5 10H60z" fill="#14171b" ${k}/></g><path d="M26 62q-19 4-20 24-1 14 11 21l11-11q-5-5-3-11z" fill="${piel}" ${k}/><path d="M22 58q14-13 38-13t38 13q9 9 4 26l-13 32H32L18 84q-5-17 4-26z" fill="#1f2229" ${k}/><path d="M38 66q11 8 21 1 11 7 22-1" fill="none" stroke="#454b57" stroke-width="3" stroke-linecap="round"/><path d="M59 70v32M48 88h22M49 98h20" stroke="#454b57" stroke-width="2.4" stroke-linecap="round"/><path d="M45 34h30l5 15q-20 10-40 0z" fill="${piel}" ${k}/><path d="M38 24q0-21 22-21t22 21q0 23-22 23T38 24z" fill="${piel}" ${k}/>${pelo ? `<path d="M38 22q-1-20 22-20t22 20q-5-9-10-10-12 4-24 0-6 2-10 10z" fill="${pelo}" ${k}/>` : '<path d="M48 11q6-5 13-4" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".75" fill="none"/>'}<path d="M41 21h38v5q-2 7-9 7t-9-8h-2q-2 8-9 8t-9-7z" fill="#0d0f12"/><path d="M46 24l5-1M66 24l5-1" stroke="#8b959e" stroke-width="2" stroke-linecap="round"/><path d="M53 40q8-4 15 0" stroke="#5e1420" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M38 27q-5 8 1 14t2 12" fill="none" stroke="#e9dcc3" stroke-width="2"/></g></svg>`,
    `<svg viewBox="0 0 120 170" aria-hidden="true"><g${g}><path d="M84 58q18 0 22 17l6 18-17 9-15-20z" fill="${piel}" ${k}/><path d="M80 52q17 0 23 16l-20 12q-9-9-9-20z" fill="#1f2229" ${k}/><path d="M97 88q14-7 21 1 5 8-1 15-8 6-17 2-8-8-3-18z" fill="${piel}" ${k}/><path d="M106 90l9 3M105 96l11 2M106 102l8 0" stroke="#14100e" stroke-width="2" stroke-linecap="round"/></g></svg>`];
};
async function desaloja(e) {
  const o = mid(e.r); if (!o) return; const [x, y, el, r] = o, mia = e.p === view, D = ((mia ? $('#hand') : $('.rmano')) || $('#h' + e.p))?.getBoundingClientRect(); if (!D) return; unlink();
  const w = r.width, h = w * 1.72, W2 = h * 120 / 170, my = D.top + D.height / 2, tx = D.left + D.width / 2 - x, ty = Math.max(h * .58 + 4, Math.min(innerHeight - h * .47, my)) - y, cae = my - y - ty, sep = w * .5 + W2 * .3;
  const box = document.createElement('div'), c = el.cloneNode(true), L = [['#e8ab82', '', 1], ['#a8683f', '#1c1512', 0]].map(([p, q, i]) => PORTERO(p, q, i)); box.className = 'desa'; box.style.cssText = `left:${x}px;top:${y}px;--u:${el.offsetWidth / .98}px`;
  c.removeAttribute('id'); c.className = el.className.replace(/\b(new|shake|lk|go|ok)\b/g, ''); c.style.cssText = `position:absolute;left:${-w / 2}px;top:${-r.height / 2}px;margin:0;width:${w}px;height:${r.height}px`;
  const capa = (j, i) => { const d = document.createElement('div'); d.className = 'port'; d.innerHTML = L[i][j]; d.style.cssText = `width:${W2}px;height:${h}px;left:${(i ? sep : -sep) - W2 / 2}px;top:${-h * .56}px`; return d; };
  const at = [0, 1].map(i => capa(0, i)), de = [0, 1].map(i => capa(1, i)); box.append(...at, c, ...de); fx.append(box); el.style.visibility = 'hidden';
  const fuera = i => (i ? innerWidth - x + W2 * 1.5 : -x - W2 * 1.5) - (i ? sep : -sep), pasos = n => { for (let k = 0; k < n; k++) setTimeout(() => { noise(.07, .3, 260 + k % 2 * 80); tone(70, .08, 'sine', .16, 0, 42); }, k * 135 * (set.fast ? .55 : 1)); };
  const van = (m, a, b, ms) => Promise.all([0, 1].flatMap(i => m[i].map(d => anim(d, [{ transform: `translateX(${a(i)}px)` }, { transform: `translateX(${b(i)}px)` }], ms)))), P = [0, 1].map(i => [at[i], de[i]]);
  box.classList.add('anda'); pasos(4); await van(P, fuera, () => 0, 560); box.classList.remove('anda'); if (!box.isConnected) return;
  /* la agarran y la levantan */
  sfx.punetazo(0, 1); quake(5); const v = document.createElement('b'); v.className = 'golpe'; v.textContent = '¡Andando!'; v.style.cssText = `left:${x}px;top:${y - h * .62}px;font-size:${Math.max(17, w * .24)}px`; fx.append(v);
  anim(v, [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(-5deg)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-4deg)', opacity: 1, offset: .8 }, { transform: 'translate(-50%,-90%) scale(1)', opacity: 0 }], 900).then(() => v.remove());
  const alza = -w * .2; await anim(c, [{ transform: 'none' }, { transform: 'rotate(-7deg)', offset: .25 }, { transform: 'rotate(7deg)', offset: .5 }, { transform: `translateY(${alza}px) rotate(-3deg)` }], 420); if (!box.isConnected) return;
  /* se la llevan, y ella patalea */
  const pat = calm.matches ? null : c.animate([-5, 5, -5].map(g => ({ transform: `translateY(${alza}px) rotate(${g}deg)` })), { duration: 230, iterations: Infinity }), n = 8;
  box.classList.add('anda'); pasos(n); await anim(box, Array.from({ length: n + 1 }, (_, i) => ({ transform: `translate(${tx * i / n}px,${ty * i / n - (i % 2 ? w * .07 : 0)}px) rotate(${i && i < n ? (i % 2 ? 3 : -3) : 0}deg)`, easing: 'linear' })), 1150); box.classList.remove('anda'); pat?.cancel(); if (!box.isConnected) return;
  /* la sueltan en la mano y se van */
  pop('fl x', '¡Desalojado!', Math.max(80, Math.min(innerWidth - 80, x + tx)), y + ty + (mia ? -h * .72 : h * .5), 1100);
  await anim(c, [{ transform: `translateY(${alza}px)` }, { transform: `translateY(${-alza * .5}px) rotate(5deg)` }], 170); sfx.card(); await anim(c, [{ transform: `translateY(${-alza * .5}px) rotate(5deg)`, opacity: 1 }, { transform: `translateY(${cae * .75}px) scale(.75) rotate(-12deg)`, opacity: 1, offset: .7 }, { transform: `translateY(${cae}px) scale(.45)`, opacity: 0 }], 330);
  box.classList.add('anda'); pasos(3); const cx = i => (i ? innerWidth - x - tx + W2 * 1.5 : -x - tx - W2 * 1.5) - (i ? sep : -sep); van(P, () => 0, cx, 520).then(() => box.remove()); await wait(calm.matches ? 700 : 180);
}
/* sale de la cárcel: cae el candado, la reja gira sobre las bisagras y vuelve el color */
async function abreCelda(el) {
  const im = el.querySelector('.im'), r = im.getBoundingClientRect(), d = document.createElement('div'); d.className = 'celda'; d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--u:${el.offsetWidth / .98}px`;
  d.innerHTML = `<div class="hoja"><div class="rejas"></div></div><div class="cand">${CAND}</div>`; fx.append(d);
  im.style.filter = 'grayscale(1) brightness(.75)'; for (let i = 0; i < 12 && fx.querySelector('.ban'); i++) await wait(80); im.style.filter = ''; if (!d.isConnected) return; sfx.reja(); // espera a que se quite el cartel del turno
  anim(im, [{ filter: 'grayscale(1) brightness(.75)' }, { filter: 'grayscale(1) brightness(.85)', offset: .35 }, { filter: 'none' }], 1250).then(() => im.getAnimations().forEach(a => a.cancel()));
  anim(d.querySelector('.cand'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14%) rotate(-14deg)', opacity: 1, offset: .3 }, { transform: 'translateY(190%) rotate(50deg)', opacity: 0 }], 520);
  await anim(d.querySelector('.hoja'), [{ transform: 'perspective(520px) rotateY(0deg)' }, { transform: 'perspective(520px) rotateY(-24deg)', offset: .3 }, { transform: 'perspective(520px) rotateY(-32deg)', offset: .45 }, { transform: 'perspective(520px) rotateY(-112deg)', offset: .9 }, { transform: 'perspective(520px) rotateY(-104deg)' }], 1000, 240);
  await anim(d, [{ opacity: 1 }, { opacity: 0 }], 260); d.remove();
}
async function playEv(evs) {
  const id = run; let prev = '', back = null, suelta = -1; const T = tandas(evs), B = brotes(evs);
  for (const e of evs) {
    if (id !== run || !$('#game')) return;
    if (sube(e) && !B.has(e)) continue; // ya ha salido con las de su causa
    if (back && e.t !== 'dmg' && e.t !== 'atk') { const f = back; back = null; await f(); if (id !== run || !$('#game')) return; if (e.t === 'die') await wait(60); }
    else if (['dmg', 'die'].includes(prev) && prev !== e.t && e.t !== 'heal') await wait(prev === 'dmg' ? 330 : 300);
    if (T.has(e)) { await lanza(e.by, T.get(e)).catch(() => { }); if (id !== run || !$('#game')) return; }
    prev = e.t;
    if (B.has(e)) { await potencia(B.get(e), T.has(e)); if (id !== run || !$('#game')) return; }
    else if (e.t === 'sync') render(e.s);
    else if (e.t === 'draw') { if (suelta === e.p && !e.deck) suelta = -1; else await flyDraw(e); } // la que traen los porteros ya ha llegado
    else if (e.t === 'desalojo') { await desaloja(e); suelta = e.p; if (id !== run || !$('#game')) return; }
    else if (e.t === 'raid') await raid(e.u);
    else if (e.t === 'pelea') { await rina(e); if (id !== run || !$('#game')) return; }
    else if (e.t === 'chaq') await chaqueta(e);
    else if (e.t === 'doom') await doom(e.u);
    else if (e.t === 'doomall') await doomAll();
    else if (e.t === 'plaga') await PLAGA[e.k]();
    else if (e.t === 'fat') await quemaVoto(e);
    else if (e.t === 'tira') { await quemaCarta(e); if (id !== run || !$('#game')) return; }
    else if (e.t === 'dmg') { const m = mid(e.r); if (m) { pop('fl', '-' + e.n, Math.max(26, Math.min(innerWidth - 26, m[0])), m[1]); m[2].classList.remove('shake'); void m[2].offsetWidth; m[2].classList.add('shake'); if (e.r[0] === 'h') { /* primero gasta el Aforamiento; la Vida puede quedar en negativo */ const u = m[2].querySelector(':scope > u'), b = m[2].querySelector(':scope > b'), g = u ? Math.min(+u.textContent, e.n) : 0; if (u) { u.textContent -= g; if (u.textContent === '0') u.remove(); } if (b) b.textContent -= e.n - g; } else { const n = m[2].querySelector('.hp'); if (n) n.textContent = Math.max(0, +n.textContent - e.n); } sfx.hit(); } }
    else if (e.t === 'heal') { const m = mid(e.r); if (m) pop('fl h', '+' + e.n, m[0], m[1]); sfx.heal(); await wait(220); }
    else if (e.t === 'fx') { const m = mid(e.r); if (m && e.x === '¡En libertad!') { await abreCelda(m[2]); if (id !== run || !$('#game')) return; } if (m) { pop('fl x', e.x, Math.max(80, Math.min(innerWidth - 80, m[0])), m[1] - 14, 1100); if (e.x === 'Inmune') m[2].querySelector('.cup')?.animate([{ scale: 1, filter: 'brightness(1)' }, { scale: 1.16, filter: 'brightness(2.2)', offset: .25 }, { scale: 1, filter: 'brightness(1)' }], { duration: 480, easing: 'ease-out' }); } await wait(230); }
    else if (e.t === 'atk') { const a = $('#m' + e.u); if (a) chant('m' + e.u, a.parentNode.id === 'b0' ? view : 1 - view, a.dataset.insp); back = await strike(e); }
    else if (e.t === 'die') { const m = $('#m' + e.u); if (m?.dataset.insp === 'rufete' && !cusd('rufete')) { await udef(m); if (id !== run || !$('#game')) return; } const ad = m && !cusd(m.dataset.insp) && ADIOS[m.dataset.insp]; if (ad) { bubble(m.id, [ad[0]]); sfx.talk(C[m.dataset.insp].n); m.classList.add('shake'); await wait(1500); if (id !== run || !$('#game')) return; } m && apunta('m' + e.u); m?.classList.add('dead'); sfx.die(); }
    else if (e.t === 'azar') { sfx.gavel(); pop('show', cardH(e.id, { big: 1 }), innerWidth / 2, innerHeight * .44, set.fast ? 700 : 1300, '--d:' + (set.fast ? .7 : 1.3) + 's'); $('#say').textContent = 'Sale ' + C[e.id].n; await wait(1150); }
    else if (e.t === 'cast') { sfx.card(); if (e.id === 'reconquista') chantAll(e.p, 'jinete', 1900); if (e.id === 'mani') chantAll(e.p, 'pancarta', 1900); if (e.id === 'marea') setTimeout(() => { const x = $('#game') && near(e.p, 'pancarta'); if (x) bubble(x.id, LEMA0); }, set.fast ? 1100 : 1900); if (e.id === 'jarabe') reply('jarabe'); if (e.id === 'hemeroteca') setTimeout(() => $('#game') && bubble('h' + e.p, fresh('arch', ARCH)), 700); const su = pega(C[e.id]) ? suman(shown, e.p) : []; su.forEach(m => $('#m' + m.u)?.classList.add('suma')); if (e.p !== view) { pop('show', cardH(e.id, { big: 1, mas: su.length && sumaD(shown, e.p) }), innerWidth / 2, innerHeight * .44, set.fast ? 700 : 1300, '--d:' + (set.fast ? .7 : 1.3) + 's'); $('#say').textContent = 'El rival juega ' + C[e.id].n; await wait(1150); } if (e.sp) sfx.gavel(); }
    else if (e.t === 'say') { const pl = $('#m' + e.u)?.parentNode.id === 'b0' ? view : 1 - view; const rv = S.p[1 - pl].hero, fx1 = !cusd(e.id) && (FIJA[e.id] || HERO[rv].s === 'D' && SIEMPRE[e.id]); const ph = fx1 || phrase(e.id, SAYS[e.id] || [], rv); if (ph?.[5]) { grita('m' + e.u, ph[0]); await wait(1100); if (id !== run || !$('#game')) return; } else if (ph) { bubble('m' + e.u, ph); sfx.talk(C[e.id].n); } reply(e.id); if (ph) await wait(250); for (const t of synTs(C[e.id])) await cheer(e.u, t); }
    else if (e.t === 'scandal') { const m = mid('h' + e.p); if (m) pop('fl x', '¡Último escándalo de ' + C[e.id].n + '!', innerWidth / 2, innerHeight * (e.id === 'gimienez' ? .64 : .5), 1200, 'width:max-content;max-width:92vw;white-space:normal;text-align:center'); await wait(350); }
    else if (e.t === 'pow') { const m = mid('h' + e.p); if (m) bubble('h' + e.p, phrase(S.p[e.p].hero, LORE[S.p[e.p].hero].filter(x => x[0].length < 90), S.p[1 - e.p].hero) || [HERO[S.p[e.p].hero].pn]); sfx.coin(); if (S.p[e.p].hero === 'mariscal') chantAll(e.p, 'jinete', 1400); sfx.talk(HERO[S.p[e.p].hero].n); await wait(420); }
    else if (e.t === 'maj') { const own = M.ai && e.p === 0; sfx.gavel(); sfx.coin(); pop('show', `<article class="majo"><h3>${own ? '¡Dominas el Congreso!' : HERO[S.p[e.p].hero].n + ' domina el Congreso'}</h3><p>${own ? 'Tienes' : 'Tiene'} ${MAJ} escaños o más, así que ${own ? 'recibes' : 'recibe'} esta carta. Solo pasa una vez por partida.</p>${cardH('decreto')}<p><b>${C.decreto.x}</b></p></article>`, innerWidth / 2, innerHeight * .46, set.fast ? 2400 : 4200, '--d:' + (set.fast ? 2.4 : 4.2) + 's'); await wait(set.fast ? 4400 : 3900); }
    else if (e.t === 'news') { const n = NEWS[e.id]; sfx.gavel(); pop('show', `<article class="pap" style="width:min(88vw,420px)"><header>Ley de ${HERO[S.p[e.p].hero].n}</header><h3>${n.n}${e.x2 ? ' ×2' : ''}</h3><p><b>${leyX(e.id, e.x2)}</b></p></article>`, innerWidth / 2, innerHeight * .45, set.fast ? 1300 : 2600, '--d:' + (set.fast ? 1.3 : 2.6) + 's'); await wait(2500); }
    else if (e.t === 'turn') { if (e.p === view) { if (S.act === view && !S.over && !S.vote) { busy = false; live(); } pop('ban', 'Tu turno', 0, innerHeight * .42, 1000, 'left:0;'); sfx.coin(); await wait(650); } }
  }
  if (back) await back(); else if (prev === 'dmg') await wait(300);
}
/* cuánto se juega contra la máquina: se avisa al empezar, al salir y al acabar. Solo en la web publicada (RED.hay) */
let rato = 0;
const crono = () => { const t = Date.now(); if (M?.pid) M.seg = (M.seg || 0) + Math.min(t - rato, 120e3) / 1000; rato = t; };
function informa(fin = '') { if (!RED.hay || !M?.pid || M.net || M.prueba || !S) return; crono(); RED.apunta({ id: M.pid, nombre: mote(), modo: M.camp ? 'campaña' : 'rápida', lider: S.p[0].hero, rival: S.p[1].hero, nivel: M.lvl || 0, etapa: M.st || 0, seg: M.seg, fin }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) rato = Date.now(); else if (M?.pid && S && !S.over) { informa(); store(); } });
function store() { if (M?.net || M?.prueba) return; crono(); save('match', M && S && !S.over ? { M, S: snap(S), view } : null); }
/* reproduce las tandas en orden, una detrás de otra */
const play = evs => new Promise(ok => { evs.ok = ok; Q.push(evs); live(); pump(); });
async function pump() {
  if (pumping === run) return; const id = pumping = run;
  while (Q.length) { cur = Q.shift(); const b = cur; live(); await playEv(b); if (id !== run) return; b.ok(); }
  cur = null; pumping = 0;
}
const playing = () => Q.length || pumping === run || aiOn === run;
/* la jugada se resuelve al momento y su animación se pone en cola: se puede seguir jugando mientras se ve */
async function doAct(A) {
  if (M.net) return manda(A);
  const id = run; sel = null; if (!drag?.held) unspect(); arrow(); mark(); const was = S.act, evs = step(() => act(S, A)); evs.A = A; store();
  if (A.t === 'end' || A.t === 'law' || S.over || S.vote) busy = true;
  await play(evs); if (id !== run || playing()) return; busy = false; render();
  return settle(was);
}
/* decide quién sigue: final, votación o IA */
function settle(was = S.act) {
  if (S.over) return finish();
  if (M.net && (S.vote ? S.vote.by : S.act) === 1) return aviso(S.vote ? 'El rival está eligiendo la ley' : '');
  if (S.vote) return M.ai && S.vote.by === 1 ? aiTurn() : ballot();
  if (M.ai && S.act === 1) return aiTurn();
}
function ballot() {
  const V = S.vote, h = HERO[S.p[V.by].hero]; render(); sfx.gavel();
  dialog('Votación en el Congreso', `<p><b>${h.n}</b> ${V.vo ? 'ha jugado «Se compran votos»' : V.tie ? 'gana el sorteo, porque hay empate a escaños,' : `tiene más escaños (${seats(S, V.by)} a ${SEATS - seats(S, V.by)})`} y elige la ley${V.vo ? ', con <b>efecto doble</b>' : ''}. Vale para los dos durante tres rondas.</p><div class="laws">${V.o.map(id => `<button data-law="${id}"><b>${NEWS[id].n}${V.vo ? ' ×2' : ''}</b><span>${leyX(id, V.vo)}</span></button>`).join('')}</div>`, [['Ver la mesa', () => { close(); const b = document.createElement('button'); b.className = 'btn'; b.id = 'back'; b.textContent = 'Volver a la votación'; $('#game').append(b); b.onclick = () => { b.remove(); ballot(); }; }]]);
  modal.querySelectorAll('[data-law]').forEach(b => b.onclick = () => { close(); doAct({ t: 'law', id: b.dataset.law }); });
}
async function aiTurn() {
  const id = run; if (aiOn === run) return; aiOn = run; busy = true; render(); await wait(650); let n = 0;
  while (id === run && !S.over && (S.vote ? S.vote.by === 1 : S.act === 1)) {
    const A = n++ > 40 ? { t: 'end' } : think(S, M.lvl), e = step(() => act(S, A)); if (e.some(x => x.t === 'turn')) n = 0; store(); await play(e); if (id !== run) return; if (S.act === 1 && !S.over) await wait(280);
  }
  if (id !== run) return; aiOn = 0; if (playing()) return; busy = false; render(); settle();
}

/* ---------- entrada: toque, arrastre y teclado ---------- */
let drag = null, sinMenu = 0;
document.addEventListener('contextmenu', e => { if (performance.now() - sinMenu < 800) e.preventDefault(); });
function arrow(a, b) { const s = $('#arrow'); if (!a) { s.style.display = 'none'; return; } s.style.display = 'block'; s.firstElementChild.setAttribute('d', `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${Math.min(a[1], b[1]) - 50} ${b[0]} ${b[1]}`); s.lastElementChild.setAttribute('cx', b[0]); s.lastElementChild.setAttribute('cy', b[1]); }
function choose(el) {
  if (el.dataset.h) { const h = S.p[view].hand.find(x => x.u === +el.dataset.h); if (!h) return null; if (!canPlay(S, view, h)) return { no: whyNot(h) }; return { k: 'hand', u: h.u, g: targets(S, view, C[h.id]), lib: sinObj(S, view, C[h.id]) }; }
  if (el.dataset.m) { const m = S.p[view].board.find(x => x.u === +el.dataset.m); if (!m) return null; if (!canAtk(m)) return { no: C[m.id].nk && !m.sil ? 'Es un edificio: no puede atacar' : m.jail ? 'Está en la cárcel' : m.fz ? 'Está imputado: este turno no ataca' : m.a < 1 ? 'No tiene Ataque' : m.at ? 'Ya ha atacado' : 'Acaba de llegar: ataca el próximo turno' }; return { k: 'min', u: m.u, g: atkTargets(S, view) }; }
  if (el.dataset.pow !== undefined) { if (!canPow(S, view)) return { no: S.news === 'apagon' ? 'Hay apagón: sin poderes' : S.p[view].pu ? 'Ya lo has usado este turno' : S.p[view].gold < powCost(S, view) ? 'Te falta Oro' : 'Ahora no tiene objetivo' }; return { k: 'pow', g: targets(S, view, HERO[S.p[view].hero]) }; }
}
/* lo elegido puede dejar de valer mientras se apunta: la mesa cambia con lo que llega del servidor */
const revisa = () => { if (!sel) return; const c = S && !S.over ? choose({ dataset: sel.k === 'hand' ? { h: sel.u } : sel.k === 'min' ? { m: sel.u } : { pow: '' } }) : null; sel = c && !c.no ? c : null; };
const whyNot = h => cost(S, view, h) > S.p[view].gold ? 'Te falta Oro' : !C[h.id].sp && S.p[view].board.length >= MAXB ? 'Tu mesa está llena' : C[h.id].sp && S.p[view].mudo ? 'Turno sin maniobras' : 'Ahora no tiene objetivo';
const fire = g => { const s = sel; sel = null; arrow(); if (s.k === 'hand') doAct({ t: 'play', u: s.u, g }); else if (s.k === 'min') doAct({ t: 'atk', u: s.u, g }); else doAct({ t: 'pow', g }); };
const tip = (el, t) => { const b = el.getBoundingClientRect(); pop('fl x', t, Math.max(130, Math.min(innerWidth - 130, b.left + b.width / 2)), b.top, 1100); };
const pickEl = t => t.closest?.('[data-h],[data-m],[data-pow],[data-r]');
document.addEventListener('pointerdown', e => {
  if (!$('#game') || !modal.hidden || e.target.closest('.mid button,.tools,.strip')) return;
  if (e.target.closest('#playit,#back')) return;
  const sy = e.target.closest('[data-syn]'); if (sy) { const q = sy.closest('#s1') ? 1 - view : view; dialog(q === view ? 'Tus sinergias' : 'Sinergias del rival', `<p>Cuentan los esbirros del mismo tipo que ${q === view ? 'tengas' : 'tenga'} en la mesa.</p>${synInfo(q, sy.dataset.syn)}`, [['Vale', close]]); return; }
  if (e.button) { if (sel && !drag) { sinMenu = performance.now(); sel = null; unspect(); mark(); } return; }
  const el = pickEl(e.target); if (!el || drag) return;
  try { el.releasePointerCapture(e.pointerId); } catch { }
  const d = drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY, dedo: e.pointerType !== 'mouse', on: false, fijo: !!sel?.g.length };
  /* mantener pulsado enseña la ficha de cualquier carta, sea de quien sea el turno */
  if (d.dedo && el.dataset.insp) d.t = setTimeout(() => { if (drag !== d || d.on || !$('#game') || !modal.hidden) return; d.held = true; sel = null; mark(); inspect(el.dataset.insp, el); }, HOLD);
});
/* la carta de la mano sigue al dedo o al ratón */
function lleva(d, x, y) {
  if (!d.carta) { const c = d.carta = document.createElement('div'), b = d.el.getBoundingClientRect(); c.id = 'lleva'; c.innerHTML = d.el.innerHTML; c.style.setProperty('--w', d.el.offsetWidth + 'px'); d.w = d.el.offsetWidth; d.h = d.el.offsetHeight; d.de = [b.left + b.width / 2, b.top + b.height / 2]; document.body.append(c); $(`[data-h="${sel.u}"]`)?.classList.add('ida'); }
  d.carta.style.transform = `translate(${x - d.w / 2}px,${y - d.h * (d.dedo ? .8 : .5)}px) scale(1.06)`;
}
function suelta(d, vuelve) {
  document.querySelectorAll('.ida').forEach(e => e.classList.remove('ida')); document.querySelectorAll('.apunta').forEach(e => e.classList.remove('apunta')); const c = d?.carta; if (!c) return; d.carta = null; if (!vuelve || calm.matches) return c.remove();
  c.animate([{}, { transform: `translate(${d.de[0] - d.w / 2}px,${d.de[1] - d.h / 2}px)`, opacity: .4 }], 160).finished.catch(() => { }).then(() => c.remove());
}
/* a qué objetivo se apunta: el que hay debajo o, si no hay ninguno, el válido más cercano a menos de media carta */
function objetivo(x, y) {
  if (!sel?.g.length) return null; const o = document.elementFromPoint(x, y)?.closest?.('[data-r]')?.dataset.r; if (o && sel.g.includes(o)) return o; if (o && o !== 'm' + sel.u) return null;
  let r = null, m = ($('#h' + view)?.offsetWidth || 90) * .45; for (const g of sel.g) { const b = $('#' + g)?.getBoundingClientRect(); if (!b) continue; const d = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)); if (d < m) { m = d; r = g; } } return r;
}
/* la flecha, de lo elegido a donde está el ratón o el dedo */
function sigueA(x, y) {
  const r = objetivo(x, y), q = r && $('#' + r), b = q?.getBoundingClientRect(), f = $(sel.k === 'hand' ? `[data-h="${sel.u}"]` : sel.k === 'min' ? '#m' + sel.u : '#s0 [data-pow]')?.getBoundingClientRect();
  document.querySelectorAll('.apunta').forEach(n => n !== q && n.classList.remove('apunta')); q?.classList.add('apunta'); hoverT(q);
  arrow(f ? [f.left + f.width / 2, f.top + f.height / 2] : [x, y], b ? [b.left + b.width / 2, b.top + b.height / 2] : [x, y]);
}
const noDrag = vuelve => { const d = drag; drag = null; clearTimeout(d?.t); arrow(); suelta(d, vuelve); return d; };
document.addEventListener('pointermove', e => {
  const d = drag;
  /* elegido con un clic: la flecha sigue al ratón hasta el segundo */
  if (!d && sel?.g.length && e.pointerType === 'mouse' && $('#game') && modal.hidden) { if (myTurn()) return sigueA(e.clientX, e.clientY); sel = null; unspect(); return mark(); }
  if (!d || e.pointerId !== d.id || !$('#game')) return;
  if (!d.on) {
    if (d.nope || Math.hypot(e.clientX - d.x, e.clientY - d.y) <= 10) return; clearTimeout(d.t);
    /* el segundo clic, aunque se mueva un poco, es para el objetivo */
    if (d.fijo && sel && (sel.g.includes(d.el.dataset.r) || !choose(d.el))) return;
    const c = myTurn() ? choose(d.el) : null; if (!c || c.no) { d.nope = true; if (c && !d.held) tip(d.el, c.no); return; }
    d.on = true; d.held = false; sel = c; unspect(); mark(); foresee(sel);
  }
  if (!sel) return; const { clientX: x, clientY: y } = e; if (!sel.g.length) { if (sel.k === 'hand') lleva(d, x, y); return; }
  sigueA(x, y);
});
document.addEventListener('pointercancel', e => { if (!drag || e.pointerId !== drag.id) return; noDrag(); sel = null; unspect(); mark(); });
document.addEventListener('pointerup', e => {
  if (drag ? e.pointerId !== drag.id : e.button > 0) return; const d = noDrag(true); if (!$('#game') || !modal.hidden) return;
  if (d?.held) return unspect();
  if (d?.on) {
    if (!sel) return; const x = e.clientX, y = e.clientY, r = objetivo(x, y); if (r) return fire(r);
    if (sel.k === 'hand' && sel.lib && !document.elementFromPoint(x, y)?.closest('#hand,#s0,.tools,.strip' + (sel.g.length ? ',[data-r],.mid button' : ''))) { document.querySelector('#lleva')?.remove(); return fire(); }
    sel = null; return mark();
  }
  if (d?.nope || e.target.closest?.('.mid button,.tools,.strip,#playit,#back,[data-syn]')) return; toca(pickEl(e.target), e);
});
/* lo que necesita objetivo se puede arrastrar o elegir con dos clics: el primero en quien apunta y el segundo en el objetivo. Lo demás se juega
   arrastrando, y un clic enseña su ficha. La excepción es un poder sin objetivo, que es un botón */
function toca(el, e) {
  revisa(); const c = myTurn() ? choose(el || document.body) : null, s = sel;
  if (s?.g.length && myTurn()) {
    const r = el ? el.dataset.r : objetivo(e.clientX, e.clientY); if (r && s.g.includes(r)) { unspect(); return fire(r); }
    /* un enemigo que no vale: se avisa y se sigue apuntando */
    if (el?.closest('#b1,#s1') && r) return tip(el, s.k === 'min' && s.g.every(g => S.p[1 - view].board.some(m => 'm' + m.u === g && m.bl)) ? 'Antes, quien tiene Bloquear' : 'No es un objetivo válido');
  }
  if (sel) { sel = null; mark(); } if (!el) return unspect();
  if (c?.k === 'pow' && !c.g.length) { sel = c; return fire(); }
  if (c?.g?.length && !(s && s.k === c.k && s.u === c.u)) {
    sel = c; unspect(); mark(); foresee(sel); sfx.card();
    /* en el móvil no hay ratón que enseñe la ficha: sale el texto en corto, salvo que tape a tu líder y sea un objetivo */
    if (el.dataset.insp && C[el.dataset.insp] && (c.lib || e.pointerType !== 'mouse') && !c.g.includes('h' + view)) { inspect(el.dataset.insp, el, c.lib ? '<button class="btn" id="playit">Jugar sin devolver</button>' : '', 1); const b = $('#playit'); if (b) b.onclick = () => fire(); }
    return;
  }
  const p = !c ? '' : c.no || (c.g.length ? '' : 'Arrástrala a la mesa para jugarla');
  if (el.dataset.insp) inspect(el.dataset.insp, el, p && `<div class="gl pista">${p}.</div>`);
}
/* con teclado se sigue eligiendo con Intro: primero la carta y luego el objetivo */
function tap(el) {
  if (!el) { sel = null; unspect(); mark(); return; }
  if (sel && el.dataset.r && sel.g.includes(el.dataset.r)) return fire(el.dataset.r);
  const c = myTurn() ? choose(el) : null, same = c && sel && c.k === sel.k && c.u === sel.u;
  if (same && c.k !== 'min' && !c.g.length) return fire();
  if (same) { sel = null; unspect(); return mark(); }
  sel = c && !c.no ? c : null; mark(); if (c?.no) tip(el, c.no);
  if (sel?.k === 'pow' && !sel.g.length) return fire();
  if (el.dataset.insp && sel?.k !== 'min') { inspect(el.dataset.insp, el, sel?.k === 'hand' && sel.lib ? `<button class="btn" id="playit">${sel.g.length ? 'Jugar sin devolver' : 'Jugar'}</button>` : '', sel?.k === 'hand' && sel.g.length); const b = $('#playit'); if (b) b.onclick = () => fire(); } else unspect();
  if (sel) foresee(sel);
}
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && sel?.g.length && !drag && $('#game') && modal.hidden) return hoverT(e.target); if (e.pointerType !== 'mouse' || sel || drag || !$('#game') || !modal.hidden) return; if (e.target.closest?.('.strip [data-l]')) return; const el = e.target.closest?.('[data-insp]'); if (!el) return unspect(); inspect(el.dataset.insp, el); nofc(); if (el.dataset.h && myTurn()) foresee(choose(el)); });
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || sel || drag || !$('#game') || !modal.hidden) return; const el = e.target.closest?.('[data-pow]'); if (el && myTurn()) foresee(choose(el)); });
document.addEventListener('keydown', e => {
  if (!$('#game') || !modal.hidden) return; const a = document.activeElement;
  if (e.key === 'Escape') { sel = null; unspect(); mark(); }
  else if ((e.key === 'Enter' || e.key === ' ') && pickEl(a)) { e.preventDefault(); tap(pickEl(a)); }
  else if (e.key.toLowerCase() === 'h') history_();
  else if (e.key.toLowerCase() === 'f' && myTurn()) doAct({ t: 'end' });
});
addEventListener('resize', () => layout());
/* en un móvil tumbado no caben las cartas, y una web no puede impedir que gire: se pide que lo pongan de pie */
const gira = () => { const o = screen.orientation?.type, l = o ? o.startsWith('landscape') : Math.abs(window.orientation || 0) === 90, v = l && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 500; if (v && drag) { noDrag(); sel = null; if (S) mark(); } $('#gira').hidden = !v; };
for (const q of ['resize', 'orientationchange']) addEventListener(q, gira); screen.orientation?.addEventListener?.('change', gira); gira();

/* ---------- diálogos ---------- */
/* si alguno de los botones solo cierra, sale también una cruz que se queda arriba al bajar */
const EQUIS = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>';
/* cruz de las pantallas del menú: se queda arriba al bajar */
const CRUZ = `<button class="bx" id="bk" aria-label="Cerrar">${EQUIS}</button>`;
function dialog(t, html, btns) { const x = btns.find(b => b[1] === close || b[0] === 'Listo'); modal.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="${t}">${x ? `<button class="bx" aria-label="Cerrar">${EQUIS}</button>` : ''}<h2>${t}</h2>${html}<div class="row">${btns.map((b, i) => `<button class="btn ${i ? 'alt' : ''}" data-b="${i}">${b[0]}</button>`).join('')}</div></div>`; modal.hidden = false; modal.scrollTop = 0; unspect(); if (x) modal.querySelector('.bx').onclick = x[1]; btns.forEach((b, i) => { modal.querySelector(`[data-b="${i}"]`).onclick = b[1]; }); modal.querySelector('.btn').focus({ preventScroll: true }); }
/* mano: mientras se elige la mano inicial, cerrar otra ventana (música, salir…) devuelve a ella */
let mano = null;
const hand0 = f => { mano = f; document.body.classList.toggle('mano', !!f); };
const close = () => { unspect(); if (mano) return mano(); modal.hidden = true; modal.innerHTML = ''; };
modal.addEventListener('pointerdown', () => { const t = $('#tl'); if (t && !t.hidden) { t.hidden = true; $('#td').setAttribute('aria-expanded', false); } });

/* ---------- partidas ---------- */
/* una carta que haya cambiado de bando se sustituye en los mazos guardados */
const okDeck = (h, d) => { const ok = new Set(POOL(HERO[h].s)); return d.map(c => ok.has(c) ? c : HERO[h].s === 'D' ? 'indalecio' : 'alan'); };
const otraVez = () => { if (M.prueba) return prueba(M.a.hero, M.b.hero); const a = { ...M.a, deck: M.a.mz ? M.a.deck : mazoVivo(M.a.hero) }, b = { ...M.b, deck: mazoVivo(M.b.hero) }; start(a, b, { ...M, a, b }); };
/* al elegir líder sale el recomendado, que cambia en cada partida, o uno de los mazos hechos, que es siempre igual (mz: su id) */
const deckOf = (h, mz) => { const m = mz && MZ.find(x => x.id === mz && x.h === h); return m && m.d.length === DECK ? [...m.d] : mazoVivo(h); };
/* quita de un mazo guardado lo que ya no pueda llevar: cartas que no existen, de otro bando o de más */
const limpiaMz = (h, d) => { const ok = new Set(paraMazo(h)), n = {}; return d.filter(c => ok.has(c) && (n[c] = (n[c] || 0) + 1) <= 2).slice(0, DECK); };
/* la primera vez se pasan los del editor antiguo, uno por líder; el recomendado no cuenta */
if (!Array.isArray(MZ)) { const v = load('decks', {}) || {}; MZ = Object.keys(v).filter(h => HERO[h] && v[h]?.length === DECK && [...v[h]].sort().join() !== autoDeck(h).sort().join()).map((h, i) => ({ id: 'v' + i, n: HERO[h].n, h, d: v[h] })); save('mazos', MZ); }
MZ = MZ.filter(m => m && HERO[m.h] && Array.isArray(m.d)).slice(0, MAXMZ).map(m => ({ id: String(m.id), n: String(m.n || HERO[m.h].n), h: m.h, d: limpiaMz(m.h, m.d) })); 
/* ---------- pruebas: solo en el PC de casa. El rival juega cartas pero no ataca. No se guarda ni cuenta ----------
   Primero salen las cartas nuevas (nw: 2, de los dos bandos), luego las retocadas y otra copia de las nuevas */
const HAYPRUEBAS = /^(localhost|127\.|192\.168\.|10\.|$)/.test(location.hostname);
const RETOCADAS = 'oscangutan ruis toni wsf colada silvan tallado titan broncasi gestora sefuerte bigotes copas felipe360 alan conseguiras alfonsi botella gurtel fango plasma perreo cordon kitchen'.split(' ');
const ULTIMAS = 'delval desokupa infovlogger iker tamayazo sarah telematico diferido hilillos borrado almeida aguirre casado votos cayetana semper millan figaredo meloni henar escanes hernand gata galeote petro'.split(' ');
function prueba(h, r) {
  const N = [...shuffle(ULTIMAS.slice(0, 5)), ...shuffle(ULTIMAS.slice(5)), ...shuffle(Object.keys(C).filter(i => C[i].nw === 2 && !ULTIMAS.includes(i)))], L = [...N, ...shuffle([...RETOCADAS]), ...shuffle([...N])], a = { hero: h, deck: L, maxg: 9 }, b = { hero: r, deck: mazoVivo(r), maxg: 9 }, T = newGame(a, b, 0), P = T.p[0];
  P.hand = L.splice(0, 8).map(id => ({ u: T.uid++, id, mod: 0 })); P.deck = L.reverse(); T.paz = 1; start(a, b, { ai: 1, lvl: set.lvl, a, b, prueba: 1 }, T);
}
const pruebas = () => heroSel('Pruebas: elige líder', async (h, b) => { const V = await alFrente(h, b); if (V) eligeRival(h, V, 1); }, null, 2);
function start(a, b, m, S0) {
  run++; Q = []; cur = null; hand0(null); close(); M = { ...m, motivo: 0, pid: 0, seg: 0, log: [], names: {}, said: {} }; view = 0; sel = null; busy = false; seen = new Set(); S = S0 || newGame(a, b); shell(); render(); music('game', 1);
  const mull = (p, out = new Set(), end) => {
    hand0(() => mull(p, out, end)); view = p; const hs = () => S.p[p].hand.filter(h => h.id !== 'sobre');
    const cell = h => `${cardH(h.id)}<span class="tx">${bold(C[h.id].x) || 'Sin efecto.'}</span>`;
    const words = () => { const g = gloss(hs().map(h => C[h.id].x).join(' ')); return g ? `<details class="wd"><summary>Qué significan las palabras en negrita</summary>${g}</details>` : ''; };
    dialog(`${HERO[S.p[p].hero].n}, tu mano inicial`, `<p id="mt">${S.start === p ? 'Empiezas tú.' : 'Juegas en segundo lugar. Para compensar, empiezas con una carta más, un Sobre (1 de Oro extra) y un Interventor 1/2 en la mesa.'} Toca las cartas que quieras cambiar.</p><div class="mul"><div class="pick">${hs().map(h => `<button data-x="${h.u}" class="${out.has(h.u) ? 'x' : ''}" aria-pressed="${out.has(h.u)}">${cell(h)}</button>`).join('')}</div><div ${dorso(p, 'deck big')} id="mdeck" aria-hidden="true"><i></i><i></i><i></i></div></div><div id="mw">${words()}</div>`, [['Me las quedo', go]]);
    const btn = modal.querySelector('[data-b]'), done = () => { if (M.net) return listo(); hand0(null); begin(); };
    if (out.size) btn.textContent = `Cambiar ${out.size}`; if (end) { btn.dataset.end = 1; btn.textContent = 'Empezar'; $('#mt').textContent = 'Ya has cambiado tus cartas. Puedes empezar.'; }
    modal.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { if (btn.disabled || btn.dataset.end) return; const id = +b.dataset.x; out.has(id) ? out.delete(id) : out.add(id); b.classList.toggle('x', out.has(id)); b.setAttribute('aria-pressed', out.has(id)); sfx.card(); btn.textContent = out.size ? `Cambiar ${out.size}` : 'Me las quedo'; });
    async function go() {
      if (btn.dataset.end || !out.size) return done();
      const id = run; btn.disabled = true; document.body.classList.remove('mano'); const sw = M.net ? await cambia([...out]) : mulligan(S, p, [...out]); if (id !== run) return; const dk = $('#mdeck').getBoundingClientRect();
      const to = c => { const r = c.getBoundingClientRect(); return `translate(${dk.left + dk.width / 2 - r.left - r.width / 2}px,${dk.top + dk.height / 2 - r.top - r.height / 2}px)`; }, el = n => modal.querySelector(`[data-x="${n}"]`);
      /* primero vuelven al mazo las descartadas */
      await Promise.all(sw.map(([o], i) => { const b = el(o), c = b.querySelector('.card'); b.classList.remove('x'); b.querySelector('.tx').textContent = ''; return anim(c, [{ transform: 'none' }, { transform: to(c) + ' scale(.45) rotateY(180deg)', opacity: 1, offset: .92 }, { transform: to(c) + ' scale(.45) rotateY(180deg)', opacity: 0 }], 430, i * 90); }));
      if (id !== run) return;
      /* después sale del mazo cada sustituta, boca abajo, y se da la vuelta */
      for (const [o, n] of sw) { const b = el(o); b.innerHTML = cell(n); const c = b.querySelector('.card'), t = b.querySelector('.tx'); t.style.opacity = 0; sfx.card(); await flip(c, to(c) + ' scale(.45)', 720); t.style.opacity = 1; b.classList.add('nu'); if (id !== run) return; }
      $('#mt').textContent = sw.length > 1 ? 'Estas son tus cartas nuevas. Ya puedes empezar.' : 'Esta es tu carta nueva. Ya puedes empezar.'; $('#mw').innerHTML = words(); btn.disabled = false; btn.dataset.end = 1; end = 1; out.clear(); document.body.classList.add('mano'); btn.textContent = 'Empezar'; btn.focus({ preventScroll: true });
    }
  };
  if (M.net && M.yacambio) { M.yacambio = 0; mull(0, new Set(), 1); } else if (M.prueba) begin(); else mull(0);
}
/* ---------- presentación: cara a cara, una frase real de cada uno y se abre el tablero ---------- */
async function intro() {
  const id = run, G = $('#game'), H = S.p.map(P => HERO[P.hero]), co = lados(H[0].id, H[1].id), st = M.camp ? M.riv : null, k = set.fast ? .6 : 1; let next = () => { }, off = false;
  const line = (a, b) => phrase(a, LORE[a].filter(x => !x[4] || x[2]), b) || [HERO[a].pn, ''];
  const ds = H[0].id === H[1].id || cusd(H[0].id) || cusd(H[1].id) ? [] : DUEL.filter(d => d.includes(H[0].id) && d.includes(H[1].id)), D = ds.length && (!bag.duel?.includes(ds[0][2].slice(0, 28)) || Math.random() < .5) ? fresh('duel', ds.map(d => [d[2], d])) [1] : null, first = D && D[0] === H[1].id ? 1 : 0;
  const q = D ? H.map((h, p) => [D[p === first ? 2 : 3], D[4]]) : [line(H[0].id, H[1].id), line(H[1].id, H[0].id)], half = (p, c) => `<div class="hf ${c} ${co[p]}"><div class="ray"></div><div class="pt">${art(H[p].id)}</div><div class="nmp"><h2>${H[p].n}</h2><p>${HINT[H[p].id]}</p></div><div class="qt"><p></p><small>${q[p][1]}</small></div></div>`;
  const V = document.createElement('div'); V.className = 'vs'; V.innerHTML = half(1, 'b') + half(0, 'a') + `<div class="seam"></div><div class="vsb">VS</div>${st ? `<div class="stg"><b>${st.n}</b> ${st.d}</div>` : ''}<div class="opn"><b>Se abre la sesión</b><span>${M.ai ? S.start === 0 ? 'Empiezas tú' : 'Empieza el rival' : `Empieza ${H[S.start].n}`}</span></div><button class="link skip">Saltar</button>`;
  app.append(V); G?.classList.add('hidn');
  const beat = ms => off ? Promise.resolve() : new Promise(r => { const t = setTimeout(r, ms * k); next = () => { clearTimeout(t); r(); }; }), ok = () => id === run && V.isConnected;
  const key = e => { if (e.key === 'Escape') { off = true; next(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } }; addEventListener('keydown', key, true);
  V.onclick = e => { if (e.target.closest('.skip')) off = true; next(); };
  try {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); V.classList.add('in'); noise(.4, .25, 500); await beat(620); if (!ok()) return;
    V.classList.add('hit'); sfx.gavel(); sfx.hit(); await beat(800);
    for (const p of [first, 1 - first]) {
      if (!ok()) return; if (off) break; const h = V.querySelector(p ? '.hf.b' : '.hf.a'), t = q[p][0], el = h.querySelector('.qt p'); V.classList.add('dim'); h.classList.add('on'); sfx.talk(H[p].n);
      let cut = false; const n = Math.max(1, Math.round(t.length / 34)); for (let i = 0; i <= t.length && !cut && !off; i += n) { if (!ok()) return; el.textContent = t.slice(0, i); if (i && i % (n * 14) === 0) sfx.talk(H[p].n); let went = true; const b = beat(30); const o = next; next = () => { went = false; o(); }; await b; if (!went) cut = true; }
      el.textContent = t; await beat(1100 + t.length * 24); h.classList.remove('on');
    }
    if (!ok()) return; if (!off) { V.classList.remove('dim'); V.classList.add('go'); sfx.gavel(); await beat(1000); }
    if (!ok()) return; G?.classList.remove('hidn'); V.classList.add('out'); noise(.45, .2, 420); $$ld(); await new Promise(r => setTimeout(r, off ? 380 : 620));
  } finally { removeEventListener('keydown', key, true); V.remove(); G?.classList.remove('hidn'); }
}
const $$ld = () => ['#h0', '#h1'].forEach((s, i) => $(s)?.animate([{ transform: 'scale(2.3)', opacity: 0 }, { transform: 'scale(2.3)', opacity: 1, offset: .3 }, { transform: 'scale(.94)', offset: .82 }, { transform: 'none' }], { duration: 620, delay: 90 + i * 70, fill: 'backwards', easing: 'cubic-bezier(.4,0,.6,1)' }));
async function begin(m) { const id = run; close(); view = 0; if (m) M.frena = []; const e = m ? pasoRed(m) : step(() => startTurn(S)); busy = true; if (!M.net) { M.pid = Array.from(crypto.getRandomValues(new Uint8Array(10)), n => n.toString(16).padStart(2, '0')).join(''); rato = Date.now(); informa(); } store(); if (!M.prueba) await intro(); if (id !== run) return; const pl = play(e); if (M.frena) { const L = M.frena; M.frena = null; L.forEach(deRed); } await pl; if (id !== run || playing()) return; busy = false; render(); settle(); }
function resume(o) { run++; rato = Date.now(); Q = []; cur = null; hand0(null); close(); M = o.M; S = o.S; S.ev = []; view = o.view; sel = null; busy = false; seen = new Set(); shell(); render(); music('game', 1); settle(); }

/* ---------- final: escrutinio y dos periódicos para un mismo hecho ---------- */
const low = (n, x) => n ? `${n}, ${x}` : 'ninguno';
/* good: ese periódico es el que va con quien gana */
function paper(name, good, w, l) {
  const W = HERO[S.p[w].hero], L = HERO[S.p[l].hero], A = S.p[w], B = S.p[l], same = W.s === L.s, hp = seats(S, w), tight = hp < 205, big = hp >= 260;
  const H = same ? good ? `${W.n} arrasa en una fiesta de la democracia interna` : `Guerra civil: ${W.n} fulmina a ${L.n}` : good ? tight ? pick([`${W.n} resiste y gana`, `Victoria épica de ${W.n}`]) : pick([`${W.n} hace historia`, `España despierta con ${W.n}`, `Clamor en las calles por ${W.n}`]) : tight ? pick([`${W.n} se aferra a una victoria pírrica`, `${L.n} gana moralmente`]) : pick([`Alarma tras el resultado de ${W.n}`, `¿Pucherazo? Las dudas sobre ${W.n}`]);
  const P = [good ? `Con ${hp} escaños, ${W.n} logra ${tight ? 'una mayoría ajustada pero valiosísima' : 'un respaldo rotundo'} en solo ${S.round} rondas.` : `${tight ? `${W.n} necesitó ${S.round} agónicas rondas para acabar con apenas ${hp} escaños.` : `Los ${hp} escaños de ${W.n} plantean serias dudas sobre la salud de la democracia.`}`,
    good ? `Maniobras de ${W.n}: ${A.spells}, «medidas valientes». Las del rival: ${B.spells}, «chanchullos».` : `Maniobras de ${W.n}: ${A.spells}, al borde del golpismo. Las de ${L.n}: ${B.spells}, en legítima defensa.`,
    good ? `Esbirros que perdió ${W.n}: ${low(A.lost, '«pasan a la empresa privada»')}. Los que perdió ${L.n}: ${low(B.lost, '«estaban amortizados»')}.` : `Esbirros que perdió ${W.n}: ${low(A.lost, 'y ninguna autocrítica')}. Los que perdió ${L.n}: ${low(B.lost, 'mártires de la causa')}.`];
  const who = good ? W : L, rq = cusd(who.id) ? null : pick(LORE[who.id].filter(x => !x[2] && !x[4] && x[0].length < 110)), q = rq ? `Hemeroteca de ${who.n}: «${rq[0]}» <small>${rq[1]}</small>` : '';
  return `<article class="pap"><header>${name}</header><h3>${H}</h3><figure>${art(good ? S.p[w].hero : S.p[l].hero)}<figcaption>${good ? W.n + ', radiante.' : L.n + ', con la cabeza alta.'}</figcaption></figure>${P.map(x => `<p>${x}</p>`).join('')}${q ? `<p>${q}</p>` : ''}</article>`;
}
/* si los dos son del mismo bando, los dos periódicos también */
function prensa(w, l) {
  const a = HERO[S.p[w].hero].s, b = HERO[S.p[l].hero].s;
  if (a !== b) return paper('El Periorito', a === 'I', w, l) + paper('La Razonada', a === 'D', w, l);
  return a === 'I' ? paper('Lo País', true, w, l) + paper('El Periorito', false, w, l) : paper('La Razonada', true, w, l) + paper('CBA', false, w, l);
}
/* rendirse contra la máquina: gana el rival y se acaba como cualquier otra partida */
function rinde() { if (!S || S.over) return close(); run++; Q = []; cur = null; hand0(null); sel = null; noDrag(); arrow(); close(); fx.innerHTML = habla.innerHTML = ''; S.vote = null; S.ev = []; S.over = 2 - view; busy = true; M.motivo = 'Te has rendido.'; render(); finish(); }
/* el líder vencido se despide con algo que dijo de verdad; un toque pasa a los periódicos */
function finish() {
  if (!M.net && !M.prueba) save('match', null); unspect(); aviso(''); const tie = S.over === 3, w = tie ? 0 : S.over - 1, l = 1 - w, won = !tie && w === 0;
  if (M.ai && !M.net && !M.prueba) { won ? rec.w++ : rec.l++; save('rec', rec); informa(M.motivo ? 'rinde' : tie ? 'empate' : won ? 'gana' : 'pierde'); }
  music('fin'); if (!set.mute && audio()) MUS.once(won ? 'gana' : 'pierde', ac, Math.max(mvol(), .32));
  if (won) for (let i = 0; i < 46; i++) pop('conf', '', Math.random() * innerWidth, 0, 4600, `top:-30px;--dx:${Math.random() * 160 - 80}px;animation-delay:${Math.random()}s;background:${pick(['#fff', '#fff', '#f3d6a0', '#f6b72e'])}`);
  const id = run, h = tie ? 0 : S.p[l].hero, q = h && (cusd(h) ? ['Me has vencido.'] : DESPEDIDA[h]); if (!h || !q || !$('#game')) return papeles(tie, w, l, won);
  close(); aviso(''); const sigue = () => { if (id !== run) return; removeEventListener('pointerdown', sigue); if (hecho) return; hecho = 1; habla.innerHTML = ''; papeles(tie, w, l, won); }; let hecho = 0;
  $('#h' + l)?.classList.add('vencido'); setTimeout(() => { if (id !== run || hecho) return; bubble('h' + l, q); sfx.talk(HERO[h].n); addEventListener('pointerdown', sigue); setTimeout(sigue, q[1] ? 5200 : 2600); }, 500);
}
function papeles(tie, w, l, won) {
  const next = M.camp ? [...(won ? [] : [['Revancha', otroIntento]]), [won ? 'Continuar campaña' : 'Volver a la campaña', () => campEnd(won)]] : M.net ? [['Pedir la revancha', otra], ['Volver a la sala', multi], ['Portada', menu]] : [['Revancha', () => otraVez()], ['Portada', menu]];
  modal.innerHTML = `<div class="papers"><div class="res"><h2>${tie ? 'Bloqueo total: se repiten elecciones' : won ? '¡Has ganado!' : 'Has perdido'}</h2>${hemiSvg('hf')}${tie ? '' : `<p>${HERO[S.p[w].hero].n} termina con ${S.p[w].hp} de Vida: <b>${seats(S, w)}</b> escaños a <b>${SEATS - seats(S, w)}</b>.</p>`}${M.motivo ? `<p><b>${M.motivo}</b></p>` : ''}<p>Un mismo resultado, dos periódicos:</p></div>${tie ? "" : prensa(w, l)}${(a => `<aside class="arch"><b>Del archivo</b> «${a[0]}» <small>${a[1]}</small></aside>`)(fresh('arch', ARCH))}<div class="row" style="grid-column:1/-1">${next.map((n, i) => `<button class="btn ${i ? 'alt' : ''}" data-b="${i}">${n[0]}</button>`).join('')}</div></div>`;
  modal.hidden = false; modal.scrollTop = 0; fillHemi($('#hf'), tie ? 175 : seats(S, 0), lados(S.p[0].hero, S.p[1].hero)); next.forEach((n, i) => { modal.querySelector(`[data-b="${i}"]`).onclick = n[1]; });
  reta();
}

/* cuántas cartas hay de cada coste, como en Hearthstone; de 7 en adelante, juntas */
function curva(d) {
  const N = Array(8).fill(0); d.forEach(c => N[Math.min(7, C[c].c)]++); const M = Math.max(...N, 1), q = i => i === 7 ? '7 o más' : i;
  return `<div class="crv" role="img" aria-label="Cartas por coste. ${N.map((n, i) => `De ${q(i)}: ${n}`).join('. ')}">${N.map((n, i) => `<div title="${n} ${n === 1 ? 'carta' : 'cartas'} de ${q(i)} de Oro"><s><b class="${n ? '' : 'cero'}">${n}</b><u style="height:${Math.round(n / M * 58)}px"></u></s><i>${i === 7 ? '7+' : i}</i></div>`).join('')}</div>`;
}
/* lista del mazo, ordenada por coste, una línea por carta, y debajo la curva */
function deckList(d, extra = [], head = 'Tu mazo') {
  const n = {}; d.forEach(c => n[c] = (n[c] || 0) + 1); const L = Object.keys(n).sort((a, b) => C[a].c - C[b].c || C[a].n.localeCompare(C[b].n));
  return `<aside class="dl" aria-label="${head}"><h3>${head}<span>${d.length} cartas</span></h3><ol>${L.map(c => `<li><button class="${C[c].s}" data-dl="${c}" aria-label="${C[c].n}, cuesta ${C[c].c}, ${n[c]} copia${n[c] > 1 ? 's' : ''}"><i>${C[c].c}</i><span>${nm(c)}</span><div>${art(c)}</div>${n[c] > 1 ? `<b>${n[c]}</b>` : extra.includes(c) ? '<b title="Fichada en campaña">★</b>' : ''}</button></li>`).join('')}</ol>${curva(d)}</aside>`;
}
const wireDl = (root, cb) => root.querySelectorAll('[data-dl]').forEach(b => { const c = b.dataset.dl; b.onpointerenter = e => e.pointerType === 'mouse' && inspect(c, b); b.onpointerleave = unspect; b.onfocus = () => b.matches(':focus-visible') && inspect(c, b); b.onclick = () => cb ? cb(c) : inspect(c, b); });
/* ventajas de cada bando en la campaña, para la ficha del líder y el mapa */
const FOE = { donante: 'Su líder empieza con 6 de Vida más.', asesor: 'Su poder cuesta 1.', becarios: 'Empieza con un Becario 1/3 en la mesa.', jefe: 'Empieza con una carta más.', 'plató': 'Empieza con 1 de Oro extra.', spin: 'Su primer esbirro de cada turno entra con +1 de Ataque.', fuero: 'Gana 1 de Aforamiento cada turno.' };
const foeAdv = s => [...(s.perks || []).map(p => [PERK[p][0], FOE[p]]), ...(s.board || []).map(c => [C[c].n, `Empieza con ella en la mesa: ${C[c].a}/${C[c].h}. ${C[c].x}`])];
const adv = p => !M?.camp ? [] : p === 1 ? foeAdv(M.riv || {}) : (S.p[0].perks || []).map(k => PERK[k]);
const advBox = p => { if (!M?.camp) return ''; const s = M.riv || { n: 'campaña', hp: S.p[1].max }, L = adv(p), hp = p ? `<li><b>${s.hp} de Vida</b> al empezar</li>` : ''; return L.length || hp ? `<div class="gl why adv"><b>${p ? s.d === 'Jefe final' ? s.n : `Rival: ${s.n}` : 'Tus enchufes'}</b><ul>${hp}${L.map(([n, x]) => `<li><b>${n}</b> ${x}</li>`).join('')}</ul></div>` : ''; };

/* ---------- campaña: el mapa, los sucesos y los rivales están en campana.js ----------
   Hay dos a la vez, una por bando: CAMPS = { I, D }. camp es la que se está viendo o jugando.
   camp = { v: 2, id, h: líder, deck, mas: cartas fichadas, lives, perks, map, pos: última casilla superada, en: casilla del combate en juego, jefe, mod: Vida de más o de menos del próximo rival, rw: premios sin recoger }
   rec.ini: los dos líderes con los que se empezó, [izquierda, derecha]. rec.des: los desbloqueados; solo crece y no depende de las campañas */
if (!Array.isArray(rec.ini)) rec.des = []; else rec.des = [...new Set([...rec.ini, ...(rec.des || [])])].filter(h => HERO[h]);
const abierto = h => rec.des.includes(h), base = h => HERO[h].s === 'D' ? 'rojas' : 'pedro', deBando = s => rec.des.filter(h => HERO[h].s === s);
const LADO = { I: 'Izquierda', D: 'Derecha' };
/* una campaña guardada que ya no valga (líder, rival o casilla que no existen) se descarta; los desbloqueados se quedan */
const valeC = c => !!c && !!HERO[c.h] && Array.isArray(c.deck) && (!(c.v >= 2) || Array.isArray(c.map) && c.map.flat().every(n => !n || TIPOC[n.t] && (!n.f || HERO[n.f]) && (n.t !== 's' || SUCESOS[n.s])));
const mapaDe = h => { const jefe = jefeDe(h, rec.des); return { map: nuevoMapa(h, jefe), jefe }; };
/* una campaña de las de antes del mapa sigue en él, a la misma altura y con el mismo mazo y enchufes */
function alDia(c) {
  c.deck = okDeck(c.h, c.deck); if (c.v === 2) { alDiaMapa(c.map); c.v = 3; } if (c.v === 3 || c.v === 4) { alOtroBando(c.map, c.h); ponJefe(c, rec.des); c.v = 5; } if (c.v === 5) { sinDespacho(c.map, c.pos); /* rivales distintos en los combates que quedan, sin tocar el que esté a medias */ reparte(c.map, c.h, c.en ? c.en[0] + 1 : c.pos ? c.pos[0] + 1 : 0); c.v = 6; } if (c.v === 6) return c;
  const o = mapaDe(c.h); let pos = null; for (let i = [0, 1, 3, 4, 6, 7, 8][c.st] || 0; i > 0; i--) pos = pick(sigue(o.map, pos)); return { v: 6, id: Date.now(), h: c.h, deck: c.deck, mas: c.deck.slice(18), perks: c.perks || [], ...o, pos, en: null, mod: 0, rw: c.rw || [] };
}
const CAMPS = { I: null, D: null }; { const v = load('camps', null), una = load('camp', null); for (const c of [una, v?.I, v?.D]) if (valeC(c)) CAMPS[HERO[c.h].s] = alDia(c); save('camps', CAMPS); save('camp', null); }
const guardaC = () => { CAMPS[HERO[camp.h].s] = camp; save('camps', CAMPS); };
const casilla = p => camp.map[p[0]][p[1]];
function creaCamp(h) {
  camp = { v: 6, id: Date.now() + (HERO[h].s === 'D' ? 1 : 0), h, deck: mazoSalida(h), mas: [], perks: [], ...mapaDe(h), pos: null, en: null, mod: 0, rw: [] }; guardaC();
}
/* al tocar un líder en campaña: su poder y las cartas con las que sale, antes de decidir */
function verMazo(h, si, ok, d = mazoSalida(h)) {
  const H = HERO[h]; sfx.talk(H.n); dialog(H.n, `<div class="rwd vmz"><div><div class="fr ${H.s}">${art(h)}<p>${HINT[h]}</p></div><p><b>${H.pn}.</b> ${H.px}</p><p>Estas son las cartas con las que empiezas la campaña. Con cada victoria fichas más.</p></div>${deckList(d, [], 'Su mazo')}</div>`, [[si, () => { close(); ok(); }], ['Volver', close]]); wireDl(modal);
}
/* la primera vez, en campaña o en partida rápida: un líder de cada bando. Si hay una campaña a medias de antes, el suyo ya está elegido */
function eligeDos(sig) {
  leave(); music('menu'); const el = { I: CAMPS.I?.h, D: CAMPS.D?.h }, fijo = { ...el };
  app.innerHTML = `<div class="page dos">${CRUZ}<header><h2>Elige a tus dos líderes</h2></header>${rec.runs || rec.w || rec.l ? `<div class="cambio"><b>La campaña es nueva.</b> Ahora tiene mapa y los líderes se desbloquean. ${el.I || el.D ? `La que tenías a medias con ${HERO[el.I || el.D].n} sigue en el mapa nuevo, así que ese líder ya está elegido.` : `Todo el mundo empieza de cero, ${rec.runs ? 'también tú, que ya la habías ganado' : 'también quien ya jugaba'}.`}</div>` : ''}<ul class="regl"><li><b>Eliges uno de cada bando.</b> Con cada uno tienes una campaña, y puedes ir alternando.</li><li><b>Los otros seis se bloquean</b> en la campaña y en la partida rápida.</li><li><b>Al final de cada campaña hay un líder del otro bando.</b> Si le ganas, lo desbloqueas, y ya no lo pierdes.</li><li><b>En multijugador</b> tienes a los ocho desde ya.</li></ul>${['I', 'D'].map(s => `<h3>${LADO[s]}</h3><div class="heroes">${Object.values(HERO).filter(h => h.s === s).map(h => tarjeta(h)).join('')}</div>`).join('')}<div class="dosb"><button class="btn big" id="ok2"></button></div></div>`;
  const pinta = () => { app.querySelectorAll('[data-k]').forEach(b => { const s = HERO[b.dataset.k].s; b.setAttribute('aria-pressed', el[s] === b.dataset.k); b.classList.toggle('no', !!el[s] && el[s] !== b.dataset.k); }); const b = $('#ok2'); b.disabled = !(el.I && el.D); b.textContent = b.disabled ? el.I ? 'Falta el de derechas' : el.D ? 'Falta el de izquierdas' : 'Elige uno de cada' : `Empezar con ${HERO[el.I].n} y ${HERO[el.D].n}`; };
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const h = b.dataset.k, s = HERO[h].s; if (fijo[s] && fijo[s] !== h) return dialog('Ya tienes una campaña', `<p>Estás a medias con ${HERO[fijo[s]].n}, así que empiezas con ese líder.</p>`, [['Vale', close]]); verMazo(h, 'Elegir', () => { el[s] = h; pinta(); $('#ok2').scrollIntoView({ block: 'nearest' }); }, fijo[s] ? CAMPS[s].deck : undefined); });
  $('#bk').onclick = menu; const ya = () => { close(); sfx.gavel(); rec.ini = [el.I, el.D]; rec.des = [...rec.ini]; save('rec', rec); for (const s of ['D', 'I']) if (!CAMPS[s]) creaCamp(el[s]); else { ponJefe(CAMPS[s], rec.des); save('camps', CAMPS); } (sig || campMap)(); };
  $('#ok2').onclick = () => { sfx.card(); dialog('¿Seguro?', `<p><b>${HERO[el.I].n}</b> y <b>${HERO[el.D].n}</b> serán tus dos líderes, y <b>luego no se pueden cambiar</b>.</p><p>Los otros seis se quedan bloqueados en la campaña y en la partida rápida. Se desbloquean de uno en uno: están al final de cada campaña, y te quedas con quien vences.</p><p>En multijugador puedes usar a los ocho desde ya.</p>`, [['Empezar', ya], ['Volver a elegir', close]]); }; pinta();
}
const vidaDe = n => n.hp + camp.mod, nomC = n => n.t === 'b' ? n.f === camp.h ? 'La hemeroteca' : 'Elecciones generales' : HERO[n.f].ca;
/* lo que se guarda con la partida para su ficha y el «VS» */
const rivalDe = n => ({ n: nomC(n), d: n.t === 'b' ? 'Jefe final' : n.t === 'e' ? 'Combate difícil' : 'Combate', hp: vidaDe(n), perks: n.perks });
const DIBC = { p: 'M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4', f: 'M9 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8M2 21c0-5 3-7 7-7s7 2 7 7M19 7v6M16 10h6', d: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18', s: 'M8 8a4 4 0 1 1 6 3.5c-1.5 1-2 1.700-2 3.500M12 20v.1' };
function campMap() {
  if (!rec.ini) return eligeDos(); leave(); music('menu'); const lado = set.lado === 'D' ? 'D' : 'I'; camp = CAMPS[lado]; const ot = s => { set.lado = s; save('set', set); campMap(); };
  const pes = `<div class="chips pes lad" role="tablist">${['I', 'D'].map(s => { const c = CAMPS[s], h = c?.h || deBando(s)[0]; return `<button role="tab" data-s="${s}" class="${s}" aria-selected="${s === lado}">${art(h)}<span>${LADO[s]}<small>${c ? HERO[h].n : 'Sin empezar'} · ${deBando(s).length}/4</small></span></button>`; }).join('')}</div>`, wirePes = () => app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (b.dataset.s !== lado) { sfx.card(); ot(b.dataset.s); } });
  /* sin campaña en este bando: se empieza otra con cualquiera de los que ya tiene */
  if (!camp) {
    app.innerHTML = `<div class="page">${CRUZ}<header><h2>Camino a la Moncloa</h2></header>${pes}<p>Elige con quién empiezas la campaña de ${lado === 'I' ? 'izquierdas' : 'derechas'}.</p><div class="heroes">${Object.values(HERO).filter(h => h.s === lado).map(h => tarjeta(h, !abierto(h.id))).join('')}</div></div>`;
    $('#bk').onclick = menu; wirePes(); app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const h = b.dataset.k; if (!abierto(h)) return cerrado(h); verMazo(h, 'Empezar la campaña', async () => { const V = await alFrente(h, b); if (!V) return; creaCamp(h); campMap(); app.append(V); V.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'both' }).finished.then(() => V.remove()); }); }); return;
  }
  if (camp.rw.length) return reward();
  const N = camp.map, A = N.length, IR = sigue(N, camp.pos), va = (r, c) => IR.some(p => p[0] === r && p[1] === c), X = (r, c) => r === A - 1 ? 50 : (c + .5 + N[r][c].x) * 100 / COLS, Y = r => (A - 1 - r + .5) * 100 / A, ya = p => camp.hecho?.includes(p.join());
  const lin = N.flatMap((F, r) => F.flatMap((n, c) => n ? n.to.map(d => { const de = camp.pos ? camp.pos[0] === r && camp.pos[1] === c : 0; return `<path class="${de ? 'va' : ya([r, c]) && ya([r + 1, d]) ? 'ya' : ''}" d="M${X(r, c)} ${Y(r)}L${X(r + 1, d)} ${Y(r + 1)}"/>`; }) : []));
  const nod = N.flatMap((F, r) => F.map((n, c) => n ? `<button class="nd ${n.t} ${va(r, c) ? 'va' : ya([r, c]) ? 'ya' : ''}" style="left:${X(r, c)}%;top:${Y(r)}%" data-n="${r},${c}" aria-label="${TIPOC[n.t][0]}${n.f ? ': ' + HERO[n.f].n : ''}${va(r, c) ? '. Puedes ir' : ''}">${n.f ? art(n.f) : ico(0, DIBC[n.t])}${n.t === 'e' ? '<i>!</i>' : ''}</button>` : ''));
  const jefe = HERO[camp.jefe].n, propio = camp.jefe === camp.h;
  app.innerHTML = `<div class="page">${CRUZ}<header><h2>Camino a la Moncloa</h2></header>${pes}<p>${HERO[camp.h].n}. Te abres camino por las autonomías del otro bando hasta la Moncloa. ${camp.pos ? '' : 'Empiezas con un mazo corto y fácil: con cada victoria fichas cartas, y los rivales también se van complicando. '}Si pierdes un combate, puedes repetirlo las veces que quieras. ${propio ? 'Ya has vencido a todos sus líderes: al final te espera tu propia hemeroteca.' : `Al final te espera <b>${jefe}</b>: si ganas, se desbloquea para la campaña y la partida rápida.`}${camp.mod ? ` <b>El próximo rival empieza con ${Math.abs(camp.mod)} de Vida ${camp.mod > 0 ? 'más' : 'menos'}.</b>` : ''}</p>${camp.perks.length ? `<div class="chips">${camp.perks.map(p => `<span>${PERK[p][0]}: ${PERK[p][1]}</span>`).join('')}</div>` : ''}<div class="cmp"><div><div class="sts" style="--f:${A}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lin.join('')}</svg>${nod.join('')}</div><ul class="ley">${['c', 'e', 'p', 'f', 'd', 's'].map(t => `<li><span class="nd ${t}">${t === 'c' || t === 'e' ? '' : ico(0, DIBC[t])}${t === 'e' ? '<i>!</i>' : ''}</span>${TIPOC[t][0]}</li>`).join('')}</ul></div>${deckList(camp.deck, camp.mas)}</div><p><button class="link" id="ab">Retirarse de la política y empezar otra campaña</button></p></div>`;
  $('#bk').onclick = menu; wirePes(); $('#ab').onclick = () => dialog('¿Te retiras?', '<p>Se pierde esta campaña entera: el mapa, el mazo y los enchufes. Lo que ya has desbloqueado se queda.</p>', [['Retirarme', () => { close(); finCamp(); campMap(); }], ['Seguir', close]]);
  app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => ficha(b.dataset.n.split(',').map(Number), b.classList.contains('va'))); wireDl(app);
  const m = app.querySelector('.nd.va'); if (m) { const y = m.getBoundingClientRect(); app.scrollTop += y.top - innerHeight * .62; }
}
/* se acaba la campaña, y con ella la partida a medias que hubiera guardada */
function finCamp() { const m = load('match', null)?.M; if (m?.camp && (!m.cid || m.cid === camp.id)) save('match', null); CAMPS[HERO[camp.h].s] = null; camp = null; save('camps', CAMPS); }
/* al tocar una casilla: qué hay y, si se puede ir, el botón */
function ficha(p, va) {
  sfx.card(); const n = casilla(p), [t, x] = TIPOC[n.t], no = va ? 'Volver' : 'Cerrar';
  if (!n.f) return dialog(t, `<p>${x}</p>${va ? '' : '<p>Desde donde estás no se llega todavía.</p>'}`, [...(va ? [['Entrar', () => entraEn(p)]] : []), [no, close]]);
  const h = HERO[n.f], prox = va ? vidaDe(n) : n.hp;
  dialog(n.t === 'b' ? nomC(n) : h.ca, `<div class="fr ${h.s}">${art(n.f)}<div><h3>${h.n}</h3><p><b>${t}.</b> ${n.t === 'b' && n.f === camp.h ? 'Tú mismo hace cuatro años, con tu mazo exacto y tus propias palabras.' : x}</p></div></div><ul class="frv"><li><b>${prox} de Vida</b></li><li><b>${h.pn}</b>: ${h.px}</li>${n.f === camp.h ? '' : `<li><b>Mazo de ${PLU[h.th].replace(/<.?span>/g, '')}</b></li>`}${foeAdv(n).map(([a, b]) => `<li><b>${a}</b>: ${b}</li>`).join('')}${n.t === 'b' ? `<li><b>Real Decreto</b>: para los dos, solo desde la ronda ${DECJEFE}.</li>` : ''}<li>Nivel: ${['fácil', 'normal', 'difícil'][n.l]}.</li></ul>${va ? '' : '<p>Desde donde estás no se llega todavía.</p>'}`, [...(va ? [['Presentarse', () => entraEn(p)]] : []), [no, close]]);
}
/* premios: tres cartas a elegir una (lista) o tres enchufes ({ p }) */
const tresCartas = () => shuffle(fichables(camp.h, camp.pos ? camp.pos[0] : -1)), librePerk = () => shuffle(Object.keys(PERK).filter(p => !camp.perks.includes(p)));
const premia = (cartas, ench) => { const L = tresCartas(), P = librePerk().slice(0, 3); for (let i = 0; i < cartas; i++) camp.rw.push(L.splice(0, 3)); if (ench && P.length) camp.rw.push({ p: P }); camp.tot = cartas; camp.last = null; };
const pasa = p => { camp.pos = p; (camp.hecho ??= []).push(p.join()); camp.en = null; };
function entraEn(p) {
  const n = casilla(p); close();
  if (n.f) { camp.en = p; guardaC(); return start({ hero: camp.h, deck: camp.deck, perks: camp.perks }, { hero: n.f, deck: n.f === camp.h ? camp.deck : mazoFila(n.f, p[0]), hp: vidaDe(n), perks: n.perks, dec: n.t === 'b' ? DECJEFE : 0 }, { ai: 1, lvl: n.l, camp: 1, st: p[0], riv: rivalDe(n), cid: camp.id }); }
  if (n.t === 'p' || n.t === 'f') { pasa(p); premia(n.t === 'f' ? 2 : 0, n.t === 'p'); guardaC(); return campMap(); }
  if (n.t === 'd') return decide(p, ['Despacho', 'Una mañana sin prensa. Da tiempo a una cosa.', ['Preparar el debate', 'El próximo rival empieza con 5 de Vida menos.', { mod: -5 }], ['Ordenar el mazo', 'Quitas dos cartas de tu mazo.', { quita: 2 }]]);
  decide(p, SUCESOS[n.s]);
}
/* casi todas las opciones se pueden elegir; no, si no sirven de nada o te dejarían casi sin mazo */
const MINMAZO = 12, puede = e => !((e.quita || 0) + (e.pierde || 0) > camp.deck.length - MINMAZO) && !(e.enchufe && !librePerk().length);
function decide(p, [t, x, ...op]) {
  dialog(t, `<p>${x}</p><div class="pick one suc">${op.map(([n, q, e], i) => `<button class="btn alt" data-o="${i}" ${puede(e) ? '' : 'disabled'}>${n}<span>${q}</span></button>`).join('')}</div>`, [['Volver al mapa', close]]);
  modal.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { sfx.gavel(); efecto(p, op[+b.dataset.o][2]); });
}
/* aplica un suceso. Lo que se elige (quitar o copiar) se guarda al terminar: si se cierra a medias, la casilla sigue sin hacer */
function efecto(p, e) {
  const fin = L => { pasa(p); guardaC(); close(); campMap(); if (L.length && !camp.rw.length) dialog('Hecho', `<p>${L.join('<br>')}</p>`, [['Seguir', close]]); }, L = [], quita = c => { camp.deck.splice(camp.deck.indexOf(c), 1); const k = camp.mas.indexOf(c); if (k >= 0) camp.mas.splice(k, 1); };
  if (e.quita || e.copia) return elige(e.quita ? 'quitar' : 'copiar', e.quita || 1, S0 => { S0.forEach(c => { if (e.quita) quita(c); else { camp.deck.push(c); camp.mas.push(c); } }); fin([e.quita ? `Fuera del mazo: <b>${S0.map(c => C[c].n).join(', ')}</b>.` : `Otra copia de <b>${C[S0[0]].n}</b>.`]); });
  if (e.pierde) { const f = shuffle(camp.deck.filter(c => !['trum', 'inmaduro'].includes(c))).slice(0, e.pierde); f.forEach(quita); L.push(`Pierdes <b>${f.map(c => C[c].n).join('</b> y <b>')}</b>.`); }
  if (e.enchufe) for (const k of librePerk().slice(0, e.enchufe)) { camp.perks.push(k); L.push(`Enchufe: <b>${PERK[k][0]}</b>. ${PERK[k][1]}`); }
  const c = e.carta || e.alazar && pick(POOL(HERO[camp.h].s).filter(i => isT(i, e.alazar))); if (c) { camp.deck.push(c); camp.mas.push(c); L.push(`Nuevo en tu mazo: <b>${C[c].n}</b>.`); }
  if (e.mod) { camp.mod += e.mod; L.push(`El próximo rival empieza con ${Math.abs(e.mod)} de Vida ${e.mod > 0 ? 'más' : 'menos'}.`); }
  if (e.ficha) premia(1); fin(L);
}
/* elegir n cartas del mazo, tocándolas en la lista */
function elige(q, n, cb) {
  const sel = [], pinta = () => { const d = [...camp.deck]; sel.forEach(c => d.splice(d.indexOf(c), 1)); dialog(n > 1 ? `Elige ${n} cartas para ${q}` : `Elige una carta para ${q}`, `<p>Toca una carta del mazo. ${sel.length ? `Elegida${sel.length > 1 ? 's' : ''}: <b>${sel.map(c => C[c].n).join(', ')}</b>.` : ''}</p>${deckList(d, camp.mas)}`, [['Confirmar', () => cb(sel)], ['Volver al mapa', close]]); modal.querySelector('[data-b="0"]').disabled = sel.length < n; wireDl(modal, c => { sfx.card(); if (sel.length >= n) sel.shift(); sel.push(c); pinta(); }); };
  pinta();
}
/* revancha en campaña: el mismo combate otra vez, sin pasar por el mapa */
function otroIntento() {
  const c = CAMPS[HERO[S.p[0].hero].s]; if (!c?.en || M.cid && M.cid !== c.id) return campEnd(false); camp = c; entraEn(c.en);
}
function campEnd(won) {
  /* la partida puede ser de la campaña del otro bando */
  camp = CAMPS[HERO[S.p[0].hero].s]; if (!camp || M?.cid && M.cid !== camp.id) return menu(); set.lado = HERO[camp.h].s; save('set', set);
  /* una partida guardada antes de que hubiera mapa cuenta como la primera casilla de combate que toque */
  const p = camp.en || sigue(camp.map, camp.pos).find(q => casilla(q).f); if (!p) return campMap(); const n = casilla(p);
  /* perder no cuesta nada: se vuelve al mapa y se repite, o se va por otro camino */
  if (!won) { camp.en = null; guardaC(); return campMap(); }
  if (n.t === 'b') { const h = camp.h, j = S.p[1].hero; /* a quien se ha vencido de verdad: la partida puede ser de antes de cambiar de jefe */ finCamp(); rec.runs++; rec.last = h; rec.jefe = j; const nuevo = !abierto(j); if (nuevo) rec.des.push(j); save('rec', rec); return nuevo ? desbloquea(j, () => oath(h, j)) : oath(h, j); }
  pasa(p); camp.mod = 0; premia(fichajes(p[0]), n.t === 'e'); guardaC(); campMap();
}
/* líder nuevo: sale en gris con el candado, se rompe y aparece en color */
function desbloquea(h, sig) {
  leave(); const id = run; app.innerHTML = `<div class="page des ${HERO[h].s}"><h2>¡Líder desbloqueado!</h2><div class="desc"><div class="im">${art(h)}</div>${CANDADO}</div><h3>${HERO[h].n}</h3><p><b>${HERO[h].pn}</b>: ${HERO[h].px}</p><p>Ya se puede elegir en la campaña y en la partida rápida.</p><button class="btn big" id="sg">Tomar posesión</button></div>`;
  $('#sg').onclick = sig; setTimeout(() => { if (id !== run) return; app.querySelector('.desc')?.classList.add('ya'); sfx.gavel(); setTimeout(() => id === run && sfx.win(), 350); }, calm.matches ? 100 : 900);
}
/* toma de posesión: entra, jura o promete, y apretón de manos con un rey de baraja */
async function oath(h, rival = h) {
  leave(); music('jura'); const id = run, F = ['yoli', 'ione', 'canas'].includes(h), pr = F ? 'presidenta' : 'presidente', col = { pedro: '#1d2b4f', yoli: '#f3eee4', ione: '#4b2a78', tabernero: '#1f7a3c', mariscal: '#1f3f33', mariano: '#1d2f66', rojas: '#23262d', canas: '#b3141f' }[h];
  const rey = PXON ? `<svg viewBox="0 0 100 100" aria-hidden="true">${pimg(PIX.rey)}</svg>` : REY();
  const hall = `<svg class="hall" viewBox="0 0 400 225" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#e9d9b6" d="M0 0h400v225H0z"/><path fill="#d9c397" d="M0 150h400v75H0z"/>${[14, 92, 278, 356].map(x => `<path fill="#fff6e3" d="M${x} 12h30v140h-30z"/><path fill="#dcc89f" d="M${x + 20} 12h10v140h-10z"/><path fill="#f6b72e" d="M${x - 4} 6h38v8h-38zM${x - 4} 148h38v7h-38z"/>`).join('')}<path fill="#a5172a" d="M140 18h120v112H140z"/><path fill="none" stroke="#f6b72e" stroke-width="4" d="M145 23h110v102H145z"/><path fill="#f6b72e" d="M176 62l-4-20 12 9 7-14 9 12 9-12 7 14 12-9-4 20zM176 65h48v6h-48z"/><path fill="#7c1020" d="M150 78h100v2H150z"/>${[[60, 40], [340, 40]].map(([x, y]) => `<path stroke="#8a6a3c" stroke-width="3" d="M${x} ${y}v112"/><path fill="#d62f3e" d="M${x} ${y}q18 6 34 0v12q-16 6-34 0z"/><path fill="#f6b72e" d="M${x} ${y + 12}q18 6 34 0v20q-16 6-34 0z"/><path fill="#d62f3e" d="M${x} ${y + 32}q18 6 34 0v12q-16 6-34 0z"/>`).join('')}<path fill="#a5172a" d="M120 225l34-72h92l34 72z"/><path fill="#7c1020" d="M120 225l34-72h6l-30 72zM280 225l-34-72h-6l30 72z"/></svg>`;
  const arm = (c, w) => `<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M0 2q36 0 70 4v28q-34 4-70 4z" fill="${c}"/><path d="M0 26q36 0 70-2v10q-34 4-70 4z" fill="#000" opacity=".22"/><path d="M66 5h10v30H66z" fill="${w}"/><path d="M76 9q22-4 34 5q8 6 2 12q-8 8-36 6z" fill="#eab48c"/><path d="M92 13q-8-8 2-10q8 2 10 10z" fill="#dca079"/></svg>`;
  app.innerHTML = `<div class="jura" id="jura">${hall}<div class="jst"><div class="who l">${drawn(h)}</div><div class="who r">${rey}</div><div class="arm l">${arm(col, h === 'yoli' ? '#a5172a' : '#fff')}</div><div class="arm r">${arm('#a3182b', '#fff6e3')}</div><div class="tbl"><svg viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path fill="#6d0c1b" d="M0 8h400v62H0z"/><path fill="#8d1022" d="M0 0h400v12H0z"/><path fill="#f6b72e" d="M0 12h400v4H0z"/></svg><svg class="bk" viewBox="0 0 90 34" aria-hidden="true"><path fill="#4a2c16" d="M4 10h82v22H4z"/><path fill="#fff6e3" d="M8 6q20-5 37 2q17-7 37-2v20q-20-5-37 2q-17-7-37-2z"/><path stroke="#bfa36c" stroke-width="1.5" d="M45 8v20M14 12h24M14 17h24M52 12h24M52 17h24"/></svg></div></div><div class="flash"></div><div class="sub" id="sub" aria-live="polite"></div><button class="link skip" id="skip">Saltar</button></div>`.replace('1.5', '1.5');
  const J = $('#jura'), sub = $('#sub'), ok = () => id === run && $('#jura'), slow = ms => new Promise(r => setTimeout(r, calm.matches ? ms * .6 : ms));
  const line = (who, t, btn = '') => { sub.innerHTML = `<div class="cap"><b>${who}</b><p></p>${btn ? `<div class="row">${btn}</div>` : ''}</div>`; const p = sub.querySelector('p'); if (calm.matches) { p.textContent = t; return slow(400); } return new Promise(async r => { for (let i = 0; i <= t.length; i += 2) { if (!ok()) return; p.textContent = t.slice(0, i + 1); await slow(26); } p.textContent = t; r(); }); };
  const end = () => { if (id !== run) return; J.classList.add('fin', 'join'); sub.innerHTML = `<div class="cap big"><h2>¡${F ? 'Presidenta' : 'Presidente'} del Gobierno!</h2><p>${HERO[h].n} derrota a ${HERO[rival] && rival !== h ? HERO[rival].n : 'su propia hemeroteca'} y entra en la Moncloa. Lo primero, cambiar el colchón.</p><div class="row"><button class="btn" id="jo">A gobernar</button></div></div>`; $('#skip')?.remove(); for (let i = 0; i < 46; i++) { const c = document.createElement('i'); c.className = 'cf'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#f6b72e', '#d62f3e', '#fff6e3', PARTY[h]][i % 4]};animation-delay:${(Math.random() * 2.5).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 2).toFixed(2)}s`; J.append(c); } sfx.win(); $('#jo').onclick = menu; $('#jo').focus({ preventScroll: true }); };
  $('#skip').onclick = () => { const s = run; end(); J.dataset.done = s; };
  const alive = () => ok() && !J.dataset.done;
  await slow(60); if (!alive()) return; J.classList.add('go'); await slow(2300); if (!alive()) return;
  await line('El Rey de Oros', 'Acérquese, acérquese. Y la fórmula, a ser posible, sin leerla del móvil.'); await slow(1500); if (!alive()) return;
  const v = await new Promise(async r => { await line(HERO[h].n, '¿Cómo quieres tomar posesión del cargo?', '<button class="btn" data-j="Juro">Juro</button><button class="btn alt" data-j="Prometo">Prometo</button>'); sub.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { sfx.gavel(); r(b.dataset.j); }); }); if (!alive()) return;
  await line(HERO[h].n, `${v} por mi conciencia y honor cumplir fielmente las obligaciones del cargo de ${pr} del Gobierno, con lealtad al Rey, y guardar y hacer guardar la Constitución como norma fundamental del Estado.`); await slow(1700); if (!alive()) return;
  J.classList.add('join'); await slow(900); if (!alive()) return; J.classList.add('shake'); for (let i = 0; i < 5; i++) { if (!alive()) return; J.querySelector('.flash').animate([{ opacity: calm.matches ? .15 : .75 }, { opacity: 0 }], { duration: 260 }); noise(.05, .25, 3800); await slow(300 + Math.random() * 260); if (i === 1) line('El Rey de Oros', `Enhorabuena, ${pr}. Las llaves están en el felpudo.`); }
  await slow(2300); if (alive()) end();
}
function reward() {
  leave(); app.innerHTML = '<div class="page"></div>'; const r = camp.rw[0], left = camp.rw.filter(Array.isArray).length; let sl = null;
  const nx = last => { camp.rw.shift(); camp.last = last; guardaC(); close(); sfx.coin(); campMap(); };
  const ok = () => { if (!sl) return; if (r.p) camp.perks.push(sl); else { camp.deck.push(sl); camp.mas.push(sl); } nx(r.p ? null : sl); };
  const no = () => nx(null), nmOf = k => r.p ? PERK[k][0] : C[k].n;
  if (r.p) dialog('Elige un enchufe', `<p>Dura toda la campaña. Solo puedes quedarte uno.</p><div class="pick one" style="flex-direction:column">${r.p.map(p => `<button class="btn alt" data-k="${p}" aria-pressed="false">${PERK[p][0]}<br><span style="font:500 16px 'Barlow Semi Condensed',sans-serif">${PERK[p][1]}</span></button>`).join('')}</div>`, [['Elige uno', ok], ['Soy incorruptible', no]]);
  else { dialog(camp.tot === 1 ? 'Fichaje' : `Fichaje ${camp.tot - left + 1} de ${camp.tot}`, `<p>${camp.tot === 1 ? 'Elige una carta para tu mazo, solo una de estas tres.' : (camp.last && C[camp.last] ? `<b>${C[camp.last].n}</b> ya está en tu mazo. ` : '') + (left > 1 ? `Elige solo una de estas tres. Luego te ${left > 2 ? 'quedan ' + (left - 1) + ' fichajes' : 'queda otro fichaje'}.` : 'Último fichaje: elige solo una de estas tres.')}</p><div class="rwd"><div class="pick one">${r.map(c => `<button data-k="${c}" aria-pressed="false">${cardH(c)}<span class="tx">${bold(C[c].x)}</span></button>`).join('')}</div>${deckList(camp.deck, camp.mas)}</div>`, [['Elige una carta', ok], ['Ninguna, gracias', no]]); wireDl(modal); }
  modal.querySelector('.box').classList.add('fich'); const go = modal.querySelector('[data-b="0"]'), ask = document.createElement('p'); ask.className = 'ask'; ask.setAttribute('aria-live', 'polite'); go.parentNode.prepend(ask); go.disabled = true;
  modal.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sl = sl === b.dataset.k ? null : b.dataset.k; modal.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === sl)); go.disabled = !sl; go.textContent = sl ? (r.p ? 'Sí, me lo quedo' : 'Sí, fichar') : (r.p ? 'Elige uno' : 'Elige una carta'); ask.innerHTML = sl ? `¿Te quedas con <b>${nmOf(sl)}</b>?` : ''; (sfx.card || sfx.coin)(); });
}

/* ---------- multijugador: el servidor lleva la partida y aquí solo se pinta. Uno siempre es el 0, y el rival el 1, como contra la máquina ---------- */
let cambiando = null, mandado = 0;
function aviso(t) { let e = $('#netav'); if (!t) return e?.remove(); if (!e) { e = document.createElement('div'); e.id = 'netav'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; }
/* aplica lo que manda el servidor como si se hubiera jugado aquí, para animarlo igual */
const pasoRed = m => { M.fin = m.ms ? performance.now() + m.ms : 0; return step(() => { S = m.s; S.ev = m.ev; S.live = 1; }); };
function manda(A) {
  if (mandado) return; sel = null; unspect(); arrow(); mark(); if (!RED.di({ t: 'juega', A })) { aviso('Sin conexión. Reconectando…'); if (S.vote) ballot(); return; }
  mandado = 1; busy = true; live();
}
const cambia = us => new Promise(ok => { cambiando = ok; if (!RED.di({ t: 'cambio', us })) aviso('Sin conexión. Reconectando…'); });
function listo() { hand0(null); RED.di({ t: 'listo' }); esperaRival(); }
const esperaRival = () => { modal.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-label="Esperando al rival"><h2>Esperando al rival</h2><p>Está eligiendo su mano inicial.</p></div>'; modal.hidden = false; };
function otra() { if (RED.di({ t: 'revancha' })) M.pedida = 1; reta(); }
/* estado de la revancha en la pantalla final: el botón y, si la pide el rival, un aviso para aceptar o no */
function reta() {
  const P = modal.querySelector('.papers'); if (!P || !M?.net) return; const b = P.querySelector('[data-b="0"]'), v = M.quiere && !M.pedida && !M.ido; let r = P.querySelector('.reta');
  b.disabled = !!(M.ido || M.pedida); b.textContent = M.ido ? 'Tu rival se ha ido' : M.pedida ? M.lejos ? 'Tu rival se ha desconectado. Esperando…' : 'Esperando a que acepte…' : v ? 'Aceptar la revancha' : 'Pedir la revancha';
  if (!v) return r?.remove(); if (r) return; r = document.createElement('div'); r.className = 'reta'; r.setAttribute('role', 'alertdialog'); r.setAttribute('aria-label', 'Revancha');
  r.innerHTML = '<div><b>Tu rival quiere la revancha</b><span>Si aceptas, los dos volvéis a elegir líder.</span></div><button class="btn" id="rsi">Aceptar</button><button class="btn alt" id="rno">No, gracias</button>'; P.append(r); sfx.coin(); $('#rsi').onclick = otra; $('#rno').onclick = () => { RED.di({ t: 'norevancha' }); multi(); };
}
/* los dos eligen líder otra vez, sin salir de la sala. RIV: cómo va el rival, '' eligiendo, 'ya' o 'no' (sin conexión) */
let RIV = '', RIVYA = false;
function pintaRival(e) {
  if (e) RIV = e.on === false ? 'no' : RIVYA ? 'ya' : ''; const p = $('#riv'); if (!p) return;
  p.className = RIV; p.textContent = { ya: 'Tu rival ya ha elegido. Solo faltas tú.', no: 'Tu rival se ha desconectado. Si no vuelve a tiempo, irás a la sala.', '': 'Tu rival está eligiendo.' }[RIV];
}
function eligeOtro(m) {
  const fin = performance.now() + (m.ms || 0), sal = () => { RED.di({ t: 'rinde' }); RED.cierra(); multi(); }, reloj = x => { const r = document.createElement('div'); r.className = 'reloj'; r.setAttribute('role', 'timer'); r.innerHTML = '<span></span><i></i>'; const q = document.createElement('p'); q.id = 'riv'; q.setAttribute('role', 'status'); app.querySelector('header').after(r, q); pintaRival(); let ya = 0; const pon = () => { if (!r.isConnected) return clearInterval(iv); const s = Math.max(0, Math.ceil((fin - performance.now()) / 1000)); r.firstChild.innerHTML = `${s === 1 ? 'Queda' : 'Quedan'} <b>${s}</b> s. ${x}`; r.style.setProperty('--q', Math.min(1, s / 60)); r.classList.toggle('prisa', s <= 10); if (s && s <= 10 && s !== ya) tone(820, .07, 'square', .05); ya = s; }, iv = setInterval(pon, 250); pon(); };
  const espera = () => { leave(true); app.innerHTML = '<div class="page"><header><h2>Esperando a tu rival</h2><button class="btn alt" id="bk">Salir</button></header><p>La partida empieza sola cuando elija.</p></div>'; $('#bk').onclick = sal; reloj('Si no elige, repite con el suyo.'); };
  RIVYA = !!m.ya; pintaRival({ on: m.rival }); if (m.listo) return espera(); heroSel('Revancha: elige tu líder', (h, b, mz) => { if (RED.di({ t: 'lider', hero: h, deck: deckOf(h, mz) })) espera(); else aviso('Sin conexión. Reconectando…'); }, sal); reloj(`Si no eliges, repites con ${HERO[m.hero].n}.`);
}
/* el rival no quiere revancha o se ha ido: a quien la esperaba se le dice y vuelve a la sala */
function sinRevancha(m) {
  if (M?.net && !M.pedida) { M.ido = 1; return reta(); }
  RED.cierra(); multi(); dialog(m.ido ? 'Tu rival se ha ido' : 'No hay revancha', `<p>${m.ido ? 'Ha salido o ha perdido la conexión.' : 'Tu rival ha dicho que no.'} Puedes crear otra partida y enviarle el código a quien quieras.</p>`, [['Vale', close]]);
}
const fuera = (t, x) => { M = null; RED.cierra(); menu(); dialog(t, `<p>${x}</p>`, [['Vale', close]]); };
async function jugada(m) {
  const id = run; if (modal.querySelector('[data-law]')) close(); $('#back')?.remove(); aviso(''); mandado = 0;
  const evs = pasoRed(m); evs.A = null; busy = !!(S.over || S.vote || S.act === 1 || evs.some(e => e.t === 'turn')); if (!busy) live();
  await play(evs); if (id !== run || playing()) return; busy = false; render(); settle();
}
function recoloca(m) {
  run++; Q = []; cur = null; mandado = 0; cambiando = null; hand0(null); close(); fx.innerHTML = habla.innerHTML = ''; arrow(); M = M?.net ? { ...M, frena: null } : { ai: 1, net: 1, log: [], names: {}, said: {} }; M.fin = m.ms ? performance.now() + m.ms : 0;
  if (m.fase === 'mano' && !m.listo) { M.yacambio = m.cambio; return start(null, null, M, m.s); }
  S = m.s; S.ev = []; view = 0; sel = null; busy = false; seen = new Set(S.p.flatMap(P => P.board.map(x => x.u))); shell(); render(); music('game', 1);
  Object.assign(M, { pedida: +!!m.pedida, quiere: +!!m.quiere, lejos: +!m.rival, ido: +!!m.ido }); if (m.fase === 'mano') esperaRival(); else if (m.fase === 'fin') finish(); else settle(); if (!m.rival && m.fase !== 'fin') aviso('El rival ha perdido la conexión. Si no vuelve en un minuto, ganas.');
}
function deRed(m) {
  if (M?.net && M.frena && m.t === 'jugada') return M.frena.push(m);
  if (m.t === 'sala') return aviso('');
  if (m.t === 'mano') { aviso(''); mandado = 0; cambiando = null; const f = m.ms; start(null, null, { ai: 1, net: 1 }, Object.assign(m.s, { ev: [] })); M.fin = performance.now() + f; return; }
  if (m.t === 'elige') { aviso(''); return eligeOtro(m); }
  if (m.t === 'norevancha') return sinRevancha(m);
  if (m.t === 'estado') { aviso(''); return m.fase === 'elige' ? eligeOtro(m) : m.s ? recoloca(m) : (conQue?.h === m.hero || (conQue = { h: m.hero }), salaEspera()); }
  if (m.t === 'puesto') { aviso(''); return salaEspera(); }
  if (m.t === 'error') return fuera('No se puede entrar', m.x);
  if (m.t === 'echado') return fuera('Partida abierta en otro sitio', 'Has abierto esta partida en otra ventana, y sigue allí.');
  if (m.t === 'sinred') return fuera('Sin conexión', 'El servidor no responde o está lleno por hoy. Prueba más tarde. La campaña y la partida rápida funcionan igual.');
  if (m.t === 'perdida') return fuera('Conexión perdida', 'No se ha podido recuperar la partida.');
  if (m.t === 'corte') return aviso('Sin conexión. Reconectando…');
  if (m.t === 'elegido') { RIVYA = true; sfx.coin(); return pintaRival({}); }
  if (m.t === 'rival' && $('#riv')) return pintaRival(m);
  if (!M?.net) return;
  if (m.t === 'cambio') { const f = cambiando; cambiando = null; S.p[0].hand = m.s.p[0].hand; return f?.(m.sw); }
  if (m.t === 'empieza') { run++; Q = []; cur = null; hand0(null); return begin(m); }
  if (m.t === 'mira') { M.ve = m; return pintaMira(); }
  if (m.t === 'jugada') { if (!m.mia) { M.ve = null; pintaMira(); } return jugada(m); }
  if (m.t === 'no') { mandado = 0; if (m.s && !playing()) { S = m.s; S.ev = []; busy = false; render(); settle(); } else { busy = !!(S.over || S.vote || S.act === 1); live(); } return pop('fl x', m.x, innerWidth / 2, innerHeight * .6, 1600); }
  if (m.t === 'rival') { M.lejos = +!m.on; M.ve = null; pintaMira(); if (m.on) M.ido = 0; if (S.over) return reta(); }
  if (m.t === 'rival') return aviso(m.on || S.over ? '' : 'El rival ha perdido la conexión. Si no vuelve en un minuto, ganas.');
  if (m.t === 'fin') { run++; Q = []; cur = null; hand0(null); close(); fx.innerHTML = habla.innerHTML = ''; S = m.s; S.ev = []; M.frena = null; if (m.motivo === 'desconexion' && !m.yo) M.ido = 1; M.motivo = { abandono: ['El rival se ha rendido.', 'Te has rendido.'], tiempo: ['Al rival se le ha acabado el tiempo tres veces.', 'Se te ha acabado el tiempo tres veces.'], desconexion: ['El rival ha perdido la conexión.', 'Has perdido la conexión.'] }[m.motivo]?.[+m.yo]; render(); return finish(); }
  if (m.t === 'quiereotra') { M.quiere = 1; return reta(); }
}
/* ---------- en línea, cada uno ve qué señala el otro: el dorso que toca, el esbirro que coge y a quién apunta ---------- */
let dicho = '';
setInterval(() => {
  if (!M?.net || !S || S.over || mano || !$('#game')) { dicho = ''; return; }
  const o = {}, q = sel || mirado; if (sel) { o.c = 1; if (sel.k === 'hand') o.h = sel.u; else if (sel.k === 'min') o.r = 'm' + sel.u; else o.p = 1; const g = $('.apunta')?.dataset.r || fcO; if (g) o.g = g; }
  else if (q) { if (q.h) o.h = +q.h; else if (q.r) o.r = q.r; else if (q.pow !== undefined) o.p = 1; }
  const t = JSON.stringify(o); if (t === (dicho || '{}')) return; if (RED.di({ t: 'mira', ...o })) dicho = t;
}, 220);
function pintaMira() {
  document.querySelectorAll('.rmira,.rcoge').forEach(e => e.classList.remove('rmira', 'rcoge')); let f = $('#flecha'); const v = M?.net && S && !S.over && M.ve, e = v && (v.h !== undefined ? $('.rmano')?.children[v.h] : v.r ? $('#' + v.r) : v.p ? $('#s1 .pw') : null), g = e && v.g && $('#' + v.g);
  if (e) e.classList.add(v.c ? 'rcoge' : 'rmira'); if (!g) return f?.remove();
  if (!f) { f = $('#arrow').cloneNode(true); f.id = 'flecha'; document.body.append(f); }
  const c = n => { const b = n.getBoundingClientRect(); return [b.left + b.width / 2, Math.max(8, b.top + b.height / 2)]; }, a = c(e), b = c(g); f.style.display = 'block';
  f.firstElementChild.setAttribute('d', `M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2 + 40} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}`); f.lastElementChild.setAttribute('cx', b[0]); f.lastElementChild.setAttribute('cy', b[1]);
}
/* mecha: en los últimos segundos del turno una soga serpentea por el centro, arde hacia el botón y, si llega, explota */
const ARDE = 20; let mecha = null;
function prende() {
  const F = M?.net && S && !S.over && !S.vote && !mano ? M.fin : 0, q = F ? (F - performance.now()) / 1000 : 99, m = $('#mecha');
  if (mecha && (F !== mecha || !m || q <= 0)) { const boom = m && !S?.over && mecha - performance.now() < 700; m?.remove(); mecha = null; $('#end')?.classList.remove('prisa'); if (boom) explota(); if (q <= 0) return; }
  if (q > ARDE || q <= 0 || !$('.mid')) return;
  if (!mecha) { mecha = F; const c = document.createElement('canvas'); c.id = 'mecha'; c.setAttribute('aria-hidden', true); $('.mid').append(c); soga(c, F); $('#say').textContent = S.act === view ? `Te quedan ${Math.ceil(q)} segundos` : ''; }
  $('#end').classList.toggle('prisa', q < 6 && S.act === view); if (S.act === view) noise(.24, q < 6 ? .07 : .03, 5200);
}
function soga(c, F) {
  const g = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight, D = Math.min(2, devicePixelRatio || 1), P = [], k = Math.max(.72, Math.min(1.25, W / 640)), quieto = calm.matches; c.width = W * D; c.height = H * D; c.dataset.q = 0;
  const e = $('#end').getBoundingClientRect(), r = c.getBoundingClientRect(), z = r.width / W || 1, xf = (e.left + e.width / 2 - r.left) / z, yf = (e.bottom - r.top) / z - 2, x0 = 8, y0 = H - 24 * k, t0 = performance.now(); let antes = t0;
  /* dos ondas lentas que avanzan a distinto ritmo; el final sube hasta el botón */
  const en = (s, t) => { const a = quieto ? .5 : Math.min(1, (t - t0) / 900), v = quieto ? 0 : t / 1000, h = Math.max(0, (s - .84) / .16), u = h * h * (3 - 2 * h), f = (1 - u) * a; return [x0 + (xf - x0) * s + Math.sin(s * 15 - v * 1.1) * 3.5 * k * f, y0 + (yf - y0) * u + (Math.sin(s * 13 - v * 1.5) * 8 + Math.sin(s * 23 + v * .8) * 3.5) * k * f]; };
  const traza = (L, w, col, dy = 0) => { g.beginPath(); L.forEach((p, n) => n ? g.lineTo(p[0], p[1] + dy) : g.moveTo(p[0], p[1] + dy)); g.lineWidth = w * k; g.strokeStyle = col; g.stroke(); };
  const pinta = t => {
    if (!c.isConnected) return; const falta = (F - t) / 1000, q = Math.max(0, Math.min(1, 1 - falta / ARDE)), dt = Math.min(.05, (t - antes) / 1000), prisa = falta < 6; antes = t; c.dataset.q = q.toFixed(3);
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; const n = Math.max(3, Math.ceil((1 - q) * 96)), L = []; for (let i = 0; i <= n; i++) L.push(en(q + (1 - q) * i / n, t));
    traza(L, 10, '#0005', 5 * k); traza(L, 11, '#3a2109'); traza(L, 8, '#b5813f'); traza(L, 3, '#edcf95', -1.7 * k);
    /* las hebras van atadas a la soga, no a la llama: por eso no se deslizan al arder */
    g.lineWidth = 1.5 * k; g.strokeStyle = '#5d3712'; g.beginPath(); const paso = 7 * k / (xf - x0); for (let s = Math.ceil(q / paso) * paso; s < 1; s += paso) { const a = en(s, t), b = en(Math.min(1, s + .004), t), m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / m, uy = (b[1] - a[1]) / m, w = 4 * k; g.moveTo(a[0] - ux * 2.4 * k + uy * w, a[1] - uy * 2.4 * k - ux * w); g.lineTo(a[0] + ux * 2.4 * k - uy * w, a[1] + uy * 2.4 * k + ux * w); } g.stroke();
    /* punta quemada y brasa */
    const [x, y] = L[0], T = []; for (let i = 0; i <= 6; i++) T.push(en(Math.min(1, q + 20 * k / (xf - x0) * i / 6), t)); traza(T, 9, '#1b0f06cc'); traza(T.slice(0, 4), 5, '#ff6a1a'); traza(T.slice(0, 2), 4, '#ffe28a');
    if (P.length < 110) for (let i = quieto ? 0 : prisa ? 4 : 2; i--;) { const h = Math.random(); P.push(h < .5 ? { x, y, vx: (Math.random() - .62) * 26, vy: -30 - Math.random() * 50, v: .45, d: .45, r: 5 + Math.random() * 5, f: 1 } : h < .85 ? { x, y, vx: (Math.random() - .6) * 190, vy: -50 - Math.random() * 130, v: .6, d: .6, r: 1.1 + Math.random() * 1.3, f: 2 } : { x, y: y - 8, vx: -8 - Math.random() * 12, vy: -24, v: 1, d: 1, r: 4, f: 0 }); }
    for (let i = P.length; i--;) { const p = P[i]; p.v -= dt; if (p.v <= 0) { P.splice(i, 1); continue; } p.x += p.vx * dt * k; p.y += p.vy * dt * k; if (p.f === 2) p.vy += 330 * dt; }
    for (const p of P) if (!p.f) { const a = p.v / p.d; g.globalAlpha = a * .3; g.fillStyle = '#3b322c'; g.beginPath(); g.arc(p.x, p.y, (p.r + (1 - a) * 9) * k, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; const R = (prisa ? 34 : 27) * k * (quieto ? 1 : .86 + Math.random() * .28), G = g.createRadialGradient(x, y - 3, 0, x, y - 3, R); G.addColorStop(0, '#fff3c4'); G.addColorStop(.25, '#ffb52ecc'); G.addColorStop(.6, '#ff5a1455'); G.addColorStop(1, '#ff3a0000'); g.fillStyle = G; g.beginPath(); g.arc(x, y - 3, R, 0, 7); g.fill();
    for (const p of P) if (p.f) { const a = p.v / p.d; g.globalAlpha = a; g.fillStyle = p.f === 2 ? '#ffe9a0' : a > .6 ? '#ffd257' : a > .3 ? '#ff8a24' : '#e0401a'; g.beginPath(); g.arc(p.x, p.y, Math.max(.4, p.r * (p.f === 1 ? a : 1)) * k, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; requestAnimationFrame(pinta);
  };
  requestAnimationFrame(pinta);
}
function explota() {
  const b = $('#end')?.getBoundingClientRect(); if (!b) return; const x = b.left + b.width / 2, y = b.top + b.height / 2;
  pop('boom', '', x, y, 520); for (let i = 0; i < 16; i++) { const r = 60 + Math.random() * 70, g = Math.random() * 6.28; pop('chis', '', x, y, 620, `--x:${Math.cos(g) * r}px;--y:${Math.sin(g) * r}px`); }
  noise(.5, .6, 260); tone(90, .4, 'sine', .35, 0, 34); quake(8);
}
setInterval(prende, 250);
/* cuenta atrás: en la mano inicial y en la votación se ve desde el principio; en el botón, los últimos ARDE segundos */
let tic = 0;
setInterval(() => {
  const s = M?.net && M.fin && S && !S.over ? Math.max(0, Math.ceil((M.fin - performance.now()) / 1000)) : 999, e = $('#end'), b = modal.hidden ? null : modal.querySelector('.box:has(.mul),.box:has(.laws)'); if (e) s <= ARDE && !mano ? e.dataset.s = s : delete e.dataset.s;
  if (!b || s === 999) return; if (M.finV !== M.fin) { M.finV = M.fin; M.tot = Math.max(1, s); } let r = b.querySelector('.reloj');
  if (!r) { r = document.createElement('div'); r.className = 'reloj'; r.setAttribute('role', 'timer'); r.innerHTML = `<span></span><i></i>`; b.querySelector('h2').after(r); }
  const ley = !!b.querySelector('.laws'); r.firstChild.innerHTML = s ? `${s === 1 ? 'Queda' : 'Quedan'} <b>${s}</b> s. ${ley ? 'Si no eliges, sale una ley al azar.' : 'Después empieza la partida con estas cartas.'}` : 'Se acabó el tiempo.'; r.style.setProperty('--q', Math.min(1, s / M.tot)); r.classList.toggle('prisa', s <= 10);
  if (s <= 10 && s && s !== tic) tone(s <= 3 ? 1180 : 820, .07, 'square', .05); tic = s;
}, 250);
/* en línea se pide un nombre o mote, nada más */
const mote = () => load('nombre', '');
/* contra la máquina se pide una vez y se puede saltar */
const conMote = f => () => !RED.hay || mote() || load('sinmote', 0) ? f() : pideNombre(f, menu, 1);
function pideNombre(sigue, vuelve = menu, salta) {
  leave(); app.innerHTML = `<div class="page"><header><h2>¿Cómo te llamas?</h2><button class="btn alt" id="bk">Volver</button></header><div class="mjs"><section><h3>Tu nombre o mote</h3><form id="nf"><input id="ni" maxlength="20" autocomplete="nickname" aria-label="Tu nombre o mote" aria-describedby="nx"><button class="btn">Seguir</button></form>${salta ? '<button class="btn alt" id="nn">Ahora no</button>' : ''}</section></div></div>`;
  if (salta) $('#nn').onclick = () => { save('sinmote', 1); sigue(); }; const i = $('#ni'); i.value = mote(); i.focus(); $('#bk').onclick = vuelve; $('#nf').onsubmit = e => { e.preventDefault(); const n = i.value.replace(/\s+/g, ' ').trim(); if (!n) return i.focus(); save('nombre', n); sigue(); };
}
function multi() {
  if (!mote()) return pideNombre(multi); const g = RED.guardada(); leave(); app.innerHTML = `<div class="page">${CRUZ}<header><h2>Multijugador</h2></header><p>Juega contra otra persona, cada uno desde su aparato. Los <button class="link en" id="mfo">nombres y fotos</button> que hayas cambiado solo los ves tú.</p><p>Juegas como <b id="mn"></b>. <button class="link" id="mn1">Cambiar</button></p>${g ? '<p><button class="btn" id="mv0">Volver a la partida en línea</button></p>' : ''}<div class="mjs"><section><h3>Invitar a alguien</h3><p>Eliges líder y te damos un enlace para enviárselo.</p><button class="btn" id="mc">Crear partida</button></section><section><h3>Tengo un código</h3><p>Si te han enviado un enlace, basta con abrirlo.</p><form id="mf"><input id="mi" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="ABC234" aria-label="Código de la partida"><button class="btn">Entrar</button></form></section></div></div>`;
  $('#mn').textContent = mote(); $('#mfo').onclick = () => { trasFotos = multi; custom(); }; $('#mn1').onclick = () => pideNombre(multi, multi);
  $('#bk').onclick = menu; $('#mc').onclick = () => heroSel('Elige tu líder', (h, b, mz) => { salaEspera(1); conQue = { h, mz }; RED.crea(mote(), h, deckOf(h, mz), m => m.t === 'sala' ? salaEspera() : deRed(m)); }); if (g) $('#mv0').onclick = vuelta;
  $('#mf').onsubmit = e => { e.preventDefault(); const c = $('#mi').value.trim().toUpperCase(); if (/^[A-Z2-9]{6}$/.test(c)) unirse(c); else $('#mi').focus(); };
}
const unirse = c => !mote() ? pideNombre(() => unirse(c)) : heroSel('Te han retado: elige tu líder', (h, b, mz) => { cargando(); RED.entra(mote(), c, h, deckOf(h, mz), deRed); }, null, 3);
const cargando = () => { leave(); app.innerHTML = '<div class="page"><header><h2>Conectando…</h2></header></div>'; };
const vuelta = () => { cargando(); if (!RED.vuelve(deRed)) menu(); };
/* con quién se espera al rival: líder y, si es un mazo propio, cuál. Se puede cambiar sin que cambie el código */
let conQue = null;
const cambiaMazo = () => heroSel('Cambia de líder o de mazo', (h, b, mz) => { if (RED.di({ t: 'lider', hero: h, deck: deckOf(h, mz) })) conQue = { h, mz }; else aviso('Sin conexión. Reconectando…'); }, () => salaEspera(), 4);
function salaEspera(aun) {
  leave(); const u = `${location.origin}${location.pathname}?sala=${RED.sala || ''}`;
  app.innerHTML = `<div class="page"><header><h2>${aun ? 'Creando la partida…' : 'Esperando a tu rival'}</h2><button class="btn alt" id="bk">Cancelar</button></header>${aun ? '' : `<p>Envía este enlace a quien quieras retar. La partida empieza sola cuando entre. <b>Deja esta página abierta mientras esperas:</b> si la cierras, el código caduca a los 10 minutos.</p><div class="mjs">${conQue ? `<section class="con ${HERO[conQue.h].s}"><h3>Juegas con</h3><div>${art(conQue.h)}<p><b></b><small>${HERO[conQue.h].n}</small></p></div><button class="btn" id="mz">Cambiar</button></section>` : ''}<section><h3>Enlace</h3><input id="ml" readonly value="${u}" aria-label="Enlace de la partida"><button class="btn" id="mk">Copiar enlace</button></section><section><h3>O el código</h3><p class="cod">${RED.sala}</p></section></div>`}</div>`;
  $('#bk').onclick = () => { RED.cierra(); menu(); }; if ($('#mz')) { app.querySelector('.con b').textContent = MZ.find(m => m.id === conQue.mz)?.n || 'Mazo predeterminado'; $('#mz').onclick = cambiaMazo; } if (!aun) $('#mk').onclick = async () => { try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'PolitiCards', text: 'Te reto a una partida de PolitiCards', url: u }); else { await navigator.clipboard.writeText(u); $('#mk').textContent = 'Copiado'; } } catch { $('#ml').select(); } };
}

/* ---------- pantallas ---------- */
/* red: se cambia de pantalla sin salir de la partida en línea */
function leave(red) { $('#flecha')?.remove(); if (M?.pid && S && !S.over) informa(); if (M?.net && red !== true) { RED.di({ t: 'rinde' }); RED.cierra(); } aviso(''); run++; Q = []; cur = null; hand0(null); busy = false; sel = null; noDrag(); S = null; M = null; close(); unspect(); arrow(); fx.innerHTML = habla.innerHTML = ''; app.scrollTop = 0; }
const CONGRESO = `<svg viewBox="0 0 400 200" aria-hidden="true"><path d="M20 200V86h360v114z" fill="#ead9b8"/><path d="M290 86h90v114h-90z" fill="#d6c094"/><path d="M12 78h376v10H12z" fill="#f6ead0"/><path d="M96 78L200 26l104 52z" fill="#f6ead0"/><path d="M118 74l82-41 82 41z" fill="#d6c094"/>${[106, 140, 174, 208, 242, 276].map(x => `<path d="M${x} 90h18v96h-18z" fill="#fff8e6"/><path d="M${x + 11} 90h7v96h-7z" fill="#dcc89f"/><path d="M${x - 3} 88h24v7h-24zM${x - 3} 184h24v6h-24z" fill="#f6ead0"/>`).join('')}${[34, 66, 322, 354].map(x => `<path d="M${x} 104h18v30h-18zM${x} 148h18v32h-18z" fill="#7d9bb0"/>`).join('')}<path d="M200 26V2" stroke="#8a6a3c" stroke-width="3"/><path d="M201 3h30v18h-30z" fill="#d62f3e"/><path d="M201 8h30v8h-30z" fill="#f6b72e"/><path d="M80 200l12-10h216l12 10z" fill="#c9b588"/></svg>`;
function menu() {
  leave(); music('menu'); const m = load('match', null), ok = m && m.S && m.S.p && !m.M?.hot && HERO[m.S.p[0].hero];
  app.innerHTML = `<div class="menu"><button class="mut" id="n11"></button><div class="top"><h1>PolitiCards</h1><p>El guiñol de la política española, temporada 2026</p></div><div class="stage">${CONGRESO}<div class="boards"></div><div class="cast" style="z-index:1">${shuffle(Object.keys(HERO)).map(h => `<div>${drawn(h)}</div>`).join('')}</div></div><nav>${ok ? '<button class="btn big" id="n0">Continuar la partida</button>' : ''}<div class="row"><button class="btn ${ok ? '' : 'big'}" id="n1">${CAMPS.I || CAMPS.D ? 'Seguir la campaña' : 'Campaña a la Moncloa'}</button><button class="btn alt" id="n2">Partida rápida</button>${HAYPRUEBAS ? '<button class="btn alt" id="n13">Pruebas</button>' : ''}${RED.hay ? '<button class="btn alt" id="n12">Multijugador</button>' : ''}</div><div class="row" style="gap:4px"><button class="link" id="n4">Mis mazos</button><button class="link" id="n9">Música</button><button class="link" id="n8">Estilo de dibujo</button><button class="link" id="n7">Fotos y nombres</button><button class="link" id="n5">Hemeroteca 2026</button><button class="link" id="n6">Cómo se juega</button></div><small>${rec.w + rec.l ? `Llevas ${rec.w} victorias, ${rec.l} derrotas y ${rec.runs} investidura${rec.runs === 1 ? '' : 's'}. ${rec.runs ? '<button class="link" id="n10" style="min-height:0;padding:0 4px;color:inherit;font-size:inherit">Volver a ver la jura</button> ' : ''}` : ''}Parodia. Los personajes son marionetas de ficción, dibujadas con IA. Las frases con fecha son reales; las de personajes inventados, no.</small></nav></div>`;
  const mu = () => { $('#n11').innerHTML = ico(set.mute ? 'mute' : 'snd') + `<span>${set.mute ? 'Sonido: no' : 'Sonido: sí'}</span>`; $('#n11').setAttribute('aria-pressed', !!set.mute); }; mu();
  $('#n11').onclick = () => { set.mute = !set.mute; save('set', set); mu(); set.mute ? MUS.stop() : wake(); };
  if (ok) $('#n0').onclick = () => resume(m); if (RED.hay) $('#n12').onclick = () => multi();
  $('#n1').onclick = conMote(campMap); $('#n9').onclick = musicDlg; if ($('#n10')) $('#n10').onclick = () => rec.last ? oath(rec.last, rec.jefe) : heroSel('¿Quién toma posesión?', oath, null, 2); $('#n4').onclick = misMazos; $('#n5').onclick = hemer; $('#n7').onclick = () => custom(); $('#n8').onclick = styles; $('#n6').onclick = help;
  $('#n2').onclick = conMote(rapida); if (HAYPRUEBAS) $('#n13').onclick = pruebas;
}
/* ---------- partida rápida: tu líder sale al centro y, en la otra mitad, eliges rival ---------- */
const niveles = () => `<div class="chips" role="group" aria-label="Dificultad">${['Tertulia', 'Congreso', 'Tribunal Supremo'].map((n, i) => `<button data-l="${i}" aria-pressed="${set.lvl === i}">${n}: ${['fácil', 'normal', 'difícil'][i]}</button>`).join('')}</div>`;
/* el retrato vuela desde la carta tocada (r) hasta su sitio en la pantalla partida */
const saleDe = (e, r, ms) => { const f = e.getBoundingClientRect(); return e.animate([{ transform: `translate(${r.x + r.width / 2 - f.x - f.width / 2}px,${r.y + r.height / 2 - f.y - f.height / 2}px) scale(${r.height / f.height})` }, { transform: 'translateY(-3%) scale(1.09)', offset: .68 }, { transform: 'none' }], { duration: calm.matches ? 1 : set.fast ? ms * .6 : ms, easing: 'cubic-bezier(.25,.75,.3,1)' }).finished.catch(() => { }); };
const mitad = (h, c) => `<div class="ray"></div><div class="pt">${art(h)}</div><div class="nmp"><h2>${HERO[h].n}</h2><p>${HINT[h]}</p>${c}</div>`;
async function alFrente(h, b) {
  const id = run, k = set.fast ? .6 : 1, r = b.querySelector('svg').getBoundingClientRect(), V = document.createElement('div'); V.className = 'vs in sol';
  V.innerHTML = `<div class="hf a ${HERO[h].s}">${mitad(h, '')}</div><div class="gran"><h2>${HERO[h].n}</h2><p>${HINT[h]}</p></div>`; app.querySelector('.page').inert = true; app.append(V);
  const x = r.x + r.width / 2, y = r.y + r.height / 2; V.firstChild.animate([{ clipPath: `circle(${r.width / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` }], { duration: calm.matches ? 1 : 420 * k, easing: 'cubic-bezier(.5,0,.7,.6)' });
  noise(.35, .22, 520); saleDe(V.querySelector('.pt'), r, 480); setTimeout(() => { if (id === run && V.isConnected) { V.classList.add('sello'); sfx.gavel(); } }, 330 * k);
  await new Promise(ok => { const z = setTimeout(ok, 1250 * k); V.onclick = () => { clearTimeout(z); ok(); }; }); V.onclick = null; return id === run && V.isConnected ? V : null;
}
const rapida = () => !rec.ini ? eligeDos(rapida) : heroSel('Elige líder', async (h, b, mz) => { const V = await alFrente(h, b); if (V) eligeRival(h, V, 0, mz); }, null, 0, 1);
function eligeRival(h, V, pr, mz) {
  const B = document.createElement('div'), id = run, k = set.fast ? .6 : 1; let ya = false; B.className = 'hf b N';
  B.innerHTML = `<div class="ray"></div><div class="els" tabindex="-1">${CRUZ}<h2>Elige rival</h2>${pr ? '<p>Juega cartas, pero no ataca. Tú empiezas con 10 de Oro y las cartas nuevas.</p>' : ''}${niveles()}<div class="riv">${Object.values(HERO).map(x => `<button class="${x.s}" data-k="${x.id}">${art(x.id)}<span><b>${x.n}</b><small>${x.pn}</small></span></button>`).join('')}</div></div>`;
  const m = document.createElement('button'); m.className = 'link camb'; m.textContent = 'Cambiar'; m.onclick = pr ? pruebas : rapida; V.querySelector('.nmp').append(m);
  V.append(B); V.insertAdjacentHTML('beforeend', '<div class="seam"></div><div class="vsb">VS</div>'); B.getBoundingClientRect(); V.classList.add('elr'); V.classList.remove('sol'); noise(.4, .25, 500);
  B.querySelector('#bk').onclick = menu; B.querySelectorAll('[data-l]').forEach(x => x.onclick = () => { set.lvl = +x.dataset.l; save('set', set); B.querySelectorAll('[data-l]').forEach(y => y.setAttribute('aria-pressed', y === x)); });
  B.querySelector('.els').focus({ preventScroll: true });
  B.querySelectorAll('[data-k]').forEach(x => x.onclick = async () => {
    if (ya) return; ya = true; const r = x.dataset.k, q = x.querySelector('svg').getBoundingClientRect(), espera = ms => new Promise(ok => setTimeout(ok, ms * k)); sfx.talk(HERO[r].n); m.remove();
    const [ca, cb] = lados(h, r); V.querySelector('.hf.a').className = 'hf a ' + ca; B.className = 'hf b ' + cb; B.innerHTML = mitad(r, ''); V.classList.remove('elr'); noise(.35, .22, 520); saleDe(B.querySelector('.pt'), q, 480); await espera(420); if (id !== run || !V.isConnected) return;
    V.classList.add('hit'); sfx.gavel(); sfx.hit(); await espera(900); if (id !== run || !V.isConnected) return;
    if (pr) prueba(h, r); else { const a = { hero: h, deck: deckOf(h, mz), mz }, b = { hero: r, deck: mazoVivo(r) }; start(a, b, { ai: 1, lvl: set.lvl, a, b }); } app.append(V); V.style.pointerEvents = 'none'; V.getBoundingClientRect(); V.classList.add('out'); setTimeout(() => V.remove(), 560);
  });
}
/* dos pestañas: predeterminados y mis mazos. solo: 1 al crear un mazo y 2 en campaña, pruebas y la jura, sin pestañas; 3 con una invitación, sin el botón que saca de aquí; 4 al cambiar de mazo mientras se espera al rival */
/* cerr: los líderes sin desbloquear salen con candado (campaña y partida rápida) */
const CANDADO = '<svg class="cdo" viewBox="0 0 60 60" aria-hidden="true"><path d="M18 28V19a12 12 0 0 1 24 0v9" fill="none" stroke="#fff6e3" stroke-width="6"/><rect x="11" y="27" width="38" height="28" rx="5" fill="#f6b72e" stroke="#2a1512" stroke-width="3"/><path d="M30 37v9" stroke="#2a1512" stroke-width="5" stroke-linecap="round"/></svg>';
const tarjeta = (h, no) => `<button class="hero ${h.s} ${no ? 'cerr' : ''}" data-k="${h.id}">${art(h.id)}${no ? CANDADO : ''}<div><h3>${h.n}</h3><small>${HINT[h.id]}</small><b>${h.pn}</b>${h.px}<b>Mazo de ${h.th === 'Medio' ? 'Medios' : h.th === 'Influencer' ? 'Influencers' : h.th + 's'}</b></div></button>`;
const cerrado = h => { const s = CONTRA[HERO[h].s], L = deBando(s), toca = (CAMPS[s]?.jefe || jefeDe(L[0], rec.des)) === h; sfx.gavel(); dialog(`${HERO[h].n}: sin desbloquear`, `<p>Te espera al final de la campaña de ${s === 'I' ? 'izquierdas' : 'derechas'}, la de ${L.map(k => HERO[k].n).join(' o ')}. Si le ganas, se desbloquea.${toca ? ' <b>Es el próximo jefe.</b>' : ' Antes hay otros.'}</p><p>En multijugador están todos abiertos.</p>`, [['Vale', close]]); };
function heroSel(t, cb, sal, solo, cerr) {
  const no = h => cerr && !abierto(h);
  const dos = !solo || solo > 2, mz = dos ? MZ : [], mios = dos && set.mios && mz.some(completo); leave(!!sal); app.innerHTML = `<div class="page">${sal ? '' : CRUZ}<header><h2>${t}</h2>${sal ? '<button class="btn alt" id="bk">' + (solo === 4 ? 'Volver' : 'Salir') + '</button>' : ''}</header>${dos ? `<div class="chips pes" role="tablist"><button role="tab" data-p="0">Predeterminados</button><button role="tab" data-p="1">Mis mazos (${mz.length})</button></div><div id="pmz">${mz.length ? `<div class="mzs el">${mz.map(m => `<article class="${HERO[m.h].s}"><button class="ver" data-mz="${m.id}" ${completo(m) && !no(m.h) ? '' : 'disabled'}>${art(m.h)}<span><b></b><small>${HERO[m.h].n}</small>${completo(m) ? '' : `<i class="mal">${estadoMz(m)}</i>`}${no(m.h) ? '<i class="mal">Líder sin desbloquear</i>' : ''}</span></button></article>`).join('')}</div>` : '<p>Aún no tienes ningún mazo propio. Se hacen en «Mis mazos», en el menú.</p>'}${sal || solo ? '' : `<button class="btn" id="irmz">${mz.length ? 'Editar mis mazos' : 'Hacer un mazo'}</button>`}</div>` : ''}<div class="heroes">${Object.values(HERO).map(h => tarjeta(h, no(h.id))).join('')}</div></div>`;
  if (dos) { const ve = p => { $('#pmz').hidden = !p; app.querySelector('.heroes').hidden = !!p; app.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-selected', +b.dataset.p === p)); }; ve(mios ? 1 : 0); app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = +b.dataset.p; sfx.card(); set.mios = !!p; save('set', set); ve(p); }); if ($('#irmz')) $('#irmz').onclick = misMazos; }
  $('#bk').onclick = sal || (solo === 1 ? misMazos : menu); app.querySelectorAll('[data-mz]').forEach(b => { const m = MZ.find(x => x.id === b.dataset.mz); b.querySelector('b').textContent = m.n; b.onclick = () => { sfx.talk(HERO[m.h].n); cb(m.h, b, m.id); }; }); app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const h = b.dataset.k; if (no(h)) return cerrado(h); sfx.talk(HERO[h].n); cb(b.dataset.k, b); });
}
/* ---------- mis mazos: hasta 10, cada uno con su nombre, su líder y sus cartas. MZ = [{ id, n, h, d }] ---------- */
const guardaMz = () => save('mazos', MZ), completo = m => m.d.length === DECK, estadoMz = m => completo(m) ? `${DECK} cartas` : `Incompleto: ${m.d.length} de ${DECK}`;
const nuevoMz = (h, d = [], n) => { const u = new Set(MZ.map(m => m.n)); n ??= HERO[h].n; let k = 2, x = n; while (u.has(x)) x = `${n.slice(0, 20)} ${k++}`; const m = { id: Date.now().toString(36) + rnd(1e6).toString(36), n: x, h, d: [...d] }; MZ.push(m); guardaMz(); return m; };
function misMazos() {
  leave(); const lleno = MZ.length >= MAXMZ;
  app.innerHTML = `<div class="page">${CRUZ}<header><h2>Mis mazos</h2></header><p>Hazte hasta ${MAXMZ} mazos: eliges el líder y sus ${DECK} cartas, de su bando o neutrales, con 2 copias como mucho de cada una. Los tienes en la pestaña «Mis mazos» al elegir líder, en partida rápida y en multijugador. <b>Llevas ${MZ.length} de ${MAXMZ}.</b></p><div class="mzs">${lleno ? '' : '<button class="btn big mas" id="mzn">Nuevo mazo</button>'}${MZ.map(m => `<article class="${HERO[m.h].s}" data-m="${m.id}"><button class="ver" data-ed="${m.id}">${art(m.h)}<span><b></b><small>${HERO[m.h].n}</small><i class="${completo(m) ? '' : 'mal'}">${estadoMz(m)}</i></span></button><div><button data-ed="${m.id}">Editar</button><button data-cp="${m.id}" ${lleno ? 'disabled' : ''}>Copiar</button><button data-rm="${m.id}">Borrar</button></div></article>`).join('')}</div></div>`;
  const de = id => MZ.find(m => m.id === id); app.querySelectorAll('[data-m]').forEach(e => { e.querySelector('b').textContent = de(e.dataset.m).n; });
  $('#bk').onclick = menu; if (!lleno) $('#mzn').onclick = () => heroSel('¿Quién lidera el mazo?', h => deckEd(nuevoMz(h)), null, 1);
  app.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => deckEd(de(b.dataset.ed))); app.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { const m = de(b.dataset.cp); nuevoMz(m.h, m.d, m.n); misMazos(); });
  app.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const m = de(b.dataset.rm); dialog('¿Borrar este mazo?', '<p><b id="mzb"></b> se borra del todo.</p>', [['Borrar', () => { MZ = MZ.filter(x => x !== m); guardaMz(); close(); misMazos(); }], ['No', close]]); $('#mzb').textContent = m.n; });
}
/* rellena los huecos: primero con el recomendado del líder y, si no basta, con cartas de su bando */
const rellena = (h, d) => { const o = [...d], n = c => o.filter(x => x === c).length, rec = autoDeck(h), tope = c => rec.filter(x => x === c).length; for (const c of new Set(rec)) while (o.length < DECK && n(c) < tope(c)) o.push(c); for (const c of [...rec, ...shuffle(paraMazo(h))]) if (o.length < DECK && n(c) < 2) o.push(c); return o; };
function deckEd(m, type = 'Todas') {
  const y = app.scrollTop; leave(); const { h, d } = m, tipo = c => C[c].sp ? 'Maniobra' : C[c].t, pool = paraMazo(h).sort((a, b) => C[a].c - C[b].c || C[a].n.localeCompare(C[b].n)), types = ['Todas', ...new Set(pool.map(tipo))], cnt = c => d.filter(x => x === c).length, falta = DECK - d.length;
  app.innerHTML = `<div class="page">${CRUZ}<header><h2>Editar mazo</h2></header><div class="mzc ${HERO[h].s}">${art(h)}<label>Nombre<input id="mzi" maxlength="24" autocomplete="off"></label><p>Líder: <b>${HERO[h].n}</b>. ${HERO[h].px}</p></div><p>Toca una carta para pasar de 0 a 1 y a 2 copias. Solo salen las de su bando y las neutrales. <b class="${falta ? 'mal' : ''}">${falta ? `Te ${falta > 1 ? 'faltan' : 'falta'} ${falta} para poder jugarlo.` : 'Completo: ya puedes jugarlo.'}</b></p><div class="chips">${types.map(t => `<button data-t="${t}" aria-pressed="${t === type}">${t}</button>`).join('')}</div><div class="chips"><button id="rs" ${falta ? '' : 'disabled'}>Rellenar lo que falta</button><button id="cl" ${d.length ? '' : 'disabled'}>Vaciar</button></div><div class="cmp ed"><div class="gal">${pool.filter(c => type === 'Todas' || tipo(c) === type || !C[c].sp && C[c].t2 === type).map(c => `<button data-c="${c}" data-tip="${c}" style="${cnt(c) ? '' : 'opacity:.55'}" aria-label="${C[c].n}, ${cnt(c)} copias. ${C[c].x}">${cardH(c)}${cnt(c) ? `<em>×${cnt(c)}</em>` : ''}</button>`).join('')}</div>${deckList(d, [], 'Tu mazo')}</div></div>`;
  app.scrollTop = y; const re = (n, t = type) => { m.d = n; guardaMz(); deckEd(m, t); }, i = $('#mzi'); i.value = m.n;
  i.oninput = () => { const n = i.value.replace(/\s+/g, ' ').trim(); if (n) { m.n = n; guardaMz(); } }; i.onblur = () => { i.value = m.n; };
  wireDl(app, c => { sfx.card(); const k = d.indexOf(c); re(d.filter((_, j) => j !== k)); });
  $('#bk').onclick = misMazos; $('#rs').onclick = () => { sfx.card(); re(rellena(h, d)); }; $('#cl').onclick = () => dialog('¿Vaciar el mazo?', '<p>Se quitan todas las cartas. El nombre y el líder se quedan.</p>', [['Vaciar', () => { close(); re([]); }], ['No', close]]);
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => deckEd(m, b.dataset.t));
  app.querySelectorAll('[data-c]').forEach(b => { const c = b.dataset.c; b.onclick = () => { const n = cnt(c), rest = d.filter(x => x !== c); if (!n && !falta) return pop('fl x', 'Mazo lleno: quita una antes', innerWidth / 2, innerHeight * .5, 1300); sfx.card(); re(n === 2 || n === 1 && !falta ? rest : [...d, c]); const e = $(`[data-c="${c}"]`); if (e) inspect(c, e); }; b.onpointerenter = e => e.pointerType === 'mouse' && inspect(c, b); b.onpointerleave = unspect; });
}
app.addEventListener('scroll', unspect);
function styles() {
  leave(); const col = (px, t, x) => `<section class="sty ${PXON === px ? 'on' : ''}"><h3>${t}</h3><p>${x}</p><div>${Object.keys(HERO).map(h => px ? pixel(h) : latex(h)).join('')}</div><button class="btn ${PXON === px ? '' : 'alt'}" data-px="${+px}" aria-pressed="${PXON === px}">${PXON === px ? 'En uso' : 'Usar este'}</button></section>`;
  app.innerHTML = `<div class="page">${CRUZ}<header><h2>Estilo de dibujo</h2></header><p>Cambia todas las cartas a la vez, también a mitad de una partida guardada. Tus fotos no se tocan.</p><div class="stys">${col(true, 'Pixel art', 'Recreativa de los noventa.')}${col(false, 'Látex', 'Muñeco de guiñol con volumen.')}</div></div>`;
  $('#bk').onclick = menu; app.querySelectorAll('[data-px]').forEach(b => b.onclick = () => { PXON = set.px = b.dataset.px === '1'; save('set', set); sfx.coin(); styles(); });
}
let trasFotos = null; /* adónde lleva la cruz si no se entró desde la portada */
function custom(msg = '') {
  const y = app.scrollTop; leave(); const L = ALLC.filter(c => c.t !== 'Ficha' && (PUP[c.id] || CUS[c.id]));
  app.innerHTML = `<div class="page">${CRUZ}<header><h2>Fotos y nombres</h2></header><p>Pon tus imágenes y los nombres que quieras. Se guardan solo en este navegador y nadie más los ve, ni aunque compartas el juego. Las cartas que cambies dejan de soltar frases inventadas.</p>
  <p id="cmsg" role="status"><b>${msg}</b></p>
  <div class="chips"><label for="many" class="up">Subir muchas fotos a la vez</label><input type="file" id="many" accept="image/*" multiple><button id="lst">Pegar lista de nombres</button><button id="rst">Quitar todo lo mío</button></div>
  <p>Al subir muchas, cada foto va a la carta cuyo nombre coincida con el del archivo: «Santi Carrascal.jpg» o el nombre que le hayas puesto tú.</p>
  <div class="cus">${L.map(c => `<div class="${c.s}"><div class="im">${art(c.id)}</div><div><small>${ORIG[c.id].n}</small>${HINT[c.id] ? `<span class="ht">${HINT[c.id]}</span>` : ''}<input id="nm-${c.id}" data-n="${c.id}" value="${CUS[c.id]?.n || ''}" placeholder="${ORIG[c.id].n}" maxlength="40" aria-label="Nombre para ${ORIG[c.id].n}"><span class="chips"><label for="im-${c.id}" class="up">Foto</label><input type="file" id="im-${c.id}" data-i="${c.id}" accept="image/*">${CUS[c.id]?.i ? `<button data-d="${c.id}">Quitar</button>` : ''}</span></div></div>`).join('')}</div></div>`;
  app.scrollTop = y; const full = 'No cabe más en este navegador. Quita alguna foto.', put = (id, o) => { const e = CUS[id] = { ...CUS[id], ...o }; if (!e.n) delete e.n; if (!e.i) delete e.i; if (!e.n && !e.i) delete CUS[id]; };
  $('#bk').onclick = () => { const f = trasFotos || menu; trasFotos = null; f(); };
  app.querySelectorAll('[data-n]').forEach(e => e.onchange = () => { put(e.dataset.n, { n: clean(e.value) }); e.value = CUS[e.dataset.n]?.n || ''; $('#cmsg').textContent = saveCus() ? 'Nombre guardado.' : full; });
  app.querySelectorAll('[data-d]').forEach(e => e.onclick = () => { put(e.dataset.d, { i: null }); saveCus(); custom('Foto quitada.'); });
  app.querySelectorAll('[data-i]').forEach(e => e.onchange = async () => { const id = e.dataset.i, old = CUS[id]?.i; if (!e.files[0]) return; try { put(id, { i: await shrink(e.files[0]) }); } catch { return custom('Ese archivo no se puede leer como imagen.'); } if (saveCus()) return custom('Foto guardada.'); put(id, { i: old }); saveCus(); custom(full); });
  $('#many').onchange = async e => { let ok = 0; const no = []; for (const f of e.target.files) { const k = norm(f.name.replace(/\.[^.]+$/, '')), c = ALLC.find(c => [c.id, ORIG[c.id].n, CUS[c.id]?.n || c.id, OLD[c.id] || c.id].some(x => norm(x) === k)); if (!c) { no.push(clean(f.name)); continue; } const old = CUS[c.id]?.i; try { put(c.id, { i: await shrink(f) }); if (!saveCus()) { put(c.id, { i: old }); saveCus(); no.push(clean(f.name)); } else ok++; } catch { no.push(clean(f.name)); } } custom(`${ok} fotos colocadas.${no.length ? ' Sin colocar: ' + no.join(', ') + '.' : ''}`); };
  $('#lst').onclick = () => { dialog('Lista de nombres', `<p>Una carta por línea: a la izquierda el alias, a la derecha el nombre que quieres. Copia el texto si quieres guardarlo o llevarlo a otro navegador.</p><textarea id="ltx" rows="12" aria-label="Lista de nombres">${L.map(c => `${ORIG[c.id].n} = ${CUS[c.id]?.n || ''}`).join('\n')}</textarea>`, [['Guardar nombres', () => { let n = 0; $('#ltx').value.split('\n').forEach(l => { const p = l.split(/=|→/); if (p.length < 2) return; const c = ALLC.find(c => [ORIG[c.id].n, OLD[c.id] || c.id].some(x => norm(x) === norm(p[0]))); if (!c) return; const v = clean(p[1]); put(c.id, { n: v }); if (v) n++; }); custom(saveCus() ? `${n} nombres guardados.` : full); }], ['Cancelar', close]]); };
  $('#rst').onclick = () => dialog('¿Quitar todas tus fotos y nombres?', '<p>El juego vuelve a las marionetas y los alias.</p>', [['Quitar todo', () => { CUS = {}; saveCus(); custom('Todo como al principio.'); }], ['Cancelar', close]]);
}
const cite = ([t, w, , l]) => `<p>«${t}» <small>${l ? `<a href="${l}" target="_blank" rel="noopener">${w}</a>` : w}.</small></p>`;
function hemer() {
  leave(); const cs = [...Object.values(HERO), ...Object.values(C)].filter(c => c.r);
  app.innerHTML = `<div class="page">${CRUZ}<header><h2>Hemeroteca 2026</h2></header><p>Lo que hay detrás de cada chiste, con hechos publicados hasta el 26 de diciembre de 2026. Lo demás es guiñol.</p><div class="hem">${Object.values(NEWS).filter(n => n.r).map(n => `<article class="nw"><div><h3>${n.n}</h3><p>${n.r}</p></div></article>`).join('')}${cs.map(c => `<article>${art(c.id)}<div><h3>${c.n}</h3><p>${c.r}</p></div></article>`).join('')}</div><h3 style="margin:26px 0 8px">Lo dijeron de verdad</h3><p>Lo que dicen los líderes al presentarse, al usar su poder o cuando les sale enfrente alguien a quien se lo dijeron. Las que tienen enlace llevan a donde se publicaron.</p><div class="hem">${Object.keys(LORE).map(h => `<article>${art(h)}<div><h3>${HERO[h].n}</h3>${LORE[h].map(cite).join('')}</div></article>`).join('')}${Object.keys(SAYS).map(c => `<article>${art(c)}<div><h3>${C[c].n}</h3>${[...SAYS[c], ...(ADIOS[c] ? [ADIOS[c]] : [])].map(cite).join('')}</div></article>`).join('')}</div><h3 style="margin:26px 0 8px">Se lo dijeron a la cara</h3><div class="hem">${DUEL.map(d => `<article class="nw"><div><h3>${HERO[d[0]].n} y ${HERO[d[1]].n}</h3><p>«${d[2]}»</p>${cite([d[3], d[4], 0, d[5]])}</div></article>`).join('')}</div><h3 style="margin:26px 0 8px">Del archivo</h3><p>Gente que no sale en el juego.</p><div class="hem">${ARCH.map(a => `<article class="nw"><div>${cite([a[0], a[1], 0, a[2]])}</div></article>`).join('')}</div><p>Las demás salen de: ${[['https://www.elindependiente.com/politica/2016/10/28/las-10-frases-marcado-bloqueo-politico/', 'Sánchez y Rajoy, 2016'], ['https://theobjective.com/espana/politica/2024-04-29/texto-completo-discurso-sanchez/', 'Sánchez, 2024'], ['https://maldita.es/malditobulo/20230620/pedro-sanchez-dormir-tranquilo-ministros-unidas-podemos-gobierno', 'Sánchez, 2019'], ['https://theobjective.com/espana/2022-01-12/yolanda-diaz-reforma-laboral-chulisima/', 'Díaz, 2022'], ['https://www.diario-red.com/articulo/espana/belarra-llama-senor-guerra-sanchez-17000-millones-rearme-resolveria-crisis-vivienda/20250326140958044755.html', 'Belarra, 2025'], ['https://www.periodicodeibiza.es/noticias/nacional/2014/10/18/135851/pablo-iglesias-nos-conformamos-llegar-hasta-aqui-salimos-ganar.html', 'Iglesias, 2014'], ['https://www.voxespana.es/wp-content/uploads/2020/10/Discurso-Mocion-2.pdf', 'Abascal, 2020'], ['https://www.canalsur.es/noticias/feijoo-no-soy-presidente-porque-no-me-vendo/1984526.html', 'Feijóo, 2023'], ['https://www.elplural.com/politica/espana/feijoo-sumido-bucle-lapsus-augura-larga-campana-electoral-pp-todas-meteduras-pata_801936102', 'Feijóo, 2025 y 2026'], ['https://www.periodicodeibiza.es/noticias/nacional/2015/12/02/168686/rajoy-lia-cuenta-vecinos-alcalde.html', 'Rajoy, 2015'], ['https://www.elespanol.com/madrid/comunidad/20231116/mongola-mola-facha-patxa-ayuso-ironiza-formas-gusta-fruta/810169030_0.html', 'Ayuso, 2023']].map(([u, t]) => `<a href="${u}">${t}</a>`).join(', ')}.</p><p>Fuentes principales: <a href="https://www.politicaelectoral.com/es/espana/generales-2026/nacional">resultados del 29N</a>, <a href="https://www.elindependiente.com/espana/2026/11/25/camisetas-rufian-regueton-feijoo-campana-electoral-29-n/">anécdotas de campaña</a>, <a href="https://es.wikipedia.org/wiki/Caso_Koldo">sentencia del caso Koldo</a>, <a href="https://www.newtral.es/acuerdos-gobierno-pp-vox-comunidades-autonomas/20261220/">pactos autonómicos</a>, <a href="https://theobjective.com/espana/politica/2026-12-26/pp-vox-negociaciones-abascal-gobierno">negociación PAPE-Nox</a>.</p></div>`;
  $('#bk').onclick = menu;
}
function help() {
  dialog('Cómo se juega', `<p>Deja sin Vida al otro líder.</p><dl><dt>Oro</dt><dd>Pagas cartas con él. Sube uno por turno hasta 10.</dd><dt>Segundo turno</dt><dd>Empezar primero es una ventaja. Por eso quien va segundo recibe una carta más, un Sobre y un Interventor 1/2.</dd><dt>Mano</dt><dd>Caben 10 cartas. Si está llena, la que robes se pierde.</dd><dt>Desgaste</dt><dd>Si tu mazo está vacío, cada carta que debas robar te hace daño: 1, luego 2, luego 3… Así ninguna partida se queda atascada.</dd><dt>Final de turno</dt><dd>El botón se pone verde cuando ya no puedes hacer nada más.</dd><dt>Esbirros</dt><dd>Hasta cinco en la mesa. Atacan una vez por turno, desde el turno siguiente a entrar.</dd><dt>Bloquear</dt><dd>Hay que atacarle antes que a nadie.</dd><dt>Vía urgente</dt><dd>Ataca nada más llegar, sin esperar un turno.</dd><dt>Censura</dt><dd>Anula el texto, las palabras clave y las mejoras de un esbirro.</dd><dt>Esbirro</dt><dd>Una carta que está en la mesa. El líder nunca cuenta como esbirro, ni tampoco las cartas de la mano o del mazo. «Tus esbirros» son los de tu lado de la mesa.</dd><dt>Enemigo</dt><dd>Cualquier esbirro rival o su líder.</dd><dt>Maniobras</dt><dd>Las cartas sin Ataque ni Apoyo: casos, eventos y montajes. Hacen su efecto y se gastan.</dd><dt>Corrupción</dt><dd>Al llegar desde la mano, otro Político de tu mesa que aún pueda atacar gana +1 de Ataque hasta que acabe el turno.</dd><dt>Primera medida</dt><dd>Efecto que salta cuando llega a la mesa desde la mano.</dd><dt>Último escándalo</dt><dd>Efecto que salta cuando cae.</dd><dt>Congreso</dt><dd>Muestra quién va ganando: cada punto de Vida de ventaja vale 3 escaños.</dd><dt>Votación</dt><dd>Cada tres rondas, quien tenga más escaños elige una ley que vale para los dos.</dd><dt>Real Decreto</dt><dd>Si empiezas tu turno con 210 escaños (12 de Vida de ventaja), recibes esta carta una vez por partida: ${C.decreto.x}</dd></dl><h3>Sinergias de tipo</h3>${synInfo()}<p>Arrastra las cartas a la mesa, y los esbirros hasta el enemigo al que atacan. También puedes apuntar con dos clics: uno en tu esbirro, tu poder o la carta, y otro en el objetivo. Para ver qué hace una carta, mantenla pulsada o pon el ratón encima. Teclado: Intro para elegir, Esc para soltar, F para acabar el turno, H para ver el historial.</p>`, [['A jugar', close]]);
}
document.addEventListener('contextmenu', e => { if (e.target.closest('#game')) e.preventDefault(); });
/* gancho mínimo para pruebas y recarga en caliente */
window.PC = { get S() { return S; }, get busy() { return !!(busy || playing()); }, get free() { return !!myTurn(); }, get view() { return view; }, think, doAct, set, render };
window.claude?.hot?.snapshot?.(() => ({ m: M && S && !S.over ? { M, S: snap(S), view } : null }));
/* telón de entrada: el navegador no deja sonar nada hasta que se toca la página, así que ese toque sube el telón. Redoble mientras sube y, al acabar, la música */
function subeTelon() {
  const T = telon = document.createElement('div'); T.id = 'telon'; T.innerHTML = '<div class="tt"><h1>PolitiCards</h1><p>El guiñol de la política española</p><button class="btn big">Pulsa para empezar</button></div>'; document.body.append(T); app.inert = true; T.querySelector('button').focus({ preventScroll: true });
  let sube = null, t0 = 0;
  const fin = golpe => { if (telon !== T) return; telon = null; removeEventListener('keydown', tecla); app.inert = false; T.remove(); setTimeout(() => music(), golpe ? 300 : 0); };
  const toca = async () => {
    if (t0) { if (sube && performance.now() - t0 > 400) { sube.cancel(); fin(false); } return; }
    t0 = performance.now(); T.classList.add('ya'); const a = audio(); if (a && a.state !== 'running') await Promise.race([a.resume().catch(() => { }), wait(300)]);
    if (a?.state === 'running') MUS.once('redoble', a, Math.max(mvol(), .32));
    sube = T.animate(calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'none' }, { transform: 'translateY(1.2%)', offset: .07 }, { transform: 'translateY(-104%)' }], { duration: 2720, easing: calm.matches ? 'linear' : 'cubic-bezier(.45,.05,.6,1)', fill: 'forwards' });
    sube.finished.then(() => fin(true), () => { });
  };
  const tecla = e => { if (e.repeat || ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); toca(); };
  T.onclick = toca; addEventListener('keydown', tecla);
}
/* sin telón (invitación o partida a medias), la música se intenta nada más cargar; si el navegador no deja, wake() la arranca con el primer toque o tecla */
const boot = d => { if (!d?.m && !(RED.hay && (new URLSearchParams(location.search).get('sala') || RED.guardada(true)))) subeTelon(); menu(); if (!telon) wake(); if (d?.m) return resume(d.m); if (!RED.hay) return; const q = new URLSearchParams(location.search).get('sala'); if (q) { history.replaceState(null, '', location.pathname); const g = RED.guardada(true); if (g?.sala !== q.toUpperCase()) return unirse(q); } if (RED.guardada(true)) vuelta(); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
