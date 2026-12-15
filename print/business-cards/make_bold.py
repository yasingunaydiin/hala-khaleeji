"""Bold, Gulf-focused business cards: big Arabic display lettering in the spirit of festival posters
like Muharraq Nights. Same size and shape as make.py (55 x 85 mm, rounded top corners, square bottom),
same QR code and logo. Writes bold-<design>.html/.pdf and an A4 sheet of 9 for each.
Run:  python3 make_bold.py   (needs Google Chrome)"""
import math
from make import ROOT, W, H, K, CLIP, CUT, SHEET, grab, pdf

FONTS = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700'
         '&family=Lalezar&family=Kufam:wght@900&family=Aref+Ruqaa:wght@700&family=Rakkas&display=swap">')


def star(x, y, r, fill):
    """an eight-point star (khatam): two squares, one turned 45 degrees"""
    pts = lambda a0: ' '.join(f'{x + r * math.cos(a0 + k * math.pi / 2):.2f},{y + r * math.sin(a0 + k * math.pi / 2):.2f}' for k in range(4))
    return f'<polygon points="{pts(0)}" fill="{fill}"/><polygon points="{pts(math.pi / 4)}" fill="{fill}"/>'


def sadu_band(y, h, cols, step=4.0):
    """a Sadu-weave style band: a row of diamonds with a stripe above and below"""
    a, b, c = cols
    out = f'<rect x="0" y="{y}" width="{W}" height="{h}" fill="{a}"/>'
    out += f'<rect x="0" y="{y + .5}" width="{W}" height=".5" fill="{c}"/><rect x="0" y="{y + h - 1}" width="{W}" height=".5" fill="{c}"/>'
    m, hh = y + h / 2, (h - 2.6) / 2
    for i in range(-1, int(W / step) + 2):
        cx = i * step + step / 2
        out += f'<polygon points="{cx - step / 2},{m} {cx},{m - hh} {cx + step / 2},{m} {cx},{m + hh}" fill="{b}"/>'
        out += f'<polygon points="{cx - step / 5},{m} {cx},{m - hh * .4} {cx + step / 5},{m} {cx},{m + hh * .4}" fill="{c}"/>'
    return out


def side_sadu(x0, w, cols, step=4.0):
    """the same weave, running down one side"""
    a, b, c = cols
    out = f'<rect x="{x0}" y="0" width="{w}" height="{H}" fill="{a}"/>'
    m, hw = x0 + w / 2, (w - 1.6) / 2
    for i in range(-1, int(H / step) + 2):
        cy = i * step + step / 2
        out += f'<polygon points="{m},{cy - step / 2} {m + hw},{cy} {m},{cy + step / 2} {m - hw},{cy}" fill="{b}"/>'
        out += f'<polygon points="{m},{cy - step / 5} {m + hw * .4},{cy} {m},{cy + step / 5} {m - hw * .4},{cy}" fill="{c}"/>'
    return out


def arches(y, h, n, fill, line):
    """a row of pointed arches, like the doorways of old Muharraq houses"""
    w = W / n
    out = f'<rect x="0" y="{y}" width="{W}" height="{H - y}" fill="{line}"/>'
    for i in range(n):
        x = i * w + .7
        ww = w - 1.4
        top = y + 1
        out += (f'<path d="M{x},{H} L{x},{top + ww * .55} Q{x},{top + ww * .1} {x + ww / 2},{top} '
                f'Q{x + ww},{top + ww * .1} {x + ww},{top + ww * .55} L{x + ww},{H} Z" fill="{fill}"/>')
    return out


def pearls(cx, cy, r, a0, a1, n, fill):
    """a curved string of pearls"""
    return ''.join(f'<circle cx="{cx + r * math.cos(a0 + (a1 - a0) * k / (n - 1)):.2f}" '
                   f'cy="{cy + r * math.sin(a0 + (a1 - a0) * k / (n - 1)):.2f}" r=".55" fill="{fill}"/>' for k in range(n))


DESIGNS = {
    # festival night: big yellow Lalezar with a pink shadow, stars, and a row of Muharraq doorways
    'muharraq': dict(
        bg='#17183b', ink='#fbf3e4', acc='#ffc83d', soft='#c9c6ea', hero='هلا', font='Lalezar', size=58,
        heroc='#ffc83d', shadow='.9mm .9mm 0 #ff4f9a', pad='6mm 4mm 12mm', lh=1.0,
        art=lambda: ''.join(star(x, y, r, f) for x, y, r, f in [
            (6, 7, 2.2, '#2a2c68'), (48, 11, 3, '#2a2c68'), (9, 34, 1.6, '#2a2c68'), (47, 40, 1.8, '#2a2c68'),
            (13, 18, .8, '#ffc83d'), (44, 25, .7, '#ff4f9a'), (6, 55, .7, '#ffc83d'), (50, 60, .8, '#ff4f9a')])
            + arches(76, 9, 6, '#ff4f9a', '#17183b')),
    # square Kufic: a huge cream هلا on coral, Sadu bands top and bottom
    'kufi': dict(
        bg='#e2553b', ink='#2a1208', acc='#2a1208', soft='#4a1d0e', hero='هلا', font='Kufam', size=44, weight=900,
        heroc='#fbf1dc', shadow='none', pad='7mm 4mm 7mm', lh=1.05,
        art=lambda: sadu_band(0, 6.5, ('#2a1208', '#fbf1dc', '#e9a21b')) + sadu_band(H - 6.5, 6.5, ('#2a1208', '#fbf1dc', '#e9a21b'))),
    # Ruqaa calligraphy: the Gulf welcome هلا وغلا in gold on teal, with strings of pearls
    'ruqaa': dict(
        bg='#0d5f63', ink='#fbf3e4', acc='#f4c86a', soft='#bfe0dc', hero='هلا وغلا', font='Aref Ruqaa', size=40, weight=700,
        heroc='#f4c86a', shadow='none', pad='4mm 4mm 6mm', lh=1.25,
        art=lambda: pearls(0, 0, 14, 0, math.pi / 2, 12, '#f6efe3') + pearls(W, 0, 14, math.pi / 2, math.pi, 12, '#f6efe3')
            + pearls(0, 0, 10, 0, math.pi / 2, 9, '#f4c86a') + pearls(W, 0, 10, math.pi / 2, math.pi, 9, '#f4c86a')
            + pearls(0, H, 7, -math.pi / 2, 0, 6, '#f6efe3') + pearls(W, H, 7, math.pi, 1.5 * math.pi, 6, '#f6efe3')),
    # Sadu weave: a bold red هلا on sand, woven bands down both sides
    'sadu': dict(
        bg='#f3e6cf', ink='#2b1a12', acc='#a3201b', soft='#6b4a3a', hero='هلا', font='Rakkas', size=66,
        heroc='#a3201b', shadow='none', pad='4mm 8mm 5mm', lh=1.05,
        art=lambda: side_sadu(0, 6, ('#2b1a12', '#a3201b', '#f3e6cf')) + side_sadu(W - 6, 6, ('#2b1a12', '#a3201b', '#f3e6cf'))),
}

CSS = f'''*{{box-sizing:border-box;margin:0;padding:0}}html,body{{-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:"Readex Pro",sans-serif}}
.card{{width:{W}mm;height:{H}mm;position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:var(--bg);color:var(--ink);clip-path:url(#arch)}}
.frame{{position:absolute;left:0;top:0;width:{W}mm;height:{H}mm;z-index:-1}}
.hero{{direction:rtl;white-space:nowrap}}
.ars{{direction:rtl;font-size:8.4pt;font-weight:700;color:var(--ink);margin-top:.6mm}}
.ens{{font-size:6.4pt;color:var(--soft);margin-top:.4mm}}
.qr{{position:relative;background:#fff;border-radius:1.6mm;box-sizing:content-box;width:29mm;height:29mm;padding:1.5mm;margin-top:2.4mm}}.qr svg{{display:block;width:100%;height:100%}}
.qr .mid{{position:absolute;left:50%;top:50%;width:6.5mm;height:6.5mm;transform:translate(-50%,-50%);border-radius:1.3mm;outline:.8mm solid #fff}}
.cta{{font-size:6.3pt;font-weight:600;margin-top:1.8mm}}.url{{font-size:8pt;font-weight:700;color:var(--acc);margin-top:.2mm}}
.also{{font-size:5.2pt;line-height:1.3;color:var(--soft);margin-top:.5mm}}'''


def card(c, d, q):
    hero = (f'<div class="hero" style="font-family:\'{d["font"]}\';font-size:{d["size"]}pt;font-weight:{d.get("weight", 400)};'
            f'line-height:{d["lh"]};color:{d["heroc"]};text-shadow:{d["shadow"]}">{d["hero"]}</div>')
    art = (f'<svg class="frame" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">{d["art"]()}</svg>')
    inside = (f'{hero}<div class="ars">تعلّم اللهجة البحرينية مجاناً</div><div class="ens">Learn Bahraini Arabic, free</div>'
              f'<div class="qr">{q["qr"]}<img class="mid" src="{q["mid"]}" alt=""></div>'
              f'<div class="cta">Scan to start your first lesson</div><div class="url">learnkhaleeji.com</div>'
              f'<div class="also">Also Kuwaiti, Qatari, Emirati,<br>Omani and Saudi</div>')
    style = f'--bg:{d["bg"]};--ink:{d["ink"]};--acc:{d["acc"]};--soft:{d["soft"]};padding:{d["pad"]}'
    return f'<div class="card" style="{style}">{art}{inside}</div>'


def page(title, css, body):
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}<style>{CSS}\n{css}</style>'
            f'<title>{title}</title></head><body>{CLIP}{body}</body></html>')


if __name__ == '__main__':
    q = grab('cream')
    for c, d in DESIGNS.items():
        one = ROOT / 'bold' / f'bold-{c}.html'
        one.write_text(page(f'Hala business card (bold, {c})', f'@page{{size:{W}mm {H}mm;margin:0}}', card(c, d, q)))
        pdf(one)
        a4 = ROOT / 'bold' / f'bold-{c}-a4.html'
        cells = ''.join(f'<div class="cell">{card(c, d, q)}{CUT}</div>' for _ in range(9))
        a4.write_text(page(f'Hala business cards (bold, {c}), A4', SHEET, f'<div class="grid">{cells}</div>'))
        pdf(a4)
        print(c, 'done')
