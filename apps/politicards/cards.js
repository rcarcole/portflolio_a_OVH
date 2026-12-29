/* PolitiCards · cartas, líderes, portadas y enchufes.
   x: texto de reglas · q: lo que suelta la marioneta · r: lo que pasó de verdad */
/* ===== Derecha ===== */
card('aquiles', 'Víctor Aquiles', 'D', 'Influencer', 1, 2, 1, 'Vía urgente.', { di: 1, t2: 'Medio' });
card('ardilla', 'Alviso Fiestas', 'D', 'Político', 2, 3, 3, 'Último escándalo: inflige 1 de daño a todos los esbirros.', { dr: S => all(S).forEach(m => hit(S, ref(m), 1)), r: 'La formación Se Acabó La Fiesta logró un 1,64 % el 29N y se quedó sin escaños.' });
card('hbtu', 'Un Tío Blanco Etcétera', 'D', 'Influencer', 2, 1, 5, 'Bloquear.', { bl: 1 });
card('blanque', 'Javi Blanque', 'D', 'Medio', 2, 2, 2, 'Primera medida: inflige 1 de daño a un enemigo.', { tg: 'E', bc: (S, p, m, g) => hit(S, g, 1) });
card('wsf', 'Wall Street Fighter', 'D', 'Influencer', 2, 2, 2, 'Último escándalo: roba una carta.', { dr: (S, p) => draw(S, p), v: 1.5 });
card('rayos', 'Juan Rayos', 'D', 'Tertuliano', 3, 2, 4, 'Primera medida: roba una carta. La próxima carta que juegues este turno cuesta 2 menos.', { bc: (S, p) => { S.p[p].disc = 2; draw(S, p); } });
card('rosca', 'Ana Rosca', 'D', 'Medio', 3, 3, 3, 'Primera medida: censura a un esbirro.', { tg: 'm', bc: (S, p, m, g) => silence(S, mOf(S, g)) });
card('tallado', 'Miguel Tallado', 'D', 'Político', 3, 3, 2, 'Primera medida: inflige 2 de daño a un esbirro enemigo.', { tg: 'e', bc: (S, p, m, g) => hit(S, g, 2) });
card('titan', 'Iván Espinoso', 'D', 'Político', 3, 4, 5, 'Primera medida: inflige 2 de daño a tu líder.', { bc: (S, p) => hit(S, 'h' + p, 2), r: 'Nox llegó a las elecciones de Castilla y León de marzo entre purgas internas de miembros destacados.' });
card('petardos', 'Pablo Petardos', 'D', 'Medio', 4, 3, 6, 'Al final de tu turno, inflige 1 de daño a un enemigo aleatorio.', { end: (S, p) => hit(S, rfoe(S, p, 1), 1), v: 2 });
card('gamberro', 'Robert Gamberro', 'D', 'Tertuliano', 4, 3, 6, 'Bloquear.', { bl: 1 });
card('sefuerte', 'Luis Barcenillas', 'D', 'Político', 3, 5, 5, 'Corrupción. Último escándalo: tu rival roba una carta.', { cor: 1, dr: (S, p) => draw(S, 1 - p), v: -1.5, r: 'El extesorero del PAPE Luis Bárcenas fue condenado por el caso Gürtel. El SMS de Rajoy decía: «Luis, sé fuerte».' });
card('juanma', 'Juanma Morenazo', 'D', 'Político', 5, 5, 5, 'Primera medida: si tienes otro esbirro en la mesa, obtiene +2/+2.', { bc: (S, p, m) => { if (S.p[p].board.length > 1) buff(S, m, 2, 2); }, r: 'El 17M el PAPE andaluz ganó con 53 escaños, a dos de la absoluta, y acabó pactando con Nox en julio.' });
card('bigotes', 'José Mari Aznarín', 'D', 'Político', 4, 3, 3, 'Bloquear. Primera medida: otorga +1/+1 a tus demás esbirros.', { bl: 1, bc: (S, p, m) => S.p[p].board.forEach(o => o !== m && buff(S, o, 1, 1)) });
card('motosierra', 'Javier Mileón', 'D', 'Internacional', 6, 5, 6, 'Primera medida: inflige 2 de daño a todos los demás esbirros.', { t2: 'Político', bc: (S, p, m) => all(S).forEach(o => o !== m && hit(S, ref(o), 2)) });
card('trum', 'Ronald Trúm', 'D', 'Internacional', 8, 7, 7, 'Bloquear. Primera medida: las cartas en la mano de tu rival cuestan 1 más. Destruye a todos los InMaduro enemigos.', { t2: 'Político', bl: 1, v: 1, bc: (S, p) => { S.p[1 - p].hand.forEach(h => { h.mod = (h.mod || 0) + 1; }); foe(S, p).filter(m => m.id === 'inmaduro').forEach(m => ev(S, { t: 'raid', u: m.u })); foe(S, p).filter(m => m.id === 'inmaduro').forEach(m => { m.sil = 1; kill(m); }); }, r: 'En enero de 2026 Estados Unidos capturó a Nicolás Maduro en Venezuela.' });
card('gurtel', 'Caso Gürtel', 'D', 'Caso', 4, 0, 0, 'Destruye a un esbirro enemigo con 4 de Ataque o menos.', { tg: 'e', tf: m => m.a <= 4, fn: (S, p, g) => { ev(S, { t: 'doom', u: +g.slice(1) }); kill(mOf(S, g)); } });
card('reconquista', 'La Reconquista', 'D', 'Evento', 3, 0, 0, 'Invoca tres Jinetes 1/1 con Vía urgente.', { ok: (S, p) => S.p[p].board.length < MAXB, fn: (S, p) => { for (let i = 0; i < 3; i++) summon(S, p, 'jinete'); } });
card('fruta', 'Me gusta la fruta', 'D', 'Evento', 2, 0, 0, 'Inflige 3 de daño a un esbirro.', { tg: 'm', fn: (S, p, g) => hit(S, g, 3) });
card('plasma', 'Rueda de prensa en plasma', 'D', 'Evento', 2, 0, 0, 'Tu líder es Inmune hasta tu próximo turno. Otorga +2 de Apoyo a tus esbirros.', { fn: (S, p) => { S.p[p].imm = 1; S.p[p].board.forEach(m => buff(S, m, 0, 2)); } });
card('perreo', 'Perreo institucional', 'D', 'Evento', 2, 0, 0, 'Otorga +2/+2 a un esbirro aliado.', { tg: 'a', fn: (S, p, g) => buff(S, mOf(S, g), 2, 2), r: 'Tras el «Anotop At», las redes convirtieron a Feijóo en reguetonero con IA y el PAPE adoptó el meme en sus perfiles.' });
card('pin', 'Pin parental', 'D', 'Evento', 1, 0, 0, 'Censura a un esbirro. Después, pierde 1 de Ataque.', { tg: 'm', fn: (S, p, g) => { const m = mOf(S, g); silence(S, m); buff(S, m, -1, 0); } });
card('kitchen', 'Caso Cocina', 'D', 'Caso', 2, 0, 0, 'Añade a tu mano copias de 2 cartas aleatorias de la mano de tu rival, salvo La fontanera y Caso Cocina.', { ok: (S, p) => spyable(S, p).length > 0, fn: spy, r: 'El caso Kitchen investigó un operativo policial para espiar a Bárcenas con el PAPE en el Gobierno.' });

/* ===== Izquierda ===== */
card('oscangutan', 'Oscangután', 'I', 'Político', 1, 2, 1, 'Vía urgente.', { di: 1 });
card('loldo', 'Loldo', 'I', 'Político', 2, 3, 3, 'Corrupción. Último escándalo: inflige 1 de daño a todos los esbirros.', { cor: 1, dr: S => all(S).forEach(m => hit(S, ref(m), 1)), r: 'El Supremo condenó en junio de 2026 a Koldo García a 19 años y 8 meses por el caso mascarillas.' });
card('ruis', 'Xavier Ruis', 'I', 'Medio', 2, 1, 5, 'Bloquear.', { bl: 1 });
card('toni', 'Toni el Maestro', 'I', 'Tertuliano', 2, 2, 2, 'Primera medida: inflige 1 de daño a un enemigo.', { tg: 'E', bc: (S, p, m, g) => hit(S, g, 1) });
card('rufete', 'Gabriel Rufete', 'I', 'Político', 2, 2, 2, 'Último escándalo: roba una carta.', { dr: (S, p) => draw(S, p), v: 1.5, r: 'Los carteles de Rufián desaparecían de las farolas y se revendían en Wallapop por hasta 200 euros. ERC sacó 11 escaños.' });
card('colada', 'Ada Colada', 'I', 'Político', 3, 3, 4, 'Primera medida: roba una carta. La próxima carta que juegues este turno cuesta 2 menos.', { bc: (S, p) => { S.p[p].disc = 2; draw(S, p); }, r: 'El Frente Amplio de Ada Colau obtuvo 10 escaños el 29N, por detrás de ERC.' });
card('silvan', 'Silvan Hincha', 'I', 'Medio', 3, 3, 3, 'Primera medida: censura a un esbirro.', { tg: 'm', bc: (S, p, m, g) => silence(S, mOf(S, g)) });
card('patxi', 'Patxi Lopazo', 'I', 'Político', 3, 3, 2, 'Primera medida: inflige 2 de daño a un esbirro enemigo.', { tg: 'e', bc: (S, p, m, g) => hit(S, g, 2) });
card('paje', 'Emiliano Paje', 'I', 'Político', 3, 4, 5, 'Primera medida: inflige 2 de daño a tu líder.', { bc: (S, p) => hit(S, 'h' + p, 2), r: 'García-Page fue la voz crítica interna del PSAE durante la legislatura. En diciembre no había anunciado candidatura a la sucesión.' });
card('broncasi', 'Broncasi', 'I', 'Medio', 4, 3, 6, 'Al final de tu turno, inflige 1 de daño a un enemigo aleatorio.', { end: (S, p) => hit(S, rfoe(S, p, 1), 1), v: 2 });
card('gestora', 'Francina Armengola', 'I', 'Político', 4, 3, 6, 'Bloquear.', { bl: 1, r: 'Francina Armengol preside la gestora del PSAE desde la dimisión de Sánchez y dice ser «solo el árbitro» de la sucesión.' });
card('balos', 'José Luis Abalorios', 'I', 'Político', 3, 5, 5, 'Corrupción. Último escándalo: tu rival roba una carta.', { cor: 1, dr: (S, p) => draw(S, 1 - p), v: -1.5, r: 'El Supremo condenó al exministro José Luis Ábalos a 24 años y 3 meses el 22 de junio de 2026.' });
card('montaraz', 'Irene Montere', 'I', 'Político', 5, 4, 5, 'Primera medida: si no tienes ningún otro esbirro en la mesa, obtiene +3/+3.', { bc: (S, p, m) => { if (S.p[p].board.length === 1) buff(S, m, 3, 3); }, r: 'Pudimos fue por separado el 29N, se quedó fuera del Congreso e Irene Montero renunció.' });
card('bean', 'Zapatitos', 'I', 'Político', 4, 3, 3, 'Bloquear. Primera medida: otorga +1/+1 a tus demás esbirros.', { bl: 1, bc: (S, p, m) => S.p[p].board.forEach(o => o !== m && buff(S, o, 1, 1)) });
card('inmaduro', 'InMaduro', 'I', 'Internacional', 6, 5, 5, 'Primera medida: toma el control de un esbirro enemigo con 2 de Ataque o menos.', { t2: 'Político', tg: 'e', tf: m => m.a <= 2, bc: (S, p, m, g) => steal(S, p, g), r: 'Maduro fue capturado por Estados Unidos en enero de 2026. Cuidado con Ronald Trúm.' });
card('lulo', 'Lulo da Silba', 'I', 'Internacional', 8, 7, 7, 'Primera medida: restaura 8 de Vida a tu líder y roba una carta.', { t2: 'Político', bc: (S, p) => { heal(S, 'h' + p, 8); draw(S, p); } });
card('eres', 'EREs de Andalucía', 'I', 'Caso', 4, 0, 0, 'Destruye a un esbirro enemigo con 4 de Ataque o menos.', { tg: 'e', tf: m => m.a <= 4, fn: (S, p, g) => { ev(S, { t: 'doom', u: +g.slice(1) }); kill(mOf(S, g)); } });
card('mani', 'Manifestación', 'I', 'Evento', 5, 0, 0, 'Invoca tres Pancartas 1/2.', { ok: (S, p) => S.p[p].board.length < MAXB, fn: (S, p) => { for (let i = 0; i < 3; i++) summon(S, p, 'pancarta'); } });
card('fango', 'La máquina del fango', 'I', 'Evento', 2, 0, 0, 'Inflige 3 de daño a un esbirro.', { tg: 'm', fn: (S, p, g) => hit(S, g, 3) });
card('reflexion', 'Cinco días de reflexión', 'I', 'Evento', 2, 0, 0, 'Tu líder es Inmune hasta tu próximo turno. Otorga +2 de Apoyo a tus esbirros.', { fn: (S, p) => { S.p[p].imm = 1; S.p[p].board.forEach(m => buff(S, m, 0, 2)); }, r: 'En abril de 2024 Sánchez se tomó cinco días para pensar si seguía. Siguió. Dimitió el 30 de noviembre de 2026.' });
card('yosi', 'Yo sí te voy a votar', 'I', 'Evento', 2, 0, 0, 'Otorga +2/+2 a un esbirro aliado.', { tg: 'a', fn: (S, p, g) => buff(S, mOf(S, g), 2, 2), r: 'Un cocinero de Valencia hizo con IA la canción viral de la campaña. Sánchez la llamó «la canción de esta campaña».' });
card('cordon', 'Cordón sanitario', 'I', 'Evento', 1, 0, 0, 'Censura a un esbirro. Después, pierde 1 de Ataque.', { tg: 'm', fn: (S, p, g) => { const m = mOf(S, g); silence(S, m); buff(S, m, -1, 0); } });
card('fontanera', 'La fontanera', 'I', 'Caso', 2, 0, 0, 'Añade a tu mano copias de 2 cartas aleatorias de la mano de tu rival, salvo La fontanera y Caso Cocina.', { ok: (S, p) => spyable(S, p).length > 0, fn: spy, r: 'La UCO detuvo a la exmilitante del PSAE Leire Díez en diciembre de 2025. La causa sigue abierta.' });

/* ===== Para todos ===== */
card('rotonda', 'Rotonda con escultura', 'N', 'Evento', 1, 0, 4, 'Bloquear. No puede atacar.', { bl: 1, nk: 1, q: '4,2 millones de euros' });
card('becario', 'Becario del ministerio', 'N', 'Político', 1, 1, 3, '', { q: '¿Esto me lo convalidan?' });
card('decimo', 'Décimo de Navidad', 'N', 'Evento', 1, 0, 0, 'Roba una carta. Tienes un 25 % de probabilidad de robar 4 en su lugar.', { fn: (S, p) => { const g = rnd(4) === 0; ev(S, { t: 'fx', r: 'h' + p, x: g ? '¡El Gordo!' : 'Reintegro' }); draw(S, p, g ? 4 : 1); } });
card('hemeroteca', 'Hemeroteca', 'N', 'Medio', 1, 0, 0, 'Añade a tu mano una copia de la última maniobra que jugó tu rival. Cuesta 2 menos.', { ok: (S, p) => !!S.p[1 - p].last, fn: (S, p) => give(S, p, S.p[1 - p].last, -2) });
card('concejal', 'Concejal de Urbanismo', 'N', 'Político', 2, 2, 3, 'Corrupción. Último escándalo: añade un Sobre a tu mano.', { cor: 1, dr: (S, p) => give(S, p, 'sobre'), v: .7, q: 'Eso se recalifica' });
card('funcionario', 'Funcionaria de correos', 'N', 'Político', 2, 1, 3, 'Primera medida: devuelve a la mano de su dueño un esbirro que cueste 2 o menos.', { tg: 'm', lib: 1, tf: m => C[m.id].c <= 2, bc: (S, p, m, g) => { ev(S, { t: 'fx', r: g, x: '¡Devuelto!' }); bounce(S, g); }, q: 'Le falta la fotocopia' });
card('tezanillos', 'Tezanillos', 'I', 'Tertuliano', 2, 2, 3, 'Vía urgente. Primera medida: tu líder obtiene 5 de Vida. Al inicio de tu próximo turno, si este esbirro sigue en la mesa, tu líder recibe 5 de daño.', { di: 1, bc: (S, p, m) => { S.p[p].hp += 5; m.debt = 5; ev(S, { t: 'heal', r: 'h' + p, n: 5 }); }, r: 'El CIS del 12 de noviembre daba al PSAE un 33,3 % y al PAPE un 25,5 %. El 29N: PSAE 28,9 % y PAPE 32,5 %.' });
card('comisario', 'Comisario Villa', 'N', 'Tertuliano', 3, 3, 2, 'Primera medida: añade a tu mano una copia de una carta aleatoria de la mano de tu rival.', { bc: (S, p) => { const h = S.p[1 - p].hand; if (h.length) give(S, p, pick(h).id); } });
card('fokas', 'El Fokas', 'D', 'Influencer', 3, 2, 4, 'Al final de tu turno, obtiene +1 de Ataque.', { end: (S, p, m) => buff(S, m, 1, 0), v: 2 });
card('cunado', 'Cuñado de Nochebuena', 'N', 'Tertuliano', 3, 2, 5, 'Bloquear.', { bl: 1, q: 'Eso lo arreglo yo en dos días' });
card('bisagra', 'Aitor Estebanco', 'N', 'Político', 3, 3, 4, 'Primera medida: cada jugador roba una carta.', { bc: (S, p) => { draw(S, p); draw(S, 1 - p); } });
card('consultas', 'Ronda de consultas', 'N', 'Evento', 3, 0, 0, 'Roba 2 cartas.', { fn: (S, p) => draw(S, p, 2), r: 'Tras constituirse las Cortes el 23 de diciembre, la investidura de Feijóo se espera para enero de 2027.' });
card('debate', 'Debate a cuatro', 'N', 'Evento', 3, 0, 0, 'Inflige 2 de daño a todos los esbirros.', { fn: S => all(S).forEach(m => hit(S, ref(m), 2)), r: 'Del debate del 29N quedaron el «amiga, date cuenta» de Feijóo y Los juegos del hambre de Abascal.' });
card('maletero', 'Carles Puigdemaleta', 'N', 'Político', 4, 4, 3, 'Vía urgente. La primera vez que vaya a caer, se fuga: sigue en la mesa con 1 de Apoyo.', { di: 1, esc: 1, v: 2 });
card('paquito', 'El fantasma de Paquito', 'N', 'Tertuliano', 4, 4, 3, 'Último escándalo: vuelve a tu mano. Cuesta 1 más cada vez.', { dr: (S, p, m) => { const P = S.p[p]; P.paq = (P.paq || 0) + 1; give(S, p, 'paquito', P.paq); }, v: 2 });
card('todologo', 'Tertuliano todólogo', 'N', 'Tertuliano', 4, 3, 4, 'Primera medida: obtiene Bloquear, Vía urgente o +2/+2 (aleatorio).', { bc: (S, p, m) => { const k = rnd(3); if (k === 2) return buff(S, m, 2, 2); if (k) m.di = true; else m.bl = true; ev(S, { t: 'fx', r: ref(m), x: k ? 'Vía urgente' : 'Bloquear' }); }, q: 'De aranceles sé bastante' });
card('deepfake', 'Vídeo hecho con IA', 'N', 'Medio', 4, 0, 0, 'Transforma a un esbirro en un Meme 1/1 sin efectos.', { tg: 'm', fn: (S, p, g) => { const m = mOf(S, g); Object.assign(m, { id: 'meme', sd: 0, a: 1, h: 1, mh: 1, bl: false, di: false, sil: 0, au: 0, ad: 0, fz: 0, debt: 0, tmp: 0, log: [] }); ev(S, { t: 'fx', r: g, x: 'Meme' }); }, r: 'La campaña del 29N se llenó de vídeos con IA, incluido un anime oficial del PAPE con Feijóo de superhéroe.' });
card('registro', 'Registro en la sede', 'N', 'Caso', 4, 0, 0, 'Tu rival descarta la carta más cara de su mano. Roba una carta.', { fn: (S, p) => { const h = S.p[1 - p].hand; if (h.length) { const c = h.reduce((a, b) => C[b.id].c > C[a.id].c ? b : a); h.splice(h.indexOf(c), 1); ev(S, { t: 'fx', r: 'h' + (1 - p), x: 'Requisado: ' + C[c.id].n }); } draw(S, p); }, r: 'En mayo de 2026 la UCO entró en Ferraz. El 17 de diciembre la Fiscalía Europea practicó «medidas de investigación» en la sede de Nox, que lo llama requerimiento documental.' });
card('juez', 'Juez Estrella', 'N', 'Político', 5, 4, 5, 'Primera medida: imputa a un esbirro enemigo.', { tg: 'e', bc: (S, p, m, g) => freeze(S, mOf(S, g)), q: 'Cítenme a todo el mundo' });
card('mocion', 'Moción de censura', 'N', 'Evento', 5, 0, 0, 'Censura a todos los esbirros enemigos y les inflige 2 de daño.', { fn: (S, p) => foe(S, p).forEach(m => { silence(S, m); hit(S, ref(m), 2); }) });
card('aeropuerto', 'Aeropuerto sin aviones', 'N', 'Evento', 3, 0, 8, 'Bloquear. No puede atacar.', { bl: 1, nk: 1, q: 'Eco… eco… eco…' });
card('transfuga', 'Chaquetero', 'N', 'Evento', 7, 0, 0, 'Toma el control de un esbirro enemigo.', { tg: 'e', ok: (S, p) => S.p[p].board.length < MAXB, fn: (S, p, g) => { const m = mOf(S, g), a = HERO[S.p[p].hero].s, de = m.sd || C[m.id].s; if (de !== a) { ev(S, { t: 'chaq', u: m.u, p, de, a }); m.sd = a; } steal(S, p, g); } });
card('anticipadas', 'Elecciones anticipadas', 'N', 'Evento', 7, 0, 0, 'Destruye a todos los esbirros.', { fn: S => { ev(S, { t: 'doomall' }); all(S).forEach(kill); }, r: 'El 5 de octubre de 2026, tras perder una votación sobre vivienda, Sánchez convocó generales para el 29 de noviembre.' });
/* ===== Refuerzos de tertulia y redes ===== */
card('escalera', 'Roncha Escalera', 'D', 'Influencer', 1, 1, 2, 'Primera medida: si tienes otro Influencer en la mesa, obtiene +1 de Ataque.', { bc: (S, p, m) => { if (cnt(S, p, 'Influencer') > 1) buff(S, m, 1, 0); } });
card('gayarda', 'Toma Gayarda', 'D', 'Influencer', 3, 3, 3, 'Primera medida: inflige 1 de daño a un esbirro enemigo por cada Influencer que tengas en la mesa (este incluido).', { tg: 'e', bc: (S, p, m, g) => hit(S, g, cnt(S, p, 'Influencer')) });
card('indalecio', 'Edu Indalecio', 'D', 'Tertuliano', 2, 2, 3, 'Primera medida: si tienes otro Tertuliano en la mesa, roba una carta.', { bc: (S, p) => { if (cnt(S, p, 'Tertuliano') > 1) draw(S, p); } });
card('losgritos', 'Federico Losdemonios', 'D', 'Tertuliano', 4, 3, 4, 'Primera medida: inflige 1 de daño a todos los esbirros enemigos.', { bc: (S, p) => foe(S, p).forEach(m => hit(S, ref(m), 1)) });
card('cuesta', 'Carlitos Cuestarriba', 'D', 'Tertuliano', 3, 3, 3, 'Último escándalo: inflige 1 de daño a un enemigo aleatorio.', { dr: (S, p) => { const t = rfoe(S, p, 1); if (t) hit(S, t, 1); }, v: .6 });
card('copas', 'Alex el Copas', 'I', 'Influencer', 1, 1, 2, 'Primera medida: si tienes otro Influencer en la mesa, obtiene +1 de Ataque.', { bc: (S, p, m) => { if (cnt(S, p, 'Influencer') > 1) buff(S, m, 1, 0); } });
card('felipe360', 'Felipex360', 'I', 'Influencer', 3, 3, 3, 'Primera medida: inflige 1 de daño a un esbirro enemigo por cada Influencer que tengas en la mesa (este incluido).', { tg: 'e', bc: (S, p, m, g) => hit(S, g, cnt(S, p, 'Influencer')) });
card('alan', 'Alan Barrizal', 'I', 'Tertuliano', 2, 2, 3, 'Primera medida: si tienes otro Tertuliano en la mesa, roba una carta.', { t2: 'Influencer', bc: (S, p) => { if (cnt(S, p, 'Tertuliano') > 1) draw(S, p); } });
card('conseguiras', 'Cristine Conseguirás', 'I', 'Tertuliano', 4, 3, 4, 'Primera medida: inflige 1 de daño a todos los esbirros enemigos.', { bc: (S, p) => foe(S, p).forEach(m => hit(S, ref(m), 1)) });
card('alfonsi', 'Alfonsi lo Alza', 'I', 'Tertuliano', 3, 3, 3, 'Último escándalo: inflige 1 de daño a un enemigo aleatorio.', { dr: (S, p) => { const t = rfoe(S, p, 1); if (t) hit(S, t, 1); }, v: .6 });
card('cm', 'Community manager', 'N', 'Influencer', 2, 2, 2, 'Primera medida: roba una carta.', { bc: (S, p) => draw(S, p), q: 'Perdón, cuenta equivocada' });
card('andorra', 'Streamer de Andorra', 'N', 'Influencer', 4, 4, 4, 'Primera medida: añade un Sobre a tu mano.', { bc: (S, p) => give(S, p, 'sobre'), q: 'Me vine por la montaña' });
card('corresponsal', 'Corresponsal bajo la lluvia', 'N', 'Medio', 2, 2, 3, 'Primera medida: roba una carta.', { bc: (S, p) => draw(S, p), q: 'Aquí, como ven, llueve' });
card('informativos', 'Director de informativos', 'N', 'Medio', 4, 4, 5, 'Primera medida: añade a tu mano una maniobra aleatoria de tu bando.', { bc: (S, p) => give(S, p, pick(sideCards(HERO[S.p[p].hero].s).filter(i => C[i].sp))), q: 'Abrimos con lo nuestro' });
/* ===== Fichajes: solo entran en el mazo base de su líder (ver SWAP) ===== */
card('calvo', 'Carmen Calvario', 'I', 'Político', 3, 3, 4, 'Primera medida: cada jugador añade un Sobre a su mano.', { nw: 1, bc: (S, p) => { give(S, p, 'sobre'); give(S, 1 - p, 'sobre'); } });
card('simon', 'Fernando Sermón', 'I', 'Medio', 3, 3, 4, 'Primera medida: restaura 3 de Vida a tu líder y 1 de Apoyo a tus demás esbirros.', { nw: 1, bc: (S, p, m) => { heal(S, 'h' + p, 3); S.p[p].board.forEach(o => o !== m && heal(S, ref(o), 1)); } });
card('illa', 'Salvador Silla', 'I', 'Político', 4, 2, 5, 'Bloquear. Al final de tu turno, obtiene +1 de Apoyo.', { nw: 1, bl: 1, end: (S, p, m) => buff(S, m, 0, 1), v: 1 });
card('errejon', 'Íñigo Milhouse', 'I', 'Político', 3, 2, 3, 'Primera medida: otorga +1/+1 a otros 2 esbirros aliados aleatorios.', { nw: 1, bc: (S, p, m) => shuffle(S.p[p].board.filter(o => o !== m)).slice(0, 2).forEach(o => buff(S, o, 1, 1)) });
card('sidi', 'Tesh Cedé', 'I', 'Político', 2, 2, 3, 'Primera medida: si tu rival tiene más esbirros que tú en la mesa, obtiene +1/+2.', { nw: 1, bc: (S, p, m) => { if (foe(S, p).length > S.p[p].board.length) buff(S, m, 1, 2); } });
card('pol', 'Pol Cuellicorto', 'I', 'Influencer', 2, 2, 3, 'Primera medida: si tienes otro Influencer en la mesa, roba una carta.', { nw: 1, bc: (S, p) => { if (cnt(S, p, 'Influencer') > 1) draw(S, p); } });
card('echenique', 'Pablo Echapique', 'I', 'Político', 3, 3, 4, 'Primera medida: roba una carta. Al final de tu turno, inflige 1 de daño al líder enemigo.', { nw: 1, bc: (S, p) => draw(S, p), end: (S, p) => hit(S, 'h' + (1 - p), 1), v: 1.5 });
card('labordeta', 'José Antonio Mochileta', 'I', 'Político', 4, 3, 4, 'Primera medida: devuelve a la mano de su dueño un esbirro que cueste 3 o menos.', { nw: 1, tg: 'm', lib: 1, tf: m => C[m.id].c <= 3, bc: (S, p, m, g) => { ev(S, { t: 'fx', r: g, x: '¡Devuelto!' }); bounce(S, g); }, r: 'José Antonio Labordeta, cantautor y diputado de la Chunta, murió en 2010. En 2003 mandó «a la mierda» a la bancada del PAPE.' });
card('marea', 'Marea feminista', 'I', 'Evento', 3, 0, 0, 'Invoca dos Pancartas 1/2. Después, otorga +1/+1 a todas tus Pancartas de la mesa.', { nw: 1, ok: (S, p) => S.p[p].board.length < MAXB, fn: (S, p) => { summon(S, p, 'pancarta'); summon(S, p, 'pancarta'); S.p[p].board.filter(m => m.id === 'pancarta').forEach(m => buff(S, m, 1, 1)); } });
card('jarabe', 'Jarabe democrático', 'I', 'Evento', 2, 0, 0, 'Inflige 4 de daño al líder enemigo y 2 a tu líder.', { nw: 1, fn: (S, p) => { hit(S, 'h' + (1 - p), 4); hit(S, 'h' + p, 2); }, r: 'Iglesias llamó así a los escraches en 2013. En 2020, ya vicepresidente, dijo que contribuyen a la crispación.' });
card('plagas', 'Las siete plagas', 'I', 'Evento', 7, 0, 0, 'Apagón: censura a todos los esbirros. Volcán: les inflige 2 de daño. Ola: destruye a los esbirros enemigos que queden y devuelve los tuyos a tu mano.', { nw: 1, fn: (S, p) => { const l = S.live; ev(S, { t: 'plaga', k: 'apagon' }); S.live = 0; all(S).forEach(m => silence(S, m)); S.live = l; sync(S); ev(S, { t: 'plaga', k: 'volcan' }); all(S).forEach(m => hit(S, ref(m), 2)); sweep(S); ev(S, { t: 'plaga', k: 'ola' }); foe(S, p).forEach(kill); [...S.p[p].board].forEach(m => bounce(S, ref(m))); }, r: 'Entre 2020 y 2025 le tocaron, entre otras, una pandemia, el temporal Filomena, el volcán de La Palma y el gran apagón.' });
card('tejero', 'Antonio Techero', 'D', 'Político', 5, 3, 4, 'Primera medida: los esbirros enemigos no pueden atacar en su próximo turno.', { nw: 1, bc: (S, p) => foe(S, p).forEach(m => { m.fz = 2; ev(S, { t: 'fx', r: ref(m), x: '¡Quieto!' }); }), r: 'Antonio Tejero asaltó el Congreso el 23 de febrero de 1981 y fue condenado. Murió el 25 de febrero de 2026, el día en que se desclasificaron los papeles del golpe.' });
card('buxade', 'Jorge Burladé', 'D', 'Político', 4, 3, 4, 'Primera medida: invoca un Jinete 1/1 con Vía urgente.', { nw: 1, bc: (S, p) => summon(S, p, 'jinete') });
card('villacis', 'Begoña Villancicos', 'D', 'Político', 3, 2, 4, 'Primera medida: añade un Décimo de Navidad a tu mano.', { nw: 1, t2: 'Tertuliano', bc: (S, p) => give(S, p, 'decimo'), r: 'Begoña Villacís fue vicealcaldesa de Madrid con Ciudadanos, gobernando con el PAPE. En 2023 su partido se quedó fuera del Ayuntamiento y ella dejó la política.' });
card('botella', 'Ana Botellín', 'D', 'Político', 3, 3, 4, 'Primera medida: restaura 3 de Vida a tu líder y 1 de Apoyo a tus demás esbirros.', { nw: 1, bc: (S, p, m) => { heal(S, 'h' + p, 3); S.p[p].board.forEach(o => o !== m && heal(S, ref(o), 1)); } });
/* fichas */
card('decreto', 'Real Decreto', 'N', 'Evento', 2, 0, 0, 'Otorga +1/+1 a tus esbirros. Roba una carta.', { tok: 1, fn: (S, p) => { S.p[p].board.forEach(m => buff(S, m, 1, 1)); draw(S, p); } });
card('sobre', 'Sobre', 'N', 'Caso', 0, 0, 0, 'Obtienes 1 de Oro solo este turno.', { tok: 1, fn: (S, p) => { S.p[p].gold++; } });
card('jinete', 'Jinete', 'D', 'Ficha', 1, 1, 1, 'Vía urgente.', { tok: 1, di: 1 });
card('pancarta', 'Pancarta', 'I', 'Ficha', 1, 1, 2, '', { tok: 1 });
card('interventor', 'Interventor de mesa', 'N', 'Ficha', 1, 1, 2, '', { tok: 1 });
card('meme', 'Meme', 'N', 'Ficha', 1, 1, 1, '', { tok: 1 });

/* un espía no copia a otro espía: si no, se puede pagar por la misma carta sin fin */
function spyable(S, p) { return S.p[1 - p].hand.map(h => h.id).filter(i => i !== 'fontanera' && i !== 'kitchen'); }
function spy(S, p) { shuffle(spyable(S, p)).slice(0, 2).forEach(id => give(S, p, id)); }
function bounce(S, g) { const m = mOf(S, g); if (!m) return; const p = own(S, m); S.p[p].board = S.p[p].board.filter(x => x !== m); if (!C[m.id].tok) give(S, p, m.id); sync(S); }
function steal(S, p, g) { const m = mOf(S, g); if (!m || S.p[p].board.length >= MAXB) return; S.p[1 - p].board = foe(S, p).filter(x => x !== m); m.zz = 1; m.at = 0; m.fz = 0; S.p[p].board.push(m); sync(S); ev(S, { t: 'fx', r: g, x: 'Fichado' }); }
const POOL = s => Object.values(C).filter(c => !c.tok && (c.s === s || c.s === 'N')).map(c => c.id);

/* ===== Líderes ===== */
hero('pedro', 'Pedro the One', 'I', 'Cambio de opinión', 'Intercambia el Ataque y el Apoyo de un esbirro.', { th: 'Político', tg: 'm', fn: (S, p, g) => { const m = mOf(S, g), a = m.a, f = a + '/' + m.h; m.a = m.h; m.h = m.mh = a; (m.log ??= []).push({ k: 'hero', id: 'pedro', f, t: m.a + '/' + m.h }); ev(S, { t: 'fx', r: g, x: 'Donde dije digo…' }); }, nd: ['bean', 'bean', 'maletero', 'consultas', 'cunado', 'gestora', 'tezanillos'] });
hero('yoli', 'SuperYoli', 'I', 'Reducir la jornada', 'Un esbirro enemigo pierde 1 de Ataque. Restaura 1 de Vida a tu líder.', { th: 'Medio', tg: 'e', fn: (S, p, g) => { buff(S, mOf(S, g), -1, 0); heal(S, 'h' + p, 1); }, nd: ['becario', 'funcionario', 'cunado', 'juez', 'consultas', 'bisagra', 'mocion'] });
hero('ione', 'Ione Follones', 'I', 'Montar el follón', 'Inflige 1 de daño a un enemigo.', { th: 'Influencer', tg: 'E', fn: (S, p, g) => hit(S, g, 1), nd: ['alan', 'alan', 'rufete', 'bisagra', 'debate', 'todologo', 'consultas'] });
hero('tabernero', 'Pablo Chepudo', 'I', 'Ronda en la taberna', 'Roba una carta. Inflige 1 de daño a tu líder.', { th: 'Tertuliano', ok: (S, p) => S.p[p].hp > 1, fn: (S, p) => { hit(S, 'h' + p, 1); draw(S, p); }, nd: ['becario', 'concejal', 'todologo', 'cunado', 'bisagra', 'paquito'] });
hero('mariscal', 'Santi Carrascal', 'D', '¡A caballo!', 'Invoca un Jinete 1/1 con Vía urgente.', { th: 'Influencer', ok: (S, p) => S.p[p].board.length < MAXB, fn: (S, p) => summon(S, p, 'jinete'), nd: ['becario', 'paquito', 'concejal', 'consultas', 'cunado', 'paquito'] });
hero('mariano', 'Alberto Feijuá', 'D', 'Anotop At', 'Al azar: inflige 3 de daño a un esbirro enemigo aleatorio u obtienes 2 de Aforamiento. En los dos casos, robas una carta.', { th: 'Político', fn: (S, p) => { const g = rfoe(S, p); if (g && rnd(2)) hit(S, g, 3); else { S.p[p].arm += 2; ev(S, { t: 'fx', r: 'h' + p, x: '+2 Aforamiento' }); } draw(S, p); }, nd: ['juez', 'cunado', 'bisagra', 'consultas', 'todologo', 'debate', 'becario'], r: 'Feijóo dijo «Anotop At» queriendo decir «Anatomía de un farsante» en el Congreso.' });
hero('rojas', 'M. Rajón', 'D', 'Aforarse', 'Obtienes 2 de Aforamiento.', { th: 'Tertuliano', fn: (S, p) => { S.p[p].arm += 2; ev(S, { t: 'fx', r: 'h' + p, x: '+2 Aforamiento' }); }, nd: ['todologo', 'comisario', 'cunado', 'fokas', 'consultas', 'juez', 'mocion'] });
hero('canas', 'Isabel Ayusol', 'D', 'Terracita', 'Otorga +1/+1 a un esbirro aliado.', { th: 'Medio', tg: 'a', fn: (S, p, g) => buff(S, mOf(S, g), 1, 1), nd: ['becario', 'concejal', 'fokas', 'cunado', 'consultas', 'comisario', 'todologo'] });
const sideCards = s => Object.values(C).filter(c => c.s === s && !c.tok).map(c => c.id);
/* mazo recomendado: gira en torno al tipo del líder y se completa con maniobras y curva */
const SWAP = {
  yoli: { juez: 'tezanillos', oscangutan: 'sidi', loldo: 'errejon', patxi: 'labordeta', alfonsi: 'colada', cunado: 'debate' },
  ione: { ruis: 'marea', paje: 'pol', silvan: 'montaraz', gestora: 'transfuga', cm: 'hemeroteca' },
  tabernero: { becario: 'echenique', concejal: 'marea', rufete: 'pol', oscangutan: 'jarabe', silvan: 'simon', mani: 'labordeta' },
  mariscal: { becario: 'titan', concejal: 'buxade', ardilla: 'tejero', consultas: 'aeropuerto' },
  mariano: { pin: 'decimo', wsf: 'botella', hbtu: 'registro', bisagra: 'anticipadas', tallado: 'bisagra', becario: 'concejal', aquiles: 'rayos', titan: ['consultas', 'concejal'], reconquista: 'villacis' },
  rojas: { blanque: 'botella', fokas: 'mocion', rosca: 'informativos', pin: 'funcionario', reconquista: 'sefuerte', titan: 'tallado', perreo: 'bigotes' },
  canas: { ardilla: 'villacis', aquiles: 'rotonda', rayos: 'deepfake', titan: 'botella', reconquista: 'villacis' }
};
/* Pedro juega a control: aguanta, devuelve y barre la mesa */
const MAZO = { pedro: 'tezanillos oscangutan rufete rufete funcionario colada fango reflexion fontanera loldo consultas simon calvo patxi patxi balos balos paje bean bean gestora illa maletero eres mocion inmaduro lulo cordon plagas yosi' };
const autoDeck = h => {
  if (MAZO[h]) return MAZO[h].split(' '); const H = HERO[h], d = [], add = (id, n = 1) => { while (n-- && d.length < DECK && d.filter(x => x === id).length < 2) d.push(id); }, old = i => !C[i].nw, side = sideCards(H.s).filter(old);
  POOL(H.s).filter(old).filter(i => C[i].t === H.th && !C[i].sp).sort((a, b) => (C[b].s === H.s) - (C[a].s === H.s) || C[a].c - C[b].c).slice(0, 7).forEach(i => add(i, 2));
  side.filter(i => C[i].sp).forEach(i => add(i));
  side.filter(i => C[i].t === 'Internacional').forEach(i => add(i)); H.nd.slice(0, 4).forEach(i => add(i));
  const rest = side.filter(i => !C[i].sp && !d.includes(i)).sort((a, b) => C[a].c - C[b].c); for (let i = 0; i < rest.length; i += 2) add(rest[i]); rest.forEach(i => add(i));
  for (const [a, L] of Object.entries(SWAP[h] || {})) for (const b of [L].flat()) { const k = d.indexOf(a); if (k >= 0) d[k] = b; } return d;
};

/* ===== Portadas ===== */
const NEWS = {
  anotop: { n: 'Ley Anotop At', x: 'Las maniobras cuestan 1 menos.', r: 'En noviembre de 2025 Feijóo se trabó en el Congreso («Anotop… at… perdón») y el PAPE acabó usando el meme en su campaña.' },
  alquiler: { n: 'Ley de Vivienda', x: 'Los esbirros cuestan 1 más.', r: 'El 2 de octubre de 2026 el Congreso tumbó dos decretos de vivienda del Gobierno. Tres días después, Sánchez adelantó las elecciones al 29 de noviembre.' },
  apagon: { n: 'Decreto del Apagón', x: 'Los líderes no pueden usar su poder.', r: 'El 28 de abril de 2025 la España peninsular se quedó a oscuras.' },
  futbol: { n: 'Ley de Pan y Fútbol', x: 'Los líderes reciben 1 menos de daño cada vez (mínimo 1).', r: 'El verano de 2026 fue de Mundial, y de sus memes.' },
  eclipse: { n: 'Ley del Eclipse', x: 'Bloquear no tiene efecto.', r: 'El 12 de agosto de 2026 un eclipse total de Sol cruzó España.' },
  cancion: { n: 'Ley del Himno con IA', x: 'Los esbirros entran con +1 de Ataque.', r: '«Yo sí te voy a votar», la canción viral de la campaña del 29N, la hizo con IA un cocinero que vive en Valencia, a partir de una frase del PAPE contra Sánchez.' },
  hotel: { n: 'Pacto del Hotel', x: 'Los esbirros entran con +2 de Apoyo.', r: 'Feijóo y Abascal se vieron «en un hotel» el 2 de diciembre para negociar sin focos.' },
  ferraz: { n: 'Ley de Transparencia', x: 'Cada Último escándalo se activa dos veces.', r: '2026 tuvo registros, sentencias e informes contra partidos de los dos bloques.' },
  vinted: { n: 'Ley de Reventa de Carteles', x: 'Cuando cae un esbirro, restaura 1 de Vida a su líder.', r: 'En la campaña del 29N se puso de moda en TikTok llevarse de las farolas los carteles de Rufián, como si fueran pósteres de un cantante. Luego aparecían a la venta en Wallapop: uno por 40 euros, otro por 200.' },
  ciber: { n: 'Decreto del Ciberataque', x: 'Al inicio de tu turno, una carta aleatoria de tu mano se transforma en otra.', r: 'En diciembre de 2026 una oleada de ciberataques afectó, entre otros, a la Agencia Tributaria, Renfe, Aena y Redsys, la que procesa los pagos con tarjeta.' },
  loteria: { n: 'Ley del Gordo', x: 'Al inicio de tu turno, tienes un 33 % de probabilidad de robar otra carta.', r: 'El sorteo de Navidad, cada 22 de diciembre. A ti tampoco te tocó.' },
  prorroga: { n: 'Presupuestos prorrogados', x: 'El Oro máximo no aumenta.', r: 'La legislatura acabó sin aprobar unos Presupuestos nuevos.' },
  lpol: { n: 'Ley de Listas Cerradas', ty: 'Político', x: 'Los Políticos entran con +1/+1.' },
  ltert: { n: 'Ley de Tertulias', ty: 'Tertuliano', x: 'Los Tertulianos entran con +1/+1.' },
  lmed: { n: 'Ley de Medios', ty: 'Medio', x: 'Los Medios entran con +1/+1.' },
  linf: { n: 'Ley del Influencer', ty: 'Influencer', x: 'Los Influencers entran con +1/+1.' }
};
/* ===== Enchufes de campaña ===== */
const PERK = {
  donante: ['Donante anónimo', 'Tu líder empieza con 6 de Vida más.'],
  asesor: ['Asesor de cabecera', 'El poder de tu líder cuesta 1 menos.'],
  becarios: ['Bolsa de becarios', 'Empiezas con un Becario 1/3 en la mesa.'],
  jefe: ['Jefe de gabinete', 'Empiezas con una carta más.'],
  'plató': ['Cuota de pantalla', 'Empiezas con 1 de Oro extra.'],
  spin: ['Creador de relato', 'Tu primer esbirro de cada turno entra con +1 de Ataque.'],
  fuero: ['Aforado vitalicio', 'Ganas 1 de Aforamiento cada turno.']
};

/* cuánto le conviene cada ley a la IA, con lo que tiene en mano y mesa */
{ const H = (S, p, f) => S.p[p].hand.filter(h => f(C[h.id])).length, B = (S, p) => S.p[p].board.length;
  NEWS.anotop.w = (S, p) => H(S, p, c => c.sp) - 1.5; NEWS.alquiler.w = (S, p) => H(S, p, c => c.sp) - H(S, p, c => !c.sp) + B(S, p) - B(S, 1 - p); NEWS.apagon.w = () => 0;
  NEWS.futbol.w = (S, p) => (S.p[1 - p].hp - S.p[p].hp) / 8; NEWS.eclipse.w = (S, p) => S.p[1 - p].board.filter(m => m.bl).length - S.p[p].board.filter(m => m.bl).length;
  NEWS.cancion.w = NEWS.hotel.w = (S, p) => H(S, p, c => !c.sp) - 2; NEWS.ferraz.w = (S, p) => S.p[p].board.filter(m => C[m.id].dr).length - S.p[1 - p].board.filter(m => C[m.id].dr).length;
  for (const n of Object.values(NEWS)) if (n.ty) n.w = (S, p) => H(S, p, c => isT(c.id, n.ty)) * 1.3 - 1; }
/* ===== Sinergias de tipo ===== */
const SYN = {
  'Político': ['Aparato', 'Tu primer Político de cada turno cuesta 1 menos.', 'Además, entra con +1/+1.'],
  'Tertuliano': ['Tertulia', 'Al final de tu turno, inflige 1 de daño a un enemigo aleatorio.', 'Inflige 2 en su lugar.'],
  'Medio': ['Línea editorial', 'Tu primera maniobra de cada turno cuesta 2 menos.', 'Además, robas una carta al jugarla.'],
  'Influencer': ['Viral', 'Tus Influencers de la mesa tienen +1 de Ataque.', 'Además, tienen Vía urgente (pueden atacar el mismo turno en que entran).']
};
/* ===== Pistas: a quién o a qué hace guiño cada marioneta ===== */
const HINT = { calvo: 'Exvicepresidenta del dinero de nadie', simon: 'El de la rueda de prensa diaria', illa: 'President que nunca levanta la voz', errejon: 'Teórico del núcleo irradiador', sidi: 'Ingeniera informática y diputada', pol: 'Youtuber de libros y barricada', echenique: 'Físico, exdiputado y tuitero', labordeta: 'Cantautor, diputado y andarín', tejero: 'El del 23-F. No coló', buxade: 'Eurodiputado y voz de los lunes', villacis: 'Exvicealcaldesa naranja de Madrid', botella: 'Exalcaldesa del café con leche', interventor: 'Compensa a quien juega en segundo lugar', pedro: 'Expresidente que dimitió tras el 29N', yoli: 'Vicepresidenta de la reforma laboral', ione: 'Líder del partido morado', tabernero: 'Fundador morado que abrió una taberna', mariscal: 'Líder del partido verde, a caballo', mariano: 'Ganador del 29N, a las puertas de la Moncloa', rojas: 'El presidente del plasma', canas: 'La presidenta de Madrid y las terrazas',
  aquiles: 'Reportero de micrófono en ristre', ardilla: 'El eurodiputado de la ardilla', hbtu: 'Youtuber que lo dice en su propio nombre', blanque: 'Director de un digital muy combativo', wsf: 'El lobezno de la bolsa', rayos: 'Economista liberal de YouTube', rosca: 'Reina de las mañanas de la tele', tallado: 'Portavoz de los que no pasan una', titan: 'Exportavoz del partido verde', petardos: 'El de las hormigas', gamberro: 'Polemista de debate a gritos', sefuerte: 'Extesorero de los papeles', juanma: 'Barón andaluz, a dos escaños de la absoluta', bigotes: 'Expresidente del bigote', motosierra: 'Presidente argentino con motosierra', trum: 'Presidente de los aranceles', escalera: 'Youtuber de bromas a desconocidos', gayarda: 'Youtuber de entrevistas en la calle', indalecio: 'Director de digital y fijo en las tertulias', losgritos: 'La voz más afilada de la radio matinal', cuesta: 'Tertuliano de papeles en mano',
  oscangutan: 'Exministro que contestaba en redes', loldo: 'El asesor que abría puertas', ruis: 'Periodista económico, siempre con gráficos', toni: 'Periodista de hilos largos', rufete: 'Portavoz republicano muy viral', colada: 'Exalcaldesa de Barcelona', silvan: 'Presentadora de las mañanas públicas', patxi: 'Portavoz socialista y exlendakari', paje: 'Barón manchego, crítico de guardia', broncasi: 'El que pregunta cuánto dinero tienes', gestora: 'Presidenta de la gestora socialista', balos: 'Exministro de las maletas', montaraz: 'Exministra de Igualdad', bean: 'Expresidente del talante', inmaduro: 'Expresidente venezolano', lulo: 'Presidente brasileño', copas: 'Tiktoker de política', felipe360: 'Creador de reacciones', alan: 'Analista político joven de plató', conseguiras: 'Periodista y activista', alfonsi: 'Periodista azote del IBEX',
  tezanillos: 'El cocinero de las encuestas', comisario: 'El comisario que lo grababa todo', fokas: 'Streamer que madruga más que tú', bisagra: 'El partido vasco que siempre negocia', maletero: 'El que se fue en un maletero', paquito: 'El dictador que nunca sale del debate' };
/* alias de la primera versión, para que sigan valiendo los archivos y listas ya preparados */
const OLD = { mariscal: 'El Mariscal', mariano: 'Don Mariano II', rojas: 'M.Rojas', canas: 'Isa Cañas', tabernero: 'El Tabernero', bean: 'Señor Bean', bigotes: 'José Mari Bigotes', juanma: 'Juanma Bonanza', balos: 'Joselu el Balos', sefuerte: 'Luis Séfuerte', gestora: 'Francina Gestora', maletero: 'Carles del Maletero', motosierra: 'Javier Motosierra', ardilla: 'Ardilla Fiesta', titan: 'Titán Espinas', hbtu: 'HBTU' };
/* color del partido de cada líder, para los rayos de sinergia */
const PARTY = { pedro: '#ff2a36', yoli: '#ff3d9a', ione: '#a24be0', tabernero: '#a24be0', mariscal: '#5fd11f', mariano: '#1e9bff', rojas: '#1e9bff', canas: '#1e9bff' };

/* frases que dijeron de verdad, con dónde y cuándo. El tercer dato: contra quién pega más */
const LORE = {
  pedro: [['¿Qué parte del “no” no ha entendido Rajón?', 'En Twitter, enero de 2016', ['rojas', 'mariano', 'canas']], ['He decidido seguir, seguir con más fuerza si cabe.', 'La Moncloa, abril de 2024'], ['Sería un presidente del Gobierno que no dormiría por la noche.', 'Sobre gobernar con Pudimos. La Sexta, septiembre de 2019', ['tabernero', 'ione']]],
  yoli: [['Este Gobierno hace cosas chulísimas y no somos capaces de comunicarlas.', 'Cadena SER, enero de 2022'], ['Queda Gobierno de corrupción para rato.', 'Lapsus en el Senado: quería decir «de coalición». Octubre de 2025', ['mariano', 'canas', 'rojas', 'mariscal']], ['Es el mundo de los cohetes para escapar de la Tierra.', 'Sobre los ultrarricos. Madrid, septiembre de 2023']],
  ione: [['¡Qué irresponsabilidad y qué vergüenza en lo que usted se ha convertido!', 'A Pedro Sánchez. Congreso, marzo de 2025', ['pedro']], ['Si ganas 9.000 millones al año no eres empresario, eres un usurero.', 'Febrero de 2023']],
  tabernero: [['El cielo no se toma por consenso, el cielo se toma por asalto.', 'Vistalegre, octubre de 2014'], ['Cierre al salir.', 'A Espinosa de los Monteros. Congreso, mayo de 2020', ['mariscal', 'canas', 'mariano']], ['Queridos amigos de las cloacas: estamos en el Gobierno.', 'Marzo de 2020', ['rojas', 'mariano']]],
  mariscal: [['La derechita cobarde y estafadora comparte la misma agenda globalista y progre.', 'Sobre el PAPE. Vistalegre, mayo de 2024', ['mariano', 'canas', 'rojas']], ['Usted pasará, señor Sánche. Muy pronto.', 'Moción de censura, octubre de 2020', ['pedro']], ['El Gobierno de Perrosanche es el peor Gobierno en 80 años de historia.', 'Moción de censura, octubre de 2020', ['pedro', 'yoli', 'ione', 'tabernero']]],
  mariano: [['No soy presidente porque no me vendo ni vendo a los españoles.', 'Congreso, noviembre de 2023', ['pedro']], ['Anotop… at… perdón.', 'Congreso, noviembre de 2025'], ['Un millón de viviendas nuevas con más suelo y menos democracia.', 'Lapsus de campaña: quería decir «burocracia». Octubre de 2026']],
  rojas: [['Es el vecino el que elige el alcalde y es el alcalde el que quiere que sean los vecinos el alcalde.', 'Benavente, diciembre de 2015'], ['Un vaso es un vaso y un plato es un plato.', 'Sobre la nacionalidad de los catalanes. Septiembre de 2015'], ['Sería usted un pésimo presidente para los intereses generales de los españoles.', 'A Pedro Sánchez, en un debate de investidura', ['pedro']]],
  canas: [['Me gusta la fruta.', 'Asamblea de Madrid, noviembre de 2023', ['pedro']], ['En Madrid, después de un día sufriendo, nos podemos ir a una terraza a tomarnos una cerveza.', 'Mitin en Madrid, abril de 2021'], ['Madrid es España dentro de España. ¿Qué es Madrid si no es España?', 'Septiembre de 2020']]
};
