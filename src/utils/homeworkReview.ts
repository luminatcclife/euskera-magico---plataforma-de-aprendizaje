/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Corrección de los deberes. No interviene ningún modelo de lenguaje: cada respuesta se compara con lo que
 * se enseñó en la clase y con las reglas de la base.
 *
 * - Solo se marca un ajuste si su regla tiene respaldo (norma, o `puedeMarcarError`).
 * - Lo que existe pero no es lo habitual se comenta como matiz, sin contarlo como error.
 * - Lo que no se puede comprobar se dice: ni se inventa una corrección ni se da por bueno.
 *
 * Se calcula al mostrarla, así que mejora sola cuando la base gana una regla.
 */

import { MessageAdjustment } from '../types';
import { analyzeSentence } from './euskeraGrammar';
import { etiquetaRespaldo, paraAlumno, puedeMarcarError, regla, respaldo } from './gramatikaRepository';
import { findBackedAdjustment } from './classSession';
import { DONE_ANSWER, HomeworkField, HomeworkTask, getFields, isAnswered, shortTaskTitle } from './homework';
import { FILLERS, PERSON_RULE, checkPersonVerb, VERB_OF, type Person } from './personAgreement';
import { diagnoseAnswer, readThroughTypos } from './answerDiagnosis';
import { describeTypo, findResemblance } from './lessons/spelling';
import { ERE_RULE, EZ_RULE, checkEreOrder, checkEzOrder } from './negation';
import { BAT_RULE, NUMBER_NAMES, checkBatOrder } from './quantities';
import { findProfession, findSpanishProfession, professionEs, withArticle } from './professions';
import { readJobClause } from './lessons/jobs';
import { removeOpeningSigns } from './lessons/signs';
import { editDistance, normalizeAnswer, splitSentences, tokenize } from './lessons/text';
import type { LessonId } from './lessons/types';

export type Verdict = 'bien' | 'ajuste' | 'matiz' | 'en-parte' | 'sin-comprobar' | 'hecho' | 'vacia';

export const VERDICT_LABELS: Record<Verdict, string> = {
  bien: 'Bien',
  ajuste: 'Para ajustar',
  matiz: 'Un matiz',
  'en-parte': 'Comprobado en parte',
  'sin-comprobar': 'Sin comprobar',
  hecho: 'Hecho',
  vacia: 'Sin responder',
};

export interface FieldReview {
  fieldId: string;
  promptEs: string;
  answer: string;
  verdict: Verdict;
  noteEs: string;
  /** Respuesta de referencia, si la hay. */
  modelEu?: string;
  adjustments: MessageAdjustment[];
}

/** Los ajustes de una misma regla se cuentan una vez, con todas las frases en que salen. */
export interface GroupedAdjustment {
  ruleId: string;
  topicEs: string;
  examples: { original: string; suggested: string }[];
  whyEs: string;
  sourceLabel: string;
  /** Clase donde se vio. */
  lessonId: LessonId;
}

export interface HomeworkReview {
  fields: FieldReview[];
  adjustments: GroupedAdjustment[];
  /** Lo que se repite, contado como observación. */
  patternEs?: string;
  summaryEs: string;
}

type ContentReview = Pick<FieldReview, 'verdict' | 'noteEs'> & { adjustment?: MessageAdjustment };

/* ------------------------------------------------------------------ */
/* Expresiones que se aprenden enteras                                 */
/* ------------------------------------------------------------------ */

interface Expected {
  model: string;
  /** Otras formas igual de habituales, además de la de referencia. */
  usual?: string[];
  okEs: string;
  /** Formas que valen o existen, con su matiz. */
  nuances: Record<string, string>;
  /** Formas que pueden acompañar a la habitual sin cambiar nada. */
  alongside?: string[];
}

const CHAT = ['Kaixo', 'Zer moduz', 'Ondo', 'Eta zu'];

const MAX_TYPO_DISTANCE = 2;

function reviewExpression(answer: string, expected: Expected): ContentReview {
  const { model, okEs, nuances } = expected;
  const usual = [model, ...(expected.usual ?? [])].map(normalizeAnswer);
  const nuanceOf = new Map(Object.entries(nuances).map(([eu, note]) => [normalizeAnswer(eu), note]));
  const alongside = (expected.alongside ?? []).map(normalizeAnswer);
  const known = [...new Set([...usual, ...nuanceOf.keys(), ...alongside])].sort((a, b) => b.length - a.length);

  // Se lee de izquierda a derecha: cada trozo es una expresión conocida o una palabra suelta sin comprobar.
  let rest = tokenize(answer);
  const found = new Set<string>();
  const unknown: string[] = [];
  while (rest.length > 0) {
    const said = `${rest.join(' ')} `;
    const match = known.find((form) => said.startsWith(`${form} `));
    if (match) found.add(match);
    else unknown.push(rest[0]);
    rest = rest.slice(match ? match.split(' ').length : 1);
  }

  const hasUsual = usual.some((form) => found.has(form));
  const notes = [...found]
    .filter((form) => nuanceOf.has(form) && !(hasUsual && alongside.includes(form)))
    .map((form) => nuanceOf.get(form)!);

  // Qué letra falla, qué palabra falta o si cambia el orden
  const diagnosis = hasUsual || unknown.length === 0 ? null : diagnoseAnswer(answer, [model, ...(expected.usual ?? [])], true);
  const diagnosed = (): ContentReview => ({ verdict: 'sin-comprobar', noteEs: `${diagnosis!.textEs} En clase vimos «${model}»` });
  // «Ni ere bay»: una letra, no «Ni ere» y una palabra más
  if (diagnosis?.isOnlySpelling) return diagnosed();
  if (notes.length > 0) return { verdict: 'matiz', noteEs: notes.join(' ') };
  if (hasUsual && unknown.length === 0) return { verdict: 'bien', noteEs: okEs };
  if (hasUsual) {
    return { verdict: 'en-parte', noteEs: `${okEs} El resto no lo puedo comprobar: «${unknown.join(' ')}».` };
  }
  const squeezed = tokenize(answer).join('');
  if (diagnosis && !diagnosis.hasOtherWords) return diagnosed();
  const isTypo = usual.some((form) => {
    const distance = editDistance(squeezed, form.replace(/ /g, ''));
    return distance <= MAX_TYPO_DISTANCE && squeezed.length > MAX_TYPO_DISTANCE * 2;
  });
  return {
    verdict: 'sin-comprobar',
    noteEs: isTypo
      ? `Se parece a «${model}», pero no está escrito igual que en clase. Compáralo letra por letra.`
      : `Esta respuesta no está entre las que puedo comprobar. No digo que esté mal: en clase vimos «${model}»`,
  };
}

/* ------------------------------------------------------------------ */
/* Decir quién es alguien                                              */
/* ------------------------------------------------------------------ */

const MEANS: Record<Person, string> = { ni: 'yo soy', zu: 'tú eres', hura: 'él o ella es' };

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

function reviewWhoIs(answer: string, asked: Person, askedName?: string): ContentReview {
  // «Ni Sol nais»: se señala la letra antes de mirar nada más
  const { notes } = readThroughTypos(answer, [asked, VERB_OF[asked]]);
  if (notes.length === 0) return reviewWhoIsWritten(answer, asked, askedName);
  return { verdict: 'sin-comprobar', noteEs: notes.join(' ') };
}

function reviewWhoIsWritten(answer: string, asked: Person, askedName?: string): ContentReview {
  const isQuestion = asked === 'zu';
  const model = `${capitalize(asked)} ${askedName ?? '…'} ${VERB_OF[asked]}${isQuestion ? '?' : '.'}`;
  const cannotCheck = (reason = 'Esta frase no la puedo comprobar con lo que hemos visto.'): ContentReview => ({
    verdict: 'sin-comprobar',
    noteEs: `${reason} No digo que esté mal: en clase vimos «${model}»`,
  });

  const words = answer.replace(/[.,;:!?¡¿«»"'()]/g, ' ').split(/\s+/).filter(Boolean);
  while (words.length > 0 && FILLERS.has(words[0].toLowerCase())) words.shift();
  const lower = words.map((w) => w.toLowerCase());

  // «Miren dut izena» (cap. 13 de la base)
  if (asked === 'ni' && lower.length >= 3 && lower.slice(-2).join(' ') === 'dut izena') {
    return { verdict: 'bien', noteEs: 'Es otra manera de decir tu nombre, tan buena como «Ni … naiz». El nombre no lo reviso.' };
  }

  const verbs = lower.filter((w) => Object.values(VERB_OF).includes(w));
  const pronouns = lower.filter((w) => w in VERB_OF) as Person[];
  if (verbs.length !== 1 || pronouns.length > 1) return cannotCheck();
  const [verb] = verbs;
  const pronoun = pronouns[0] ?? null;
  if (pronoun && lower[0] !== pronoun) return cannotCheck();

  const verbIndex = lower.indexOf(verb);
  const names = words.filter((_, i) => i !== verbIndex && !(pronoun && i === 0));
  if (names.length === 0) return cannotCheck('Falta decir quién.');
  const isNeutral = verbIndex === words.length - 1;
  const isMarked = verbIndex === (pronoun ? 1 : 0);
  if (!isNeutral && !isMarked) return cannotCheck();

  const name = names.join(' ');
  if (pronoun && VERB_OF[pronoun] !== verb) {
    const suggested = `${capitalize(pronoun)} ${name} ${VERB_OF[pronoun]}${isQuestion ? '?' : '.'}`;
    const rule = regla(PERSON_RULE);
    // Sin una regla con respaldo se enseña la ficha, pero no se marca error
    if (!rule || !puedeMarcarError(rule)) {
      return {
        verdict: 'matiz',
        noteEs: `Compárala con la ficha de la clase 2: «${pronoun}» va con «${VERB_OF[pronoun]}». Quedaría «${suggested}»`,
      };
    }
    return {
      verdict: 'ajuste',
      noteEs: `«${capitalize(pronoun)}» va con «${VERB_OF[pronoun]}».`,
      adjustment: {
        ruleId: rule.id,
        original: answer,
        suggested,
        explanationEs: rule.regla,
        whyEs: paraAlumno(rule.porque ?? rule.regla),
        sourceLabel: etiquetaRespaldo(rule),
      },
    };
  }

  const said = (Object.keys(VERB_OF) as Person[]).find((p) => VERB_OF[p] === verb)!;
  if (said !== asked) {
    return { verdict: 'matiz', noteEs: `La persona y el verbo casan, pero dice «${MEANS[said]}…». Lo que se pedía es «${model}»` };
  }
  // Sin pronombre, un único nombre; con él, hasta nombre y dos apellidos
  const looksLikeName = names.length <= (pronoun ? 3 : 1) && names.every((n) => /^\p{Lu}/u.test(n));
  if (!looksLikeName) {
    return {
      verdict: 'en-parte',
      noteEs: `El verbo es el de esa persona: «${verb}». Lo que no puedo comprobar es «${name}»: si es un nombre, está bien.`,
    };
  }
  if (askedName && normalizeAnswer(name) !== normalizeAnswer(askedName)) {
    return { verdict: 'matiz', noteEs: `La frase está bien hecha, pero preguntas por ${name}. Para ${askedName}: «${model}»` };
  }
  if (isMarked) {
    return { verdict: 'matiz', noteEs: `Ese orden existe, pero destaca otra cosa. El neutro lleva el verbo al final: «${model}»` };
  }
  const without = pronoun ? '' : ` Sin «${asked}» también vale: el verbo ya dice quién es.`;
  return {
    verdict: 'bien',
    noteEs: `La persona y el verbo casan, y el verbo va al final.${without}${askedName ? '' : ' El nombre no lo reviso.'}`,
  };
}

/* ------------------------------------------------------------------ */
/* Decir a qué se dedica alguien                                       */
/* ------------------------------------------------------------------ */

function reviewJob(answer: string, asked: Person, askedJob?: string): ContentReview {
  const end = asked === 'zu' ? '?' : '.';
  const model = `${capitalize(asked)} ${askedJob ?? '…'} ${VERB_OF[asked]}${end}`;
  const adjustment = findBackedAdjustment(removeOpeningSigns(answer), checkPersonVerb);
  if (adjustment) return { verdict: 'ajuste', noteEs: adjustment.explanationEs, adjustment };

  const words = answer.replace(/[.,;:!?¡¿«»"'()]/g, ' ').split(/\s+/).filter(Boolean);
  const job = readJobClause(words);
  const usesVerb = words.some((w) => w.toLowerCase() === VERB_OF[job.person ?? asked]);
  const spanish = words.some((w) => findProfession(w)) ? undefined : findSpanishProfession(answer);
  if (spanish) {
    return { verdict: 'sin-comprobar', noteEs: `En euskera, «${professionEs(spanish)}» es «${withArticle(spanish)}».` };
  }
  if (job.misspelled) {
    return {
      verdict: 'sin-comprobar',
      noteEs: job.misspelled.isPlural
        ? `«${job.misspelled.written}» lleva -ak. Para una sola persona, en clase vimos la -a: «${withArticle(job.misspelled.profession)}».`
        : describeTypo(job.misspelled.written, withArticle(job.misspelled.profession)),
    };
  }
  if (job.person && job.person !== asked && (job.profession || job.unlisted)) {
    return { verdict: 'matiz', noteEs: `La persona y el verbo casan, pero dice «${MEANS[job.person]}…». Lo que se pedía es «${model}»` };
  }
  if (!job.profession || job.isNegative || !usesVerb) {
    if (job.unlisted && usesVerb && !job.isNegative) {
      return {
        verdict: 'en-parte',
        noteEs: `El verbo es el de esa persona. «${job.unlisted}» no está entre las profesiones que puedo comprobar.`,
      };
    }
    return {
      verdict: 'sin-comprobar',
      noteEs: `Esta frase no la puedo comprobar con lo que hemos visto. No digo que esté mal: en clase vimos «${model}»`,
    };
  }
  const usual = withArticle(job.profession);
  if (askedJob && usual !== askedJob) {
    return { verdict: 'matiz', noteEs: `La frase está bien hecha, pero dice «${professionEs(job.profession)}». Lo que se pedía es «${model}»` };
  }
  if (job.lacksArticle) {
    return { verdict: 'matiz', noteEs: `Sin la -a también existe, sobre todo en el norte y el este. Lo más habitual es «${usual}».` };
  }
  if (job.isMarkedOrder) {
    return { verdict: 'matiz', noteEs: `Ese orden existe, pero destaca otra cosa. El neutro lleva el verbo al final: «${model}»` };
  }
  if (job.others.length > 0) {
    return { verdict: 'en-parte', noteEs: `«${usual}» y el verbo están bien. El resto no lo he comprobado: «${job.others.join(' ')}».` };
  }
  return { verdict: 'bien', noteEs: `«${usual}» lleva su -a, y el verbo es el de esa persona.` };
}

/* ------------------------------------------------------------------ */
/* Números y cantidades                                                */
/* ------------------------------------------------------------------ */

const OTHER_NAMES: Record<string, string> = { hirur: 'hiru', bortz: 'bost' };

/** Una lista de números en letras, en el orden pedido. */
function reviewNumbers(answer: string, asked: number[]): ContentReview {
  const written = tokenize(answer).filter((w) => w !== 'eta');
  const model = asked.map((n) => NUMBER_NAMES[n]);
  if (written.length !== asked.length) {
    return { verdict: 'sin-comprobar', noteEs: `Se pedían ${asked.length} números y leo ${written.length}. En clase vimos «${model.join(', ')}».` };
  }
  if (written.every((w, i) => w === String(asked[i]))) {
    return { verdict: 'sin-comprobar', noteEs: `Son esos números, pero se pedían con letras: «${model.join(', ')}».` };
  }
  const wrong = asked.flatMap((n, i) => ((OTHER_NAMES[written[i]] ?? written[i]) === NUMBER_NAMES[n] ? [] : [findResemblance(written[i], NUMBER_NAMES[n]) === 'typo' && !NUMBER_NAMES.includes(written[i]) ? describeTypo(written[i], NUMBER_NAMES[n]) : `${n} es «${NUMBER_NAMES[n]}», y has escrito «${written[i]}».`]));
  if (wrong.length === 0) return { verdict: 'bien', noteEs: 'Los números están bien escritos y en su orden.' };
  return { verdict: wrong.length < asked.length ? 'en-parte' : 'sin-comprobar', noteEs: wrong.join(' ') };
}

/** Un nombre con su número: el sitio de «bat» se ajusta con su regla; lo demás se compara con lo previsto. */
function reviewQuantity(answer: string, expected: Expected): ContentReview {
  const adjustment = findBackedAdjustment(removeOpeningSigns(answer), checkBatOrder);
  return adjustment ? { verdict: 'ajuste', noteEs: adjustment.explanationEs, adjustment } : reviewExpression(answer, expected);
}

/* ------------------------------------------------------------------ */
/* Decir que no, «yo también» y «yo tampoco»                           */
/* ------------------------------------------------------------------ */

/** La persona y el verbo, el sitio de «ere» y el de «ez» se ajustan con su regla; lo demás se compara con lo previsto. */
function reviewNegation(answer: string, expected: Expected): ContentReview {
  const adjustment = findBackedAdjustment(
    removeOpeningSigns(answer),
    (sentence) => checkPersonVerb(sentence) ?? checkEreOrder(sentence) ?? checkEzOrder(sentence)
  );
  return adjustment ? { verdict: 'ajuste', noteEs: adjustment.explanationEs, adjustment } : reviewExpression(answer, expected);
}

const negation = (expected: Expected): FieldSpec => ({
  modelEu: expected.model,
  review: (answer) => reviewNegation(answer, expected),
});

/* ------------------------------------------------------------------ */
/* Frases libres con la marca -k                                       */
/* ------------------------------------------------------------------ */

function reviewErgative(answer: string): ContentReview {
  for (const sentence of splitSentences(answer)) {
    const adjustment = findBackedAdjustment(sentence);
    if (adjustment) return { verdict: 'ajuste', noteEs: adjustment.explanationEs, adjustment };
  }
  const analysis = analyzeSentence(answer);
  if (analysis.isCorrect && analysis.isTransitive && analysis.hasErgativeMark && analysis.detectedSubject) {
    return {
      verdict: 'en-parte',
      noteEs: `La marca -k está en su sitio: «${analysis.detectedSubject}». El resto de la frase no lo he comprobado.`,
    };
  }
  return { verdict: 'sin-comprobar', noteEs: 'No puedo comprobar esta frase: no reconozco en ella quién lo hace y con qué verbo.' };
}

/* ------------------------------------------------------------------ */
/* Qué se espera en cada apartado                                      */
/* ------------------------------------------------------------------ */

const TOO_LATE = (usual: string, when: string) => `Ese saludo es de otra hora. ${when}, lo habitual es «${usual}»`;
const KAIXO = (usual: string) => `«Kaixo!» vale a cualquier hora con alguien de confianza. El saludo de ese momento es «${usual}»`;

interface FieldSpec {
  modelEu?: string;
  isQuestion?: boolean;
  review: (answer: string) => ContentReview;
}

const expression = (expected: Expected, isQuestion = false): FieldSpec => ({
  modelEu: expected.model,
  isQuestion,
  review: (answer) => reviewExpression(answer, expected),
});

const WITHOUT_ARTICLE = (usual: string) => `Sin la -a también existe, sobre todo en el norte y el este. Lo más habitual es «${usual}».`;
const OTHER_ORDER = (usual: string) => `Ese orden existe, pero destaca otra cosa. El de la clase es «${usual}»`;
/** El mismo comentario para varias formas. */
const both = (forms: string[], noteEs: string) => Object.fromEntries(forms.map((form) => [form, noteEs]));

const SPECS: Record<string, Record<string, FieldSpec>> = {
  'c1-deber': {
    a: expression({
      model: 'Egun on!',
      okEs: 'Es el saludo de la mañana.',
      nuances: {
        Kaixo: KAIXO('Egun on!'),
        'Arratsalde on': TOO_LATE('Egun on!', 'Por la mañana'),
        Gabon: TOO_LATE('Egun on!', 'Por la mañana'),
        'Gau on': TOO_LATE('Egun on!', 'Por la mañana'),
        Agur: '«Agur!» puede ser un saludo, pero sobre todo es «adiós». Por la mañana, lo habitual es «Egun on!»',
      },
      alongside: CHAT,
    }),
    b: expression({
      model: 'Arratsalde on!',
      okEs: 'Es el saludo de la tarde.',
      nuances: {
        Kaixo: KAIXO('Arratsalde on!'),
        'Egun on': TOO_LATE('Arratsalde on!', 'Por la tarde'),
        Gabon: TOO_LATE('Arratsalde on!', 'Por la tarde'),
        'Gau on': TOO_LATE('Arratsalde on!', 'Por la tarde'),
        Agur: '«Agur!» puede ser un saludo, pero sobre todo es «adiós». Por la tarde, lo habitual es «Arratsalde on!»',
      },
      alongside: CHAT,
    }),
    c: expression({
      model: 'Gabon!',
      usual: ['Gau on'],
      okEs: 'Es lo que se dice por la noche. «Gabon!» y «Gau on!» significan lo mismo.',
      nuances: {
        Agur: '«Agur!» es «adiós» y vale para despedirse. Por la noche, lo habitual es «Gabon!»',
        'Egun on': TOO_LATE('Gabon!', 'Por la noche'),
        'Arratsalde on': TOO_LATE('Gabon!', 'Por la noche'),
        Kaixo: '«Kaixo!» es «hola». Al irte a dormir, lo habitual es «Gabon!»',
      },
      alongside: ['Agur', 'Bihar arte'],
    }),
    d: expression({
      model: 'Gero arte!',
      okEs: 'Es «hasta luego».',
      nuances: {
        Agur: '«Agur!» vale para despedirse. Si os vais a ver más tarde, «Gero arte!» lo dice: «hasta luego».',
        'Bihar arte': '«Bihar arte!» es «hasta mañana». Para «hasta luego», «Gero arte!»',
        Kaixo: '«Kaixo!» es «hola». Para despedirte hasta más tarde, «Gero arte!»',
      },
      alongside: ['Agur'],
    }),
  },
  'c2-deber': {
    a: { modelEu: 'Ni … naiz.', review: (answer) => reviewWhoIs(answer, 'ni') },
    b: { modelEu: 'Hura … da.', review: (answer) => reviewWhoIs(answer, 'hura') },
    c: { modelEu: 'Zu Miren zara?', isQuestion: true, review: (answer) => reviewWhoIs(answer, 'zu', 'Miren') },
    d: expression(
      {
        model: 'Nola duzu izena?',
        usual: ['Zein da zure izena'],
        okEs: 'Así se pregunta el nombre.',
        nuances: {
          'Eta zu': '«Eta zu?» es «¿y tú?»: sirve si antes has dicho tu nombre. Para empezar tú, «Nola duzu izena?»',
          'Nor da': '«Nor da?» es «¿quién es?»: pregunta por otra persona. Para preguntar su nombre a alguien, «Nola duzu izena?»',
        },
        alongside: ['Kaixo', 'Egun on', 'Arratsalde on', 'Gabon', 'Eta zu'],
      },
      true
    ),
  },
  'c3-deber': {
    a: { modelEu: 'Ni … naiz.', review: (answer) => reviewJob(answer, 'ni') },
    b: { modelEu: 'Hura … da.', review: (answer) => reviewJob(answer, 'hura') },
    c: { modelEu: 'Zu irakaslea zara?', isQuestion: true, review: (answer) => reviewJob(answer, 'zu', 'irakaslea') },
    d: expression({
      model: 'etxea',
      okEs: 'La -a del final es «la».',
      nuances: { etxe: '«Etxe» es «casa». Para decir «la casa» se añade la -a: «etxea».' },
    }),
  },
  'c4-deber': {
    a: { modelEu: 'hiru, zazpi, hamar', review: (answer) => reviewNumbers(answer, [3, 7, 10]) },
    b: {
      modelEu: 'Etxe bat',
      review: (answer) =>
        reviewQuantity(answer, {
          model: 'Etxe bat',
          okEs: '«Bat» va detrás, y «etxe», sin la -a.',
          nuances: {
            Etxea: '«Etxea» es «la casa». Para decir que es una, «Etxe bat».',
            'Etxea bat': 'El orden está bien. Con «bat», el nombre va sin la -a: «Etxe bat».',
          },
        }),
    },
    c: {
      modelEu: 'Bi mediku',
      review: (answer) =>
        reviewQuantity(answer, {
          model: 'Bi mediku',
          usual: ['Bi sendagile'],
          okEs: 'El número va delante, y el nombre, sin la -a.',
          nuances: {
            'Mediku bi': '«Bi» detrás también existe, sobre todo en el oeste. En clase vimos «Bi mediku».',
            'Bi medikuak': '«Bi medikuak» es «los dos médicos». Para decir cuántos hay, «Bi mediku».',
            'Bi medikua': 'El número está en su sitio. Con un número, el nombre va sin la -a: «Bi mediku».',
          },
        }),
    },
    d: expression(
      {
        model: 'Zenbat ikasle?',
        usual: ['Zenbat ikasle dira', 'Zenbat ikasle daude', 'Zenbat ikasle dago'],
        okEs: '«Zenbat» va delante, y el nombre, sin la -a.',
        nuances: {
          'Zenbat ikaslea': '«Zenbat» está en su sitio. Detrás, el nombre va sin la -a: «Zenbat ikasle?»',
          'Zenbat ikasleak': '«Zenbat» está en su sitio. Detrás, el nombre va sin nada: «Zenbat ikasle?»',
          'Ikasle zenbat': '«Zenbat» va delante del nombre: «Zenbat ikasle?»',
        },
        alongside: ['Kaixo'],
      },
      true
    ),
  },
  'c5-deber': {
    a: negation({
      model: 'Ez naiz medikua.',
      usual: ['Ni ez naiz medikua', 'Ez naiz sendagilea', 'Ni ez naiz sendagilea'],
      okEs: '«Ez» y «naiz» van juntos, y la profesión, detrás con su -a.',
      nuances: {
        ...both(['Ez naiz mediku', 'Ni ez naiz mediku'], WITHOUT_ARTICLE('medikua')),
        ...both(['Medikua ez naiz', 'Ni medikua ez naiz'], OTHER_ORDER('Ez naiz medikua.')),
        ...both(['Medikua naiz', 'Ni medikua naiz'], 'La frase está bien hecha, pero dice que sí lo eres. Para decir que no: «Ez naiz medikua.»'),
        'Ez medikua naiz': 'Puede leerse como «no, soy médico». Para decir que no lo eres, «ez» va junto al verbo: «Ez naiz medikua.»',
      },
      alongside: ['Ez', 'Kaixo'],
    }),
    b: negation({
      model: 'Ander ez da irakaslea.',
      usual: ['Hura ez da irakaslea'],
      okEs: '«Ez» y «da» van juntos, y la profesión, detrás con su -a.',
      nuances: {
        'Ander ez da irakasle': WITHOUT_ARTICLE('irakaslea'),
        ...both(['Ander irakaslea ez da', 'Ez da irakaslea Ander', 'Ez da Ander irakaslea'], OTHER_ORDER('Ander ez da irakaslea.')),
        'Ander irakaslea da': 'La frase está bien hecha, pero dice que sí lo es. Para decir que no: «Ander ez da irakaslea.»',
        'Ez da irakaslea': 'Está bien. Con su nombre se sabe de quién hablas: «Ander ez da irakaslea.»',
      },
      alongside: ['Ez'],
    }),
    c: negation({
      model: 'Ni ere bai.',
      usual: ['Baita ni ere', 'Bai ni ere', 'Ni ere irakaslea naiz'],
      okEs: '«Ere» va detrás de «ni». Es «yo también».',
      nuances: {
        'Ni ere': 'También se dice. Con «bai» queda más claro: «Ni ere bai.»',
        'Ni ere ez': 'Eso es «yo tampoco». Miren ha dicho que sí, así que va con «bai»: «Ni ere bai.»',
        'Ni bai ere': 'Las palabras son esas, pero «ere» va justo detrás de «ni»: «Ni ere bai.»',
        'Nik ere bai': 'Con «naiz» se dice «ni», sin la -k: «Ni ere bai.»',
        ...both(['Irakaslea naiz', 'Ni irakaslea naiz'], 'Eso también contesta. Para decir «yo también»: «Ni ere bai.»'),
      },
      alongside: ['Bai', 'Kaixo', 'Kaixo Miren'],
    }),
    d: negation({
      model: 'Ni ere ez.',
      usual: ['Ezta ni ere', 'Ez ni ere', 'Ni ere ez naiz idazlea'],
      okEs: '«Ere» va detrás de «ni», y como Ane ha dicho que no, se termina con «ez». Es «yo tampoco».',
      nuances: {
        'Ni ere bai': 'Eso es «yo también». Ane ha dicho que no, así que va con «ez»: «Ni ere ez.»',
        'Ni ere': 'Falta el «no» del final: «Ni ere ez.»',
        'Ni ez ere': 'Las palabras son esas, pero «ere» va justo detrás de «ni»: «Ni ere ez.»',
        'Nik ere ez': 'Con «naiz» se dice «ni», sin la -k: «Ni ere ez.»',
        ...both(['Ez naiz idazlea', 'Ni ez naiz idazlea'], 'Eso también contesta. Para decir «yo tampoco»: «Ni ere ez.»'),
      },
      alongside: ['Ez', 'Kaixo', 'Kaixo Ane'],
    }),
  },
  'c6-deber': {
    a: negation({
      model: 'Bilbokoa naiz.',
      usual: ['Ni Bilbokoa naiz'],
      okEs: 'De Bilbo, «Bilbokoa», y el verbo al final.',
      nuances: {
        ...both(['Bilbotarra naiz', 'Ni bilbotarra naiz'], 'También se dice: es «bilbaíno, bilbaína». En clase usamos «Bilbokoa naiz.»'),
        ...both(['Bilbaokoa naiz', 'Ni Bilbaokoa naiz'], 'Se entiende. En euskera, el nombre oficial es «Bilbo»: «Bilbokoa naiz.»'),
        ...both(['Ni naiz Bilbokoa', 'Naiz Bilbokoa'], OTHER_ORDER('Bilbokoa naiz.')),
        ...both(['Bilbokoa', 'Ni Bilbokoa'], 'Se entiende. Con la frase entera: «Bilbokoa naiz.»'),
        ...both(['Bilbo', 'Bilbao'], 'Es solo el nombre del sitio. Para «de Bilbao» cambia el final: «Bilbokoa naiz.»'),
        ...both(['Bilbotik naiz', 'Bilbotik'], 'El final -tik es «desde». Para decir de dónde eres: «Bilbokoa naiz.»'),
      },
      alongside: ['Kaixo', 'Eta zu'],
    }),
    b: expression({
      model: 'Barkatu, ez dut ulertzen.',
      usual: ['Ez dut ulertzen', 'Nik ez dut ulertzen', 'Ez dizut ulertzen', 'Ez dizut ulertu', 'Ez dut ulertu'],
      okEs: '«Ez» va pegado al verbo, y «barkatu» lo hace más amable.',
      nuances: {
        'Ni ez dut ulertzen': 'Se entiende, pero ahí «ni» sobra: «Ez dut ulertzen.» Con «dut» se dice «nik», que verás más adelante.',
        'Ez ulertzen dut': 'Las palabras son esas, pero «ez» va pegado al verbo: «Ez dut ulertzen.»',
        'Ez naiz ulertzen': '«Naiz» es «soy». Aquí el verbo es «dut»: «Ez dut ulertzen.»',
        'Poliki, mesedez': 'También sirve, pero eso pide que hable despacio. «No entiendo» es «Ez dut ulertzen.»',
        Barkatu: 'Buen comienzo. Falta decir que no entiendes: «Barkatu, ez dut ulertzen.»',
      },
      alongside: ['Barkatu', 'Poliki', 'Mesedez', 'Errepikatu', 'Kaixo'],
    }),
    c: negation({
      model: 'Kafe bat, mesedez.',
      usual: ['Mesedez, kafe bat', 'Kafe bat nahi dut, mesedez', 'Kafesne bat, mesedez'],
      okEs: '«Bat» va detrás de «kafe», y «mesedez» acompaña a lo que pides.',
      nuances: {
        'Kafea, mesedez': 'También se pide así. Para «un café», con «bat»: «Kafe bat, mesedez.»',
        ...both(['Kafe bat', 'Kafe bat nahi dut'], 'Se entiende. Falta el «por favor»: «Kafe bat, mesedez.»'),
        'Bat kafe, mesedez': '«Bat» va detrás del nombre: «Kafe bat, mesedez.»',
        'Kafea bat, mesedez': 'Con «bat», el nombre va sin la -a: «Kafe bat, mesedez.»',
      },
      alongside: ['Kaixo', 'Egun on', 'Barkatu'],
    }),
    d: expression({
      model: 'Eskerrik asko!',
      usual: ['Mila esker', 'Eskerrik asko zuri', 'Milesker'],
      okEs: 'Es «muchas gracias». Te contestarán «Ez horregatik».',
      nuances: {
        'Ez horregatik': 'Eso es «de nada»: lo dice quien recibe las gracias. Aquí las das tú: «Eskerrik asko!»',
        Mesedez: '«Mesedez» es «por favor», para pedir. Para agradecer: «Eskerrik asko!»',
        Eskerrak: 'Se entiende. La fórmula entera es «Eskerrik asko!»',
      },
      alongside: ['Bai', 'Agur'],
    }),
  },
  'hw-1': Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((id) => [id, { review: reviewErgative }])),
};

/* ------------------------------------------------------------------ */
/* Corrección de una entrega                                           */
/* ------------------------------------------------------------------ */

const SIGNS_RULE = 'orto-signos-final';

/** Qué se llama a cada regla al comentarla y en qué clase se vio. */
const RULE_TOPICS: Record<string, { topicEs: string; lessonId: LessonId }> = {
  [SIGNS_RULE]: { topicEs: 'El signo del principio', lessonId: 'c1' },
  [PERSON_RULE]: { topicEs: 'La pareja de persona y verbo', lessonId: 'c2' },
  [BAT_RULE]: { topicEs: 'El sitio de «bat»', lessonId: 'c4' },
  [EZ_RULE]: { topicEs: 'El sitio de «ez»', lessonId: 'c5' },
  [ERE_RULE]: { topicEs: 'El sitio de «ere»', lessonId: 'c5' },
  'decl-nork': { topicEs: 'La marca -k', lessonId: 'c12' },
};

function findSignsAdjustment(answer: string, corrected: string): MessageAdjustment | null {
  if (!/[¿¡]/.test(answer)) return null;
  const rule = regla(SIGNS_RULE);
  if (!rule || respaldo(rule) !== 'norma') return null;
  return {
    ruleId: rule.id,
    original: answer,
    suggested: removeOpeningSigns(corrected),
    explanationEs: 'El signo va solo al final.',
    whyEs: 'En euskera no existe el signo de apertura: se escribe solo el del final, pegado a la última palabra.',
    sourceLabel: etiquetaRespaldo(rule),
  };
}

function reviewField(field: HomeworkField, answer: string, spec: FieldSpec | undefined): FieldReview {
  const base = { fieldId: field.id, promptEs: field.promptEs, answer, modelEu: spec?.modelEu, adjustments: [] };
  if (!answer) return { ...base, verdict: 'vacia', noteEs: spec?.modelEu ? `Podría ser «${spec.modelEu}»` : '' };
  if (field.kind === 'hecho') {
    const isDone = answer === DONE_ANSWER;
    return { ...base, answer: '', verdict: isDone ? 'hecho' : 'vacia', noteEs: isDone ? 'Lo has hecho por tu cuenta: no puedo decirte cómo te salió.' : '' };
  }
  const content: ContentReview = spec?.review(answer) ?? { verdict: 'sin-comprobar', noteEs: 'No tengo con qué comprobar esta respuesta.' };
  const signs = findSignsAdjustment(answer, content.adjustment?.suggested ?? answer);
  const adjustments = [content.adjustment, signs].filter((a) => a !== null && a !== undefined);
  let { verdict, noteEs } = content;
  if (spec?.isQuestion && !/\?\s*$/.test(answer) && verdict === 'bien') {
    verdict = 'matiz';
    noteEs += ' Al ser una pregunta, termina en «?».';
  }
  if (signs) {
    noteEs = `${signs.explanationEs} ${noteEs}`;
    verdict = 'ajuste';
  }
  return { ...base, verdict, noteEs, adjustments };
}

function groupAdjustments(fields: FieldReview[], lessonId: LessonId): GroupedAdjustment[] {
  const groups = new Map<string, GroupedAdjustment>();
  for (const { ruleId, original, suggested, whyEs, sourceLabel } of fields.flatMap((f) => f.adjustments)) {
    const group = groups.get(ruleId) ?? {
      ruleId,
      topicEs: RULE_TOPICS[ruleId]?.topicEs ?? regla(ruleId)?.titulo ?? '',
      examples: [],
      whyEs,
      sourceLabel,
      lessonId: RULE_TOPICS[ruleId]?.lessonId ?? lessonId,
    };
    group.examples.push({ original, suggested });
    groups.set(ruleId, group);
  }
  return [...groups.values()];
}

/** El orden en que se cuentan los resultados, con su forma en singular y plural. */
const SUMMARY: [Verdict, string, string][] = [
  ['bien', 'bien', 'bien'],
  ['ajuste', 'para ajustar', 'para ajustar'],
  ['matiz', 'con un matiz', 'con un matiz'],
  ['en-parte', 'comprobada en parte', 'comprobadas en parte'],
  ['sin-comprobar', 'que no he podido comprobar', 'que no he podido comprobar'],
  ['hecho', 'hecha por tu cuenta', 'hechas por tu cuenta'],
  ['vacia', 'sin responder', 'sin responder'],
];

function summarize(fields: FieldReview[]): string {
  const parts = SUMMARY.flatMap(([verdict, one, many]) => {
    const count = fields.filter((f) => f.verdict === verdict).length;
    return count === 0 ? [] : [`${count} ${count === 1 ? one : many}`];
  });
  return `${parts.join(' · ')}.`;
}

function describePattern(adjustments: GroupedAdjustment[], total: number, earlier: HomeworkTask[]): string | undefined {
  for (const { ruleId, topicEs, examples } of adjustments) {
    const before = earlier.find((task) => reviewHomework(task).adjustments.some((a) => a.ruleId === ruleId));
    if (before) return `${topicEs} ya salió en «${shortTaskTitle(before)}». Si te apetece, míralo un momento en la ficha antes de seguir.`;
    if (examples.length >= 2) {
      return `${topicEs} sale en ${examples.length} de tus ${total} respuestas: es una sola cosa, no ${examples.length} fallos distintos.`;
    }
  }
  return undefined;
}

/** Corrige una entrega. `allTasks` permite ver si algo se repite desde una entrega anterior. */
export function reviewHomework(task: HomeworkTask, allTasks: HomeworkTask[] = []): HomeworkReview {
  if (task.looseText !== undefined) {
    return {
      fields: [],
      adjustments: [],
      summaryEs:
        'Esta entrega es un texto seguido y no puedo separar con seguridad qué respuesta va con cada apartado, así que no la he corregido.',
    };
  }
  const fields = getFields(task).map((field) =>
    reviewField(field, isAnswered(task, field.id) ? task.answers[field.id].trim() : '', SPECS[task.id]?.[field.id])
  );
  const adjustments = groupAdjustments(fields, task.lessonId);
  const earlier = allTasks.filter(
    (t) => t.id !== task.id && t.status === 'entregada' && (t.submittedAt ?? '') < (task.submittedAt ?? '')
  );
  const answered = fields.filter((f) => f.verdict !== 'vacia').length;
  return { fields, adjustments, patternEs: describePattern(adjustments, answered, earlier), summaryEs: summarize(fields) };
}
