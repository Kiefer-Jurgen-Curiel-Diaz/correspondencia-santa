export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

type PlantillaRespuesta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre}, ¡qué alegría tan grande recibir tu carta desde ${ciudad}! Muchas gracias por tomarte el tiempo de escribirme con tanto cariño.\n\nAquí en el Polo Norte, los elfos acaban de guardar tu mensaje en nuestro libro dorado del taller y no dejan de sonreír. Mientras tanto, Rodolfo ensaya sus vuelos nocturnos con su nariz brillante para guiar el trineo sobre ${ciudad} la noche de Navidad.\n\nSigue llenando tus días de bondad y alegría. ¡Nos vemos muy pronto bajo las estrellas!`,

  ({ nombre, ciudad }) =>
    `¡Ho, ho, ho! Estimado/a ${nombre}, gracias de corazón por esta carta tan especial que llegó volando desde ${ciudad}.\n\nLos elfos carpinteros y yo hicimos una pausa con chocolate caliente para leer cada palabra que escribiste. El trineo ya está casi listo y bien pulido, y Rodolfo lidera el equipo con mucho entusiasmo para asegurarse de no pasar por alto ${ciudad}.\n\nGuarda un poco de ilusión junto al árbol; la magia navideña ya va en camino.`,

  ({ nombre, ciudad }) =>
    `Hola, ${nombre}. Recibí tu carta en mi escritorio nevado y quiero agradecerte sinceramente por compartir tus deseos conmigo desde ${ciudad}.\n\nMis fieles elfos organizaron tu sobre con un sello especial de escarcha y caramelo. Antes de que caiga la Nochebuena, engancharé a Rodolfo y al resto de los renos al trineo para recorrer el cielo rumbo a ${ciudad}.\n\nNunca dejes de creer en los pequeños gestos de cariño, porque son el verdadero corazón de la Navidad.`,

  ({ nombre, ciudad }) =>
    `Apreciado/a ${nombre} en ${ciudad}: ¡muchísimas gracias por tu hermosa carta! Me emocionó muchísimo leer tus palabras desde tan lejos.\n\nEn el taller reina un bullicio alegre: los elfos envuelven sorpresas entre villancicos mientras reviso la ruta del trineo junto a Rodolfo, quien ya ilumina la pista de despegue con su nariz roja.\n\nTe envío un abrazo abrigado de Polo Norte y mis mejores deseos para ti y todos los tuyos en ${ciudad}.`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre}, ¡gracias por escribirme desde ${ciudad}! Tu carta llegó justo a tiempo sobre el escritorio de roble del Polo Norte.\n\nLos elfos mensajeros la colocaron en primer lugar para que yo la leyera antes de revisar las listas de Navidad. El trineo ya reluce bajo la aurora boreal y Rodolfo está impaciente por emprender el viaje hacia ${ciudad}.\n\nQue la calidez, la paz y la alegría iluminen tu hogar durante todas estas fiestas.`,
];

function limpiarTexto(valor: string): string {
  return valor.trim().replace(/\s+/g, " ");
}

/**
 * Genera la respuesta festiva de Santa sin usar IA.
 *
 * Para conectar un modelo de IA más adelante, basta con convertir esta
 * función en `async` (devolviendo `Promise<string>`) y reemplazar la selección
 * de plantillas por la llamada al SDK del modelo deseado.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const nombreLimpio = limpiarTexto(nombre);
  const ciudadLimpia = limpiarTexto(ciudad);
  const cartaLimpia = limpiarTexto(carta);

  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const plantilla = PLANTILLAS_SANTA[indice];

  return plantilla({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    carta: cartaLimpia,
  });
}
