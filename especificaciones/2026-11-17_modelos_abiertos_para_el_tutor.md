# Modelos abiertos para el tutor · 17-11-2026

**Contexto:** el tutor usa hoy Gemini (`src/services/geminiTutor.ts`). Queremos sustituirlo por un modelo abierto. La conexión del tutor con las reglas (`base_conocimiento/reglas/`) queda en pausa hasta elegir modelo.

**Fuentes:** fichas de Hugging Face leídas el 17-11-2026. Las cifras de evaluación las declaran los propios autores y nadie las ha verificado de forma independiente.

## Candidatos

| Modelo | Base y tamaño | Licencia | Idiomas declarados | Lo que dicen sus autores | Pegas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [HiTZ/Latxa-Llama-3.1-8B-Instruct](https://huggingface.co/HiTZ/Latxa-Llama-3.1-8B-Instruct) | Llama 3.1, 8B | Llama 3.1 Community | Euskera (el castellano no consta, aunque la base Llama 3.1 lo maneja) | Supera con mucho a Llama-3.1-8B-Instruct en euskera; EusProficiency 52,8 frente a 34,1 | Licencia Llama (atribución y política de uso). No menciona llamadas a herramientas |
| [HiTZ/Latxa-Llama-3.1-70B-Instruct](https://huggingface.co/HiTZ/Latxa-Llama-3.1-70B-Instruct) (hay v2 y v2-FP8) | Llama 3.1, 70B | Llama 3.1 Community | Euskera | La más fuerte de la familia; EusProficiency 68,0 | Necesita mucha GPU. Caro de servir |
| [HiTZ/Latxa-Qwen3.5-4B](https://huggingface.co/HiTZ/Latxa-Qwen3.5-4B) | Qwen3.5, unos 4–5B, texto e imagen | Apache-2.0 | Euskera, castellano, gallego, catalán, inglés | Media en euskera 71,4 frente a 58,7 del Qwen3.5-4B original | Muy reciente y poco evaluado. Es multimodal (texto e imagen) |
| [orai-nlp/Llama-eus-8B-DIPLomA](https://huggingface.co/orai-nlp/Llama-eus-8B-DIPLomA) | Llama 3.1, 8B | Llama 3.1 Community | Euskera e inglés | Seguir instrucciones en euskera: 69 frente a 15 de Llama-3.1-8B-Instruct | Ningún proveedor lo sirve ya montado |
| [orai-nlp/Gemma-Kimu-9b-it](https://huggingface.co/orai-nlp/Gemma-Kimu-9b-it) | Gemma 2, 9B | Gemma | Euskera e inglés | Seguir instrucciones en euskera: 71 frente a 57 de Gemma-2-9b-it | La licencia Gemma tiene restricciones de uso |
| [BSC-LT/salamandra-7b-instruct-2606](https://huggingface.co/BSC-LT/salamandra-7b-instruct-2606) | Salamandra, 7B | Apache-2.0 | Castellano, euskera, catalán, gallego, inglés | Sin resultados de euskera publicados («WiP») | La ficha dice que no llama a funciones. La variante [fc-2607](https://huggingface.co/BSC-LT/salamandra-7b-fc-2607) sí, pero es de acceso restringido y avisa de que no tiene alineamiento de seguridad |

## Latxa 8B frente a Latxa-Qwen 4B en las mismas pruebas (añadido el 18-11-2026)

**Fuente:** las fichas de HiTZ en Hugging Face. Las dos miden con 5 ejemplos previos (*5-shot*) y comparten seis pruebas de euskera:

| Prueba | Latxa-Llama-3.1-8B-Instruct | Latxa-Qwen3.5-4B |
| :--- | :---: | :---: |
| Belebele (comprensión lectora) | 80,0 | **86,3** |
| X-StoryCloze (sentido común) | **71,3** | 67,3 |
| EusProficiency (examen EGA, C1) | 52,8 | **61,6** |
| EusReading | 62,8 | **73,6** |
| EusTrivia | 61,1 | **62,5** |
| EusExams | 56,0 | **58,1** |

**Cómo leerlo:** el 4B gana en cinco de las seis pruebas, aunque es la mitad de grande, porque parte de un modelo base más reciente.

**Límites:**
- Las cifras las dan los autores; nadie las ha verificado de forma independiente.
- Son preguntas de opción múltiple y no miden lo que necesita el tutor: seguir instrucciones, devolver JSON, explicar en castellano y no corregir frases que están bien.
- Eso solo lo mide nuestra prueba comparativa.

## Valoración

- **No hace falta que el modelo «sepa» la gramática:** las reglas de la base se le pasan en cada consulta. El modelo solo tiene que redactar bien en euskera y en castellano, seguir instrucciones y devolver JSON. Como la búsqueda de reglas la hace nuestro código, tampoco necesita llamar a herramientas.
- **No conviene afinar (fine-tuning) al principio.** Antes hay que medir cómo responde cada candidato con las reglas delante. Afinar solo tendría sentido después, y para el estilo, no para la gramática.
- **Candidato principal:** Latxa-Llama-3.1-8B-Instruct. Es el que tiene los mejores resultados de euskera publicados en un tamaño que cabe en una sola GPU, o cuantizado en un equipo modesto.
- **Alternativa con licencia más libre y más ligera:** Latxa-Qwen3.5-4B (Apache-2.0, incluye el castellano). Más rápido y barato, pero con menos evaluación.
- **Todos necesitan un servidor:** GPU o versión cuantizada con llama.cpp o vLLM. No funcionan en el navegador. Si se usa un proveedor externo que los sirva, hay que revisar la privacidad.

## La voz del tutor

**Cómo funciona hoy** (código revisado el 17-11-2026):
- **Hablar:** `src/utils/speechSynthesis.ts` usa la voz del navegador. Si el navegador no tiene voz en euskera, lee el euskera con una voz castellana (`es-ES`). Para quien aprende a pronunciar es un mal modelo.
- **Escuchar:** `ClassroomShared.tsx` usa el reconocedor del navegador (`eu-ES`). Depende del navegador y puede enviar el audio a un servicio externo.

**Modelos abiertos para sustituirlos** (detalle y estado en el [capítulo 18](../base_conocimiento/18_recursos_y_herramientas.md)):

| Para qué | Modelo | Licencia | Nota |
| :--- | :--- | :--- | :--- |
| Hablar | [itzune/pocket-tts-basque](https://huggingface.co/itzune/pocket-tts-basque) | CC BY 4.0 | Funciona en tiempo real en CPU; tiene versión ONNX. Es del colectivo itzune, no de HiTZ |
| Hablar, alternativa | HiTZ/StyleTTS2-eu, HiTZ/TTS-eu_antton | Apache-2.0 | Del centro HiTZ (UPV/EHU) |
| Escuchar: «¿se me entiende?» | HiTZ/whisper-medium-eu, HiTZ/whisper-large-v3-eu | Ver ficha | Whisper corrige por contexto: sirve para la comprensión global, no para detectar sonidos |
| Escuchar sonido a sonido | shpotes/xls-r-eus + modelo de euskera de Montreal Forced Aligner | Apache-2.0 / CC0 | Para el evaluador por fonemas (GOP) |
| Datos para calibrar | [Common Voice 27.0, euskera](https://mozilladatacollective.com/datasets/cmu5xc07l00e6o10740qugb6a) | CC0-1.0 | Audios con su transcripción; 14,49 GB |

## Prueba comparativa

Preparada en [evaluacion/tutor/](../evaluacion/tutor/README.md): 27 casos, scripts para ejecutar y puntuar, y hoja de revisión manual. Comprobada con modelos simulados; falta lanzarla con los modelos reales.

## Siguiente paso propuesto (hecho: ver «Prueba comparativa»)

Una prueba comparativa pequeña antes de elegir. Sería así:
- Unas 20 consultas sacadas de las reglas: los 17 errores frecuentes y algunas dudas.
- Cada candidato responde con la regla delante.
- Se puntúa si corrige bien, si inventa algo y si respeta el formato.
