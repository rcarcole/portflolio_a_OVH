/* PolitiCards · campaña: el mapa de caminos, los rivales de cada casilla y los sucesos. Aquí no se pinta nada: eso es cosa de ui.js.
   Una casilla: { t: tipo, x: desvío para pintarla, to: columnas de la fila siguiente a las que lleva, … }
   Tipos: c combate, e combate difícil, p enchufe, f fichajes, d despacho, s suceso, b jefe final */
const TIPOC = {
  c: ['Combate', 'Si ganas, dos fichajes.'], e: ['Combate difícil', 'Rival más fuerte. Si ganas, dos fichajes y un enchufe.'], p: ['Enchufe', 'Eliges un enchufe para toda la campaña.'],
  f: ['Fichajes', 'Eliges dos cartas nuevas sin combatir.'], d: ['Despacho', 'Recuperas una vida política o quitas dos cartas de tu mazo.'], s: ['Suceso', 'Algo pasa, y tú decides.'], b: ['Jefe final', 'Lo último que hay entre tú y la Moncloa. Si ganas, se desbloquea.']
};
/* por filas: con quién se empieza y cómo se va endureciendo. hp: Vida, l: nivel de la máquina, v: si usa su ventaja */
const FILAS = [{ hp: 16, l: 0 }, 0, { hp: 20, l: 1 }, { hp: 25, l: 1 }, 0, { hp: 30, l: 1, v: 1 }, 0, { hp: 35, l: 1, v: 1 }], COLS = 4, DIFICIL = 4;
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
function nuevoMapa(h, jefe) {
  const N = FILAS.map(() => Array(COLS).fill(null)), pasa = (r, a, b) => { N[r][a] ??= { to: [] }; if (r + 1 < N.length) N[r + 1][b] ??= { to: [] }; if (!N[r][a].to.includes(b)) N[r][a].to.push(b); };
  /* cinco caminos que suben. Dos no se cruzan entre casillas, solo se juntan */
  const sal = shuffle([0, 1, 2, 3]).slice(0, 3); sal.push(pick(sal), pick(sal));
  for (let c of sal) for (let r = 0; r + 1 < N.length; r++) {
    const cruza = d => d !== c && N[r][d]?.to.includes(c), L = [c - 1, c, c + 1].filter(d => d >= 0 && d < COLS && !cruza(d)), d = pick(L); pasa(r, c, d); c = d;
  }
  /* rivales, del otro bando, como el jefe. Dos por fila de combate, sin que ninguno salga en dos filas */
  const B = shuffle(baronesDe(h)), suc = shuffle(Object.keys(SUCESOS));
  N.forEach((F, r) => {
    const L = F.filter(Boolean), f = FILAS[r]; L.forEach(n => { n.x = (rnd(17) - 8) / 100; n.to.sort(); });
    if (!f) { const T = shuffle(['p', 'f', 'd', 's']); L.forEach((n, i) => { n.t = T[i]; if (n.t === 's') n.s = suc.pop(); }); return; }
    const dos = B.splice(0, 2), dif = r > 2 && L.length > 1 && rnd(3) ? rnd(L.length) : -1;
    L.forEach((n, i) => { const e = i === dif, b = dos[i % 2], v = HERO[b].v; n.t = e ? 'e' : 'c'; n.f = b; n.hp = f.hp + (e ? DIFICIL : 0); n.l = f.l; n.perks = f.v || e ? [v] : []; if (e) n.perks.push(pick(['jefe', 'spin', 'becarios', 'fuero'].filter(k => k !== v))); });
  });
  N.push([casJefe(h, jefe)]); N[N.length - 2].forEach(n => { if (n) n.to = [0]; }); return N;
}
/* pone al día la Vida y las ventajas de un mapa ya empezado, sin cambiar rivales ni caminos */
const alDiaMapa = N => N.forEach((F, r) => F.forEach(n => { if (!n || !n.f) return; if (n.t === 'b') return void (n.hp = VIDAJEFE); const f = FILAS[r], v = HERO[n.f].v; n.hp = f.hp + (n.t === 'e' ? DIFICIL : 0); n.l = f.l; if (f.v && !n.perks.includes(v)) n.perks.unshift(v); }));
/* un mapa empezado con rivales de tu bando: cada uno se cambia por uno del otro, siempre el mismo, y con su ventaja */
function alOtroBando(N, h) {
  const L = shuffle(baronesDe(h)), por = {}; N.flat().forEach(n => {
    if (!n || !n.f || n.t === 'b' || HERO[n.f].s !== HERO[h].s) return; const de = n.f, a = n.f = por[de] ??= L.pop(), i = n.perks.indexOf(HERO[de].v);
    if (i >= 0) { const v = HERO[a].v, otra = n.perks.filter((_, k) => k !== i); n.perks = [v, ...otra.map(k => k === v ? HERO[de].v : k)]; }
  });
}
/* pone de jefe a quien toque, según los desbloqueados */
function ponJefe(c, abiertos) { c.jefe = jefeDe(c.h, abiertos); c.map[c.map.length - 1] = [casJefe(c.h, c.jefe)]; }
/* a qué casillas se puede ir. pos: última superada, [fila, columna], o null al empezar */
const sigue = (N, pos) => pos ? N[pos[0]][pos[1]].to.map(c => [pos[0] + 1, c]) : N[0].flatMap((n, c) => n ? [[0, c]] : []);
/* Sucesos: título, texto y dos opciones, [botón, lo que pasa, efectos]. Efectos: enchufe (n al azar), carta (id), alazar (tipo), ficha (elegir entre tres),
   quita (n, a elegir), copia (n, a elegir), pierde (n al azar), vida (±1), mod (Vida del próximo rival) */
const SUCESOS = {
  maletin: ['Un maletín en el despacho', 'Nadie sabe de quién es. Pesa bastante.', ['Quedártelo', 'Un enchufe al azar, pero el próximo rival empieza con 5 de Vida más.', { enchufe: 1, mod: 5 }], ['Llevarlo a objetos perdidos', 'El próximo rival empieza con 4 de Vida menos.', { mod: -4 }]],
  tertulia: ['Te llaman de una tertulia', 'Hoy se habla de ti. Ayer también, pero no estabas.', ['Ir al plató', 'Fichas un Tertuliano al azar.', { alazar: 'Tertuliano' }], ['Quedarte a preparar el debate', 'El próximo rival empieza con 4 de Vida menos.', { mod: -4 }]],
  puerta: ['Llaman a la puerta de atrás', 'Es de otro partido. O lo era hasta hace cinco minutos.', ['Abrirle', 'Fichas a Chaquetero.', { carta: 'transfuga' }], ['Hacer limpieza en casa', 'Quitas una carta de tu mazo.', { quita: 1 }]],
  crisis: ['Crisis en el partido', 'Tres corrientes, dos chats y una filtración.', ['Cerrar filas', 'Eliges una carta de tu mazo y consigues otra copia.', { copia: 1 }], ['Cortar cabezas', 'Quitas dos cartas de tu mazo.', { quita: 2 }]],
  auditoria: ['Llega una auditoría', 'Quieren ver las facturas. Todas.', ['Colaborar', 'Recuperas una vida política, pero pierdes dos cartas al azar.', { vida: 1, pierde: 2 }], ['Encender la trituradora', 'Dos enchufes al azar, pero pierdes una vida política.', { enchufe: 2, vida: -1 }]],
  mitin: ['Mitin en la plaza de toros', 'Hay presupuesto para una cosa: autobuses o bocadillos.', ['Autobuses', 'Eliges una carta entre tres.', { ficha: 1 }], ['Bocadillos', 'El próximo rival empieza con 4 de Vida menos.', { mod: -4 }]],
  encuesta: ['Una encuesta a tu medida', 'Sales primero. La has pagado tú.', ['Publicarla', 'Un enchufe al azar, pero pierdes una carta al azar.', { enchufe: 1, pierde: 1 }], ['Guardarla en un cajón', 'Eliges una carta entre tres.', { ficha: 1 }]]
};
/* las frases de los rivales que ya eran cartas son las suyas, comprobadas. Los demás se callan */
for (const b of BARONES) LORE[b.id] = b.im && SAYS[b.im] || [];
