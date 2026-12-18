export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  creadaEn: string;
}

export const MAX_CARTA_LENGTH = 500;
const MAX_STORED_LETTERS = 50;

type PlantillaSanta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} de ${ciudad}:\n\n` +
    `Muchas gracias por enviarme tu carta hasta el Polo Norte. Los elfos del taller la leyeron con una gran sonrisa mientras envolvían los últimos paquetes, y hasta Rodolfo iluminó la sala con su nariz roja de la emoción.\n\n` +
    `Ya anotamos tu ciudad en la ruta especial de nuestro trineo para la Nochebuena. Sigue compartiendo alegría con quienes te rodean.\n\n` +
    `Con todo mi cariño,\nSanta Claus`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre}! Qué alegría recibir noticias tuyas desde ${ciudad}.\n\n` +
    `Agradezco mucho tus palabras y el cariño con el que escribiste tu carta. Aquí en el Polo Norte estamos afinando las campanillas del trineo, mientras los elfos revisan cada detalle de la lista y Rodolfo practica su vuelo nocturno.\n\n` +
    `Mantén viva la ilusión de estas fiestas; muy pronto pasaremos volando sobre los tejados de ${ciudad}.\n\n` +
    `Un abrazo navideño,\nSanta Claus`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre} en ${ciudad}:\n\n` +
    `¡Tu carta llegó volando directamente a mi escritorio junto a una taza de chocolate caliente! Te agradezco de corazón por tomarte el tiempo de escribirme.\n\n` +
    `Los elfos ya guardaron tu carta en el archivo dorado del taller y Rodolfo me pidió que te envíe un saludo especial antes de enganchar el trineo para el gran viaje.\n\n` +
    `¡Que tengas una Navidad llena de luz y calidez!\nCon afecto,\nSanta Claus`,

  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Saludos hasta ${ciudad}, querido/a ${nombre}.\n\n` +
    `Gracias por tu hermosa carta; mensajes como el tuyo hacen que el frío del Polo Norte se sienta mucho más cálido. Los elfos se pusieron a cantar villancicos apenas la escucharon, y el trineo ya brilla listo para despegar guiado por Rodolfo.\n\n` +
    `Sigue soñando en grande y disfrutando de estos días tan especiales.\n\n` +
    `Siempre tuyo,\nSanta Claus`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre} de ${ciudad}:\n\n` +
    `¡Qué emoción recibir tu correspondencia navideña! Agradezco sinceramente cada línea que me escribiste.\n\n` +
    `Hoy mismo los elfos ajustaron las riendas del trineo y Rodolfo se aseguró de tener mucha energía para cruzar los cielos rumbo a ${ciudad}. Tu carta ya ocupa un lugar muy especial junto a la chimenea del Polo Norte.\n\n` +
    `¡Feliz Navidad y felices fiestas!\nCon cariño,\nSanta Claus`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus a partir de plantillas en español.
 * Diseñada para poder reemplazarse fácilmente en el futuro por una llamada a un modelo de IA.
 */
export function generarRespuesta(input: CartaInput): string {
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  return PLANTILLAS_SANTA[indice](input);
}

const globalForSanta = globalThis as typeof globalThis & {
  __cartasSanta?: CartaRegistro[];
};

function getStore(): CartaRegistro[] {
  if (!globalForSanta.__cartasSanta) {
    globalForSanta.__cartasSanta = [];
  }
  return globalForSanta.__cartasSanta;
}

export function guardarCarta(input: CartaInput, respuesta: string): CartaRegistro {
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    creadaEn: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(registro);
  if (store.length > MAX_STORED_LETTERS) {
    store.length = MAX_STORED_LETTERS;
  }

  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getStore()];
}
