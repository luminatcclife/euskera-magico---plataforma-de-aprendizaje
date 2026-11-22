/**
 * Formato y trazabilidad del diccionario en red (base_conocimiento/diccionario_en_red.json).
 *
 * - Transcripción: cada entrada lleva la que dan las reglas de lectura de la base, y las
 *   sibilantes z/s/x y tz/ts/tx quedan distinguidas como pide la norma 87 (cap. 01).
 * - Trazabilidad: cada raíz y cada palabra cita una sección de la base donde aparecen la forma
 *   y al menos una de sus traducciones. Lo que la base no recoge (forma, traducción, pieza o
 *   transcripción) se ha contrastado en una obra externa de la bibliografía, o lleva
 *   «⚠ comprobar». Las piezas (sufijos y prefijos) están explicadas en algún capítulo.
 * - Audio: el plan declara fuente y licencia; si una palabra ya tiene audio, el archivo existe.
 *
 * Se ejecuta sin dependencias: `node --test src/utils/networkDictionary.test.ts`.
 * No comprueba que el contenido lingüístico sea correcto: eso requiere revisión de un especialista.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  audioFileName,
  contrastUrl,
  transcriptionFor,
  type ContrastCheck,
  type DictionarySource,
  type NetworkDictionary,
} from './networkDictionary.ts';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const KB_DIR = `${ROOT}base_conocimiento/`;
const read = (file: string) => readFileSync(`${KB_DIR}${file}`, 'utf8');
const index = JSON.parse(read('indice.json')) as { documentos: { id: string; archivo: string }[] };
const data = JSON.parse(read('diccionario_en_red.json')) as NetworkDictionary;
const words = data.familias.flatMap((f) => f.palabras.map((p) => ({ ...p, raiz: f.raiz })));
const REGENERATE = 'regenera con `node src/utils/transcribeNetworkDictionary.ts`';

/** Texto sin marcas de Markdown. */
const plain = (text: string) => text.replace(/[*_\\`]/g, '').replace(/\s+/g, ' ');

/**
 * Secciones de cada documento, por su título. Un título ## o ### abarca hasta el siguiente del
 * mismo nivel o superior; el título # abarca solo la entrada del capítulo, antes del primer ##.
 */
const sections = new Map<string, Map<string, string>>();
for (const doc of index.documentos) {
  const lines = read(doc.archivo).split('\n');
  const found = new Map<string, string>();
  lines.forEach((line, i) => {
    const heading = line.match(/^(#{1,3}) (.+)$/);
    if (!heading) return;
    const level = heading[1].length;
    let end = i + 1;
    while (end < lines.length) {
      const next = lines[end].match(/^(#{1,3}) /);
      if (next && (level === 1 || next[1].length <= level)) break;
      end++;
    }
    found.set(plain(heading[2]).trim(), plain(lines.slice(i + 1, end).join('\n')));
  });
  sections.set(doc.id, found);
}
const allText = plain(index.documentos.map((d) => read(d.archivo)).join('\n'));
const bibliography = new Set(Array.from(read('17_bibliografia.md').matchAll(/^\| (\[[A-Za-z][\w-]*\]) \|/gm)).map((m) => m[1]));
const CHECKS: ContrastCheck[] = ['forma', 'traduccion', 'pieza', 'transcripcion'];
/** Qué se ha comprobado fuera de la base para una palabra. */
const contrasted = (word: { contrastado?: { comprueba: ContrastCheck[] }[] }) =>
  new Set((word.contrastado ?? []).flatMap((c) => c.comprueba));

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** La forma aparece como palabra entera (también con artículo: eguerdi → eguerdia). */
const hasForm = (text: string, form: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escape(form)}a?(?![\\p{L}\\p{N}])`, 'iu').test(text);
/** Traducciones separadas por coma o punto y coma; lo que va entre paréntesis es aclaración. */
const alternatives = (es: string) =>
  es
    .replace(/\([^)]*\)/g, '')
    .split(/[,;]/)
    .map((a) => a.trim())
    .filter(Boolean);
const hasMeaning = (text: string, es: string) =>
  alternatives(es).some((a) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(a)}(?![\\p{L}\\p{N}])`, 'iu').test(text));

function citedTexts(label: string, sources: DictionarySource[]): string[] {
  return sources.map((s) => {
    const doc = sections.get(s.documento);
    assert.ok(doc, `${label}: el documento ${s.documento} no existe`);
    const text = doc!.get(s.seccion);
    assert.ok(text !== undefined, `${label}: no existe la sección «${s.seccion}» en ${s.documento}`);
    return text!;
  });
}

/** Cuántas veces aparece cada sibilante en la grafía y en la transcripción (regla V.2 de [EBAZ]). */
function sibilants(eu: string, afi: string) {
  let graph = eu.toLowerCase().replace(/[^a-zñü]/g, '');
  let sound = afi;
  const count = (text: string, piece: string) => text.split(piece).length - 1;
  const result: Record<string, [number, number]> = {};
  for (const [letters, ipa] of [['tz', 't͡s̻'], ['ts', 't͡s̺'], ['tx', 't͡ʃ']]) {
    result[letters] = [count(graph, letters), count(sound, ipa)];
    graph = graph.split(letters).join('·');
    sound = sound.split(ipa).join('·');
  }
  for (const [letter, ipa] of [['z', 's̻'], ['s', 's̺'], ['x', 'ʃ']]) result[letter] = [count(graph, letter), count(sound, ipa)];
  return result;
}

/** Símbolos que usa el conversor: letras, diacríticos de z/s, africadas y diptongos, sílabas. */
const IPA_SYMBOLS = /^[\/ .abdefgijklmnoprstuwxhcɟʎɲɾŋʃ̺̻̯͡]+$/u;

test('el diccionario declara su formato de transcripción y su plan de audio', () => {
  assert.equal(data.version, 2);
  assert.ok(existsSync(`${ROOT}${data.transcripcion.generador}`), 'el generador de la transcripción existe');
  citedTexts('transcripción', data.transcripcion.fuentes);
  const { fuente, carpeta, plan, comprobar } = data.audio;
  assert.ok(fuente.nombre && fuente.licencia && fuente.voces && fuente.atribucion, 'fuente, licencia, voces y atribución');
  assert.match(fuente.url, /^https:\/\//);
  assert.match(carpeta, /^public\/.+\/$/, 'el audio se sirve desde public/');
  assert.ok(plan.length > 0, 'pasos para generarlo');
  assert.ok(comprobar.every((c) => c.startsWith('⚠ comprobar')), 'avisos del audio');
});

test('cada palabra lleva la transcripción que dan las reglas de lectura', () => {
  for (const word of words) {
    assert.deepEqual(word.transcripcion, transcriptionFor(word.eu), `${word.eu}: transcripción desfasada; ${REGENERATE}`);
    const { afi, lectura, variantes = [] } = word.transcripcion;
    for (const form of [afi, ...variantes.map((v) => v.afi)]) {
      assert.match(form, /^\/[^/]+\/$/, `${word.eu}: entre barras`);
      assert.match(form, IPA_SYMBOLS, `${word.eu}: símbolo desconocido en ${form}`);
      assert.ok(!form.includes('..') && !form.includes('  '), `${word.eu}: sílaba vacía en ${form}`);
      assert.equal(form.split(' ').length, word.eu.split(/\s+/).length, `${word.eu}: una transcripción por palabra`);
    }
    assert.ok(lectura && !/[\/.]/.test(lectura), `${word.eu}: guía de lectura`);
    assert.ok(variantes.every((v) => v.afi !== afi && v.nota), `${word.eu}: cada variante cambia algo y dice qué`);
  }
});

test('las sibilantes z/s/x y tz/ts/tx se distinguen en la transcripción', () => {
  const seen = new Set<string>();
  for (const word of words) {
    for (const [graph, [letters, sounds]] of Object.entries(sibilants(word.eu, word.transcripcion.afi))) {
      assert.equal(sounds, letters, `${word.eu}: ${letters} «${graph}» en la grafía y ${sounds} en ${word.transcripcion.afi}`);
      if (letters > 0) seen.add(graph);
    }
  }
  for (const graph of ['z', 's', 'x', 'tz', 'ts', 'tx']) assert.ok(seen.has(graph), `el diccionario tiene alguna «${graph}»`);
});

test('las palabras no se repiten y cada una tendría su propio archivo de audio', () => {
  assert.ok(data.familias.length >= 20, `hay ${data.familias.length} familias`);
  assert.equal(new Set(data.familias.map((f) => f.raiz)).size, data.familias.length, 'raíces únicas');
  assert.equal(new Set(words.map((w) => w.eu)).size, words.length, 'palabras únicas');
  assert.equal(new Set(words.map((w) => audioFileName(w.eu))).size, words.length, 'nombres de audio únicos');
  for (const family of data.familias) {
    assert.ok(family.raiz && family.significado && family.campo, family.raiz);
    assert.ok(family.palabras.length >= 3, `${family.raiz}: al menos tres palabras`);
  }
  for (const word of words) {
    assert.ok(word.eu && word.es && word.pieza && word.valor, `${word.raiz}: ${word.eu}`);
    if (!word.audio) continue;
    assert.equal(word.audio.archivo, audioFileName(word.eu), `${word.eu}: nombre del audio`);
    const file = `${ROOT}${data.audio.carpeta}${word.audio.archivo}`;
    assert.ok(existsSync(file), `${word.eu}: falta el archivo de audio`);
    assert.ok(word.audio.voz && data.audio.fuente.voces.includes(word.audio.voz), `${word.eu}: voz sin licencia declarada`);
    assert.equal(typeof word.audio.revisado, 'boolean', `${word.eu}: revisión del audio`);
    // Cabecera WAV: PCM, mono, 24 kHz, 16 bits, como sale del guion de generación
    const header = readFileSync(file).subarray(0, 44);
    assert.equal(header.toString('ascii', 0, 4) + header.toString('ascii', 8, 12), 'RIFFWAVE', `${word.eu}: no es WAV`);
    assert.deepEqual(
      [header.readUInt16LE(20), header.readUInt16LE(22), header.readUInt32LE(24), header.readUInt16LE(34)],
      [1, 1, 24000, 16],
      `${word.eu}: el WAV no es PCM mono de 24 kHz y 16 bits`
    );
  }
});

test('cada raíz y cada palabra cita una sección de la base o lleva «⚠ comprobar»', () => {
  const entries = [
    ...data.familias.map((f) => ({
      label: `raíz ${f.raiz}`,
      eu: f.raiz,
      es: f.significado,
      fuentes: f.fuentes,
      comprobar: f.comprobar,
      externo: new Set<ContrastCheck>(),
    })),
    ...words.map((w) => ({ label: w.eu, eu: w.eu, es: w.es, fuentes: w.fuentes, comprobar: w.comprobar, externo: contrasted(w) })),
  ];
  const problems: string[] = [];
  for (const entry of entries) {
    if (entry.comprobar !== undefined && !/^⚠ comprobar: /.test(entry.comprobar)) problems.push(`${entry.label}: aviso mal escrito`);
    if (!entry.fuentes?.length) {
      const external = entry.externo.has('forma') && entry.externo.has('traduccion');
      if (!external && !entry.comprobar) problems.push(`${entry.label}: sin fuente, sin contraste externo y sin «⚠ comprobar»`);
      continue;
    }
    const cited = citedTexts(entry.label, entry.fuentes);
    if (!cited.some((t) => hasForm(t, entry.eu))) problems.push(`${entry.label}: «${entry.eu}» no aparece en la sección citada`);
    const translationChecked = entry.externo.has('traduccion') || entry.comprobar?.includes('traducción');
    if (!translationChecked && !cited.some((t) => hasMeaning(t, entry.es))) {
      problems.push(`${entry.label}: «${entry.es}» no aparece en la sección citada`);
    }
  }
  assert.deepEqual(problems, []);
});

test('cada contraste externo cita una obra de la bibliografía, con su enlace, qué comprueba y cuándo', () => {
  const problems: string[] = [];
  for (const [obra, template] of Object.entries(data.contraste.obras)) {
    if (!bibliography.has(obra)) problems.push(`contraste: ${obra} no está en la bibliografía`);
    if (!/^https:\/\/.+\{entrada\}/.test(template)) problems.push(`contraste: plantilla de ${obra} sin {entrada}`);
  }
  for (const word of words) {
    for (const c of word.contrastado ?? []) {
      const label = `${word.eu} (${c.obra} ${c.entrada})`;
      if (!bibliography.has(c.obra)) problems.push(`${label}: obra fuera de la bibliografía`);
      if (!c.entrada) problems.push(`${label}: sin entrada`);
      if (!c.comprueba.length || !c.comprueba.every((x) => CHECKS.includes(x))) problems.push(`${label}: «comprueba» no válido`);
      if (!/^\d{2}-\d{2}-\d{4}$/.test(c.fecha)) problems.push(`${label}: fecha ${c.fecha}`);
      try {
        if (!contrastUrl(data, c).startsWith('https://')) problems.push(`${label}: enlace no https`);
      } catch {
        problems.push(`${label}: sin enlace`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('las piezas están explicadas en la base, contrastadas o marcadas', () => {
  const problems: string[] = [];
  for (const word of words.filter((w) => !contrasted(w).has('pieza') && !w.comprobar?.includes('pieza'))) {
    const affixes = word.pieza.split(' + ').filter((p) => p.startsWith('-') || p.endsWith('-'));
    for (const affix of affixes) {
      const bounded = new RegExp(`(?<!\\p{L})${escape(affix)}(?!\\p{L})`, 'u');
      if (!bounded.test(allText)) problems.push(`${word.eu}: la pieza «${affix}» no aparece en la base`);
    }
  }
  assert.deepEqual(problems, []);
});

test('el índice y el capítulo de pronunciación describen el diccionario con transcripción y audio', () => {
  const listed = (JSON.parse(read('indice.json')) as { datos: { archivo: string; descripcion: string }[] }).datos.find(
    (d) => d.archivo === 'diccionario_en_red.json'
  );
  assert.ok(listed && /transcripción/.test(listed.descripcion), 'indice.json menciona la transcripción');
  const chapter = read('19_pronunciacion_y_tecnologia_del_habla.md');
  const start = chapter.indexOf('### Diccionario con transcripción y audio');
  const block = chapter.slice(start, chapter.indexOf('\n## ', start));
  assert.ok(start >= 0 && block.includes('diccionario_en_red.json'), 'el cap. 19 explica dónde se guarda la transcripción');
  assert.ok(block.includes(data.audio.fuente.licencia) && block.includes(data.audio.carpeta), 'el cap. 19 da la fuente y la carpeta del audio');
});
