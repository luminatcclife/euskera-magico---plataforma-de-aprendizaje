/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Deberes: qué manda cada clase y en qué punto está cada tarea. La corrección está en homeworkReview.ts.
 * Definición: especificaciones/proyecto/decisiones-19-11.md (§3 y §4) y matriz-de-pantallas.md (§2).
 *
 * El tutor pone la fecha, pero la fecha solo orienta: se puede mover, dejar la tarea o entregarla después.
 */

import { getLesson } from './lessons';
import type { LessonId } from './lessons/types';
import { addDaysToKey, isValidDateKey, toDateKey } from './spacedReview';

/** `archivada`: el alumno ha decidido dejarla; se puede retomar. */
export type HomeworkStatus = 'pendiente' | 'entregada' | 'archivada';

export interface HomeworkField {
  id: string;
  promptEs: string;
  /** `texto` se escribe en euskera; `hecho` es una casilla para lo que se hace fuera de la pantalla. */
  kind: 'texto' | 'hecho';
}

/** Parte de una tarea, de 5 minutos como mucho. */
export interface HomeworkStep {
  titleEs: string;
  introEs: string;
  minutes: number;
  fields: HomeworkField[];
}

export type HomeworkAnswers = Record<string, string>;

export interface HomeworkTask {
  id: string;
  titleEu: string;
  titleEs: string;
  /** Clase que la manda: hasta terminarla, la tarea no aparece. */
  lessonId: LessonId;
  steps: HomeworkStep[];
  /** Sustituida por otra: solo se conserva para quien ya la entregó. */
  isRetired?: boolean;
  status: HomeworkStatus;
  /** Fecha que pone el tutor al terminar la clase (AAAA-MM-DD). */
  dueOn?: string;
  /** Lo escrito, por apartado. Se guarda mientras se escribe. */
  answers: HomeworkAnswers;
  /** Texto entregado antes de que hubiera un campo por apartado, si no se pudo repartir. */
  looseText?: string;
  /** Momento de la entrega (ISO). */
  submittedAt?: string;
  /** Fecha en que el tutor la comentó al empezar una clase. */
  discussedOn?: string;
  /** Fecha en que el tutor recordó que estaba sin entregar: solo lo dice una vez. */
  remindedOn?: string;
}

const DONE = 'hecho' as const;
export const DONE_ANSWER = 'sí';

const text = (id: string, promptEs: string): HomeworkField => ({ id, promptEs, kind: 'texto' });

const blank = { status: 'pendiente' as const, answers: {} };

export const INITIAL_HOMEWORK_LIST: HomeworkTask[] = [
  {
    ...blank,
    id: 'c1-deber',
    titleEu: 'Agurrak',
    titleEs: 'Saludos: qué dirías en cada momento',
    lessonId: 'c1',
    steps: [
      {
        titleEs: 'Un saludo para cada momento',
        introEs: '¿Qué dirías? Escríbelo en euskera.',
        minutes: 4,
        fields: [
          text('a', 'Son las 9 de la mañana.'),
          text('b', 'Son las 6 de la tarde.'),
          text('c', 'Te vas a dormir.'),
          text('d', 'Te despides hasta más tarde.'),
        ],
      },
    ],
  },
  {
    ...blank,
    id: 'c2-deber',
    titleEu: 'Aurkezpenak',
    titleEs: 'Presentarse: quién soy y quién es',
    lessonId: 'c2',
    steps: [
      {
        titleEs: 'Quién es quién',
        introEs: 'Escribe una frase en euskera para cada situación.',
        minutes: 5,
        fields: [
          text('a', 'Di quién eres.'),
          text('b', 'Di quién es alguien que conoces.'),
          text('c', 'Pregúntale a Miren si es Miren.'),
          text('d', 'Pregunta a alguien cómo se llama.'),
        ],
      },
    ],
  },
  {
    ...blank,
    id: 'c3-deber',
    titleEu: 'Lanbideak',
    titleEs: 'Profesiones: a qué se dedica cada uno',
    lessonId: 'c3',
    steps: [
      {
        titleEs: 'A qué se dedica',
        introEs: 'Escribe en euskera. Si no sabes cómo se dice una profesión, usa una de la clase.',
        minutes: 5,
        fields: [
          text('a', 'Di a qué te dedicas. También eres estudiante de euskera.'),
          text('b', 'Di a qué se dedica alguien que conoces.'),
          text('c', 'Pregúntale a Miren si es profesora.'),
          text('d', '«Casa» es «etxe». Escribe «la casa».'),
        ],
      },
    ],
  },
  {
    ...blank,
    id: 'c4-deber',
    titleEu: 'Zenbat?',
    titleEs: 'Cantidades: cuántos hay',
    lessonId: 'c4',
    steps: [
      {
        titleEs: 'Contar y preguntar',
        introEs: 'Escribe en euskera, con los números en letras.',
        minutes: 5,
        fields: [
          text('a', 'Escribe con letras, en este orden: 3, 7 y 10.'),
          text('b', 'Una casa.'),
          text('c', 'Dos médicos.'),
          text('d', 'Pregunta cuántos estudiantes hay.'),
        ],
      },
    ],
  },
  {
    ...blank,
    id: 'c5-deber',
    titleEu: 'Ez eta ere',
    titleEs: 'Decir que no y «yo también»',
    lessonId: 'c5',
    steps: [
      {
        titleEs: 'Negar y coincidir',
        introEs: 'Escribe en euskera. En las dos últimas, contesta a lo que te dicen.',
        minutes: 5,
        fields: [
          text('a', 'No soy médico.'),
          text('b', 'Ander no es profesor.'),
          text('c', 'Miren dice: «Ni irakaslea naiz.» Tú también lo eres. ¿Qué contestas?'),
          text('d', 'Ane dice: «Ni ez naiz idazlea.» Tú tampoco lo eres. ¿Qué contestas?'),
        ],
      },
    ],
  },
  {
    ...blank,
    id: 'c6-deber',
    titleEu: 'Nire lehen elkarrizketa',
    titleEs: 'Presentarte, pedir y dar las gracias',
    lessonId: 'c6',
    steps: [
      {
        titleEs: 'Lo justo para conversar',
        introEs: 'Escribe en euskera lo que dirías en cada situación.',
        minutes: 5,
        fields: [
          text('a', 'Te preguntan «Nongoa zara?». Eres de Bilbao.'),
          text('b', 'Te hablan muy rápido. Di que no entiendes.'),
          text('c', 'En un bar, pide un café por favor.'),
          text('d', 'Te lo traen. Da las gracias.'),
        ],
      },
    ],
  },
  {
    ...blank,
    id: 'hw-1',
    titleEu: 'NORK ariketa',
    titleEs: 'Ejercicio de NORK: 5 frases con la marca -k',
    lessonId: 'c12',
    steps: [
      {
        titleEs: 'Tres frases',
        introEs: 'Escribe una frase con cada verbo. Di siempre quién lo hace, con su marca -k.',
        minutes: 4,
        fields: [text('a', 'jan (comer)'), text('b', 'edan (beber)'), text('c', 'ikusi (ver)')],
      },
      {
        titleEs: 'Dos más',
        introEs: 'Igual que antes. Prueba con otras personas.',
        minutes: 3,
        fields: [text('d', 'irakurri (leer)'), text('e', 'erosi (comprar)')],
      },
    ],
  },
  {
    ...blank,
    id: 'hw-2',
    titleEu: 'Zenbakiak ozen',
    titleEs: 'Números en voz alta: de 20 a 60',
    lessonId: 'c12',
    steps: [
      {
        titleEs: 'Lee en voz alta',
        introEs: 'hogei (20) · hogeita hamabost (35) · berrogei (40) · berrogeita hamazazpi (57)',
        minutes: 2,
        fields: [{ id: 'a', promptEs: 'Ya los he leído en voz alta', kind: DONE }],
      },
    ],
  },
  {
    ...blank,
    id: 'hw-3',
    titleEu: 'Agurren fitxa',
    titleEs: 'Ficha imprimible de saludos',
    lessonId: 'c1',
    isRetired: true,
    steps: [
      {
        titleEs: 'La ficha 01',
        introEs: 'Rellenar los huecos de la ficha (Egun on, Arratsalde on, Gabon, Gero arte).',
        minutes: 5,
        fields: [{ id: 'a', promptEs: 'Ya la he rellenado', kind: DONE }],
      },
    ],
  },
];

export const getFields = (task: Pick<HomeworkTask, 'steps'>): HomeworkField[] => task.steps.flatMap((s) => s.fields);

export const getMinutes = (task: Pick<HomeworkTask, 'steps'>): number =>
  task.steps.reduce((sum, step) => sum + step.minutes, 0);

export const isAnswered = (task: Pick<HomeworkTask, 'answers'>, fieldId: string): boolean =>
  Boolean(task.answers[fieldId]?.trim());

export const countAnswered = (task: HomeworkTask): number =>
  getFields(task).filter((field) => isAnswered(task, field.id)).length;

/** «Saludos: qué dirías…» → «Saludos». */
export const shortTaskTitle = (task: HomeworkTask): string => task.titleEs.split(':')[0].trim();

/* ------------------------------------------------------------------ */
/* Fechas                                                              */
/* ------------------------------------------------------------------ */

/** Días que da el tutor desde que se termina la clase, y los que añade «Mover fecha». */
export const DAYS_TO_DELIVER = 7;

const DATE_FORMAT = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });

const formatDateKey = (key: string): string => {
  const [year, month, day] = key.split('-').map(Number);
  return DATE_FORMAT.format(new Date(year, month - 1, day));
};

export const isPastDue = (task: HomeworkTask, today: Date): boolean =>
  task.status === 'pendiente' && task.dueOn !== undefined && task.dueOn < toDateKey(today);

/** Hechos con fecha y sin adjetivos: nunca «fuera de plazo». */
export function describeStatus(task: HomeworkTask, today: Date): string {
  if (task.status === 'archivada') return 'Archivada';
  if (task.status === 'entregada') return 'Entregada';
  if (!task.dueOn) return 'Pendiente';
  if (isPastDue(task, today)) return `Pendiente · era del ${formatDateKey(task.dueOn)}`;
  return task.dueOn === toDateKey(today) ? 'Se entrega hoy' : `Para el ${formatDateKey(task.dueOn)}`;
}

/* ------------------------------------------------------------------ */
/* Qué se ve y en qué orden                                            */
/* ------------------------------------------------------------------ */

/** Tareas que ya se pueden ver: las de clases terminadas y las que se entregaron. */
export const visibleHomework = (tasks: HomeworkTask[], completed: LessonId[]): HomeworkTask[] =>
  tasks.filter((task) => task.status === 'entregada' || (!task.isRetired && completed.includes(task.lessonId)));

const STATUS_ORDER: HomeworkStatus[] = ['pendiente', 'entregada', 'archivada'];

/** Primero lo pendiente, por fecha; después lo entregado, de más a menos reciente; al final, lo archivado. */
export function sortHomework(tasks: HomeworkTask[]): HomeworkTask[] {
  return [...tasks].sort((a, b) => {
    const byStatus = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
    if (byStatus !== 0) return byStatus;
    if (a.status === 'pendiente') return (a.dueOn ?? '').localeCompare(b.dueOn ?? '');
    return (b.submittedAt ?? '').localeCompare(a.submittedAt ?? '');
  });
}

/** Lo que manda una clase al terminarla. */
export const homeworkOfLesson = (tasks: HomeworkTask[], lessonId: LessonId): HomeworkTask[] =>
  tasks.filter((task) => task.lessonId === lessonId && !task.isRetired);

export interface ClassStartHomework {
  toDiscuss: HomeworkTask[];
  toRemind: HomeworkTask[];
}

/**
 * Lo que el tutor cuenta al empezar una clase: las entregas sin comentar y, una sola vez, lo que está
 * sin entregar. `alreadyTold` son las que ya ha contado en esta misma clase: siguen a la vista al volver.
 */
export function homeworkForClassStart(tasks: HomeworkTask[], alreadyTold: string[]): ClassStartHomework {
  const told = (task: HomeworkTask) => alreadyTold.includes(task.id);
  return {
    toDiscuss: sortHomework(tasks.filter((t) => t.status === 'entregada' && (!t.discussedOn || told(t)))),
    toRemind: sortHomework(tasks.filter((t) => t.status === 'pendiente' && (!t.remindedOn || told(t)))),
  };
}

/* ------------------------------------------------------------------ */
/* Cambios                                                             */
/* ------------------------------------------------------------------ */

const update = (
  tasks: HomeworkTask[],
  ids: string[],
  change: (task: HomeworkTask) => Partial<HomeworkTask>
): HomeworkTask[] => tasks.map((task) => (ids.includes(task.id) ? { ...task, ...change(task) } : task));

/** El tutor pone fecha a lo que se acaba de mandar. Lo que ya la tiene no cambia. */
export function assignDueDates(tasks: HomeworkTask[], completed: LessonId[], today: Date): HomeworkTask[] {
  const dueOn = addDaysToKey(toDateKey(today), DAYS_TO_DELIVER);
  const ids = visibleHomework(tasks, completed)
    .filter((task) => task.status === 'pendiente' && !task.dueOn)
    .map((task) => task.id);
  return ids.length === 0 ? tasks : update(tasks, ids, () => ({ dueOn }));
}

export const saveAnswer = (tasks: HomeworkTask[], id: string, fieldId: string, value: string): HomeworkTask[] =>
  update(tasks, [id], (task) =>
    task.status === 'pendiente' ? { answers: { ...task.answers, [fieldId]: value } } : {}
  );

/** Entrega lo que haya escrito; hace falta al menos una respuesta. */
export const submitHomework = (tasks: HomeworkTask[], id: string, now: Date): HomeworkTask[] =>
  update(tasks, [id], (task) =>
    task.status === 'pendiente' && countAnswered(task) > 0
      ? { status: 'entregada', submittedAt: now.toISOString(), discussedOn: undefined }
      : {}
  );

/** Una semana más, desde la fecha que tenía o, si ya ha pasado, desde hoy. */
export const moveDueDate = (tasks: HomeworkTask[], ids: string[], today: Date): HomeworkTask[] =>
  update(tasks, ids, ({ dueOn }) => {
    const from = dueOn && dueOn > toDateKey(today) ? dueOn : toDateKey(today);
    return { dueOn: addDaysToKey(from, DAYS_TO_DELIVER) };
  });

export const archiveHomework = (tasks: HomeworkTask[], ids: string[]): HomeworkTask[] =>
  update(tasks, ids, (task) => (task.status === 'pendiente' ? { status: 'archivada' } : {}));

export const resumeHomework = (tasks: HomeworkTask[], id: string, today: Date): HomeworkTask[] =>
  update(moveDueDate(tasks, [id], today), [id], () => ({ status: 'pendiente' }));

/** Marca lo que el tutor ya ha contado al empezar la clase. */
export function markTold(tasks: HomeworkTask[], ids: string[], today: Date): HomeworkTask[] {
  const on = toDateKey(today);
  return update(tasks, ids, (task) =>
    task.status === 'entregada' ? { discussedOn: task.discussedOn ?? on } : { remindedOn: task.remindedOn ?? on }
  );
}

/* ------------------------------------------------------------------ */
/* Lectura de lo guardado                                              */
/* ------------------------------------------------------------------ */

/**
 * Reparte en apartados un texto libre: por letras («a) … b) …») o, si no las hay, por líneas cuando
 * hay tantas como apartados. Si no está claro, devuelve null: no se adivina.
 */
export function splitLooseText(raw: string, fields: HomeworkField[]): HomeworkAnswers | null {
  const letters = fields.map((f) => f.id).join('');
  const marks = [...raw.matchAll(new RegExp(`(?:^|\\s)([${letters}])\\s*[).:]\\s*`, 'gi'))];
  if (marks.length > 0) {
    const ids = marks.map((m) => m[1].toLowerCase());
    const startsAtFirst = raw.slice(0, marks[0].index).trim() === '';
    if (!startsAtFirst || new Set(ids).size !== ids.length) return null;
    return Object.fromEntries(
      marks.map((mark, i) => [ids[i], raw.slice(mark.index + mark[0].length, marks[i + 1]?.index).trim()])
    );
  }
  const lines = raw.split('\n').map((line) => line.trim()).filter(Boolean);
  return lines.length === fields.length ? Object.fromEntries(fields.map((f, i) => [f.id, lines[i]])) : null;
}

const STATUSES: HomeworkStatus[] = ['pendiente', 'entregada', 'archivada'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Aplica lo guardado sobre la lista del código, de modo que títulos y enunciados estén al día y solo se
 * conserve lo que aportó el alumno. Entiende el formato anterior, con un solo cuadro de texto.
 */
export function normalizeHomeworkTasks(raw: unknown, fallback: HomeworkTask[]): HomeworkTask[] {
  if (!Array.isArray(raw)) return fallback;

  return fallback.map((task) => {
    const stored = raw.find((item) => isRecord(item) && item.id === task.id);
    if (!isRecord(stored)) return task;
    const status = stored.status === 'fuera_de_plazo' ? 'pendiente' : STATUSES.find((s) => s === stored.status);
    if (!status) return task;

    const fields = getFields(task);
    const storedAnswers = isRecord(stored.answers) ? stored.answers : {};
    let answers: HomeworkAnswers = Object.fromEntries(
      fields.flatMap(({ id }) => (typeof storedAnswers[id] === 'string' ? [[id, storedAnswers[id] as string]] : []))
    );
    let looseText = typeof stored.looseText === 'string' ? stored.looseText : undefined;
    if (typeof stored.submittedAnswer === 'string' && !isRecord(stored.answers)) {
      const split = fields.some((f) => f.kind === 'texto') ? splitLooseText(stored.submittedAnswer, fields) : null;
      if (split) answers = split;
      else looseText = stored.submittedAnswer;
    }
    const dateKey = (value: unknown) => (isValidDateKey(value) ? value : undefined);
    return {
      ...task,
      status,
      answers,
      looseText,
      dueOn: dateKey(stored.dueOn),
      submittedAt: typeof stored.submittedAt === 'string' ? stored.submittedAt : undefined,
      discussedOn: dateKey(stored.discussedOn),
      remindedOn: dateKey(stored.remindedOn),
    };
  });
}

/** «Clase 1 · Saludar y despedirse», para saber qué repasar. */
export function describeLesson(lessonId: LessonId): string {
  const lesson = getLesson(lessonId);
  return `Clase ${lesson.number} · ${lesson.titleEs}`;
}
