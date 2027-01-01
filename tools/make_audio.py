"""Records every Arabic letter, word and phrase in Hala with Azure's Gulf voices and saves
them as public/audio/<voice>/<id>.m4a, one folder per voice (kw-m, kw-f, bh-m ... see
src/data/voices.js). Rerun after adding or changing words:

    npm run audio

Text typical of some countries (tools/say.json, made by tools/collect.js) is recorded only in
those countries' voices; everything else in all twelve. Existing files are kept, so only new
text is recorded, and files no longer used are deleted.

Needs node, macOS afconvert, and AZURE_SPEECH_KEY and AZURE_SPEECH_REGION in .env (see
DEVELOPING.md, "Audio"). Uses only the Python standard library.
"""
import array, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.request, wave
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/audio"

# keep in step with src/data/voices.js
VOICES = {"kw": ("ar-KW", "Noura", "Fahed"), "bh": ("ar-BH", "Laila", "Ali"), "qa": ("ar-QA", "Amal", "Moaz"),
          "ae": ("ar-AE", "Fatima", "Hamdan"), "om": ("ar-OM", "Aysha", "Abdullah"), "sa": ("ar-SA", "Zariyah", "Hamed")}
RATE = "-10%"         # a little slower than normal speech, easier for learners
BITRATE = "32000"     # AAC in .m4a: plays in every browser
CHUNK = 60            # texts per request; the free tier allows about 20 requests a minute
GAP_MS = 2500         # silence put between texts in one request, then cut at (longer than any pause inside a sentence)
WAIT = 3.2            # seconds between requests

# A letter on its own, or one of its joined shapes (ـبـ), is read out by name.
NAMES = {"ا": "أَلِف", "أ": "أَلِف", "ب": "باء", "ت": "تاء", "ث": "ثاء", "ج": "جيم", "ح": "حاء",
         "خ": "خاء", "د": "دال", "ذ": "ذال", "ر": "راء", "ز": "زاي", "س": "سين", "ش": "شين",
         "ص": "صاد", "ض": "ضاد", "ط": "طاء", "ظ": "ظاء", "ع": "عين", "غ": "غين", "ف": "فاء",
         "ق": "قاف", "ك": "كاف", "ل": "لام", "م": "ميم", "ن": "نون", "ه": "هاء", "و": "واو", "ي": "ياء"}


# Letters some voices can't say cleanly, recorded instead by a voice that can (chosen by ear, December 2026).
# خ: the Kuwaiti, Emirati, Omani and Saudi voices clip "khaa" or add a syllable ("khaata"); the Qatari and
# Bahraini voices say it cleanly. Bahraini voices keep their own; every other voice uses the Qatari one.
# ح: read as حَ, slowly, in each voice's own voice (the name حاء came out as "khan"). بُ and سِ: see below.
# Covers the letter and its joined shapes. Entry: voice (or sex) -> (country voice to use, or None for its own; spelling; speed).
SPECIAL = {"خ": {"m": ("qa", "خا", "-55%"), "f": ("qa", "خَاء", "-40%"),
                 "bh-m": ("bh", "خا", "-55%"), "bh-f": ("bh", "خَاء", "-40%")},
           "ح": {"m": (None, "حَ", "-40%"), "f": (None, "حَ", "-40%"),
                 "om-m": (None, "حا", "-50%")},   # the Omani male voice clipped حَ to almost nothing
           # short-vowel syllables that came out too short: a long vowel, a little slower
           "بُ": {"m": (None, "بُو", "-30%"), "f": (None, "بُو", "-30%"),
                  "bh-f": ("om", "بُو", "-30%"), "qa-f": ("om", "بُو", "-30%")},   # the Bahraini and Qatari female voices clipped it: the Omani female's instead
           "سِ": {"m": (None, "سِي", "-30%"), "f": (None, "سِي", "-30%")},
           # انتي on its own: rushed, and unmarked it drifted to "anti"; the Omani female voice swallowed it
           "انتي": {"m": (None, "إِنْتِي", "-35%"), "f": (None, "إِنْتِي", "-35%"), "om-f": ("kw", "إِنْتِي", "-35%")}}


def special(text: str, voice: str):
    s = SPECIAL.get(text.replace("ـ", ""))
    return s and (s.get(voice) or s[voice.split("-")[1]])


def audio_id(text: str) -> str:
    """FNV-1a over UTF-16 code units; must match audioId() in src/core/audio.js."""
    h = 0x811C9DC5
    data = text.encode("utf-16-le")
    for i in range(0, len(data), 2):
        h ^= data[i] | (data[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, "08x")


# Text the voices misread without vowel marks: the written text (and its file name) stays, the voices read this.
# بكم: unmarked, the voices read bikum "with you (pl.)"; it is bikam "for how much" (December 2026).
SAY = {"بكم هذا؟": "بِكَم هَذا؟"}


# The same for single words, wherever they come in a sentence (learners' reports, December 2026).
# انت: the voices dropped the last vowel ("int"); انتي: marked so it can't become anti. كرك came out as "kark",
# جيبوا as "jawbu". The voices skip the Gulf letter چ altogether (مچبوس was "mabboos"), so it is spelled تش, and
# "you" to a woman after a consonant gets its short i (shlonich).
WORDS = {"انت": "إِنْتَا", "وانت": "وِنْتَا", "انتي": "إِنْتِي", "كرك": "كَرَك", "الكرك": "الكَرَك", "جيبوا": "جِيبوا",
         "شلونچ": "شلونِتش", "شحالچ": "شحالِتش", "وينچ": "وينِتش", "عندچ": "عندِتش", "يسلمچ": "يسلمِتش",
         "شرايچ": "شرايِتش", "رايچ": "رايِتش", "باچر": "باتشِر", "چذي": "تشِذي"}


def spoken(text: str) -> str:
    if text in SAY:
        return SAY[text]
    text = NAMES.get(text.replace("ـ", ""), text)
    return re.sub(r"[ء-يچ]+", lambda m: WORDS.get(m[0], m[0]), text).replace("چ", "تش")


def env() -> tuple[str, str]:
    vals = dict(os.environ)
    f = ROOT / ".env"
    if f.exists():
        for line in f.read_text().splitlines():
            m = re.match(r"\s*([A-Z_]+)\s*=\s*(.*?)\s*$", line)
            if m:
                vals.setdefault(m[1], m[2].strip("'\""))
    key, region = vals.get("AZURE_SPEECH_KEY"), vals.get("AZURE_SPEECH_REGION")
    if not key or not region:
        sys.exit("Put AZURE_SPEECH_KEY and AZURE_SPEECH_REGION in .env first (see DEVELOPING.md, Audio).")
    return key, region


LAST = [0.0]


def synth(key: str, region: str, voice: str, texts: list[str]) -> bytes:
    """One request: the texts in order with silence between them. Returns 24 kHz 16-bit mono PCM."""
    c, s = voice.split("-")
    sp = special(texts[0], voice) if len(texts) == 1 else None   # a SPECIAL letter: another voice, spelling and speed
    if sp and sp[0]:
        c = sp[0]
    loc, f, m = VOICES[c]
    name = f"{loc}-{f if s == 'f' else m}Neural"
    gap = f'<break time="{GAP_MS}ms"/>'
    body = gap.join(f"<p>{escape(sp[1] if sp else spoken(t))}</p>" for t in texts)
    ssml = (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{loc}">'
            f'<voice name="{name}"><prosody rate="{sp[2] if sp else RATE}">{gap}{body}{gap}</prosody></voice></speak>')
    for attempt in range(6):
        time.sleep(max(0.0, LAST[0] + WAIT - time.time()))
        LAST[0] = time.time()
        req = urllib.request.Request(
            f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1", ssml.encode(),
            {"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
             "X-Microsoft-OutputFormat": "raw-24khz-16bit-mono-pcm", "User-Agent": "hala-make-audio"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504):
                time.sleep(int(e.headers.get("Retry-After") or 0) or 10 * (attempt + 1))
                continue
            sys.exit(f"Azure said {e.code}: {e.read()[:300]!r}")
        except urllib.error.URLError:
            time.sleep(10 * (attempt + 1))
    sys.exit("Azure did not answer after several tries; run it again later.")


RATE_HZ = 24000
FRAME = RATE_HZ // 100  # 10 ms


def segments(pcm: bytes) -> list[array.array]:
    """Cuts the speech out between the long silences."""
    a = array.array("h", pcm)
    loud = [max(map(abs, a[i:i + FRAME]), default=0) > 300 for i in range(0, len(a), FRAME)]
    min_gap = int(GAP_MS * 0.6 / 10)
    out, start, quiet = [], None, 0
    for i, on in enumerate(loud + [False] * (min_gap + 1)):
        if on:
            if start is None:
                start = i
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet > min_gap:
                end = i - quiet + 1
                lo, hi = max(0, (start - 4) * FRAME), min(len(a), (end + 8) * FRAME)
                out.append(a[lo:hi])
                start, quiet = None, 0
    return out


def record(key: str, region: str, voice: str, texts: list[str]) -> list[array.array]:
    """One clip per text. If the cuts don't come out one per text, records each half separately,
    down to single texts, so one awkward sentence doesn't cost a request for every text."""
    if len(texts) == 1:
        one = segments(synth(key, region, voice, texts))
        if len(one) > 1:  # a long pause inside the sentence: join the pieces back up
            return [array.array("h", b"".join(p.tobytes() for p in one))]
        return [one[0] if one else array.array("h")]
    segs = segments(synth(key, region, voice, texts))
    if len(segs) == len(texts):
        return segs
    print(f"  {voice}: {len(segs)} pieces for {len(texts)} texts, splitting the batch", flush=True)
    half = len(texts) // 2
    return record(key, region, voice, texts[:half]) + record(key, region, voice, texts[half:])


def save(clip: array.array, path: Path, tmp: Path) -> None:
    clip = array.array("h", clip)
    n = min(len(clip), RATE_HZ * 30 // 1000)  # short fade-out
    for i in range(n):
        clip[len(clip) - n + i] = int(clip[len(clip) - n + i] * (1 - i / n))
    pad = lambda sec: array.array("h", bytes(int(RATE_HZ * sec) * 2))
    wav = tmp / "a.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE_HZ)
        w.writeframes((pad(0.15) + clip + pad(0.25)).tobytes())
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", BITRATE, str(wav), str(path)], check=True)


def main() -> None:
    subprocess.run(["node", str(ROOT / "tools/collect.js")], check=True)
    texts = json.loads((ROOT / "tools/say.json").read_text())
    voices = [f"{c}-{s}" for c in VOICES for s in ("m", "f")]
    want = {v: [x["t"] for x in texts if not x["c"] or v.split("-")[0] in x["c"]] for v in voices}
    todo = {v: [t for t in ts if not (OUT / v / f"{audio_id(t)}.m4a").exists()] for v, ts in want.items()}
    total = sum(map(len, todo.values()))
    print(f"{len(texts)} texts, {total} recordings to make across {len(voices)} voices", flush=True)
    key, region = env() if total else ("", "")
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for v in voices:
            for t in [t for t in todo[v] if special(t, v)]:   # recorded one at a time, by their own voice
                clip = record(key, region, v, [t])[0]
                if len(clip):
                    save(clip, OUT / v / f"{audio_id(t)}.m4a", tmp)
            ts = [t for t in todo[v] if not special(t, v)]
            for i in range(0, len(ts), CHUNK):
                part = ts[i:i + CHUNK]
                segs = record(key, region, v, part)
                for t, clip in zip(part, segs):
                    if len(clip):
                        save(clip, OUT / v / f"{audio_id(t)}.m4a", tmp)
                    else:
                        print(f"  {v}: no sound for {t}")
                print(f"  {v}: {min(i + CHUNK, len(ts))}/{len(ts)}", flush=True)
    removed = 0
    for f in OUT.glob("*.m4a"):  # recordings from before there were voice folders
        f.unlink(); removed += 1
    for v in voices:
        keep = {f"{audio_id(t)}.m4a" for t in want[v]}
        for f in (OUT / v).glob("*.m4a"):
            if f.name not in keep:
                f.unlink(); removed += 1
    if removed:
        print(f"removed {removed} unused files")


if __name__ == "__main__":
    sys.exit(main())
