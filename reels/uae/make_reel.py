"""Three Emirati-themed Instagram reels (1080 x 1920, 30 fps), voiced with the course's own Emirati
recordings (public/audio/ae-m and ae-f): each phrase said by the man's, then the woman's voice.
The look: the flag (a red bar at the side, green, white and black stripes) and the wind towers
(barjeel) of old Dubai. Built on ../tools/make_reel.py.
Run:  python3 make_reel.py [reel-name]   (needs Google Chrome, Node and ffmpeg)"""
import sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_reel import A, W, H, FEED, AUDIO, poly, reel, scene_intro, scene_outro, audio_id

RED, GREEN, WHITE, BLACK, STONE, GOLD = '#ce1126', '#00843d', '#ffffff', '#111111', '#e6d3ad', '#f4c86a'


def flag(delay=.15, bar=64, st=34):
    """the flag's red bar down the left edge, and its green, white and black stripes along the bottom"""
    stripes = ''.join(f'<rect x="0" y="{H - st * (3 - i)}" width="{W}" height="{st}" fill="{c}"/>'
                      for i, c in enumerate((GREEN, WHITE, BLACK)))
    return (f'<g {A("up", delay, .5)}>{stripes}</g>'
            f'<g {A("down", delay + .05, .5)}><rect x="0" y="0" width="{bar}" height="{H}" fill="{RED}"/></g>')


def tower(x, base, w, h, col, dark):
    """a wind tower: a plain shaft, a crown of tall slots, a jutting ledge and a little parapet"""
    top = base - h
    out = f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{h}" fill="{col}"/>'
    out += f'<rect x="{x - w / 2 - 10}" y="{top + h * .42}" width="{w + 20}" height="14" fill="{col}"/>'
    sw = w / 7
    for i in range(3):
        out += f'<rect x="{x - w / 2 + sw * (1 + 2 * i)}" y="{top + 24}" width="{sw}" height="{h * .36}" fill="{dark}"/>'
    for i in range(4):
        cx = x - w / 2 + w * (i + .5) / 4
        out += poly([(cx - 10, top), (cx + 10, top), (cx, top - 20)], col)
    out += f'<rect x="{x - w / 2 - 6}" y="{top - 4}" width="{w + 12}" height="10" fill="{col}"/>'
    return out


def old_town(bg):
    """the intro's foot: coral-stone houses with two wind towers rising out of them"""
    k = .7 if FEED else 1
    base = H - 102                      # stands on the flag stripes
    out = tower(W * .3, base - 200 * k, 170 * k, 300 * k, STONE, '#4a3a26')
    out += tower(W * .74, base - 200 * k, 140 * k, 230 * k, STONE, '#4a3a26')
    out += f'<rect x="0" y="{base - 230 * k}" width="{W}" height="{230 * k + 2}" fill="{STONE}"/>'
    for i in range(6):                  # little square windows, and a door
        x = 120 + i * 170
        if i == 2:
            out += f'<path d="M{x - 40},{base} V{base - 120 * k} Q{x},{base - 170 * k} {x + 40},{base - 120 * k} V{base} Z" fill="#6b4a2a"/>'
        else:
            out += f'<rect x="{x - 26}" y="{base - 160 * k}" width="52" height="60" fill="#6b4a2a"/>'
    return f'<g {A("up", .5, .8)}>{out}</g>'


def intro(kick, ar, en, sub, bg=GREEN):
    s = scene_intro(kick, ar, en, sub, bg=bg)
    return dict(s, art=f'<rect width="{W}" height="{H}" fill="{bg}"/>' + old_town(bg) + flag(.1),
                acc=GOLD, soft='#cfe8d8')


SLIDE = {
    'green': dict(bg=GREEN, ink=WHITE, acc=GOLD, soft='#cfe8d8'),
    'white': dict(bg=WHITE, ink=BLACK, acc=RED, soft='#4a4a4a'),
    'black': dict(bg=BLACK, ink=WHITE, acc='#ff6b76', soft='#c9c9c9'),
}

def look(name, p, size):
    return dict(p, **SLIDE[name], art=flag, size=size)


def outro(save):
    o = scene_outro(save, bg=BLACK, line='Learn the Arabic Emiratis speak.<br>Free to start.', shapes=False)
    return dict(o, acc='#ff6b76', soft='#c9c9c9', art=o['art'] + flag())


def emirati(phrases):
    """the Emirati man's and woman's recording of each phrase"""
    return [tuple(AUDIO / v / f'{audio_id(p["ar"])}.m4a' for v in ('ae-m', 'ae-f')) for p in phrases]


EVERYDAY = [
    look('green', dict(ar='شحالك؟', tr='shḥaalak?', en='How are you?', tip='The Emirati greeting: to a woman, shḥaalich?'), 200),
    look('white', dict(ar='هيه', tr='hee', en='Yes', tip='Short, and you’ll hear it all day'), 230),
    look('black', dict(ar='مب مشكلة', tr='mub mushkila', en='No problem', tip='mub: the Emirati “not”'), 180),
]

KARAK = [
    look('green', dict(ar='شو تشرب؟', tr='shu tishrab?', en='What will<br>you drink?', tip='shu: the Emirati “what?”'), 180),
    look('white', dict(ar='أبا كرك واحد', tr='aba karak waaḥid', en='One karak,<br>please', tip='Karak: sweet spiced tea with milk'), 128),
    look('black', dict(ar='أبا قهوة', tr='aba gahwa', en='I’d like coffee', tip='aba: “I want”, the most useful Emirati word'), 180),
]

CATCHUP = [
    look('green', dict(ar='شو أخبارك؟', tr='shu akhbaarak?', en='What’s new?', tip='Literally “what’s your news?”'), 145),
    look('white', dict(ar='ما في شي جديد', tr='ma fee shay jideed', en='Nothing new', tip='The easy answer'), 128),
    look('black', dict(ar='صدق؟', tr='ṣidg?', en='Really?', tip='Say it with wide eyes'), 230),
]

REELS = {
    'reel-uae-1-everyday': lambda: reel(
        'reel-uae-1-everyday', intro('Dubai · Abu Dhabi', 'الإمارات', '3 words<br>you’ll hear daily', 'in Emirati Arabic'),
        EVERYDAY, '', voiced=True, clips=emirati(EVERYDAY), out=HERE, outro=outro('Which one do you say most? 👇')),
    'reel-uae-2-karak': lambda: reel(
        'reel-uae-2-karak', intro('At the karak stand', 'كرك', 'Ordering<br>tea & coffee', 'in Emirati Arabic', bg=RED),
        KARAK, '', voiced=True, clips=emirati(KARAK), out=HERE, outro=outro('Tag your karak buddy ☕')),
    'reel-uae-3-catching-up': lambda: reel(
        'reel-uae-3-catching-up', intro('Small talk in the UAE', 'سوالف', 'Catching up<br>with a friend', 'in Emirati Arabic', bg=BLACK),
        CATCHUP, '', voiced=True, clips=emirati(CATCHUP), out=HERE, outro=outro('Send this to a friend in the UAE')),
}

if __name__ == '__main__':
    for k in ([a for a in sys.argv[1:] if not a.startswith('--')] or REELS):
        REELS[k]()
