"""Reels in Hala's own look: the sadu loom of the app, not the festival style of make_reel.py.
Woven bands made of the app's own motifs (src/data/art.js MOT and the sadu stripe), a rug that weaves itself
with fringe, slides that weave across left to right like the loom, and the app's fonts (Readex Pro,
Noto Naskh Arabic). Timing, voices, recording and sound effects come from make_reel.py.
Run:  python3 sadu_reel.py                     -> every reel here
      python3 sadu_reel.py reel-2-catching-up  -> one of them
Writes <name>.mp4 next to make_reel.py's, replacing the festival version of the same reel."""
import json, math, subprocess, sys
from urllib.parse import quote
import make_reel as mr
import make_posts as mp
from make_reel import A, H, HERE, W, ROOT

RED, BLK, WOOL, GOLD, TEAL, WARP = '#b3261e', '#1d1512', '#f6efe3', '#e9a21b', '#0f6f78', '#d6c4aa'
# the app's twelve band motifs, each a 34 x 34 tile drawn in one colour
MOT = json.loads(subprocess.run(['node', '-e', "import('./src/data/art.js').then(m=>console.log(JSON.stringify(m.MOT.map(f=>f('{C}')))))"],
                                cwd=ROOT, capture_output=True, text=True, check=True).stdout)
SADU = ("<svg xmlns='http://www.w3.org/2000/svg' width='28' height='14'><rect width='28' height='14' fill='#1b1414'/>"
        "<path d='M7 1L13 7L7 13L1 7ZM21 1L27 7L21 13L15 7Z' fill='#c0352b'/><path d='M7 4L10 7L7 10L4 7ZM21 4L24 7L21 10L18 7Z' fill='#f6efe3'/>"
        "<circle cx='14' cy='7' r='1.6' fill='#f0a81c'/><circle cx='0' cy='7' r='1.6' fill='#f0a81c'/><circle cx='28' cy='7' r='1.6' fill='#f0a81c'/></svg>")
uri = lambda svg: f"url(&quot;data:image/svg+xml,{quote(svg)}&quot;)"


def row(motif, col, h=68):
    return f'<div class="wr" style="height:{h}px;background-image:{uri(MOT[motif].replace("{C}", col))};background-size:{h}px {h}px"></div>'

def stripe():
    return f'<div class="wr" style="height:28px;background-image:{uri(SADU)};background-size:56px 28px"></div>'

def band(at, motif, col, delay, fringe=False):
    """a woven band across the screen (sadu stripe, a motif row, sadu stripe), woven in from the left"""
    pos = f'top:{at}px' if at >= 0 else f'bottom:{-at - 1}px'
    return (f'<div class="wb" style="{pos}" {A("weave", delay, .7)}>{stripe()}{row(motif, col)}{stripe()}'
            f'{"<div class=fringe></div>" if fringe else ""}</div>')

def rug(rows, delay):
    """the bottom of the intro: a rug woven band by band, ending in fringe"""
    h = ''.join(f'<div {A("weave", delay + i * .28, .45)}>{stripe() if i % 2 == 0 else ""}{row(m, c, 76)}</div>' for i, (m, c) in enumerate(rows))
    return f'<div class="wb" style="bottom:0">{h}<div {A("weave", delay + len(rows) * .28, .45)}>{stripe()}<div class="fringe"></div></div></div>'

def medallion(col):
    """a large diamond outline behind the words, like the eye at the centre of a sadu band"""
    c, y = W / 2, 930
    return (f'<svg class="med" width="{W}" height="{H}" viewBox="0 0 {W} {H}" {A("pop", .25, .6)}>'
            f'<path d="M{c} {y - 470}L{c + 470} {y}L{c} {y + 470}L{c - 470} {y}Z" fill="none" stroke="{col}" stroke-width="6"/>'
            f'<path d="M{c} {y - 430}L{c + 430} {y}L{c} {y + 430}L{c - 430} {y}Z" fill="none" stroke="{col}" stroke-width="2"/></svg>')

def counter(i, n, on, off):
    return '<div class="cnt">' + ''.join(f'<i style="background:{on if k == i else "transparent"};border-color:{on if k <= i else off}"></i>' for k in range(1, n + 1)) + '</div>'


def scene_intro(kick, ar, en, sub, rows, bg=BLK, acc=GOLD, top=RED):
    art = band(0, 0, top, .1) + rug(rows, .9)
    txt = (f'<div class="wrap" style="top:330px">'
           f'<div class="kick" {A("fade", .3)}>{kick}</div>'
           f'<div class="big" style="font-size:200px" {A("pop", .45, .5)}>{ar}</div>'
           f'<div class="en" style="font-size:92px" {A("up", .75)}>{en}</div>'
           f'<div class="tr" style="font-size:46px" {A("up", .95)}>{sub}</div></div>')
    fx = [(.1, 'swish', dict(dur=.7)), (.52, 'string', dict(hz=293.7, v=.55, pan=-.3)), (.58, 'string', dict(hz=440, v=.4, pan=.3)), (.82, 'tick', {})]
    fx += [(.9 + i * .28 + .4, 'knock', dict(v=.45, f0=200 - 10 * i, f1=70)) for i in range(len(rows) + 1)]   # the beater, one knock per band
    return dict(bg=bg, ink=WOOL, acc=acc, soft=WARP, art='', txt=art + txt, len=3.2, fx=fx)


def scene_phrase(i, n, p, length, pulses, tip_at):
    art = medallion(p['line']) + band(0, p['mot'][0], p['mc'], .15) + band(-1, p['mot'][1], p['mc'], .25, fringe=True)
    q = ' data-q="' + ';'.join(f'{a:.2f},{b:.2f}' for a, b in pulses) + '"'
    txt = (f'<div class="wrap" style="top:560px">'
           f'<div {A("fade", .3)}>{counter(i, n, p["acc"], p["soft"])}</div>'
           f'<div {A("pop", .4, .5)}><div class="big" style="font-size:{p.get("size", 190)}px"{q}>{p["ar"]}</div></div>'
           f'<div class="tr" {A("up", .7)}>{p["tr"]}</div>'
           f'<div class="en" {A("up", .85)}>{p["en"]}</div>'
           f'<div class="note" {A("fade", tip_at)}>{p["tip"]}</div></div>')
    note = [392, 440, 523.3, 587.3][i - 1]
    fx = [(-.05, 'swish', dict(dur=.6)), (.55, 'knock', dict(v=.45)), (.5, 'string', dict(hz=note, v=.6)),
          (.78, 'tick', dict(v=.08)), (tip_at + .05, 'tick', dict(v=.07, hz=2093))]
    return dict(bg=p['bg'], ink=p['ink'], acc=p['acc'], soft=p['soft'], art='', txt=art + txt, len=length, fx=fx)


def scene_outro(save, bg=WOOL, ink=BLK, acc=RED, soft='#6f5e54', bands=(RED, TEAL)):
    art = band(0, 6, bands[0], .15) + band(-1, 0, bands[1], .25, fringe=True)
    txt = (f'<div class="wrap" style="top:520px">'
           f'<img class="biglogo" src="{mr.LOGO}" {A("pop", .3, .5)}>'
           f'<div class="en" style="font-size:86px;margin-top:50px" {A("up", .5)}>learnkhaleeji.com</div>'
           f'<div class="tr" style="font-size:50px;margin-top:20px" {A("up", .7)}>Learn the Arabic Bahrain speaks.<br>Free to start.</div>'
           f'<div class="note" style="margin-top:60px;font-size:42px" {A("fade", 1.1)}>{save}</div></div>')
    fx = [(-.05, 'swish', dict(dur=.6)), (.42, 'string', dict(hz=392, v=.5, pan=-.3)), (.54, 'string', dict(hz=523.3, v=.5)),
          (.68, 'string', dict(hz=659.3, v=.55, pan=.3)), (.75, 'tick', {}), (1.2, 'tick', dict(v=.07, hz=2093))]
    return dict(bg=bg, ink=ink, acc=acc, soft=soft, art='', txt=art + txt, len=3.2, fx=fx)


FONTS = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700'
         '&family=Noto+Naskh+Arabic:wght@700&display=swap">')
CSS = f'''*{{box-sizing:border-box;margin:0;padding:0}}html,body{{width:{W}px;height:{H}px;overflow:hidden;background:#000}}
body{{font-family:"Readex Pro",sans-serif}}
.sc{{position:absolute;inset:0;background:var(--bg);color:var(--ink);visibility:hidden}}
svg{{position:absolute;left:0;top:0}} .med{{transform-origin:540px 930px}}
.wb{{position:absolute;left:0;right:0}} .wr{{background-repeat:repeat-x}}
.fringe{{height:56px;background:repeating-linear-gradient(90deg,#e9dcc6 0 4px,transparent 4px 14px);-webkit-mask:linear-gradient(#000 60%,transparent)}}
.wrap{{position:absolute;left:80px;right:80px;display:flex;flex-direction:column;align-items:center;text-align:center}}
.kick{{font-weight:600;font-size:38px;letter-spacing:.14em;text-transform:uppercase;color:var(--acc)}}
.big{{font-family:"Noto Naskh Arabic",serif;font-weight:700;line-height:1.5;direction:rtl;unicode-bidi:isolate;white-space:nowrap;display:inline-block}}
.tr{{font-weight:600;font-size:60px;color:var(--acc);margin-top:6px}}
.en{{font-weight:700;font-size:96px;line-height:1.08;margin-top:22px}}
.note{{font-size:40px;line-height:1.4;color:var(--soft);margin-top:56px}}
.cnt{{display:flex;gap:22px;margin-bottom:26px}} .cnt i{{width:30px;height:30px;transform:rotate(45deg);border:4px solid;border-radius:3px}}
.biglogo{{width:250px;height:250px;border-radius:54px}}'''

# make_reel.py's player, with the loom: a slide weaves in from the left, and "weave" reveals a band the same way
JS = mr.JS.replace("s.style.transform=i?`translateY(${(1-out3(loc/0.45))*100}%)`:'none';",
                   "s.style.clipPath=i?`inset(0 ${(1-out3(loc/0.6))*100}% 0 0)`:'none';") \
          .replace("else if(fx==='down'){tf=`translateY(${-(1-o)*260}px)`;}",
                   "else if(fx==='down'){tf=`translateY(${-(1-o)*260}px)`;}\n      else if(fx==='weave'){e.style.clipPath=`inset(0 ${(1-o)*100}% 0 0)`;}") \
          .replace("e.style.opacity=fx==='pop'||fx==='down'?", "e.style.opacity=fx==='pop'||fx==='down'||fx==='weave'?") \
          .replace("e.style.transform=e.dataset.p?`scale(${1+0.6*k})`:`scale(${1+0.06*k})`;",
                   "e.style.transform=e.dataset.p?`scale(${1+0.6*k})`:`scale(${1+0.06*k})`;") \
          .replace("const S=[", "window.NEED_FONTS=['700 100px \"Noto Naskh Arabic\"','700 40px \"Readex Pro\"','400 40px \"Readex Pro\"'];\nconst S=[")
assert JS.count('clipPath') == 2 and 'NEED_FONTS' in JS


def phrases(base, looks):
    """the reel's phrases from make_reel.py, with this style's colours and motifs"""
    return [dict(p, **look) for p, look in zip(base, looks)]

CREAM = dict(bg=WOOL, ink=BLK, acc=RED, soft='#6f5e54', line='#e6d9c6')
REDL = dict(bg=RED, ink=WOOL, acc='#ffd27a', soft='#f6d9d4', line='#c8473f')
DARK = dict(bg=BLK, ink=WOOL, acc=GOLD, soft=WARP, line='#3a2c25')
TEALL = dict(bg=TEAL, ink=WOOL, acc='#ffd27a', soft='#cde7e9', line='#2b8790')

# brighter versions (-vivid): the same weaving in saturated colours (crimson, saffron, emerald, royal purple)
CRIM, SAFF, EMER, PLUM = '#d62828', '#ffb703', '#0f9d58', '#6a2bbd'
SAFFRON = dict(bg=SAFF, ink=BLK, acc='#b5121b', soft='#5a3d00', line='#ffd04d')
CRIMSON = dict(bg=CRIM, ink='#fff8ec', acc='#ffe066', soft='#ffe1dc', line='#ec5b57')
EMERALD = dict(bg=EMER, ink='#fff8ec', acc='#ffe066', soft='#d8f5e6', line='#3dbd78')
PURPLE = dict(bg=PLUM, ink='#fff8ec', acc='#ffd166', soft='#e6dcfa', line='#8752d6')

REELS = {
    'reel-1-souq': lambda: mr.reel(
        'reel-1-souq',
        scene_intro('Manama · Bahrain', 'سوق المنامة', '3 phrases<br>for the souq', 'in Bahraini Arabic',
                    [(0, RED), (8, GOLD), (6, TEAL), (3, RED)], top=GOLD),
        phrases(mr.SOUQ_FRIEND, [dict(CREAM, mot=(9, 6), mc=RED, size=180), dict(TEALL, mot=(5, 1), mc=GOLD, size=170), dict(DARK, mot=(0, 10), mc=RED, size=140)]),
        '', voiced=True, clips=mr.friend('souq'), outro=scene_outro('Save this for your next trip to the souq')),
    'reel-1-souq-vivid': lambda: mr.reel(
        'reel-1-souq-vivid',
        scene_intro('Manama · Bahrain', 'سوق المنامة', '3 phrases<br>for the souq', 'in Bahraini Arabic',
                    [(0, CRIM), (8, SAFF), (6, EMER), (3, PLUM)], bg=PLUM, acc='#ffd166', top=SAFF),
        phrases(mr.SOUQ_FRIEND, [dict(CRIMSON, mot=(9, 6), mc=SAFF, size=180), dict(SAFFRON, mot=(5, 1), mc=CRIM, size=170), dict(EMERALD, mot=(0, 10), mc=SAFF, size=140)]),
        '', voiced=True, clips=mr.friend('souq'),
        outro=scene_outro('Save this for your next trip to the souq', bg=SAFF, acc='#b5121b', soft='#5a3d00', bands=(CRIM, PLUM))),
    'reel-2-catching-up': lambda: mr.reel(
        'reel-2-catching-up',
        scene_intro('Small talk in Bahrain', 'سوالف', 'Catching up<br>with a friend', 'in Bahraini Arabic',
                    [(1, RED), (6, TEAL), (0, GOLD), (5, RED)]),
        phrases(mr.CATCHUP, [dict(CREAM, mot=(0, 6), mc=RED), dict(REDL, mot=(5, 1), mc=GOLD, size=130), dict(DARK, mot=(9, 6), mc=TEAL, size=136)]),
        '', voiced=True, clips=mr.friend('catchup'), outro=scene_outro('Send this to a friend in Bahrain')),
    'reel-3-everyday': lambda: mr.reel(
        'reel-3-everyday',
        scene_intro('Bahrain · every day', 'كل يوم', '3 words<br>you’ll hear daily', 'in Bahraini Arabic',
                    [(2, TEAL), (9, RED), (11, GOLD), (8, TEAL)], bg=BLK),
        phrases(mr.EVERYDAY, [dict(TEALL, mot=(5, 6), mc=GOLD), dict(CREAM, mot=(3, 10), mc=TEAL), dict(DARK, mot=(11, 0), mc=RED, size=170)]),
        '', voiced=True, clips=mr.friend('everyday'), outro=scene_outro('Which one do you say most? 👇')),
    'reel-2-catching-up-vivid': lambda: mr.reel(
        'reel-2-catching-up-vivid',
        scene_intro('Small talk in Bahrain', 'سوالف', 'Catching up<br>with a friend', 'in Bahraini Arabic',
                    [(1, CRIM), (6, EMER), (0, SAFF), (5, PLUM)], bg=CRIM, acc='#ffe066', top=SAFF),
        phrases(mr.CATCHUP, [dict(SAFFRON, mot=(0, 6), mc=CRIM), dict(EMERALD, mot=(5, 1), mc=SAFF, size=130), dict(PURPLE, mot=(9, 6), mc=SAFF, size=136)]),
        '', voiced=True, clips=mr.friend('catchup'),
        outro=scene_outro('Send this to a friend in Bahrain', bg=SAFF, acc='#b5121b', soft='#5a3d00', bands=(CRIM, EMER))),
    'reel-3-everyday-vivid': lambda: mr.reel(
        'reel-3-everyday-vivid',
        scene_intro('Bahrain · every day', 'كل يوم', '3 words<br>you’ll hear daily', 'in Bahraini Arabic',
                    [(2, EMER), (9, CRIM), (11, SAFF), (8, PLUM)], bg=EMER, acc='#ffe066', top=CRIM),
        phrases(mr.EVERYDAY, [dict(CRIMSON, mot=(5, 6), mc=SAFF), dict(SAFFRON, mot=(3, 10), mc=EMER), dict(PURPLE, mot=(11, 0), mc=CRIM, size=170)]),
        '', voiced=True, clips=mr.friend('everyday'),
        outro=scene_outro('Which one do you say most? 👇', bg=SAFF, acc='#b5121b', soft='#5a3d00', bands=(EMER, CRIM))),
}

# Souq buildings, drawn flat in one darker red so they stay in the background and stand on the rugs
FAR, NEAR = '#b5101f', '#9c0c1b'
BAND_TOP = H - (28 + 68 + 28 + 56) + 6          # a phrase band: stripe, motif, stripe, fringe
RUG_TOP = H - (28 + 76) * 2 - 76 * 2 - 28 - 56 + 6

def house(x, y, w, h, fill, hole, s=1):
    """an old Manama house: flat roof with a stepped parapet and small arched windows"""
    out = f'<rect x="{x}" y="{y - h}" width="{w}" height="{h}" fill="{fill}"/>'
    n = max(2, int(w // (34 * s)))
    out += ''.join(f'<rect x="{x + (i + .25) * w / n}" y="{y - h - 16 * s}" width="{w / n * .5}" height="{18 * s}" fill="{fill}"/>' for i in range(n))
    for i in range(max(1, int(w // (70 * s)))):
        wx = x + (i + .5) * w / max(1, int(w // (70 * s)))
        out += f'<path d="M{wx - 12 * s},{y - h * .35} v{-34 * s} a{12 * s},{12 * s} 0 0 1 {24 * s},0 v{34 * s}Z" fill="{hole}"/>'
    return out

def windtower(x, y, s, fill, hole):
    """a barjeel: a square tower whose open top catches the wind, slatted on each face"""
    w, h = 96 * s, 330 * s
    out = f'<rect x="{x - w / 2}" y="{y - h}" width="{w}" height="{h}" fill="{fill}"/>'
    out += f'<rect x="{x - w * .62}" y="{y - h - 14 * s}" width="{w * 1.24}" height="{16 * s}" fill="{fill}"/>'
    out += ''.join(f'<rect x="{x - w * .62 + i * w * 1.24 / 5 + 4 * s}" y="{y - h - 34 * s}" width="{w * 1.24 / 5 - 8 * s}" height="{22 * s}" fill="{fill}"/>' for i in range(5))
    out += ''.join(f'<rect x="{x - w * .36 + i * w * .26}" y="{y - h + 14 * s}" width="{9 * s}" height="{120 * s}" fill="{hole}"/>' for i in range(4))
    return out

def minaret(x, y, s, fill, hole):
    """a mosque: a dome on a block, and a tall minaret with a balcony and a crescent"""
    out = f'<rect x="{x}" y="{y - 150 * s}" width="{230 * s}" height="{150 * s}" fill="{fill}"/>'
    out += f'<path d="M{x + 30 * s},{y - 150 * s} a{85 * s},{95 * s} 0 0 1 {170 * s},0Z" fill="{fill}"/>'
    out += f'<rect x="{x + 112 * s}" y="{y - 270 * s}" width="{6 * s}" height="{30 * s}" fill="{fill}"/>'
    for i in range(3):
        out += f'<path d="M{x + (28 + i * 66) * s},{y} v{-60 * s} a{19 * s},{19 * s} 0 0 1 {38 * s},0 v{60 * s}Z" fill="{hole}"/>'
    mx = x - 46 * s
    out += f'<rect x="{mx - 24 * s}" y="{y - 470 * s}" width="{48 * s}" height="{470 * s}" fill="{fill}"/>'
    out += f'<rect x="{mx - 40 * s}" y="{y - 360 * s}" width="{80 * s}" height="{18 * s}" fill="{fill}"/>'
    out += f'<rect x="{mx - 34 * s}" y="{y - 342 * s}" width="{68 * s}" height="{10 * s}" fill="{fill}"/>'
    out += f'<path d="M{mx - 24 * s},{y - 470 * s} L{mx},{y - 540 * s} L{mx + 24 * s},{y - 470 * s}Z" fill="{fill}"/>'
    out += f'<circle cx="{mx}" cy="{y - 562 * s}" r="{14 * s}" fill="{fill}"/><circle cx="{mx + 6 * s}" cy="{y - 566 * s}" r="{12 * s}" fill="{hole}"/>'
    out += ''.join(f'<path d="M{mx - 8 * s},{y - (300 - i * 90) * s} v{-34 * s} a{8 * s},{8 * s} 0 0 1 {16 * s},0 v{34 * s}Z" fill="{hole}"/>' for i in range(3))
    return out

def arcade(x0, x1, y, h, fill, hole, lanterns=True):
    """a row of souq shops: pointed arches with awnings, lanterns hanging between them"""
    n = max(2, round((x1 - x0) / 150)); w = (x1 - x0) / n
    out = f'<rect x="{x0}" y="{y - h}" width="{x1 - x0}" height="{h}" fill="{fill}"/>'
    out += f'<rect x="{x0 - 10}" y="{y - h - 18}" width="{x1 - x0 + 20}" height="18" fill="{fill}"/>'
    out += ''.join(f'<rect x="{x0 + i * 30}" y="{y - h - 40}" width="16" height="22" fill="{fill}"/>' for i in range(int((x1 - x0) // 30) + 1))
    for i in range(n):
        cx, aw, ah = x0 + (i + .5) * w, w * .62, h * .72
        out += (f'<path d="M{cx - aw / 2},{y} V{y - ah * .6} Q{cx - aw / 2},{y - ah * .95} {cx},{y - ah} '
                f'Q{cx + aw / 2},{y - ah * .95} {cx + aw / 2},{y - ah * .6} V{y}Z" fill="{hole}"/>')
        out += f'<path d="M{cx - aw / 2 - 10},{y - ah * .5} H{cx + aw / 2 + 10} L{cx + aw / 2 - 4},{y - ah * .36} H{cx - aw / 2 + 4}Z" fill="{fill}"/>'
        if lanterns and i:
            lx = x0 + i * w
            out += (f'<rect x="{lx - 1.5}" y="{y - h + 10}" width="3" height="{h * .2}" fill="{hole}"/>'
                    f'<path d="M{lx},{y - h * .8 + 6} l13,16 l-5,26 h-16 l-5,-26Z" fill="{hole}"/>')
    return out

def palm(x, y, s, fill):
    """a date palm: a leaning trunk and a fan of fronds"""
    tx, ty = x + 30 * s, y - 300 * s
    out = f'<path d="M{x - 9 * s},{y} Q{x + 6 * s},{y - 150 * s} {tx - 7 * s},{ty} h{14 * s} Q{x + 22 * s},{y - 150 * s} {x + 9 * s},{y}Z" fill="{fill}"/>'
    for a in (-160, -125, -90, -55, -20, 15, -195):
        r = math.radians(a); ex, ey = tx + 130 * s * math.cos(r), ty + 130 * s * math.sin(r)
        mx, my = tx + 70 * s * math.cos(r - .35), ty + 70 * s * math.sin(r - .35) - 18 * s
        out += f'<path d="M{tx},{ty} Q{mx},{my} {ex},{ey} Q{mx + 8 * s},{my + 22 * s} {tx},{ty + 6 * s}Z" fill="{fill}"/>'
    return out

def fort(x, y, s, fill, hole):
    """Qal'at al-Bahrain, the old fort by the sea: thick walls, round corner towers, crenellations"""
    w, h = 520 * s, 170 * s
    out = f'<rect x="{x - w / 2}" y="{y - h}" width="{w}" height="{h}" fill="{fill}"/>'
    out += ''.join(f'<rect x="{x - w / 2 + i * 34 * s}" y="{y - h - 20 * s}" width="{20 * s}" height="{22 * s}" fill="{fill}"/>' for i in range(int(w // (34 * s)) + 1))
    for sx in (-1, 1):
        tx = x + sx * w / 2
        out += f'<path d="M{tx - 62 * s},{y} V{y - 250 * s} H{tx + 62 * s} V{y}Z" fill="{fill}"/>'
        out += ''.join(f'<rect x="{tx - 62 * s + i * 26 * s}" y="{y - 272 * s}" width="{16 * s}" height="{24 * s}" fill="{fill}"/>' for i in range(5))
        out += f'<rect x="{tx - 6 * s}" y="{y - 200 * s}" width="{12 * s}" height="{44 * s}" fill="{hole}"/>'
    out += f'<path d="M{x - 40 * s},{y} V{y - 80 * s} a{40 * s},{40 * s} 0 0 1 {80 * s},0 V{y}Z" fill="{hole}"/>'
    return out

def skyline(x, y, s, fill, line):
    """Manama today: the twin sail towers of the World Trade Center among plain towers"""
    out = ''.join(f'<rect x="{x + dx * s}" y="{y - hh * s}" width="{ww * s}" height="{hh * s}" fill="{fill}"/>'
                  for dx, ww, hh in ((-420, 110, 300), (-300, 90, 420), (230, 120, 360), (360, 80, 260)))
    return out + mp.towers(x, y, s * .8, fill, line)

def souq(kind, base, bg):
    """the buildings behind one slide, rising in; base is where the rug's top edge is"""
    far, near = '', ''
    if kind == 'intro':      # the souq quarter, with Bab Al Bahrain in front
        far = house(0, base, 230, 250, FAR, bg) + windtower(300, base, 1, FAR, bg) + house(720, base, 360, 220, FAR, bg) + windtower(860, base, .9, FAR, bg)
        near = mr.gate(W / 2, base, .95, NEAR, bg) + palm(70, base, 1, NEAR) + palm(980, base, .9, NEAR)
    elif kind == 'shops':    # inside the souq: a row of arched shops
        far = windtower(140, base - 200, .8, FAR, bg) + house(600, base - 200, 300, 140, FAR, bg) + windtower(960, base - 200, .7, FAR, bg)
        near = arcade(-20, W + 20, base, 240, NEAR, bg)
    elif kind == 'towers':   # the old houses with their wind towers
        far = house(0, base, 420, 200, FAR, bg) + house(640, base, 440, 240, FAR, bg)
        near = windtower(180, base, 1.05, NEAR, bg) + house(250, base, 300, 170, NEAR, bg) + windtower(900, base, 1.15, NEAR, bg) + palm(600, base, .95, NEAR)
    elif kind == 'gate':     # Bab Al Bahrain, the gate into the souq, between shops
        far = arcade(-20, 300, base, 200, FAR, bg, False) + arcade(780, W + 20, base, 200, FAR, bg, False)
        near = mr.gate(W / 2, base, .9, NEAR, bg)
    elif kind == 'mosque':   # a souq mosque, its minaret over the rooftops
        far = house(0, base, 300, 190, FAR, bg) + windtower(880, base, .95, FAR, bg) + house(940, base, 160, 150, FAR, bg)
        near = minaret(380, base, 1.05, NEAR, bg) + house(720, base, 180, 160, NEAR, bg) + palm(140, base, .9, NEAR)
    elif kind == 'mosque-low':   # the same mosque, smaller, for slides whose text runs lower
        far = house(0, base, 300, 170, FAR, bg) + windtower(900, base, .8, FAR, bg) + house(940, base, 160, 140, FAR, bg)
        near = minaret(400, base, .8, NEAR, bg) + house(720, base, 180, 140, NEAR, bg) + palm(140, base, .85, NEAR)
    elif kind == 'city':     # old houses in front of the new towers
        far = skyline(W / 2, base, .9, FAR, bg)
        near = house(0, base, 300, 170, NEAR, bg) + windtower(330, base, .8, NEAR, bg) + house(720, base, 360, 150, NEAR, bg) + palm(980, base, .9, NEAR)
    elif kind == 'cafe':     # a coffee house: arches, lanterns, a palm by the door
        far = windtower(160, base - 180, .7, FAR, bg) + house(560, base - 180, 380, 120, FAR, bg)
        near = arcade(-20, 760, base, 220, NEAR, bg) + palm(900, base, 1, NEAR)
    elif kind == 'fort':     # Bahrain Fort, with palms around it
        far = palm(90, base, .9, FAR) + palm(990, base, 1, FAR)
        near = fort(W / 2, base, 1, NEAR, bg)
    elif kind == 'street':   # an old street: houses and wind towers side by side
        far = house(0, base, 1080, 220, FAR, bg)
        near = house(0, base, 260, 160, NEAR, bg) + windtower(380, base, .95, NEAR, bg) + house(440, base, 220, 130, NEAR, bg) + windtower(800, base, 1.1, NEAR, bg)
    elif kind == 'towers2':  # Manama's towers seen across the water
        near = skyline(W / 2, base, .85, NEAR, bg)
        far = palm(80, base, 1, FAR) + palm(1000, base, .9, FAR)
    return f'<g {A("up", .2, .8)}>{far}</g><g {A("up", .35, .8)}>{near}</g>'


# make_reel.py's flag reels (reel-1-souq-flag) exactly as they are, with sadu rugs woven along the bottom
FLAG_RUGS = {
    'reel-1-souq-flag': dict(intro=[(0, '#ffffff'), (8, GOLD), (6, '#ffffff'), (3, BLK)],
                             phrases=[(6, '#ffffff'), (1, GOLD), (10, '#ffffff')], outro=(0, '#ffffff'),
                             souq=dict(intro='intro', phrases=['shops', 'towers', 'gate'], outro='mosque')),
    'reel-2-catching-up-flag': dict(intro=[(1, '#ffffff'), (6, GOLD), (0, '#ffffff'), (5, BLK)],
                                    phrases=[(0, '#ffffff'), (9, GOLD), (11, '#ffffff')], outro=(6, '#ffffff'),
                                    souq=dict(intro='city', phrases=['cafe', 'fort', 'towers2'], outro='mosque')),
    'reel-3-everyday-flag': dict(intro=[(2, '#ffffff'), (9, GOLD), (11, '#ffffff'), (8, BLK)],
                                 phrases=[(5, '#ffffff'), (3, GOLD), (0, '#ffffff')], outro=(1, '#ffffff'),
                                 souq=dict(intro='street', phrases=['shops', 'city', 'mosque-low'], outro='intro')),
}

def flag_rugs(name):
    """runs make_reel.py's reel with only the rugs added: its own scenes, fonts, dots and counter stay"""
    r = FLAG_RUGS[name]
    mr.CSS += """
.wb{position:absolute;left:0;right:0} .wr{background-repeat:repeat-x}
.fringe{height:56px;background:repeating-linear-gradient(90deg,#e9dcc6 0 4px,transparent 4px 14px);-webkit-mask:linear-gradient(#000 60%,transparent)}"""
    mr.JS = (mr.JS.replace("else if(fx==='down'){tf=`translateY(${-(1-o)*260}px)`;}",
                           "else if(fx==='down'){tf=`translateY(${-(1-o)*260}px)`;}\n      else if(fx==='weave'){e.style.clipPath=`inset(0 ${(1-o)*100}% 0 0)`;}")
                  .replace("e.style.opacity=fx==='pop'||fx==='down'?", "e.style.opacity=fx==='pop'||fx==='down'||fx==='weave'?"))
    assert "fx==='weave'" in mr.JS
    phrase, intro, outro = mr.scene_phrase, mr.scene_intro, mr.scene_outro
    def scene_phrase(i, n, p, *a):
        sc = phrase(i, n, p, *a)
        m, c = r['phrases'][i - 1]
        return dict(sc, art=sc['art'] + souq(r['souq']['phrases'][i - 1], BAND_TOP, sc['bg']), txt=sc['txt'] + band(-1, m, c, .25, fringe=True),
                    fx=sc['fx'] + [(.75, 'knock', dict(v=.3, f0=180, f1=70))])
    def scene_intro(*a, **k):
        sc = intro(*a, **k)
        return dict(sc, art=sc['art'] + souq(r['souq']['intro'], RUG_TOP, sc['bg']), txt=sc['txt'] + rug(r['intro'], .9),
                    fx=sc['fx'] + [(.9 + i * .28 + .4, 'knock', dict(v=.45, f0=200 - 10 * i, f1=70)) for i in range(len(r['intro']) + 1)])
    def scene_outro(*a, **k):
        sc = outro(*a, **k)
        return dict(sc, art=sc['art'] + souq(r['souq']['outro'], BAND_TOP, sc['bg']), txt=sc['txt'] + band(-1, *r['outro'], .25, fringe=True))
    mr.scene_phrase, mr.scene_intro, mr.scene_outro = scene_phrase, scene_intro, scene_outro
    mr.REELS[name]()

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(REELS)
    for k in names:
        if k in FLAG_RUGS:
            flag_rugs(k)
            continue
        mr.CSS, mr.FONTS, mr.JS, mr.scene_phrase = CSS, FONTS, JS, scene_phrase   # build() and reel() read these
        REELS[k]()
