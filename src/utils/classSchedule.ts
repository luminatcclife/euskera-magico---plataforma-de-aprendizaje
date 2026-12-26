/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Lógica de horarios psicopedagógicos, días de la semana y control de clases.
 */

import type { LessonId } from './lessons/types';

export type DayType = 
  | 'tema-nuevo' 
  | 'practica-auditiva' 
  | 'repaso-general' 
  | 'creacion-produccion' 
  | 'control-diagnostico' 
  | 'practica-oral-juegos';

export interface DayLessonPlan {
  dayIndex: number; // 1 = Lunes, ... 6 = Sábado
  dayNameEu: string;
  dayNameEs: string;
  dayType: DayType;
  typeTitle: string;
  pedagogicalFocus: string;
  previousTopic: string;
  todayTopic: string;
  objective: string;
  defaultDurationMinutes: number;
}

export const WEEKLY_SCHEDULE: Record<number, DayLessonPlan> = {
  1: {
    dayIndex: 1,
    dayNameEu: 'Astelehena',
    dayNameEs: 'Lunes',
    dayType: 'tema-nuevo',
    typeTitle: 'Tema nuevo (Kontzeptu Berria)',
    pedagogicalFocus: 'Input comprensible, descubrimiento guiado de reglas gramaticales y nuevo vocabulario nuclear.',
    previousTopic: 'NOR kasua (Absolutiboa) eta agurrak: Kaixo, Egun on, Zer moduz?',
    todayTopic: 'NORK kasua (Ergatiboa): -k marka, aditz iragankorrak eta «Nik... dut»',
    objective: 'Comprender por qué el sujeto lleva -k cuando el verbo tiene un objeto directo.',
    defaultDurationMinutes: 45,
  },
  2: {
    dayIndex: 2,
    dayNameEu: 'Asteartea',
    dayNameEs: 'Martes',
    dayType: 'practica-auditiva',
    typeTitle: 'Práctica auditiva (Entzumen Praktika)',
    pedagogicalFocus: 'Discriminación de sibilantes (s, z, x, ts, tz, tx), entonación natural y comprensión de diálogos reales.',
    previousTopic: 'NORK kasua (Ergatiboa) oinarrizkoa',
    todayTopic: 'Soinuen bereizketa: Zuri / Xuri / Txori eta elkarrizketa kafetegian',
    objective: 'Distinguir al oído los sonidos del euskera e identificar quién realiza la acción.',
    defaultDurationMinutes: 45,
  },
  3: {
    dayIndex: 3,
    dayNameEu: 'Asteazkena',
    dayNameEs: 'Miércoles',
    dayType: 'repaso-general',
    typeTitle: 'Repaso general (Kontzeptuen Berrikuspena)',
    pedagogicalFocus: 'Repetición espaciada activa, consolidación de declinaciones (NOR, NORK, NON) y tablas de apoyo.',
    previousTopic: 'Entzumen praktika eta ahoskera',
    todayTopic: 'Deklinabideen mapa: NOR vs NORK vs NON orokorra',
    objective: 'Fijar los sufijos sin dudar al formular oraciones afirmativas y negativas.',
    defaultDurationMinutes: 45,
  },
  4: {
    dayIndex: 4,
    dayNameEu: 'Osteguna',
    dayNameEs: 'Jueves',
    dayType: 'creacion-produccion',
    typeTitle: 'Creación y Producción (Sorkuntza eta Ekoizpena)',
    pedagogicalFocus: 'Producción escrita y oral guiada; redactar micro-historias cotidianas aplicando lo aprendido.',
    previousTopic: 'Deklinabideen mapa orokorra',
    todayTopic: 'Nire eguna kontatzen: Goizean jaikitzen naiz eta kafesnea edaten dut',
    objective: 'Construir un párrafo coherente narrando tu rutina diaria en primera persona.',
    defaultDurationMinutes: 45,
  },
  5: {
    dayIndex: 5,
    dayNameEu: 'Ostirala',
    dayNameEs: 'Viernes',
    dayType: 'control-diagnostico',
    typeTitle: 'Control formativo (Kontrol Diagnostikoa)',
    pedagogicalFocus: 'Autoevaluación constructiva sin castigo; detección de dudas antes del fin de semana.',
    previousTopic: 'Eguneroko errutina eta aditz laguntzaileak',
    todayTopic: 'Asteko balantzea: Ariketa praktikoak eta zalantzen ebazpena',
    objective: 'Comprobar el dominio de los temas de la semana y recibir retroalimentación precisa.',
    defaultDurationMinutes: 45,
  },
  6: {
    dayIndex: 6,
    dayNameEu: 'Larunbata',
    dayNameEs: 'Sábado',
    dayType: 'practica-oral-juegos',
    typeTitle: 'Práctica oral con juegos didácticos (Ahozko Jolasak)',
    pedagogicalFocus: 'Inmersión lúdica: juego de números vigesimales, ruleta de declinaciones y roleplay rápido.',
    previousTopic: 'Asteko balantzea eta kontrol formatiboa',
    todayTopic: 'Zenbaki vigesimalen jolasa (35 = hogeita hamabost) eta hitz puzzlea',
    objective: 'Agilidad mental con números vigesimales y soltura conversacional sin miedo al error.',
    defaultDurationMinutes: 45,
  },
  0: { // Domingo (repaso o preparación)
    dayIndex: 0,
    dayNameEu: 'Igandea',
    dayNameEs: 'Domingo',
    dayType: 'repaso-general',
    typeTitle: 'Repaso libre y lectura guiada (Atseden Aktiboa)',
    pedagogicalFocus: 'Inmersión cultural suave, lectura de cuentos tradicionales vascos y preparación de la semana.',
    previousTopic: 'Zenbaki vigesimalak eta ahozko jolasak',
    todayTopic: 'Euskal mitologia: Mari eta Basajaun laburpena',
    objective: 'Disfrutar del idioma a través de su universo mitológico y léxico natural.',
    defaultDurationMinutes: 45,
  }
};

export type HomeworkStatus = 'pendiente' | 'entregada' | 'fuera_de_plazo';

export interface HomeworkTask {
  id: string;
  titleEu: string;
  titleEs: string;
  dueDate: string;
  status: HomeworkStatus;
  statusLabelEs: string;
  instructions: string;
  areaId: number;
  /** Clase que la manda: hasta terminarla, la tarea no aparece. */
  lessonId: LessonId;
  /** Ejemplo que se ve en el hueco de la respuesta. */
  placeholder?: string;
  /** Sustituida por otra: solo se conserva para quien ya la entregó. */
  isRetired?: boolean;
  /** Texto que entregó el estudiante y momento de la entrega (ISO). */
  submittedAnswer?: string;
  submittedAt?: string;
}

export const INITIAL_HOMEWORK_LIST: HomeworkTask[] = [
  {
    id: 'c1-deber',
    titleEu: 'Agurrak',
    titleEs: 'Saludos: qué dirías en cada momento',
    dueDate: 'Esta semana',
    status: 'pendiente',
    statusLabelEs: 'pendiente de entrega',
    instructions:
      'Escribe qué dirías en euskera:\na) Son las 9 de la mañana.\nb) Son las 6 de la tarde.\nc) Te vas a dormir.\nd) Te despides hasta más tarde.',
    areaId: 3,
    lessonId: 'c1',
    placeholder: 'a) … b) … c) … d) …',
  },
  {
    id: 'c2-deber',
    titleEu: 'Aurkezpenak',
    titleEs: 'Presentarse: quién soy y quién es',
    dueDate: 'Esta semana',
    status: 'pendiente',
    statusLabelEs: 'pendiente de entrega',
    instructions:
      'Escribe en euskera:\na) Quién eres.\nb) Quién es alguien que conoces.\nc) Pregúntale a Miren si es Miren.\nd) Pregunta a alguien cómo se llama.',
    areaId: 3,
    lessonId: 'c2',
    placeholder: 'a) Ni … naiz. b) …',
  },
  {
    id: 'hw-1',
    titleEu: 'NORK ariketa: 5 esaldi ereduarekin',
    titleEs: 'Ejercicio de NORK: 5 oraciones con el modelo ergativo',
    dueDate: 'Esta semana',
    status: 'pendiente',
    statusLabelEs: 'pendiente de entrega',
    instructions: 'Escribe 5 oraciones usando verbos transitivos (jan, edan, ikusi, irakurri, erosi) marcando el sujeto con -k.',
    areaId: 2,
    lessonId: 'c12',
  },
  {
    id: 'hw-2',
    titleEu: 'Zenbaki vigesimalak: 20tik 60ra idatzi',
    titleEs: 'Grabación de pronunciación: Números vigesimales de 20 a 60',
    dueDate: 'Esta semana',
    status: 'pendiente',
    statusLabelEs: 'pendiente de entrega',
    instructions: 'Lee en voz alta: hogei, hogeita hamabost, berrogei, berrogeita hamazazpi.',
    areaId: 1,
    lessonId: 'c12',
  },
  {
    id: 'hw-3',
    titleEu: 'Agurren fitxa deskargagarria osatu',
    titleEs: 'Completar ficha imprimible de fórmulas de saludo',
    dueDate: 'Esta semana',
    status: 'pendiente',
    statusLabelEs: 'pendiente de entrega',
    instructions: 'Rellenar los huecos de la Ficha 01 (Egun on, Arratsalde on, Gabon, Gero arte).',
    areaId: 3,
    lessonId: 'c1',
    isRetired: true,
  },
];

/** Tareas que ya se pueden ver: las de clases terminadas y las que se entregaron. */
export const visibleHomework = (tasks: HomeworkTask[], completed: LessonId[]): HomeworkTask[] =>
  tasks.filter((task) => task.status === 'entregada' || (!task.isRetired && completed.includes(task.lessonId)));

/**
 * Obtiene el saludo personalizado según la hora del día en euskera y castellano
 */
export function getGreetingByTime(studentName: string, date: Date = new Date()): {
  greetingEu: string;
  greetingEs: string;
  fullTitle: string;
} {
  const hours = date.getHours();
  let greetingEu = 'Egun on';
  let greetingEs = 'Buenos días';

  if (hours >= 14 && hours < 20) {
    greetingEu = 'Arratsalde on';
    greetingEs = 'Buenas tardes';
  } else if (hours >= 20 || hours < 6) {
    greetingEu = 'Gabon';
    greetingEs = 'Buenas noches';
  }

  // Quien aún no ha escrito su nombre recibe el saludo sin él
  const name = studentName.trim();
  const greetingEuWithName = name ? `${greetingEu}, ${name}!` : `${greetingEu}!`;

  return {
    greetingEu: greetingEuWithName,
    greetingEs: name ? `${greetingEs}, ${name}` : greetingEs,
    fullTitle: `${greetingEuWithName} Ongi etorri zure euskera eskolara.`
  };
}

/**
 * Formatea segundos a mm:ss
 */
export function formatTimerSeconds(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
