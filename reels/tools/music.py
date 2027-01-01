"""Background music for the phrase reels, made from scratch in plain Python like festival-bahrain/reels/sfx.py
(no samples, nothing licensed): hand drums and claps, a soft low drone and an oud riff, in a style for each
country. The music dips under every spoken phrase and fades out on the last slide. One bar is 2.8 s, the
intro's length, so the first phrase lands on a downbeat.

  Saudi     maqam Bayati on D (its E half-flat is the quarter tone), syncopated khaleeji claps
  Emirates  maqam Hijaz on A, a steady ayyala-like beat
  Bahrain   maqam Rast on D (quarter tones on F# and C), a lazier groove and a soft sea swell
  Qatar     maqam Ajam on D (major), bright festive claps
  Kuwait    maqam Nahawand on D (minor), a sawt-like swing with handclaps
  Oman      maqam Kurd on D, a rolling drum and few claps

It reads each reel's own make_reel.py to know when the voices speak (it runs the reel's recipe with the
video recording switched off), then mixes the music under the finished video: <name>-music.mp4 beside it.
The video itself is copied, not re-rendered. The android-testers reels have their own music.
Run:  python3 music.py                 -> every reel whose video exists
      python3 music.py reel-uae-2-karak"""
import importlib.util, math, random, struct, subprocess, sys, tempfile, wave, pathlib

HERE = pathlib.Path(__file__).resolve().parent
IG = HERE.parent   # reels/
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(IG.parent / 'tools'))
import sfx
import make_reel as engine           # the reel engine (tools/make_reel.py)

SR = sfx.SR
BAR = 2.8
S16 = BAR / 16
D4 = 293.66
def hz(semis):                       # semitones from D4; fractions are quarter tones
    return D4 * 2 ** (semis / 12)


# ---------- instruments ----------
def _noise(L, R, t, v, length, lo, hi, decay, pan=0.0, attack=.002):
    """band-limited noise (two one-pole filters)"""
    n0 = int(t * SR)
    al, ah = math.exp(-2 * math.pi * hi / SR), math.exp(-2 * math.pi * lo / SR)
    lp = hp_in = hp = 0.0
    gl, gr = math.sqrt((1 - pan) / 2) * 1.4, math.sqrt((1 + pan) / 2) * 1.4
    for i in range(int(length * SR)):
        s = i / SR
        x = random.uniform(-1, 1)
        lp = (1 - al) * x + al * lp
        hp = ah * (hp + lp - hp_in); hp_in = lp
        g = v * (s / attack if s < attack else math.exp(-(s - attack) / decay))
        j = n0 + i
        if j < len(L):
            L[j] += hp * g * gl; R[j] += hp * g * gr


def clap(L, R, t, v=.42, pan=0.0):
    """a group hand-clap: three quick bursts a few ms apart, then a short tail"""
    for k, d in enumerate((0, .011, .023)):
        _noise(L, R, t + d + random.uniform(-.002, .002), v * (.7 if k < 2 else 1), .02 if k < 2 else .16,
               900, 3200, .012 if k < 2 else .045, pan)


def dum(L, R, t, v=.9, low=55):
    """a deep drum stroke: a sine falling onto its low note"""
    n0, ph = int(t * SR), 0.0
    for i in range(int(.45 * SR)):
        s = i / SR
        ph += 2 * math.pi * (low + 65 * math.exp(-s / .04)) / SR
        g = v * (s / .003 if s < .003 else math.exp(-(s - .003) / .16))
        j = n0 + i
        if j < len(L):
            L[j] += math.sin(ph) * g; R[j] += math.sin(ph) * g


def tak(L, R, t, v=.35):
    """the frame drum's rim: a short knock and a slap of noise"""
    sfx._knock(L, R, t, v=v, f0=420, f1=230)
    _noise(L, R, t, v * .6, .06, 1500, 6000, .015)


def shaker(L, R, t, v=.05):
    _noise(L, R, t, v, .05, 5000, 12000, .012, pan=.35)


def oud(L, R, t, semis, v=.32, pan=-.15):
    sfx._string(L, R, t, hz(semis), v=v, damp=.997, bright=.55, pan=pan)


def drone(L, R, notes, total, v=.06):
    """the tonic and its fifth, two octaves down, very soft, breathing slowly"""
    f = [hz(n - 24) for n in notes]
    for i in range(len(L)):
        s = i / SR
        y = sum(a * math.sin(2 * math.pi * fr * s) for a, fr in zip((1, .5, .2), f + [f[0] * 2]))
        y *= v * (.8 + .2 * math.sin(2 * math.pi * .25 * s))
        L[i] += y; R[i] += y


def swell(L, R, t, length=BAR * 2, v=.05):
    """a soft sea swell: low noise rising and falling over two bars"""
    n0 = int(t * SR)
    a = math.exp(-2 * math.pi * 700 / SR)
    lp = 0.0
    for i in range(int(length * SR)):
        s = i / SR
        lp = (1 - a) * random.uniform(-1, 1) + a * lp
        g = v * math.sin(math.pi * s / length) ** 2
        p = math.sin(2 * math.pi * s / length)
        j = n0 + i
        if j < len(L):
            L[j] += lp * g * (1 - .5 * p) * 2; R[j] += lp * g * (1 + .5 * p) * 2


# ---------- styles: one bar of rhythm in sixteenths, and a four-bar riff of (sixteenth, semitones from D4) ----------
STYLES = {
    'saudi': dict(seed=3, dum=(0, 6, 10), tak=(4, 12), clap=(3, 7, 11, 14), drone=(0, 7), riff=[  # Bayati on D
        (0, 0), (2, 1.5), (4, 3), (6, 5), (8, 7), (12, 5), (14, 3),
        (16, 1.5), (18, 3), (20, 1.5), (22, 0), (24, -2), (28, 0),
        (32, 7), (34, 8), (36, 7), (38, 5), (40, 3), (42, 5), (44, 7),
        (48, 5), (50, 3), (52, 1.5), (54, 3), (56, 1.5), (58, 0), (60, 0)]),
    'uae': dict(seed=5, dum=(0, 8), tak=(6, 14), clap=(4, 12), drone=(-5, 2), riff=[            # Hijaz on A
        (0, -5), (2, -4), (4, -1), (6, 0), (8, 2), (10, 0), (12, -1), (14, -4),
        (16, -5), (20, -1), (22, -4), (24, -5), (28, -5),
        (32, 2), (34, 3), (36, 5), (38, 3), (40, 2), (42, 0), (44, -1), (46, 0),
        (48, -1), (50, -4), (52, -5), (56, -4), (58, -1), (60, -5)]),
    'bahrain': dict(seed=9, dum=(0, 10), tak=(6, 14), clap=(4, 12), drone=(0, 7), sea=True, riff=[  # Rast on D
        (0, 0), (4, 2), (6, 3.5), (8, 5), (12, 3.5), (14, 2),
        (16, 0), (20, 2), (24, 3.5), (26, 2), (28, 0),
        (32, 7), (36, 9), (38, 7), (40, 5), (44, 3.5), (46, 5),
        (48, 7), (52, 5), (54, 3.5), (56, 2), (60, 0)]),
    'qatar': dict(seed=13, dum=(0, 6, 8, 14), tak=(4, 12), clap=(4, 7, 12, 15), drone=(0, 7), riff=[  # Ajam on D
        (0, 0), (2, 4), (4, 7), (6, 9), (8, 7), (10, 4), (12, 7), (14, 9),
        (16, 12), (20, 11), (22, 9), (24, 7), (28, 7),
        (32, 5), (34, 7), (36, 9), (38, 7), (40, 5), (42, 4), (44, 2), (46, 4),
        (48, 2), (50, 0), (52, 2), (54, 4), (56, 2), (60, 0)]),
    'kuwait': dict(seed=17, dum=(0, 7, 10), tak=(4, 12, 14), clap=(4, 12), drone=(0, 7), riff=[      # Nahawand on D
        (0, 0), (2, 2), (4, 3), (6, 5), (8, 7), (12, 5), (14, 3),
        (16, 2), (18, 3), (20, 2), (22, 0), (24, -2), (28, 0),
        (32, 7), (34, 8), (36, 10), (38, 8), (40, 7), (42, 5), (44, 3), (46, 5),
        (48, 3), (50, 2), (52, 0), (54, 2), (56, -2), (60, 0)]),
    'oman': dict(seed=21, dum=(0, 3, 8, 11), tak=(6, 14), clap=(12,), drone=(0, 7), riff=[            # Kurd on D
        (0, 0), (2, 1), (4, 3), (6, 1), (8, 0), (12, -2), (14, 0),
        (16, 3), (18, 5), (20, 7), (22, 5), (24, 3), (28, 1),
        (32, 7), (34, 8), (36, 7), (38, 5), (40, 3), (42, 1), (44, 3), (46, 1),
        (48, 0), (50, 1), (52, 3), (54, 1), (56, 0), (60, 0)]),
}


def bed(total, voice, style, offset=0):
    """voice: (start, end) windows where someone speaks. offset: which bar of the riff to start on,
    so reels from the same country don't sound alike"""
    st = STYLES[style]
    random.seed(st['seed'] + offset)
    n = int(total * SR)
    L, R = [0.0] * n, [0.0] * n
    for b in range(math.ceil(total / BAR)):
        t0, rb = b * BAR, (b + offset) % 4
        for k in st['dum']: dum(L, R, t0 + k * S16, .9 if k == 0 else .6)
        for k in st['tak']: tak(L, R, t0 + k * S16)
        if b >= 1:                                   # the claps come in with the first phrase
            for k in st['clap']: clap(L, R, t0 + k * S16, pan=random.uniform(-.3, .3))
        for k in range(0, 16, 2): shaker(L, R, t0 + k * S16)
        for k, s in st['riff']:
            if k // 16 == rb:
                oud(L, R, t0 + (k % 16) * S16, s)
                if k % 8 == 0 and rb % 2:            # every other bar, a high answer an octave up
                    oud(L, R, t0 + (k % 16) * S16 + S16, s + 12, v=.12, pan=.3)
        if st.get('sea') and b % 2 == 0:
            swell(L, R, t0)
    drone(L, R, list(st['drone']), total)
    for i in range(n):                               # dip under the voices; fade in, and out over the last 2 s
        s, g = i / SR, 1.0
        for a, b in voice:
            if a - .15 <= s <= b + .35:
                g = min(g, 1 - .65 * max(0, min(1, (s - (a - .15)) / .15, ((b + .35) - s) / .35)))
        g *= min(1, s / .3, (total - s) / 2)
        L[i] *= g; R[i] *= g
    return L, R


def write(L, R, path, gain=.5):
    g = .9 / max(1e-9, max(map(abs, L)), max(map(abs, R))) * gain
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<hh', int(max(-1, min(1, l * g)) * 32767), int(max(-1, min(1, r * g)) * 32767))
                               for l, r in zip(L, R)))


# ---------- the reels ----------
def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def recipes():
    """every phrase reel: name -> (recipe, style, riff offset)"""
    out = {}
    for name, fn in engine.REELS.items():
        out[name] = (fn, 'qatar' if 'qatar' in name else 'bahrain')
    for name, fn in load(IG / 'saudi' / 'make_reel.py', 'saudi_reels').REELS.items():
        out[name] = (fn, 'saudi')
    for name, fn in load(IG / 'uae' / 'make_reel.py', 'uae_reels').REELS.items():
        out[name] = (fn, 'uae')
    for country in ('kuwait', 'qatar', 'oman'):
        for name, fn in load(IG / country / 'make_reel.py', f'{country}_reels').REELS.items():
            out[name] = (fn, country)
    count = {}
    for name, (fn, style) in out.items():
        count[style] = count.get(style, -1) + 1
        out[name] = (fn, style, count[style])
    return out


def timing(fn):
    """run a reel's recipe with the recording switched off: its length, folder and voice windows"""
    got = {}
    real = engine.build
    engine.build = lambda name, scenes, cues, out=engine.FEST: got.update(
        total=round(sum(s['len'] for s in scenes), 2), out=out,
        voice=[(st, st + engine.dur(f)) for f, st in cues])
    try:
        fn()
    finally:
        engine.build = real
    return got


def make(name, fn, style, offset):
    t = timing(fn)
    video = t['out'] / f'{name}.mp4'
    if not video.exists():
        return print('skip', name, '(no video)')
    L, R = bed(t['total'], t['voice'], style, offset)
    with tempfile.TemporaryDirectory() as tmp:
        wav = pathlib.Path(tmp) / 'music.wav'
        write(L, R, wav)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(video), '-i', str(wav), '-filter_complex',
                        '[1:a]volume=0.55[m];[0:a][m]amix=inputs=2:normalize=0:duration=first[a]',
                        '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
                        '-movflags', '+faststart', str(t['out'] / f'{name}-music.mp4')], check=True)
    print('wrote', f'{name}-music.mp4', f'({style}, {t["total"]}s)')


if __name__ == '__main__':
    R_ = recipes()
    for k in ([a for a in sys.argv[1:] if not a.startswith('--')] or R_):
        make(k, *R_[k])
