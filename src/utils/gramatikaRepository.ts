/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Puerta única a la base de conocimiento para el tutor
 * (especificaciones/2026-11-23_arquitectura_de_la_base_de_conocimiento.md, §1).
 * Los datos son los archivos de base_conocimiento/; aquí no se escribe ninguna regla.
 */

import bibliografia from '../../base_conocimiento/bibliografia.json';
import declinacion from '../../base_conocimiento/reglas/declinacion.json';
import estilo from '../../base_conocimiento/reglas/estilo.json';
import formacion from '../../base_conocimiento/reglas/formacion.json';
import numerales from '../../base_conocimiento/reglas/numerales.json';
import oracion from '../../base_conocimiento/reglas/oracion.json';
import ortografia from '../../base_conocimiento/reglas/ortografia.json';
import posposiciones from '../../base_conocimiento/reglas/posposiciones.json';
import pronombres from '../../base_conocimiento/reglas/pronombres.json';
import pronunciacion from '../../base_conocimiento/reglas/pronunciacion.json';
import sintagma from '../../base_conocimiento/reglas/sintagma.json';
import subordinacion from '../../base_conocimiento/reglas/subordinacion.json';
import verbo from '../../base_conocimiento/reglas/verbo.json';
import { puedeMarcarErrorPorNivel2, respaldaMarcarError } from './ruleBacking';
import type { Rule } from './tutorMessages';

export interface KnowledgeRule extends Rule {
  etiquetas: string[];
}

export interface BibliographySource {
  clave: string;
  referencia: string;
  peso: string;
}

const RULES = [
  declinacion,
  estilo,
  formacion,
  numerales,
  oracion,
  ortografia,
  posposiciones,
  pronombres,
  pronunciacion,
  sintagma,
  subordinacion,
  verbo,
].flatMap((file) => file.reglas as unknown as KnowledgeRule[]);

const BY_ID = new Map(RULES.map((rule) => [rule.id, rule]));
const SOURCES = new Map((bibliografia.fuentes as BibliographySource[]).map((source) => [source.clave, source]));

export const regla = (id: string): KnowledgeRule | undefined => BY_ID.get(id);
export const fuente = (clave: string): BibliographySource | undefined => SOURCES.get(clave);

/** Los ejemplos de todas las reglas, con su traducción. */
export const ejemplosDeReglas = (): { eu: string; es: string }[] => RULES.flatMap((rule) => rule.ejemplos);

/** Texto de una regla para el alumno: sin las remisiones internas «(ver verbo-da-du)». */
export const paraAlumno = (text: string): string => text.replace(/\s*\(ver [a-z]+(-[a-z0-9]+)+\)/g, '');

/** Nivel de respaldo de una regla (alcance v2, §4). */
export type Backing = 'norma' | 'descrito' | 'sin-verificar';

const citedKeys = (rule: Rule): string[] => [
  ...(rule.consultadas ?? []).map((c) => c.clave),
  ...(rule.fuentes ?? []).flatMap((s) => [...(s.norma ?? '').matchAll(/\[([A-Za-z][A-Za-z0-9-]*)\]/g)].map((m) => m[1])),
];

/**
 * Una regla con `consultadas` es nivel 2 aunque cite además una norma: la norma puede cubrir solo una parte
 * (orto-r-final: la norma 200 solo trata las siglas). Qué reglas llegan al nivel 1 es parte de la tarea 16.
 */
export function respaldo(rule: Rule): Backing {
  if (rule.consultadas?.length) return 'descrito';
  const weights = citedKeys(rule).map((key) => fuente(key)?.peso);
  if (weights.includes('norma')) return 'norma';
  return weights.includes('euskaltzaindia-consulta') ? 'descrito' : 'sin-verificar';
}

/**
 * Lo que ve el alumno junto a la explicación: de dónde sale, sin presentar una descripción como norma.
 * Si alguna obra de `consultadas` permite marcar el error, se cita esa.
 */
export function etiquetaRespaldo(rule: Rule): string {
  const level = respaldo(rule);
  if (level === 'sin-verificar') return 'Sin verificar';
  if (level === 'norma') {
    return `Norma de Euskaltzaindia (${citedKeys(rule).find((k) => fuente(k)?.peso === 'norma')})`;
  }
  const work = rule.consultadas?.find(respaldaMarcarError) ?? rule.consultadas?.[0];
  const cited = work ? `${work.clave} ${work.ubicacion}` : citedKeys(rule).find((k) => fuente(k)?.peso === 'euskaltzaindia-consulta');
  return `Descrito en ${cited} · no es norma`;
}

/**
 * ¿Puede el tutor marcar como error el error típico de esta regla? («Cuándo marca error el tutor», índice maestro)
 * De momento, solo por nivel 2 (ruleBacking.ts). El nivel 1, una araua numerada, es parte de la tarea 16.
 */
export const puedeMarcarError = (rule: Rule): boolean => puedeMarcarErrorPorNivel2(rule);

const STOPWORDS = new Set(
  'a al algo antes así aquí como cómo con cuál cuáles cuando cuándo de del dice digo donde dónde el ella en entre es esa ese eso esta está este esto forma frase hace hacer hay la las le lleva lo los más me mi no nos o para pero poner pone por porque qué que quién se si sí significa sin sobre son su también te tiene un una uno usa usar uso va y ya yo palabra palabras regla diferencia euskera pronuncia escribe'.split(' ')
);

const words = (text: string): string[] =>
  text
    .normalize('NFC')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w && !STOPWORDS.has(w));

/**
 * Reglas que pueden responder a una duda, de más a menos pertinente. Solo las que tienen respaldo:
 * lo que está sin verificar no se enseña como un hecho. Si no hay ninguna, el tutor no sabe la respuesta.
 */
export function reglasCandidatas(question: string, limit = 3): KnowledgeRule[] {
  const asked = [...new Set(words(question))];
  if (asked.length === 0) return [];
  const score = (rule: KnowledgeRule): number => {
    const tags = new Set(rule.etiquetas.flatMap(words));
    const title = new Set(words(rule.titulo));
    const body = new Set(words(`${rule.regla} ${rule.ejemplos.map((e) => e.eu).join(' ')}`));
    return asked.reduce((sum, w) => sum + (tags.has(w) ? 3 : 0) + (title.has(w) ? 3 : 0) + (body.has(w) ? 1 : 0), 0);
  };
  return RULES.filter((rule) => respaldo(rule) !== 'sin-verificar')
    .map((rule) => ({ rule, points: score(rule) }))
    .filter(({ points }) => points >= 3)
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map(({ rule }) => rule);
}
