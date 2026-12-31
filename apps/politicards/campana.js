/* PolitiCards · campaña: el mapa de caminos, los rivales de cada casilla y los sucesos. Aquí no se pinta nada: eso es cosa de ui.js.
   Una casilla: { t: tipo, x: desvío para pintarla, to: columnas de la fila siguiente a las que lleva, … }
   Tipos: c combate, e combate difícil, p enchufe, f fichajes, d despacho, s suceso, b jefe final */
const TIPOC = {
  c: ['Combate', 'Si ganas, fichas cartas para tu mazo.'], e: ['Combate difícil', 'Rival más fuerte. Si ganas, fichas cartas y además un enchufe.'], p: ['Enchufe', 'Eliges un enchufe para toda la campaña.'],
  f: ['Fichajes', 'Eliges dos cartas nuevas sin combatir.'], d: ['Despacho', 'El próximo rival empieza con menos Vida, o quitas dos cartas de tu mazo.'], s: ['Suceso', 'Algo pasa, y tú decides.'], b: ['Jefe final', 'Lo último que hay entre tú y la Moncloa. Si ganas, se desbloquea.']
};
/* por filas: con quién se empieza y cómo se va endureciendo. hp: Vida, l: nivel de la máquina, v: si usa su ventaja, k: lo complicadas que son sus cartas (`nivel`) */
const FILAS = [{ hp: 16, l: 0, k: 1 }, 0, { hp: 20, l: 1, k: 1 }, { hp: 25, l: 1, k: 2 }, 0, { hp: 30, l: 1, v: 1, k: 2 }, 0, { hp: 35, l: 1, v: 1 }], COLS = 4, DIFICIL = 4;
/* el Despacho, solo desde esta fila: antes el mazo es tan corto que quitar cartas no ayuda */
const DESP = 6;
/* los líderes de cada bando, en el orden en que salen de jefe en la campaña del otro. Se empieza con uno de cada, el que elija quien juega; ese se salta */
const ORDEN = { I: ['pedro', 'yoli', 'ione', 'tabernero'], D: ['rojas', 'mariano', 'canas', 'mariscal'] };
const JEFE = { pedro: ['fuero', 'jefe'], rojas: ['fuero', 'spin'], yoli: ['jefe', 'spin'], ione: ['spin', 'becarios'], tabernero: ['jefe', 'plató'], mariano: ['fuero', 'jefe'], canas: ['plató', 'spin'], mariscal: ['spin', 'jefe'] };
const CONTRA = { I: 'D', D: 'I' };
/* el jefe: el siguiente del otro bando sin desbloquear; se desbloquea al que se vence. Con los cuatro abiertos, tú mismo: La hemeroteca */
const jefeDe = (h, abiertos) => ORDEN[CONTRA[HERO[h].s]].find(k => !abiertos.includes(k)) || h;
/* Vida del jefe final, sea quien sea */
const VIDAJEFE = 40;
/* contra el jefe no hay Real Decreto, para nadie, hasta esta ronda: con 40 de Vida le llegaba casi siempre en la quinta */
const DECJEFE = 9;
const baronesDe = h => BARONES.filter(b => b.s !== HERO[h].s).map(b => b.id);
const casJefe = (h, jefe) => ({ t: 'b', x: 0, to: [], f: jefe, hp: VIDAJEFE, l: 2, perks: jefe === h ? ['plató'] : JEFE[jefe] });
/* quién espera en cada combate, desde una fila. En la misma fila nunca hay dos con el mismo poder y mazo (`ba`), para que elegir camino sea elegir rival;
   y se evita, por este orden, repetir a alguien en un mismo camino, repetir estilo dos combates seguidos y repetir cara en el mapa */
function reparte(N, h, desde = 0) {
  const B = baronesDe(h); let mejor = null, m = 1e9; for (let k = 0; k < 40 && m > 0; k++) { const [p, R] = unReparto(N, B, desde); if (p < m) { m = p; mejor = R; } }
  mejor.forEach(([r, c, b]) => pon(N[r][c], b));
}
/* un reparto posible y lo que tiene de malo. antes: a quién se ha podido encontrar ya quien llega a la casilla; ult: el estilo de su último combate */
function unReparto(N, B, desde) {
  const usos = {}, sitios = () => N.map(F => F.map(() => new Set())), antes = sitios(), ult = sitios(), R = []; let total = 0;
  FILAS.forEach((f, r) => {
    const L = N[r].map((n, c) => n ? c : -1).filter(c => c >= 0), de = {}; let mejor = null, m = 1e9;
    if (f && r >= desde) {
      for (let k = 0; k < 40 && m > 0; k++) {
        const Q = []; for (const b of shuffle(B)) if (Q.length < L.length && !Q.some(o => HERO[o].ba === HERO[b].ba)) Q.push(b);
        const p = Q.reduce((s, b, i) => s + (antes[r][L[i]].has(b) ? 100 : 0) + (ult[r][L[i]].has(HERO[b].ba) ? 5 : 0) + (usos[b] || 0) / 10, 0); if (p < m) { m = p; mejor = Q; }
      }
      total += m; L.forEach((c, i) => { de[c] = mejor[i]; R.push([r, c, mejor[i]]); });
    }
    for (const c of L) {
      const b = de[c] || N[r][c].f; if (b) usos[b] = (usos[b] || 0) + 1; if (r + 1 >= FILAS.length) continue;
      for (const d of N[r][c].to) { antes[r][c].forEach(x => antes[r + 1][d].add(x)); if (b) { antes[r + 1][d].add(b); ult[r + 1][d].add(HERO[b].ba); } else ult[r][c].forEach(x => ult[r + 1][d].add(x)); }
    }
  });
  return [total, R];
}
/* cambia el rival de una casilla; si llevaba su ventaja, pasa a llevar la del nuevo */
function pon(n, a) {
  const de = n.f, i = de && n.perks ? n.perks.indexOf(HERO[de].v) : -1; n.f = a; if (i < 0 || de === a) return;
  const v = HERO[a].v, otra = n.perks.filter((_, k) => k !== i); n.perks = [v, ...otra.map(k => k === v ? HERO[de].v : k)];
}
function nuevoMapa(h, jefe) {
  const N = FILAS.map(() => Array(COLS).fill(null)), pasa = (r, a, b) => { N[r][a] ??= { to: [] }; if (r + 1 < N.length) N[r + 1][b] ??= { to: [] }; if (!N[r][a].to.includes(b)) N[r][a].to.push(b); };
  /* cinco caminos que suben. Dos no se cruzan entre casillas, solo se juntan */
  const sal = shuffle([0, 1, 2, 3]).slice(0, 3); sal.push(pick(sal), pick(sal));
  for (let c of sal) for (let r = 0; r + 1 < N.length; r++) {
    const cruza = d => d !== c && N[r][d]?.to.includes(c), L = [c - 1, c, c + 1].filter(d => d >= 0 && d < COLS && !cruza(d)), d = pick(L); pasa(r, c, d); c = d;
  }
  const suc = shuffle(Object.keys(SUCESOS));
  N.forEach((F, r) => {
    const L = F.filter(Boolean), f = FILAS[r]; L.forEach(n => { n.x = (rnd(17) - 8) / 100; n.to.sort(); });
    if (!f) { const T = r < DESP ? [...shuffle(['p', 'f', 's']), 'f'] : shuffle(['p', 'f', 'd', 's']); L.forEach((n, i) => { n.t = T[i]; if (n.t === 's') n.s = suc.pop(); }); return; }
    const dif = r > 2 && L.length > 1 && rnd(3) ? rnd(L.length) : -1;
    L.forEach((n, i) => { const e = i === dif; n.t = e ? 'e' : 'c'; n.hp = f.hp + (e ? DIFICIL : 0); n.l = f.l; });
  });
  /* los rivales, del otro bando, como el jefe. Desde el cuarto combate, y en los difíciles, con su ventaja; los difíciles, con otra más */
  reparte(N, h);
  N.forEach((F, r) => F.forEach(n => { if (!n?.f) return; const v = HERO[n.f].v; n.perks = FILAS[r].v || n.t === 'e' ? [v] : []; if (n.t === 'e') n.perks.push(pick(['jefe', 'spin', 'becarios', 'fuero'].filter(k => k !== v))); }));
  N.push([casJefe(h, jefe)]); N[N.length - 2].forEach(n => { if (n) n.to = [0]; }); return N;
}
/* pone al día la Vida y las ventajas de un mapa ya empezado, sin cambiar rivales ni caminos */
const alDiaMapa = N => N.forEach((F, r) => F.forEach(n => { if (!n || !n.f) return; if (n.t === 'b') return void (n.hp = VIDAJEFE); const f = FILAS[r], v = HERO[n.f].v; n.hp = f.hp + (n.t === 'e' ? DIFICIL : 0); n.l = f.l; if (f.v && !n.perks.includes(v)) n.perks.unshift(v); }));
/* un mapa empezado con Despachos demasiado pronto: los que quedan por delante pasan a ser otra cosa, si puede ser distinta de las de su fila */
function sinDespacho(N, pos) {
  N.forEach((F, r) => { if (r >= DESP || pos && r <= pos[0]) return; F.forEach(n => { if (n?.t !== 'd') return; n.t = ['p', 'f'].find(t => !F.some(o => o?.t === t)) || 'f'; }); });
}
/* un mapa empezado con rivales de tu bando: cada uno se cambia por uno del otro, siempre el mismo, y con su ventaja */
function alOtroBando(N, h) {
  const L = shuffle(baronesDe(h)), por = {}; N.flat().forEach(n => {
    if (!n || !n.f || n.t === 'b' || HERO[n.f].s !== HERO[h].s) return; pon(n, por[n.f] ??= L.pop());
  });
}
/* pone de jefe a quien toque, según los desbloqueados */
function ponJefe(c, abiertos) { c.jefe = jefeDe(c.h, abiertos); c.map[c.map.length - 1] = [casJefe(c.h, c.jefe)]; }
/* lo que cuesta entender una carta: 1, una línea; 2, algo más; 3, hay que pararse a leerla. Va por lo largo del texto, salvo las que solo sirven con otras */
const LIADAS = 'petro launa razonada diarreo anticipadas marhuelga semper escolapio escanes juez millan rotonda'.split(' ');
const nivel = c => { const n = C[c].x.length; return n > 75 ? 3 : n > 47 || LIADAS.includes(c) ? 2 : 1; };
/* mazo de salida: pocas cartas, fáciles y casi todas en pareja (las dos últimas, sueltas). Se empieza sencillo y el mazo se va haciendo con los fichajes */
const SALIDA = {
  pedro: 'becario corresponsal patxi cunado balos illa mani yosi', yoli: 'becario corresponsal silvan cunado rufete broncasi mani yosi', ione: 'copas cm patxi cunado felipe360 andorra mani yosi', tabernero: 'becario copas cunado patxi alfonsi conseguiras mani yosi',
  rojas: 'indalecio blanque cunado cuesta gamberro losgritos fruta petardos', mariano: 'becario blanque cunado titan aguirre buxade fruta juanma', canas: 'becario blanque rosca cunado fokas gamberro fruta reconquista', mariscal: 'aquiles hbtu yados fokas cunado gamberro fruta reconquista'
};
const mazoSalida = h => { const L = SALIDA[h].split(' '); return [HERO[h].s === 'D' ? 'trum' : 'inmaduro', ...L, ...L.slice(0, -2)]; };
/* el mazo de un rival según la fila: en las primeras, solo con cartas fáciles. Las complicadas se cambian por las de salida de su líder y otras sencillas */
function mazoFila(f, r) {
  const d = mazoRival(f), k = FILAS[r]?.k; if (!k) return d;
  const L = d.filter(c => nivel(c) <= k || FIJAS.includes(c)), mas = [...mazoSalida(HERO[f].ba || f), ...shuffle(POOL(HERO[f].s).filter(c => nivel(c) <= k)).flatMap(c => [c, c])];
  for (const c of mas) { if (L.length >= DECK) break; if (c !== HERO[f].im && !FIJAS.includes(c) && L.filter(x => x === c).length < 2) L.push(c); } return L;
}
/* cuántas cartas se fichan al ganar en cada fila: al principio más, que el mazo es corto */
const fichajes = r => r < 3 ? 3 : 2;
/* fichajes que se ofrecen: los complicados, solo después de los premios del tercer combate. r: fila superada, o -1 */
const fichables = (h, r) => POOL(HERO[h].s).filter(c => C[c].c > 1 && (r > 3 || nivel(c) < 3));
/* a qué casillas se puede ir. pos: última superada, [fila, columna], o null al empezar */
const sigue = (N, pos) => pos ? N[pos[0]][pos[1]].to.map(c => [pos[0] + 1, c]) : N[0].flatMap((n, c) => n ? [[0, c]] : []);
/* Sucesos: título, texto y dos opciones, [botón, lo que pasa, efectos]. Efectos: enchufe (n al azar), carta (id), alazar (tipo), ficha (elegir entre tres),
   quita (n, a elegir), copia (n, a elegir), pierde (n al azar), mod (Vida del próximo rival) */
const SUCESOS = {
  maletin: ['Un maletín en el despacho', 'Nadie sabe de quién es. Pesa bastante.', ['Quedártelo', 'Un enchufe al azar, pero el próximo rival empieza con 5 de Vida más.', { enchufe: 1, mod: 5 }], ['Llevarlo a objetos perdidos', 'El próximo rival empieza con 4 de Vida menos.', { mod: -4 }]],
  tertulia: ['Te llaman de una tertulia', 'Hoy se habla de ti. Ayer también, pero no estabas.', ['Ir al plató', 'Fichas un Tertuliano al azar.', { alazar: 'Tertuliano' }], ['Quedarte a preparar el debate', 'El próximo rival empieza con 4 de Vida menos.', { mod: -4 }]],
  puerta: ['Llaman a la puerta de atrás', 'Es de otro partido. O lo era hasta hace cinco minutos.', ['Abrirle', 'Fichas a Chaquetero.', { carta: 'transfuga' }], ['Hacer limpieza en casa', 'Quitas una carta de tu mazo.', { quita: 1 }]],
  crisis: ['Crisis en el partido', 'Tres corrientes, dos chats y una filtración.', ['Cerrar filas', 'Eliges una carta de tu mazo y consigues otra copia.', { copia: 1 }], ['Cortar cabezas', 'Quitas dos cartas de tu mazo.', { quita: 2 }]],
  auditoria: ['Llega una auditoría', 'Quieren ver las facturas. Todas.', ['Colaborar', 'El próximo rival empieza con 6 de Vida menos, pero pierdes una carta al azar.', { mod: -6, pierde: 1 }], ['Encender la trituradora', 'Dos enchufes al azar, pero pierdes dos cartas al azar.', { enchufe: 2, pierde: 2 }]],
  mitin: ['Mitin en la plaza de toros', 'Hay presupuesto para una cosa: autobuses o bocadillos.', ['Autobuses', 'Eliges una carta entre tres.', { ficha: 1 }], ['Bocadillos', 'El próximo rival empieza con 4 de Vida menos.', { mod: -4 }]],
  encuesta: ['Una encuesta a tu medida', 'Sales primero. La has pagado tú.', ['Publicarla', 'Un enchufe al azar, pero pierdes una carta al azar.', { enchufe: 1, pierde: 1 }], ['Guardarla en un cajón', 'Eliges una carta entre tres.', { ficha: 1 }]]
};
/* las frases de los rivales que ya eran cartas son las suyas, comprobadas. Los demás se callan */
for (const b of BARONES) LORE[b.id] = b.im && SAYS[b.im] || [];
