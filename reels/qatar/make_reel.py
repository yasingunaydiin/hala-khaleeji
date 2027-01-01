"""Three Qatari-themed Instagram reels (1080 x 1920, 30 fps), voiced with the course's own Qatari
recordings (public/audio/qa-m and qa-f): each phrase said by the man's, then the woman's voice.
The look: the flag's maroon and its nine white points, and dhows on the water off Doha's corniche.
(The National Day reel is in ../tools/make_reel.py.) Built on ../tools/make_reel.py.
Run:  python3 make_reel.py [reel-name]   (needs Google Chrome, Node and ffmpeg)"""
import sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
import make_posts as mp
from make_reel import A, W, H, FEED, AUDIO, serr, reel, scene_intro, scene_outro, audio_id

MAROON, WHITE, SAND, SEA, GOLD, ROSE = '#8a1538', '#ffffff', '#f3e6d4', '#1f6f8b', '#f4c86a', '#f3c6d3'


def flag(delay=.15):
    """the flag's white band with nine points, along the top"""
    return serr(0, False, WHITE, delay, h=70, teeth=70)


def corniche():
    """the intro's foot: a dhow on the water"""
    k = .8 if FEED else 1.2
    return f'<g {A("up", .5, .8)}>{mp.dhow(W / 2, H - 330, k, "#5a0e25", SAND)}{mp.waves(H - 300, SEA, n=8, amp=26)}</g>'


def intro(kick, ar, en, sub, bg=MAROON):
    s = scene_intro(kick, ar, en, sub, bg=bg)
    return dict(s, art=f'<rect width="{W}" height="{H}" fill="{bg}"/>' + flag(.1) + corniche(), acc=GOLD, soft=ROSE)


SLIDE = {
    'maroon': dict(bg=MAROON, ink=WHITE, acc=GOLD, soft=ROSE),
    'white': dict(bg=WHITE, ink=MAROON, acc='#b3405e', soft='#6b3442'),
    'sand': dict(bg=SAND, ink=MAROON, acc='#b3405e', soft='#6b3442'),
}

def look(name, p, size):
    art = (lambda: serr(0, False, MAROON, .15, h=70, teeth=70)) if name != 'maroon' else flag
    return dict(p, **SLIDE[name], art=art, size=size)


def outro(save):
    o = scene_outro(save, bg=MAROON, line='Learn the Arabic Qataris speak.<br>Free to start.', shapes=False)
    return dict(o, acc=GOLD, soft=ROSE, art=o['art'] + flag())


def qatari(phrases):
    """the Qatari man's and woman's recording of each phrase"""
    return [tuple(AUDIO / v / f'{audio_id(p["ar"])}.m4a' for v in ('qa-m', 'qa-f')) for p in phrases]


EVERYDAY = [
    look('maroon', dict(ar='هيه', tr='hee', en='Yes', tip='Short, and you’ll hear it all day'), 230),
    look('white', dict(ar='واجد', tr='waajid', en='Very / a lot', tip='waajid zain: “really good”'), 230),
    look('sand', dict(ar='ما في مشكلة', tr='ma fee mushkila', en='No problem', tip='The answer to almost everything'), 135),
]

TABLE = [
    look('maroon', dict(ar='شتشرب؟', tr='sh-tishrab?', en='What will<br>you drink?', tip='What a host asks first'), 200),
    look('white', dict(ar='أبي كرك واحد', tr='abi karak waaḥid', en='One karak,<br>please', tip='Karak: sweet spiced tea with milk'), 140),
    look('sand', dict(ar='شكراً واجد', tr='shukran waajid', en='Thanks a lot', tip='waajid: the Qatari “very”'), 150),
]

SUMMER = [
    look('maroon', dict(ar='حر واجد!', tr='ḥarr waajid!', en='It’s so hot!', tip='You’ll say it from May to October'), 190),
    look('white', dict(ar='الرطوبة واجد', tr='ir-ruṭooba waajid', en='It’s so humid', tip='Doha by the sea: hot and humid'), 135),
    look('sand', dict(ar='الصيف هني واجد حار', tr='iṣ-ṣaif hni waajid ḥaarr', en='Summer here<br>is really hot', tip='hni: “here”'), 88),
]

REELS = {
    'reel-qatar-1-everyday': lambda: reel(
        'reel-qatar-1-everyday', intro('Doha · Qatar', 'قطر', '3 words<br>you’ll hear daily', 'in Qatari Arabic'),
        EVERYDAY, '', voiced=True, clips=qatari(EVERYDAY), out=HERE, outro=outro('Which one do you say most? 👇')),
    'reel-qatar-2-table': lambda: reel(
        'reel-qatar-2-table', intro('Qatari hospitality', 'حياك', 'At the table', 'in Qatari Arabic'),
        TABLE, '', voiced=True, clips=qatari(TABLE), out=HERE, outro=outro('Send this to a friend in Qatar')),
    'reel-qatar-3-summer': lambda: reel(
        'reel-qatar-3-summer', intro('Summer in Doha', 'الصيف', 'Talking<br>about the heat', 'in Qatari Arabic'),
        SUMMER, '', voiced=True, clips=qatari(SUMMER), out=HERE, outro=outro('Save this for the next heatwave 🥵')),
}

if __name__ == '__main__':
    for k in ([a for a in sys.argv[1:] if not a.startswith('--')] or REELS):
        REELS[k]()
