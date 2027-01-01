"""Three Kuwaiti-themed Instagram reels (1080 x 1920, 30 fps), voiced with the course's own Kuwaiti
recordings (public/audio/kw-m and kw-f): each phrase said by the man's, then the woman's voice.
The look: the flag (green, white and red stripes, the black trapezoid at the hoist) and the Kuwait
Towers on the Gulf. Built on ../tools/make_reel.py.
Run:  python3 make_reel.py [reel-name]   (needs Google Chrome, Node and ffmpeg)"""
import sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_reel import A, W, H, FEED, AUDIO, poly, reel, scene_intro, scene_outro, audio_id

GREEN, WHITE, RED, BLACK, SEA, GOLD = '#007a3d', '#ffffff', '#ce1126', '#111111', '#2a7f9e', '#f4c86a'


def flag(delay=.15, st=34):
    """the flag along the bottom: green, white and red stripes, the black trapezoid at the left"""
    y0 = H - st * 3
    stripes = ''.join(f'<rect x="0" y="{y0 + st * i}" width="{W}" height="{st}" fill="{c}"/>' for i, c in enumerate((GREEN, WHITE, RED)))
    trap = poly([(0, y0), (150, y0 + st), (150, y0 + st * 2), (0, H)], BLACK)
    return f'<g {A("up", delay, .5)}>{stripes}{trap}</g>'


def sphere(cx, cy, r, col, dot):
    """a tower's sphere, with the rings of little discs that cover the real ones"""
    out = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{col}"/>'
    for row, k in ((-.45, .78), (0, 1), (.45, .78)):
        n = int(9 * k)
        for i in range(n):
            x = cx - r * k * .8 + i * (r * k * 1.6) / max(n - 1, 1)
            out += f'<circle cx="{x:.1f}" cy="{cy + row * r:.1f}" r="{r * .07:.1f}" fill="{dot}"/>'
    return out


def towers(bg):
    """the intro's foot: the three Kuwait Towers above the sea"""
    k = .7 if FEED else 1
    base = H - 102                     # stands on the flag stripes
    out = f'<rect x="0" y="{base - 120 * k}" width="{W}" height="{120 * k + 2}" fill="{SEA}"/>'
    for i in range(10):                # little waves
        x = i * 120
        out += f'<path d="M{x},{base - 70 * k} q30,-18 60,0 t60,0" stroke="#ffffff" stroke-opacity=".35" stroke-width="6" fill="none"/>'
    # the main tower: a needle with a big sphere and a small one above it
    x1 = W * .42
    out += poly([(x1 - 16, base - 110 * k), (x1 + 16, base - 110 * k), (x1 + 4, base - 760 * k), (x1 - 4, base - 760 * k)], WHITE)
    out += sphere(x1, base - 430 * k, 120 * k, '#1f5f7a', '#9fd3e6') + sphere(x1, base - 600 * k, 62 * k, '#1f5f7a', '#9fd3e6')
    # the second: one sphere; the third: a plain needle
    x2 = W * .66
    out += poly([(x2 - 12, base - 110 * k), (x2 + 12, base - 110 * k), (x2 + 3, base - 640 * k), (x2 - 3, base - 640 * k)], WHITE)
    out += sphere(x2, base - 400 * k, 88 * k, '#1f5f7a', '#9fd3e6')
    x3 = W * .8
    out += poly([(x3 - 7, base - 110 * k), (x3 + 7, base - 110 * k), (x3 + 2, base - 430 * k), (x3 - 2, base - 430 * k)], WHITE)
    return f'<g {A("up", .5, .8)}>{out}</g>'


def intro(kick, ar, en, sub, bg=GREEN):
    s = scene_intro(kick, ar, en, sub, bg=bg)
    return dict(s, art=f'<rect width="{W}" height="{H}" fill="{bg}"/>' + towers(bg) + flag(.1), acc=GOLD, soft='#cfe8d8')


SLIDE = {
    'green': dict(bg=GREEN, ink=WHITE, acc=GOLD, soft='#cfe8d8'),
    'white': dict(bg=WHITE, ink=BLACK, acc=RED, soft='#4a4a4a'),
    'red': dict(bg=RED, ink=WHITE, acc='#ffd27a', soft='#ffd6d6'),
}

def look(name, p, size):
    return dict(p, **SLIDE[name], art=flag, size=size)


def outro(save):
    o = scene_outro(save, bg=GREEN, line='Learn the Arabic Kuwaitis speak.<br>Free to start.', shapes=False)
    return dict(o, acc=GOLD, soft='#cfe8d8', art=o['art'] + flag())


def kuwaiti(phrases):
    """the Kuwaiti man's and woman's recording of each phrase"""
    return [tuple(AUDIO / v / f'{audio_id(p["ar"])}.m4a' for v in ('kw-m', 'kw-f')) for p in phrases]


EVERYDAY = [
    look('green', dict(ar='شلونك؟', tr='shlonak?', en='How are you?', tip='To a woman: shlonich?'), 210),
    look('white', dict(ar='وايد', tr='waayid', en='Very / a lot', tip='waayid zain: “really good”'), 230),
    look('red', dict(ar='ماكو مشكلة', tr='maaku mushkila', en='No problem', tip='maaku: the Kuwaiti “there isn’t”'), 135),
]

CAFE = [
    look('green', dict(ar='شتشرب؟', tr='sh-tishrab?', en='What will<br>you drink?', tip='What a host asks first'), 200),
    look('white', dict(ar='تبي چاي؟', tr='tabi chaay?', en='Want some tea?', tip='Kuwaitis say “chaay”, with ch'), 190),
    look('red', dict(ar='أبي كرك واحد', tr='abi karak waaḥid', en='One karak,<br>please', tip='abi: “I want”, the most useful word'), 140),
]

CATCHUP = [
    look('green', dict(ar='شنو الجديد؟', tr='shino il-jideed?', en='What’s new?', tip='shino: the Kuwaiti “what?”'), 160),
    look('white', dict(ar='ماكو شي جديد', tr='maaku shay jideed', en='Nothing new', tip='The easy answer'), 140),
    look('red', dict(ar='صج؟', tr='ṣij?', en='Really?', tip='Say it with wide eyes'), 230),
]

REELS = {
    'reel-kuwait-1-everyday': lambda: reel(
        'reel-kuwait-1-everyday', intro('Kuwait City · Kuwait', 'الكويت', '3 words<br>you’ll hear daily', 'in Kuwaiti Arabic'),
        EVERYDAY, '', voiced=True, clips=kuwaiti(EVERYDAY), out=HERE, outro=outro('Which one do you say most? 👇')),
    'reel-kuwait-2-cafe': lambda: reel(
        'reel-kuwait-2-cafe', intro('At the café', 'قهوة', 'Ordering<br>tea & karak', 'in Kuwaiti Arabic', bg=RED),
        CAFE, '', voiced=True, clips=kuwaiti(CAFE), out=HERE, outro=outro('Tag your karak buddy ☕')),
    'reel-kuwait-3-catching-up': lambda: reel(
        'reel-kuwait-3-catching-up', intro('Small talk in Kuwait', 'سوالف', 'Catching up<br>with a friend', 'in Kuwaiti Arabic', bg=BLACK),
        CATCHUP, '', voiced=True, clips=kuwaiti(CATCHUP), out=HERE, outro=outro('Send this to a friend in Kuwait')),
}

if __name__ == '__main__':
    for k in ([a for a in sys.argv[1:] if not a.startswith('--')] or REELS):
        REELS[k]()
