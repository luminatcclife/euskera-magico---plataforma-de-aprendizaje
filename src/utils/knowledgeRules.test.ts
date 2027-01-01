/**
 * Coherencia de las reglas sueltas de la base (base_conocimiento/reglas/*.json).
 *
 * Comprueba que cada regla es localizable y trazable: ids únicos, prerrequisitos que existen
 * y no forman ciclos, fuentes que apuntan a una sección real de la base, ejemplos que aparecen
 * literalmente en esas fuentes, colores del código oficial y fonemas que usa el conversor
 * src/utils/euskeraPhonetics.ts.
 *
 * Solo importa módulos de Node y ruleBacking.ts, así que también se puede ejecutar con `node --test` sin dependencias.
 * No comprueba que el contenido lingüístico sea correcto: eso requiere revisión de un especialista.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { POSTURAS, puedeMarcarErrorPorNivel2, type ObraConsultada } from './ruleBacking.ts';

const KB_DIR = fileURLToPath(new URL('../../base_conocimiento/', import.meta.url));
const PHONETICS = readFileSync(fileURLToPath(new URL('./euskeraPhonetics.ts', import.meta.url)), 'utf8');

interface Example {
  eu: string;
  es: string;
}

interface Source {
  documento: string;
  seccion: string;
  norma?: string;
}

interface Rule {
  id: string;
  titulo: string;
  nivel: string;
  capa: string;
  prerrequisitos: string[];
  etiquetas: string[];
  regla: string;
  porque?: string;
  ejemplos: Example[];
  errorTipico?: { incorrecto: string; correcto: string; explicacion: string };
  /** Frases correctas que el tutor nunca debe marcar como error. */
  noCorregir?: Example[];
  /** Variantes descritas en una fuente: no son error, pero el tutor puede proponer la forma habitual. */
  variantes?: { forma: string; nota: string; fuente: string }[];
  anclaVisual?: { color?: string; esquema?: string; mnemotecnia?: string };
  pronunciacion?: {
    grafema?: string;
    fonema?: string | null;
    seConfundeCon?: { grafema: string; fonema: string }[];
    paresMinimos?: { esperado: Example; contraste: Example }[];
    variantesValidas?: { fonema: string; nota: string }[];
    asimilaciones?: { escrito: string; oral: string[] }[];
    consejo?: string;
  };
  fuentes: Source[];
  /** Obras de consulta de Euskaltzaindia que se miraron para esta regla (ver ruleBacking.ts). */
  consultadas?: ObraConsultada[];
  /** «⚠ comprobar: …»: lo que la base no aclara o no se ha podido contrastar con la norma. */
  comprobar?: string;
  estado: 'verificado' | 'pendiente-especialista';
}

interface RuleFile {
  version: number;
  dominio: string;
  descripcion: string;
  estado: string;
  reglas: Rule[];
}

const read = (file: string) => readFileSync(`${KB_DIR}${file}`, 'utf8');
const index = JSON.parse(read('indice.json')) as {
  capas: { id: string }[];
  documentos: { id: string; archivo: string }[];
  datos: { archivo: string }[];
  codigoDeColores: { papel: string }[];
};

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const PREFIX: Record<string, string> = {
  pronunciacion: 'pron',
  ortografia: 'orto',
  formacion: 'form',
  declinacion: 'decl',
  sintagma: 'sint',
  pronombres: 'pronom',
  posposiciones: 'pospo',
  numerales: 'num',
  verbo: 'verbo',
  oracion: 'orac',
  subordinacion: 'sub',
  estilo: 'estilo',
};
const RULE_FILES = readdirSync(`${KB_DIR}reglas`).filter((f) => f.endsWith('.json')).sort();
const files = RULE_FILES.map((f) => ({ name: f, data: JSON.parse(read(`reglas/${f}`)) as RuleFile }));
const rules = files.flatMap((f) => f.data.reglas.map((r) => ({ ...r, dominio: f.data.dominio })));
const byId = new Map(rules.map((r) => [r.id, r]));

/** Texto de la base sin marcas de Markdown, para buscar ejemplos literales. */
const plain = (text: string) => text.replace(/[*_\\`]/g, '').replace(/\s+/g, ' ');
const docText = new Map(index.documentos.map((d) => [d.id, plain(read(d.archivo))]));
const headings = new Map(
  index.documentos.map((d) => [
    d.id,
    new Set(
      read(d.archivo)
        .split('\n')
        .filter((line) => /^#{2,3} /.test(line))
        .map((line) => plain(line.replace(/^#{2,3} /, '')).trim())
    ),
  ])
);
const allHeadings = new Set([...headings.values()].flatMap((h) => [...h]));

test('los archivos de reglas están en el índice y declaran su dominio', () => {
  const listed = index.datos.map((d) => d.archivo).filter((a) => a.startsWith('reglas/')).map((a) => a.slice(7)).sort();
  assert.deepEqual(listed, RULE_FILES);
  for (const { name, data } of files) {
    assert.equal(data.version, 1, name);
    assert.equal(`${data.dominio}.json`, name, `${name}: el dominio coincide con el nombre del archivo`);
    assert.ok(PREFIX[data.dominio], `${name}: dominio conocido`);
    assert.ok(data.reglas.length > 0, `${name}: tiene reglas`);
  }
});

test('cada regla tiene un id único con el prefijo de su dominio', () => {
  assert.equal(byId.size, rules.length, 'ids únicos');
  for (const rule of rules) {
    assert.match(rule.id, /^[a-z]+(-[a-z0-9]+)+$/, rule.id);
    assert.ok(rule.id.startsWith(`${PREFIX[rule.dominio]}-`), `${rule.id}: prefijo del dominio`);
  }
});

test('cada regla tiene nivel, capa, texto, ejemplos y estado válidos', () => {
  const layers = new Set(index.capas.map((c) => c.id));
  for (const rule of rules) {
    assert.ok(LEVELS.includes(rule.nivel), `${rule.id}: nivel`);
    assert.ok(layers.has(rule.capa), `${rule.id}: capa`);
    assert.ok(rule.titulo && rule.regla, `${rule.id}: título y regla`);
    assert.ok(Array.isArray(rule.etiquetas) && rule.etiquetas.length > 0, `${rule.id}: etiquetas`);
    assert.ok(rule.ejemplos.length > 0 && rule.ejemplos.every((e) => e.eu && e.es), `${rule.id}: ejemplos`);
    assert.ok(['verificado', 'pendiente-especialista'].includes(rule.estado), `${rule.id}: estado`);
    if (rule.comprobar !== undefined) {
      assert.match(rule.comprobar, /^⚠ comprobar: \S/, `${rule.id}: el aviso empieza por «⚠ comprobar: »`);
      assert.notEqual(rule.estado, 'verificado', `${rule.id}: una regla con aviso no puede estar «verificado»`);
    }
    if (rule.errorTipico) {
      const { incorrecto, correcto, explicacion } = rule.errorTipico;
      assert.ok(incorrecto && correcto && explicacion && incorrecto !== correcto, `${rule.id}: error típico`);
    }
    if (rule.noCorregir !== undefined) {
      assert.ok(rule.noCorregir.length > 0 && rule.noCorregir.every((e) => e.eu && e.es), `${rule.id}: noCorregir`);
      for (const ok of rule.noCorregir) {
        assert.notEqual(ok.eu, rule.errorTipico?.incorrecto, `${rule.id}: «${ok.eu}» no puede ser a la vez el error típico`);
      }
    }
    if (rule.variantes !== undefined) {
      assert.ok(rule.variantes.length > 0, `${rule.id}: variantes vacías`);
      for (const v of rule.variantes) {
        assert.ok(v.forma && v.nota && v.fuente, `${rule.id}: cada variante lleva forma, nota y fuente`);
        assert.notEqual(v.forma, rule.errorTipico?.incorrecto, `${rule.id}: «${v.forma}» no puede ser a la vez el error típico`);
      }
    }
  }
});

test('los prerrequisitos existen, no forman ciclos y no son de un nivel superior', () => {
  for (const rule of rules) {
    for (const pre of rule.prerrequisitos) {
      const target = byId.get(pre);
      assert.ok(target, `${rule.id}: el prerrequisito ${pre} no existe`);
      assert.notEqual(pre, rule.id, `${rule.id}: se tiene a sí misma como prerrequisito`);
      assert.ok(LEVELS.indexOf(target!.nivel) <= LEVELS.indexOf(rule.nivel), `${rule.id}: ${pre} es de un nivel superior`);
    }
  }
  const state = new Map<string, 'visiting' | 'done'>();
  const visit = (id: string, path: string[]) => {
    if (state.get(id) === 'done') return;
    assert.notEqual(state.get(id), 'visiting', `ciclo: ${[...path, id].join(' → ')}`);
    state.set(id, 'visiting');
    for (const pre of byId.get(id)!.prerrequisitos) visit(pre, [...path, id]);
    state.set(id, 'done');
  };
  for (const rule of rules) visit(rule.id, []);
});

test('cada fuente apunta a una sección real de la base', () => {
  for (const rule of rules) {
    assert.ok(rule.fuentes.length > 0, `${rule.id}: fuentes`);
    for (const source of rule.fuentes) {
      assert.ok(headings.has(source.documento), `${rule.id}: documento ${source.documento}`);
      assert.ok(
        headings.get(source.documento)!.has(source.seccion),
        `${rule.id}: no existe la sección «${source.seccion}» en ${source.documento}`
      );
    }
    if (rule.estado === 'verificado') {
      assert.ok(rule.fuentes.some((s) => s.norma), `${rule.id}: «verificado» exige citar la norma`);
    }
  }
});

test('los ejemplos y errores aparecen literalmente en las fuentes citadas', () => {
  for (const rule of rules) {
    const cited = rule.fuentes.map((s) => docText.get(s.documento)!).join('\n');
    const forms = [
      ...rule.ejemplos.map((e) => e.eu),
      ...(rule.errorTipico ? [rule.errorTipico.incorrecto, rule.errorTipico.correcto] : []),
      ...(rule.noCorregir ?? []).map((e) => e.eu),
      ...(rule.variantes ?? []).map((v) => v.forma),
      ...(rule.pronunciacion?.paresMinimos ?? []).flatMap((p) => [p.esperado.eu, p.contraste.eu]),
      ...(rule.pronunciacion?.asimilaciones ?? []).map((a) => a.escrito),
    ];
    for (const form of forms) {
      assert.ok(cited.includes(form), `${rule.id}: «${form}» no aparece en sus fuentes`);
    }
  }
});

test('las anclas visuales usan el código de colores y esquemas que existen', () => {
  const colors = new Set(index.codigoDeColores.map((c) => c.papel));
  for (const rule of rules.filter((r) => r.anclaVisual)) {
    const { color, esquema, mnemotecnia } = rule.anclaVisual!;
    assert.ok(color || esquema || mnemotecnia, `${rule.id}: ancla visual vacía`);
    if (color) assert.ok(colors.has(color), `${rule.id}: color ${color}`);
    if (esquema) assert.ok(allHeadings.has(esquema), `${rule.id}: no existe el esquema «${esquema}»`);
  }
});

test('las reglas de pronunciación usan los fonemas del conversor y tienen pares para cada confusión', () => {
  const graphemes = new Set(rules.map((r) => r.pronunciacion?.grafema).filter(Boolean));
  for (const rule of rules) {
    const p = rule.pronunciacion;
    if (rule.dominio !== 'pronunciacion') {
      assert.equal(p, undefined, `${rule.id}: solo las reglas de pronunciación llevan el bloque «pronunciacion»`);
      continue;
    }
    assert.ok(p, `${rule.id}: falta el bloque «pronunciacion»`);
    assert.ok(p!.fonema || p!.variantesValidas?.length || p!.asimilaciones?.length, `${rule.id}: sin sonido esperado`);
    if (p!.fonema) assert.ok(PHONETICS.includes(`ipa: '${p!.fonema}'`), `${rule.id}: ${p!.fonema} no está en euskeraPhonetics.ts`);
    for (const confusion of p!.seConfundeCon ?? []) {
      assert.ok(PHONETICS.includes(`ipa: '${confusion.fonema}'`), `${rule.id}: ${confusion.fonema} no está en euskeraPhonetics.ts`);
      assert.ok(graphemes.has(confusion.grafema), `${rule.id}: no hay regla para «${confusion.grafema}»`);
    }
    if (p!.seConfundeCon?.length) {
      assert.ok(p!.paresMinimos?.length, `${rule.id}: una confusión necesita al menos un par mínimo`);
    }
    for (const pair of p!.paresMinimos ?? []) {
      assert.notEqual(pair.esperado.eu, pair.contraste.eu, `${rule.id}: par mínimo con dos formas iguales`);
    }
    for (const a of p!.asimilaciones ?? []) {
      assert.ok(a.oral.length > 0, `${rule.id}: asimilación sin pronunciación`);
    }
  }
});

const bibliography = JSON.parse(read('bibliografia.json')) as { fuentes: { clave: string; peso: string; consulta: string }[] };
const reference = new Map(bibliography.fuentes.filter((f) => f.peso === 'euskaltzaindia-consulta').map((f) => [f.clave, f]));

test('«consultadas» cita obras de consulta de Euskaltzaindia leídas directamente, con su ubicación', () => {
  for (const rule of rules.filter((r) => r.consultadas !== undefined)) {
    const works = rule.consultadas!;
    assert.ok(works.length > 0, `${rule.id}: consultadas vacío`);
    assert.equal(new Set(works.map((w) => w.clave)).size, works.length, `${rule.id}: una entrada por obra, sin repetir`);
    for (const w of works) {
      assert.ok(reference.has(w.clave), `${rule.id}: ${w.clave} no es una obra de consulta de Euskaltzaindia`);
      assert.equal(reference.get(w.clave)!.consulta, 'directa', `${rule.id}: ${w.clave} no se ha consultado directamente`);
      assert.match(w.ubicacion, /§\s?\d|págs?\. \d|«[^»]+»/, `${rule.id}: ${w.clave} sin apartado, página ni entrada`);
      assert.ok(w.dice?.trim(), `${rule.id}: ${w.clave} sin resumen de lo que dice`);
      assert.ok(POSTURAS.includes(w.postura), `${rule.id}: postura desconocida «${w.postura}»`);
      if (!rule.errorTipico) assert.equal(w.postura, 'describe', `${rule.id}: sin error típico, la postura es «describe»`);
    }
  }
});

test('las reglas que citan una obra de consulta llevan «consultadas»', () => {
  for (const rule of rules) {
    const cited = rule.fuentes.map((s) => s.norma ?? '').join(' ');
    if ([...reference.keys()].some((key) => cited.includes(`[${key}]`))) {
      assert.ok(rule.consultadas, `${rule.id}: cita una obra de consulta, pero no tiene «consultadas»`);
    }
  }
});

test('por nivel 2 no se marca error con menos de dos obras, sin una que lo diga o dé la regla sin excepciones, o si hay variación', () => {
  const work = (clave: string, postura: ObraConsultada['postura']): ObraConsultada => ({ clave, ubicacion: '§1', dice: 'x', postura });
  const can = (...consultadas: ObraConsultada[]) => puedeMarcarErrorPorNivel2({ errorTipico: {}, consultadas });
  assert.equal(can(work('EGLB', 'incorrecto'), work('EG2021', 'describe')), true);
  assert.equal(can(work('EGLB', 'describe'), work('EG2021', 'sin-excepciones')), true, 'una da la regla sin excepciones');
  assert.equal(puedeMarcarErrorPorNivel2({ errorTipico: {} }), false, 'sin consultadas');
  assert.equal(can(work('EG2021', 'sin-excepciones')), false, 'una sola obra, aunque dé la regla sin excepciones');
  assert.equal(can(work('EG2021', 'sin-excepciones'), work('EGLB', 'variante')), false, 'sin excepciones en una, variación en otra');
  assert.equal(can(work('EGLB', 'incorrecto')), false, 'una sola obra');
  assert.equal(can(work('EGLU', 'incorrecto'), work('EGLU', 'describe')), false, 'dos volúmenes de la misma obra son una obra');
  assert.equal(can(work('EGLB', 'describe'), work('EG2021', 'describe')), false, 'ninguna lo da por incorrecto ni da la regla sin excepciones');
  assert.equal(can(work('EGLB', 'incorrecto'), work('EG2021', 'variante')), false, 'una describe variación');
  assert.equal(
    puedeMarcarErrorPorNivel2({ consultadas: [work('EGLB', 'incorrecto'), work('EG2021', 'describe')] }),
    false,
    'sin error típico no hay nada que marcar'
  );
});

test('las reglas que pueden marcar error por nivel 2 son las revisadas', () => {
  // Si esta lista cambia, el tutor pasa a corregir algo nuevo (o deja de hacerlo): revísalo antes de tocarla.
  // decl-nork (hito) está porque EG2021 y EGLU II dan la -k sin excepciones con objeto (decisión del 23-12-2026).
  // decl-nor no está: EG2021 avisa de que la regla no vale para todos los verbos sin objeto.
  // decl-nora no está por la decisión 4 del alcance: Bilbon noa se explica, no se marca.
  // orac-ere-detras está porque EG2021 da por no adecuado ponerlo delante y EGLU III lo da «siempre» detrás (26-12-2026).
  // verbo-objeto-plural está por EGLU II, §6.7.4; solo vale con objeto determinado (liburuak): «Hiru liburu erosi dut» es variante.
  // verbo-concordancia-persona está por EGLU I, §2.3: el verbo cambia con el sujeto en toda oración con verbo conjugado.
  // num-bat-detras está por EG2021, §16.2.2a («beti… ezinbestean»), y solo para «bat etxe»: «etxe bi» es variante (29-12-2026).
  // orac-negacion está por EGLU II, §16.2.1 y §16.2.2 (*ez Mikel da, *ez Mikel dator), y solo para lo que se mete entre ez y el verbo:
  // dónde va el verbo principal («ez du erosi liburua») no se marca, porque las obras recogen varios órdenes (1-1-2027).
  // orac-interrogativo-pegado no está: EG2021 (nota 446) recoge ejemplos con el sujeto en medio.
  assert.deepEqual(rules.filter(puedeMarcarErrorPorNivel2).map((r) => r.id).sort(), [
    'decl-nork',
    'num-bat-detras',
    'orac-ere-detras',
    'orac-negacion',
    'verbo-ari-izan',
    'verbo-ari-vs-egon',
    'verbo-concordancia-persona',
    'verbo-objeto-plural',
  ]);
});
