/* PolitiCards · arte. Marionetas paramétricas de fieltro y utilería, todo SVG propio. */
const SK = ['#f3c19b', '#e8ab82', '#d99368', '#f7d0b4', '#b9744c'];
const PUP = {
  /* w,h cara · p pelo · c color · b barba · g gafas · e cejas · o ropa · t corbata · x utilería · f fondo · m boca */
  pedro: { w: 21, h: 28, k: 1, p: 'tupe', c: '#4a4146', e: 0, o: '#28407a', t: '#d8232f', f: '#e2483d', x: 'colchon', can: 1 },
  yoli: { w: 21, h: 25, k: 3, p: 'melena', c: '#efc76b', e: 0, o: '#fff3ea', f: '#e06a8b', x: 'collar', lip: 1, cape: '#d8232f' },
  ione: { w: 20, h: 25, k: 0, p: 'melena', c: '#5b3524', e: 6, o: '#6d3a8e', f: '#9a5bb8', x: 'mega', lip: 1 },
  tabernero: { w: 20, h: 27, k: 1, p: 'mono', c: '#3a2a22', b: 'perilla', e: 5, o: '#3c6b4c', f: '#c9593b', x: 'cana', ap: 1 },
  mariscal: { w: 22, h: 27, k: 1, p: 'corto', c: '#2a2220', b: 'larga', e: 7, o: '#4d6636', f: '#5c9a4b', x: 'casco' },
  mariano: { w: 21, h: 28, k: 0, p: 'canoso', c: '#8d8985', e: -1, o: '#24406e', t: '#5fa8dc', x: 'cadena', can: 1 },
  rojas: { w: 22, h: 27, k: 0, p: 'lado', c: '#7a6a60', b: 'cana', g: 'fina', e: -3, o: '#33445c', t: '#2f6fc0', f: '#6fa9d6', x: 'tele' },
  canas: { w: 19, h: 26, k: 3, p: 'ondas', c: '#38241c', e: 1, o: '#d8232f', x: 'cana', lip: 1, eye: 1.2, ch: 1 },
  aquiles: { w: 19, h: 25, k: 0, p: 'tupe', c: '#4b2f1f', e: 4, o: '#20426b', x: 'micro' },
  ardilla: { w: 21, h: 25, k: 1, p: 'corto', c: '#3a2a22', b: 'corta', e: 5, o: '#7a4a22', x: 'orejas' },
  hbtu: { w: 21, h: 26, k: 3, p: 'calvo', c: '#777', g: 'pasta', b: 'corta', e: 2, o: '#454a57', x: 'cascos' },
  blanque: { w: 23, h: 24, k: 1, p: 'corto', c: '#2d2320', b: 'corta', e: 5, o: '#263a63', x: 'micro' },
  wsf: { w: 20, h: 26, k: 2, p: 'atras', c: '#1f1a19', b: 'corta', e: 5, o: '#1c2b2a', t: '#3fae73', x: 'graf' },
  rayos: { w: 21, h: 28, k: 3, p: 'calvo', c: '#554', g: 'pasta', e: 0, o: '#39414f', t: '#e3b341', x: 'libro' },
  rosca: { w: 21, h: 24, k: 1, p: 'melena', c: '#c98f45', e: 0, o: '#18a0a0', x: 'taza', lip: 1 },
  tallado: { w: 22, h: 26, k: 0, p: 'corto', c: '#50423a', g: 'pasta', b: 'corta', e: 9, o: '#2f5f9e', x: 'mega' },
  titan: { w: 19, h: 29, k: 0, p: 'atras', c: '#5d4530', g: 'fina', e: 3, o: '#33553a', t: '#e3b341', x: 'cactus' },
  petardos: { w: 22, h: 23, k: 1, p: 'pincho', c: '#a4482a', b: 'corta', e: -4, o: '#e8812c', x: 'petardo' },
  gamberro: { w: 23, h: 26, k: 0, p: 'rapado', c: '#4a3a30', b: 'larga', e: 8, o: '#8d2a2a', x: 'puno' },
  sefuerte: { w: 21, h: 27, k: 1, p: 'atras', c: '#a19c98', e: 4, o: '#54453a', t: '#7d1f2a', x: 'papeles' },
  juanma: { w: 21, h: 26, k: 1, p: 'lado', c: '#40332d', e: -2, o: '#e9f0ee', x: 'sol' },
  bigotes: { w: 20, h: 26, k: 2, p: 'lado', c: '#3a2d28', b: 'bigote', e: 7, o: '#23375c', t: '#b9861f', x: 'pies' },
  motosierra: { w: 23, h: 25, k: 0, p: 'leon', c: '#4c3426', b: 'patillas', e: 8, o: '#1f2023', x: 'sierra', loco: 1 },
  trum: { w: 25, h: 26, k: 2, p: 'visera', c: '#f1c14c', e: 5, o: '#1c2c52', t: '#d8232f', x: 'cartel', oj: 1 },
  oscangutan: { w: 24, h: 26, k: 0, p: 'rapado', c: '#6d5a4d', b: 'corta', g: 'pasta', e: 5, o: '#39495f', x: 'movil' },
  loldo: { w: 26, h: 25, k: 0, p: 'rapado', c: '#5a4636', b: 'perilla', e: 6, o: '#2a2b30', x: 'llaves' },
  ruis: { w: 21, h: 26, k: 0, p: 'lado', c: '#6f625b', g: 'fina', e: 0, o: '#31547d', t: '#e06a2b', x: 'graf' },
  toni: { w: 21, h: 25, k: 1, p: 'corto', c: '#2a2320', b: 'larga', g: 'pasta', e: 3, o: '#70383a', x: 'movil' },
  rufete: { w: 22, h: 26, k: 1, p: 'rapado', c: '#2b2422', b: 'corta', e: 5, o: '#22242a', x: 'cartel2' },
  colada: { w: 23, h: 23, k: 0, p: 'bob', c: '#3a2721', e: 0, o: '#2f9d8a', x: 'planta', lip: 1 },
  silvan: { w: 20, h: 25, k: 0, p: 'melena', c: '#6d3b22', e: 2, o: '#c9b24a', x: 'reloj', lip: 1 },
  patxi: { w: 23, h: 26, k: 0, p: 'lado', c: '#a49e99', b: 'cana', g: 'pasta', e: 6, o: '#6b2f35', x: 'dedo' },
  paje: { w: 21, h: 27, k: 1, p: 'calvo', c: '#6a5c54', e: -4, o: '#42506b', t: '#b32430', x: 'espada' },
  broncasi: { w: 20, h: 26, k: 0, p: 'pincho', c: '#5a3b28', e: 0, o: '#e6b93c', x: 'campana', hap: 1 },
  gestora: { w: 21, h: 24, k: 1, p: 'bob', c: '#513325', e: 0, o: '#1f1f24', x: 'silbato', lip: 1 },
  balos: { w: 24, h: 26, k: 0, p: 'lado', c: '#8f8882', e: -5, o: '#3d4654', x: 'maletas' },
  montaraz: { w: 19, h: 25, k: 0, p: 'melena', c: '#3a2620', e: 6, o: '#7b3f98', x: 'bandera', lip: 1 },
  bean: { w: 19, h: 28, k: 0, p: 'lado', c: '#5b5350', e: -10, o: '#6b5a3e', t: '#a5332d', x: 'estrellas', eye: 1.2 },
  inmaduro: { w: 25, h: 26, k: 2, p: 'corto', c: '#1d1818', b: 'mostacho', e: 5, o: '#e2b52f', x: 'banda' },
  lulo: { w: 23, h: 26, k: 2, p: 'atras', c: '#eee7e0', b: 'cana', e: -2, o: '#2a6b48', t: '#e7c22f', x: 'puno' },
  becario: { w: 19, h: 25, k: 3, p: 'pincho', c: '#7a4d2c', g: 'pasta', e: -8, o: '#8fb7c9', t: '#3b5b77', x: 'cafe' },
  concejal: { w: 26, h: 24, k: 1, p: 'atras', c: '#2b2523', b: 'bigote', e: 3, o: '#b98a55', t: '#3f7f57', x: 'ladrillo' },
  funcionario: { w: 22, h: 25, k: 0, p: 'calvo', c: '#777', g: 'pasta', b: 'bigote', e: -3, o: '#7d8a75', x: 'sello' },
  tezanillos: { w: 21, h: 26, k: 0, p: 'tufos', c: '#e8e4df', g: 'pasta', b: 'cana', e: -4, o: '#7a4b5b', x: 'olla' },
  comisario: { w: 24, h: 25, k: 1, p: 'gorra', c: '#8a837d', b: 'cana', g: 'sol', e: 0, o: '#4a4139', x: 'casete' },
  fokas: { w: 20, h: 27, k: 0, p: 'melenita', c: '#5a3d2a', b: 'corta', e: 9, o: '#2f6b72', x: 'cascos', loco: 1 },
  cunado: { w: 25, h: 24, k: 1, p: 'corona', c: '#4b372b', b: 'corta', e: 3, o: '#a23a2e', x: 'gamba', hap: 1 },
  bisagra: { w: 22, h: 26, k: 0, p: 'txapela', c: '#4b4440', e: 0, o: '#3f6f4b', t: '#d8232f', x: 'bisagra' },
  maletero: { w: 22, h: 24, k: 0, p: 'flequillo', c: '#4a3a30', g: 'fina', e: -4, o: '#33363f', t: '#e8b52e', x: 'coche' },
  paquito: { w: 22, h: 25, k: 5, p: 'gorra2', c: '#cfe0dc', b: 'bigotillo', e: 6, o: '#b7cfca', x: 'fantasma' },
  todologo: { w: 23, h: 25, k: 1, p: 'tufos', c: '#b8aca2', e: 5, o: '#6b4a7b', x: 'volcan' },
  juez: { w: 21, h: 28, k: 0, p: 'atras', c: '#6f6863', g: 'fina', e: 8, o: '#17171b', x: 'mazo' },
  escalera: { w: 20, h: 25, k: 1, p: 'pincho', c: '#2f2522', e: 5, o: '#c23b3b', x: 'movil', hap: 1 },
  gayarda: { w: 21, h: 26, k: 0, p: 'atras', c: '#4a372c', b: 'corta', e: 3, o: '#3b4a5e', x: 'micro' },
  indalecio: { w: 22, h: 25, k: 1, p: 'atras', c: '#5a4a40', e: 4, o: '#6a2b3c', t: '#d9b13b', x: 'papeles' },
  losgritos: { w: 22, h: 24, k: 0, p: 'tufos', c: '#d8d2ca', g: 'pasta', b: 'cana', e: 9, o: '#40505c', x: 'mega' },
  cuesta: { w: 20, h: 27, k: 0, p: 'lado', c: '#5a463a', g: 'fina', e: 3, o: '#2d4668', t: '#b32430', x: 'papeles' },
  copas: { w: 20, h: 25, k: 1, p: 'pincho', c: '#33261f', b: 'corta', e: 2, o: '#3a8f78', x: 'cana', hap: 1 },
  felipe360: { w: 21, h: 25, k: 0, p: 'flequillo', c: '#5b3e2b', g: 'pasta', e: -3, o: '#7a4ea0', x: 'cascos' },
  alan: { w: 19, h: 26, k: 0, p: 'tupe', c: '#4d3527', b: 'corta', e: 0, o: '#b5483a', x: 'graf' },
  conseguiras: { w: 20, h: 25, k: 0, p: 'bob', c: '#b9b2ab', g: 'pasta', e: 6, o: '#26262c', x: 'mega', lip: 1 },
  alfonsi: { w: 20, h: 26, k: 1, p: 'corto', c: '#3b2c24', b: 'corta', g: 'fina', e: 5, o: '#4d6b8a', x: 'libro' },
  cm: { w: 20, h: 24, k: 3, p: 'mono', c: '#a8573a', g: 'pasta', e: -9, o: '#2f9d8a', x: 'movil', lip: 1 },
  andorra: { w: 21, h: 25, k: 0, p: 'melenita', c: '#c9a25a', b: 'corta', e: 0, o: '#3f6fa8', x: 'maletas', hap: 1 },
  corresponsal: { w: 20, h: 24, k: 2, p: 'melena', c: '#2d211d', e: -7, o: '#e6c22f', x: 'micro', lip: 1 },
  informativos: { w: 22, h: 26, k: 0, p: 'calvo', c: '#6a6058', g: 'fina', e: 4, o: '#2b2f3a', t: '#2470c2', x: 'reloj' },
  calvo: { w: 20, h: 25, k: 0, p: 'bob', c: '#7a3b26', e: 4, o: '#8d2a4a', x: 'papeles', lip: 1 },
  simon: { w: 20, h: 28, k: 0, p: 'melenita', c: '#a8a19a', b: 'cana', e: 8, o: '#7a5a3c', x: 'graf' },
  illa: { w: 20, h: 28, k: 0, p: 'flequillo', c: '#3a302b', g: 'pasta', e: 0, o: '#2a2f3a', t: '#8d2a2a', x: 'reloj' },
  errejon: { w: 18, h: 24, k: 3, p: 'lado', c: '#4b3528', g: 'pasta', e: 0, o: '#3f8f5a', x: 'libro' },
  sidi: { w: 20, h: 26, k: 4, p: 'melena', c: '#1d1514', e: 2, o: '#2f9d8a', x: 'movil', lip: 1 },
  pol: { w: 19, h: 26, k: 1, p: 'pincho', c: '#3a2a22', b: 'corta', e: 2, o: '#a33a3a', x: 'libro', hap: 1 },
  echenique: { w: 22, h: 25, k: 0, p: 'corto', c: '#4a3a30', b: 'corta', g: 'pasta', e: 2, o: '#5a3a7a', x: 'movil' },
  labordeta: { w: 22, h: 27, k: 1, p: 'tufos', c: '#e8e4df', b: 'mostacho', e: 4, o: '#6b5a3a', x: 'micro' },
  tejero: { w: 22, h: 26, k: 1, p: 'gorra', c: '#1d1818', b: 'bigote', e: 9, o: '#46573a', x: 'dedo' },
  buxade: { w: 20, h: 27, k: 0, p: 'atras', c: '#3a2f2a', b: 'corta', e: 7, o: '#2c4a34', t: '#8fbf5a', x: 'micro' },
  villacis: { w: 19, h: 25, k: 1, p: 'ondas', c: '#5a3626', e: 1, o: '#e8812c', x: 'taza', lip: 1 },
  botella: { w: 20, h: 25, k: 0, p: 'melena', c: '#8a5a34', e: 0, o: '#2f5f9e', x: 'cafe', lip: 1 },
  jinete: { w: 18, h: 22, k: 1, p: 'corto', c: '#444', b: 'corta', e: 6, o: '#5b7a3b', x: 'caballo' },
  pancarta: { w: 18, h: 22, k: 0, p: 'mono', c: '#6b3d2b', e: 5, o: '#7b3f98', x: 'pancarta', lip: 1 },
  interventor: { w: 20, h: 24, k: 2, p: 'corto', c: '#3f322c', g: 'pasta', e: 0, o: '#8a8f98', x: 'urna' },
  meme: { w: 26, h: 24, k: 3, p: 'calvo', c: '#777', e: -12, o: '#ff8fc0', x: 'laser', hap: 1, eye: 1.4 }
};
SK[5] = '#d5e8e3';
const R = (x, y, w, h, f, r = 1, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s}/>`;
const E_ = (x, y, a, b, f, s = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${s}/>`;
const D = (d, f = 'none', s = '') => `<path d="${d}" fill="${f}" ${s}/>`;
const LN = (d, c = '#2b1d1a', w = 1.6) => D(d, 'none', `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const TX = (x, y, t, z = 8, f = '#fff', s = '') => `<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="middle" font-family="Bowlby One,Arial Black,sans-serif" ${s}>${t}</text>`;
/* utilería que sostiene la marioneta: abajo a la derecha */
const PROP = {
  colchon: () => `<g transform="rotate(-14 78 74)">${R(64, 52, 28, 42, '#f4efe4', 5)}${R(64, 52, 28, 42, 'none', 5, 'stroke="#6fa3cf" stroke-width="2"')}${[60, 68, 76, 84].map(y => E_(72, y, 1, 1, '#6fa3cf') + E_(84, y, 1, 1, '#6fa3cf')).join('')}</g>`,
  mega: () => D('M66 78l22-13v26z', '#f2f2ee') + D('M66 78l22 0v13z', '#c9ccd0') + R(58, 73, 9, 10, '#d8232f', 2) + E_(88, 78, 3, 13, '#6b7078'),
  cana: () => R(70, 66, 16, 24, '#f2a71b', 2) + R(82, 66, 4, 24, '#cf8210', 1) + D('M86 71h5q3 0 3 7t-3 7h-5', 'none', 'stroke="#f6d999" stroke-width="3"') + E_(74, 65, 5, 4, '#fff') + E_(82, 64, 5.5, 4.5, '#fff'),
  casco: () => D('M28 32q0-26 22-26t22 26z', '#b9c0c6') + D('M52 6q20 2 20 26h-8q1-18-12-26z', '#8c959d') + R(24, 30, 52, 4, '#d4a72c', 2) + D('M50 6q4-8 20-4q-6 8-20 6z', '#d8232f'),
  cadena: () => D('M36 76q14 18 28 0', 'none', 'stroke="#f0b92b" stroke-width="3.4" stroke-dasharray="3 1.4"') + E_(50, 88, 6, 6, '#f0b92b') + TX(50, 91, 'A', 8, '#7a5200'),
  tele: () => `<g fill="none">${R(16, 12, 68, 78, 'none', 7, 'stroke="#22252b" stroke-width="7"')}</g>` + D('M24 20l16 0l-16 22z', '#ffffff', 'opacity=".35"') + R(42, 90, 16, 6, '#22252b') + E_(78, 89, 1.5, 1.5, '#e33'),
  collar: () => [38, 42, 46, 50, 54, 58, 62].map(x => E_(x, 78 + 6 - Math.abs(x - 50) / 2.2, 2.4, 2.4, '#fff')).join(''),
  micro: () => `<g transform="rotate(-24 74 74)">${R(71, 70, 6, 24, '#2a2c32', 2)}${E_(74, 66, 7, 8, '#565b66')}${E_(72, 64, 2.5, 3, '#8b919d')}${R(67, 73, 14, 7, '#f0b92b', 1)}</g>`,
  orejas: () => D('M30 28l2-18 11 11z', '#a35a24') + D('M70 28l-2-18-11 11z', '#8a4a1c') + D('M76 92q20-6 14-30q-2-10-12-6q8 6 2 16t-10 18z', '#b86a2c'),
  cascos: () => LN('M28 46q0-32 22-32t22 32', '#23262d', 4) + R(23, 40, 8, 15, '#d8232f', 4) + R(69, 40, 8, 15, '#a3131f', 4) + LN('M27 55q2 10 14 9', '#23262d', 2),
  graf: () => R(62, 62, 32, 26, '#fff', 2) + R(66, 78, 4, 7, '#d8232f') + R(73, 74, 4, 11, '#e8812c') + R(80, 70, 4, 15, '#3f9b63') + R(87, 65, 4, 20, '#2f6fc0'),
  libro: () => D('M64 68l14 5v20l-14-5zM92 68l-14 5v20l14-5z', '#e9dfc7') + D('M92 68l-14 5v20l14-5z', '#cdbf9e') + LN('M67 74l8 3M67 79l8 3M67 84l8 3', '#8b7d62', 1),
  taza: () => R(68, 70, 17, 18, '#fff', 3) + D('M85 74q8 0 6 6t-7 5', 'none', 'stroke="#fff" stroke-width="3"') + LN('M73 66q-3-4 0-7M80 66q-3-4 0-7', '#ffffff', 1.6) + D('M71 76h11v6h-11z', '#18a0a0'),
  cactus: () => R(70, 82, 16, 11, '#b5562d', 2) + R(74, 58, 8, 25, '#4f9a53', 4) + R(66, 64, 5, 10, '#4f9a53', 2.5) + R(66, 71, 12, 4, '#4f9a53', 2) + R(84, 60, 5, 10, '#3d7d42', 2.5) + R(78, 67, 11, 4, '#3d7d42', 2),
  petardo: () => `<g transform="rotate(18 78 76)">${R(73, 66, 11, 25, '#d8232f', 2)}${R(73, 71, 11, 4, '#ffd65c')}${R(73, 80, 11, 4, '#ffd65c')}</g>` + LN('M83 66q2-8 8-8', '#5a4a3a') + D('M91 50l2 5 5-1-3 4 4 4-6 0-2 5-2-5-5 0 4-4-3-4 5 1z', '#ffd65c'),
  puno: () => R(74, 78, 13, 18, '#b9343b', 2) + R(70, 62, 21, 18, SK[0], 6) + LN('M76 63v8M81 63v8M86 63v8', '#b9774e', 1.4) + R(69, 70, 13, 6, SK[1], 3),
  papeles: () => `<g transform="rotate(-8 76 76)">${R(66, 62, 24, 30, '#f7efd6', 1)}${LN('M70 68h15M70 73h12M70 78h15M70 83h9', '#4b5d8f', 1.3)}${D('M66 62h24v3h-24z', '#d9c99c')}</g>`,
  sol: () => E_(82, 72, 9, 9, '#ffc93c') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="80.5" y="55" width="3" height="6" rx="1.5" fill="#ffc93c" transform="rotate(${a} 82 72)"/>`).join(''),
  pies: () => D('M64 94l18-24 14 4-4 20z', '#6b4326') + D('M82 70q0-8 8-8t6 12z', '#3a2115'),
  sierra: () => `<g transform="rotate(-28 70 80)">${R(56, 72, 20, 16, '#e8812c', 3)}${R(76, 76, 30, 8, '#cfd5da', 3)}${[78, 84, 90, 96].map(x => D(`M${x} 76l2.5-3.5 2.5 3.5zM${x} 84l2.5 3.5 2.5-3.5z`, '#7e868e')).join('')}${LN('M60 72q4-7 12 0', '#26272b', 3)}</g>`,
  cartel: () => R(60, 64, 34, 28, '#f7f3e6', 1) + TX(77, 74, '+10%', 8, '#d8232f') + TX(77, 82, '+25%', 8, '#1c2c52') + TX(77, 90, '+99%', 8, '#d8232f'),
  movil: () => `<g transform="rotate(12 78 76)">${R(69, 60, 18, 32, '#1f2229', 3)}${R(71, 63, 14, 25, '#bfe3f5', 1)}${R(73, 66, 10, 5, '#fff', 1)}${R(73, 73, 7, 4, '#3f9bd9', 1)}${R(73, 79, 10, 5, '#fff', 1)}</g>`,
  llaves: () => E_(78, 66, 7, 7, 'none', 'stroke="#d4a72c" stroke-width="3"') + D('M76 72h4v20h-4zM80 82h5v3h-5zM80 87h6v3h-6z', '#d4a72c') + D('M72 71l-7 15 3 2 7-15z', '#a6adb4'),
  cartel2: () => R(63, 56, 28, 36, '#ffd65c', 1) + E_(77, 68, 7, 8, '#22242a') + R(66, 79, 22, 9, '#d8232f') + TX(77, 86, '100€', 7),
  planta: () => R(70, 80, 16, 13, '#c96a3a', 2) + D('M78 80q-14-6-12-18q12 2 12 18zM78 80q14-6 12-18q-12 2-12 18z', '#4f9a53') + D('M78 80q-2-14 0-24q4 10 0 24z', '#76bf70'),
  reloj: () => E_(79, 74, 13, 13, '#fff', 'stroke="#d8232f" stroke-width="3"') + LN('M79 74v-8M79 74l6 3', '#222', 2),
  dedo: () => D('M66 92q-4-14 8-16v-14q0-4 4-4t4 4v14q12 0 9 16z', SK[0]) + LN('M78 80h6M78 85h6', '#b9774e', 1.3),
  espada: () => `<g transform="rotate(24 78 70)">${R(76, 46, 5, 32, '#dbe1e6', 1)}${R(78.5, 46, 2.5, 32, '#a9b2ba', 1)}${R(69, 77, 19, 4, '#d4a72c', 2)}${R(76.5, 81, 4, 11, '#6b3a22', 2)}</g>`,
  campana: () => D('M66 86q4-3 4-12q0-9 9-9t9 9q0 9 4 12z', '#f0b92b') + D('M79 65q9 0 9 9q0 9 4 12h-9q2-10-4-21z', '#c88f16') + E_(79, 88, 4, 3, '#8a5f0c'),
  silbato: () => D('M62 74h20q9 0 9 8t-9 8q-8 0-8-8h-12z', '#ffd65c') + E_(82, 82, 4, 4, '#b98a12') + LN('M91 78q6-10-16-14', '#d8232f', 1.8),
  maletas: () => R(62, 70, 22, 20, '#8a4f2a', 2) + LN('M69 70v-5h8v5', '#5a2f16', 2.4) + R(76, 78, 18, 15, '#b5733c', 2) + LN('M82 78v-4h6v4', '#7a4a20', 2) + R(62, 77, 22, 2, '#5a2f16'),
  bandera: () => R(66, 50, 3, 44, '#7a5636', 1) + D('M69 52q12-5 24 1v18q-12-6-24-1z', '#fff') + D('M75 55l8 3-3 9-8-2z', '#7b3f98'),
  estrellas: () => [[22, 20, 3], [80, 18, 4], [86, 62, 3], [16, 58, 2.5], [74, 78, 3]].map(([x, y, r]) => D(`M${x} ${y - r * 2}l${r * .6} ${r * 1.4} ${r * 1.4} ${r * .6}-${r * 1.4} ${r * .6}-${r * .6} ${r * 1.4}-${r * .6}-${r * 1.4}-${r * 1.4}-${r * .6} ${r * 1.4}-${r * .6}z`, '#fff3b0')).join(''),
  banda: () => D('M28 74l10-4 34 26h-18z', '#ffd65c') + D('M31 77l5-3 31 22h-9z', '#2f5f9e') + D('M33 80l3-2 25 18h-6z', '#d8232f'),
  cafe: () => D('M68 66h18l-3 26h-12z', '#fff') + R(66, 62, 22, 5, '#6b3a22', 2) + D('M69.5 74h15l-1.2 9h-12.6z', '#8fb7c9') + `<g transform="translate(-52 6)">${R(66, 62, 16, 4, '#6b3a22', 2)}${D('M68 66h12l-2 20h-8z', '#fff')}</g>`,
  ladrillo: () => R(62, 76, 28, 15, '#c65a35', 1) + D('M62 76l5-5h28l-5 5z', '#e07a52') + D('M90 76l5-5v15l-5 5z', '#96401f') + E_(70, 83, 2.5, 2.5, '#96401f') + E_(76, 83, 2.5, 2.5, '#96401f') + E_(82, 83, 2.5, 2.5, '#96401f'),
  sello: () => R(74, 58, 8, 17, '#8b4a26', 4) + R(66, 74, 24, 7, '#5a2f16', 2) + R(62, 85, 32, 8, '#f7efd6', 1) + TX(78, 91.5, 'NO', 7, '#d8232f'),
  olla: () => D('M62 72h30v12q0 8-8 8h-14q-8 0-8-8z', '#7d8790') + D('M80 72h12v12q0 8-8 8h-6q4-8 2-20z', '#59626b') + R(59, 69, 36, 4, '#a9b2ba', 2) + TX(76, 85, '%', 9) + LN('M70 64q-4-5 0-10M80 64q-4-5 0-10', '#fff', 2),
  casete: () => R(62, 68, 32, 22, '#2a2c32', 2) + R(66, 71, 24, 9, '#f0b92b', 1) + E_(72, 84, 3.2, 3.2, '#cfd5da') + E_(84, 84, 3.2, 3.2, '#cfd5da') + E_(90, 72, 1.6, 1.6, '#f33'),
  gamba: () => D('M66 88q-6-18 12-22q14-2 14 10q-4-5-10-4q-10 2-6 14z', '#f0805a') + LN('M72 72l4 6M80 67l1 7M88 68l-2 6', '#c4522f', 1.4) + LN('M90 72q8-6 6-16', '#c4522f', 1),
  bisagra: () => R(63, 66, 13, 24, '#cfd5da', 1) + R(80, 66, 13, 24, '#a9b2ba', 1) + R(75, 63, 6, 30, '#7e868e', 3) + [71, 78, 85].map(y => E_(69, y, 1.6, 1.6, '#59626b') + E_(87, y, 1.6, 1.6, '#59626b')).join(''),
  coche: () => D('M4 100v-16q2-10 16-10h60q14 0 16 10v16z', '#3d6fae') + D('M50 74h30q14 0 16 10v16h-30z', '#2c5588') + R(10, 86, 12, 6, '#ff6b57', 2) + R(78, 86, 12, 6, '#ff6b57', 2) + R(38, 86, 24, 9, '#fff', 1) + TX(50, 93, 'ADÉU', 6.5, '#222') + D('M12 26q0-18 18-18h40q18 0 18 18l-6 0q-2-11-12-11h-40q-10 0-12 11z', '#3d6fae'),
  fantasma: () => D('M20 100q-4-20 8-26l44 0q12 6 8 26l-8-6-7 6-8-6-7 6-7-6-8 6-7-6z', '#e9f5f1', 'opacity=".85"') + E_(18, 24, 5, 5, '#fff', 'opacity=".35"') + E_(84, 40, 7, 7, '#fff', 'opacity=".25"'),
  volcan: () => D('M58 94l12-24h14l12 24z', '#6b4a3a') + D('M70 70h14l-3 8-3-4-3 6z', '#ff6a2b') + E_(77, 62, 7, 4, '#cfc6c0') + E_(82, 56, 5, 4, '#e3dcd7'),
  mazo: () => `<g transform="rotate(-32 76 72)">${R(74, 66, 5, 30, '#a8693a', 2)}${R(63, 55, 27, 14, '#8b4a26', 3)}${R(66, 55, 3, 14, '#d4a72c')}${R(84, 55, 3, 14, '#d4a72c')}</g>`,
  caballo: () => D('M58 100q0-22 14-30l2-9 6 6q12 6 14 20l-6 3-9-6q0 8 5 16z', '#a8693a') + D('M58 100q-2-24 14-30l1-5q-14 6-19 35z', '#3a2115') + E_(82, 74, 1.8, 1.8, '#1a1210'),
  pancarta: () => R(6, 6, 88, 25, '#fff', 1) + TX(50, 23, '¡YA BASTA!', 12, '#7b3f98') + R(12, 31, 3, 60, '#9a7048') + R(85, 31, 3, 60, '#7a5636'),
  urna: () => R(62, 70, 30, 23, '#dff0f7', 2, 'opacity=".9" stroke="#8fb0c0" stroke-width="1.5"') + R(70, 68, 14, 3, '#4b5963') + `<g transform="rotate(8 77 64)">${R(72, 58, 11, 12, '#fff', 1, 'stroke="#c9c9c9"')}</g>` + R(67, 82, 11, 7, '#f3d6a0', 1),
  laser: () => D('M42 46L0 66v8L44 50zM58 46l42 20v8L56 50z', '#ff3b3b', 'opacity=".85"')
};
/* fondo de rayos de verbena */
/* sombreado compartido por todas las marionetas; se inserta una sola vez en la página */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="psk" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#7a2f18" stop-opacity=".22"/><stop offset="1" stop-color="#3a120a" stop-opacity=".68"/></radialGradient>
<linearGradient id="pnk" x2="0" y2="1"><stop offset="0" stop-color="#3a120a" stop-opacity=".7"/><stop offset="1" stop-color="#5a2412" stop-opacity=".25"/></linearGradient>
<radialGradient id="soc"><stop offset="0" stop-color="#5a2412" stop-opacity=".5"/><stop offset="1" stop-color="#5a2412" stop-opacity="0"/></radialGradient>
<linearGradient id="pv" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<pattern id="ph" width="5" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(9)"><path d="M.6 0q1.4 13 0 26M3.4 0q-1.2 13 0 26" fill="none" stroke="#000" stroke-opacity=".32" stroke-width=".6"/><path d="M2 0q1 13 0 26M4.5 0q-.8 13 0 26" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".45"/></pattern>
<linearGradient id="pcl" x2="1" y2=".5"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<radialGradient id="pbg" cx=".3" cy=".22" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient>
<radialGradient id="pvg" cy=".42" r=".78"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
</defs></svg>`;
const RAYS = (a, b) => R(0, 0, 100, 100, a, 0) + D([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const t = i * Math.PI / 4.5, u = t + .35, f = (q, r = 90) => (50 + Math.cos(q) * r).toFixed(1) + ' ' + (52 + Math.sin(q) * r).toFixed(1); return `M50 52L${f(t)}L${f(u)}z`; }).join(''), b, 'opacity=".55"');
const SBG = { D: ['#8cc4ea', '#b9dff5'], I: ['#f08a7c', '#f9b6a8'], N: ['#efc766', '#f8dfa0'] };
let gid = 0;
function puppet(id, side) {
  const u = PUP[id], g = 'g' + (++gid), W = u.w, H = u.h, cy = 48, sk = u.oj ? '#f0a05c' : SK[u.k], dk = u.k === 5 ? '#a9c6bf' : '#a55f3c', bg = SBG[side];
  const hair = u.c, L = 50 - W, Rr = 50 + W, T = cy - H;
  const B = cy + 2 + H, HX = (d, c = hair, o = '') => D(d, c, o) + D(d, 'url(#ph)', o) + D(d, 'url(#pv)', o), cap = d => HX(d);
  const face = `M${L} 42C${L} ${T - 3} ${Rr} ${T - 3} ${Rr} 42C${Rr + .5} 57 ${Rr - 3} 67 ${57 + W * .1} ${B - 2}Q50 ${B + 2} ${43 - W * .1} ${B - 2}C${L + 3} 67 ${L - .5} 57 ${L} 42z`;
  const back = { ondas: HX(`M${L - 3} 26q-9 10-6 22q-7 9-2 18q-6 9 1 19q9 7 17-1h${2 * W - 22}q9 8 18 1q6-10 0-19q5-9-2-18q3-13-6-22q-10-15-${W + 1}-15t-${W + 1} 15z`), melena: HX(`M${L - 7} 82q-6-40 6-54q8-12 ${W + 1}-12t${W + 1} 12q12 14 6 54q-10 4-14-6h-${2 * W - 14}q-4 10-14 6z`), bob: HX(`M${L - 6} 62q-4-46 ${W + 6}-46t${W + 6} 46q-6 4-12 0h-${2 * W - 12}q-6 4-12 0z`, hair), leon: HX(`M50 8q34-2 34 32q4 26-12 30h-44q-16-4-12-30q0-34 34-32z`, hair), mono: E_(50, T - 5, 8, 7, hair), melenita: HX(`M${L - 4} 66q-4-48 ${W + 4}-50t${W + 4} 50q-8 2-10-6h-${2 * W - 12}q-2 8-10 6z`, hair) }[u.p] || '';
  
  const top = {
    canoso: cap(`M${L - 1} 43q-4-20 5-27q9-9 25-6q16 2 15 17q2 8-2 16q-3-6-4-13q-7-3-12-9q-9 6-21 6q-3 7-6 16z`) + LN(`M${L + 3} 27q9-10 24-9M${L + 5} 24q8-7 18-7`, '#d9d5d0', 1.3),
    ondas: cap('M28 54C21 32 27 14 43 11Q49 10 52 14Q56 9 63 12C78 17 78 36 72 54C68 47 69 37 65 30Q57 26 53 18Q47 28 36 31C32 38 33 47 28 54z') + LN('M52 15q-6 10-17 14M54 15q4 9 12 13', '#8a5a40', 1.1),
    corto: cap(`M${L - 1} 40q-2-${H - 6} ${W + 1}-${H - 4}t${W + 1} ${H - 4}q-5-12-10-13q-14 3-${2 * W - 18} 0q-6 3-10 13z`),
    rapado: HX(`M${L} 38q0-${H - 8} ${W}-${H - 8}t${W} ${H - 8}q-6-10-${W}-10t-${W} 10z`, hair, 'opacity=".8"'),
    lado: cap(`M${L - 2} 43q-3-26 14-30q24-6 ${W + 3} 8q6 8 4 22q-4-6-5-13q-14 0-${W}-8q-6 8-14 9q0 6-3 12z`),
    tupe: cap(`M${L - 1} 42q-4-22 6-26q4-12 24-10q22 2 16 20q3 8 0 16q-4-4-5-13q-18-1-28-6q-8 4-8 9q0 5-5 10z`),
    atras: cap(`M${L - 1} 44q-3-30 ${W + 1}-31t${W + 1} 31q-4-4-6-16q-14-7-${2 * W - 10} 0q-2 12-6 16z`),
    pincho: cap(`M${L - 1} 40l-3-14 8 3-1-12 9 7 4-11 7 9 8-9 2 11 9-5-2 11 7-1-5 11q-6-8-12-9q-12 3-24 0q-6 3-6 9z`),
    calvo: D(`M${L - 2} 50q-4-12 2-20q3 8 3 20zM${Rr + 2} 50q4-12-2-20q-3 8-3 20z`, hair) + E_(44, T + 8, 5, 2.6, '#fff', 'opacity=".5" transform="rotate(-18 44 ' + (T + 8) + ')"'),
    tufos: E_(L - 1, 38, 6, 9, hair) + E_(Rr + 1, 38, 6, 9, hair) + LN(`M46 ${T + 1}q4-6 9-1`, hair, 2.4),
    melena: cap(`M${L - 2} 46q-3-30 ${W + 2}-31t${W + 2} 31q-6-6-8-16q-12 0-20-6q-4 8-14 9q0 8-4 13z`), bob: cap(`M${L - 2} 42q0-28 ${W + 2}-28t${W + 2} 28q-14-2-${W}-10q-8 8-${W + 4} 10z`),
    melenita: cap(`M${L - 1} 46q-2-31 ${W + 1}-31t${W + 1} 31q-7-8-9-18q-14 3-${2 * W - 16} 0q-2 10-8 18z`), leon: cap(`M${L - 1} 40l0-14 6 4 2-10 7 7 7-10 5 9 8-7 1 11 8-3-1 13q-8-6-14-7q-16 0-20 0q-6 2-9 7z`),
    mono: cap(`M${L - 1} 42q-2-29 ${W + 1}-29t${W + 1} 29q-5-14-${W + 1}-15t-${W + 1} 15z`), flequillo: cap(`M${L - 4} 54q-3-41 ${W + 4}-41t${W + 4} 41q-7 0-6-15q-14 3-${2 * W - 6}-1q1 16-8 16z`),
    visera: cap(`M${L - 5} 42q-4-30 28-30q26 0 27 18q-4 4-10 3q4 3 10 1q-1 6-4 9q0-8-5-9q-20 2-38-3q-5 3-4 11z`), casco: '', corona: cap(`M${L - 1} 40q0-22 ${W + 1}-22t${W + 1} 22q-6-9-${W + 1}-9t-${W + 1} 9z`) + D(`M${L} 28l-2-18 12 9 ${W - 10}-13 ${W - 10} 13 12-9-2 18z`, '#ffd65c') + E_(50, 12, 2.5, 2.5, '#d8232f'),
    txapela: D(`M${L - 9} 30q0-17 ${W + 9}-17t${W + 9} 15q-10 7-${W + 9} 6t-${W + 9}-4z`, '#1f2026') + R(49, 9, 2.4, 6, '#1f2026'), gorra: D(`M${L - 1} 34q0-22 ${W + 1}-22t${W + 1} 22z`, '#5a4a3c') + D(`M${L - 6} 34q${W + 6}-9 ${2 * W + 12} 0q-${W} 5-${2 * W + 12} 0z`, '#3f3329'), gorra2: D(`M${L - 3} 26q${W}-20 ${2 * W + 6} 0l-3 9q-${W - 3}-7-${2 * W} 0z`, '#8fb0a8') + E_(50, 22, 3, 3, '#f0c94a') + D(`M50 14l3-8`, 'none', 'stroke="#d8232f" stroke-width="2.4"')
  }[u.p] || '';
  const s = u.eye || 1, ey = 45, ex = 9;
  const ir = ['#5b3a1e', '#3d6b52', '#3f6d8f', '#4a3022'][(id.charCodeAt(0) + id.length) % 4];
  const eye = x => { const o = x < 50 ? 1 : -1, px = x + o * .8 + (u.loco ? -o * 1.4 : 0), w = 5.6 * s, h = (u.loco ? 4.8 : 3.9) * s, al = `M${x - w} ${ey}Q${x} ${ey - h * 1.75} ${x + w} ${ey}Q${x} ${ey + h * 1.45} ${x - w} ${ey}z`, c = g + x;
    return E_(x, ey, 8.4, 7, 'url(#soc)') + `<clipPath id="${c}">${D(al, '#000')}</clipPath>` + D(al, '#f6f1ea') + `<g clip-path="url(#${c})">${E_(px, ey - .2, 3, 3, ir)}${E_(px, ey - .2, 3, 3, 'none', 'stroke="#1a100c" stroke-width=".6"')}${E_(px, ey - .2, 1.45, 1.45, '#0d0807')}${E_(px - 1, ey - 1.3, .85, .85, '#fff')}${D(`M${x - w} ${ey - h}h${2 * w}v${h * .55}q-${w}-2-${2 * w} 0z`, '#000', 'opacity=".28"')}</g>` + LN(`M${x - w} ${ey}Q${x} ${ey - h * 1.75} ${x + w} ${ey}`, u.lip ? '#1d1210' : '#5a3224', u.lip ? 1.5 : .9) + LN(`M${x - w + .5} ${ey - 2.4}Q${x} ${ey - h * 1.75 - 1.6} ${x + w - .5} ${ey - 2.4}`, dk, .7) + `<g opacity=".55">${LN(`M${x - w + 1} ${ey + 3}Q${x} ${ey + h + 2.4} ${x + w - 1} ${ey + 2.6}`, dk, .8)}</g>` + (u.lip ? LN(`M${x - o * w} ${ey}l${-o * 1.8}-1.8`, '#1d1210', 1.3) : ''); };
  const bc = u.p === 'visera' ? '#c98d2b' : u.k === 5 ? '#6d8a84' : u.c === '#e8e4df' || u.c === '#eee7e0' ? '#a79c92' : '#33241f', bw = u.lip ? 1.7 : 3;
  const br = (x, d) => { const o = x < 50 ? 1 : -1, t = d * .33, y = ey - 8; let z = LN(`M${x - o * 6.4} ${y + 1 - t}Q${x - o} ${y - 2.2 - t * .3} ${x + o * 6} ${y + t}`, bc, bw); if (!u.lip) for (let i = -5; i < 6; i += 1.5) z += LN(`M${x + i} ${y + .6 + o * i * t / 6}l${-o * 1.3}-2.6`, bc, .7); return z; };
  const beard = { corta: HX(`M${L} 52q1 ${H - 1} ${W} ${H - 1}t${W}-${H - 1}q-3 7-9 7q-${W - 9}-5-${2 * W - 18} 0q-6 0-9-7z`, u.c, 'opacity=".72"'), larga: HX(`M${L - 1} 50q0 ${H + 8} ${W + 1} ${H + 8}t${W + 1}-${H + 8}q-3 9-10 9q-${W - 9}-6-${2 * W - 18} 0q-7 0-10-9z`, u.c), cana: HX(`M${L} 51q0 ${H + 2} ${W} ${H + 2}t${W}-${H + 2}q-3 8-9 8q-${W - 9}-5-${2 * W - 18} 0q-6 0-9-8z`, '#e9e3dc'), perilla: HX(`M41 63q9-6 18 0q1 16-9 18q-10-2-9-18z`, u.c), bigote: HX(`M37 63q3-7 13-5q10-2 13 5q-7 2-13-1q-6 3-13 1z`, u.c), mostacho: HX(`M33 65q2-10 17-8q15-2 17 8q-3 4-8 1q-5-3-9-2q-4-1-9 2q-5 3-8-1z`, u.c), bigotillo: R(44, 60, 12, 2, '#4d6963', 1), patillas: HX(`M${L} 34q-3 22 6 30q3-10 1-28zM${Rr} 34q3 22-6 30q-3-10-1-28z`, u.c) }[u.b] || '';
  const gl = u.g === 'sol' ? R(33, 39, 15, 11, '#15161a', 4) + R(52, 39, 15, 11, '#15161a', 4) + LN('M47 43h6', '#15161a', 2.4) : u.g ? `<g fill="none" stroke="${u.g === 'pasta' ? '#22191a' : '#8b7a52'}" stroke-width="${u.g === 'pasta' ? 2.8 : 1.5}">${R(32.5, 37, 16, 15, 'none', 6)}${R(51.5, 37, 16, 15, 'none', 6)}<path d="M48.5 43h3"/></g>` : '';
  const my = 66, lp = u.lip ? '#b8323f' : u.k === 5 ? '#8fb0a8' : '#b9654f', op = u.hap ? 8 : 4.6, mw = u.hap ? 10.5 : 9;
  const mouth = D(`M${50 - mw} ${my - 1}Q46 ${my - 3.6} 50 ${my - 2.2}Q54 ${my - 3.6} ${50 + mw} ${my - 1}Q50 ${my + op * 2 + 3} ${50 - mw} ${my - 1}z`, lp) + D(`M${51.4 - mw} ${my - .6}Q50 ${my + .6} ${48.6 + mw} ${my - .6}Q50 ${my + op * 2} ${51.4 - mw} ${my - .6}z`, '#3d0c12') + D(`M${53 - mw} ${my - .3}Q50 ${my + .7} ${47 + mw} ${my - .3}q-${mw - 3} ${op * .8 + 1.4}-${2 * mw - 6} 0z`, '#f4eee2') + `<g opacity=".6">${E_(50, my + op + 1.5, 3.4, .8, '#fff', 'opacity=".5"')}</g>` + `<g opacity=".5">${LN(`M41 57Q36 62 ${49 - mw} 67M59 57Q64 62 ${51 + mw} 67`, dk, 1.1)}</g>`;
  const bd = 'M10 104q0-23 24-29h32q24 6 24 29z', lap = u.t ? D('M39 75l-9 5 8 9-4 3 13 13h-9L22 82zM61 75l9 5-8 9 4 3-13 13h9L78 82z', '#000', 'opacity=".22"') : '', body = D(bd, u.o) + D(bd, 'url(#pcl)') + LN('M24 88q4 6 3 16M76 88q-4 6-3 16', '#0004', 1) + lap + D(`M62 76h2q24 4 24 28h-18q4-18-8-28z`, '#000', 'opacity=".2"') + (u.t ? D('M40 76l10 9 10-9 3 4-13 12-13-12z', '#fff') + D('M47 84h6l-1 4 3 16h-10l3-16z', u.t) : u.ap ? R(34, 82, 32, 22, '#f4efe4', 2) : D('M42 76q8 8 16 0', 'none', 'stroke="#0003" stroke-width="3"'));
  const x = u.x, over = PROP[x] && PROP[x](), under = x === 'pancarta' ? over : '', cape = u.cape ? D(`M6 104q4-24 28-30h32q24 6 28 30z`, u.cape) : '';
  const nose = u.k === 5 ? sk : sk, by = ['D', 'I', 'N'].indexOf(side);
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><clipPath id="${g}">${D(face, '#000')}</clipPath>${R(0, 0, 100, 100, ['#2f6396', '#a03a3c', '#a9781f'][by], 0)}${R(0, 0, 100, 100, 'url(#pbg)', 0)}${under}<g class="pp">${back}${cape}${D(`M41 66h18v10q3 6 7 6q-16 12-32 0q4 0 7-6z`, sk)}${D(`M41 66h18v10q3 6 7 6q-16 12-32 0q4 0 7-6z`, 'url(#pnk)')}${body}${E_(L, 49, 3.6, 6, sk)}${E_(L, 49, 2, 4, dk, 'opacity=".6"')}${E_(Rr, 49, 3.6, 6, dk)}${D(face, sk)}${D(face, 'url(#psk)')}<g clip-path="url(#${g})">${E_(35, 57, 7, 5, '#d9483a', 'opacity=".2"')}${E_(65, 57, 7, 5, '#b8362a', 'opacity=".2"')}${E_(43, T + 12, 13, 6, '#fff', 'opacity=".16"')}${u.lip ? '' : `<g opacity=".35">${LN(`M41 ${T + 13}q9-2 18 0M43 ${T + 16.5}q7-1.5 14 0`, dk, .8)}</g>`}${u.ch ? LN(`M46 ${B - 3}q4 2.500 8 0`, dk, .8) : ''}${E_(50, B - 4, 5, 2.4, '#fff', 'opacity=".12"')}</g>${beard}${mouth}${u.b === 'bigote' || u.b === 'mostacho' || u.b === 'bigotillo' ? beard : ''}${eye(50 - ex)}${eye(50 + ex)}${br(50 - ex, u.e)}${br(50 + ex, u.e)}${D('M47.6 43Q47 51 44.4 55.4Q44 60 48 59.6Q50 61.4 52 59.6Q56 60 55.6 55.4Q53 51 52.4 43z', u.oj ? '#ee9a55' : sk)}${D('M50.4 43h2Q53 51 55.6 55.4Q56 60 52 59.6Q50.6 60.8 50 60.4Q53.6 56 50.4 43z', dk, 'opacity=".5"')}${E_(47, 58.6, 1.3, .8, '#3a1712', 'opacity=".75"')}${E_(53, 58.6, 1.3, .8, '#3a1712', 'opacity=".75"')}${E_(49, 55.4, 1.6, 2, '#fff', 'opacity=".4"')}${gl}${u.can ? `<g opacity=".7">${LN('M34 59q2 5 1 9M66 59q-2 5-1 9', dk, 1.2)}</g>` : ''}${top}</g><g>${under ? '' : over || ''}</g>${R(0, 0, 100, 100, 'url(#pvg)', 0)}</svg>`;
}
/* escenas de maniobras y edificios */
const DOC = (t, c) => `<g transform="rotate(-7 50 52)">${R(22, 20, 56, 66, '#c99a55', 3)}${D('M22 20h22l5 7h29v8h-56z', '#b28342')}${R(28, 32, 44, 48, '#fbf5e4', 1)}${LN('M34 42h32M34 49h26M34 56h32M34 63h18', '#9a927f', 2)}</g><g transform="rotate(-16 56 64)">${R(24, 55, 64, 17, 'none', 3, `stroke="${c}" stroke-width="3.5"`)}${TX(56, 68, t, 11, c)}</g>`;
const NP = (t) => `<g transform="rotate(-5 50 50)">${R(18, 18, 64, 68, '#f6f1e4', 1)}${TX(50, 32, t, 10, '#1d1a17')}${LN('M23 37h54', '#1d1a17', 1.5)}${R(23, 42, 28, 22, '#b7ab96')}${LN('M56 44h21M56 50h21M56 56h16M56 62h21M23 70h54M23 76h40', '#8d8473', 2)}</g>`;
const SCN = {
  gurtel: () => DOC('GÜRTEL', '#c21f2c'), eres: () => DOC('EREs', '#c21f2c'),
  kitchen: () => D('M18 48h52v26q0 12-12 12h-28q-12 0-12-12z', '#7d8790') + D('M52 48h18v26q0 12-12 12h-10q8-14 4-38z', '#59626b') + R(68, 52, 26, 6, '#2a2c32', 3) + R(14, 43, 60, 6, '#a9b2ba', 3) + E_(44, 66, 10, 7, '#fff') + E_(44, 66, 4, 4, '#2f5f9e') + LN('M32 36q-6-8 0-16M46 36q-6-8 0-16M60 36q-6-8 0-16', '#fff', 3),
  fontanera: () => LN('M20 88v-30q0-10 10-10h30q10 0 10-10v-24', '#8a939b', 13) + LN('M16.5 88v-30q0-13 13-13', '#c5ccd2', 3) + R(10, 74, 21, 7, '#59626b', 2) + `<g transform="rotate(38 62 62)">${R(57, 52, 9, 44, '#d8232f', 4)}${D('M50 34q0 16 11 18q11-2 11-18l-6 0v9h-10v-9z', '#c21f2c')}</g>` + D('M70 18q7 9 0 14q-7-5 0-14z', '#4fa8dc'),
  reconquista: () => R(0, 70, 100, 30, '#7da556', 0) + D('M0 74q24-16 50-6t50-6v40h-100z', '#94bd68') + [[14, 0], [40, -7], [66, 1]].map(([x, y]) => `<g transform="translate(${x} ${y})">${D('M2 80q0-14 12-14l4-10 5 5 7 7-4 4-4-3 0 17h-4v-10h-8v10h-4v-9z', '#6b4326')}${R(9, 48, 8, 17, '#c21f2c', 3)}${E_(13, 45, 5, 5, '#b9c0c6')}${R(18, 26, 1.8, 40, '#5a3f28')}${D('M19.8 27h11l-3 4 3 4h-11z', '#ffd65c')}</g>`).join(''),
  plagas: () => R(0, 0, 100, 100, '#2a2140', 0) + D('M30 92l16-42h12l16 42z', '#5b3a2c') + D('M46 50h12l3 8-5 9-4-7-5 11-4-13z', '#ff7a1f') + D('M44 48q-8-10 0-18 2 6 6 4-2-10 6-14 0 9 6 11 5-3 3-8 8 14-3 25z', '#ffb52e') + D('M80 4l-16 24h10l-8 20 22-28h-11l10-16z', '#ffe14d') + D('M0 100V62q10-16 26-12 10 4 6 14-5 5-9 0-4 12 10 20 12 6 26 16z', '#2f86c4') + LN('M2 62q10-14 24-10 7 3 5 10', '#fff', 4) + E_(8, 84, 3, 3, '#fff') + E_(18, 90, 2.4, 2.4, '#fff'),
  jarabe: () => R(0, 74, 100, 26, '#b98a55', 0) + R(24, 34, 38, 50, '#7a2f8f') + R(34, 20, 18, 16, '#5b2170') + R(31, 11, 24, 12, '#f2efe8') + R(28, 46, 30, 26, '#fff6e2') + LN('M43 50v18M34 59h18', '#7a2f8f', 6) + D('M64 62q12-10 24 0q-12 14-24 0z', '#cfd4da') + D('M67 61q9-6 18 0q-9 7-18 0z', '#7a2f8f', 0) + LN('M66 63L56 88', '#cfd4da', 5) ,
  marea: () => R(0, 62, 100, 38, '#5b2a78', 0) + D('M0 66q12-14 25 0t25 0 25 0 25 0v34h-100z', '#7b3f98') + D('M0 80q12-12 25 0t25 0 25 0 25 0v20h-100z', '#9a5bb8') + [18, 50, 82].map((x, i) => R(x - 1.5, 34 + i % 2 * 6, 3, 34, '#7a5636') + E_(x, 24 + i % 2 * 6, 12, 12, 'none', 'stroke="#fff" stroke-width="4.5"') + LN(`M${x} ${36 + i % 2 * 6}v16M${x - 7} ${44 + i % 2 * 6}h14`, '#fff', 4.5)).join('') ,
  mani: () => [10, 27, 44, 61, 78].map((x, i) => E_(x + 6, 82 + i % 2 * 5, 9, 11, ['#7b3f98', '#3f9b63', '#d8232f', '#e8812c', '#2f6fc0'][i]) + E_(x + 6, 68 + i % 2 * 5, 7, 8, SK[i % 5])).join('') + `<g transform="rotate(-6 32 34)">${R(30, 40, 3, 34, '#7a5636')}${R(8, 18, 48, 24, '#fff', 2)}${TX(32, 34, '¡BASTA!', 10, '#7b3f98')}</g><g transform="rotate(8 74 40)">${R(74, 48, 3, 28, '#7a5636')}${R(58, 30, 34, 20, '#ffd65c', 2)}${TX(75, 43, 'YA', 12, '#c21f2c')}</g>`,
  fruta: () => D('M10 62h80q-4 28-40 28t-40-28z', '#8b4a26') + D('M50 62h40q-4 28-40 28q14-8 0-28z', '#6b3519') + E_(32, 48, 15, 15, '#d8232f') + E_(27, 43, 4, 5, '#fff', 'opacity=".5"') + LN('M32 34q0-6 5-9', '#5a3f28', 2.6) + D('M36 28q9-7 13 0q-8 5-13 0z', '#4f9a53') + E_(66, 50, 14, 14, '#f2962b') + D('M42 58q6-32 30-38q3 3 1 6q-14 10-14 34z', '#ffd65c') + D('M52 62q-2-22 20-37q-10 14-9 37z', '#e0ab22') + [[80, 56], [86, 60], [76, 62]].map(([x, y]) => E_(x, y, 6, 6, '#7b3f98')).join(''),
  fango: () => R(22, 34, 44, 38, '#8a939b', 4) + R(50, 34, 16, 38, '#666f78', 4) + E_(38, 52, 11, 11, '#ffd65c') + E_(38, 52, 5, 5, '#59626b') + D('M66 42h18v8h-10v8h-8z', '#59626b') + D('M74 58q14 0 16 14q8 4 8 12v16h-98v-10q16-10 34-8q26 4 30-6q2-18 10-18z', '#6b4326') + D('M10 92q20-8 40-4t44-2', 'none', 'stroke="#8f6040" stroke-width="4" stroke-linecap="round"') + E_(84, 50, 3, 4, '#6b4326') + E_(92, 60, 4, 5, '#6b4326') + R(30, 20, 9, 15, '#59626b', 1) + E_(34, 14, 8, 5, '#cfc6c0'),
  plasma: () => R(10, 18, 80, 52, '#1f2229', 4) + R(15, 23, 70, 42, '#6fb3dc', 1) + E_(50, 45, 11, 13, SK[0]) + D('M39 44q-1-14 11-14t11 14q-4-6-11-6t-11 6z', '#7a6a60') + D('M39 49q0 12 11 12t11-12q-5 5-11 4q-6 1-11-4z', '#e9e3dc') + E_(46, 44, 2, 2, '#1c1412') + E_(54, 44, 2, 2, '#1c1412') + D('M15 23h34l-26 42h-8z', '#fff', 'opacity=".22"') + R(44, 70, 12, 8, '#1f2229') + R(30, 77, 40, 5, '#33373f', 2) + [14, 34, 54, 74].map(x => D(`M${x} 100q0-10 7-10t7 10z`, '#5a2f16')).join(''),
  reflexion: () => R(18, 18, 64, 68, '#fff', 4) + R(18, 18, 64, 17, '#d8232f', 4) + TX(50, 30, 'ABRIL', 10) + [0, 1, 2, 3, 4].map(i => R(23 + i * 11.4, 44, 9, 14, '#f0e2d6', 1) + LN(`M${25 + i * 11.4} 47l5 8M${30 + i * 11.4} 47l-5 8`, '#d8232f', 2)).join('') + TX(50, 78, 'ME QUEDO', 10, '#1d1a17'),
  perreo: () => R(16, 28, 68, 50, '#23262d', 6) + R(16, 28, 68, 10, '#d8232f', 5) + E_(33, 58, 14, 14, '#4a4f5a') + E_(33, 58, 6, 6, '#cfd5da') + E_(67, 58, 14, 14, '#4a4f5a') + E_(67, 58, 6, 6, '#cfd5da') + LN('M30 28q0-13 20-13t20 13', '#cfd5da', 4) + D('M8 20v16M8 20l8-3v14', 'none', 'stroke="#fff" stroke-width="3"') + E_(6, 37, 4, 3, '#fff') + E_(14, 32, 4, 3, '#fff') + D('M86 12v14', 'none', 'stroke="#fff" stroke-width="3"') + E_(84, 27, 4, 3, '#fff') + TX(50, 92, 'ANOTOP', 11, '#fff'),
  yosi: () => R(28, 12, 44, 76, '#1f2229', 7) + R(32, 19, 36, 60, '#f7a7b9', 2) + D('M50 62q-16-11-14-22q3-9 11-5l3 4 3-4q8-4 11 5q2 11-14 22z', '#d8232f') + TX(50, 75, 'SÍ', 11, '#fff') + D('M14 34v18M14 34l9-3v16', 'none', 'stroke="#fff" stroke-width="3.4"') + E_(11, 53, 4.6, 3.6, '#fff') + E_(20, 48, 4.6, 3.6, '#fff') + D('M84 48v16', 'none', 'stroke="#fff" stroke-width="3.4"') + E_(81, 65, 4.6, 3.6, '#fff'),
  pin: () => E_(50, 52, 34, 34, '#8b6fc0') + E_(56, 56, 28, 28, '#6d52a3') + E_(50, 50, 25, 25, '#fff') + LN('M36 50q14-16 28 0M36 50q14 14 28 0', '#2b1d1a', 3) + E_(50, 50, 5, 5, '#2b1d1a') + LN('M30 70L70 30', '#d8232f', 7),
  cordon: () => R(14, 30, 9, 58, '#8a939b', 3) + R(77, 30, 9, 58, '#8a939b', 3) + E_(18.5, 28, 7, 7, '#d4a72c') + E_(81.5, 28, 7, 7, '#d4a72c') + D('M20 38q30 34 60 0v9q-30 34-60 0z', '#d8232f') + D('M20 56q30 34 60 0v9q-30 34-60 0z', '#fff') + D('M44 54h5v-5h5v5h5v5h-5v5h-5v-5h-5z', '#fff') + R(8, 86, 21, 6, '#59626b', 3) + R(71, 86, 21, 6, '#59626b', 3),
  rotonda: () => E_(50, 72, 46, 22, '#6b7078') + E_(50, 70, 30, 14, '#6fae57') + E_(50, 69, 30, 13, '#86c56c') + R(42, 58, 16, 9, '#c9ccd0', 1) + D('M50 14q22 6 8 22q-12 8 4 24h-24q14-14 2-24q-10-16 10-22z', '#d4632c') + D('M50 14q22 6 8 22q-12 8 4 24h-10q6-14-3-24q-6-12 1-22z', '#a3441a') + E_(48, 33, 5, 7, '#efc766') + LN('M10 74h7M83 74h7M48 90h7', '#fff', 2.4),
  aeropuerto: () => D('M0 62h100v38h-100z', '#a5ab9c') + D('M42 62h16l22 38h-60z', '#59626b') + LN('M50 66v5M50 77v7M50 91v7', '#fff', 2.6) + R(8, 44, 46, 18, '#e9eef0', 2) + D('M8 44q23-14 46 0z', '#7e98a8') + [12, 21, 30, 39].map(x => R(x, 49, 6, 7, '#7fb8d6', 1)).join('') + R(70, 28, 7, 34, '#d5dadd') + D('M64 18h19l-3 11h-13z', '#7e98a8') + E_(22, 80, 8, 6, '#c6a15c') + LN('M16 78q6 5 12 0M18 84q5-5 9-1', '#96763c', 1.4) + E_(86, 86, 6, 4.5, '#c6a15c'),
  decimo: () => `<g transform="rotate(-9 50 50)">${R(8, 26, 84, 48, '#f3dfa8', 2)}${R(12, 30, 34, 40, '#2c6e6a', 1)}${D('M29 34l5 11 11 1-8 8 3 11-11-6-11 6 3-11-8-8 11-1z', '#ffd65c')}${TX(68, 45, '29116', 12, '#c21f2c')}${LN('M52 53h34M52 59h34M52 65h22', '#a08a55', 1.6)}</g>`,
  hemeroteca: () => [0, 1, 2].map(i => R(16 + i * 3, 74 - i * 9, 66, 9, ['#e8dfc9', '#f6f1e4', '#d9ceb2'][i], 1) + LN(`M${22 + i * 3} ${78.5 - i * 9}h40`, '#8d8473', 1.4)).join('') + `<g transform="translate(0 -14) scale(.86) translate(8 2)">${NP('YO NUNCA')}</g>` + E_(68, 62, 14, 14, '#cfeaf5', 'opacity=".75" stroke="#2b2d33" stroke-width="4"') + LN('M78 73l12 14', '#2b2d33', 6),
  consultas: () => R(20, 54, 60, 34, '#8b4a26', 2) + R(50, 54, 30, 34, '#6b3519', 2) + R(14, 48, 72, 8, '#a8693a', 2) + D('M34 48v-20q0-14 16-14t16 14v20z', '#c21f2c') + D('M50 14q16 0 16 14v20h-10v-20q0-10-6-14z', '#8f1424') + D('M36 16l3-9 6 5 5-7 5 7 6-5 3 9z', '#ffd65c') + R(44, 40, 12, 9, '#fff', 1) + E_(26, 45, 3.5, 4, '#fff') + E_(74, 45, 3.5, 4, '#fff'),
  debate: () => R(0, 74, 100, 26, '#2f5f9e', 0) + [['#d8232f', 8], ['#2f6fc0', 30], ['#4f9a53', 52], ['#2f9d8a', 74]].map(([c, x], i) => R(x, 56, 18, 32, c, 2) + R(x + 11, 56, 7, 32, '#0002', 2) + E_(x + 9, 44, 8, 9, SK[i]) + D(`M${x + 5} 48q4 ${i % 2 ? 7 : 5} 8 0z`, '#5e1420')).join('') + D('M20 6h26v15h-17l-6 7v-7h-3z', '#fff') + TX(33, 17, '¡TÚ!', 9, '#c21f2c') + D('M56 10h28v15h-3v7l-6-7h-19z', '#fff') + TX(70, 21, '¡NO, TÚ!', 7, '#2f6fc0'),
  deepfake: () => R(12, 20, 76, 54, '#1f2229', 5) + R(17, 25, 66, 44, '#3fd0a8', 1) + `<g><rect x="30" y="29" width="20" height="38" fill="${SK[0]}"/><rect x="50" y="29" width="20" height="38" fill="#cfd5da"/></g>` + E_(41, 44, 4, 4, '#fff') + E_(42, 44, 2, 2, '#111') + R(55, 40, 10, 8, '#d8232f', 1) + LN('M38 58h12', '#5e1420', 3) + LN('M52 58h14M55 55v6M59 55v6M63 55v6', '#444', 1.6) + D('M44 76l14 8-14 8z', '#fff') + R(32, 74, 36, 3, '#1f2229'),
  registro: () => D('M12 88v-48l38-20 38 20v48z', '#e9dcc3') + D('M50 20l38 20v48h-22v-56z', '#cdbd9d') + R(41, 58, 18, 30, '#5a2f16', 1) + R(20, 46, 12, 13, '#7fb8d6', 1) + R(68, 46, 12, 13, '#7fb8d6', 1) + `<g transform="rotate(-9 50 66)">${R(-6, 61, 112, 10, '#ffd65c', 0)}${TX(50, 69.5, 'NO PASAR · NO PASAR', 8, '#1f2229')}</g>` + R(26, 78, 20, 14, '#b5733c', 1) + R(30, 74, 12, 5, '#fff'),
  mocion: () => D('M8 84a42 42 0 0 1 84 0z', '#a3131f') + [30, 22, 14].map((r, i) => D(`M${50 - r} 84a${r} ${r} 0 0 1 ${2 * r} 0`, 'none', `stroke="${['#e0606b', '#f0908a', '#ffd0c4'][i]}" stroke-width="4" stroke-dasharray="5 2.5"`)).join('') + E_(50, 82, 6, 6, '#ffd65c') + `<g transform="rotate(-20 56 34)">${R(50, 34, 6, 34, '#a8693a', 2)}${R(36, 18, 34, 18, '#8b4a26', 3)}${R(41, 18, 3, 18, '#d4a72c')}${R(62, 18, 3, 18, '#d4a72c')}</g>`,
  transfuga: () => R(0, 76, 100, 24, '#b98a55', 0) + R(4, 34, 22, 42, '#d8232f', 1) + R(74, 34, 22, 42, '#2f6fc0', 1) + E_(50, 34, 9, 10, SK[0]) + D('M41 33q0-12 9-12t9 12q-4-5-9-5t-9 5z', '#3a2a22') + D('M38 46h24l4 20h-32z', '#59626b') + LN('M42 64l-8 14M56 64l10 12', '#33373f', 7) + LN('M60 50l12 6', '#59626b', 6) + R(68, 54, 14, 11, '#6b3a22', 1) + LN('M34 50l-10 4M30 60l-8 2', '#fff', 2.4),
  anticipadas: () => R(18, 42, 64, 44, '#dff0f7', 3, 'stroke="#8fb0c0" stroke-width="2.5"') + R(36, 39, 28, 5, '#4b5963', 1) + `<g transform="rotate(7 50 30)">${R(38, 12, 24, 30, '#fff', 1)}${TX(50, 31, '29N', 9, '#c21f2c')}</g>` + [[26, 70, -8, '#fff'], [44, 73, 5, '#f3d6a0'], [58, 69, -4, '#fff'], [34, 60, 12, '#f3d6a0']].map(([x, y, r, c]) => `<rect x="${x}" y="${y}" width="17" height="11" fill="${c}" stroke="#c9bfae" transform="rotate(${r} ${x} ${y})"/>`).join('') + R(74, 42, 8, 44, '#8fb0c0', 2, 'opacity=".5"'),
  decreto: () => `<g transform="rotate(-5 50 50)">${R(20, 12, 60, 74, '#fbf3dc', 2)}${R(20, 12, 60, 9, '#c21f2c', 2)}${TX(50, 36, 'DECRETO', 9, '#1d1a17')}${LN('M28 44h44M28 51h44M28 58h30', '#9a927f', 2)}${E_(64, 71, 10, 10, '#c21f2c')}${E_(64, 71, 6.5, 6.5, '#e0606b')}${LN('M28 74q6-9 10 0t10-3', '#28407a', 2)}</g>`,
  sobre: () => `<g transform="rotate(-8 50 52)">${R(14, 30, 72, 46, '#e3c792', 3)}${D('M14 31l36 27 36-27z', '#cfae72')}${R(30, 18, 40, 26, '#8fc79b', 1)}${E_(50, 31, 8, 8, '#5c9c6b')}${D('M14 40l36 22 36-22v33q0 3-3 3h-66q-3 0-3-3z', '#edd6a8')}</g>`
};
const scene = (id, s) => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${R(0, 0, 100, 100, { D: '#2f6396', I: '#a03a3c', N: '#a9781f' }[s], 0)}${R(0, 0, 100, 100, 'url(#pbg)', 0)}${E_(50, 90, 40, 7, '#000', 'opacity=".22"')}${SCN[id]()}${R(0, 0, 100, 100, 'url(#pvg)', 0)}</svg>`;
const artc = {};
/* personalización: CUS[id] = { n: nombre, i: imagen en data URI }. Vive solo en el navegador de quien juega */
let CUS = {};
let PXON = true; /* true: pixel art · false: látex */
const pimg = (d, k = '') => `<image ${k} href="data:image/png;base64,${d}" width="100" height="100" preserveAspectRatio="none" style="image-rendering:pixelated"/>`;
/* retratos ilustrados: la cabeza roza el borde, así que se recortan por abajo y nunca por arriba */
const topd = id => PORT.includes(id) || ['ione', 'rosca', 'silvan', 'bean', 'ruis', 'toni', 'conseguiras', 'alfonsi', 'alan', 'gamberro', 'copas', 'wsf', 'gayarda'].includes(id) ? 'xMidYMin' : 'xMidYMid';
const pixel = id => `<svg viewBox="0 0 100 100" preserveAspectRatio="${topd(id)} slice" aria-hidden="true">${pimg(PIXBG[(C[id] || HERO[id]).s], 'class="pbgi"')}${pimg(PIX[id])}</svg>`;
const drawn = id => PXON && PIX[id] ? pixel(id) : latex(id);
/* retratos ilustrados aportados aparte: img/<id>.webp con fondo transparente */
const PORT = ['b_miras', 'b_azcon', 'b_llorca', 'b_prohens', 'b_chivite', 'b_guardiola', 'b_montero', 'b_buruaga', 'b_oscar', 'b_alegria', 'b_barbon', 'b_manueco', 'b_rueda', 'b_morant', 'delval', 'desokupa', 'infovlogger', 'iker', 'tamayazo', 'votos', 'sarah', 'telematico', 'diferido', 'hilillos', 'borrado', 'almeida', 'aguirre', 'casado', 'meloni', 'petro', 'cayetana', 'semper', 'millan', 'figaredo', 'henar', 'escanes', 'hernand', 'gata', 'galeote', 'herradura', 'marhuelga', 'barullo', 'ferretero', 'escolapio', 'gimienez', 'cba', 'razonada', 'okdiablo', 'copla', 'toro', 'eda', 'yados', 'lopais', 'sexter', 'diarreo', 'sera', 'launa', 'pubico', 'santos', 'peugeot', 'mariano', 'canas', 'mariscal', 'pedro', 'tabernero', 'rojas', 'trum', 'motosierra', 'inmaduro', 'lulo', 'ardilla', 'sefuerte', 'montaraz', 'rufete', 'oscangutan', 'balos', 'loldo', 'colada', 'patxi', 'paje', 'gestora', 'maletero', 'yoli', 'bisagra', 'broncasi', 'petardos', 'titan', 'juanma', 'bigotes', 'tallado', 'blanque', 'indalecio', 'losgritos', 'aquiles', 'cuesta', 'rayos', 'tezanillos', 'comisario', 'fokas', 'hbtu', 'escalera', 'felipe360', 'paquito', 'becario', 'juez', 'concejal', 'funcionario', 'cunado', 'todologo', 'cm', 'andorra', 'corresponsal', 'informativos', 'jinete', 'pancarta', 'interventor', 'meme', 'rotonda', 'aeropuerto', 'gurtel', 'reconquista', 'fruta', 'plasma', 'perreo', 'pin', 'mani', 'fango', 'reflexion', 'kitchen', 'eres', 'cordon', 'fontanera', 'decimo', 'hemeroteca', 'yosi', 'registro', 'mocion', 'consultas', 'debate', 'deepfake', 'decreto', 'sobre', 'transfuga', 'anticipadas', 'calvo', 'simon', 'errejon', 'illa', 'labordeta', 'echenique', 'pol', 'sidi', 'botella', 'tejero', 'villacis', 'buxade', 'jarabe', 'marea', 'plagas', 'ione', 'wsf', 'rosca', 'gamberro', 'ruis', 'toni', 'silvan', 'bean', 'gayarda', 'copas', 'alan', 'conseguiras', 'alfonsi'];
const latex = id => {
  if (PORT.includes(id)) return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${R(0, 0, 100, 100, { D: '#2f6396', I: '#a03a3c', N: '#a9781f' }[(C[id] || HERO[id]).s], 0)}${R(0, 0, 100, 100, 'url(#pbg)', 0)}<image href="img/${id}.webp" width="100" height="100"/></svg>`; const s = (C[id] || HERO[id]).s; return PUP[id] ? puppet(id, s) : artc[id] || (artc[id] = scene(id, s)); };
/* los rivales de la campaña: con la cara de su carta, con la suya o, mientras no la haya, una silueta */
const silueta = s => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${pimg(PIXBG[s], 'class="pbgi"')}<g fill="#1b1418"><ellipse cx="50" cy="42" rx="19" ry="24"/><path d="M10 100c0-24 16-33 40-33s40 9 40 33z"/></g><text x="50" y="53" text-anchor="middle" font-size="32" font-weight="900" fill="#fff6e3">?</text></svg>`;
const cara = id => HERO[id]?.im || id;
const art = i => { const id = cara(i); return HERO[id]?.ba && !PORT.includes(id) ? silueta(HERO[id].s) : dibuja(id); };
const dibuja = id => CUS[id]?.i ? `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="${CUS[id].i}" width="100" height="100" preserveAspectRatio="xMidYMid slice"/></svg>` : drawn(id);

/* rey de baraja, inventado: corona, barba rizada y manto. No representa a nadie */
const REY = () => { const curl = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`; return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
<path d="M6 100q2-34 30-38h28q28 4 30 38z" fill="#a3182b"/><path d="M6 100q2-34 30-38l14 38zM94 100q-2-34-30-38l-14 38z" fill="#7c1020"/><path d="M36 61q14 10 28 0l8 5q-6 16-22 18q-16-2-22-18z" fill="#fff6e3"/>${[[34, 68], [42, 74], [50, 77], [58, 74], [66, 68]].map(([x, y]) => `<path d="M${x} ${y}l1.800 4h-3.600z" fill="#2a1512"/>`).join('')}<circle cx="50" cy="88" r="5" fill="#f6b72e" stroke="#8a5a0a" stroke-width="1.200"/>
${[[27, 38], [25, 46], [27, 54], [31, 60], [73, 38], [75, 46], [73, 54], [69, 60]].map(([x, y]) => curl(x, y, 6, '#8a5a2c')).join('')}
<path d="M31 34q0-10 19-10t19 10v16q0 18-19 20q-19-2-19-20z" fill="#eab48c"/><path d="M31 48q2 5 8 4q11-5 22 0q6 1 8-4q3 22-19 27q-22-5-19-27z" fill="#8a5a2c"/>${[[34, 60], [39, 67], [46, 72], [54, 72], [61, 67], [66, 60]].map(([x, y]) => curl(x, y, 4.500, '#9c6a36')).join('')}
<path d="M37 53q6-6 13-2q7-4 13 2q-6 3-13 1q-7 2-13-1z" fill="#6f4520"/><path d="M44 58q6 4 12 0q-1 5-6 5t-6-5z" fill="#7a1020"/><path d="M47 38q-2 9-1 11q4 3 8 0q1-2-1-11z" fill="#d6956c"/>
<circle cx="41" cy="41" r="4" fill="#fff"/><circle cx="59" cy="41" r="4" fill="#fff"/><circle cx="42" cy="41.500" r="1.900" fill="#2a1512"/><circle cx="58" cy="41.500" r="1.900" fill="#2a1512"/><path d="M35 35q6-4 11 0M54 35q5-4 11 0" stroke="#6f4520" stroke-width="2.600" fill="none" stroke-linecap="round"/>
<path d="M27 29L23 9l12 9 7-13 8 11 8-11 7 13 12-9-4 20q-23-7-46 0z" fill="#f6b72e" stroke="#8a5a0a" stroke-width="1.300" stroke-linejoin="round"/><path d="M27 29q23-7 46 0v4q-23-7-46 0z" fill="#d6951a"/>${[[23, 8, '#2470c2'], [42, 5, '#d62f3e'], [58, 5, '#d62f3e'], [77, 8, '#2470c2']].map(([x, y, c]) => curl(x, y, 2.600, c)).join('')}<path d="M50 19l3 4-3 4-3-4z" fill="#0f7c80"/></svg>`.replace(/(\d\.\d)00/g, '$1'); };
/* el mismo retrato con el fondo de otro bando (Chaquetero) o partido */
const FONDO = { D: '#2f6396', I: '#a03a3c', N: '#a9781f', pV: '#2f6b2a', pR: '#a03a78', pM: '#7d55ab' };
/* en la ficha grande, los objetos salen enteros: el fondo se alarga a los lados */
const OBJ = ['tamayazo', 'votos', 'telematico', 'diferido', 'hilillos', 'borrado', 'cba', 'razonada', 'okdiablo', 'copla', 'toro', 'eda', 'lopais', 'sexter', 'diarreo', 'sera', 'launa', 'pubico', 'peugeot'];
const entera = h => h.replace(/xMidYMi[nd] slice/, 'xMidYMid meet').replace('<svg ', '<svg overflow="visible" ').replace(/(class="pbgi"[^>]*?) width="100" height="100"/, '$1 x="-50" y="-50" width="200" height="200"').replace(/<rect x="0" y="0" width="100" height="100"/g, '<rect x="-50" y="-50" width="200" height="200"');
const artS = (id, s) => { const h = art(id), o = (C[id] || HERO[id]).s; return !s || s === o ? h : h.replace(PIXBG[o], () => PIXBG[s]).replace(FONDO[o], FONDO[s]); };
