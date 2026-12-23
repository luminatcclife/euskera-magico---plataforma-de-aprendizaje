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

/** Texto de una regla para el alumno: sin las remisiones internas «(ver verbo-da-du)». */
export const paraAlumno = (text: string): string => text.replace(/\s*\(ver [a-z]+(-[a-z0-9]+)+\)/g, '');

/** Nivel de respaldo de una regla (alcance v2, §4). */
export type Backing = 'norma' | 'descrito' | 'sin-verificar';

const citedKeys = (rule: Rule): string[] => [
  ...(rule.consultadas ?? []).map((c) => c.clave),
  ...(rule.fuentes ?? []).flatMap((s) => [...(s.norma ?? '').matchAll(/\[([A-Za-z][A-Za-z0-9-]*)\]/g)].map((m) => m[1])),
];

export function respaldo(rule: Rule): Backing {
  const weights = citedKeys(rule).map((key) => fuente(key)?.peso);
  if (weights.includes('norma')) return 'norma';
  return weights.includes('euskaltzaindia-consulta') ? 'descrito' : 'sin-verificar';
}

/** Lo que ve el alumno junto a la explicación: de dónde sale, sin presentar una descripción como norma. */
export function etiquetaRespaldo(rule: Rule): string {
  const level = respaldo(rule);
  if (level === 'sin-verificar') return 'Sin verificar';
  const consulted = rule.consultadas?.[0];
  if (consulted) return `${level === 'norma' ? 'Norma' : 'Descrito en'} ${consulted.clave} ${consulted.ubicacion}${level === 'norma' ? '' : ' · no es norma'}`;
  const weight = level === 'norma' ? 'norma' : 'euskaltzaindia-consulta';
  const key = citedKeys(rule).find((k) => fuente(k)?.peso === weight);
  return level === 'norma' ? `Norma de Euskaltzaindia (${key})` : `Descrito en ${key} · no es norma`;
}

/**
 * ¿Puede el tutor marcar como error el error típico de esta regla? («Cuándo marca error el tutor», índice maestro)
 * - Sí, si una araua numerada lo da por incorrecto.
 * - Sí, si se han consultado al menos dos obras de Euskaltzaindia, alguna lo da por incorrecto o dice que
 *   la otra forma es obligatoria, y ninguna describe variación.
 * - Sin el campo `consultadas` no se puede comprobar: no.
 */
export function puedeMarcarError(rule: Rule): boolean {
  const consulted = (rule.consultadas ?? []).filter((c) =>
    ['norma', 'euskaltzaindia-consulta'].includes(fuente(c.clave)?.peso ?? '')
  );
  if (!rule.errorTipico || consulted.some((c) => c.describeVariacion)) return false;
  if (consulted.some((c) => fuente(c.clave)?.peso === 'norma' && c.veredicto === 'incorrecto')) return true;
  return new Set(consulted.map((c) => c.clave)).size >= 2 && consulted.some((c) => c.veredicto !== 'no-se-pronuncia');
}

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
