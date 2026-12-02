export type CardDeck = 'classic' | 'pink';
export type DeckFilter = 'all' | 'classic' | 'pink';

export interface GameCard {
  id: number;
  text: string;
  deck: CardDeck;
}

/**
 * Mazo completo extraído del PDF:
 * papercraft_cartas_corregidas_y_rosas-v2.pdf
 * - 40 cartas negras (Clásicas)
 * - 20 cartas rosas (Picantes / +18)
 */
export const ALL_PDF_CARDS: GameCard[] = [
  // === PÁGINA 1 (NEGRAS) ===
  { id: 1, deck: 'classic', text: '¿Quién quisieras que nunca adopte un hijo tuyo?' },
  { id: 2, deck: 'classic', text: 'Todos tenemos nuestras cosas, pero uno de nosotros es realmente inmaduro para su edad. ¿Quién?' },
  { id: 3, deck: 'classic', text: '¿Quién se considera mucho más inteligente de lo que en verdad es?' },
  { id: 4, deck: 'classic', text: 'Si todos nos dedicáramos a vivir del stand up, ¿quién se muere de hambre primero?' },
  { id: 5, deck: 'classic', text: 'Vuelve la colimba. ¿Quién se pega un tiro en el pie para no hacerla?' },
  { id: 6, deck: 'classic', text: 'Tenés que pegarle una trompada en la cara a uno de nosotros. ¿A quién?' },
  { id: 7, deck: 'classic', text: '¿Quién de nosotros se cree mejor que todos los demás?' },
  { id: 8, deck: 'classic', text: 'De un día para el otro, el mundo se queda sin Internet. ¿Quién se mata primero?' },
  { id: 9, deck: 'classic', text: 'Somos los biólogos más capaces del planeta. ¿Quién inventa un virus para después vender la cura?' },
  { id: 10, deck: 'classic', text: 'Estás en una situación complicada. ¿A quién no le pedís consejo?' },
  { id: 11, deck: 'classic', text: '¿Quién de nosotros odia su vida?' },
  { id: 12, deck: 'classic', text: '¿Quién de nosotros cree que la Tierra es plana?' },
  { id: 13, deck: 'classic', text: '¿A quién de nosotros no te animarías a hacer enojar?' },
  { id: 14, deck: 'classic', text: '¿Quién lee la Biblia?' },
  { id: 15, deck: 'classic', text: 'Vamos a jugar a un juego nuevo. ¿Quién tarda más en entender las reglas?' },
  { id: 16, deck: 'classic', text: 'Alquilamos una casa en la costa y está todo listo. ¿Quién se baja a último momento?' },

  // === PÁGINA 2 (NEGRAS) ===
  { id: 17, deck: 'classic', text: 'Uno de nosotros tiene un hijo no reconocido. ¿Quién?' },
  { id: 18, deck: 'classic', text: 'Uno de nosotros tiene una doble vida. ¿Quién?' },
  { id: 19, deck: 'classic', text: '¡Nos acabamos de enterar de un secreto tremendo! ¿Quién es el primero en contarlo?' },
  { id: 20, deck: 'classic', text: 'Trabajamos en una cadena de comida rápida. ¿Quién escupe en la comida?' },
  { id: 21, deck: 'classic', text: 'El día que la ciencia descubra cómo agregarnos otro set de genitales, ¿quién es el primero en la fila?' },
  { id: 22, deck: 'classic', text: 'Todos tenemos un equipo a cargo. ¿Quién maltrata más a sus empleados?' },
  { id: 23, deck: 'classic', text: 'Uno de nosotros, secretamente, le desea la muerte a todos los demás. ¿Quién?' },
  { id: 24, deck: 'classic', text: 'Nos despertamos en una isla desierta sin ningún tipo de alimento. ¿Quién propone que nos comamos a uno de nosotros?' },
  { id: 25, deck: 'classic', text: 'Uno de nosotros no entiende la gracia de este juego, pero se ríe de compromiso para no quedar como el ojete. ¿Quién?' },
  { id: 26, deck: 'classic', text: 'Estamos todos en cuarentena contagiados con un virus mortal e intratable. ¿Quién se escapa y genera una epidemia?' },
  { id: 27, deck: 'classic', text: 'A todos nos da miedo subirnos al auto cuando maneja...' },
  { id: 28, deck: 'classic', text: 'Escalando el monte Everest, nos topamos con el yeti. Para nuestro asombro, es increíblemente parecido a...' },
  { id: 29, deck: 'classic', text: 'Necesitamos a alguien para comandar a nuestras tropas. Por favor, que no sea...' },
  { id: 30, deck: 'classic', text: 'Fuimos apóstoles. ¿Quién fue Judas?' },
  { id: 31, deck: 'classic', text: 'Nos ofrecen darnos mil dólares por cada cucharada de mierda que comamos. ¿Quién está dispuesto a hacerse rico?' },
  { id: 32, deck: 'classic', text: 'Somos estrellas de rock. ¿Quién es el primero en morir de sobredosis?' },

  // === PÁGINA 3 (8 NEGRAS) ===
  { id: 33, deck: 'classic', text: 'Volvemos de vacaciones y uno de nosotros tiene unos kilitos de más. ¿Quién se lo hace notar inmediatamente?' },
  { id: 34, deck: 'classic', text: 'Satán nos ofrece cumplir todos nuestros deseos a cambio de nuestra alma. ¿Quién agarra?' },
  { id: 35, deck: 'classic', text: 'Descubren la fórmula para la inmortalidad. ¿A quién se la niegan para beneficio de toda la humanidad?' },
  { id: 36, deck: 'classic', text: 'Uno de nosotros está enamorado secretamente de otro de nosotros. ¿Quién?' },
  { id: 37, deck: 'classic', text: 'Cada uno publica un libro con su propia autobiografía. ¿Cuál te interesa menos?' },
  { id: 38, deck: 'classic', text: 'Estamos en la cárcel. ¿Quién es el primero en prostituirse por protección?' },
  { id: 39, deck: 'classic', text: 'Ponen nuestros rostros en billetes. ¿A quién le toca el billete más bajo?' },
  { id: 40, deck: 'classic', text: 'Ya es posible la clonación humana. ¿Quién se clonaría para tener un compañero de equipo?' },

  // === PÁGINA 3 (8 ROSAS) ===
  { id: 41, deck: 'pink', text: '¿Quién de nosotros tendría sexo con un animal?' },
  { id: 42, deck: 'pink', text: '¿Quién de nosotros se masturbó más veces el año pasado?' },
  { id: 43, deck: 'pink', text: '¿En el historial porno de quién encontraríamos las cosas más raras?' },
  { id: 44, deck: 'pink', text: '¿Con quién de nosotros JAMÁS participarías en un trío?' },
  { id: 45, deck: 'pink', text: 'Uno de ustedes quiere garchar conmigo. ¿Quién?' },
  { id: 46, deck: 'pink', text: 'Uno de nosotros es MUY irresponsable a la hora de cuidarse durante el sexo. ¿Quién?' },
  { id: 47, deck: 'pink', text: 'Uno de nosotros tuvo gonorrea, clamidia y sífilis. ¿Quién?' },
  { id: 48, deck: 'pink', text: 'De ahora en más, siempre que tengas un orgasmo, vas a ver la cara de uno de nosotros. Ojalá que no sea la de...' },

  // === PÁGINA 4 (12 ROSAS ÚNICAS) ===
  { id: 49, deck: 'pink', text: 'Por un millón de dólares, uno de nosotros se cogería a uno de sus padres. ¿Quién?' },
  { id: 50, deck: 'pink', text: '¿Quién de nosotros JAMÁS participaría en una orgía?' },
  { id: 51, deck: 'pink', text: 'A uno de nosotros lo excita la idea de acostarse con personas casadas. ¿A quién?' },
  { id: 52, deck: 'pink', text: 'Uno de nosotros se masturba pensando en el/la presidente. ¿Quién?' },
  { id: 53, deck: 'pink', text: 'Ya es posible la clonación humana. ¿Quién se clona para poder coger consigo mismo?' },
  { id: 54, deck: 'pink', text: 'Los genitales de uno de nosotros son el molde de juguetes sexuales. ¿Los de quién?' },
  { id: 55, deck: 'pink', text: '¿Quién es el más egoísta en la cama?' },
  { id: 56, deck: 'pink', text: '¿A quién le encantaría organizar una orgía entre nosotros ahora mismo?' },
  { id: 57, deck: 'pink', text: '¿A quién le da asquito hacer sexo oral?' },
  { id: 58, deck: 'pink', text: 'Uno de nosotros es, secretamente, una estrella porno conocida como «Beso Negro» Jones. ¿Quién?' },
  { id: 59, deck: 'pink', text: 'Uno de nosotros fue virgen por mucho más tiempo del que reconoce. ¿Quién?' },
  { id: 60, deck: 'pink', text: 'Uno de nosotros se masturba mirando a su pareja con otras personas. ¿Quién?' },
  { id: 61, deck: 'pink', text: '¿A quién le daría menos culpa acostarse con la expareja de un amigo?' },
];

/**
 * Baraja usando algoritmo Fisher-Yates (100% aleatorio) y toma `count` cartas.
 */
export function drawRandomRound(filter: DeckFilter = 'all', count = 20): GameCard[] {
  const pool =
    filter === 'all'
      ? [...ALL_PDF_CARDS]
      : ALL_PDF_CARDS.filter((c) => c.deck === filter);

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, Math.min(count, pool.length));
}
