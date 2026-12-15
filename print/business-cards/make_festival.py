"""Festival-style business cards, inspired by the look of Bahrain's heritage festivals: flat saturated colour,
big geometric shapes (hexagons, eight-point stars, triangles), a bilingual title between two dots or squares,
and woven bands of triangles and diamonds. Same size and shape as make.py, same QR code and logo.
Writes festival/festival-<design>.html/.pdf and an A4 sheet of 9 for each.
Run:  python3 make_festival.py   (needs Google Chrome)"""
import math
from make import ROOT, W, H, CLIP, CUT, SHEET, grab, pdf

OUT = ROOT / 'festival'
FONTS = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700'
         '&family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Amiri:wght@700&display=swap">')


def poly(pts, fill):
    return f'<polygon points="{" ".join(f"{x:.2f},{y:.2f}" for x, y in pts)}" fill="{fill}"/>'


def ngon(x, y, r, n, fill, a0=0):
    return poly([(x + r * math.cos(a0 + 2 * math.pi * k / n), y + r * math.sin(a0 + 2 * math.pi * k / n)) for k in range(n)], fill)


def star8(x, y, r, fill):
    return ngon(x, y, r * .82, 4, fill) + ngon(x, y, r * .82, 4, fill, math.pi / 4)


def shape(kind, x, y, r, fill):
    """one cell of the shape grid"""
    if kind == 'tri':  return poly([(x, y - r), (x + r, y + r * .8), (x - r, y + r * .8)], fill)
    if kind == 'tri2': return poly([(x, y + r), (x + r, y - r * .8), (x - r, y - r * .8)], fill)
    if kind == 'star': return star8(x, y, r * 1.1, fill)
    if kind == 'hex':  return ngon(x, y, r, 6, fill, math.pi / 6)
    if kind == 'dot':  return f'<circle cx="{x}" cy="{y}" r="{r * .9}" fill="{fill}"/>'
    if kind == 'sq':   return f'<rect x="{x - r * .8}" y="{y - r * .8}" width="{r * 1.6}" height="{r * 1.6}" fill="{fill}"/>'
    if kind == 'dia':  return ngon(x, y, r, 4, fill)
    if kind == 'arch': return (f'<path d="M{x - r * .8},{y + r * .9} L{x - r * .8},{y - r * .1} '
                               f'A{r * .8},{r * .8} 0 0 1 {x + r * .8},{y - r * .1} L{x + r * .8},{y + r * .9} Z" fill="{fill}"/>')


GRID = [['tri', 'sq', 'tri', 'star', 'tri'],
        ['dot', 'hex', 'star', 'hex', 'dot'],
        ['star', 'tri', 'arch', 'tri2', 'star'],
        ['tri2', 'dia', 'tri', 'dia', 'tri2']]


def grid(tones, top=3.2, rows=3, cell=7.4):
    out, x0 = '', (W - 5 * cell) / 2 + cell / 2
    for r in range(rows):
        for c in range(5):
            out += shape(GRID[r][c], x0 + c * cell, top + cell / 2 + r * cell, cell * .46, tones[(r * 2 + c) % len(tones)])
    return out


def woven(y, flip, base, tri, dia):
    """a band like the festival's painted signs: triangles along the edge and a row of diamonds"""
    s, h = 5.5, 4.2
    out = f'<rect x="0" y="{y}" width="{W}" height="{h + 4.6}" fill="{base}"/>'
    e = y if not flip else y + h + 4.6           # the outer edge
    d = 1 if not flip else -1
    for i in range(-1, int(W / s) + 2):
        x = i * s
        out += poly([(x, e), (x + s, e), (x + s / 2, e + d * h)], tri)
        out += ngon(x, e + d * (h + 1.4), 2.3, 4, dia)
    return out


def hexframe():
    """cobalt card edged with big coloured hexagons, as on the festival's printed cards"""
    cols = ['#2f8a4e', '#f06aa8', '#78c6cf', '#f26b2a']
    out = f'<rect width="{W}" height="{H}" fill="#f26b2a"/>'
    out += poly([(9, 0), (W - 9, 0), (W - 3, 12), (W - 3, H - 12), (W - 9, H), (9, H), (3, H - 12), (3, 12)], '#1f3fb4')
    for i, y in enumerate(range(-4, int(H) + 10, 13)):
        out += ngon(-1.5, y, 6.2, 6, cols[i % 4]) + ngon(W + 1.5, y + 6.5, 6.2, 6, cols[(i + 2) % 4])
    out += poly([(9, 0), (W - 9, 0), (W - 3, 12), (W - 3, H - 12), (W - 9, H), (9, H), (3, H - 12), (3, 12)], 'none')
    return out


DESIGNS = {
    # cobalt with coloured hexagons down both sides
    'cobalt': dict(bg='#1f3fb4', ink='#f7ead8', acc='#ffb98a', soft='#c8d2f2', mark='dot', markc='#f7ead8',
                   art=hexframe, pad='6mm 8mm 5mm'),
    # red, a grid of shapes on top in shades of cream and grey, white dots by the title
    'red': dict(bg='#e5362b', ink='#fff7ef', acc='#fff7ef', soft='#ffd9cf', mark='dot', markc='#fff7ef',
                art=lambda: f'<rect width="{W}" height="{H}" fill="#e5362b"/>' + grid(['#f4efe8', '#cfc8bf', '#a39d96', '#e8e2da', '#7d7873']),
                pad='26mm 4mm 2mm', tight=True),
    # electric blue, the same grid in whites and pale blues, white squares by the title
    'blue': dict(bg='#1c1ce6', ink='#ffffff', acc='#ffffff', soft='#cfd2ff', mark='sq', markc='#ffffff',
                 art=lambda: f'<rect width="{W}" height="{H}" fill="#1c1ce6"/>' + grid(['#ffffff', '#c9ccf5', '#8f95e8', '#e6e8ff', '#6b72dd']),
                 pad='26mm 4mm 2mm', tight=True),
    # a painted sign: red with woven bands of navy triangles and pink diamonds, outlined lettering
    'sign': dict(bg='#d9282d', ink='#fff3e6', acc='#ffd2e6', soft='#ffd2e6', mark='ring', markc='#fff3e6', outline=True,
                 art=lambda: (f'<rect width="{W}" height="{H}" fill="#d9282d"/>'
                              + woven(0, False, '#b81f2a', '#1b2a78', '#ec5aa6') + woven(H - 8.8, True, '#b81f2a', '#1b2a78', '#ec5aa6')),
                 pad='10mm 4mm 10mm'),
}

CSS = f'''*{{box-sizing:border-box;margin:0;padding:0}}html,body{{-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:"Readex Pro",sans-serif}}
.card{{width:{W}mm;height:{H}mm;position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:var(--bg);color:var(--ink);clip-path:url(#arch)}}
.frame{{position:absolute;left:0;top:0;width:{W}mm;height:{H}mm;z-index:-1}}
.title{{display:flex;align-items:center;gap:3.2mm}}
.mk{{width:3.4mm;height:3.4mm;flex:none}}.mk.dot{{border-radius:50%;background:var(--mc)}}.mk.sq{{background:var(--mc)}}.mk.ring{{border-radius:50%;border:.45mm solid var(--mc)}}
.ar{{font-family:"Amiri",serif;font-weight:700;font-size:25pt;line-height:1;direction:rtl}}
.la{{font-family:"Fraunces",serif;font-weight:800;font-size:19pt;line-height:1;margin-top:-.4mm;letter-spacing:.1mm}}
.out .ar,.out .la{{color:transparent;-webkit-text-stroke:.32mm var(--ink)}}
.ars{{direction:rtl;font-size:7.4pt;font-weight:600;margin-top:1.6mm}}
.ens{{font-size:6pt;color:var(--soft);margin-top:.2mm}}
.qr{{position:relative;background:#fff;border-radius:1.4mm;box-sizing:content-box;width:26mm;height:26mm;padding:1.4mm;margin-top:2mm}}.qr svg{{display:block;width:100%;height:100%}}
.qr .mid{{position:absolute;left:50%;top:50%;width:6mm;height:6mm;transform:translate(-50%,-50%);border-radius:1.2mm;outline:.7mm solid #fff}}
.url{{font-family:"Fraunces",serif;font-size:9pt;font-weight:700;color:var(--acc);margin-top:1.6mm}}
.also{{font-size:5pt;line-height:1.3;color:var(--soft);margin-top:.4mm}}
.tight{{justify-content:flex-start}}.tight .ar{{font-size:20pt}}.tight .la{{font-size:15pt}}.tight .qr{{width:24mm;height:24mm;margin-top:1.6mm}}.tight .ars{{margin-top:1.2mm}}.tight .url{{margin-top:1.2mm}}'''


def card(c, d, q):
    mk = f'<span class="mk {d["mark"]}"></span>'
    art = f'<svg class="frame" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">{d["art"]()}</svg>'
    inside = (f'<div class="title">{mk}<div class="ar">هلا</div>{mk}</div><div class="la">Hala</div>'
              f'<div class="ars">تعلّم اللهجة البحرينية مجاناً</div><div class="ens">Learn Bahraini Arabic, free</div>'
              f'<div class="qr">{q["qr"]}<img class="mid" src="{q["mid"]}" alt=""></div>'
              f'<div class="url">learnkhaleeji.com</div>'
              f'<div class="also">Scan to start · also Kuwaiti, Qatari,<br>Emirati, Omani and Saudi</div>')
    style = f'--bg:{d["bg"]};--ink:{d["ink"]};--acc:{d["acc"]};--soft:{d["soft"]};--mc:{d["markc"]};padding:{d["pad"]}'
    return f'<div class="card{" out" if d.get("outline") else ""}{" tight" if d.get("tight") else ""}" style="{style}">{art}{inside}</div>'


def page(title, css, body):
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}<style>{CSS}\n{css}</style>'
            f'<title>{title}</title></head><body>{CLIP}{body}</body></html>')


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    q = grab('cream')
    for c, d in DESIGNS.items():
        one = OUT / f'festival-{c}.html'
        one.write_text(page(f'Hala business card (festival, {c})', f'@page{{size:{W}mm {H}mm;margin:0}}', card(c, d, q)))
        pdf(one)
        a4 = OUT / f'festival-{c}-a4.html'
        cells = ''.join(f'<div class="cell">{card(c, d, q)}{CUT}</div>' for _ in range(9))
        a4.write_text(page(f'Hala business cards (festival, {c}), A4', SHEET, f'<div class="grid">{cells}</div>'))
        pdf(a4)
        print(c, 'done')
