/* PolitiCards · motor. Estado en JSON puro: la IA lo clona para pensar. */
const MAXB = 5, MAXH = 10, DECK = 30, HP = 30, SEATS = 350, MAJ = 210;
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const C = {};
/* id, nombre, bando (D/I/N), tipo, coste, ataque, apoyo, texto, extras */
const card = (id, n, s, t, c, a, h, x, o = {}) => { C[id] = { id, n, s, t: h ? t : 'Maniobra', c, a, h, x, sp: h === 0, ...o }; };

/* el Congreso traduce la diferencia de Vida a escaños: 30-30 es 175-175 y cada punto de ventaja vale 3 */
const seats = (S, p) => Math.max(5, Math.min(345, 175 + 3 * (Math.max(0, S.p[p].hp) - Math.max(0, S.p[1 - p].hp))));
const TYPES = ['Político', 'Tertuliano', 'Medio', 'Influencer', 'Internacional'];
/* algunas cartas tienen dos tipos (t y t2) */
const isT = (id, t) => !C[id].sp && (C[id].t === t || C[id].t2 === t);
const cnt = (S, p, t) => S.p[p].board.reduce((n, m) => n + (isT(m.id, t) && !m.jail ? 1 : 0), 0);
/* ---------- utilidades de estado ---------- */
const ev = (S, e) => { if (S.live) { if (S.by && (e.t === 'dmg' || e.t === 'fx')) e.by = S.by; S.ev.push(e); } };
/* mientras dura f, lo que pase sale de la carta o líder id, que está en r: así la pantalla sabe quién lanza qué */
const desde = (S, r, id, f) => { const b = S.by; S.by = r && [r, id]; f(); S.by = b; };
const snap = S => { const { ev, ...r } = S; return JSON.parse(JSON.stringify(r)); };
const sync = S => ev(S, { t: 'sync', s: S.live && snap(S) });
const all = S => [...S.p[0].board, ...S.p[1].board];
const mOf = (S, r) => all(S).find(m => m.u === +r.slice(1));
const own = (S, m) => S.p[0].board.includes(m) ? 0 : 1;
const ref = m => 'm' + m.u;
const mk = (S, id) => { const c = C[id]; return { u: S.uid++, id, a: c.a, h: c.h, mh: c.h, bl: !!c.bl, di: !!c.di, sil: 0, zz: 1, at: 0, fz: 0, ...(c.jail && { jail: c.jail }) }; };

function hit(S, r, n) {
  if (n <= 0) return; n += S.mas || 0; /* Escolapio: maniobras con más daño */
  if (r[0] === 'h') {
    const P = S.p[+r[1]];
    if (P.imm) return ev(S, { t: 'fx', r, x: 'Inmune' });
    if (S.news === 'futbol') n = Math.max(1, n - dob(S));
    const b = Math.min(P.arm, n); P.arm -= b; P.hp -= n - b;
    S.st.big = Math.max(S.st.big, n);
  } else { const m = mOf(S, r); if (!m || m.jail) return; /* pom: la pompa de Burbujaga para un golpe entero */ if (m.pom) { m.pom = 0; return ev(S, { t: 'fx', r, x: '¡Plop!' }); } m.h -= n; }
  ev(S, { t: 'dmg', r, n });
}
function heal(S, r, n) {
  const o = r[0] === 'h' ? S.p[+r[1]] : mOf(S, r); if (!o) return;
  if (r[0] === 'h') { n = Math.max(0, Math.min(n, o.max - o.hp)); o.hp += n; } else { n = Math.min(n, o.mh - o.h); o.h += n; }
  if (n > 0) ev(S, { t: 'heal', r, n });
}
/* apunta en el personaje de dónde sale cada mejora: k = tipo de origen, id = cuál, a/h = cuánto (o f/t = antes y después) */
const why = (m, k, id, a, h) => { if (!a && !h) return; const L = m.log ??= [], z = L.at(-1); if (z && z.k === k && z.id === id && !z.f) { z.a += a; z.h += h; if (!z.a && !z.h) L.pop(); } else L.push({ k, id, a, h }); };
/* a y h, en el suceso: lo que cambia de verdad, para que la pantalla lo dibuje saliendo de quien lo causa (S.by) */
const buff = (S, m, a, h) => { if (!m || m.jail) return; const da = Math.max(-m.a, a); why(m, ...(S.src || ['card', m.id]), da, h); m.a = Math.max(0, m.a + a); m.h += h; m.mh += h; ev(S, { t: 'fx', r: ref(m), x: (a >= 0 ? '+' : '') + a + '/' + (h >= 0 ? '+' : '') + h, a: da, h }); };
/* Censurar a alguien ya censurado no hace nada.
   Censura: fuera texto, palabras clave, imputación y mejoras. Vuelve a sus números de carta; el daño recibido se conserva */
const silence = (S, m) => { if (!m || m.jail) return; if (m.sil) return ev(S, { t: 'fx', r: ref(m), x: 'Ya estaba censurado' }); const c = C[m.id]; m.sil = 1; m.tmp = m.tx = m.pom = 0; m.log = []; m.bl = m.di = false; m.fz = 0; m.a = c.a + (m.au || 0); m.mh = c.h; m.h = Math.min(m.h, c.h); ev(S, { t: 'fx', r: ref(m), x: 'Censurado' }); };
/* esbirros de p que suben el daño de sus maniobras (los que llevan `mas`) y cuánto suman entre todos */
const suman = (S, p) => S.p[p].board.filter(m => C[m.id].mas && !m.sil && !m.jail), sumaD = (S, p) => suman(S, p).reduce((n, m) => n + C[m.id].mas, 0);
/* p descarta la carta i de su mano: en pantalla sale al centro, de espaldas, y arde */
const tira = (S, p, i) => { const h = S.p[p].hand.splice(i, 1)[0]; ev(S, { t: 'tira', p, i, u: h.u }); return h; };
/* n de Ataque de más, solo este turno */
const tempA = (S, m, n) => { m.a += n; m.tmp = (m.tmp || 0) - n; ev(S, { t: 'fx', r: ref(m), x: `+${n} este turno`, a: n, h: 0 }); };
const freeze = (S, m) => { if (!m || m.jail) return; m.fz = 2; ev(S, { t: 'fx', r: ref(m), x: 'Imputado' }); };
function give(S, p, id, mod = 0, deck = 0) { const P = S.p[p]; if (P.hand.length >= MAXH) return false; P.hand.push({ u: S.uid++, id, mod }); ev(S, { t: 'draw', p, id, deck }); sync(S); return true; }
function draw(S, p, n = 1) {
  const P = S.p[p];
  while (n--) {
    if (!P.deck.length) { P.fat++; ev(S, { t: 'fat', p, n: P.fat }); desde(S, null, 0, () => hit(S, 'h' + p, P.fat)); continue; }
    const id = P.deck.pop(); if (!give(S, p, id, 0, 1)) ev(S, { t: 'fx', r: 'h' + p, x: 'Mano llena: se pierde ' + C[id].n });
  }
}
function summon(S, p, id, o = {}) {
  const P = S.p[p]; if (P.board.length >= MAXB) return null;
  const m = mk(S, id); if (o.a !== undefined) { m.a = o.a; m.h = m.mh = o.h; }
  P.board.splice(o.pos ?? P.board.length, 0, m); sync(S); return m;
}
/* Corrupción: otro Político de tu mesa que aún pueda atacar gana +1 de Ataque, solo hasta que acabe el turno */
function corrupt(S, p, m) { const L = S.p[p].board.filter(o => o !== m && isT(o.id, 'Político') && canAtk(o)); if (!L.length) return; const o = pick(L); o.a++; o.tmp = (o.tmp || 0) - 1; desde(S, ref(m), 'corrupcion', () => ev(S, { t: 'fx', r: ref(o), x: 'Corrupción: +1 este turno', a: 1, h: 0 })); }
/* jail: turnos que le quedan en la cárcel. Mientras, ocupa sitio, pero ni actúa ni le afecta nada */
const kill = m => { if (m && !m.jail) m.dead = 1; };
/* auras de tipo: se recalculan tras cada cambio de mesa */
function auras(S) { for (const p of [0, 1]) { const n = cnt(S, p, 'Influencer'); for (const m of S.p[p].board) { const w = isT(m.id, 'Influencer') && n > 1 ? 1 : 0; if (w !== (m.au || 0)) { const d = w - (m.au || 0); m.a = Math.max(0, m.a + d); m.au = w; if (!m.jail && m.h > 0 && !m.dead) desde(S, 'syn', 'Influencer', () => ev(S, { t: 'fx', r: ref(m), x: (d > 0 ? '+1' : '−1') + ' de Ataque', a: d, h: 0 })); } m.ad = w && n > 2 ? 1 : 0; } } }
function sweep(S) {
  auras(S);
  for (let k = 0; k < 30; k++) {
    /* Puigdemaleta: la primera vez que va a caer, se fuga */
    for (const m of all(S)) if ((m.h <= 0 || m.dead) && C[m.id].esc && !m.sil && !m.fug) { m.fug = 1; m.dead = 0; m.h = 1; ev(S, { t: 'fx', r: ref(m), x: '¡Se fuga!' }); }
    /* La Gata: cada vez que va a caer, una de cada tres sigue viva */
    for (const m of all(S)) if ((m.h <= 0 || m.dead) && C[m.id].gato && !m.sil && rnd(3) === 0) { m.dead = 0; m.h = 1; ev(S, { t: 'fx', r: ref(m), x: '¡Está viva!' }); }
    const d = all(S).filter(m => m.h <= 0 || m.dead); if (!d.length) break;
    const o = d.map(m => [m, own(S, m)]);
    for (const [m, p] of o) { ev(S, { t: 'die', u: m.u }); S.p[p].board = S.p[p].board.filter(x => x !== m); S.p[p].lost++; if (C[m.id].t !== 'Ficha') S.p[p].grave.push(m.id); }
    auras(S); sync(S);
    /* oc: cuando cae un esbirro enemigo, una vez por turno */
    for (const [, p] of o) for (const w of S.p[1 - p].board) if (C[w.id].oc && !w.sil && !w.ocd) { w.ocd = 1; desde(S, ref(w), w.id, () => C[w.id].oc(S, 1 - p, w)); }
    /* oa: cuando cae otro esbirro aliado */
    for (const [, p] of o) for (const w of S.p[p].board) if (C[w.id].oa && !w.sil && !w.jail && w.h > 0 && !w.dead) { const b = S.src; S.src = ['card', w.id]; desde(S, ref(w), w.id, () => C[w.id].oa(S, p, w)); S.src = b; }
    for (const [m, p] of o) {
      if (S.news === 'vinted') heal(S, 'h' + p, dob(S));
      if (C[m.id].dr && !m.sil) for (let i = 0; i < (S.news === 'ferraz' ? 1 + dob(S) : 1); i++) { ev(S, { t: 'scandal', p, id: m.id }); desde(S, ref(m), m.id, () => C[m.id].dr(S, p, m)); }
    }
  }
  auras(S);
  const a = S.p[0].hp <= 0, b = S.p[1].hp <= 0;
  if (a || b) S.over = a && b ? 3 : a ? 2 : 1; /* 1 = gana p0, 2 = gana p1, 3 = empate */
}
/* ley comprada con «Se compran votos»: su efecto es doble (S.x2). Sin NEWS[id].d no se puede doblar y no sale a votación */
const dob = S => S.x2 ? 2 : 1, leyX = (id, x2) => x2 && NEWS[id].d || NEWS[id].x;
const foe = (S, p) => S.p[1 - p].board;
const rfoe = (S, p, hero) => { const o = foe(S, p).filter(m => m.h > 0 && !m.jail).map(ref); if (hero) o.push('h' + (1 - p)); return o.length ? pick(o) : null; };

/* ---------- objetivos ---------- e: personaje rival · a: aliado · m: cualquiera · E: rival o su líder · A: aliado o tu líder */
function targets(S, p, c) {
  if (!c.tg) return [];
  const f = m => !m.jail && (!c.tf || c.tf(m)), e = foe(S, p).filter(f).map(ref), a = S.p[p].board.filter(f).map(ref);
  return { e, a, m: [...e, ...a], E: [...e, 'h' + (1 - p)], A: [...a, 'h' + p] }[c.tg];
}
/* lib: si solo valen esbirros propios, se puede jugar sin elegir ninguno */
const sinObj = (S, p, c) => { const t = targets(S, p, c); return !t.length || !!c.lib && !foe(S, p).some(m => t.includes(ref(m))); };
const cost = (S, p, h) => {
  const c = C[h.id], P = S.p[p]; let v = c.c + (h.mod || 0) - (h.id === 'sobre' ? 0 : P.disc);
  if (isT(h.id, 'Político') && !P.f1 && cnt(S, p, 'Político') > 1) v--;
  if (c.sp && !P.f2 && cnt(S, p, 'Medio') > 1) v -= 2;
  if (c.sp && P.dsp) v -= P.dsp; /* Lo País */ if (c.sp && P.veto) v += 2; /* Prohíbens */
  /* caro: maniobras del rival más caras (Cayetana). bar: tus Internacionales más baratos (Petro) */
  if (c.sp) v += foe(S, p).filter(m => C[m.id].caro && !m.sil).length;
  if (isT(h.id, 'Internacional')) v -= 2 * P.board.filter(m => C[m.id].bar && !m.sil).length;
  if (S.news === 'alquiler' && !c.sp) v += dob(S);
  if (S.news === 'anotop' && c.sp) v -= dob(S);
  return Math.max(0, v);
};
const HERO = {};
const hero = (id, n, s, pn, px, o) => { HERO[id] = { id, n, s, pn, px, ...o }; };
const powCost = (S, p) => (HERO[S.p[p].hero].pc ?? 2) - (S.p[p].perks.includes('asesor') ? 1 : 0);
const canPow = (S, p) => { const P = S.p[p]; return !P.pu && S.news !== 'apagon' && P.gold >= powCost(S, p) && (!HERO[P.hero].tg || targets(S, p, HERO[P.hero]).length > 0) && (!HERO[P.hero].ok || HERO[P.hero].ok(S, p)); };
const canPlay = (S, p, h) => { const c = C[h.id], P = S.p[p]; if (cost(S, p, h) > P.gold) return false; if (!c.sp && P.board.length >= MAXB) return false; if (c.sp && P.mudo) return false; if (c.sp && c.tg && !targets(S, p, c).length) return false; return !c.ok || c.ok(S, p); };
/* nk: edificios que bloquean pero nunca atacan, aunque les suban el Ataque */
const canAtk = m => m.a > 0 && !m.jail && !(C[m.id].nk && !m.sil) && !m.fz && m.at < 1 && (!m.zz || m.di || m.ad);
function atkTargets(S, p) {
  const e = foe(S, p).filter(m => !m.jail), b = S.news === 'eclipse' ? [] : e.filter(m => m.bl);
  return b.length ? b.map(ref) : [...e.map(ref), 'h' + (1 - p)];
}
function legal(S) {
  const p = S.act, P = S.p[p], L = [];
  for (const h of P.hand) if (canPlay(S, p, h)) { for (const g of targets(S, p, C[h.id])) L.push({ t: 'play', u: h.u, g }); if (sinObj(S, p, C[h.id])) L.push({ t: 'play', u: h.u }); }
  /* paz: en las pruebas, el jugador que juega cartas pero nunca ataca */
  const at = S.paz === p ? [] : atkTargets(S, p); for (const m of P.board) if (canAtk(m)) for (const g of at) L.push({ t: 'atk', u: m.u, g });
  if (canPow(S, p)) { const t = targets(S, p, HERO[P.hero]); if (t.length) for (const g of t) L.push({ t: 'pow', g }); else L.push({ t: 'pow' }); }
  return L;
}

/* ---------- acciones ---------- */
function act(S, A) {
  if (S.over) return;
  if (S.vote) { if (A.t !== 'law') return; S.news = A.id; const by = S.vote.by; S.x2 = S.vote.vo && NEWS[A.id].d ? 1 : 0; S.vote = null; ev(S, { t: 'news', id: A.id, p: by, x2: S.x2 }); return turnGo(S); }
  const p = S.act, P = S.p[p];
  if (A.t === 'play') {
    S.src = ['card', P.hand.find(h => h.u === A.u).id];
    const i = P.hand.findIndex(h => h.u === A.u), h = P.hand[i], c = C[h.id];
    P.gold -= cost(S, p, h); if (h.id !== 'sobre') P.disc = 0; if (c.sp) P.dsp = P.veto = 0; P.hand.splice(i, 1); P.played++;
    ev(S, { t: 'cast', p, id: h.id, g: A.g, sp: c.sp });
    if (c.sp) { sync(S); const md = !P.f2 ? cnt(S, p, 'Medio') : 0; P.f2 = 1; P.spells++; if (h.id !== 'hemeroteca') P.last = h.id; S.mas = sumaD(S, p); desde(S, 'h' + p, h.id, () => c.fn(S, p, A.g)); S.mas = 0;
      /* om: cuando su dueño juega una maniobra */
      for (const m of [...P.board]) if (C[m.id].om && !m.sil && !m.jail && m.h > 0) desde(S, ref(m), m.id, () => C[m.id].om(S, p, m));
      /* ov: cuando la juega el rival */
      for (const m of [...foe(S, p)]) if (C[m.id].ov && !m.sil && !m.jail && m.h > 0) desde(S, ref(m), m.id, () => C[m.id].ov(S, 1 - p, m)); if (md > 2) { ev(S, { t: 'fx', r: 'h' + p, x: 'Línea editorial' }); draw(S, p); } }
    else {
      const en = [], gana = (r, id, a, h) => en.push([r, id, a, h]), m = mk(S, h.id); if (h.a) { m.a += h.a; m.h += h.a; m.mh += h.a; }
      if (isT(h.id, 'Político') && !P.f1) { if (cnt(S, p, 'Político') > 2) { m.a++; m.h++; m.mh++; why(m, 'syn', 'Político', 1, 1); gana('syn', 'Político', 1, 1); } P.f1 = 1; }
      if (NEWS[S.news]?.ty && isT(h.id, NEWS[S.news].ty)) { const k = dob(S); m.a += k; m.h += k; m.mh += k; why(m, 'law', S.news, k, k); gana('news', S.news, k, k); }
      if (S.news === 'cancion') { m.a += dob(S); why(m, 'law', 'cancion', dob(S), 0); gana('news', S.news, dob(S), 0); } if (S.news === 'hotel') { const k = 2 * dob(S); m.h += k; m.mh += k; why(m, 'law', 'hotel', 0, k); gana('news', S.news, 0, k); }
      if (P.perks.includes('spin') && !P.first) { m.a++; why(m, 'perk', 'spin', 1, 0); gana('h' + p, 'spin', 1, 0); } P.first = 1;
      /* eng: «Engorde de bellota», de Guardiana */
      if (P.eng) { P.eng = 0; m.a += 2; m.h += 2; m.mh += 2; why(m, 'hero', P.hero, 2, 2); gana('h' + p, P.hero, 2, 2); }
      P.board.splice(A.pos ?? P.board.length, 0, m); sync(S); ev(S, { t: 'say', u: m.u, id: m.id });
      for (const [r, id, a, h] of en) desde(S, r, id, () => ev(S, { t: 'fx', r: ref(m), x: `+${a}/+${h}`, a, h, ya: 1 }));
      /* oj: lo que hace una carta cuando el rival juega un esbirro */
      for (const o of [...foe(S, p)]) if (C[o.id].oj && !o.sil) { const b = S.src; S.src = ['card', o.id]; desde(S, ref(o), o.id, () => C[o.id].oj(S, 1 - p, o, m)); S.src = b; }
      /* al: cuando su dueño juega otro esbirro */
      for (const o of [...P.board]) if (o !== m && C[o.id].al && !o.sil && !o.jail) { const b = S.src; S.src = ['card', o.id]; desde(S, ref(o), o.id, () => C[o.id].al(S, p, o, m)); S.src = b; }
      if (c.bc && (!c.tg || A.g)) desde(S, ref(m), m.id, () => c.bc(S, p, m, A.g));
      if (c.cor) corrupt(S, p, m);
    }
  } else if (A.t === 'atk') {
    const m = mOf(S, 'm' + A.u); m.at++;
    /* pre: al atacar, antes del golpe (Yadós) */
    if (C[m.id].pre && !m.sil) { S.src = ['card', m.id]; desde(S, ref(m), m.id, () => C[m.id].pre(S, p, m)); }
    ev(S, { t: 'atk', u: m.u, g: A.g });
    if (A.g[0] === 'h') hit(S, A.g, m.a);
    else { const d = mOf(S, A.g), da = d.a; hit(S, A.g, m.a); /* esq: no recibe daño al atacar (Aguirre) */ if (C[m.id].esq && !m.sil) ev(S, { t: 'fx', r: ref(m), x: '¡Se da a la fuga!' }); else hit(S, ref(m), da); }
    /* atq: cuando ataca y sigue en pie (con aun, también si cae: Almendra) */
    if (C[m.id].atq && !m.sil && (m.h > 0 || C[m.id].aun)) { S.src = ['card', m.id]; C[m.id].atq(S, p, m, A.g); }
  } else if (A.t === 'pow') { S.src = ['hero', P.hero]; P.gold -= powCost(S, p); P.pu = 1; P.pows++; ev(S, { t: 'pow', p }); desde(S, 'h' + p, P.hero, () => HERO[P.hero].fn(S, p, A.g)); }
  else if (A.t === 'end') return endTurn(S);
  sweep(S); sync(S);
}
function endTurn(S) {
  const p = S.act, P = S.p[p];
  const tt = cnt(S, p, 'Tertuliano'); if (tt > 1) { ev(S, { t: 'src', p, syn: 'Tertuliano' }); ev(S, { t: 'fx', r: 'h' + p, x: 'Tertulia' }); const tm = S.live && P.board.filter(m => isT(m.id, 'Tertuliano')); desde(S, tm && ref(pick(tm)), 'tertulia', () => hit(S, rfoe(S, p, 1), tt > 2 ? 2 : 1)); sweep(S); if (S.over) return sync(S); }
  /* Sanciones: 2 o 3 Internacionales */
  const ti = cnt(S, p, 'Internacional'), sa = ti > 1 ? foe(S, p).filter(m => !m.jail && m.a > 0) : []; if (sa.length) { ev(S, { t: 'src', p, syn: 'Internacional' }); ev(S, { t: 'fx', r: 'h' + p, x: 'Sanciones' }); S.src = ['syn', 'Internacional']; desde(S, 'syn', 'Internacional', () => sa.forEach(m => buff(S, m, ti > 2 ? -2 : -1, 0))); sync(S); }
  for (const m of [...P.board]) if (C[m.id].end && !m.sil && P.board.includes(m)) { S.src = ['card', m.id]; ev(S, { t: 'src', p, id: m.id }); desde(S, ref(m), m.id, () => C[m.id].end(S, p, m)); }
  sweep(S); if (S.over) return sync(S);
  /* Hilillos de plastilina: n turnos que quedan, d daño */
  if (P.hil) { const { d } = P.hil; S.src = ['card', 'hilillos']; if (foe(S, p).length) { ev(S, { t: 'fx', r: 'h' + p, x: 'Hilillos' }); desde(S, 'h' + p, 'hilillos', () => [...foe(S, p)].forEach(m => hit(S, ref(m), d))); } if (--P.hil.n < 1) P.hil = 0; sweep(S); if (S.over) return sync(S); }
  for (const m of P.board) if (m.fz) m.fz = 0;
  /* tx: el Ataque que le falta solo hasta que acabe su turno (Armengola) */
  for (const m of P.board) if (m.tx) { m.a += m.tx; m.tx = 0; }
  for (const m of all(S)) if (m.tmp) { m.a = Math.max(0, m.a + m.tmp); m.tmp = 0; }
  P.gold = 0; P.disc = 0; P.mudo = 0; S.act = 1 - p; if (S.act === S.start) S.round++; startTurn(S);
}
function startTurn(S) {
  const p = S.act, P = S.p[p];
  if (p === S.start && S.round >= 3 && S.round % 3 === 0) {
    if (S.nq.length < 2) S.nq = shuffle(Object.keys(NEWS).filter(n => n !== S.news)); let o; const a = S.p[0].hp, b = S.p[1].hp;
    /* vo: «Se compran votos». Si la han jugado los dos, se anulan */
    const v = S.p.map(P => P.vo || 0), co = v[0] !== v[1]; S.p.forEach(P => { P.vo = 0; });
    if (co) { const vale = n => NEWS[n].d && n !== S.news; o = S.nq.filter(vale).slice(-2); if (o.length < 2) o = shuffle(Object.keys(NEWS).filter(vale)).slice(0, 2); S.nq = S.nq.filter(n => !o.includes(n)); } else o = [S.nq.pop(), S.nq.pop()];
    S.vote = { by: co ? (v[0] ? 0 : 1) : a === b ? rnd(2) : a > b ? 0 : 1, tie: !co && a === b, vo: co ? 1 : 0, o }; ev(S, { t: 'vote', o, p: S.vote.by }); return sync(S);
  }
  turnGo(S);
}
function turnGo(S) {
  const p = S.act, P = S.p[p];
  P.imm = 0; if (S.news !== 'prorroga' || P.maxg < 3) P.maxg = Math.min(10, P.maxg + 1); else if (S.x2) P.maxg = Math.max(3, P.maxg - 1);
  P.gold = P.maxg; P.pu = 0; P.first = 0; P.f1 = 0; P.f2 = 0;
  const libres = []; for (const m of P.board) { m.zz = 0; m.at = 0; if (m.jail && !--m.jail) { delete m.jail; libres.push(m); } }
  for (const m of all(S)) if (m.ocd) m.ocd = 0;
  ev(S, { t: 'turn', p }); sync(S); for (const m of libres) ev(S, { t: 'fx', r: ref(m), x: '¡En libertad!' });
  /* S.dec: ronda desde la que hay Real Decreto (jefe final de la campaña) */
  if (seats(S, p) >= MAJ && !P.pres && S.round >= (S.dec || 0)) { P.pres = 1; ev(S, { t: 'maj', p }); give(S, p, 'decreto'); }
  if (P.mudo) ev(S, { t: 'fx', r: 'h' + p, x: 'Turno sin maniobras' });
  if (P.due) { hit(S, 'h' + p, P.due); P.due = 0; }
  /* Tezanillos: la encuesta solo se paga si él sigue en la mesa y sin censurar */
  for (const m of P.board) if (m.debt) { if (!m.sil) { ev(S, { t: 'fx', r: ref(m), x: 'Era una encuesta' }); desde(S, ref(m), m.id, () => hit(S, 'h' + p, m.debt)); } m.debt = 0; }
  if (P.perks.includes('fuero')) P.arm++;
  if (S.news === 'ciber' && P.hand.length) for (const h of shuffle([...P.hand]).slice(0, dob(S))) { h.id = pick(POOL(HERO[P.hero].s)); h.mod = 0; ev(S, { t: 'fx', r: 'h' + p, x: 'Hackeado' }); }
  if (P.dif) { const n = P.dif; P.dif = 0; ev(S, { t: 'fx', r: 'h' + p, x: 'En diferido' }); draw(S, p, n); }
  draw(S, p); if (S.news === 'loteria' && rnd(3) < dob(S)) { ev(S, { t: 'fx', r: 'h' + p, x: 'Premio' }); draw(S, p); }
  sweep(S); sync(S);
}
const mkP = o => ({ hero: o.hero, hp: o.hp || HP, max: o.hp || HP, arm: o.arm || 0, gold: 0, maxg: o.maxg || 0, deck: shuffle([...o.deck]), hand: [], board: [], grave: [], pu: 0, fat: 0, disc: 0, due: 0, imm: 0, first: 0, spells: 0, played: 0, lost: 0, pows: 0, last: null, perks: o.perks || [] });
function newGame(a, b, start = rnd(2)) {
  const S = { p: [mkP(a), mkP(b)], act: start, start, round: 1, news: null, x2: 0, nq: shuffle(Object.keys(NEWS)), uid: 1, dec: b.dec || 0, over: 0, st: { big: 0 }, live: 0, ev: [] };
  S.p.forEach((P, i) => {
    if (P.perks.includes('donante')) { P.max += 6; P.hp += 6; }
    if (P.perks.includes('plató')) P.maxg++;
    draw(S, i, (i === start ? 3 : 4) + (P.perks.includes('jefe') ? 1 : 0)); if (i !== start) { give(S, i, 'sobre'); summon(S, i, 'interventor'); }
    if (P.perks.includes('becarios')) summon(S, i, 'becario');
    const st = [a, b][i].board; if (st) st.forEach(id => summon(S, i, id));
  });
  return S;
}
/* cambia las cartas elegidas sin moverlas de sitio; devuelve las que llegan */
function mulligan(S, p, us) {
  const P = S.p[p], out = []; const back = P.hand.filter(h => us.includes(h.u)).map(h => h.id);
  P.hand = P.hand.map(h => { if (!us.includes(h.u)) return h; const n = { u: S.uid++, id: P.deck.pop(), mod: 0 }; out.push([h.u, n]); return n; });
  P.deck.push(...back); shuffle(P.deck); return out;
}

/* ---------- IA: búsqueda en haz sobre clones ---------- */
function score(S, me) {
  if (S.over) return S.over === 3 ? -500 : S.over === me + 1 ? 9999 : -9999;
  const side = p => {
    const P = S.p[p], hp = P.hp + P.arm; let v = hp * .55 - (hp < 14 ? (14 - hp) * .5 : 0) + P.hand.length * 1.7 - P.due * .5 + (P.dsp || 0) * .4 + (P.vo ? 2 : 0) + (P.eng ? 2.6 : 0) - (P.veto ? 1.6 : 0) + (P.dif || 0) * 1.4 + (P.hil ? P.hil.n * P.hil.d * 1.3 : 0);
    for (const m of P.board) { const c = C[m.id]; if (m.jail) { v += (m.a + m.h) * (m.jail > 1 ? .55 : .75); continue; } v += 1 + m.a * 1.15 + m.h * .9 + (m.bl ? .8 : 0) - (m.fz ? m.a * .6 : 0) - (m.debt && !m.sil ? m.debt * .5 : 0) + (m.pom ? 1.5 + m.a * .3 : 0); if (!m.sil) v += (c.v || 0); }
    return v;
  };
  const reach = q => S.p[1 - q].board.some(m => m.bl && !m.jail) || S.p[1 - q].imm ? 0 : S.p[q].board.reduce((s, m) => s + (m.fz || m.jail ? 0 : m.a), 0);
  let v = side(me) - side(1 - me); const d = reach(1 - me), P = S.p[me];
  if (d >= P.hp + P.arm) v -= 25; else v -= d * .12;
  for (const q of [me, 1 - me]) for (const t of TYPES) { const n = cnt(S, q, t); v += (q === me ? 1 : -1) * (n > 2 ? 2.4 : n > 1 ? 1.2 : 0); }
  return v + (P.imm ? Math.min(6, d) : 0) + (S.p[1 - me].mudo ? Math.min(3, S.p[1 - me].hand.length * .5) : 0);
}
const clone = S => { const c = snap(S); c.live = 0; c.ev = []; return c; };
function think(S, level = 1) {
  if (S.vote) { const by = S.vote.by, val = id => (NEWS[id].w ? NEWS[id].w(S, by) : 0) + Math.random() * (level ? .8 : 6); return { t: 'law', id: val(S.vote.o[0]) >= val(S.vote.o[1]) ? S.vote.o[0] : S.vote.o[1] }; }
  const me = S.act, base = score(S, me) + (level ? 0 : 1), L = legal(S); if (!L.length) return { t: 'end' };
  let R = L.map(A => { const s = clone(S); act(s, A); return { A, s, v: score(s, me) + (A.t === 'pow' && HERO[S.p[me].hero].vp ? HERO[S.p[me].hero].vp(S, me, A.g) : 0) + (level ? 0 : Math.random() * 7 - 3) }; }).sort((a, b) => b.v - a.v);
  if (R[0].v > 9000) return R[0].A;
  if (level > 1) for (const r of R.slice(0, 7)) { let b = r.v; const L2 = legal(r.s); for (const A of L2.slice(0, 40)) { const s = clone(r.s); act(s, A); b = Math.max(b, score(s, me)); } r.v = b + r.v * .001; }
  R.sort((a, b) => b.v - a.v);
  return R[0].v > base + .05 ? R[0].A : { t: 'end' };
}
