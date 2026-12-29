/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Profesiones y ocupaciones, con y sin la -a final. Leer frases enteras: lessons/jobs.ts.
 * Todas son entradas del diccionario de Euskaltzaindia (EH), consultadas el 26-12-2026.
 */

export interface Profession {
  /** Como en el diccionario, sin artículo. */
  eu: string;
  /** Formas en castellano: una si vale para cualquiera, o masculino y femenino. */
  es: string[];
}

const ENTRIES: [eu: string, es: string][] = [
  ['irakasle', 'profesor/profesora'], ['ikasle', 'estudiante'], ['mediku', 'médico/médica'], ['idazle', 'escritor/escritora'],
  ['sendagile', 'médico/médica'], ['maisu', 'maestro'], ['andereño', 'maestra'], ['erizain', 'enfermero/enfermera'],
  ['sukaldari', 'cocinero/cocinera'], ['kazetari', 'periodista'], ['abokatu', 'abogado/abogada'], ['ingeniari', 'ingeniero/ingeniera'],
  ['injineru', 'ingeniero/ingeniera'], ['arkitekto', 'arquitecto/arquitecta'], ['psikologo', 'psicólogo/psicóloga'],
  ['itzultzaile', 'traductor/traductora'], ['saltzaile', 'vendedor/vendedora'], ['zerbitzari', 'camarero/camarera'],
  ['gidari', 'conductor/conductora'], ['langile', 'trabajador/trabajadora'], ['iturgin', 'fontanero/fontanera'],
  ['arotz', 'carpintero/carpintera'], ['okin', 'panadero/panadera'], ['harakin', 'carnicero/carnicera'], ['artzain', 'pastor/pastora'],
  ['nekazari', 'agricultor/agricultora'], ['arrantzale', 'pescador/pescadora'], ['aktore', 'actor/actriz'], ['musikari', 'músico/música'],
  ['abeslari', 'cantante'], ['argazkilari', 'fotógrafo/fotógrafa'], ['pintore', 'pintor/pintora'], ['margolari', 'pintor/pintora'], ['artista', 'artista'],
  ['diseinatzaile', 'diseñador/diseñadora'], ['programatzaile', 'programador/programadora'], ['informatikari', 'informático/informática'],
  ['zientzialari', 'científico/científica'], ['ikertzaile', 'investigador/investigadora'], ['suhiltzaile', 'bombero/bombera'],
  ['polizia', 'policía'], ['epaile', 'juez/jueza'], ['idazkari', 'secretario/secretaria'], ['administrari', 'administrativo/administrativa'],
  ['zuzendari', 'director/directora'], ['enpresari', 'empresario/empresaria'], ['ekonomista', 'economista'],
  ['garbitzaile', 'limpiador/limpiadora'], ['ile-apaintzaile', 'peluquero/peluquera'], ['dentista', 'dentista'],
  ['albaitari', 'veterinario/veterinaria'], ['farmazialari', 'farmacéutico/farmacéutica'], ['fisioterapeuta', 'fisioterapeuta'],
  ['igeltsero', 'albañil'], ['elektrikari', 'electricista'], ['mekanikari', 'mecánico/mecánica'], ['taxilari', 'taxista'],
  ['dantzari', 'bailarín/bailarina'], ['kirolari', 'deportista'], ['dendari', 'tendero/tendera'], ['zaindari', 'cuidador/cuidadora'],
  ['hezitzaile', 'educador/educadora'], ['liburuzain', 'bibliotecario/bibliotecaria'], ['langabe', 'desempleado/desempleada'],
];

export const PROFESSIONS: Profession[] = ENTRIES.map(([eu, es]) => ({ eu, es: es.split('/') }));

/** «Mediku» → «medikua». Las que ya acaban en -a, como «artista», no cambian. */
export const withArticle = ({ eu }: Pick<Profession, 'eu'>): string => (eu.endsWith('a') ? eu : `${eu}a`);

/** «médico o médica» */
export const professionEs = ({ es }: Profession): string => es.join(' o ');

const BY_FORM = new Map(PROFESSIONS.flatMap((p) => [[p.eu, p], [withArticle(p), p]] as const));

export const findProfession = (word: string): Profession | undefined => BY_FORM.get(word.toLowerCase());

const withoutAccents = (text: string) => text.toLowerCase().replace(/[áéíóú]/g, (vowel) => vowel.normalize('NFD')[0]);
const BY_SPANISH = new Map(PROFESSIONS.flatMap((p) => p.es.map((es) => [withoutAccents(es), p] as const)).reverse());

/** La profesión que se dice en castellano: «soy fontanera». */
export function findSpanishProfession(text: string): Profession | undefined {
  const found = withoutAccents(text).split(/[^\p{L}]+/u).find((word) => BY_SPANISH.has(word));
  return found === undefined ? undefined : BY_SPANISH.get(found);
}
