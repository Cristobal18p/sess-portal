// Página "Acerca de esta app" (Módulo 8). Contenido aprobado el 12 dic 2026.

// Autoría en los créditos: sin nombres personales (decisión del 12 dic).
export const TEAM = 'Estudiantes de Ingeniería en Informática';
export const COURSE = 'Universidad de Panamá · 2026';

// Diagrama de conectividad (§8.1, Módulo 3 del examen): conexión entre el usuario, el dispositivo, la red y el recurso educativo.
// `concept` es el término del módulo; `label`, el nombre para el niño; `text`, lo que hace.
// Sin marcas ni nombres de herramientas (en el informe sí: Netlify, DNS, GitHub, HTTPS).
export const NETWORK_NODES = [
  { id: 'you', icon: '🧒', concept: 'Usuario', label: 'Tú', text: 'Abres el enlace de la app para aprender.' },
  { id: 'pc', icon: '💻', concept: 'Dispositivo', label: 'Tu computadora', text: 'Su navegador pide la app y guarda tu avance.' },
  { id: 'net', icon: '📶', concept: 'Red', label: 'Wi-Fi o cable', text: 'La red de tu casa o escuela lleva el pedido.' },
  { id: 'internet', icon: '🌐', concept: 'Internet', label: 'La gran red', text: 'Lleva tu pedido por el mundo hasta donde vive la app.' },
  {
    id: 'app',
    icon: '🪐',
    concept: 'Recurso educativo',
    label: 'Esta app',
    text: 'Un servidor siempre encendido guarda la app y te la envía por una conexión segura 🔒.',
  },
];

// §8.2
export const SAFETY = [
  { id: 'https', icon: '🔒', title: 'Conexión con candado', text: 'La app siempre viaja protegida, como en un sobre cerrado.' },
  { id: 'noreg', icon: '🙈', title: 'Sin registro', text: 'No te pedimos correo ni contraseña.' },
  { id: 'name', icon: '✏️', title: 'Tu nombre no se guarda', text: 'Solo se usa para crear tu certificado, y luego se borra.' },
  {
    id: 'cookies',
    icon: '🛡️',
    title: 'Sin anuncios ni rastreo',
    text: 'La app no usa cookies ni sigue lo que haces. Los materiales extra vienen de páginas educativas seguras.',
  },
];

// §8.3
export const FOR_ALL = [
  { id: 'voice', icon: '🔊', title: 'Astro lee en voz alta', text: 'En las misiones puedes escuchar cada texto.' },
  { id: 'font', icon: '🔠', title: 'Letra más grande', text: 'En computadora usa A− y A+ arriba; en celular, amplía con dos dedos.' },
  { id: 'keys', icon: '⌨️', title: 'Con teclado', text: 'Todo se puede hacer sin mouse.' },
  { id: 'motion', icon: '🌙', title: 'Menos movimiento', text: 'Si tu computadora pide menos animaciones, la app las calma.' },
];

export const CREDITS = [
  { id: 'team', title: 'Hecho por', text: `${TEAM}. ${COURSE}.` },
  { id: 'art', title: 'Ilustraciones de Astro', text: 'Elaboración propia.' },
  { id: 'materials', title: 'Materiales 🧩', text: 'Juegos, infografía y autoevaluación: elaboración propia del equipo.' },
  { id: 'space', title: 'Fotos y videos del espacio', text: 'NASA (dominio público). Cada foto muestra su crédito en la misión.' },
  { id: 'data', title: 'Datos de los planetas', text: 'NASA.' },
];
