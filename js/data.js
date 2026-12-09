// Todos los textos de la página. Cambia aquí lo que quieras; la escena 3D no se toca.

export const PROFILE = {
  name: 'Rafa',
  brand: 'Estudio Estadio',
  role: 'Programador · Capitán Tricampeón · Gamer · Meta & Triunfo',
  intro:
    'Pasa a mi estudio: programo con vista a la cancha de básquet bajo la lluvia, guardo mis trofeos en la vitrina y tengo clara mi meta.',
  tags: ['Programación', 'Básquet', 'Videojuegos', 'Disciplina']
};

export const ZONES = [
  {
    id: 0,
    name: 'Estación Dev',
    subtitle: 'Mi centro de mando con vista a la cancha bajo la lluvia.',
    camX: 0,
    camY: 2.35,
    camZ: 7.4,
    lookX: 0,
    lookY: 1.35,
    lookZ: 0
  },
  {
    id: 1,
    name: 'Vitrina & Trofeos',
    subtitle: 'Capitán y campeón tres años seguidos, y gamer competitivo.',
    camX: 12,
    camY: 2.35,
    camZ: 7.4,
    lookX: 12,
    lookY: 1.45,
    lookZ: 0
  },
  {
    id: 2,
    name: 'Núcleo León',
    subtitle: 'Fuerza, liderazgo y determinación: mis habilidades.',
    camX: 24,
    camY: 2.4,
    camZ: 7.4,
    lookX: 24,
    lookY: 1.5,
    lookZ: 0
  },
  {
    id: 3,
    name: 'Estudios & Meta',
    subtitle: 'La universidad, una carrera en programación y la meta.',
    camX: 36,
    camY: 2.45,
    camZ: 7.6,
    lookX: 36,
    lookY: 1.55,
    lookZ: 0
  }
];

export const OVERVIEW_CAMERA = {
  camX: 18,
  camY: 13,
  camZ: 25,
  lookX: 18,
  lookY: 0.6,
  lookZ: -1.5
};

export const INTERACTIVE_ITEMS = {
  programmer: {
    label: 'Yo Programando',
    badge: 'ZONA 01 // IDENTIDAD DEV',
    title: 'Yo Programando frente al Estadio',
    desc: 'Mi centro de mando diario con vista a la cancha de básquet bajo la lluvia. Me apasiona programar código limpio, mantener mi cuarto ordenado y cumplir cada meta.',
    stats: [
      'Mentalidad: Responsable y orientado a cumplir metas',
      'Ambiente ideal: Lluvia + Lolabúm - Ventana + Monster',
      'Objetivo: Convertir ideas en software real'
    ]
  },
  gamer_pc: {
    label: 'PC Gamer + Laptop',
    badge: 'HARDWARE // SETUP',
    title: 'PC Gamer RGB + Laptop',
    desc: 'Mi estación dual de alto rendimiento: PC Gamer con iluminación personalizada para programar y jugar videojuegos, acompañada de mi laptop para estudiar.',
    stats: [
      'Setup Dual: Torre Gamer RGB + Laptop portátil',
      'Uso: Desarrollo de software, proyectos y gaming competitivo',
      'Orden: Escritorio siempre limpio y organizado'
    ]
  },
  monster_cans: {
    label: 'Latas Monster',
    badge: 'ENERGÍA // ESCRITORIO',
    title: 'Latas de Monster Energy',
    desc: 'Un par de latas de Monster bien frías en el escritorio para acompañar las sesiones intensas de programación, estudio y videojuegos.',
    stats: [
      'Clásica Verde & Ultra Azul en el setup',
      'Compañeras de estudio nocturno bajo la lluvia'
    ]
  },
  lego_collection: {
    label: 'LEGO Básquet',
    badge: 'PASIÓN // COLECCIÓN',
    title: 'Figura LEGO de Básquet & Bloques',
    desc: 'En mi cuarto ordenado destacan mis figuras de LEGO, especialmente mi minifigura de básquet con camiseta y balón. Armar piezas refleja cómo programo: bloque a bloque.',
    stats: [
      'Destacado: Minifigura LEGO jugador de básquet',
      'Estilo: Colección organizada en vitrina',
      'Filosofía: Cada pieza cuenta para llegar a la meta'
    ]
  },
  lolabum_album: {
    label: 'Lolabúm - Ventana',
    badge: 'MÚSICA // ÁLBUM FAVORITO',
    title: 'Lolabúm — Ventana',
    desc: 'El álbum "Ventana" de Lolabúm es la banda sonora perfecta cuando cae la lluvia afuera del estadio y estoy programando o descansando en mi cuarto.',
    stats: [
      'Álbum: Ventana — Lolabúm',
      'Mood: Lluvia en la ventana + concentración total',
      'Tip: Activa el botón "Música" arriba para ambiente lo-fi'
    ]
  },
  series_easter_egg: {
    label: 'GoT & Rick y Morty',
    badge: 'ENTRETENIMIENTO // SERIES',
    title: 'Juego de Tronos & Rick y Morty',
    desc: 'Después de cumplir con todas mis responsabilidades, disfruto grandes historias épicas como Game of Thrones y la ciencia ficción de Rick & Morty.',
    stats: [
      'Épica y estrategia: Game of Thrones',
      'Ciencia ficción y multiversos: Rick y Morty',
      'Balance: Trabajo duro + buen descanso'
    ]
  },
  basketball_trophies: {
    label: 'Trofeos Básquet (x3)',
    badge: 'ZONA 02 // TRICAMPEONATO',
    title: 'Trofeos de Básquet (Capitán x3)',
    desc: 'Fui capitán del equipo de mi colegio y junto a mi curso ganamos el campeonato 3 años seguidos. El básquet me enseñó liderazgo, disciplina y a disfrutar el triunfo.',
    stats: [
      'Rol: Capitán del equipo del colegio',
      'Logro: Campeón 3 años consecutivos con mi curso',
      'Valor: Trabajo en equipo y constancia'
    ]
  },
  gaming_trophy: {
    label: 'Trofeo Videojuegos',
    badge: 'ZONA 02 // GAMING',
    title: 'Trofeo de Videojuegos',
    desc: 'Además del básquet, soy muy bueno en los videojuegos. Este trofeo gamer representa mi nivel competitivo, reflejos rápidos y mentalidad ganadora en cada partida.',
    stats: [
      'Habilidad: Gran nivel en videojuegos competitivos',
      'Cualidades: Estrategia rápida, precisión y enfoque',
      'Setup: PC Gamer lista para cualquier reto'
    ]
  },
  medals_wall: {
    label: 'Muro de Medallas',
    badge: 'VITRINA // DISCIPLINA',
    title: 'Cuarto de Medallas y Orden',
    desc: 'Cada medalla en mi cuarto representa horas de entrenamiento y compromiso. Me gusta tener todo ordenado y en su lugar para tener claridad mental.',
    stats: [
      'Colección: Medallas de torneos y logros escolares',
      'Hábito: Cuarto limpio, ordenado y funcional',
      'Actitud: Cumplir siempre con todo'
    ]
  },
  skills_core: {
    label: 'Núcleo León & Habilidades',
    badge: 'ZONA 03 // EMBLEMA DE LEÓN',
    title: 'Núcleo de Habilidades — El León',
    desc: 'El símbolo del León representa fuerza, liderazgo y determinación. Alrededor orbitan mis habilidades principales: Programación, Básquet, Videojuegos y Disciplina.',
    stats: [
      '💻 Programación: Construcción de software y web 3D',
      '🏀 Básquet & Liderazgo: Capitán tricampeón',
      '🎮 Videojuegos: Destreza competitiva y estrategia',
      '🦁 Disciplina & Orden: Responsabilidad hasta la meta'
    ]
  },
  music_skill: {
    label: 'Música & Lluvia',
    badge: 'RITMO // LOLABÚM - VENTANA',
    title: 'Música (Lolabúm - Ventana) & Lluvia',
    desc: 'Escuchar música como el álbum "Ventana" de Lolabúm mientras llueve en el estadio multiplica mi enfoque al programar y entrenar.',
    stats: [
      'Álbum destacado: Lolabúm — Ventana',
      'Tip: Activa "Lluvia" y "Música" arriba a la derecha'
    ]
  },
  studies_portal: {
    label: 'Universidad & Carrera',
    badge: 'ZONA 04 // FUTURO',
    title: 'Carrera Universitaria & Programación',
    desc: 'Mi próximo gran salto: ingresar a una buena universidad, seguir una sólida carrera en programación y construir un futuro lleno de éxitos.',
    stats: [
      'Meta académica: Buena universidad y carrera tech',
      'Profesión: Programador / Desarrollador de alto nivel',
      'Visión: Tener éxito en todo lo que me proponga'
    ]
  },
  finish_line: {
    label: 'Meta & Triunfo',
    badge: 'META // FELICIDAD',
    title: 'Llegar a la Meta y Disfrutar el Triunfo',
    desc: 'Mi objetivo final es tener todo lo necesario para ser feliz, sentirme orgulloso del camino recorrido, cumplir con todo y disfrutar el triunfo.',
    stats: [
      'Propósito: Éxito integral y felicidad',
      'Promesa personal: Siempre llegar a la meta',
      'Recompensa: Disfrutar el triunfo merecido'
    ]
  }
};
