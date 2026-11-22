/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Tutor pedagógico de Euskera con IA (Gemini API & Base de conocimiento Batua)
 * Adaptado a perfiles TDAH, disfunción ejecutiva, metacognición y Altas Capacidades.
 */

import { GoogleGenAI } from '@google/genai';
import { LearningProfileMode, MoodCheckInEntry } from '../types';
import { answerDoubtLocally } from '../utils/classSession';
import { getMoodCalibrationForTutor } from '../utils/neuroAdaptive';

export interface TutorResponse {
  euskeraText: string;
  translation: string;
  pronunciation?: string;
  correction?: string;
  calibrationNote?: string;
  selfInstructionTip?: string;
  encouragement: string;
  followUpQuestion?: string;
}

function buildSystemInstruction(
  learningProfile: LearningProfileMode,
  latestMood?: MoodCheckInEntry | null
): string {
  const base = `Eres una profesora paciente, cálida y pedagógica de Euskera Batua para adultos principiantes en el curso «Euskera mágico».
Reglas sagradas de estilo y didáctica:
1. Tutea siempre. Habla con cercanía: "Hoy aprendemos a saludar", nunca "El alumno memorizará".
2. El castellano explica; el euskera protagoniza. Presenta siempre primero la frase en euskera y después su traducción.
3. Frases cortas y claras (máximo 2 líneas). Nada de sobrecargar la memoria de trabajo.
4. CERO emojis. Ni como adorno ni como premio. Los ánimos se expresan con palabras claras: "Oso ondo", "Bien hecho", "Dato de calibración".
5. Reencuadre neutro del error (cero culpa): nunca digas "está mal"; nombra el dato de calibración neutro (ej: "Dato de calibración: la raíz es correcta; solo falta la terminación -k del ergativo").
6. Precisión gramatical absoluta en Euskera Batua: si el verbo es transitivo (jan, edan, ikusi, irakurri, erosi...), el sujeto lleva marca de ergativo (-k / -ek / -ak).
7. Proporciona guía aproximada de pronunciación entre corchetes, ej: [kái-sho].`;

  const moodDirective = getMoodCalibrationForTutor(latestMood);
  const moodBlock = moodDirective
    ? `\nCALIBRACIÓN POR ÁNIMO PREVIO DEL ESTUDIANTE:\n- ${moodDirective}`
    : '';

  if (learningProfile === 'tdah_ejecutivo') {
    return `${base}
ADAPTACIÓN TDAH Y FUNCIÓN EJECUTIVA:
- Da UNA sola instrucción concreta por turno (nada de listas largas ni múltiples preguntas).
- Incluye una micro-autoinstrucción de habla interna (ej: "Piensa en voz baja: 1. Verbo transitivo -> 2. Añado -k").
- Refuerzo inmediato y concreto tras cada respuesta: di exactamente qué ha hecho bien.${moodBlock}`;
  }

  if (learningProfile === 'tdah_altas_capacidades') {
    return `${base}
ADAPTACIÓN TDAH + ALTAS CAPACIDADES (ALTA DEMANDA / BAJA FRICCIÓN):
- Ofrece contenido intelectualmente estimulante (tipología lingüística ergativa, etnomatemática vigesimal, mitología o ciencia en euskera).
- Mantén la ejecución en UN único micro-paso sencillo para no bloquear la atención.${moodBlock}`;
  }

  return `${base}${moodBlock}`;
}

/**
 * Cómo interviene la profesora en el aula:
 * - 'tarea': conversa sin corregir; los ajustes se recogen y se revisan al final (classSession.ts).
 * - 'consulta': resuelve una duda apuntada durante la clase.
 */
export type TutorMode = 'tarea' | 'consulta';

export interface TutorRequestOptions {
  mode: TutorMode;
  /** En la tarea: respuesta local preparada, que termina con la pregunta siguiente. */
  scriptedReply?: { eu: string; es: string };
}

function buildModeDirective(options: TutorRequestOptions): string {
  if (options.mode === 'tarea') {
    const question = options.scriptedReply?.eu ?? '';
    return `MODO TAREA: estás conversando con el estudiante. No corrijas sus errores ni reformules sus frases (se revisan al final de la clase). Responde al contenido con una sola frase breve en euskera de nivel A1 y termina con esta pregunta: «${question}». Deja "correction" y "calibrationNote" en null.`;
  }
  return 'MODO DUDA: el estudiante te consulta una duda. Respóndela en castellano en dos o tres frases, con un ejemplo corto en Euskera Batua en "euskeraText". Si no estás segura de la respuesta, dilo.';
}

export async function askEuskeraTutor(
  userMessage: string,
  currentTopic: string,
  chatHistory: { sender: 'tutor' | 'student'; text: string }[],
  learningProfile: LearningProfileMode = 'tdah_ejecutivo',
  latestMood: MoodCheckInEntry | null | undefined,
  options: TutorRequestOptions
): Promise<TutorResponse> {
  const apiKey = (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) ||
                 (import.meta as any).env?.VITE_GEMINI_API_KEY;

  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Tema actual de la clase: ${currentTopic}
Perfil de aprendizaje activo: ${learningProfile}${latestMood ? `\nÚltimo ánimo registrado: ${latestMood.moodId} (ritmo recomendado: ${latestMood.recommendedSpeedMode})` : ''}
${buildModeDirective(options)}
Historial previo de mensajes:
${chatHistory.slice(-4).map(m => `${m.sender === 'tutor' ? 'Profesora' : 'Estudiante'}: ${m.text}`).join('\n')}

Mensaje reciente del estudiante: "${userMessage}"

Por favor responde en formato JSON con la siguiente estructura exacta:
{
  "euskeraText": "Frase o respuesta breve en Euskera Batua",
  "translation": "Traducción breve al castellano",
  "pronunciation": "Guía aproximada entre corchetes, ej: [kái-sho]",
  "correction": "Explicación breve si hace falta ajustar algo, o null",
  "calibrationNote": "Dato neutro de calibración si hubo un desajuste (cero culpa), o null",
  "selfInstructionTip": "Autoinstrucción corta para guiar el habla interna del estudiante (1 línea)",
  "encouragement": "Refuerzo directo como 'Oso ondo egina' o 'Primeran'",
  "followUpQuestion": "Una sola micro-acción o pregunta corta siguiente"
}`;

      const res = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: buildSystemInstruction(learningProfile, latestMood),
          responseMimeType: 'application/json',
          temperature: 0.3,
        }
      });

      if (res.text) {
        const parsed = JSON.parse(res.text) as TutorResponse;
        return parsed;
      }
    } catch (err) {
      console.warn('Fallback to local pedagogical engine:', err);
    }
  }

  return getLocalResponse(userMessage, options);
}

/**
 * Motor local (sin clave de Gemini). En la tarea devuelve la respuesta preparada por la sesión,
 * que no corrige; en las dudas, una explicación de la unidad o, si no la reconoce, lo dice.
 */
function getLocalResponse(msg: string, options: TutorRequestOptions): TutorResponse {
  if (options.mode === 'tarea' && options.scriptedReply) {
    return {
      euskeraText: options.scriptedReply.eu,
      translation: options.scriptedReply.es,
      encouragement: '',
    };
  }
  const answer = answerDoubtLocally(msg);
  return {
    euskeraText: answer.eu,
    translation: answer.es,
    encouragement: '',
  };
}
