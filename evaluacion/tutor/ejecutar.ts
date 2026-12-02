/**
 * Pasa los casos a cada modelo activo de modelos.json y guarda las respuestas en resultados/.
 *
 * Uso:
 *   node evaluacion/tutor/ejecutar.ts                         (modelos con "activo": true)
 *   node evaluacion/tutor/ejecutar.ts --modelos=latxa-llama-8b,salamandra-7b
 *   node evaluacion/tutor/ejecutar.ts --condicion=sin-reglas  (sin pasarle las reglas)
 *   node evaluacion/tutor/ejecutar.ts --timeout=600           (segundos por respuesta; por defecto 120)
 *   node evaluacion/tutor/ejecutar.ts --un-orden              (con reglas: solo el orden de siempre)
 *
 * Con reglas, cada caso se pasa en tres órdenes, con la regla buena 1.ª, 2.ª y 3.ª (ver ruleOrders):
 * son tres respuestas por caso. --un-orden pasa solo el de siempre (la buena en medio), como antes del 02-12-2026.
 *
 * Las respuestas se guardan después de cada caso: si se corta, lo hecho no se pierde.
 * Para retomar una ejecución cortada sin repetir lo hecho, añade --continuar.
 *
 * Cada modelo se llama con la API de chat compatible con OpenAI (/v1/chat/completions), que ofrecen
 * llama.cpp (llama-server), vLLM, LM Studio y la mayoría de proveedores.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { fileURLToPath } from 'node:url';
import {
  buildMessages,
  DEFAULT_POSITION,
  loadRuleFiles,
  ruleOrders,
  simulateReply,
  type ChatMessage,
  type Condition,
  type RuleOrder,
  type TestCase,
} from './lib.ts';

interface ModelConfig {
  nombre: string;
  modelo: string;
  baseUrl?: string;
  apiKeyEnv?: string;
  activo: boolean;
  formatoJson?: boolean;
  simulado?: 'perfecto' | 'malo';
}

const HERE = fileURLToPath(new URL('.', import.meta.url));
const RULES_DIR = fileURLToPath(new URL('../../base_conocimiento/reglas/', import.meta.url));

const args = new Map(
  process.argv.slice(2).map((arg) => {
    const [key, value = 'true'] = arg.replace(/^--/, '').split('=');
    return [key, value];
  })
);
const condition = (args.get('condicion') ?? 'con-reglas') as Condition;
if (condition !== 'con-reglas' && condition !== 'sin-reglas') {
  console.error('--condicion debe ser con-reglas o sin-reglas');
  process.exit(1);
}
const timeoutS = Number(args.get('timeout') ?? 120);
if (!Number.isFinite(timeoutS) || timeoutS <= 0) {
  console.error('--timeout debe ser un número de segundos mayor que 0');
  process.exit(1);
}
const wanted = args.get('modelos')?.split(',');
const allModels = (JSON.parse(readFileSync(`${HERE}modelos.json`, 'utf8')) as { modelos: ModelConfig[] }).modelos;
const models = allModels.filter((m) => (wanted ? wanted.includes(m.nombre) : m.activo));
if (models.length === 0) {
  console.error('No hay modelos que ejecutar: pon "activo": true en modelos.json o usa --modelos=nombre.');
  process.exit(1);
}

const cases = (JSON.parse(readFileSync(`${HERE}casos.json`, 'utf8')) as { casos: TestCase[] }).casos;
// Sin reglas no hay orden que variar; con --un-orden, solo el de siempre.
const allOrders = condition === 'con-reglas' && !args.has('un-orden');
const ordersOf = (testCase: TestCase): (RuleOrder | null)[] =>
  condition === 'sin-reglas'
    ? [null]
    : ruleOrders(testCase).filter((o) => allOrders || o.posicion === DEFAULT_POSITION);
const runs = cases.flatMap((testCase) => ordersOf(testCase).map((order) => ({ testCase, order })));
const rulesById = new Map(
  loadRuleFiles(RULES_DIR)
    .flatMap((f) => f.reglas)
    .map((r) => [r.id, r])
);

// No se usa fetch: corta a los 300 s si no llega la respuesta, aunque --timeout sea mayor
// (le pasó a Gemma-Kimu el 21-11-2026). Con node:http solo manda --timeout.
function postJson(url: string, headers: Record<string, string>, body: string, timeoutMs: number): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const send = target.protocol === 'https:' ? httpsRequest : httpRequest;
    const req = send(
      target,
      { method: 'POST', headers: { ...headers, 'Content-Length': String(Buffer.byteLength(body)) }, signal: AbortSignal.timeout(timeoutMs) },
      (res) => {
        let text = '';
        res.setEncoding('utf8');
        res.on('data', (chunk: string) => (text += chunk));
        res.on('end', () => resolve({ status: res.statusCode ?? 0, text }));
        res.on('error', reject);
      }
    );
    req.on('error', reject);
    req.end(body);
  });
}

async function ask(model: ModelConfig, messages: ChatMessage[]): Promise<string> {
  if (!model.baseUrl) throw new Error('falta baseUrl en modelos.json');
  const key = model.apiKeyEnv ? process.env[model.apiKeyEnv] : undefined;
  if (model.apiKeyEnv && !key) throw new Error(`falta la variable de entorno ${model.apiKeyEnv}`);
  const response = await postJson(
    `${model.baseUrl.replace(/\/$/, '')}/chat/completions`,
    { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) },
    JSON.stringify({
      model: model.modelo,
      messages,
      temperature: 0.2,
      max_tokens: 400,
      ...(model.formatoJson ? { response_format: { type: 'json_object' } } : {}),
    }),
    timeoutS * 1000
  );
  if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}: ${response.text.slice(0, 200)}`);
  const data = JSON.parse(response.text) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? '';
}

mkdirSync(`${HERE}resultados`, { recursive: true });

for (const model of models) {
  const ordersNote = condition === 'con-reglas' ? (allOrders ? ' · 3 órdenes por caso' : ' · un orden') : '';
  console.log(`\n${model.nombre} · ${condition} · ${cases.length} casos${ordersNote} · ${runs.length} respuestas`);
  const file = `${HERE}resultados/${model.nombre}__${condition}.json`;
  type Respuesta = { casoId: string; posicion?: number; reglas?: string[]; raw: string; latenciaMs: number; error?: string };
  // Las respuestas de antes del 02-12-2026 no llevan posición: son del orden de siempre.
  const keyOf = (casoId: string, posicion?: number) =>
    `${casoId}#${condition === 'con-reglas' ? (posicion ?? DEFAULT_POSITION) : '-'}`;
  // --continuar: conserva las respuestas ya guardadas sin error y solo pide las que faltan.
  const previas: Respuesta[] =
    args.has('continuar') && existsSync(file)
      ? (JSON.parse(readFileSync(file, 'utf8')) as { respuestas: Respuesta[] }).respuestas.filter((r) => !r.error)
      : [];
  const hechas = new Set(previas.map((r) => keyOf(r.casoId, r.posicion)));
  if (hechas.size) console.log(`  continuando: ${hechas.size} respuestas ya hechas`);
  const respuestas: Respuesta[] = [];
  // Guarda también las previas que el bucle aún no ha recorrido: si no, con --continuar se perdían
  // los casos hechos que iban detrás de la última respuesta nueva (pasó el 21-11-2026).
  const save = () => {
    const pendientes = previas.filter((p) => !respuestas.some((r) => keyOf(r.casoId, r.posicion) === keyOf(p.casoId, p.posicion)));
    writeFileSync(
      file,
      `${JSON.stringify(
        {
          nombre: model.nombre,
          modelo: model.modelo,
          condicion: condition,
          ...(condition === 'con-reglas' ? { ordenes: allOrders ? 'todos' : 'uno' } : {}),
          fecha: new Date().toISOString(),
          respuestas: [...respuestas, ...pendientes],
        },
        null,
        2
      )}\n`
    );
  };
  for (const { testCase, order } of runs) {
    const previa = previas.find((r) => keyOf(r.casoId, r.posicion) === keyOf(testCase.id, order?.posicion));
    if (previa) {
      respuestas.push(previa);
      continue;
    }
    const messages = buildMessages(testCase, rulesById, condition, order?.reglas);
    const start = performance.now();
    let raw = '';
    let error: string | undefined;
    try {
      raw = model.simulado ? simulateReply(testCase, model.simulado, condition) : await ask(model, messages);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    respuestas.push({
      casoId: testCase.id,
      ...(order ? { posicion: order.posicion, reglas: order.reglas } : {}),
      raw,
      latenciaMs: Math.round(performance.now() - start),
      ...(error ? { error } : {}),
    });
    save();
    process.stdout.write(error ? 'x' : '.');
  }
  const failures = respuestas.filter((r) => r.error);
  console.log(`\n  guardado en resultados/${model.nombre}__${condition}.json${failures.length ? ` · ${failures.length} fallos de conexión (primero: ${failures[0].error})` : ''}`);
}
