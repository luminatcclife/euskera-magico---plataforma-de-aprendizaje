/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reglas: la marca -k, los números, los casos, los dos verbos auxiliares y unas palabras básicas, para consultar.
 * Hay más de lo que se ha dado en clase: cada apartado dice en qué clase sale, si sale.
 */

import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { OFFICIAL_BATUA_DICTIONARY } from '../utils/dictionaryData';
import { EUSKERA_CASES, VERB_TABLE_PRESENT, calculateErgative, numberToEuskera } from '../utils/euskeraGrammar';
import { SpeakButton } from './ClassroomShared';
import { SPEAK_BUTTON, filterPill } from './platStyles';

const SECTIONS = {
  ergativo: {
    label: 'La marca -k',
    title: 'Quién hace la acción lleva ‑k',
    intro:
      'Con verbos como leer, comer o beber, que se hacen sobre algo, el nombre de quien actúa lleva la marca ‑k. Este caso se llama ergativo, o NORK.',
    whenEs: 'En clase: la 12.',
  },
  numeros: {
    label: 'Números',
    title: 'Los números van de veinte en veinte',
    intro:
      'Del 20 al 99 se cuenta por veintenas: 40 es «dos veintes» (berrogei), y 57, «dos veintes y diecisiete» (berrogeita hamazazpi).',
    whenEs: 'En clase: del 0 al 10, en la 4. Los demás aún no han salido.',
  },
  casos: {
    label: 'Terminaciones',
    title: 'Las terminaciones hacen de preposiciones',
    intro:
      'Donde el castellano dice «en casa» o «con el amigo», el euskera añade una terminación a la palabra. Cada una responde a una pregunta y se llama caso.',
    whenEs: 'En clase: NORK, en la 12. Las demás aún no han salido: no hace falta que las sepas.',
  },
  verbos: {
    label: 'Izan y ukan',
    title: 'Dos verbos que acompañan a los demás',
    intro:
      'Izan es «ser» y va con ir o venir. Ukan es «haber» o «tener» y va con leer, comer o beber: cambia según quién lo hace y según si es una cosa o varias.',
    whenEs: 'En clase: naiz, zara y da, desde la 2. Las formas de ukan, en la 12.',
  },
  palabras: {
    label: 'Palabras básicas',
    title: 'Palabras básicas',
    intro: 'Unas pocas palabras muy frecuentes, con un ejemplo. Las de cada clase están en Estudiar.',
    whenEs: '',
  },
} as const;
type SectionId = keyof typeof SECTIONS;

const PROPER_NAMES = ['Miren', 'Ane', 'Ander'];
const CARD = 'bg-plat-raised rounded-[20px] lg:rounded-[28px] shadow-plat-card p-4 lg:p-6';
const INPUT =
  'min-h-12 px-4 text-[17px] bg-plat-raised border-2 border-plat-line-strong rounded-2xl focus:outline-none focus:border-plat-menta-strong';

/** La forma en euskera, grande y con su audio. */
const Result: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => (
  <div aria-live="polite" className="bg-plat-menta-tint rounded-[20px] p-4 lg:p-6 space-y-2">
    <div className="flex items-center gap-3">
      <SpeakButton text={text} className={`${SPEAK_BUTTON} bg-plat-raised!`} />
      <p lang="eu" className="min-w-0 font-rounded font-semibold text-[28px] leading-9 break-words">
        {text}
      </p>
    </div>
    {children}
  </div>
);

const ErgativeLab: React.FC = () => {
  const [noun, setNoun] = useState('Miren');
  const [isProper, setIsProper] = useState(true);
  const ergative = calculateErgative(noun, isProper);
  return (
    <div className={`${CARD} grid gap-5 lg:grid-cols-2 lg:gap-8 items-start`}>
      <div className="space-y-4">
        <label className="block text-[17px] space-y-1">
          <span>Escribe un nombre o una palabra</span>
          <input
            type="text"
            lang="eu"
            value={noun}
            onChange={(e) => setNoun(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className={`${INPUT} w-full`}
          />
        </label>
        <div role="group" aria-label="Qué es" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={isProper} onClick={() => setIsProper(true)} className={filterPill(isProper)}>
            Nombre propio
          </button>
          <button
            type="button"
            aria-pressed={!isProper}
            onClick={() => setIsProper(false)}
            className={filterPill(!isProper)}
          >
            Palabra común
          </button>
        </div>
        <p className="text-[15px] leading-[22px] text-plat-muted">
          Prueba con{' '}
          {[...PROPER_NAMES, 'gizon', 'neska', 'mutil'].map((word) => (
            <button
              key={word}
              type="button"
              lang="eu"
              onClick={() => {
                setNoun(word);
                setIsProper(PROPER_NAMES.includes(word));
              }}
              className="min-h-11 px-2 text-plat-ink underline underline-offset-2"
            >
              {word}
            </button>
          ))}
        </p>
      </div>
      {ergative.result && (
        <Result text={ergative.result}>
          <p className="text-[17px] leading-[26px]">{ergative.ruleExplanation.replace('->', '→')}</p>
          <p className="text-[17px] leading-[26px]">
            <span lang="eu" className="font-semibold">
              {ergative.result} liburua irakurri du.
            </span>{' '}
            <span className="text-plat-muted">Ha leído el libro.</span>
          </p>
        </Result>
      )}
    </div>
  );
};

const NumberLab: React.FC = () => {
  const [value, setValue] = useState(35);
  const number = numberToEuskera(value);
  const choose = (text: string) => setValue(Math.max(0, Math.min(100, parseInt(text, 10) || 0)));
  return (
    <div className={`${CARD} grid gap-5 lg:grid-cols-2 lg:gap-8 items-start`}>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={(e) => choose(e.target.value)}
            aria-label="Número del 0 al 100"
            className="flex-1 min-w-0 h-11 accent-plat-menta-strong"
          />
          <input
            type="number"
            min="0"
            max="100"
            value={value}
            onChange={(e) => choose(e.target.value)}
            aria-label="Escribe el número"
            className={`${INPUT} w-24 text-center font-bold tabular-nums`}
          />
        </div>
        <div role="group" aria-label="Ejemplos" className="flex flex-wrap gap-2">
          {[10, 20, 35, 40, 57, 70, 80, 99].map((n) => (
            <button key={n} type="button" aria-pressed={n === value} onClick={() => setValue(n)} className={filterPill(n === value)}>
              {n}
            </button>
          ))}
        </div>
      </div>
      <Result text={number.text}>
        <p className="text-[17px] leading-[26px]">{number.breakdown}</p>
      </Result>
    </div>
  );
};

const CaseList: React.FC = () => (
  <>
    <ul className="grid gap-3 lg:gap-5 lg:grid-cols-2">
      {EUSKERA_CASES.map((item) => (
        <li key={item.id} className={`${CARD} space-y-3`}>
          <div>
            <h3 lang="eu" className="font-rounded font-medium text-[22px] leading-7">
              {item.code}
            </h3>
            <p className="text-[17px] leading-6">{item.question}</p>
          </div>
          <dl className="flex gap-8 text-[17px] leading-6">
            <div>
              <dt className="text-[15px] text-plat-muted">Singular</dt>
              <dd className="font-bold">{item.suffixMuga}</dd>
            </div>
            <div>
              <dt className="text-[15px] text-plat-muted">Plural</dt>
              <dd className="font-bold">{item.suffixPlural}</dd>
            </div>
          </dl>
          <div className="flex items-center gap-3">
            <SpeakButton text={item.exampleEu} className={SPEAK_BUTTON} />
            <p className="min-w-0 text-[17px] leading-6">
              <span lang="eu" className="block font-semibold">
                {item.exampleEu}
              </span>
              <span className="block text-plat-muted">{item.exampleEs}</span>
            </p>
          </div>
          <p className="text-[15px] leading-[22px] text-plat-muted">{item.nameSpanish}</p>
        </li>
      ))}
    </ul>
    <p className="text-[17px] leading-[26px] max-w-3xl">
      Cuando hay dos formas, la segunda va tras consonante: <span lang="eu">etxean</span>, pero{' '}
      <span lang="eu">lanean</span>. En los nombres de lugar cambia un poco:{' '}
      <span lang="eu">Bilbon, Gasteizen; Bilbora, Gasteizera; Bilbotik, Gasteiztik</span>.
    </p>
  </>
);

const VerbTable: React.FC = () => (
  <div className={`${CARD} max-w-3xl`}>
    <table className="w-full text-left text-[15px] sm:text-[17px] leading-6">
      <thead>
        <tr className="align-bottom">
          <th scope="col" className="pb-2 font-normal text-plat-muted">
            Quién
          </th>
          <th scope="col" className="pb-2 font-bold text-biok-izan">
            Izan
          </th>
          <th scope="col" className="pb-2 font-bold text-biok-ukan">
            Ukan <span className="block font-normal text-plat-muted">una cosa</span>
          </th>
          <th scope="col" className="pb-2 font-bold text-biok-ukan">
            Ukan <span className="block font-normal text-plat-muted">varias</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-plat-line border-t border-plat-line">
        {VERB_TABLE_PRESENT.map((row) => {
          const [pronoun, meaning] = row.pronoun.replace(')', '').split(' (');
          return (
            <tr key={row.pronoun}>
              <th scope="row" className="py-2.5 pr-2 font-normal">
                <span lang="eu" className="block font-bold">
                  {pronoun}
                </span>
                <span className="block text-[15px] leading-5 text-plat-muted">{meaning}</span>
              </th>
              <td lang="eu" className="py-2.5 pr-2 font-bold text-biok-izan">
                {row.izanPresent}
              </td>
              <td lang="eu" className="py-2.5 pr-2 font-bold text-biok-ukan">
                {row.ukanPresentSingular}
              </td>
              <td lang="eu" className="py-2.5 font-bold text-biok-ukan">
                {row.ukanPresentPlural}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

const WordList: React.FC = () => {
  const [query, setQuery] = useState('');
  const q = query.toLowerCase().trim();
  const words = OFFICIAL_BATUA_DICTIONARY.filter((word) =>
    [word.wordEu, word.wordEs, word.category].some((text) => text.toLowerCase().includes(q))
  );
  return (
    <>
      <label className="relative block sm:w-80">
        <span className="sr-only">Buscar en euskera o en castellano</span>
        <Search className="w-5 h-5 text-plat-muted absolute left-4 top-3.5" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar una palabra"
          className={`${INPUT} w-full pl-12`}
        />
      </label>
      {words.length === 0 && (
        <p className="text-[17px] leading-[26px]">
          Esa palabra no está en esta lista, que es corta. Puedes buscarla en el diccionario de{' '}
          <a href="https://www.euskaltzaindia.eus" target="_blank" rel="noreferrer" className="underline underline-offset-2">
            Euskaltzaindia
          </a>
          .
        </p>
      )}
      <ul className="grid gap-3 lg:gap-5 md:grid-cols-2 xl:grid-cols-3">
        {words.map((word) => (
          <li key={word.id} className={`${CARD} space-y-3`}>
            <div className="flex items-start gap-3">
              <SpeakButton text={word.wordEu} className={SPEAK_BUTTON} />
              <div className="min-w-0">
                <h3 lang="eu" className="font-rounded font-medium text-[22px] leading-7">
                  {word.wordEu}
                </h3>
                <p className="text-[17px] leading-6">{word.wordEs}</p>
              </div>
            </div>
            <p className="text-[17px] leading-6">
              <span lang="eu" className="block font-semibold">
                {word.exampleEu}
              </span>
              <span className="block text-plat-muted">{word.exampleEs}</span>
            </p>
            <p className="text-[15px] leading-[22px] text-plat-muted">{word.notes}</p>
          </li>
        ))}
      </ul>
    </>
  );
};

const CONTENT: Record<SectionId, React.FC> = {
  ergativo: ErgativeLab,
  numeros: NumberLab,
  casos: CaseList,
  verbos: VerbTable,
  palabras: WordList,
};

export const GrammarToolsView: React.FC = () => {
  const [sectionId, setSectionId] = useState<SectionId>('ergativo');
  const section = SECTIONS[sectionId];
  const Content = CONTENT[sectionId];
  return (
    <div className="plat w-full max-w-6xl mx-auto space-y-4 lg:space-y-6 pb-16">
      <div>
        <h1 className="font-rounded font-semibold text-4xl">Reglas</h1>
        <p className="text-[17px] leading-[26px] lg:text-[19px] lg:leading-[30px]">
          Para consultar cuando te haga falta. Hay cosas que todavía no han salido en clase.
        </p>
      </div>

      <div role="group" aria-label="Qué consultar" className="flex flex-wrap gap-2">
        {(Object.keys(SECTIONS) as SectionId[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === sectionId}
            onClick={() => setSectionId(id)}
            className={filterPill(id === sectionId)}
          >
            {SECTIONS[id].label}
          </button>
        ))}
      </div>

      <section aria-label={section.label} className="space-y-4 lg:space-y-5">
        <div className="max-w-3xl space-y-1">
          <h2 className="font-rounded font-semibold text-[28px] leading-[34px]">{section.title}</h2>
          <p className="text-[17px] leading-[26px]">{section.intro}</p>
          {section.whenEs && <p className="text-[15px] leading-[22px] text-plat-muted">{section.whenEs}</p>}
        </div>
        <Content />
      </section>
    </div>
  );
};
