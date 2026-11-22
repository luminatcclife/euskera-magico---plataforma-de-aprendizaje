/**
 * Genera casos.json a partir de las reglas de la base.
 * Uso: node evaluacion/tutor/preparar.ts
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildCases, loadRuleFiles } from './lib.ts';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const RULES_DIR = fileURLToPath(new URL('../../base_conocimiento/reglas/', import.meta.url));

const cases = buildCases(loadRuleFiles(RULES_DIR));
const count = (tipo: string) => cases.filter((c) => c.tipo === tipo).length;

writeFileSync(
  `${HERE}casos.json`,
  `${JSON.stringify(
    {
      descripcion:
        'Casos de la prueba comparativa del tutor. Se generan con preparar.ts a partir de base_conocimiento/reglas/; no se editan a mano.',
      generado: new Date().toISOString().slice(0, 10),
      casos: cases,
    },
    null,
    2
  )}\n`
);

console.log(`casos.json: ${cases.length} casos (${count('error')} errores, ${count('correcta')} frases correctas, ${count('duda')} dudas)`);
