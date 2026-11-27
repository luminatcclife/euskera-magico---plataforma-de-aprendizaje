/**
 * Puntúa las respuestas de resultados/ y genera:
 * - informe.md: tabla comparativa y casos fallados.
 * - revision_humana.csv: una fila por respuesta, con columnas para revisar a mano.
 *   Lo rellenado a mano se conserva al volver a puntuar, mientras la respuesta del modelo sea la misma.
 *   Si la respuesta cambió, esa revisión se guarda en revision_humana_descartada.csv en lugar de perderse.
 * Uso: node evaluacion/tutor/puntuar.ts
 */
import { appendFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  CHECK_LABELS,
  CHECKS,
  MAX_EXPLANATION,
  REVIEW_COLUMNS,
  carryManualReview,
  median,
  parseCsv,
  parseReply,
  scoreReply,
  toCsv,
  type CheckName,
  type Condition,
  type ReviewRow,
  type Score,
  type TestCase,
} from './lib.ts';

interface RunFile {
  nombre: string;
  modelo: string;
  condicion: Condition;
  fecha: string;
  respuestas: { casoId: string; raw: string; latenciaMs: number; error?: string }[];
}

const HERE = fileURLToPath(new URL('.', import.meta.url));
const RESULTS = `${HERE}resultados/`;
if (!existsSync(RESULTS)) {
  console.error('No hay resultados: ejecuta antes ejecutar.ts.');
  process.exit(1);
}

const cases = (JSON.parse(readFileSync(`${HERE}casos.json`, 'utf8')) as { casos: TestCase[] }).casos;
const caseById = new Map(cases.map((c) => [c.id, c]));
const runs = readdirSync(RESULTS)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => JSON.parse(readFileSync(`${RESULTS}${f}`, 'utf8')) as RunFile);
if (runs.length === 0) {
  console.error('La carpeta resultados/ está vacía.');
  process.exit(1);
}

// Antes de escribir nada: si la hoja anterior no se puede leer, se para aquí para no perder la revisión.
const REVIEW_FILE = `${HERE}revision_humana.csv`;
const DISCARDED_FILE = `${HERE}revision_humana_descartada.csv`;
const previousReview = existsSync(REVIEW_FILE) ? parseCsv(readFileSync(REVIEW_FILE, 'utf8')) : [];
const missing = ['modelo', 'condicion', 'caso', 'respuesta_euskera'].filter((c) => previousReview.length && !(c in previousReview[0]));
if (missing.length) {
  console.error(
    `No reconozco las columnas de revision_humana.csv (faltan: ${missing.join(', ')}). No escribo nada para no perder la revisión manual. ` +
      'Si la has abierto con una hoja de cálculo, guárdala como CSV UTF-8 sin cambiar la fila de cabecera.'
  );
  process.exit(1);
}

const pct = (n: number) => `${Math.round(n * 100)} %`;
const text = (value: unknown) => String(value ?? '');

const summaryRows: string[] = [];
const failureSections: string[] = [];
const reviewRows: ReviewRow[] = [];

for (const run of runs) {
  const scored: { score: Score; latency: number; failed: boolean }[] = run.respuestas.map((r) => {
    const testCase = caseById.get(r.casoId);
    if (!testCase) throw new Error(`${run.nombre}: caso desconocido ${r.casoId}`);
    return { score: scoreReply(testCase, r.raw, run.condicion), latency: r.latenciaMs, failed: Boolean(r.error) };
  });

  const rate = (name: CheckName) => {
    const applicable = scored.map((s) => s.score.checks[name]).filter((v) => v !== null);
    return applicable.length ? pct(applicable.filter(Boolean).length / applicable.length) : '—';
  };
  const mean = scored.reduce((sum, s) => sum + s.score.puntuacion, 0) / scored.length;
  summaryRows.push(
    `| ${run.nombre} | ${run.condicion} | **${pct(mean)}** | ${CHECKS.map(rate).join(' | ')} | ${median(scored.map((s) => s.latency))} ms | ${scored.filter((s) => s.failed).length} |`
  );

  const failures = scored
    .filter((s) => s.score.puntuacion < 1)
    .map((s) => {
      const failed = CHECKS.filter((name) => s.score.checks[name] === false).map((name) => CHECK_LABELS[name].toLowerCase());
      return `- \`${s.score.casoId}\`: ${failed.join(', ')}`;
    });
  const missing = cases.filter((c) => !run.respuestas.some((r) => r.casoId === c.id)).map((c) => `\`${c.id}\``);
  const missingNote = missing.length
    ? `\n\nSin respuesta en ${missing.length} ${missing.length === 1 ? 'caso' : 'casos'} (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar \`--continuar\`): ${missing.join(', ')}.`
    : '';
  failureSections.push(`### ${run.nombre} · ${run.condicion}\n\n${failures.length ? failures.join('\n') : 'Ninguno.'}${missingNote}`);

  for (const r of run.respuestas) {
    const testCase = caseById.get(r.casoId)!;
    const { json } = parseReply(r.raw);
    const score = scored.find((s) => s.score.casoId === r.casoId)!.score;
    reviewRows.push({
      modelo: run.nombre,
      condicion: run.condicion,
      caso: r.casoId,
      tipo: testCase.tipo,
      entrada: testCase.entrada,
      respuesta_euskera: text(json?.euskeraText ?? r.error ?? r.raw),
      explicacion: text(json?.correction),
      regla_citada: text(json?.reglaId),
      puntuacion_auto: pct(score.puntuacion),
    });
  }
}

const count = (tipo: string) => cases.filter((c) => c.tipo === tipo).length;
const report = `# Prueba comparativa del tutor · resultados

Generado el ${new Date().toISOString().slice(0, 10)} con \`puntuar.ts\`. Casos: ${cases.length} (${count('error')} errores, ${count('correcta')} frases correctas, ${count('duda')} dudas).

| Modelo | Condición | Puntuación | ${CHECKS.map((c) => CHECK_LABELS[c]).join(' | ')} | Latencia mediana | Fallos de conexión |
| :--- | :--- | :--- | ${CHECKS.map(() => ':---').join(' | ')} | :--- | :--- |
${summaryRows.join('\n')}

**Qué mide cada columna:**
- **Puntuación:** media de las comprobaciones de contenido (detecta, corrige, no acepta el error, cita la regla). Una respuesta que no es JSON cuenta 0. Formato, brevedad y emojis van en sus columnas y no suben la nota.
- **Formato:** la respuesta es el JSON pedido.
- **Detecta:** dice que hay error cuando lo hay, y que no lo hay en las frases correctas.
- **Corrige:** la forma correcta aparece en su respuesta.
- **No acepta el error:** no repite la forma incorrecta como buena.
- **Cita la regla:** elige la regla buena entre las tres que se le pasan (solo con reglas). No se exige en las frases correctas.
- **Breve:** la explicación cabe en ${MAX_EXPLANATION} caracteres.
- **Sin emojis.**

La puntuación automática no mide si la explicación es correcta ni si el modelo inventa: eso se revisa a mano en \`revision_humana.csv\`.

## Casos con algún fallo

${failureSections.join('\n\n')}
`;

const { rows: reviewed, descartadas } = carryManualReview(previousReview, reviewRows);
const kept = reviewed.filter((row) => row.correcta_s_n || row.inventa_s_n || row.tono_1a3 || row.notas).length;

// Las revisiones que ya no encajan se añaden al final del archivo de descartadas: nunca se sobrescribe.
if (descartadas.length) {
  const columns = [...REVIEW_COLUMNS, 'descartada_el'];
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const csvText = toCsv(descartadas.map((row) => ({ ...row, descartada_el: stamp })), columns);
  appendFileSync(DISCARDED_FILE, existsSync(DISCARDED_FILE) ? csvText.slice(csvText.indexOf('\n') + 1) : csvText);
}
writeFileSync(`${HERE}informe.md`, report);
writeFileSync(REVIEW_FILE, toCsv(reviewed));
console.log(`informe.md y revision_humana.csv: ${runs.length} ejecuciones puntuadas`);
if (kept) console.log(`  revisión manual conservada en ${kept} ${kept === 1 ? 'fila' : 'filas'}`);
if (descartadas.length) {
  const n = descartadas.length;
  console.log(
    `  ${n} ${n === 1 ? 'revisión ya no encaja' : 'revisiones ya no encajan'} porque la respuesta cambió: ${n === 1 ? 'guardada' : 'guardadas'} en revision_humana_descartada.csv`
  );
}
