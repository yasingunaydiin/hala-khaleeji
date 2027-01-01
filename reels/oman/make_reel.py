"""Three Omani-themed Instagram reels (1080 x 1920, 30 fps), voiced with the course's own Omani
recordings (public/audio/om-m and om-f): each phrase said by the man's, then the woman's voice.
The look: the flag (a red bar at the hoist, white, red and green stripes) and the round tower and
battlements of an Omani fort, like Nizwa's. Built on ../tools/make_reel.py.
Run:  python3 make_reel.py [reel-name]   (needs Google Chrome, Node and ffmpeg)"""
import sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_reel import A, W, H, FEED, AUDIO, poly, reel, scene_intro, scene_outro, audio_id

RED, WHITE, GREEN, STONE, DARK, GOLD = '#db161b', '#ffffff', '#008000', '#d8b98a', '#6b4a2a', '#f4c86a'


def flag(delay=.15, bar=64, st=34):
    """the flag's red bar down the left edge, and its white, red and green stripes along the bottom"""
    stripes = ''.join(f'<rect x="0" y="{H - st * (3 - i)}" width="{W}" height="{st}" fill="{c}"/>'
                      for i, c in enumerate((WHITE, RED, GREEN)))
    return (f'<g {A("up", delay, .5)}>{stripes}</g>'
            f'<g {A("down", delay + .05, .5)}><rect x="0" y="0" width="{bar}" height="{H}" fill="{RED}"/></g>')


def merlons(x0, x1, y, col, w=34, h=40, gap=22):
    """rounded battlements along a wall top"""
    out, x = '', x0
    while x + w <= x1:
        out += f'<rect x="{x}" y="{y - h}" width="{w}" height="{h + 2}" rx="{w / 2}" fill="{col}"/>'
        x += w + gap
    return out


def fort():
    """the intro's foot: a fort wall with a gate and a wide round tower"""
    k = .7 if FEED else 1
    base = H - 102                     # stands on the flag stripes
    wall = base - 230 * k
    out = f'<rect x="0" y="{wall}" width="{W}" height="{230 * k + 2}" fill="{STONE}"/>' + merlons(80, W, wall, STONE)
    tx, tw, tt = W * .62, 330 * k, base - 520 * k     # the round tower
    out += f'<rect x="{tx - tw / 2}" y="{tt}" width="{tw}" height="{base - tt}" fill="{STONE}"/>'
    out += f'<ellipse cx="{tx}" cy="{tt}" rx="{tw / 2}" ry="18" fill="{STONE}"/>'
    out += merlons(tx - tw / 2 + 8, tx + tw / 2, tt, STONE)
    for dx in (-.25, 0, .25):          # slit windows
        out += f'<rect x="{tx + dx * tw - 9}" y="{tt + 90 * k}" width="18" height="70" rx="9" fill="{DARK}"/>'
    gx = W * .25                       # the gate
    out += f'<path d="M{gx - 60},{base} V{base - 120 * k} Q{gx},{base - 190 * k} {gx + 60},{base - 120 * k} V{base} Z" fill="{DARK}"/>'
    return f'<g {A("up", .5, .8)}>{out}</g>'


def intro(kick, ar, en, sub, bg=RED):
    s = scene_intro(kick, ar, en, sub, bg=bg)
    return dict(s, art=f'<rect width="{W}" height="{H}" fill="{bg}"/>' + fort() + flag(.1), acc=GOLD, soft='#ffd6d6')


SLIDE = {
    'red': dict(bg=RED, ink=WHITE, acc=GOLD, soft='#ffd6d6'),
    'white': dict(bg=WHITE, ink=RED, acc=GREEN, soft='#4a4a4a'),
    'green': dict(bg=GREEN, ink=WHITE, acc=GOLD, soft='#cfe8d8'),
}

def look(name, p, size):
    return dict(p, **SLIDE[name], art=flag, size=size)


def outro(save):
    o = scene_outro(save, bg=GREEN, line='Learn the Arabic Omanis speak.<br>Free to start.', shapes=False)
    return dict(o, acc=GOLD, soft='#cfe8d8', art=o['art'] + flag())


def omani(phrases):
    """the Omani man's and woman's recording of each phrase"""
    return [tuple(AUDIO / v / f'{audio_id(p["ar"])}.m4a' for v in ('om-m', 'om-f')) for p in phrases]


EVERYDAY = [
    look('red', dict(ar='مو؟', tr='mu?', en='What?', tip='The Omani “what?”: mu ismak? “what’s your name?”'), 230),
    look('white', dict(ar='باغي', tr='baaghi', en='I want', tip='A woman says baaya'), 230),
    look('green', dict(ar='واجد', tr='waagid', en='Very / a lot', tip='waagid zain: “really good”'), 230),
]

TABLE = [
    look('red', dict(ar='مو تشرب؟', tr='mu tishrab?', en='What will<br>you drink?', tip='What a host asks first'), 180),
    look('white', dict(ar='باغي شاي؟', tr='baaghi shaay?', en='Want some tea?', tip='Omanis say “shaay”'), 170),
    look('green', dict(ar='شوا', tr='shuwa', en='Shuwa', tip='Oman’s Eid feast, slow-cooked underground'), 230),
]

CATCHUP = [
    look('red', dict(ar='كيف حالك؟', tr='kaif ḥaalak?', en='How are you?', tip='To a woman: kaif ḥaalish?'), 170),
    look('white', dict(ar='مو أخبارك؟', tr='mu akhbaarak?', en='What’s new?', tip='Literally “what’s your news?”'), 160),
    look('green', dict(ar='ما شي جديد', tr='ma shay jideed', en='Nothing new', tip='shay: the Omani “there is”'), 145),
]

REELS = {
    'reel-oman-1-everyday': lambda: reel(
        'reel-oman-1-everyday', intro('Muscat · Oman', 'عُمان', '3 words<br>you’ll hear daily', 'in Omani Arabic'),
        EVERYDAY, '', voiced=True, clips=omani(EVERYDAY), out=HERE, outro=outro('Which one do you say most? 👇')),
    'reel-oman-2-table': lambda: reel(
        'reel-oman-2-table', intro('Omani hospitality', 'حياك', 'At the table', 'in Omani Arabic', bg=GREEN),
        TABLE, '', voiced=True, clips=omani(TABLE), out=HERE, outro=outro('Send this to a friend in Oman')),
    'reel-oman-3-catching-up': lambda: reel(
        'reel-oman-3-catching-up', intro('Small talk in Oman', 'سوالف', 'Catching up<br>with a friend', 'in Omani Arabic'),
        CATCHUP, '', voiced=True, clips=omani(CATCHUP), out=HERE, outro=outro('Send this to a friend in Muscat')),
}

if __name__ == '__main__':
    for k in ([a for a in sys.argv[1:] if not a.startswith('--')] or REELS):
        REELS[k]()
