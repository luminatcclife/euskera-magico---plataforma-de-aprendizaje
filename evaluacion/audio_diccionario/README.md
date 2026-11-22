# Audio del diccionario: comprobación

Audio generado el 22-11-2026 con `scripts/generar_audio_diccionario.py` (Pocket TTS de itzune, voz Maider). Los 117 archivos están en `public/audio/diccionario/`.

## Qué hay aquí

| Archivo | Qué es |
| :--- | :--- |
| `pares/Maider/`, `pares/Antton/` | Los pares *zu / su*, *hazi / hasi*, *hotz / hots* y *atzo / atso*, con cada voz |
| `pares/sibilantes.tsv` | Centro espectral de la fricción de cada par (Hz). Con Maider, la *z / tz* queda entre 2,2 y 2,9 kHz por encima de la *s / ts* en los cuatro pares; con Antton, *zu / su* solo 0,3 kHz |
| `informe_Maider.tsv` | Duración de cada audio, la esperada por sus sílabas, los intentos y los avisos. No hubo reintentos ni avisos |

## Cómo revisarlo

1. Escucha primero los pares de Maider: la *z* debe sonar distinta de la *s*, y la *tz* de la *ts*. Si no se distinguen, la voz no sirve.
2. Escucha cada palabra y compárala con su transcripción en `base_conocimiento/diccionario_en_red.json`.
3. Pon `"revisado": true` en el `audio` de las que estén bien. Si alguna está mal, vuelve a generarla con otra semilla o déjala en `false`.

Escucha antes las cinco más rápidas para su número de sílabas. Son las que más probablemente han perdido un trozo: *egoera* (0,58 s), *eguerdi*, *eguneroko*, *liburutegi* y *erakusketa*.

La medida de las sibilantes es orientativa: no sustituye a escuchar.
