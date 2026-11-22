/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Rellena o actualiza la transcripción de cada entrada de base_conocimiento/diccionario_en_red.json
 * con las reglas de lectura (src/utils/euskeraPhonetics.ts) y reescribe el archivo con su formato.
 * No toca ningún otro campo. Uso: `node src/utils/transcribeNetworkDictionary.ts`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serializeDictionary, transcriptionFor, type NetworkDictionary } from './networkDictionary.ts';

const FILE = fileURLToPath(new URL('../../base_conocimiento/diccionario_en_red.json', import.meta.url));
const data = JSON.parse(readFileSync(FILE, 'utf8')) as NetworkDictionary;

let changed = 0;
for (const family of data.familias) {
  for (const word of family.palabras) {
    const next = transcriptionFor(word.eu);
    if (JSON.stringify(next) !== JSON.stringify(word.transcripcion)) {
      word.transcripcion = next;
      changed++;
    }
  }
}
writeFileSync(FILE, serializeDictionary(data));
console.log(`Transcripciones actualizadas: ${changed}.`);
