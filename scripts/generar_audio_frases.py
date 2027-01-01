"""
Genera el audio de las frases de la app (clases, tutor, números, reglas…) con la misma voz que el
diccionario: Maider, de Pocket TTS en euskera (itzune). El modelo y su entorno se preparan como dice
generar_audio_diccionario.py; aquí hace falta además ffmpeg y, para la comprobación, faster-whisper con
itzune/faster-whisper-small-eu-cv22.0-int8 (en --oido).

  npx tsx scripts/frases_con_audio.ts > /tmp/frases.json
  <entorno>/bin/python scripts/generar_audio_frases.py --frases /tmp/frases.json --modelo <modelo> --oido <whisper>

Solo genera lo que falta; --rehacer "clave" repite una con otras semillas. Cada frase se transcribe con un reconocedor de
euskera y, si no entiende lo mismo, se prueba con otra semilla. Eso descarta cortes y palabras inventadas,
pero no sustituye a que la escuche una persona. Informe: evaluacion/audio_frases/informe.tsv.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata
import zlib
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generar_audio_diccionario import load_runtime, trim_and_normalize  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "frases"
INDEX = ROOT / "src" / "utils" / "audioClips.json"
REPORT = ROOT / "evaluacion" / "audio_frases" / "informe.tsv"
ATTEMPTS = 6


def file_name(key: str) -> str:
    plain = unicodedata.normalize("NFD", key).encode("ascii", "ignore").decode()
    slug = re.sub(r"[^a-z0-9]+", "-", plain).strip("-")[:50]
    return f"{slug}-{hashlib.sha1(key.encode()).hexdigest()[:6]}.mp3"


def letters(text: str) -> str:
    """Solo letras, sin la h, que no suena: para comparar lo dicho con lo oído."""
    return re.sub(r"[^a-zñ]", "", text.lower()).replace("h", "")


def distance(a: str, b: str) -> int:
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        previous, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            previous, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, previous + (x != y))
    return row[-1]


def expected_seconds(text: str) -> float:
    return 0.25 + 0.17 * max(1, len(re.findall(r"[aeiou]+", text.lower())))


TOOLS: dict = {}


def load_tools(model: str, ear: str) -> None:
    """Un proceso por núcleo, con un hilo cada uno: así se aprovecha la máquina entera."""
    os.cpu_count = lambda: 1  # el motor de la voz decide sus hilos con esto
    from faster_whisper import WhisperModel

    TOOLS["tts"] = load_runtime(Path(model))(models_dir=model, precision="int8", temperature=0.3)
    TOOLS["ear"] = WhisperModel(ear, device="cpu", compute_type="int8", cpu_threads=1)
    TOOLS["voice"] = str(Path(model) / "voices" / "Maider.safetensors")


def record(key: str, text: str, first: int = 0) -> str:
    tts, ear = TOOLS["tts"], TOOLS["ear"]
    best = None
    for attempt in range(first, first + ATTEMPTS):
        np.random.seed((zlib.crc32(text.encode()) + attempt * 7919) % 2**32)
        audio = trim_and_normalize(np.asarray(tts.generate(text, TOOLS["voice"]), dtype=np.float32), tts.sample_rate)
        seconds = len(audio) / tts.sample_rate
        at16k = np.interp(np.arange(0, len(audio), 1.5), np.arange(len(audio)), audio).astype(np.float32)
        # Con silencio alrededor, el reconocedor acierta mejor las palabras sueltas
        padded = np.concatenate([np.zeros(8000, np.float32), at16k, np.zeros(8000, np.float32)])
        heard = " ".join(s.text for s in ear.transcribe(padded, language="eu", beam_size=3, temperature=0, without_timestamps=True)[0]).strip()
        wrong = distance(letters(heard), letters(text))
        score = wrong + (0 if 0.45 < seconds / expected_seconds(text) < 2.2 else 5)
        if best is None or score < best[0]:
            best = (score, audio, seconds, heard, wrong, attempt + 1)
        # Una sola letra distinta tras dos intentos suele ser del reconocedor («gaixo» por «kaixo»)
        if best[0] == 0 or (best[0] == 1 and attempt >= 1 and not first):
            break
    _, audio, seconds, heard, wrong, attempt = best
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(tts.sample_rate), "-ac", "1", "-i", "-",
         "-b:a", "56k", "-map_metadata", "-1", str(OUT / file_name(key))],
        input=(audio * 32767).astype("<i2").tobytes(), check=True)
    return f"{key}\t{file_name(key)}\t{seconds:.2f}\t{heard}\t{wrong}\t{attempt}"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--frases", type=Path, required=True)
    parser.add_argument("--modelo", type=Path, required=True)
    parser.add_argument("--oido", type=Path, required=True)
    parser.add_argument("--rehacer", nargs="*", default=[])
    args = parser.parse_args()

    phrases: dict[str, str] = json.loads(args.frases.read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    rows = {}
    if REPORT.exists():
        rows = {line.split("\t")[0]: line for line in REPORT.read_text(encoding="utf-8").splitlines()[1:]}
    pending = [k for k in phrases if k in args.rehacer or k not in rows or not (OUT / file_name(k)).exists()]

    def save() -> None:
        kept = {k: rows[k] for k in phrases if k in rows}
        header = "clave\tarchivo\tsegundos\toido\tletras_distintas\tintento"
        REPORT.write_text("\n".join([header, *kept.values()]) + "\n", encoding="utf-8")
        INDEX.write_text(json.dumps({k: file_name(k) for k in kept}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")

    tools = (str(args.modelo), str(args.oido))
    with ProcessPoolExecutor(os.cpu_count(), initializer=load_tools, initargs=tools) as pool:
        first = lambda key: int(rows[key].split("\t")[5]) + ATTEMPTS if key in args.rehacer and key in rows else 0
        jobs = {pool.submit(record, key, phrases[key], first(key)): key for key in pending}
        for n, job in enumerate(as_completed(jobs), 1):
            rows[jobs[job]] = job.result()
            print(f"[{n}/{len(pending)}] {job.result()}", flush=True)
            if n % 20 == 0:
                save()
    save()
    for old in OUT.glob("*.mp3"):
        if old.name not in {file_name(k) for k in phrases}:
            print(f"Sobra {old.name}: ya no lo usa ninguna frase")


if __name__ == "__main__":
    main()
