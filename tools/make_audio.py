"""Records every Arabic letter, word and phrase in Hala with the Piper voice
and saves them as audio/<id>.m4a. Rerun after adding or changing words:

    .tools/venv/bin/python tools/make_audio.py

Existing files are kept, so only new text is recorded. Needs node, macOS afconvert,
and the voice in .tools/voices (see README, "Audio").
"""
import json, os, re, subprocess, sys, tempfile, wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / ".tools/voices/ar_JO-kareem-medium.aligned.onnx"  # with timing output, see README
OUT = ROOT / "public/audio"
SPEED = 1.2  # >1 is slower, easier for learners

# A letter on its own is read out by name.
NAMES = {"ا": "أَلِف", "أ": "أَلِف", "ب": "باء", "ت": "تاء", "ث": "ثاء", "ج": "جيم", "ح": "حاء",
         "خ": "خاء", "د": "دال", "ذ": "ذال", "ر": "راء", "ز": "زاي", "س": "سين", "ش": "شين",
         "ص": "صاد", "ض": "ضاد", "ط": "طاء", "ظ": "ظاء", "ع": "عين", "غ": "غين", "ف": "فاء",
         "ق": "قاف", "ك": "كاف", "ل": "لام", "م": "ميم", "ن": "نون", "ه": "هاء", "و": "واو", "ي": "ياء"}


def audio_id(text: str) -> str:
    """FNV-1a over UTF-16 code units; must match audioId() in index.html."""
    h = 0x811C9DC5
    data = text.encode("utf-16-le")
    for i in range(0, len(data), 2):
        h ^= data[i] | (data[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, "08x")


FILLER = "، ثُمَّ"  # recorded after each text, then cut off: the voice clips the last sound of a clip
PAD_START, PAD_END, FADE = 0.15, 0.25, 0.03  # seconds


# A lone letter with a short vowel (سِ) is read by the voice as the letter's name ("seen"),
# so these syllables are given to it as sounds instead of text.
CONS = {"ب": "b", "ت": "t", "د": "d", "ر": "r", "س": "s", "ك": "k", "م": "m", "ن": "n", "ل": "l", "ف": "f",
        "ج": "ʒ", "ه": "h", "و": "w", "ي": "j", "ح": "ħ", "ع": "ʕ", "ق": "q", "ش": "ʃ", "ز": "z", "ذ": "ð", "ث": "θ"}
VOWEL = {"\u064e": "a", "\u064f": "u", "\u0650": "i"}


def syllable(text: str):
    if len(text) == 2 and text[0] in CONS and text[1] in VOWEL:
        return f"[[ {CONS[text[0]]}ˈ{VOWEL[text[1]]} , θˈumma ]]"
    return None


def record(voice, cfg, text: str):
    """Returns (samples, rate) for text, ending naturally rather than clipped."""
    spoken = syllable(text) or re.sub(r"[؟?.!،,\s]+$", "", text) + FILLER
    chunks = list(voice.synthesize(spoken, syn_config=cfg, include_alignments=True))
    parts = [c.audio_int16_array for c in chunks[:-1]]
    last = chunks[-1]
    al = last.phoneme_alignments
    audio = last.audio_int16_array
    if al:
        commas = [i for i, a in enumerate(al) if a.phoneme == ","]
        if commas:
            end = int(sum(a.num_samples for a in al[: commas[-1] + 1]))
            audio = audio[:end]
    audio = audio.astype(np.float32)
    rate = last.sample_rate
    n = min(len(audio), int(rate * FADE))
    if n:
        audio[-n:] *= np.linspace(1, 0, n)
    parts.append(audio.astype(np.int16))
    out = np.concatenate([np.zeros(int(rate * PAD_START), np.int16), *[p.astype(np.int16) for p in parts],
                          np.zeros(int(rate * PAD_END), np.int16)])
    return out, rate


def main() -> None:
    subprocess.run(["node", str(ROOT / "tools/collect.js")], check=True)
    texts = json.loads((ROOT / "tools/say.json").read_text())
    OUT.mkdir(exist_ok=True)
    todo = [t for t in texts if not (OUT / f"{audio_id(t)}.m4a").exists()]
    print(f"{len(texts)} texts, {len(todo)} to record")
    if todo:
        from piper import PiperVoice, SynthesisConfig
        voice = PiperVoice.load(str(MODEL))
        cfg = SynthesisConfig(length_scale=SPEED, noise_scale=0.4, noise_w_scale=0.5)  # steadier
        with tempfile.TemporaryDirectory() as tmp:
            for n, t in enumerate(todo, 1):
                spoken = NAMES.get(t, t)
                wav = Path(tmp) / "a.wav"
                pcm, rate = record(voice, cfg, spoken)
                with wave.open(str(wav), "wb") as w:
                    w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
                    w.writeframes(pcm.tobytes())
                subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "40000", str(wav),
                                str(OUT / f"{audio_id(t)}.m4a")], check=True)
                print(f"  {n}/{len(todo)} {t}", flush=True)
    keep = {f"{audio_id(t)}.m4a" for t in texts}
    stale = [f for f in OUT.glob("*.m4a") if f.name not in keep]
    for f in stale:
        f.unlink()
    if stale:
        print(f"removed {len(stale)} unused files")


if __name__ == "__main__":
    sys.exit(main())
