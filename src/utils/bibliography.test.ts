/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Comprueba la bibliografía como datos (base_conocimiento/bibliografia.json, tarea 16):
 * - que sus claves y las del cap. 17 coinciden;
 * - que cada fuente tiene un peso, un tipo de consulta y, si hay PDF, el estado de su texto;
 * - que las reglas solo citan claves que existen en la bibliografía.
 *
 * Solo importa módulos de Node, así que se puede ejecutar con `node --test` sin dependencias.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const KB_DIR = fileURLToPath(new URL('../../base_conocimiento/', import.meta.url));

interface Pdf {
  archivo: string;
  texto: string;
}
interface Fuente {
  clave: string;
  referencia: string;
  peso: string;
  consulta: string;
  estado: string;
  pdf?: Pdf;
  volumenes?: { volumen: string; titulo: string; anio: number; consulta: string; pdf?: Pdf }[];
}
interface Bibliografia {
  pesos: Record<string, string>;
  consultas: Record<string, string>;
  textoPdf: Record<string, string>;
  fuentes: Fuente[];
}

const bib = JSON.parse(readFileSync(`${KB_DIR}bibliografia.json`, 'utf8')) as Bibliografia;
const chapter = readFileSync(`${KB_DIR}17_bibliografia.md`, 'utf8');
const chapterKeys = [...chapter.matchAll(/^\| \[([^\]]+)\] \|/gm)].map((m) => m[1]);
const jsonKeys = bib.fuentes.map((f) => f.clave);

test('las claves del cap. 17 y las de bibliografia.json coinciden, sin repetir', () => {
  assert.equal(new Set(jsonKeys).size, jsonKeys.length, 'clave repetida en bibliografia.json');
  assert.equal(new Set(chapterKeys).size, chapterKeys.length, 'clave repetida en el cap. 17');
  assert.deepEqual([...jsonKeys].sort(), [...chapterKeys].sort());
});

test('cada fuente tiene referencia, un peso, un tipo de consulta y, si hay PDF, el estado de su texto', () => {
  const checkPdf = (clave: string, pdf?: Pdf) => {
    if (!pdf) return;
    assert.ok(pdf.archivo, `${clave}: PDF sin nombre de archivo`);
    assert.ok(pdf.texto in bib.textoPdf, `${clave}: texto del PDF desconocido «${pdf.texto}»`);
  };
  for (const f of bib.fuentes) {
    assert.ok(f.referencia && f.estado, `${f.clave}: falta referencia o estado`);
    assert.ok(f.peso in bib.pesos, `${f.clave}: peso desconocido «${f.peso}»`);
    assert.ok(f.consulta in bib.consultas, `${f.clave}: consulta desconocida «${f.consulta}»`);
    checkPdf(f.clave, f.pdf);
    for (const v of f.volumenes ?? []) {
      assert.ok(v.titulo && v.anio, `${f.clave} ${v.volumen}: falta título o año`);
      assert.ok(v.consulta in bib.consultas, `${f.clave} ${v.volumen}: consulta desconocida`);
      checkPdf(`${f.clave} ${v.volumen}`, v.pdf);
    }
  }
});

test('solo hay peso «norma» en las arauak numeradas', () => {
  const norma = bib.fuentes.filter((f) => f.peso === 'norma').map((f) => f.clave).sort();
  assert.deepEqual(norma, ['Arauak', 'EBAZ']);
});

test('las reglas solo citan claves que existen en la bibliografía', () => {
  const known = new Set(jsonKeys);
  const dir = `${KB_DIR}reglas/`;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    for (const rule of JSON.parse(readFileSync(`${dir}${file}`, 'utf8')).reglas) {
      const cited = JSON.stringify([rule.fuentes, rule.variantes ?? [], rule.comprobar ?? '']);
      for (const m of cited.matchAll(/\[([A-Za-z][A-Za-z0-9-]*)\]/g)) {
        assert.ok(known.has(m[1]), `${rule.id}: cita [${m[1]}], que no está en la bibliografía`);
      }
    }
  }
});
