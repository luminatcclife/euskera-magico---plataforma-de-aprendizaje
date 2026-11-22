"""
Genera el audio del diccionario en red con Pocket TTS en euskera (itzune), sin conexión.

El modelo no está en el proyecto: se descarga aparte (ver el bloque «audio» de
base_conocimiento/diccionario_en_red.json y el cap. 19). Este guion no descarga nada:
sustituye huggingface_hub por un módulo que falla si el modelo intenta usar la red.

Preparación (el 22-11-2026 se movieron a la Papelera; hay que pedir permiso para volver a descargar):

  # Modelo: versión 96344d1 de itzune/pocket-tts-basque-onnx, en ~/modelos/pocket-tts-basque-onnx.
  # Archivos: flow_lm_main_int8.onnx, flow_lm_flow_int8.onnx, mimi_decoder_int8.onnx,
  # mimi_encoder.onnx, text_conditioner.onnx, tokenizer.model, bos_before_voice.npy, bundle.json,
  # vocab.json, token_scores.json, pocket_tts_onnx.py y voices/ (Maider, Antton, voices.json).
  # Comprobar su SHA-256 con la API de Hugging Face (…/api/models/<repo>/tree/main).
  python3 -m venv ~/modelos/venv-tts
  ~/modelos/venv-tts/bin/python -m pip install "onnxruntime>=1.18,<1.20" "numpy<1.25" sentencepiece safetensors soundfile

Uso, con el entorno de ~/modelos/venv-tts (Python 3.8 o posterior):

  # 1. Pares mínimos de sibilantes, con las dos voces, para escucharlos y medirlos
  ~/modelos/venv-tts/bin/python -I scripts/generar_audio_diccionario.py --pares

  # 2. Todas las entradas, con la voz elegida
  ~/modelos/venv-tts/bin/python -I scripts/generar_audio_diccionario.py --voz Maider

Cada archivo es un WAV mono de 24 kHz y 16 bits, recortado y normalizado. La semilla depende
de la palabra, así que repetir la generación da el mismo audio. Si la duración no cuadra con
el número de sílabas (el modelo a veces sigue hablando), se repite con otra semilla.
El informe queda en evaluacion/audio_diccionario/. Escuchar cada audio sigue siendo necesario.
"""
from __future__ import annotations

import __future__
import argparse
import json
import re
import sys
import time
import types
import zlib
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
DICTIONARY = ROOT / "base_conocimiento" / "diccionario_en_red.json"
REPORT_DIR = ROOT / "evaluacion" / "audio_diccionario"
DEFAULT_MODEL = Path.home() / "modelos" / "pocket-tts-basque-onnx"
VOICES = ("Maider", "Antton")  # las dos voces reales, con licencia CC BY 4.0

# Pares del cap. 01: (palabra con z o tz, palabra con s o ts)
MINIMAL_PAIRS = [("zu", "su"), ("hazi", "hasi"), ("hotz", "hots"), ("atzo", "atso")]

SECONDS_PER_SYLLABLE = 0.22
MAX_ATTEMPTS = 3


def audio_file_name(eu: str) -> str:
    """El mismo nombre que audioFileName() de src/utils/networkDictionary.ts."""
    slug = eu.lower().replace("ñ", "n").replace("ü", "u")
    slug = re.sub(r"[^a-z0-9]+", "-", slug).strip("-")
    return f"{slug}.wav"


def load_runtime(bundle: Path):
    """Carga pocket_tts_onnx.py sin tocarlo: anotaciones diferidas (Python 3.8) y sin red."""
    offline = types.ModuleType("huggingface_hub")

    def hf_hub_download(*_args, **_kwargs):
        raise RuntimeError("Este guion no descarga nada: usa una voz local (voices/*.safetensors).")

    offline.hf_hub_download = hf_hub_download
    sys.modules["huggingface_hub"] = offline
    path = bundle / "pocket_tts_onnx.py"
    module = types.ModuleType("pocket_tts_onnx")
    module.__file__ = str(path)
    code = compile(
        path.read_text(encoding="utf-8"),
        str(path),
        "exec",
        flags=__future__.annotations.compiler_flag,
        dont_inherit=True,
    )
    exec(code, module.__dict__)
    return module.PocketTTSOnnx


def trim_and_normalize(audio: np.ndarray, sample_rate: int) -> np.ndarray:
    """Quita el silencio de los extremos (deja 60 ms), suaviza los bordes y normaliza a -1 dBFS."""
    if audio.size == 0:
        return audio
    frame = int(0.01 * sample_rate)
    frames = audio[: len(audio) // frame * frame].reshape(-1, frame)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    loud = np.where(rms > max(rms.max() * 0.03, 1e-4))[0]
    if loud.size == 0:
        return audio[:0]
    pad = int(0.06 * sample_rate)
    start = max(0, loud[0] * frame - pad)
    end = min(len(audio), (loud[-1] + 1) * frame + pad)
    out = audio[start:end].astype(np.float32).copy()
    fade = min(int(0.005 * sample_rate), len(out) // 2)
    if fade > 0:
        ramp = np.linspace(0.0, 1.0, fade, dtype=np.float32)
        out[:fade] *= ramp
        out[-fade:] *= ramp[::-1]
    peak = float(np.abs(out).max())
    return out * (0.89 / peak) if peak > 0 else out


def syllables(afi: str) -> int:
    return sum(len(word.split(".")) for word in afi.strip("/").split())


def expected_seconds(afi: str) -> float:
    return 0.25 + SECONDS_PER_SYLLABLE * syllables(afi)


def duration_warning(seconds: float, expected: float) -> str:
    if seconds < 0.2:
        return "demasiado corto"
    if seconds > expected * 2.5 + 0.5:
        return "demasiado largo (¿sigue hablando?)"
    return ""


def synthesize(tts, voice: Path, text: str, afi: str):
    """Genera con hasta MAX_ATTEMPTS semillas; devuelve audio, duración, intentos y aviso."""
    expected = expected_seconds(afi)
    best = None
    for attempt in range(MAX_ATTEMPTS):
        np.random.seed((zlib.crc32(text.encode("utf-8")) + attempt * 7919) % (2 ** 32))
        audio = trim_and_normalize(np.asarray(tts.generate(text, str(voice)), dtype=np.float32), tts.sample_rate)
        seconds = len(audio) / tts.sample_rate
        warning = duration_warning(seconds, expected)
        candidate = (audio, seconds, attempt + 1, warning)
        if not warning:
            return candidate
        if best is None or abs(seconds - expected) < abs(best[1] - expected):
            best = candidate
    return best


def fricative_centroid(audio: np.ndarray, sample_rate: int) -> float:
    """Centro de gravedad espectral (Hz) de los tramos de fricción: orientativo, no sustituye al oído."""
    size, hop = int(0.02 * sample_rate), int(0.01 * sample_rate)
    window = np.hanning(size)
    freqs = np.fft.rfftfreq(size, 1 / sample_rate)
    band = (freqs >= 1000) & (freqs <= 11000)
    high = freqs >= 3000
    rows = []
    for start in range(0, len(audio) - size, hop):
        spectrum = np.abs(np.fft.rfft(audio[start : start + size] * window)) ** 2
        total = spectrum.sum()
        rows.append((total, spectrum[high].sum() / total if total > 0 else 0.0, spectrum))
    if not rows:
        return float("nan")
    loudest = max(r[0] for r in rows)
    # La tz de atzo puede quedar en un 0,3 % de la energía máxima: umbral bajo
    picked = [s for total, ratio, s in rows if ratio > 0.6 and total > loudest * 0.002]
    if not picked:
        return float("nan")
    mean = np.mean([s[band] for s in picked], axis=0)
    return float((freqs[band] * mean).sum() / mean.sum())


def run_pairs(PocketTTS, bundle: Path, out_dir: Path) -> None:
    from_phonetics = {"zu": "/s̻u/", "su": "/s̺u/", "hazi": "/a.s̻i/", "hasi": "/a.s̺i/",
                      "hotz": "/ot͡s̻/", "hots": "/ot͡s̺/", "atzo": "/a.t͡s̻o/", "atso": "/a.t͡s̺o/"}
    tts = PocketTTS(models_dir=str(bundle), precision="int8", temperature=0.3)
    lines = ["voz\tz o tz\ts o ts\tcentro z (Hz)\tcentro s (Hz)\tdiferencia (Hz)"]
    for voice in VOICES:
        voice_dir = out_dir / voice
        voice_dir.mkdir(parents=True, exist_ok=True)
        for laminal, apical in MINIMAL_PAIRS:
            centroids = []
            for word in (laminal, apical):
                audio, seconds, attempts, warning = synthesize(tts, bundle / "voices" / f"{voice}.safetensors", word, from_phonetics[word])
                sf.write(str(voice_dir / audio_file_name(word)), audio, tts.sample_rate, subtype="PCM_16")
                centroids.append(fricative_centroid(audio, tts.sample_rate))
                print(f"{voice:7} {word:5} {seconds:4.2f} s  intentos {attempts}  {warning}", flush=True)
            lines.append(f"{voice}\t{laminal}\t{apical}\t{centroids[0]:.0f}\t{centroids[1]:.0f}\t{centroids[0] - centroids[1]:+.0f}")
    (out_dir / "sibilantes.tsv").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))


def run_dictionary(PocketTTS, bundle: Path, voice: str, out_dir: Path, only: set[str]) -> None:
    data = json.loads(DICTIONARY.read_text(encoding="utf-8"))
    words = [w for f in data["familias"] for w in f["palabras"] if not only or w["eu"] in only]
    tts = PocketTTS(models_dir=str(bundle), precision="int8", temperature=0.3)
    out_dir.mkdir(parents=True, exist_ok=True)
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    rows = ["palabra\tarchivo\tduracion_s\tesperado_s\tintentos\taviso"]
    started = time.time()
    for i, word in enumerate(words, 1):
        afi = word["transcripcion"]["afi"]
        audio, seconds, attempts, warning = synthesize(tts, bundle / "voices" / f"{voice}.safetensors", word["eu"], afi)
        name = audio_file_name(word["eu"])
        sf.write(str(out_dir / name), audio, tts.sample_rate, subtype="PCM_16")
        rows.append(f"{word['eu']}\t{name}\t{seconds:.2f}\t{expected_seconds(afi):.2f}\t{attempts}\t{warning}")
        print(f"[{i}/{len(words)}] {word['eu']:18} {seconds:4.2f} s  intentos {attempts}  {warning}", flush=True)
    (REPORT_DIR / f"informe_{voice}.tsv").write_text("\n".join(rows) + "\n", encoding="utf-8")
    print(f"Hecho en {time.time() - started:.0f} s. Informe: {REPORT_DIR / f'informe_{voice}.tsv'}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--modelo", type=Path, default=DEFAULT_MODEL, help="carpeta del modelo ONNX")
    parser.add_argument("--voz", choices=VOICES, default="Maider")
    parser.add_argument("--pares", action="store_true", help="solo los pares mínimos de sibilantes, con las dos voces")
    parser.add_argument("--salida", type=Path, help="carpeta de salida")
    parser.add_argument("--palabras", nargs="*", default=[], help="solo estas entradas")
    args = parser.parse_args()
    PocketTTS = load_runtime(args.modelo)
    if args.pares:
        run_pairs(PocketTTS, args.modelo, args.salida or REPORT_DIR / "pares")
    else:
        run_dictionary(PocketTTS, args.modelo, args.voz, args.salida or ROOT / "public" / "audio" / "diccionario", set(args.palabras))


if __name__ == "__main__":
    main()
