/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  calculateErgative, 
  numberToEuskera, 
  EUSKERA_CASES, 
  VERB_TABLE_PRESENT,
  DeclensionCase 
} from '../utils/euskeraGrammar';
import { OFFICIAL_BATUA_DICTIONARY } from '../utils/dictionaryData';
import { speakBasque, isSpeechSupported } from '../utils/speechSynthesis';
import { 
  Sparkles, 
  Search, 
  Volume2, 
  Layers, 
  BookOpen, 
  Table, 
  ArrowRight,
  Info
} from 'lucide-react';

export const GrammarToolsView: React.FC = () => {
  const [subTab, setSubTab] = useState<'ergativo' | 'vigesimal' | 'declinaciones' | 'verbos' | 'diccionario'>('ergativo');

  // Ergativo lab state
  const [testNoun, setTestNoun] = useState('Miren');
  const [isProper, setIsProper] = useState(true);
  const ergResult = calculateErgative(testNoun, isProper);

  // Vigesimal lab state
  const [calcNum, setCalcNum] = useState<number>(35);
  const numResult = numberToEuskera(calcNum);

  // Diccionario search
  const [dictQuery, setDictQuery] = useState('');
  const filteredDict = OFFICIAL_BATUA_DICTIONARY.filter(item => {
    const q = dictQuery.toLowerCase().trim();
    if (!q) return true;
    return item.wordEu.toLowerCase().includes(q) || 
           item.wordEs.toLowerCase().includes(q) ||
           item.category.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-8 pb-16">
      {/* CABECERA DE GRAMÁTICA AVANZADA */}
      <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 shadow-xs">
        <div className="max-w-3xl space-y-2">
          <div className="text-xs font-semibold text-[#2D5D46] uppercase tracking-wider">
            Hiztegi Ofiziala & Euskal Gramatika Batua
          </div>
          <h2 className="font-display text-3xl font-semibold text-[#1C1B1A]">
            Herramientas lingüísticas y base de conocimiento
          </h2>
          <p className="text-xs sm:text-sm text-[#66625C] leading-relaxed">
            El euskera es una lengua aglutinante y ergativa de precisión matemática. Aquí puedes consultar y experimentar con el caso <strong className="text-[#1C1B1A]">NORK (-k)</strong>, el <strong className="text-[#1C1B1A]">sistema vigesimal</strong> en base 20, las <strong className="text-[#1C1B1A]">declinaciones</strong> y el diccionario oficial batua.
          </p>
        </div>

        {/* Pestañas de herramientas */}
        <div className="flex flex-wrap items-center gap-2 pt-6 mt-6 border-t border-[#E4DFD5]">
          <button
            onClick={() => setSubTab('ergativo')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
              subTab === 'ergativo'
                ? 'bg-[#C04A38] text-white shadow-xs font-semibold'
                : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
            }`}
          >
            1. Laboratorio de Ergativo (-k)
          </button>

          <button
            onClick={() => setSubTab('vigesimal')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
              subTab === 'vigesimal'
                ? 'bg-[#D9822B] text-white shadow-xs font-semibold'
                : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
            }`}
          >
            2. Sistema Vigesimal (Base 20)
          </button>

          <button
            onClick={() => setSubTab('declinaciones')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
              subTab === 'declinaciones'
                ? 'bg-[#2D5D46] text-white shadow-xs font-semibold'
                : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
            }`}
          >
            3. Casos y Declinaciones
          </button>

          <button
            onClick={() => setSubTab('verbos')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
              subTab === 'verbos'
                ? 'bg-[#1C1B1A] text-white shadow-xs font-semibold'
                : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
            }`}
          >
            4. Verbos (Izan / Ukan)
          </button>

          <button
            onClick={() => setSubTab('diccionario')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
              subTab === 'diccionario'
                ? 'bg-[#2B6CB0] text-white shadow-xs font-semibold'
                : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
            }`}
          >
            5. Diccionario Oficial Batua
          </button>
        </div>
      </section>

      {/* HERRAMIENTA 1: LABORATORIO DE ERGATIVO */}
      {subTab === 'ergativo' && (
        <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#FEF2F2] text-[#C04A38] rounded-lg">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1C1B1A]">
                NORK kasua: El caso Ergativo y la marca -k
              </h3>
              <p className="text-xs sm:text-sm text-[#66625C]">
                En euskera, cuando una persona u objeto realiza una acción transitiva (leer, comer, beber, ver), su nombre debe llevar la marca de ergativo.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="p-5 bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl space-y-4">
              <div className="text-xs font-semibold text-[#1C1B1A] uppercase tracking-wide">
                Prueba interactiva de sustantivos
              </div>

              <div>
                <label className="text-xs text-[#66625C] block mb-1">
                  Introduce cualquier sustantivo o nombre:
                </label>
                <input
                  type="text"
                  value={testNoun}
                  onChange={(e) => setTestNoun(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#C4BCAD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C04A38]"
                  placeholder="Ej: Miren, Ane, gizon, neska, mutil..."
                />
              </div>

              <div className="flex items-center gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-[#1C1B1A] font-medium">
                  <input
                    type="radio"
                    name="nounType"
                    checked={isProper}
                    onChange={() => setIsProper(true)}
                  />
                  Nombre propio (Izen berezia: Miren, Ane, Ander)
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[#1C1B1A] font-medium">
                  <input
                    type="radio"
                    name="nounType"
                    checked={!isProper}
                    onChange={() => setIsProper(false)}
                  />
                  Nombre común (Izen arrunta: gizon, neska)
                </label>
              </div>

              {/* Botones de prueba rápida */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                <span className="text-[11px] text-[#66625C] w-full">Ejemplos rápidos:</span>
                {['Miren', 'Ane', 'Ander', 'gizon', 'neska', 'mutil'].map(word => (
                  <button
                    key={word}
                    onClick={() => {
                      setTestNoun(word);
                      setIsProper(['Miren', 'Ane', 'Ander'].includes(word));
                    }}
                    className="px-2.5 py-1 text-xs bg-white border border-[#C4BCAD] rounded hover:border-[#C04A38]"
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>

            {/* Resultado y explicación */}
            <div className="p-6 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl space-y-4">
              <div className="text-xs font-semibold text-[#C04A38] uppercase tracking-wide">
                Forma Ergativa Resultante:
              </div>

              <div className="flex items-center justify-between">
                <div className="font-word text-3xl sm:text-4xl text-[#1C1B1A]">
                  {ergResult.result || '—'}
                </div>

                {ergResult.result && isSpeechSupported() && (
                  <button
                    onClick={() => speakBasque(ergResult.result)}
                    className="p-2 rounded-lg bg-white border border-[#FCA5A5] text-[#C04A38] hover:bg-[#FDFBF7]"
                    title="Escuchar pronunciación"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="p-3 bg-white rounded-lg border border-[#FCA5A5] text-xs space-y-2 text-[#1C1B1A]">
                <div className="font-semibold text-[#C04A38]">Regla Batua aplicada:</div>
                <p>{ergResult.ruleExplanation}</p>
                <div className="text-[11px] text-[#66625C] pt-2 border-t border-[#E4DFD5]">
                  Ejemplo en frase: <strong>{ergResult.result} liburua irakurri du.</strong> (<em>{testNoun} ha leído el libro.</em>)
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HERRAMIENTA 2: SISTEMA VIGESIMAL */}
      {subTab === 'vigesimal' && (
        <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#FFFBEB] text-[#D9822B] rounded-lg">
              <Layers className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1C1B1A]">
                Zenbaki Vigesimalak: Conteo por bloques de 20
              </h3>
              <p className="text-xs sm:text-sm text-[#66625C]">
                En euskera los números de 20 a 99 se forman en bloques de veinte (igual que en el francés clásico).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="p-5 bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl space-y-4">
              <label className="text-xs font-semibold text-[#1C1B1A] uppercase tracking-wide block">
                Selecciona cualquier número (0 - 100):
              </label>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={calcNum}
                  onChange={(e) => setCalcNum(parseInt(e.target.value) || 0)}
                  className="flex-1 accent-[#D9822B]"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={calcNum}
                  onChange={(e) => setCalcNum(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))}
                  className="w-16 px-2.5 py-1 text-center font-bold font-mono text-sm border border-[#C4BCAD] rounded bg-white"
                />
              </div>

              {/* Botones de números clave pedidos en el prompt */}
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="text-[11px] text-[#66625C] w-full">Casos clave del prompt:</span>
                {[20, 35, 40, 57, 70, 80, 99, 100].map(n => (
                  <button
                    key={n}
                    onClick={() => setCalcNum(n)}
                    className="px-2.5 py-1 text-xs bg-white border border-[#C4BCAD] rounded hover:border-[#D9822B]"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Desglose explicativo */}
            <div className="p-6 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl space-y-4">
              <div className="text-xs font-semibold text-[#D9822B] uppercase tracking-wide">
                Expresión en Euskera Batua:
              </div>

              <div className="flex items-center justify-between">
                <div className="font-word text-3xl text-[#1C1B1A]">
                  {numResult.text}
                </div>

                {isSpeechSupported() && (
                  <button
                    onClick={() => speakBasque(numResult.text)}
                    className="p-2 rounded-lg bg-white border border-[#FDE68A] text-[#D9822B] hover:bg-[#FDFBF7]"
                    title="Escuchar número en euskera"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="p-3 bg-white rounded-lg border border-[#FDE68A] text-xs space-y-1 text-[#1C1B1A]">
                <div className="font-semibold text-[#D9822B]">Estructura vigesimal matemática:</div>
                <p className="font-mono text-sm">{numResult.breakdown}</p>
                <p className="text-[11px] text-[#66625C] pt-2">
                  {calcNum === 35 && '35 se dice literalmente «veinte y quince» (hogeita hamabost).'}
                  {calcNum === 57 && '57 se dice literalmente «dos veces veinte y diecisiete» (berrogeita hamazazpi).'}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HERRAMIENTA 3: TABLA DE DECLINACIONES Y CASOS */}
      {subTab === 'declinaciones' && (
        <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#F0FDF4] text-[#2D5D46] rounded-lg">
              <Table className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1C1B1A]">
                Deklinabideen Taula: Los Casos Gramaticales
              </h3>
              <p className="text-xs sm:text-sm text-[#66625C]">
                El euskera utiliza declinaciones (sufijos) en vez de preposiciones para indicar función y relaciones espaciales.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-[#E4DFD5] rounded-lg">
              <thead className="bg-[#FBF9F4] text-[#1C1B1A] border-b border-[#E4DFD5]">
                <tr>
                  <th className="p-3 font-semibold">Kasua (Caso)</th>
                  <th className="p-3 font-semibold">Galdera (Pregunta)</th>
                  <th className="p-3 font-semibold">Singular (-a)</th>
                  <th className="p-3 font-semibold">Plural (-ak)</th>
                  <th className="p-3 font-semibold">Adibidea (Ejemplo en contexto)</th>
                  <th className="p-3 font-semibold text-right">Ahoskera</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DFD5]">
                {EUSKERA_CASES.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FDFBF7] transition-colors">
                    <td className="p-3">
                      <strong className="text-sm font-serif text-[#C04A38]">{item.code}</strong>
                      <div className="text-[11px] text-[#66625C]">{item.nameSpanish}</div>
                    </td>
                    <td className="p-3 font-medium text-[#1C1B1A]">{item.question}</td>
                    <td className="p-3 font-mono text-[#2D5D46] font-semibold">{item.suffixMuga}</td>
                    <td className="p-3 font-mono text-[#2B6CB0] font-semibold">{item.suffixPlural}</td>
                    <td className="p-3">
                      <div className="font-serif font-semibold text-[#1C1B1A]">{item.exampleEu}</div>
                      <div className="text-[11px] text-[#66625C] italic">{item.exampleEs}</div>
                    </td>
                    <td className="p-3 text-right">
                      {isSpeechSupported() && (
                        <button
                          onClick={() => speakBasque(item.exampleEu)}
                          className="p-1 rounded text-[#66625C] hover:text-[#C04A38]"
                          title="Escuchar"
                        >
                          <Volume2 className="w-4 h-4 inline" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs sm:text-sm text-[#66625C]">
            La segunda forma va tras consonante: <span lang="eu">etxean</span>, pero <span lang="eu">lanean</span>. En los
            nombres de lugar cambia un poco: <span lang="eu">Bilbon, Gasteizen · Bilbora, Gasteizera · Bilbotik, Gasteiztik</span>.
          </p>
        </section>
      )}

      {/* HERRAMIENTA 4: PARADIGMA DE VERBOS (IZAN / UKAN) */}
      {subTab === 'verbos' && (
        <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#F5F5F4] text-[#1C1B1A] rounded-lg">
              <BookOpen className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1C1B1A]">
                Aditz Laguntzaileak: Izan (NOR) eta Ukan (NOR-NORK)
              </h3>
              <p className="text-xs sm:text-sm text-[#66625C]">
                En euskera el verbo conjugado integra la marca del sujeto (quién lo hace) y del objeto directo (a qué afecta).
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-[#E4DFD5] rounded-lg">
              <thead className="bg-[#FBF9F4] text-[#1C1B1A] border-b border-[#E4DFD5]">
                <tr>
                  <th className="p-3 font-semibold">Pertsona</th>
                  <th className="p-3 font-semibold">Izenordaina (Pronombre)</th>
                  <th className="p-3 font-semibold text-[#2D5D46]">IZAN (NOR - Ser/Estar)</th>
                  <th className="p-3 font-semibold text-[#C04A38]">UKAN Sing. (NOR-NORK 1 objeto)</th>
                  <th className="p-3 font-semibold text-[#2B6CB0]">UKAN Plur. (NOR-NORK varios obj.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DFD5]">
                {VERB_TABLE_PRESENT.map((v, i) => (
                  <tr key={i} className="hover:bg-[#FDFBF7]">
                    <td className="p-3 text-[#66625C]">{v.person}</td>
                    <td className="p-3 font-medium text-[#1C1B1A]">{v.pronoun}</td>
                    <td className="p-3 font-mono font-bold text-[#2D5D46] text-sm">{v.izanPresent}</td>
                    <td className="p-3 font-mono font-bold text-[#C04A38] text-sm">{v.ukanPresentSingular}</td>
                    <td className="p-3 font-mono font-bold text-[#2B6CB0] text-sm">{v.ukanPresentPlural}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* HERRAMIENTA 5: DICCIONARIO OFICIAL BATUA */}
      {subTab === 'diccionario' && (
        <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1C1B1A]">
                Euskera Batua Oinarrizko Hiztegia
              </h3>
              <p className="text-xs sm:text-sm text-[#66625C]">
                Glosario de palabras nucleares con transcripción fonética y ejemplos reales
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#66625C] absolute left-3 top-2.5" />
              <input
                type="text"
                value={dictQuery}
                onChange={(e) => setDictQuery(e.target.value)}
                placeholder="Buscar palabra o traducción..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FBF9F4] border border-[#C4BCAD] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#2B6CB0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDict.map((item) => (
              <div key={item.id} className="p-4 bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-word-sm text-xl text-[#1C1B1A]">
                    {item.wordEu}
                  </span>
                  {isSpeechSupported() && (
                    <button
                      onClick={() => speakBasque(item.wordEu)}
                      className="p-1 rounded text-[#66625C] hover:text-[#C04A38]"
                      title="Escuchar"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="text-xs text-[#66625C] font-mono">
                  [{item.pron}]
                </div>

                <div className="text-sm font-medium text-[#C04A38]">
                  {item.wordEs}
                </div>

                <div className="pt-2 border-t border-[#E4DFD5] space-y-1 text-xs">
                  <div className="font-serif font-semibold text-[#1C1B1A]">{item.exampleEu}</div>
                  <div className="text-[11px] text-[#66625C] italic">{item.exampleEs}</div>
                  <div className="text-[10px] text-[#66625C] pt-1">{item.notes}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
