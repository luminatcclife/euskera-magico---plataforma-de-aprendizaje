/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Diccionario oficial Euskera Batua pedagógico con fonética y notas gramaticales.
 */

import { DictionaryEntry } from '../types';

export const OFFICIAL_BATUA_DICTIONARY: DictionaryEntry[] = [
  {
    id: 'dict-01',
    wordEu: 'Kaixo',
    pron: 'kái-sho',
    wordEs: 'Hola',
    category: 'Agurrak / Saludos',
    exampleEu: 'Kaixo, zer moduz zaude?',
    exampleEs: 'Hola, ¿cómo estás?',
    notes: 'Saludo informal para cualquier momento del día. La x suena palatal, como la "sh" inglesa.',
    areaId: 3
  },
  {
    id: 'dict-02',
    wordEu: 'Egun on',
    pron: 'e-gún on',
    wordEs: 'Buenos días',
    category: 'Agurrak / Saludos',
    exampleEu: 'Egun on guztioi!',
    exampleEs: '¡Buenos días a todos y todas!',
    notes: 'Compuesto por "egun" (día) y "on" (bueno). Se usa hasta el mediodía / comida.',
    areaId: 3
  },
  {
    id: 'dict-03',
    wordEu: 'Arratsalde on',
    pron: 'a-rra-tsál-de on',
    wordEs: 'Buenas tardes',
    category: 'Agurrak / Saludos',
    exampleEu: 'Arratsalde on, andereño.',
    exampleEs: 'Buenas tardes, profesora.',
    notes: '"Arratsalde" (tarde) + "on" (bueno). La "ts" es sibilante africada apical.',
    areaId: 3
  },
  {
    id: 'dict-04',
    wordEu: 'Gabon',
    pron: 'ga-bón',
    wordEs: 'Buenas noches',
    category: 'Agurrak / Saludos',
    exampleEu: 'Gabon eta ondo lo egin.',
    exampleEs: 'Buenas noches y que duermas bien.',
    notes: 'Contracción de "gau" (noche) y "on" (bueno).',
    areaId: 3
  },
  {
    id: 'dict-05',
    wordEu: 'Eskerrik asko',
    pron: 'es-ké-rrik ás-ko',
    wordEs: 'Muchas gracias',
    category: 'Adeitasuna / Cortesía',
    exampleEu: 'Eskerrik asko zure laguntzagatik.',
    exampleEs: 'Muchas gracias por tu ayuda.',
    notes: '"Esker" (agradecimiento) + partitivo "-ik" + "asko" (mucho): literalmente, «mucho de agradecimiento».',
    areaId: 3
  },
  {
    id: 'dict-06',
    wordEu: 'Mesedez',
    pron: 'me-sé-des',
    wordEs: 'Por favor',
    category: 'Adeitasuna / Cortesía',
    exampleEu: 'Kafesne bat, mesedez.',
    exampleEs: 'Un café con leche, por favor.',
    notes: 'La z final se pronuncia como una s predorsal suave.',
    areaId: 3
  },
  {
    id: 'dict-07',
    wordEu: 'Liburu',
    pron: 'li-bú-ru',
    wordEs: 'Libro',
    category: 'Objektuak / Objetos',
    exampleEu: 'Mirenek liburu bat erosi du.',
    exampleEs: 'Miren ha comprado un libro.',
    notes: 'En singular con artículo es "liburua". Como objeto directo no lleva sufijo ergativo.',
    areaId: 4
  },
  {
    id: 'dict-08',
    wordEu: 'Kafesne',
    pron: 'ka-fés-ne',
    wordEs: 'Café con leche',
    category: 'Edariak / Bebidas',
    exampleEu: 'Nik kafesnea edaten dut goizero.',
    exampleEs: 'Yo bebo café con leche todas las mañanas.',
    notes: 'Unión de "kafe" + "esne" (leche). Con artículo: "kafesnea".',
    areaId: 4
  },
  {
    id: 'dict-09',
    wordEu: 'Etxe',
    pron: 'é-txe',
    wordEs: 'Casa',
    category: 'Lekuak / Lugares',
    exampleEu: 'Gure etxea Donostian dago.',
    exampleEs: 'Nuestra casa está en San Sebastián.',
    notes: 'La "tx" suena como la "ch" en español. En caso inesivo (en casa): "etxean".',
    areaId: 4
  },
  {
    id: 'dict-10',
    wordEu: 'Irakurri',
    pron: 'i-ra-kú-rri',
    wordEs: 'Leer',
    category: 'Aditzak / Verbos',
    exampleEu: 'Egunero euskarazko albisteak irakurtzen ditut.',
    exampleEs: 'Todos los días leo noticias en euskera.',
    notes: 'Verbo transitivo. El sujeto que lee lleva siempre caso NORK (-k / -ek).',
    areaId: 5
  },
  {
    id: 'dict-11',
    wordEu: 'Edan',
    pron: 'e-dán',
    wordEs: 'Beber',
    category: 'Aditzak / Verbos',
    exampleEu: 'Ura edaten dugu.',
    exampleEs: 'Bebemos agua.',
    notes: 'Verbo transitivo. Raíz en presente habitual: "edaten".',
    areaId: 5
  },
  {
    id: 'dict-12',
    wordEu: 'Jan',
    pron: 'yan',
    wordEs: 'Comer',
    category: 'Aditzak / Verbos',
    exampleEu: 'Zer jan duzu gaur bazkarian?',
    exampleEs: '¿Qué has comido hoy en el almuerzo?',
    notes: 'La "j" suena como la "y" de «yo». En muchas zonas se dice como la jota castellana, y también vale.',
    areaId: 5
  },
  {
    id: 'dict-13',
    wordEu: 'Hogei',
    pron: 'o-gé-i',
    wordEs: 'Veinte',
    category: 'Zenbakiak / Números',
    exampleEu: 'Hogei ikasle daude gelan.',
    exampleEs: 'Hay veinte alumnos en el aula.',
    notes: 'Base del sistema vigesimal vasco. La h no suena en el sur; en el norte se aspira. Las dos valen en batua.',
    areaId: 4
  },
  {
    id: 'dict-14',
    wordEu: 'Hogeita hamabost',
    pron: 'o-gei-ta a-ma-bóst',
    wordEs: 'Treinta y cinco',
    category: 'Zenbakiak / Números',
    exampleEu: 'Hogeita hamabost urte ditut.',
    exampleEs: 'Tengo treinta y cinco años.',
    notes: 'Estructura vigesimal: 20 (hogei) + eta (y) + 15 (hamabost).',
    areaId: 4
  },
  {
    id: 'dict-15',
    wordEu: 'Berrogei',
    pron: 'be-rro-gé-i',
    wordEs: 'Cuarenta',
    category: 'Zenbakiak / Números',
    exampleEu: 'Berrogei minutu iraungo du saioak.',
    exampleEs: 'La sesión durará cuarenta minutos.',
    notes: 'Literalmente: dos veces veinte (ber- + hogei).',
    areaId: 4
  }
];
