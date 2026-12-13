// Contenido de cada misión (historia, descubrimientos, retos y cierre).
// Se completa módulo por módulo: M1 y M2 (día 2), M3 (día 3), M4 (día 4).
// Regla: cada texto tiene un id estable; ningún dato se repite en dos lugares (PLAN_DEV.md §3.7).

const orbital = {
  id: 'orbital',
  ready: true,

  story: {
    image: '/img/mision1-despegue.webp',
    imageAlt: 'Un cohete despega desde la Tierra hacia el Sol y los planetas.',
    frames: [
      { id: 'orb-story-1', text: 'Astro despega desde la Tierra rumbo al espacio.' },
      {
        id: 'orb-story-2',
        text: 'A lo lejos ve una luz enorme y muchos mundos girando.',
        image: '/img/mision1-escena2.webp',
        imageAlt: 'El cohete vuela hacia un Sol brillante con planetas girando a su alrededor.',
      },
      {
        id: 'orb-story-3',
        text: '¿Quiénes son? ¿En qué orden van? ¡Vamos a descubrirlo!',
        image: '/img/mision1-escena3.webp',
        imageAlt: 'Ocho planetas desordenados con signos de pregunta y el cohete con una lupa.',
      },
    ],
  },

  curiosity: {
    id: 'orb-curiosity',
    question: '¿Cuántos planetas crees que giran alrededor del Sol?',
    options: [
      { id: '5', label: '5' },
      { id: '8', label: '8' },
      { id: '12', label: '12' },
    ],
    answer: '8',
    right: 'Son 8 planetas.',
    wrong: {
      5: 'Son más de 5: alrededor del Sol giran 8 planetas.',
      12: 'Son menos de 12: alrededor del Sol giran 8 planetas.',
    },
    explore: 'Ve a explorar y encuéntralos uno por uno.',
  },

  explore: {
    intro: { id: 'orb-explore-intro', text: 'Toca el Sol y cada [[planeta]] para descubrirlos.' },
    done: { id: 'orb-explore-done', text: '¡Descubriste los 9! Ahora pon a prueba lo que sabes.' },
    note: 'Los tamaños y las distancias no están a escala.',
  },

  // body: cuerpo del simulador que revela este descubrimiento
  discoveries: [
    {
      id: 'orb-sun',
      body: 'sun',
      icon: '☀️',
      title: 'El Sol es una [[estrella]]',
      text: 'Una bola de gas ardiente que da luz y calor a todos los planetas.',
      journalHint: 'Toca lo que está en el centro.',
    },
    {
      id: 'orb-mercury',
      body: 'mercury',
      icon: '🪨',
      title: 'Mercurio, el más cercano al Sol',
      text: 'Es pequeño: de día quema y de noche se congela.',
      journalHint: 'Busca el más pegado al Sol.',
    },
    {
      id: 'orb-venus',
      body: 'venus',
      icon: '🔥',
      title: 'Venus, el más caliente',
      text: 'Sus nubes atrapan el calor; es más caliente que Mercurio.',
      journalHint: 'Es el segundo desde el Sol.',
    },
    {
      id: 'orb-earth',
      body: 'earth',
      icon: '🌍',
      title: 'La Tierra, nuestro hogar',
      text: 'El único planeta conocido con agua líquida y vida.',
      journalHint: 'Busca el planeta azul y verde.',
    },
    {
      id: 'orb-mars',
      body: 'mars',
      icon: '🔴',
      title: 'Marte, el planeta rojo',
      text: 'Su suelo tiene polvo de hierro oxidado, como un clavo viejo.',
      journalHint: 'Busca el planeta rojizo.',
    },
    {
      id: 'orb-jupiter',
      body: 'jupiter',
      icon: '🟠',
      title: 'Júpiter, el más grande',
      text: 'Dentro de él cabrían más de mil Tierras.',
      journalHint: 'Busca el planeta más grande.',
    },
    {
      id: 'orb-saturn',
      body: 'saturn',
      icon: '🪐',
      title: 'Saturno, el de los anillos',
      text: 'Sus anillos son pedazos de hielo y roca.',
      journalHint: 'Busca el que tiene anillos.',
    },
    {
      id: 'orb-uranus',
      body: 'uranus',
      icon: '🔄',
      title: 'Urano, el que gira de lado',
      text: 'Rueda acostado mientras viaja alrededor del Sol.',
      journalHint: 'Es el séptimo desde el Sol.',
    },
    {
      id: 'orb-neptune',
      body: 'neptune',
      icon: '💨',
      title: 'Neptuno, el más lejano',
      text: 'Es azul, helado y tiene los vientos más fuertes.',
      journalHint: 'Busca el último de todos.',
    },
  ],

  challenges: [
    {
      level: 1,
      title: 'Ordena los planetas',
      intro: { id: 'orb-l1-intro', text: 'Toca un planeta y luego su [[orbita|órbita]]. ¡Ordena los 8!' },
      hints: [
        { id: 'orb-l1-hint-1', text: 'Empieza por el más cercano al Sol.' },
        { id: 'orb-l1-hint-2', text: 'Después de la Tierra viene el planeta rojo.' },
        { id: 'orb-l1-hint-3', text: 'Mira, te señalo cuál va en la órbita que brilla.' },
      ],
      done: { id: 'orb-l1-done', text: '¡Ordenaste los 8 planetas! Ganaste una estrella.' },
    },
    {
      level: 2,
      title: '¿Quién llega primero?',
      intro: { id: 'orb-l2-intro', text: 'Salen juntos. ¿Quién completa primero su vuelta?' },
      hints: [
        { id: 'orb-l2-hint-1', text: 'Mira cuál tiene la [[orbita|órbita]] más corta.' },
        { id: 'orb-l2-hint-2', text: 'El más cercano al Sol viaja más rápido.' },
        { id: 'orb-l2-hint-3', text: 'Te señalo al ganador. ¡Tócalo!' },
      ],
      idea: { id: 'orb-l2-idea', text: '¡Los planetas cercanos al Sol dan la vuelta más rápido! Esa vuelta se llama [[traslacion|traslación]].' },
      done: { id: 'orb-l2-done', text: '¡Excelente predicción! Ganaste otra estrella.' },
    },
    {
      level: 3,
      title: '¿Quién soy?',
      intro: { id: 'orb-l3-intro', text: 'Escucha la adivinanza y toca el planeta correcto.' },
      hints: [
        { id: 'orb-l3-hint-1', text: 'Lee otra vez la adivinanza con calma.' },
        { id: 'orb-l3-hint-2', text: 'Revisa tu diario 📓: ahí está la respuesta.' },
        { id: 'orb-l3-hint-3', text: 'Te señalo el planeta. ¡Tócalo!' },
      ],
      riddles: [
        { id: 'orb-riddle-1', answer: 'venus', text: 'Estoy entre Mercurio y la Tierra, y soy más caliente que los dos.', clue: 'el planeta que buscas está entre Mercurio y la Tierra' },
        { id: 'orb-riddle-2', answer: 'mars', text: 'Soy el vecino de afuera de la Tierra. Si me pisaras, tus zapatos quedarían rojos.', clue: 'el planeta que buscas va justo después de la Tierra y es rojo' },
        { id: 'orb-riddle-3', answer: 'uranus', text: 'Voy justo después del planeta de los anillos y ruedo como una pelota.', clue: 'el planeta que buscas va justo después de Saturno, el de los anillos' },
        { id: 'orb-riddle-4', answer: 'neptune', text: 'Después de mí no hay más planetas. Allí un sombrero volaría más rápido que un avión.', clue: 'después del planeta que buscas ya no hay más planetas' },
      ],
      done: { id: 'orb-l3-done', text: '¡Adivinaste todo! Tienes las 3 estrellas.' },
    },
  ],

  closing: {
    recap: (answer) =>
      answer === '8'
        ? '¡Lo pensaste bien! Son 8 planetas y ahora sabes su orden.'
        : `Antes pensabas que había ${answer} planetas. Ahora sabes que son 8.`,
    keyDiscoveries: ['orb-sun', 'orb-jupiter', 'orb-neptune'],
    // Clip real "Así se ve de verdad": enlace a un video corto de la NASA (images.nasa.gov); arranca en start, se puede ver completo
    clip: {
      src: 'https://images-assets.nasa.gov/video/GSFC_20160426_SDO_m12224_SolarFlare/GSFC_20160426_SDO_m12224_SolarFlare~mobile.mp4',
      start: 7,
      captions: '/video/mision1.vtt',
      caption: 'El Sol visto por el satélite SDO de la NASA; al acercarse se ve una llamarada.',
      line: 'Así se ve nuestra estrella de cerca: una enorme bola de gas que brilla.',
      credit: 'Video: NASA/SDO',
    },
    done: { id: 'orb-done', text: '¡Misión cumplida, explorador orbital!' },
  },
};

// ---------------------------------------------------------------------------
// Misión 2 · Clasificador de planetas (O2: rocosos y gigantes de gas)
// ---------------------------------------------------------------------------
const sorter = {
  id: 'sorter',
  ready: true,

  story: {
    image: '/img/mision2-escena1.webp',
    imageAlt: 'Un cohete baja con un cable a un pequeño robot explorador hacia unos planetas.',
    frames: [
      { id: 'sor-story-1', text: 'Astro quiere que su robot explorador aterrice en un planeta.' },
      {
        id: 'sor-story-2',
        text: 'Mira los planetas: unos se ven duros y otros parecen de nubes.',
        image: '/img/mision2-escena2.webp',
        imageAlt: 'A un lado, cuatro planetas pequeños y duros; al otro, cuatro planetas gigantes como de nubes.',
      },
      {
        id: 'sor-story-3',
        text: '¿Dónde podrá aterrizar? ¡Vamos a ver qué tienen por dentro!',
        image: '/img/mision2-escena3.webp',
        imageAlt: 'El robot explorador apunta un escáner a un planeta con un signo de pregunta.',
      },
    ],
  },

  curiosity: {
    id: 'sor-curiosity',
    question: '¿De qué crees que están hechos los planetas?',
    options: [
      { id: 'rock', label: 'Todos de roca' },
      { id: 'gas', label: 'Todos de gas' },
      { id: 'mix', label: 'Unos de roca y otros de gas' },
    ],
    answer: 'mix',
    right: 'Hay 4 planetas de roca y 4 gigantes de gas.',
    wrong: {
      rock: 'Solo 4 son de roca. Los otros 4 son gigantes de gas.',
      gas: 'Solo 4 son de gas. Los otros 4 son de roca.',
    },
    explore: 'Ve a explorar y mira cómo son por dentro.',
  },

  explore: {
    intro: { id: 'sor-explore-intro', text: 'Toca cada planeta para ver qué tiene por dentro.' },
    done: { id: 'sor-explore-done', text: '¡Descubriste los 5! Ahora pon a prueba lo que sabes.' },
    note: 'Los tamaños y las distancias no están a escala.',
  },

  discoveries: [
    {
      id: 'sorter-rock',
      icon: '🪨',
      title: 'Planetas de roca',
      text: 'Por dentro tienen roca y metal. Tienen suelo firme: podrías caminar sobre ellos.',
      journalHint: 'Escanea un planeta cercano al Sol.',
    },
    {
      id: 'sorter-gas',
      icon: '🌪️',
      title: 'Gigantes de gas',
      text: 'Por dentro son gas y hielo, sin suelo firme. Una nave no podría aterrizar.',
      journalHint: 'Escanea uno de los planetas grandes.',
    },
    {
      id: 'sorter-near',
      icon: '☀️',
      title: 'Los rocosos, cerca del Sol',
      text: 'Mercurio, Venus, la Tierra y Marte son los cuatro más cercanos al Sol.',
      journalHint: 'Escanea los 4 planetas más cercanos al Sol.',
    },
    {
      id: 'sorter-far',
      icon: '🧊',
      title: 'Los gigantes, lejos',
      text: 'Júpiter, Saturno, Urano y Neptuno están lejos, donde hace mucho frío.',
      journalHint: 'Escanea los 4 planetas más lejanos.',
    },
    {
      id: 'sorter-belt',
      icon: '☄️',
      title: 'El cinturón de [[asteroide|asteroides]]',
      text: 'Millones de rocas entre Marte y Júpiter separan a los rocosos de los gigantes.',
      journalHint: 'Toca las rocas entre Marte y Júpiter.',
    },
  ],

  // Lo que dice Astro al escanear cada planeta (no es un descubrimiento nuevo: lo muestra el escáner)
  scan: {
    rocky: (name) => `${name}: por dentro es de roca y metal.`,
    giant: (name) => `${name}: por dentro es de gas y hielo, sin suelo.`,
  },

  challenges: [
    {
      level: 1,
      title: 'Clasifica los 8',
      intro: { id: 'sor-l1-intro', text: 'Toca un planeta y luego su cápsula: [[rocoso|rocosos]] o [[gaseoso|gigantes de gas]].' },
      hints: [
        { id: 'sor-l1-hint-1', text: '¿Tiene suelo para pararte?' },
        { id: 'sor-l1-hint-2', text: 'Los rocosos son los 4 más cercanos al Sol.' },
        { id: 'sor-l1-hint-3', text: 'Mira, te señalo dónde va.' },
      ],
      // Pista propia de cada planeta cuando va a la cápsula equivocada
      hintOnFail: {
        mercury: 'Mercurio es pequeño y está lleno de cráteres de roca.',
        venus: 'Bajo sus nubes, Venus tiene suelo de roca.',
        earth: '¡Tú estás parado sobre la Tierra! Tiene suelo de roca.',
        mars: 'Marte es pequeño y su suelo rojo es de roca.',
        jupiter: 'Júpiter es enorme y no tiene suelo: es de gas.',
        saturn: 'Saturno es un gigante de gas, sin suelo firme.',
        uranus: 'Urano es un gigante de gas y hielo.',
        neptune: 'Neptuno es un gigante de gas y hielo, muy lejano.',
      },
      done: { id: 'sor-l1-done', text: '¡Clasificaste los 8 planetas! Ganaste una estrella.' },
    },
    {
      level: 2,
      title: '¿Cruzará el cinturón?',
      intro: { id: 'sor-l2-intro', text: 'La nave viaja entre dos planetas. ¿Cruzará el cinturón de asteroides?' },
      hints: [
        { id: 'sor-l2-hint-1', text: '¿Dónde está el cinturón?' },
        { id: 'sor-l2-hint-2', text: 'Está entre Marte y Júpiter.' },
        { id: 'sor-l2-hint-3', text: 'Te señalo la respuesta. ¡Tócala!' },
      ],
      trips: [
        { id: 'sor-trip-1', from: 'earth', to: 'jupiter' },
        { id: 'sor-trip-2', from: 'venus', to: 'mars' },
        { id: 'sor-trip-3', from: 'mars', to: 'saturn' },
        { id: 'sor-trip-4', from: 'mercury', to: 'earth' },
      ],
      done: { id: 'sor-l2-done', text: '¡Predijiste todos los viajes! Ganaste otra estrella.' },
    },
    {
      level: 3,
      title: 'Planeta misterioso',
      intro: { id: 'sor-l3-intro', text: 'Lee las pistas y lleva el planeta misterioso a su cápsula.' },
      hints: [
        { id: 'sor-l3-hint-1', text: '¿Tiene suelo o no?' },
        { id: 'sor-l3-hint-2', text: '¿Está cerca o lejos de su estrella?' },
        { id: 'sor-l3-hint-3', text: 'Te señalo la cápsula. ¡Tócala!' },
      ],
      // Planetas inventados: situaciones nuevas, no son planetas reales
      mysteries: [
        {
          id: 'sor-mystery-1',
          name: 'Zog',
          text: 'Es pequeño, tiene montañas de piedra y está cerca de su estrella.',
          answer: 'rocky',
          why: 'Los gigantes de gas no tienen suelo, pero Zog tiene montañas de piedra y está cerca de su estrella.',
          look: { colors: ['#C4B5A0', '#57534E'], feature: 'mountains', size: 0.62 },
        },
        {
          id: 'sor-mystery-2',
          name: 'Brum',
          text: 'Es enorme, está muy lejos de su estrella y no tiene suelo.',
          answer: 'giant',
          why: 'Los rocosos tienen suelo firme, pero Brum no tiene suelo, es enorme y está muy lejos de su estrella.',
          look: { colors: ['#F0ABFC', '#7E22CE'], feature: 'bands', size: 1 },
        },
        {
          id: 'sor-mystery-3',
          name: 'Tiko',
          text: 'Tiene volcanes y puedes caminar sobre él.',
          answer: 'rocky',
          why: 'Los gigantes de gas no tienen suelo, pero sobre Tiko puedes caminar y tiene volcanes.',
          look: { colors: ['#FDBA74', '#9A3412'], feature: 'volcano', size: 0.7 },
        },
        {
          id: 'sor-mystery-4',
          name: 'Nubo',
          text: 'Es una bola gigante de nubes y viento, más allá del cinturón.',
          answer: 'giant',
          why: 'Los rocosos tienen suelo de roca, pero Nubo es de nubes y viento, y está más allá del cinturón, donde van los gigantes.',
          look: { colors: ['#A7F3D0', '#047857'], feature: 'clouds', size: 0.95 },
        },
      ],
      done: { id: 'sor-l3-done', text: '¡Resolviste los planetas misteriosos! Tienes las 3 estrellas.' },
    },
  ],

  closing: {
    recap: (answer) =>
      answer === 'Unos de roca y otros de gas'
        ? '¡Bien pensado! Hay planetas de roca y planetas de gas.'
        : `Antes pensabas que todos eran de ${answer === 'Todos de gas' ? 'gas' : 'roca'}. Ahora sabes que hay de los dos.`,
    keyDiscoveries: ['sorter-rock', 'sorter-gas', 'sorter-belt'],
    // Clip real "Así se ve de verdad": enlace a un video corto de la NASA (images.nasa.gov); arranca en start, se puede ver completo
    clip: {
      src: 'https://images-assets.nasa.gov/video/GSFC_20180313_Jupiter_m12878_GreatRedSpot/GSFC_20180313_Jupiter_m12878_GreatRedSpot~mobile.mp4',
      start: 8,
      captions: '/video/mision2.vtt',
      caption: 'Un viaje hacia las nubes de Júpiter y su Gran Mancha Roja, con imágenes de la NASA.',
      line: 'Mira las nubes de Júpiter: un gigante de gas sin suelo firme.',
      credit: 'Video: NASA Goddard',
    },
    done: { id: 'sor-done', text: '¡Misión cumplida, clasificador de planetas!' },
  },
};

// ---------------------------------------------------------------------------
// Misión 3 · Laboratorio de eclipses (O3: día y noche, fases de la Luna y eclipses)
// ---------------------------------------------------------------------------
const eclipse = {
  id: 'eclipse',
  ready: true,

  story: {
    image: '/img/mision3-escena1.webp',
    imageAlt: 'Astro mira la Tierra desde la ventana de su cohete; en un borde de la Tierra ya es de noche.',
    frames: [
      { id: 'ecl-story-1', text: 'Astro llama a su amiga en Panamá, pero ella responde: «¡Aquí es de noche, ya me voy a dormir!»' },
      {
        id: 'ecl-story-2',
        text: 'Desde la nave, Astro mira la Tierra: un lado tiene luz y el otro está a oscuras.',
        image: '/img/mision3-escena2.webp',
        imageAlt: 'El Sol ilumina la mitad de la Tierra; la otra mitad está de noche.',
      },
      {
        id: 'ecl-story-3',
        text: '¿Por qué no es de día en todas partes al mismo tiempo? ¡Vamos al laboratorio!',
        image: '/img/mision3-escena3.webp',
        imageAlt: 'Astro, en una plataforma con controles, señala la Luna; el Sol ilumina la Tierra y la Luna gira a su alrededor.',
      },
    ],
  },

  curiosity: {
    id: 'ecl-curiosity',
    question: '¿Por qué crees que hay noche?',
    options: [
      { id: 'off', label: 'El Sol se apaga' },
      { id: 'moon', label: 'La Luna tapa al Sol' },
      { id: 'spin', label: 'La Tierra gira' },
    ],
    answer: 'spin',
    right: 'Hay noche porque la Tierra gira.',
    wrong: {
      off: 'El Sol nunca se apaga. Hay noche porque la Tierra gira.',
      moon: 'La Luna solo tapa al Sol en un eclipse. Hay noche porque la Tierra gira.',
    },
    explore: 'Ve al laboratorio, gira la Tierra y descubre por qué.',
  },

  explore: {
    intro: { id: 'ecl-explore-intro', text: 'Arrastra la Tierra con el mouse o con el dedo y mírala girar.' },
    done: { id: 'ecl-explore-done', text: '¡Descubriste los 7! Ahora pon a prueba lo que sabes.' },
    note: 'Los tamaños y las distancias no están a escala.',
    moonIntro: 'Ahora aparece la Luna. Arrástrala por su camino alrededor de la Tierra.',
    eclipseNote: 'En la realidad la Luna casi siempre pasa un poco arriba o abajo del Sol: por eso no hay eclipse cada mes.',
  },

  // goal: la instrucción que se muestra paso a paso en Explora
  discoveries: [
    {
      id: 'ecl-day',
      icon: '☀️',
      title: 'El día',
      text: 'La mitad de la Tierra que mira al Sol tiene luz: ahí es de día.',
      journalHint: 'Gira la Tierra hasta que Panamá quede del lado del Sol.',
      goal: 'Arrastra la Tierra hasta que Panamá (punto rojo) quede del lado con luz.',
    },
    {
      id: 'ecl-night',
      icon: '🌙',
      title: 'La noche',
      text: 'La otra mitad queda de espaldas al Sol: ahí es de noche.',
      journalHint: 'Gira la Tierra hasta que Panamá quede del lado oscuro.',
      goal: 'Sigue girando la Tierra hasta que Panamá quede del lado oscuro.',
    },
    {
      id: 'ecl-turn',
      icon: '🔄',
      title: 'Una vuelta, un día',
      text: 'La Tierra gira sobre sí misma: es su [[rotacion|rotación]]. Una vuelta completa tarda 24 horas.',
      journalHint: 'Haz que la Tierra dé una vuelta completa.',
      goal: 'Dale una vuelta completa a la Tierra, siempre hacia el mismo lado. Llena el círculo amarillo.',
    },
    {
      id: 'ecl-full',
      icon: '🌕',
      title: 'Luna llena',
      text: 'Si la Luna está del lado opuesto al Sol, vemos toda su cara iluminada. Es una [[fase|fase de la Luna]].',
      journalHint: 'Lleva la Luna al lado contrario del Sol.',
      goal: 'Arrastra la Luna hasta el círculo amarillo, al lado contrario del Sol.',
    },
    {
      id: 'ecl-new',
      icon: '🌑',
      title: 'Luna nueva',
      text: 'Si la Luna está entre el Sol y la Tierra, su lado iluminado no nos mira.',
      journalHint: 'Lleva la Luna entre el Sol y la Tierra.',
      goal: 'Ahora llévala al otro lado, cerca del Sol. ¿Qué parte iluminada ves desde Panamá?',
    },
    {
      id: 'ecl-solar',
      icon: '🌘',
      title: '[[eclipse|Eclipse]] solar',
      text: 'La Luna queda justo en línea, tapa al Sol y su sombra cae en la Tierra.',
      journalHint: 'Pon la Luna justo en línea entre el Sol y la Tierra.',
      goal: 'Muévela un poquito más: ponla justo en línea entre el Sol y la Tierra.',
    },
    {
      id: 'ecl-lunar',
      icon: '🔴',
      title: '[[eclipse|Eclipse]] lunar',
      text: 'La Tierra queda justo en línea, tapa la luz del Sol y la Luna se ve rojiza.',
      journalHint: 'Pon la Luna justo detrás de la Tierra, en su sombra.',
      goal: 'Por último, escóndela justo detrás de la Tierra, en su sombra.',
    },
  ],

  challenges: [
    {
      level: 1,
      title: 'Hora en Panamá',
      intro: { id: 'ecl-l1-intro', text: 'Arrastra la Tierra hasta que en Panamá sea la hora que pide Astro.' },
      hints: [
        { id: 'ecl-l1-hint-1', text: '¿Dónde da más luz el Sol?' },
        { id: 'ecl-l1-hint-2', text: 'A mediodía, Panamá mira directo al Sol. A medianoche, le da la espalda.' },
        { id: 'ecl-l1-hint-3', text: 'Mira, te marco dónde debe quedar Panamá.' },
      ],
      goals: [
        { id: 'ecl-goal-noon', name: 'mediodía', angle: 0, start: 210 },
        { id: 'ecl-goal-midnight', name: 'medianoche', angle: 180 },
      ],
      done: { id: 'ecl-l1-done', text: '¡Pusiste a Panamá a mediodía y a medianoche! Ganaste una estrella.' },
    },
    {
      level: 2,
      title: 'Mueve la Luna',
      intro: { id: 'ecl-l2-intro', text: 'Arrastra la Luna hasta donde se vea como la pide Astro.' },
      hints: [
        { id: 'ecl-l2-hint-1', text: 'La mitad de la Luna que mira al Sol siempre está iluminada.' },
        { id: 'ecl-l2-hint-2', text: '¿Cuánto de esa mitad iluminada mira hacia la Tierra?' },
        { id: 'ecl-l2-hint-3', text: 'Mira, te marco dónde va la Luna.' },
      ],
      rounds: [180, 90, 0, 270],
      done: { id: 'ecl-l2-done', text: '¡Encontraste el lugar de las 4 fases! Ganaste otra estrella.' },
    },
    {
      level: 3,
      title: 'El ciclo de la Luna',
      intro: { id: 'ecl-l3-intro', text: 'La luna nueva ya está en su lugar. Arrastra cada fase a su casilla, o tócala y luego toca la casilla.' },
      hints: [
        { id: 'ecl-l3-hint-1', text: 'Después de la luna nueva, la parte iluminada empieza a crecer.' },
        { id: 'ecl-l3-hint-2', text: 'Crece hasta verse completa, y luego se va achicando.' },
        { id: 'ecl-l3-hint-3', text: 'Te señalo cuál va en la casilla que brilla.' },
      ],
      slotClues: { 1: 'no se ve', 2: 'va creciendo', 3: 'se ve completa', 4: 'se va achicando' },
      // Regla de cada casilla (para explicar el error sin decir el nombre de la fase)
      slotRules: {
        2: 'Justo después de la luna nueva, la parte iluminada apenas empieza a crecer: se ve la mitad derecha.',
        3: 'Aquí la Luna ya creció del todo: se ve completa.',
        4: 'Al final del ciclo la parte iluminada se va achicando: queda la mitad izquierda antes de volver a la luna nueva.',
      },
      done: { id: 'ecl-l3-done', text: '¡Completaste el ciclo de la Luna! Tienes las 3 estrellas.' },
    },
  ],

  closing: {
    recap: (answer) =>
      answer === 'La Tierra gira'
        ? '¡Bien pensado! La noche llega porque la Tierra gira y nos da la espalda al Sol.'
        : `Antes pensabas que ${answer === 'El Sol se apaga' ? 'el Sol se apagaba' : 'la Luna tapaba al Sol'}. Ahora sabes que la Tierra gira y la mitad que no mira al Sol tiene noche.`,
    keyDiscoveries: ['ecl-night', 'ecl-solar', 'ecl-lunar'],
    // Clip real "Así se ve de verdad": enlace a un video corto de la NASA (images.nasa.gov); arranca en start, se puede ver completo
    clip: {
      src: 'https://images-assets.nasa.gov/video/TIME%20WARP%20TOTAL%20SOLAR%20ECLIPSE%20TIMELAPSE_HD/TIME%20WARP%20TOTAL%20SOLAR%20ECLIPSE%20TIMELAPSE_HD~mobile.mp4',
      start: 17,
      captions: '/video/mision3.vtt',
      caption: 'Eclipse total de Sol del 8 de abril de 2024, visto desde Mazatlán (México).',
      line: '¡La Luna tapa al Sol y por unos minutos se hace de noche en pleno día!',
      credit: 'Video: NASA',
    },
    done: { id: 'ecl-done', text: '¡Misión cumplida en el laboratorio de eclipses!' },
  },
};

// ---------------------------------------------------------------------------
// Misión 4 · Báscula de gravedad (O4: tamaño y gravedad de los planetas comparados con la Tierra)
// ---------------------------------------------------------------------------
const gravity = {
  id: 'gravity',
  ready: true,

  story: {
    image: '/img/mision4-escena1.webp',
    imageAlt: 'Astro se prepara para viajar con una mochila llena de herramientas.',
    frames: [
      { id: 'grav-story-1', text: 'Astro tiene que llevar su mochila de herramientas a otros planetas.' },
      {
        id: 'grav-story-2',
        text: 'En la Tierra la mochila pesa muchísimo… ¿pesará lo mismo en Marte o en Júpiter?',
        image: '/img/mision4-escena2.webp',
        imageAlt: 'Astro intenta levantar una mochila muy pesada mientras piensa en Marte y Júpiter.',
      },
      {
        id: 'grav-story-3',
        text: '¡Vamos a la báscula interplanetaria a averiguarlo!',
        image: '/img/mision4-escena3.webp',
        imageAlt: 'Astro llega a una gran báscula en el espacio rodeada de planetas.',
      },
    ],
  },

  curiosity: {
    id: 'grav-curiosity',
    question: '¿Pesarías lo mismo en otro planeta?',
    options: [
      { id: 'same', label: 'Sí, igual' },
      { id: 'changes', label: 'No, cambia' },
      { id: 'size', label: 'Solo si es más grande' },
    ],
    answer: 'changes',
    right: 'Tu peso cambia según la gravedad de cada planeta.',
    wrong: {
      same: 'Tu peso sí cambia: depende de la gravedad de cada planeta.',
      size: 'El tamaño no lo decide todo: tu peso cambia con la gravedad de cada planeta.',
    },
    explore: 'Ve a la báscula y descubre por qué.',
  },

  explore: {
    intro: { id: 'grav-explore-intro', text: 'Vamos paso a paso: toca el planeta que brilla y mira la báscula.' },
    done: { id: 'grav-explore-done', text: '¡Descubriste los 4! Ahora pon a prueba lo que sabes.' },
    note: 'Datos reales de la NASA. Las esferas sí están a escala entre ellas.',
  },

  // goal: la instrucción que se muestra paso a paso en Explora

  discoveries: [
    {
      id: 'grav-mars',
      body: 'mars',
      icon: '🔴',
      title: 'En Marte pesas menos',
      text: 'La [[gravedad]] de Marte es más débil: pesarías menos de la mitad que en la Tierra.',
      journalHint: 'Pesa a Astro en Marte.',
      goal: 'Toca Marte. ¿La báscula marca más o menos que en la Tierra?',
    },
    {
      id: 'grav-jump',
      icon: '🦘',
      title: 'Saltos altísimos',
      text: 'Con poca gravedad saltas mucho más alto: en Mercurio o Marte, casi 3 veces más.',
      journalHint: 'Haz saltar a Astro en Mercurio o en Marte.',
      goal: 'Ahora toca a Astro para que salte en este planeta.',
      goalAway: 'Vuelve a tocar Marte. Después haremos saltar a Astro.',
    },
    {
      id: 'grav-jupiter',
      body: 'jupiter',
      icon: '🟠',
      title: 'En Júpiter pesas más',
      text: 'Júpiter atrae mucho más fuerte: pesarías más del doble.',
      journalHint: 'Pesa a Astro en el planeta más grande.',
      goal: 'Toca Júpiter, el más grande. ¿Cuánto marcará la báscula?',
    },
    {
      id: 'grav-saturn',
      body: 'saturn',
      icon: '🪐',
      title: 'Grande no es lo mismo que pesado',
      text: 'Saturno es enorme, pero su gravedad se parece a la de la Tierra.',
      journalHint: 'Pesa a Astro en el planeta de los anillos.',
      goal: 'Toca Saturno. También es enorme… ¿Astro pesará tanto como en Júpiter?',
    },
  ],

  challenges: [
    {
      level: 1,
      title: 'Tamaños',
      intro: { id: 'grav-l1-intro', text: 'Toca los planetas del más chico al más grande.' },
      hints: [
        { id: 'grav-l1-hint-1', text: '¿Cuál es el más chico de todos?' },
        { id: 'grav-l1-hint-2', text: 'Mercurio es más chico que la Tierra; Júpiter es el más grande.' },
        { id: 'grav-l1-hint-3', text: 'Te señalo cuál sigue.' },
      ],
      planets: ['mercury', 'earth', 'uranus', 'jupiter'],
      sizeFacts: {
        mercury: 'Mercurio mide menos de la mitad de ancho que la Tierra.',
        earth: 'La Tierra es nuestra medida: 1 Tierra de ancho.',
        uranus: 'Urano es más grande que la Tierra: mide unas 4 Tierras de ancho.',
        jupiter: 'Júpiter mide unas 11 Tierras de ancho: es el más grande.',
      },
      done: { id: 'grav-l1-done', text: '¡Ordenaste los tamaños! Ganaste una estrella.' },
    },
    {
      level: 2,
      title: '¿Dónde pesarías más?',
      intro: { id: 'grav-l2-intro', text: 'Antes de medir: toca los planetas de donde pesarías más a donde pesarías menos.' },
      hints: [
        { id: 'grav-l2-hint-1', text: 'Más [[gravedad]], más [[peso]].' },
        { id: 'grav-l2-hint-2', text: 'Júpiter tiene la gravedad más fuerte; Marte, de las más débiles.' },
        { id: 'grav-l2-hint-3', text: 'Te señalo cuál sigue.' },
      ],
      planets: ['jupiter', 'earth', 'uranus', 'mars'],
      weightFacts: {
        jupiter: 'En Júpiter pesarías más del doble que en la Tierra.',
        earth: 'En la Tierra pesas lo normal: es nuestra medida.',
        uranus: 'En Urano pesarías un poco menos que en la Tierra: aunque es más grande, su gravedad es algo más débil.',
        mars: 'En Marte pesarías menos de la mitad que en la Tierra.',
      },
      done: { id: 'grav-l2-done', text: '¡Acertaste el orden del peso! Ganaste otra estrella.' },
    },
    {
      level: 3,
      title: 'La mochila de Astro',
      intro: {
        id: 'grav-l3-intro',
        text: 'Mi mochila pesa 30 kg en la Tierra y solo puedo cargar 20 kg. ¿En qué planetas puedo llevarla? Elige todos los que sirven.',
      },
      hints: [
        { id: 'grav-l3-hint-1', text: '¿En qué planetas pesarías mucho menos que en la Tierra?' },
        { id: 'grav-l3-hint-2', text: 'Solo sirven los planetas con la gravedad más débil.' },
        { id: 'grav-l3-hint-3', text: 'Te señalo los que sirven.' },
      ],
      backpack: 30,
      limit: 20,
      done: { id: 'grav-l3-done', text: '¡Astro ya sabe dónde puede llevar su mochila! Tienes las 3 estrellas.' },
    },
  ],

  closing: {
    recap: (answer) =>
      answer === 'No, cambia'
        ? '¡Bien pensado! Tu peso cambia según la gravedad de cada planeta.'
        : `Antes pensabas que ${answer === 'Sí, igual' ? 'pesarías lo mismo' : 'solo cambiaba si el planeta era más grande'}. Ahora sabes que el peso depende de la gravedad, no solo del tamaño.`,
    keyDiscoveries: ['grav-mars', 'grav-jupiter', 'grav-saturn'],
    // Clip real "Así se ve de verdad": enlace a un video corto de la NASA (images.nasa.gov); arranca en start, se puede ver completo
    clip: {
      src: 'https://images-assets.nasa.gov/video/Apollo_11_moonwalk_montage_720p/Apollo_11_moonwalk_montage_720p~mobile.mp4',
      start: 90,
      captions: '/video/mision4.vtt',
      caption: 'Los astronautas del Apolo 11 caminando en la Luna, donde la gravedad es débil (1969).',
      line: 'Mira cómo se mueven: con poca gravedad, cada paso es como un pequeño salto.',
      credit: 'Video: NASA',
    },
    done: { id: 'grav-done', text: '¡Misión cumplida en la báscula interplanetaria!' },
  },
};


export const MISSIONS = {
  orbital,
  sorter,
  eclipse,
  gravity,
};

export const TOTAL_DISCOVERIES = Object.values(MISSIONS).reduce(
  (sum, m) => sum + m.discoveries.length,
  0,
);

export const discoveryById = (missionId, discoveryId) =>
  MISSIONS[missionId].discoveries.find((d) => d.id === discoveryId);
