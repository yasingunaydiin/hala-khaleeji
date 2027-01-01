"""The reel's music, made in plain Python like ../tools/sfx.py (no samples, nothing licensed):
an oud-like melody in maqam Hijaz on D over a maqsum rhythm (dum tek - tek dum - tek -) on a darbuka and riq,
a low drone, and longer effects: a whoosh as the phone comes up, a riser into the end card and a hit that rings out.
Bars are 2.5 s (96 bpm, eighths of 0.3125 s) and start at 0.3, 2.8, 5.3, 7.8 and 10.3 s, where the reel's scenes change."""
import math, random, struct, wave, sys, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'tools'))
import sfx

SR = sfx.SR
random.seed(11)
E = .3125                       # an eighth
BARS = [.3, 2.8, 5.3, 7.8, 10.3]
# maqam Hijaz on D
N = dict(D3=146.83, A3=220.0, D=293.66, Eb=311.13, Fs=369.99, G=392.0, A=440.0, Bb=466.16, C=523.25, D5=587.33, D2=73.42, A2=110.0)


def add(L, R, j, l, r):
    if 0 <= j < len(L):
        L[j] += l; R[j] += r


def pluck(L, R, t, hz, v=.5, ring=1.6, decay=.55, bright=.45, pan=0.0):
    """an oud-like string (Karplus-Strong) that rings longer than sfx's"""
    n0, n = int(t * SR), max(2, round(SR / hz))
    line = [random.uniform(-1, 1) for _ in range(n)]
    prev, gl, gr = 0.0, math.sqrt((1 - pan) / 2) * 1.4, math.sqrt((1 + pan) / 2) * 1.4
    for i in range(int(ring * SR)):
        k = i % n; x = line[k]
        line[k] = .998 * (bright * x + (1 - bright) * prev); prev = x
        g = v * math.exp(-i / SR / decay)
        add(L, R, n0 + i, x * g * gl, x * g * gr)


def dum(L, R, t, v=.9):
    """the low darbuka stroke: a falling sine with a short thump"""
    n0, ph = int(t * SR), 0.0
    for i in range(int(.4 * SR)):
        s = i / SR
        ph += 2 * math.pi * (120 * (55 / 120) ** min(1, s / .12)) / SR
        g = v * (s / .004 if s < .004 else math.exp(-(s - .004) / .09))
        y = math.sin(ph) * g + (random.uniform(-1, 1) * v * .2 * (1 - s / .02) if s < .02 else 0)
        add(L, R, n0 + i, y, y)


def tek(L, R, t, v=.35, pan=.15):
    """the high darbuka stroke: a bright crack"""
    n0, ph, prev = int(t * SR), 0.0, 0.0
    for i in range(int(.09 * SR)):
        s = i / SR
        ph += 2 * math.pi * 820 / SR
        x = random.uniform(-1, 1); hp = x - prev; prev = x
        y = (hp * .7 + math.sin(ph) * .5) * v * math.exp(-s / .018)
        add(L, R, n0 + i, y * (1 - pan), y * (1 + pan))


def riq(L, R, t, v=.12, pan=-.3):
    """the riq's jingles: a short metallic shimmer"""
    n0, prev = int(t * SR), 0.0
    for i in range(int(.16 * SR)):
        s = i / SR
        x = random.uniform(-1, 1); hp = x - prev; prev = x
        y = hp * v * math.exp(-s / .05) * (1 + .5 * math.sin(2 * math.pi * 6200 * s))
        add(L, R, n0 + i, y * (1 - pan), y * (1 + pan))


def drone(L, R, t0, t1, hz, v=.07):
    """a soft held note with slow fades and a little beating, under everything"""
    for i in range(int(t0 * SR), min(len(L), int(t1 * SR))):
        s, d = i / SR - t0, t1 - t0
        g = v * min(1, s / 1.5) * min(1, (d - s) / 2)
        y = g * (math.sin(2 * math.pi * hz * s) + .5 * math.sin(2 * math.pi * hz * 2.003 * s) + .25 * math.sin(2 * math.pi * hz * 3.01 * s))
        L[i] += y * .9; R[i] += y


def riser(L, R, t, dur=1.1, v=.3):
    """noise that swells and brightens into the end card"""
    n0, lp = int(t * SR), 0.0
    for i in range(int(dur * SR)):
        k = i / (dur * SR)
        a = .02 + .5 * k * k
        lp += a * (random.uniform(-1, 1) - lp)
        y = lp * v * k ** 1.6 * 3
        add(L, R, n0 + i, y * (1 - k * .4), y * (.6 + k * .4))


def crash(L, R, t, v=.25, dur=2.4):
    """the hit on the end card: a wash of high noise that rings out"""
    n0, prev = int(t * SR), 0.0
    for i in range(int(dur * SR)):
        s = i / SR
        x = random.uniform(-1, 1); hp = x - prev; prev = x
        y = hp * v * math.exp(-s / .7)
        add(L, R, n0 + i, y * (.8 + .2 * math.sin(s * 3)), y * (.8 - .2 * math.sin(s * 3)))


# the melody, bar by bar: (eighth, note, eighths long)
MELODY = [
    [(0, 'A', 1), (1, 'G', 1), (2, 'Fs', 1), (3, 'Eb', 1), (4, 'D', 3)],
    [(0, 'D', 1), (1, 'Eb', 1), (2, 'Fs', 1), (3, 'G', 1), (4, 'A', 2), (6, 'Bb', 1), (7, 'A', 1)],
    [(0, 'G', 2), (2, 'Fs', 1), (3, 'G', 1), (4, 'A', 2), (6, 'Fs', 1), (7, 'Eb', 1)],
    [(0, 'D', 2), (2, 'Fs', 1), (3, 'A', 1), (4, 'D5', 1), (5, 'C', 1), (6, 'Bb', 1), (7, 'A', 1)],
]
MAQSUM = [(0, 'dum'), (1, 'tek'), (3, 'tek'), (4, 'dum'), (6, 'tek')]


def render(path, seconds):
    L, R = [0.0] * int(seconds * SR), [0.0] * int(seconds * SR)
    drone(L, R, .3, seconds, N['D2'], .06); drone(L, R, 2.8, seconds, N['A2'], .035)
    for b, t0 in enumerate(BARS[:4]):
        for e, kind in MAQSUM:
            (dum if kind == 'dum' else tek)(L, R, t0 + e * E)
        for e in range(8):                                   # riq on every eighth, a little louder on the beat
            if b > 0: riq(L, R, t0 + e * E, .14 if e % 2 == 0 else .08)
        if b > 1: tek(L, R, t0 + 7.5 * E, .2, -.2)            # a ghost note before the next bar
        for e, note, ln in MELODY[b]:
            pluck(L, R, t0 + e * E, N[note], .45, ring=ln * E + .9, decay=.35 + ln * .12, pan=.1)
            if ln >= 2: pluck(L, R, t0 + (e + 1) * E, N[note], .18, ring=.8, decay=.25, pan=-.2)   # oud tremolo
    # effects: whoosh as the phone comes up, ticks on new screens, riser into the end card
    sfx._swish(L, R, 2.5, 1.0, v=.3)
    sfx._tick(L, R, 5.3, v=.1, hz=1760); sfx._tick(L, R, 7.8, v=.1, hz=1760)
    riser(L, R, 9.2, 1.1)
    # the end card: a big dum, a crash, and the final chord strummed and left to ring
    t = BARS[4]
    dum(L, R, t, 1.0); crash(L, R, t)
    for i, note in enumerate(['D3', 'A3', 'D', 'Fs', 'A', 'D5']):
        pluck(L, R, t + i * .035, N[note], .4, ring=2.6, decay=.9, pan=-.4 + i * .16)
    pluck(L, R, t + 1.25, N['A'], .25, ring=1.4, decay=.5); pluck(L, R, t + 1.56, N['D5'], .3, ring=1.4, decay=.6)
    # fade out over the last second
    n = len(L)
    for i in range(n - SR, n):
        f = (n - i) / SR; L[i] *= f; R[i] *= f
    peak = max(1e-9, max(map(abs, L)), max(map(abs, R)))
    g = .85 / peak
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<hh', int(l * g * 32767), int(r * g * 32767)) for l, r in zip(L, R)))
