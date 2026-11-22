/**
 * Coherencia de la base de conocimientos (base_conocimiento/): el índice coincide con los
 * archivos, cada capítulo tiene sus capas, cada ejercicio tiene solución, los enlaces internos
 * existen y las claves bibliográficas citadas están en la bibliografía.
 *
 * No comprueba que el contenido lingüístico sea correcto: eso requiere revisión de un especialista.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyzeSentence } from './euskeraGrammar';

const KB_DIR = fileURLToPath(new URL('../../base_conocimiento/', import.meta.url));

interface KbDocument {
  id: string;
  archivo: string;
  titulo: string;
  tipo: 'capitulo' | 'apendice' | 'practica';
  niveles: string[];
  prerrequisitos: string[];
  temas: string[];
}

interface KbIndex {
  version: number;
  capas: { id: string; titulo: string }[];
  documentos: KbDocument[];
}

const read = (file: string) => readFileSync(`${KB_DIR}${file}`, 'utf8');
const index = JSON.parse(read('indice.json')) as KbIndex;
const chapters = index.documentos.filter((d) => d.tipo === 'capitulo');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

test('el índice y los archivos de la base coinciden', () => {
  const listed = index.documentos.map((d) => d.archivo).sort();
  const onDisk = readdirSync(KB_DIR)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .sort();
  assert.deepEqual(listed, onDisk);
  assert.equal(new Set(index.documentos.map((d) => d.id)).size, index.documentos.length, 'ids únicos');
});

test('cada documento declara en su cabecera el mismo id y tipo que el índice', () => {
  const ids = new Set(index.documentos.map((d) => d.id));
  for (const doc of index.documentos) {
    const text = read(doc.archivo);
    const header = text.match(/^---\n([\s\S]*?)\n---/);
    assert.ok(header, `${doc.archivo}: falta la cabecera`);
    assert.match(header![1], new RegExp(`^id: ${doc.id}$`, 'm'), `${doc.archivo}: id`);
    assert.match(header![1], new RegExp(`^tipo: ${doc.tipo}$`, 'm'), `${doc.archivo}: tipo`);
    assert.ok(doc.niveles.length > 0 && doc.niveles.every((n) => LEVELS.includes(n)), `${doc.archivo}: niveles`);
    assert.ok(doc.temas.length > 0, `${doc.archivo}: temas`);
    for (const pre of doc.prerrequisitos) {
      assert.ok(ids.has(pre), `${doc.archivo}: prerrequisito desconocido ${pre}`);
      assert.notEqual(pre, doc.id, `${doc.archivo}: no puede ser prerrequisito de sí mismo`);
    }
  }
});

test('cada capítulo tiene las capas, en orden', () => {
  const headings = index.capas.map((c) => `## ${c.titulo}`);
  for (const doc of chapters) {
    const text = read(doc.archivo);
    let last = -1;
    for (const heading of headings) {
      const position = text.indexOf(`\n${heading}\n`);
      assert.ok(position > last, `${doc.archivo}: falta o está desordenada la sección «${heading}»`);
      last = position;
    }
  }
});

test('cada ejercicio tiene su solución, numerados sin saltos', () => {
  let total = 0;
  for (const doc of chapters) {
    const text = read(doc.archivo);
    const exercises = text.slice(text.indexOf('\n## Ejercicios\n'), text.indexOf('\n## Soluciones\n'));
    const solutions = text.slice(text.indexOf('\n## Soluciones\n'), text.indexOf('\n## Fuentes\n'));
    const numbers = (block: string, letter: string) =>
      Array.from(block.matchAll(new RegExp(`^\\*\\*${letter}(\\d+)\\.\\*\\*`, 'gm'))).map((m) => Number(m[1]));
    const e = numbers(exercises, 'E');
    const s = numbers(solutions, 'S');
    assert.ok(e.length >= 8, `${doc.archivo}: al menos 8 ejercicios (tiene ${e.length})`);
    assert.deepEqual(e, Array.from({ length: e.length }, (_, i) => i + 1), `${doc.archivo}: numeración de ejercicios`);
    assert.deepEqual(s, e, `${doc.archivo}: las soluciones no coinciden con los ejercicios`);
    total += e.length;
  }
  assert.ok(total >= 100, `la base tiene ${total} ejercicios`);
});

test('los documentos de práctica tienen una solución por ejercicio', () => {
  const practice = index.documentos.filter((d) => d.tipo === 'practica');
  assert.ok(practice.length >= 1);
  for (const doc of practice) {
    const text = read(doc.archivo);
    const numbers = (letter: string) =>
      Array.from(text.matchAll(new RegExp(`^\\*\\*${letter}(\\d+)\\.\\*\\*`, 'gm'))).map((m) => Number(m[1]));
    const e = numbers('E');
    assert.ok(e.length >= 60, `${doc.archivo}: tiene ${e.length} ejercicios`);
    assert.deepEqual(e, Array.from({ length: e.length }, (_, i) => i + 1), `${doc.archivo}: numeración`);
    assert.deepEqual(numbers('S'), e, `${doc.archivo}: soluciones`);
  }
});

test('el diccionario en red y el código de colores están bien formados', () => {
  const raw = JSON.parse(read('indice.json')) as {
    datos: { archivo: string }[];
    codigoDeColores: { papel: string; hex: string }[];
  };
  assert.deepEqual(
    raw.codigoDeColores.map((c) => c.papel),
    ['NORK', 'NORI', 'NOR', 'verbo']
  );
  assert.ok(raw.codigoDeColores.every((c) => /^#[0-9A-F]{6}$/i.test(c.hex)));
  for (const data of raw.datos) {
    assert.ok(existsSync(`${KB_DIR}${data.archivo}`), data.archivo);
  }
  const network = JSON.parse(read('diccionario_en_red.json')) as {
    familias: { raiz: string; significado: string; campo: string; palabras: { eu: string; es: string; pieza: string }[] }[];
  };
  assert.ok(network.familias.length >= 10);
  const seen = new Set<string>();
  for (const family of network.familias) {
    assert.ok(family.raiz && family.significado && family.campo, family.raiz);
    assert.ok(family.palabras.length >= 3, `${family.raiz}: al menos tres palabras`);
    for (const word of family.palabras) {
      assert.ok(word.eu && word.es && word.pieza, `${family.raiz}: ${word.eu}`);
      assert.ok(!seen.has(word.eu), `palabra repetida: ${word.eu}`);
      seen.add(word.eu);
    }
  }
});

test('los enlaces entre documentos apuntan a archivos que existen', () => {
  for (const file of ['README.md', ...index.documentos.map((d) => d.archivo)]) {
    const links = Array.from(read(file).matchAll(/\]\(([^)#\s]+\.md)(#[^)]*)?\)/g)).map((m) => m[1]);
    for (const link of links.filter((l) => !l.startsWith('http'))) {
      assert.ok(existsSync(`${KB_DIR}${link}`), `${file}: enlace roto a ${link}`);
    }
  }
});

test('las claves bibliográficas citadas están en la bibliografía', () => {
  const bibliography = read('17_bibliografia.md');
  const defined = new Set(Array.from(bibliography.matchAll(/^\| \[([A-Za-z][\w-]*)\] \|/gm)).map((m) => m[1]));
  assert.ok(defined.size >= 20, 'la bibliografía define sus claves');
  for (const file of ['README.md', ...index.documentos.map((d) => d.archivo)]) {
    const cited = Array.from(read(file).matchAll(/\[([A-Z][\w-]*)\](?!\()/g)).map((m) => m[1]);
    for (const key of cited) {
      assert.ok(defined.has(key), `${file}: la clave [${key}] no está en la bibliografía`);
    }
  }
});

test('los ejemplos de ergativo de la base concuerdan con el analizador de la aplicación', () => {
  const correct = [
    'Mirenek liburua erosi du.',
    'Miren etorri da.',
    'Nik liburua erosi dut.',
    'Ni etorri naiz.',
    'Gizonak liburua erosi du.',
    'Nik liburuak erosi ditut.',
    'Mirenek atea ireki du.',
    'Ni Bilbon bizi naiz.',
  ];
  const incorrect = ['Miren liburua erosi du.', 'Mirenek etorri da.'];
  for (const sentence of correct) {
    assert.ok(analyzeSentence(sentence).isCorrect, `debería ser correcta: ${sentence}`);
  }
  for (const sentence of incorrect) {
    assert.equal(analyzeSentence(sentence).isCorrect, false, `debería necesitar un ajuste: ${sentence}`);
  }
  const all = chapters.map((d) => read(d.archivo)).join('\n');
  for (const sentence of [...correct, ...incorrect]) {
    assert.ok(all.includes(sentence.replace(/\.$/, '')), `la base ya no contiene el ejemplo: ${sentence}`);
  }
});
