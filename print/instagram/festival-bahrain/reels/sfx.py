"""Sound effects for the reels, made the same way as the app's own (src/core/sfx.js), in plain Python:
  swish  - soft noise through a sweeping band filter, panned left to right (a slide coming in)
  knock  - a short low wooden knock (a shape popping in, the gate landing)
  string - a plucked oud-like string, Karplus-Strong (a phrase appearing, the ending)
  tick   - a quiet high pluck (a line of text sliding up)
render(events, seconds, path) writes a 48 kHz stereo WAV with every event mixed in."""
import math, random, struct, wave

SR = 48000
random.seed(7)


def _swish(L, R, t, dur, v=.35):
    n0, n = int(t * SR), int(dur * SR)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(n):
        k = i / n
        f = 700 * (2600 / 700) ** (k / .55) if k < .55 else 2600 * (1200 / 2600) ** ((k - .55) / .45)
        w0 = 2 * math.pi * f / SR; al = math.sin(w0) / (2 * 1.4); a0 = 1 + al
        b0, b2, a1, a2 = al / a0, -al / a0, -2 * math.cos(w0) / a0, (1 - al) / a0
        x = random.uniform(-1, 1)
        y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, x, y1, y
        g = v * (min(1, k / .25) if k < .7 else max(0, (1 - k) / .3))
        p = -.8 + 1.6 * k
        j = n0 + i
        if j < len(L):
            L[j] += y * g * math.sqrt((1 - p) / 2) * 1.4; R[j] += y * g * math.sqrt((1 + p) / 2) * 1.4


def _knock(L, R, t, v=.6, f0=190, f1=70):
    n0, ph = int(t * SR), 0.0
    for i in range(int(.18 * SR)):
        s = i / SR
        f = f0 * (f1 / f0) ** min(1, s / .09)
        ph += 2 * math.pi * f / SR
        g = v * (s / .006 if s < .006 else math.exp(-(s - .006) / .03))
        y = math.sin(ph) * g
        if s < .04:
            y += random.uniform(-1, 1) * v * .25 * (1 - s / .04)
        j = n0 + i
        if j < len(L):
            L[j] += y; R[j] += y


def _string(L, R, t, hz, v=.6, damp=.996, bright=.5, pan=0.0):
    n0, n = int(t * SR), round(SR / hz)
    line = [random.uniform(-1, 1) for _ in range(n)]
    prev, gl, gr = 0.0, math.sqrt((1 - pan) / 2) * 1.4, math.sqrt((1 + pan) / 2) * 1.4
    length = int(1.2 * SR)
    for i in range(length):
        k = i % n; x = line[k]
        line[k] = damp * (bright * x + (1 - bright) * prev); prev = x
        g = v * math.exp(-i / SR / .32)
        j = n0 + i
        if j < len(L):
            L[j] += x * g * gl; R[j] += x * g * gr


def _tick(L, R, t, v=.12, hz=1568):
    n0, ph = int(t * SR), 0.0
    for i in range(int(.12 * SR)):
        s = i / SR
        ph += 2 * math.pi * hz / SR
        y = (2 / math.pi) * math.asin(math.sin(ph)) * v * (s / .004 if s < .004 else math.exp(-(s - .004) / .025))
        j = n0 + i
        if j < len(L):
            L[j] += y; R[j] += y


FX = {'swish': _swish, 'knock': _knock, 'string': _string, 'tick': _tick}


def render(events, seconds, path, gain=.5):
    """events: (time, kind, kwargs)"""
    L, R = [0.0] * int(seconds * SR), [0.0] * int(seconds * SR)
    for t, kind, kw in events:
        FX[kind](L, R, t, **kw)
    peak = max(1e-9, max(map(abs, L)), max(map(abs, R)))
    g = gain * min(1, .9 / peak / gain)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<hh', int(max(-1, min(1, l * g)) * 32767), int(max(-1, min(1, r * g)) * 32767))
                               for l, r in zip(L, R)))
