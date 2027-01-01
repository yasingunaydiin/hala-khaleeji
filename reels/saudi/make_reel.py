"""Three Saudi-themed Instagram reels (1080 x 1920, 30 fps), voiced with the course's own Najdi
recordings (public/audio/sa-m and sa-f): each phrase said by the man's, then the woman's voice.
The look: the flag's green and white, and the stepped battlements, triangle windows and palms of
Najdi mud-brick buildings (Diriyah, old Riyadh). Built on ../tools/make_reel.py.
Run:  python3 make_reel.py [reel-name]   (needs Google Chrome, Node and ffmpeg)"""
import math, sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
import make_reel as mr
from make_reel import A, W, H, FEED, AUDIO, poly, reel, scene_intro, scene_outro, audio_id

GREEN, DEEP, WHITE, SAND, MUD, GOLD = '#006c35', '#00502a', '#ffffff', '#f3e6cc', '#c48a52', '#f4c86a'


def najdi(y, flip, fill, delay, s=120, h=90, hole=None):
    """a row of Najdi battlements: stepped merlons, each with a small triangle cut in it; slides in from its edge"""
    d = 1 if not flip else -1          # merlons point down from the top edge, or up from the bottom one
    e = y
    out = ''
    for i in range(-1, W // s + 2):
        x, st = i * s, s / 8
        pts = [(x + st, e), (x + st, e + d * h * .45), (x + 2 * st, e + d * h * .45), (x + 2 * st, e + d * h * .75),
               (x + 3 * st, e + d * h * .75), (x + 4 * st, e + d * h), (x + 5 * st, e + d * h * .75), (x + 6 * st, e + d * h * .75),
               (x + 6 * st, e + d * h * .45), (x + 7 * st, e + d * h * .45), (x + 7 * st, e)]
        out += poly(pts, fill)
        if hole:
            out += poly([(x + 3.4 * st, e + d * h * .22), (x + 4.6 * st, e + d * h * .22), (x + 4 * st, e + d * h * .5)][::d], hole)
    return f'<g {A("down" if not flip else "up", delay, .5)}>{out}</g>'


def frame(fill, hole, delay=.15, band=70):
    """a solid strip with battlements along the top of the slide and again at the bottom"""
    top = f'<rect x="0" y="0" width="{W}" height="{band}" fill="{fill}"/>'
    bot = f'<rect x="0" y="{H - band}" width="{W}" height="{band}" fill="{fill}"/>'
    return (f'<g {A("down", delay, .5)}>{top}</g>' + najdi(band - 1, False, fill, delay, hole=hole)
            + f'<g {A("up", delay, .5)}>{bot}</g>' + najdi(H - band + 1, True, fill, delay, hole=hole))


def palm(x, y, k, col):
    """a date palm: a gently curved trunk and eight fronds"""
    t = (f'<path d="M{x - 14 * k},{y} Q{x - 30 * k},{y - 200 * k} {x - 6 * k},{y - 380 * k} L{x + 10 * k},{y - 380 * k} '
         f'Q{x - 10 * k},{y - 200 * k} {x + 14 * k},{y} Z" fill="{col}"/>')
    cx, cy = x + 2 * k, y - 380 * k
    for ang, ln in ((-170, 190), (-140, 210), (-110, 170), (-70, 170), (-40, 210), (-10, 190), (-155, 150), (-25, 150)):
        a = math.radians(ang)
        ex, ey = cx + math.cos(a) * ln * k, cy + math.sin(a) * ln * k + 70 * k
        mx, my = cx + math.cos(a) * ln * .5 * k, cy + math.sin(a) * ln * .5 * k - 30 * k
        t += f'<path d="M{cx},{cy} Q{mx},{my} {ex},{ey}" stroke="{col}" stroke-width="{22 * k}" stroke-linecap="round" fill="none"/>'
    return t


def wall(bg):
    """the intro's foot: a mud-brick wall with battlements and triangle windows, two palms behind it"""
    k = .7 if FEED else 1
    top = H - 330 * k
    out = palm(W * .2, top + 40, 1.05 * k, DEEP) + palm(W * .82, top + 40, .9 * k, DEEP)
    out += f'<rect x="0" y="{top}" width="{W}" height="{H - top}" fill="{MUD}"/>'
    out += najdi(top + 1, True, MUD, 0, hole=bg)
    for i in range(7):                 # a row of triangle windows, and a door in the middle
        x = 80 + i * 155
        if i == 3:
            out += f'<path d="M{x - 55},{H} V{top + 120 * k} Q{x},{top + 60 * k} {x + 55},{top + 120 * k} V{H} Z" fill="{DEEP}"/>'
            continue
        for j, dy in enumerate((110, 200)):
            out += poly([(x - 22, top + dy * k), (x + 22, top + dy * k), (x, top + (dy + 38) * k)], '#7a4a22')
    return f'<g {A("up", .5, .8)}>{out}</g>'


def intro(kick, ar, en, sub, bg=GREEN):
    s = scene_intro(kick, ar, en, sub, bg=bg)
    art = (f'<rect width="{W}" height="{H}" fill="{bg}"/>'
           f'<g {A("down", .1, .5)}><rect x="0" y="0" width="{W}" height="70" fill="{WHITE}"/></g>'
           + najdi(69, False, WHITE, .1, hole=bg) + wall(bg))
    return dict(s, art=art, acc=GOLD, soft='#cfe7d8')


def green(p, **kw):
    return dict(p, bg=GREEN, ink=WHITE, acc=GOLD, soft='#cfe7d8', art=lambda: frame(WHITE, GREEN), **kw)


def sand(p, **kw):
    return dict(p, bg=SAND, ink=GREEN, acc='#a0612b', soft='#4d5a3f', art=lambda: frame(MUD, SAND), **kw)


def outro(save):
    o = scene_outro(save, bg=GREEN, line='Learn the Arabic Saudis speak.<br>Free to start.', shapes=False)
    return dict(o, acc=GOLD, soft='#cfe7d8', art=o['art'] + frame(WHITE, GREEN))


def saudi(phrases):
    """the Saudi man's and woman's recording of each phrase"""
    return [tuple(AUDIO / v / f'{audio_id(p["ar"])}.m4a' for v in ('sa-m', 'sa-f')) for p in phrases]


EVERYDAY = [
    green(dict(ar='وش؟', tr='wesh?', en='What?', tip='The Najdi “what?”: wesh ismak? “what’s your name?”'), size=230),
    sand(dict(ar='مرة', tr='marra', en='Very', tip='marra ḥilu: “really nice”'), size=230),
    green(dict(ar='إيه', tr='eeh', en='Yes', tip='Say it with a nod'), size=230),
]

TABLE = [
    green(dict(ar='وش تشرب؟', tr='wesh tishrab?', en='What will<br>you drink?', tip='What a host asks first'), size=170),
    sand(dict(ar='تبي شاي؟', tr='tabi shaay?', en='Want some tea?', tip='Saudis say “shaay”, not “chaay”'), size=170),
    green(dict(ar='كبسة', tr='kabsa', en='Kabsa', tip='Spiced rice and meat, the national dish'), size=230),
]

TAXI = [
    green(dict(ar='على طول', tr='ʿala ṭool', en='Straight ahead', tip='Point and say it twice if you need to'), size=190),
    sand(dict(ar='وقف هنا', tr='wagif hina', en='Stop here', tip='In Najdi, ق sounds like “g”: wagif'), size=190),
    green(dict(ar='نزلني هنا', tr='nazzilni hina', en='Drop me off here', tip='Then: shukran waajid! “thanks a lot!”'), size=170),
]

REELS = {
    'reel-saudi-1-everyday': lambda: reel(
        'reel-saudi-1-everyday', intro('Riyadh · Saudi Arabia', 'السعودية', '3 words<br>you’ll hear daily', 'in Saudi Arabic'),
        EVERYDAY, '', voiced=True, clips=saudi(EVERYDAY), out=HERE, outro=outro('Which one do you say most? 👇')),
    'reel-saudi-2-table': lambda: reel(
        'reel-saudi-2-table', intro('Saudi hospitality', 'حياك', 'At the table', 'in Saudi Arabic'),
        TABLE, '', voiced=True, clips=saudi(TABLE), out=HERE, outro=outro('Send this to a friend in Saudi')),
    'reel-saudi-3-taxi': lambda: reel(
        'reel-saudi-3-taxi', intro('Getting around Riyadh', 'الرياض', '3 phrases<br>for the taxi', 'in Saudi Arabic'),
        TAXI, '', voiced=True, clips=saudi(TAXI), out=HERE, outro=outro('Save this for your next ride in Riyadh')),
}

if __name__ == '__main__':
    for k in ([a for a in sys.argv[1:] if not a.startswith('--')] or REELS):
        REELS[k]()
