"""Instagram posts (1080 x 1350) about Bahrain and Manama, in the festival style of
print/business-cards/festival: flat saturated colour, geometric shapes, a title between two dots.
The phrases are the course's Bahraini ones. Writes post-<n>-<name>.html and .png here.
Run:  python3 make_posts.py   (needs Google Chrome and Node; uses ../shot.mjs to take the pictures)"""
import math, re, subprocess, pathlib

HERE = pathlib.Path(__file__).resolve().parent
W, H = 1080, 1350
LOGO = re.search(r'<img class="logo" src="([^"]+)"', (HERE.parents[1] / 'print' / 'qr-cards' / 'qr-card-cream.html').read_text()).group(1)
FONTS = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700'
         '&family=Fraunces:ital,opsz,wght@0,9..144,700;0,9..144,800;1,9..144,600&family=Amiri:wght@700&display=swap">')

ORANGE, COBALT, RED, BLUE, PINK, GREEN, TEAL, NAVY, CREAM = (
    '#f26b2a', '#1f3fb4', '#e5362b', '#1c1ce6', '#f06aa8', '#2f8a4e', '#78c6cf', '#1b2a78', '#fff4e6')


# ---------- shapes ----------
def poly(pts, fill):
    return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="{fill}"/>'

def ngon(x, y, r, n, fill, a0=0):
    return poly([(x + r * math.cos(a0 + 2 * math.pi * k / n), y + r * math.sin(a0 + 2 * math.pi * k / n)) for k in range(n)], fill)

def star8(x, y, r, fill):
    return ngon(x, y, r * .82, 4, fill) + ngon(x, y, r * .82, 4, fill, math.pi / 4)

def shape(kind, x, y, r, fill):
    if kind == 'tri':  return poly([(x, y - r), (x + r, y + r * .8), (x - r, y + r * .8)], fill)
    if kind == 'tri2': return poly([(x, y + r), (x + r, y - r * .8), (x - r, y - r * .8)], fill)
    if kind == 'star': return star8(x, y, r * 1.1, fill)
    if kind == 'hex':  return ngon(x, y, r, 6, fill, math.pi / 6)
    if kind == 'dot':  return f'<circle cx="{x}" cy="{y}" r="{r * .9}" fill="{fill}"/>'
    if kind == 'sq':   return f'<rect x="{x - r * .8}" y="{y - r * .8}" width="{r * 1.6}" height="{r * 1.6}" fill="{fill}"/>'
    if kind == 'dia':  return ngon(x, y, r, 4, fill)
    if kind == 'arch': return (f'<path d="M{x - r * .8},{y + r * .9} L{x - r * .8},{y - r * .1} '
                               f'A{r * .8},{r * .8} 0 0 1 {x + r * .8},{y - r * .1} L{x + r * .8},{y + r * .9} Z" fill="{fill}"/>')

KINDS = [['tri', 'sq', 'tri', 'star', 'tri', 'arch'], ['dot', 'hex', 'star', 'hex', 'dot', 'tri2'],
         ['star', 'tri', 'arch', 'tri2', 'star', 'dia']]

def grid(y0, rows, tones, cols=6, cell=150):
    x0, out = (W - cols * cell) / 2 + cell / 2, ''
    for r in range(rows):
        for c in range(cols):
            out += shape(KINDS[r % 3][c % 6], x0 + c * cell, y0 + cell / 2 + r * cell, cell * .44, tones[(r * 2 + c) % len(tones)])
    return out

def woven(y, flip, base, tri, dia, s=90, h=66):
    """a painted-sign band: triangles along the edge and a row of diamonds"""
    out = f'<rect x="0" y="{y}" width="{W}" height="{h + 70}" fill="{base}"/>'
    e, d = (y, 1) if not flip else (y + h + 70, -1)
    for i in range(-1, W // s + 2):
        x = i * s
        out += poly([(x, e), (x + s, e), (x + s / 2, e + d * h)], tri) + ngon(x, e + d * (h + 22), 34, 4, dia)
    return out

def serrated(x0, w, fill):
    """the five white points of Bahrain's flag, along one edge"""
    out = f'<rect x="{x0}" y="0" width="{w * .55}" height="{H}" fill="{fill}"/>'
    step = H / 5
    for i in range(5):
        out += poly([(x0 + w * .55, i * step), (x0 + w, i * step + step / 2), (x0 + w * .55, (i + 1) * step)], fill)
    return out

def hexframe(bg, edge, cols):
    out = f'<rect width="{W}" height="{H}" fill="{edge}"/>'
    inner = [(150, 0), (W - 150, 0), (W - 50, 200), (W - 50, H - 200), (W - 150, H), (150, H), (50, H - 200), (50, 200)]
    out += poly(inner, bg)
    for i, y in enumerate(range(-60, H + 120, 200)):
        out += ngon(-20, y, 95, 6, cols[i % len(cols)]) + ngon(W + 20, y + 100, 95, 6, cols[(i + 2) % len(cols)])
    return out

def gate(x, y, s, fill, hole):
    """a flat Bab Al Bahrain: a wide gateway with a pointed central arch and two small side arches"""
    w, h = 520 * s, 300 * s
    out = f'<rect x="{x - w / 2}" y="{y - h}" width="{w}" height="{h}" fill="{fill}"/>'
    out += f'<rect x="{x - w * .58}" y="{y - h - 26 * s}" width="{w * 1.16}" height="{34 * s}" fill="{fill}"/>'
    for k in range(-5, 6):
        out += f'<rect x="{x + k * 46 * s - 13 * s}" y="{y - h - 56 * s}" width="{26 * s}" height="{32 * s}" fill="{fill}"/>'
    aw, ah = 150 * s, 230 * s
    out += (f'<path d="M{x - aw / 2},{y} L{x - aw / 2},{y - ah * .55} Q{x - aw / 2},{y - ah * .95} {x},{y - ah} '
            f'Q{x + aw / 2},{y - ah * .95} {x + aw / 2},{y - ah * .55} L{x + aw / 2},{y} Z" fill="{hole}"/>')
    for sx in (-1, 1):
        cx = x + sx * 165 * s
        out += (f'<path d="M{cx - 38 * s},{y - 40 * s} L{cx - 38 * s},{y - 120 * s} A{38 * s},{38 * s} 0 0 1 {cx + 38 * s},{y - 120 * s} '
                f'L{cx + 38 * s},{y - 40 * s} Z" fill="{hole}"/>')
    return out

def towers(x, y, s, fill, line):
    """the two sail-shaped towers of Manama's skyline, joined by three bridges"""
    hgt, gap = 560 * s, 120 * s
    out = poly([(x - gap / 2, y), (x - gap / 2 - 150 * s, y), (x - gap / 2 - 40 * s, y - hgt * .55), (x - gap / 2, y - hgt)], fill)
    out += poly([(x + gap / 2, y), (x + gap / 2 + 150 * s, y), (x + gap / 2 + 40 * s, y - hgt * .55), (x + gap / 2, y - hgt)], fill)
    for f in (.3, .5, .7):
        out += f'<rect x="{x - gap / 2}" y="{y - hgt * f - 6 * s}" width="{gap}" height="{12 * s}" fill="{line}"/>'
        out += f'<circle cx="{x}" cy="{y - hgt * f}" r="{22 * s}" fill="none" stroke="{line}" stroke-width="{6 * s}"/>'
    return out

def dhow(x, y, s, hull, sail):
    out = (f'<path d="M{x - 200 * s},{y - 40 * s} L{x + 230 * s},{y - 60 * s} L{x + 160 * s},{y + 20 * s} L{x - 150 * s},{y + 20 * s} Z" fill="{hull}"/>')
    out += poly([(x - 10 * s, y - 50 * s), (x - 10 * s, y - 330 * s), (x + 190 * s, y - 70 * s)], sail)
    out += poly([(x - 30 * s, y - 50 * s), (x - 30 * s, y - 250 * s), (x - 170 * s, y - 60 * s)], sail)
    return out

def waves(y, fill, n=12, amp=18):
    d, step = f'M0,{H} L0,{y}', W / n
    for i in range(n):
        d += f' Q{i * step + step / 2},{y - amp if i % 2 == 0 else y + amp} {(i + 1) * step},{y}'
    return f'<path d="{d} L{W},{H} Z" fill="{fill}"/>'


# ---------- posts ----------
# each: art (svg), colours, the text, and where the text block sits
POSTS = [
    dict(name='hala-bahrain', bg=COBALT, ink=CREAM, acc='#ffb98a', soft='#c8d2f2', mark='dot',
         art=lambda: hexframe(COBALT, ORANGE, [GREEN, PINK, TEAL, ORANGE]) + gate(540, 1150, 1.05, '#2c4fc8', COBALT),
         kick='Manama · Muharraq · Riffa', big='هلا بالبحرين', size=150, tr='hala bil-baḥrain', en='Welcome to Bahrain',
         note='Learn the Arabic Bahrain really speaks:<br>short lessons, real Bahraini voices, free.', top=150),
    dict(name='shakhbaarak', bg=RED, ink=CREAM, acc=CREAM, soft='#ffd9cf', mark='dot',
         art=lambda: f'<rect width="{W}" height="{H}" fill="{RED}"/>' + grid(40, 2, ['#f4efe8', '#cfc8bf', '#a39d96', '#e8e2da', '#7d7873']),
         kick='Bahraini word', big='شخبارك؟', size=190, tr='shakhbaarak?', en='How are you?',
         note='Literally “what’s your news?”, the everyday Bahraini hello. Answer with <b>الحمد لله</b> (al-ḥamdu lillaah).', top=400),
    dict(name='ma-fee-mushkila', bg=BLUE, ink='#ffffff', acc='#ffffff', soft='#cfd2ff', mark='sq',
         art=lambda: f'<rect width="{W}" height="{H}" fill="{BLUE}"/>' + grid(860, 2, ['#ffffff', '#c9ccf5', '#8f95e8', '#e6e8ff', '#6b72dd']),
         kick='Bahraini phrase', big='ما في مشكلة', size=150, tr='ma fee mushkila', en='No problem',
         note='Bahrainis say <b>ما في</b> (ma fee) for “there isn’t”, where Kuwaitis say <b>ماكو</b>.', top=130),
    dict(name='souq', bg='#d9282d', ink='#fff3e6', acc='#ffd2e6', soft='#ffd2e6', mark='ring',
         art=lambda: (f'<rect width="{W}" height="{H}" fill="#d9282d"/>' + woven(0, False, '#b81f2a', NAVY, PINK)
                      + woven(H - 136, True, '#b81f2a', NAVY, PINK)),
         kick='At the souq in Manama', big='بكم هذا؟', size=170, tr='bkam haadha?', en='How much is this?',
         note='Then bargain: <b>آخر سعر؟</b> (aakhir siʿir?), “your best price?” And if it’s too much: <b>غالي علي</b> (ghaali ʿalay).', top=190),
    dict(name='gargaoon', bg=ORANGE, ink='#2a1208', acc=NAVY, soft='#4a1d0e', mark='dot',
         art=lambda: (f'<rect width="{W}" height="{H}" fill="{ORANGE}"/>'
                      + ''.join(star8(x, y, r, c) for x, y, r, c in [(120, 140, 70, PINK), (960, 210, 90, COBALT), (180, 1160, 85, GREEN),
                                                                   (930, 1120, 70, PINK), (90, 640, 40, COBALT), (1000, 700, 46, GREEN),
                                                                   (300, 70, 30, CREAM), (800, 60, 26, CREAM), (760, 1270, 30, CREAM)])),
         kick='Mid-Ramadan in Bahrain', big='قرقاعون', size=170, tr='gargaʿoon', en='Gergean night',
         note='On the 15th night of Ramadan, children in traditional clothes go door to door singing, and get sweets and nuts.', top=300),
    dict(name='pearl-diving', bg='#0d5f63', ink=CREAM, acc='#f4c86a', soft='#bfe0dc', mark='dot',
         art=lambda: (f'<rect width="{W}" height="{H}" fill="#0d5f63"/>' + waves(1110, '#0a4c50') + waves(1180, '#083e42', 9, 22)
                      + dhow(540, 1110, .8, '#f4c86a', CREAM)
                      + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{CREAM}"/>' for x, y, r in
                                [(130, 1230, 12), (210, 1270, 8), (880, 1220, 10), (960, 1280, 14), (540, 1290, 9)])),
         kick='Bahrain before oil', big='الغوص', size=180, tr='il-ghooṣ', en='Pearl diving',
         note='The divers brought up oysters, and the <b>نوخذة</b> (nookhadha) was the ship’s captain.', top=110),
]

CSS = f'''*{{box-sizing:border-box;margin:0;padding:0}}html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{font-family:"Readex Pro",sans-serif;position:relative;background:var(--bg);color:var(--ink)}}
#art{{position:absolute;left:0;top:0}}
.wrap{{position:absolute;left:110px;right:110px;display:flex;flex-direction:column;align-items:center;text-align:center}}
.kick{{font-family:"Fraunces",serif;font-weight:700;font-size:34px;letter-spacing:1px;color:var(--soft)}}
.title{{display:flex;align-items:center;gap:40px;margin-top:22px}}
.mk{{width:34px;height:34px;flex:none}}.mk.dot{{border-radius:50%;background:var(--ink)}}.mk.sq{{background:var(--ink)}}.mk.ring{{border-radius:50%;border:6px solid var(--ink)}}
.big{{font-family:"Amiri",serif;font-weight:700;line-height:1.45;direction:rtl;white-space:nowrap}}
.out .big{{color:transparent;-webkit-text-stroke:5px var(--ink)}}
.tr{{font-family:"Fraunces",serif;font-weight:700;font-size:52px;color:var(--acc);margin-top:6px}}
.en{{font-family:"Fraunces",serif;font-weight:800;font-size:74px;line-height:1.05;margin-top:10px}}
.note{{font-size:30px;line-height:1.5;color:var(--soft);margin-top:34px;max-width:800px;text-wrap:balance}}.note b{{color:var(--ink);font-family:"Amiri",serif;font-size:36px;direction:rtl;unicode-bidi:isolate}}
.foot{{position:absolute;left:0;right:0;bottom:var(--fb);display:flex;align-items:center;justify-content:center;gap:20px}}
.foot img{{width:70px;height:70px;border-radius:16px}}
.foot .u{{font-family:"Fraunces",serif;font-weight:800;font-size:42px;color:var(--ink)}}
.foot .s{{font-size:24px;color:var(--soft);text-align:left;line-height:1.2}}
.pill{{display:inline-flex;align-items:center;gap:20px;padding:14px 30px 14px 16px;border-radius:60px;background:var(--pill)}}'''


def post(p):
    mk = f'<span class="mk {p["mark"]}"></span>'
    art = f'<svg id="art" width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">{p["art"]()}</svg>'
    # footer sits on a pill of the background colour where art runs under it
    fb = {'souq': 170, 'hala-bahrain': 60, 'pearl-diving': 70, 'ma-fee-mushkila': 70}.get(p['name'], 80)
    body = (f'<div class="wrap" style="top:{p["top"]}px"><div class="kick">{p["kick"]}</div>'
            f'<div class="title">{mk}<div class="big" style="font-size:{p["size"]}px">{p["big"]}</div>{mk}</div>'
            f'<div class="tr">{p["tr"]}</div><div class="en">{p["en"]}</div><div class="note">{p["note"]}</div></div>'
            f'<div class="foot"><span class="pill"><img src="{LOGO}" alt=""><span class="u">learnkhaleeji.com</span></span></div>')
    style = (f'--bg:{p["bg"]};--ink:{p["ink"]};--acc:{p["acc"]};--soft:{p["soft"]};--fb:{fb}px;'
             f'--pill:{p["bg"]}')
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}<style>{CSS}</style><title>Hala · {p["name"]}</title></head>'
            f'<body class="{"out" if p.get("outline") else ""}" style="{style}">{art}{body}</body></html>')


if __name__ == '__main__':
    for i, p in enumerate(POSTS, 1):
        f = HERE.parent / 'bahrain' / 'festival' / f'post-{i}-{p["name"]}.html'
        f.write_text(post(p))
        subprocess.run(['node', str(HERE / 'shot.mjs'), str(f), str(f.with_suffix('.png'))], check=True)
        print(f.with_suffix('.png').name)
