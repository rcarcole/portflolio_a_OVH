/* citas reales, con fecha y fuente. [texto, cuándo y dónde, líderes a los que va, enlace, cartas de la mesa a las que va] */
const addQ = (h, L) => LORE[h].push(...L);
addQ('pedro', [
  ['Yo no he mentido, he tenido cambios de posición política.', 'Onda Cero, junio de 2023', 0, 'https://www.esdiario.com/chismografo/medios/230619/133941/redes-trituran-sanchez-entrevista-alsina-cinico-sinverguenza.html'],
  ['Son las cinco y no he comido.', 'Al cerrar una rueda de prensa en Ferraz, junio de 2025', 0, 'https://www.ondavasca.com/pedro-sanchez-vuelve-a-huir-hacia-adelante/amp/'],
  ['Ánimo, Alberto.', 'A Feijóo. Congreso, octubre de 2025', ['mariano'], 'https://www.lamoncloa.gob.es/presidente/intervenciones/paginas/2025/20251008-sanchez-sesion-control-congreso.aspx'],
  ['Yo no sé por qué se pone usted, señor Carrascal, tan, tan nervioso.', 'Congreso, marzo de 2026', ['mariscal'], 'https://www.lamoncloa.gob.es/presidente/intervenciones/paginas/2026/20260325-sanchez-sesion-control-congreso.aspx']]);
addQ('yoli', [
  ['No le voy a dar un dato, le voy a dar diez.', 'A García Egea, número dos del PAPE. Congreso, febrero de 2022', ['mariano', 'rojas', 'canas'], 'https://www.esdiario.com/nacional/220202/75923/egea-liquida-diaz-dos-personas-beneficia-reforma.html'],
  ['¡A la mierda!', 'A micrófono abierto. Congreso, mayo de 2024. Dijo que era un «se acabó», por Labordeta', ['mariano'], 'https://theobjective.com/espana/politica/2024-05-30/yolanda-diaz-mierda-expresion-acabo/', ['labordeta']]]);
addQ('ione', [['Un robo a mano armada de la clase trabajadora.', 'Sobre el gasto militar del Gobierno. Congreso, julio de 2025', ['pedro', 'yoli'], 'https://www.eldebate.com/espana/20250709/sanchez-comparece-congreso-dar-explicaciones-corrupcion-psoe-directo_315298.html']]);
addQ('tabernero', [
  ['Me llaman rata, me llaman chepudo.', 'Sobre los insultos en campaña. Madrid, abril de 2021', ['mariscal', 'canas'], 'https://okdiario.com/espana/pablo-iglesias-queja-que-llamen-rata-pero-pidio-consejo-ministros-normalizar-insulto-7133950'],
  ['Los escraches no son más que el jarabe democrático que aplican los de abajo a los de arriba.', '2013', 0, 'https://www.publico.es/opinion/columnas/jarabe-democratico.html', ['jarabe']],
  ['Pedro the One, solo quedamos tú y yo.', 'Investidura fallida de Sánchez. Marzo de 2016', ['pedro'], 'https://www.periodicodeibiza.es/opinion/firmas-del-dia/2016/03/06/180292/repente-cal-viva.html'],
  ['Creo que les gustaría dar un golpe de Estado, pero que no se atreven.', 'A Nox. Congreso, mayo de 2020', ['mariscal'], 'https://okdiario.com/espana/bronca-congreso-pablo-iglesias-mas-macarra-acusa-vox-querer-dar-golpe-estado-5675124/amp', ['titan', 'tejero']]]);
addQ('mariscal', [
  ['La investidura está hecha.', 'Sobre hacer presidente a Feijóo. Congreso, diciembre de 2026', ['mariano'], 'https://valenciaplaza.com/valenciaplaza/nacional/abascal-da-por-hecha-la-investidura-de-feijoo-pero-cree-que-pp-y-vox-podrian-llegar-a-las-consultas-con-el-rey-sin-acuerdo'],
  ['Donde esté Nox estaré yo.', 'Sobre si entrará en el Gobierno. Diciembre de 2026', 0, 'https://okdiario.com/espana/sintonia-feijoo-abascal-congreso-apreton-manos-plenas-negociaciones-nuevo-gobierno-21461015/amp']]);
addQ('mariano', [['Aitor, has cambiado el tractor por la hoz y el martillo.', 'A Aitor Esteban. Congreso, noviembre de 2023', 0, 'https://elespanol.com/espana/politica/20231116/pnv-amenaza-feijoo-revelar-ofrecieron-anade-falla-motor-aceite-vox/810169034_0.html', ['bisagra']]]);
addQ('rojas', [
  ['Cuanto peor mejor para todos y cuanto peor para todos mejor, mejor para mí el suyo beneficio político.', 'A Pablo Iglesias. Moción de censura, junio de 2017', ['tabernero'], 'https://www.diariodeleon.es/nacional/170613/323094/nuevo-trabalenguas-mariano-rajoy.html'],
  ['Un poco de moderación. Aprenda de mí, que yo en eso soy muy bueno.', 'A Pablo Iglesias. Congreso, abril de 2016', ['tabernero'], 'https://www.ultimahora.es/noticias/nacional/2016/04/06/185884/rajoy-iglesias-poco-moderacion-aprenda-eso-soy-muy-bueno.html'],
  ['Somos sentimientos y tenemos seres humanos.', 'Antena 3, febrero de 2016, tras ser persona non grata en Pontevedra', 0, 'https://actualidad.rt.com/actualidad/200472-rajoy-sentimientos-seres-humanos'],
  ['¿Y la europea?', 'A Carlos Alsina, sobre la nacionalidad de los catalanes. Onda Cero, septiembre de 2015', 0, 'https://orain.eus/es/politica/2015/09/23/elecciones-catalanas-2015--el-patinazo-rajoy-/', ['maletero']],
  ['Fin de la cita.', 'Leyó la acotación nueve veces. Pleno sobre Bárcenas, agosto de 2013', 0, 'https://www.publico.es/actualidad/rajoy-lee-cita-parentesis.html'],
  ['No es cierto, salvo alguna cosa.', 'Sobre los papeles de Bárcenas. Berlín, febrero de 2013', 0, 'https://www.24horas.cl/internacional/rajoy-evita-dar-explicaciones-de-la-corrupcion-ante-merkel-498975', ['sefuerte']],
  ['Luis. Lo entiendo. Sé fuerte. Mañana te llamaré.', 'SMS a Luis Bárcenas, 2013', 0, 'https://www.publico.es/politica/sms-rajoy-barcenas-luis.html', ['sefuerte']],
  ['Si quieres grano, Aitor, te dejaré mi tractor.', 'A Aitor Esteban. Investidura, octubre de 2016', 0, 'https://www.periodicodeibiza.es/noticias/nacional/2016/10/27/227972/rajoy-quieres-grano-aitor-dejare-tractor.html', ['bisagra']]]);
LORE.rojas.find(x => x[0].startsWith('Un vaso'))[1] = 'Sobre la salida de Cataluña de la UE. Cadena SER, septiembre de 2015';
addQ('canas', [
  ['España me debe una: hemos sacado a Pablo Chepudo de la Moncloa.', 'Marzo de 2021', ['tabernero'], 'https://www.vozpopuli.com/espana/ayuso-sacado-iglesias-moncloa.html'],
  ['Voy a cambiar el lema de campaña; pasará a llamarse «Comunismo o libertad».', 'El día que Iglesias se presentó en Madrid. Marzo de 2021', ['tabernero', 'yoli', 'ione'], 'https://www.ultimahora.es/noticias/nacional/2021/03/15/1246751/ayuso-espana-debe-hemos-sacado-pablo-iglesias-moncloa.html'],
  ['Todo lo que dice Nox es mentira.', 'Junio de 2026', ['mariscal'], 'https://www.elespanol.com/castilla-y-leon/region/20260618/ayuso-pone-castilla-leon-ejemplo-criticar-vox-discurso-gobernar-redes/1003744291172_0.html']]);

addQ('pedro', [
  ['Yo creo, señor Carrascal, que a usted se le hacen muy largas estas preguntas.', 'Congreso, diciembre de 2025', ['mariscal'], 'https://www.lamoncloa.gob.es/presidente/intervenciones/Paginas/2025/20251209-sesion-control-pg-congreso-diputados.aspx'],
  ['Todos unidos por la pasta para hacer negocio con los derechos de la gente.', 'Sobre Ayuso. Congreso del PSAE de Madrid, febrero de 2025', ['canas'], 'https://www.elindependiente.com/espana/2025/02/02/sanchez-identifica-a-ayuso-con-la-multinacional-ultraderechista-todos-unidos-por-la-pasta-para-hacer-negocio-con-los-derechos-de-la-gente/']]);
addQ('yoli', [
  ['En una dictadura, señorías, no pasan estas cosas.', 'A Nox, que acababa de irse del pleno. Congreso, noviembre de 2023', ['mariscal'], 'https://alicanteplaza.es/alicanteplaza/diazacusaalppdeviolentarlaconstitucionyrespondeavoxenunadictaduranoestarianaquisentados'],
  ['¿Vais a hacer lo mismo que con la reforma laboral?', 'A Feijóo. Congreso de UGT, noviembre de 2024', ['mariano'], 'https://www.eldiario.es/1_b4cefa']]);
addQ('ione', [
  ['Es evidente que la solución a los problemas de la gente no la va a traer el PAPE.', 'Congreso, junio de 2026', ['mariano', 'rojas', 'canas'], 'https://www.ultimahora.es/noticias/nacional/2026/06/17/2652015/podemos-acusa-sanchez-dar-gasolina-vox-corrupcion-presidente-pide-equivocarse-bando.html'],
  ['En mi barrio la gente odia a Ayusol.', 'Entrevista en Público, junio de 2026', ['canas'], 'https://www.publico.es/politica/barrio-gente-odia-ayuso.html']]);
addQ('tabernero', [['Da la impresión de que su discurso moderado ha durado menos que la mili de Carrascal.', 'A García Egea, número dos del PAPE. Congreso, octubre de 2020', ['mariano'], 'https://www.publico.es/politica/video-brevedad-discurso-moderado-partido-popular.amp.html']]);
addQ('mariscal', [['No, Pablo. A los tuyos los educas tú. A los míos yo.', 'A Iglesias, por el pin parental. Twitter, enero de 2020', ['tabernero'], 'https://www.cubanet.org/?p=205235']]);
addQ('canas', [
  ['A mí qué más me da lo que hable si nadie habla con él.', 'Sobre el inglés de Sánchez. Mitin en Móstoles, noviembre de 2026', ['pedro'], 'https://www.esdiario.com/nacional/261115/202991/ayuso-sanchez-ingles-nadie-habla-mostoles_amp.html'],
  ['Perdón por no ser socialista.', 'A Sánchez, por sus vacaciones. Agosto de 2020', ['pedro'], 'https://www.esdiario.com/nacional/260811/195206/perdon-socialista-dardo-ayuso-sanchez-falcon-vacaciones.html'],
  ['Tú y tu equipo fuera. Te han tangao.', 'A Iglesias, por la ruptura con Restar. Noviembre de 2023', ['tabernero'], 'https://elespanol.com/madrid/comunidad/20231115/respuesta-ayuso-iglesias-anunciar-ruptura-sumar-equipo-tangao/809919305_0.html']]);
/* si una frase lleva destinatario, solo se dice con ese líder enfrente (o con esas cartas en la mesa) */
for (const [h, s, a] of [['pedro', '¿Qué parte', ['rojas']], ['tabernero', 'Cierre al salir', ['mariscal']]]) LORE[h].find(x => x[0].startsWith(s))[2] = a;

/* se lo dijeron uno a otro: primero habla el primero */
const DUEL = [
  ['pedro', 'rojas', 'El presidente del Gobierno, señor Rajón, tiene que ser una persona decente. Y usted no lo es.', 'De lo que no se puede recuperar uno es de la afirmación ruin, mezquina y miserable que ha hecho hoy aquí.', 'Cara a cara en televisión, diciembre de 2015', 'https://beteve.cat/politica/cara-a-cara-pedro-sanchez-mariano-rajoy-debat/'],
  ['pedro', 'mariano', 'Nace la original teoría de «no soy presidente porque no quiero». ¡Esta es la mejor!', 'Yo no soy presidente porque no me vendo ni vendo a los españoles.', 'Investidura, noviembre de 2023', 'https://www.publico.es/politica/diez-momentos-cara-cara-sanchez-feijoo.html'],
  ['yoli', 'mariano', 'Es el mundo de los cohetes para escapar de la Tierra.', 'Con esta proyección, en las próximas elecciones generales ustedes se irán al espacio.', 'Ella, sobre los ultrarricos; él se lo devolvió a Restar. Septiembre de 2023', 'https://www.vozpopuli.com/espana/feijoo-broma-sumar-espacio.html'],
  ['tabernero', 'pedro', 'Desconfíe de los consejos de aquellos que tienen manchado su pasado de cal viva.', 'Me siento muy orgulloso de Felipe González.', 'Sobre González y los GAL. Investidura, marzo de 2016', 'https://valenciaplaza.com/valenciaplaza/pablo-iglesias-arremete-contra-los-socialistas-con-un-pasado-manchado-de-cal-viva'],
  ['tabernero', 'canas', 'Un militante debe estar allí donde es útil en cada momento.', 'España me debe una: hemos sacado a Pablo Chepudo de la Moncloa.', 'Él deja el Gobierno para ser candidato en Madrid. Los dos, el 15 de marzo de 2021', 'https://www.deia.eus/politica/2021/03/15/pablo-iglesias-disputara-ayuso-presidencia-1975772.amp.html'],
  ['mariscal', 'pedro', 'Nosotros no le odiamos, pero usted nos odia.', 'La realidad va por un lado y usted por otro.', 'Moción de censura, 21 de octubre de 2020', 'https://www.periodicodeibiza.es/noticias/nacional/2020/10/21/1207281/tenso-duelo-entre-abascal-sanchez-calificativos-mentiroso-depredador-valores-falso-patriota.html'],
  ['pedro', 'canas', 'Son las cinco y no he comido.', 'Es la una del mediodía y no he comido nada.', 'Él, en una rueda de prensa; ella lo imitó días después en la Asamblea. Junio de 2025', 'https://www.montevideo.com.uy/Noticias/-No-he-comido-nada--Diaz-Ayuso-imito-frase-de-Pedro-Sanchez-y-se-volvio-viral-uc927543'],
  ['yoli', 'canas', 'Es una locura seguir ampliando los horarios hasta que no sabemos qué hora.', 'Nos quieren puritanos, aburridos y en casa.', 'Sobre los restaurantes abiertos a la una. Marzo de 2024', 'https://www.eldebate.com/espana/madrid/20240304/yolanda-diaz-critica-restaurantes-abran-hasta-1-madrugada-ayuso-responde-quieren-puritanos-aburridos-casa_179152.html'],
  ['canas', 'ione', 'Me gusta la fruta.', 'Le gusta la fruta, pero en concreto las manzanas podridas.', 'Ayuso, noviembre de 2023; Belarra se lo devolvió en marzo de 2024', 'https://www.ultimahora.es/noticias/nacional/2024/03/12/2123391/podemos-ayuso-gusta-fruta-concreto-manzanas-podridas.html'],
  ['ione', 'pedro', 'No sé si son conscientes de hasta qué punto han traicionado la confianza de la gente que les votó.', 'No se equivoque, quienes queremos y defendemos los derechos de la gente estamos aquí, no allí.', 'Congreso, 17 de junio de 2026', 'https://www.ultimahora.es/noticias/nacional/2026/06/17/2652015/podemos-acusa-sanchez-dar-gasolina-vox-corrupcion-presidente-pide-equivocarse-bando.html']];

/* cartas: además de su frase inventada, lo que dijeron de verdad */
const SAYS = {
  calvo: [['El dinero público no es de nadie.', 'Siendo ministra de Cultura, 2004', 0, 'https://www.eldebate.com/espana/20220203/frases-mas-famosas-politicos-espanoles-pronunciadas-actual-periodo-democratico.html']],
  simon: [['España no va a tener, como mucho, más allá de algún caso diagnosticado.', 'Enero de 2020, seis semanas antes del confinamiento', 0, 'https://maldita.es/malditobulo/2020/03/20/fernando-simon-casos-diagnosticados-coronavirus']],
  illa: [['El virus sacó a flote lo mejor de la sociedad española y lo peor de unos pocos.', 'Comisión por las mascarillas. Congreso, abril de 2024', 0, 'https://www.menorca.info/actualidad/nacional/2024/04/22/2149333/caso-mascarillas-illa-admite-pocos-aprovecharon-contratos-pandemia-pero-eran-dificiles-detectar.html', ['loldo', 'balos']]],
  errejon: [['La hegemonía se mueve en la tensión entre el núcleo irradiador y la seducción de los sectores aliados laterales.', 'Twitter, 2015', 0, 'https://www.vice.com/es/article/inigo-errejon-tuit-poema-twitter-analisis/']],
  sidi: [['Sánche tampoco es el Che Guevara.', 'Sobre su política exterior. Entrevista en Demócrata, 2026', 0, 'https://www.democrata.es/entrevistas/entrevista-tesh-sidi-regularizacion-migrantes-saharauis/amp/']],
  pol: [['La verdadera fuerza de la clase trabajadora está en su diversidad y magnitud.', 'Entrevista en El Salto, mayo de 2022', 0, 'https://www.elsaltodiario.com/antifascismo/entrevista-youtuber-cuellilargo-videos-libro-todo-el-mundo-puede-ser-antifa']],
  echenique: [['En el mundo real, el coronavirus está absolutamente controlado en España.', '25 de febrero de 2020', 0, 'https://www.moncloa.com/2020/03/18/echenique-coronavirus-82523/']],
  labordeta: [['¡A la mierda!', 'A la bancada del PAPE. Congreso, 2003', ['rojas', 'mariano', 'canas', 'mariscal'], 'https://theobjective.com/espana/politica/2024-05-30/yolanda-diaz-mierda-expresion-acabo/', ['bigotes']]],
  tejero: [['¡Quieto todo el mundo!', 'Asalto al Congreso, 23 de febrero de 1981', 0, 'https://www.delfino.cr/2026/02/murio-antonio-tejero-militar-que-asalto-el-congreso-de-espana-en-un-intento-de-golpe-de-estado-en-1981'], ['¡Se sienten, coño!', 'Asalto al Congreso, 23 de febrero de 1981', 0, 'https://www.delfino.cr/2026/02/murio-antonio-tejero-militar-que-asalto-el-congreso-de-espana-en-un-intento-de-golpe-de-estado-en-1981', null, 1]],
  buxade: [['Lo que más se parece a un dirigente del PAPE es uno del PSAE.', 'Rueda de prensa de Nox, 2023', 0, 'https://www.vozpopuli.com/espana/elecciones-generales-2023/vox-ruptura-pp-psoe.html']],
  villacis: [['Del PAPE no se fían ni los suyos.', 'Entrevista en The Objective, febrero de 2022', 0, 'https://theobjective.com/espana/2022-02-26/begona-villacis-ciudadanos-entrevista/'], ['Los que me llaman pija no se han pasado la carrera currando en Zara.', 'Entrevista en The Objective, enero de 2024', 0, 'https://theobjective.com/espana/madrid/2024-01-08/begona-villacis-llaman-pija-currado-zara/']],
  botella: [['A relaxing cup of café con leche in Plaza Mayor.', 'Candidatura olímpica de Madrid. Buenos Aires, septiembre de 2013', 0, 0]],
  bigotes: [['España va bien.', '1997', 0, 'https://www.eldebate.com/espana/20220203/frases-mas-famosas-politicos-espanoles-pronunciadas-actual-periodo-democratico.html'], ['Cuando estoy en círculos reducidos, no muy amplios, la hablo también.', 'Sobre la lengua catalana. TV3, marzo de 1996', 0, 'https://www.mallorcadiario.com/del-pujol-enano-habla-castalleno-a', ['maletero', 'rufete']]],
  bean: [['La Tierra no pertenece a nadie, salvo al viento.', 'Cumbre del clima de Copenhague, diciembre de 2009', 0, 'https://www.libertaddigital.com/nacional/2011-07-29/las-frases-miticas-de-zapatero-1276431113/'], ['El infinito es el infinito; el universo es infinito muy probablemente.', 'Mitin en San Sebastián, julio de 2023', 0, 'https://theobjective.com/espana/politica/2023-07-18/mitin-zapatero-voto-sanchez/']],
  patxi: [['Vamos a ver, Pedro the One, ¿sabes lo que es una nación?', 'A Sánchez. Primarias del PSAE, mayo de 2017', ['pedro'], 'https://www.elindependiente.com/politica/2017/07/29/pedro-sabes-ya-que-es-una-nacion/amp/']],
  rufete: [['155 monedas de plata.', 'Sobre Puigdemont. Twitter, octubre de 2017', 0, 'https://www.vilaweb.cat/noticies/video-rufian-insulta-puigdemont-tarat-independencia/', ['maletero']]],
  bisagra: [['Si bien me quieres, Mariano, da menos leña y más grano.', 'A Rajoy. Investidura, octubre de 2016', ['rojas'], 'https://www.noticiasdenavarra.com/politica/2025/03/31/mejores-frases-aitor-esteban-congreso-diputados-9462436.html'], ['Alberto, tu tractor tiene gripado el motor por usar aceite Nox.', 'A Feijóo. Investidura, noviembre de 2023', ['mariano'], 'https://www.deia.eus/politica/2023/11/16/aitor-esteban-feijoo-alberto-tractor-7523418.amp.html']],
  balos: [['No tengo a nadie detrás ni al lado.', 'Congreso, febrero de 2024', 0, 'https://www.deia.eus/politica/2024/02/27/comparecencia-jose-luis-abalos-diez-7931652.amp.html'], ['Soy feminista porque soy socialista.', 'Vídeo del PSAE por el 8M, marzo de 2020', 0, 'https://www.elespanol.com/espana/20250308/abalos-video-psoe-feminista-socialista/929657095_0.html']],
  inmaduro: [['Así como Cristo multiplicó los penes… perdón, los peces y los panes.', 'Agosto de 2013', 0, 'https://www.eluniverso.com/vida-estilo/2013/08/28/nota/1357771/panes-peces-penes-ultimo-desliz-maduro'], ['Hoy tenemos millones y millonas de Bolívar.', '2013', 0, 'https://www.primicias.ec/internacional/frases-famosas-nicolas-maduro-presidente-venezuela-memes-113026/']],
  paje: [['En el extrarradio de la Constitución, a punto de pisar la frontera constitucional.', 'Sobre su propio partido, el PSAE. Enero de 2024', 0, 'https://valenciaplaza.com/page-cree-psoe-esta-extrarradio-constitucion-dice-no-hay-terrorismo-bueno']],
  oscangutan: [['Quien está en el extrarradio del PSAE es el señor Paje, desde hace bastante tiempo.', 'Enero de 2024', 0, 'https://www.publico.es/politica/puente-responde-dureza-page-asegura-extrarradio-psoe.html', ['paje']]],
  tallado: [['Ver, oír y callar, su epitafio político.', 'A Yolanda Díaz. Congreso, abril de 2026', ['yoli'], 'https://theobjective.com/espana/politica/2026-04-29/tellado-silencia-yolanda-diaz/']],
  titan: [['Esto es un espectáculo lamentable, no voy a tolerar esto.', 'A Pablo Iglesias, antes de irse. Congreso, mayo de 2020', 0, 'https://okdiario.com/espana/bronca-congreso-pablo-iglesias-mas-macarra-acusa-vox-querer-dar-golpe-estado-5675124/amp']],
  motosierra: [['¡Viva la libertad, carajo!', 'Su grito de campaña desde 2021', 0, 'https://en.wikipedia.org/wiki/%C2%A1Viva_la_libertad,_carajo!']],
  montaraz: [['Solo sí es sí.', 'El lema de su ley, 2022', 0, 0]]
};

/* gente que no sale en el juego: aparecen en el periódico final y al jugar Hemeroteca */
const ARCH = [
  ['En España enterramos muy bien.', 'Alfredo Pérez Rubalcaba', 'https://www.eldebate.com/espana/20220203/frases-mas-famosas-politicos-espanoles-pronunciadas-actual-periodo-democratico.html'],
  ['Gato blanco o gato negro, da igual; lo importante es que cace ratones.', 'Felipe González, citando a Deng Xiaoping', 'https://www.eldebate.com/espana/20220203/frases-mas-famosas-politicos-espanoles-pronunciadas-actual-periodo-democratico.html'],
  ['Pedro the One, no mientas, cariño.', 'Susana Díaz a Pedro Sánchez, primarias del PSAE, mayo de 2017', 'https://www.elindependiente.com/politica/2017/05/15/pedro-sanchez-susana-diaz-primarias-psoe/amp/'],
  ['Puedo prometer y prometo.', 'Adolfo Suárez, campaña de 1977', 0]
];

/* lemas de manifestación: los dicen las Pancartas al atacar */
Object.assign(SAYS, {
  trum: [['Para mí, la palabra más bonita del diccionario es «arancel».', 'Club Económico de Chicago, octubre de 2024', 0, 'https://www.pbs.org/newshour/politics/watch-live-trump-joins-interview-forum-at-the-economic-club-of-chicago']],
  ardilla: [['Pedro the One, calienta que sales. Más vale que te escondas en un maletero.', 'Noche de las europeas, junio de 2024', ['pedro'], 'https://www.elindependiente.com/?p=3686910']],
  broncasi: [['¿Cuánto dinero tienes en el banco?', 'La pregunta que hace a sus invitados', 0, 'https://www.esdiario.com/chismografo/260623/191256/kira-miro-devuelve-envenenada-david-broncano-le-hunde-me-esperaba-truco-barato.html']],
  fokas: [['… pero la quería tanto…', 'Clip viral de Twitch. Lo explicó en The Wild Project', 0, 'https://podcasts.happyscribe.com/es/the-wild-project/asi-es-como-surgio-el-meme-viral-de-la-queria-tanto-del-xokas']],
  tezanillos: [['Todas las encuestas fallaron menos el CIS.', 'Dos días después de las generales, julio de 2023', 0, 'https://www.eldebate.com/espana/20230725/tezanos-presume-haberse-acercado-mucho-resultados-23-j-todas-encuestas-fallaron_130409.html'],
    ['Lo que tiene que hacer la derecha es ganar en las urnas, no en las encuestas.', 'RNE, noviembre de 2026', ['mariscal', 'mariano', 'canas'], 'https://www.articulo14.es/politica/jose-felix-tezanos-presidente-del-cis-lo-que-tiene-que-hacer-la-derecha-es-ganar-en-las-urnas-no-en-las-encuestas-20261118.html']],
  juanma: [['O mayoría absoluta o lío.', 'Campaña andaluza de 2026. Se quedó a dos escaños', 0, 'https://es.ara.cat/politica/moreno-estornuda-feijoo-resfria_129_5740285.html']],
  maletero: [['Aún estamos aquí, porque no tenemos derecho a renunciar.', 'Barcelona, 8 de agosto de 2024. Después volvió a desaparecer', 0, 'https://www.infobae.com/espana/2024/08/08/las-frases-del-discurso-de-puigdemont-no-tenemos-derecho-a-renunciar/']],
  comisario: [['Soy comisario jubilado, pero comisario.', 'En una comisión de investigación del Congreso', 0, 'https://www.congreso.es/public_oficiales/L15/CONG/DS/CI/DSCD-15-CI-19.PDF']],
  loldo: [['Me acojo a mi derecho a no declarar.', 'Comisión del Senado, abril de 2024', 0, 'https://www.elindependiente.com/espana/2024/04/22/koldo-en-el-senado-no-puedo-tener-relacion-con-nadie-ni-andar-por-la-calle-mediaticamente-estoy-muerto/']],
  lulo: [['Intentaron enterrarme vivo y aquí estoy.', 'Al ganar las elecciones. São Paulo, octubre de 2022', 0, 'https://www.milenio.com/internacional/latinoamerica/lula-silva-intentaron-enterrarme-vivo-gobernar']],
  petardos: [['Bienvenida sea la competencia, bienvenido sea Broncasi, bienvenido sea quien sea.', 'El Hormiguero, abril de 2024', 0, 'https://www.vozpopuli.com/dolcevita/pablo-motos-fichaje-broncano-competencia.html']],
  paquito: [['Todo ha quedado atado y bien atado.', 'Mensaje de Navidad, diciembre de 1969', 0, 'https://www.noticiasdenavarra.com/politica/2025/11/17/juan-carlos-i-atado-exilio-10360039.html']]
});
/* contra un líder de derechas, siempre esta */
const SIEMPRE = { rufete: ['No participamos de burbujas mediáticas de la ultraderecha.', 'A un periodista de 7NN. Congreso, noviembre de 2021', 0, 'https://www.vozpopuli.com/espana/izquierda-nacionalistas-vetar-preguntas-prensa.html'] };
/* cuando Rufete va a caer: pregunta el mazo rival, contesta él */
const UDEF = ['¿¡De quién!?', '¡De la UDEF!', 'A Federico Trillo. Congreso, 2018', 'https://www.elconfidencialdigital.com/articulo/el-chau-chau/cientos-videos-jovenes-imitando-discusion-rufian-trillo-udef/20250818050000976538.html'];
/* esta la dice siempre, contra quien sea */
const FIJA = { simon: SAYS.simon.find(x => x[0].startsWith('España no va a tener')) };
const LEMAS = ['Sola, borracha, quiero llegar a casa', 'Tranquila, hermana, aquí está tu manada', 'Nosotras parimos, nosotras decidimos', 'Con ropa o sin ropa, mi cuerpo no se toca', '¡Que viva la lucha de las mujeres!', 'No es no, lo demás es violación'].map(t => [t]);
/* este no se grita atacando: sale solo, al jugar la Marea */
const LEMA0 = ['No estamos todas, faltan las asesinadas'];
/* piques de los Jinetes, inventados, y lo que les contestan */
const PIQUES = [
  ['Mucho empoderamiento, pero mañana a planchar', 'Plánchate tú la capa, valiente'],
  ['Después de la marcha, a recoger la cocina', 'Recoge tú, que has dejado el suelo lleno de paja'],
  ['Tanta igualdad hasta que hay que pagar la cuenta', '¿La cuenta? Cobrando lo mismo, a medias']
];
/* lo último que dicen algunos justo antes de caer */
const ADIOS = { funcionario: ['Pida cita online, me voy a desayunar.'], fokas: ['¡¡¡Eres un fracasado y un mierd4s!!! ¡¡¡Eres el perfecto ejemplo de todo lo que yo hablaba!!! ¡¡¡Eres una p7t4 basura!!!', 'A uno de su chat. Clip viral de Twitch', 0, 'https://www.tiktok.com/discover/xokas-eres-el-ejemplo-perfecto'] };

/* lo que dice cada líder al perder la partida: [texto, fecha y lugar, 0, enlace] */
const DESPEDIDA = {
  pedro: ['Yo ya no estaré al frente, pero estaré en cada causa justa.', 'Al dimitir. Ferraz, noviembre de 2026', 0, 'https://www.elliberal.cat/2026/11/30/dimision-de-pedro-sanchez-discurso-integro-de-dimision-de-pedro-sanchez-illa-se-descarta-como-presidente-de-la-gestora/'],
  yoli: ['Me siento muy orgullosa de lo que hemos hecho, pero soy consciente de que queda mucho por hacer.', 'Al renunciar a ser candidata. Carta, febrero de 2026', 0, 'https://www.elsaltodiario.com/politica/yolanda-diaz-anuncia-no-sera-candidata-proximas-elecciones-generales-tarea-pendiente-es-ganar-pais'],
  ione: ['Pudimos va a estar ahí con la fuerza que nos ha dado la gente, humilde, pero con principios.', 'Al anunciar que deja el cargo. Diciembre de 2026', 0, 'https://www.vozpopuli.com/espana/politica/podemos-da-un-paso-mas-en-su-desintegracion-belarra-anuncia-su-retirada-y-una-asamblea-extraordinaria.html'],
  tabernero: ['Cuando uno deja de ser útil tiene que saber retirarse.', 'Al dejar la política. Madrid, 4 de mayo de 2021', 0, 'https://www.cnnchile.com/mundo/pablo-iglesias-retiro-politica-espana/'],
  mariscal: ['Vamos a resistir, estamos absolutamente preparados para hacer oposición…', 'Tras perder 19 escaños. Madrid, julio de 2023', 0, 'https://www.elindependiente.com/espana/2023/07/24/abascal-tras-perder-19-escanos-en-el-congreso-el-pp-ha-desmovilizado-a-la-alternativa/amp/'],
  mariano: ['Yo no soy presidente porque ni me vendo ni vendo a los españoles.', 'Congreso, noviembre de 2023', 0, 'https://www.pp.es/storage/2023/11/23.11.15_titulares_feijoo_replica_investidura_sanchez.docx_.pdf'],
  rojas: ['Ha sido un honor dejar una España mejor de la que encontré.', 'Al perder la moción de censura. Congreso, 1 de junio de 2018', 0, 'https://www.ultimahora.es/noticias/nacional/2018/06/01/1004057/despedida-rajoy-sido-honor-dejar-espana-mejor-encontre.html'],
  canas: ['No vamos a claudicar.', 'Ceuta, noviembre de 2026', 0, 'https://www.democrata.es/politica/ayuso-ve-en-ceuta-el-reflejo-de-espana-y-llama-a-concentrar-el-voto-no-vamos-a-claudicar/']
};
