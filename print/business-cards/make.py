"""Business-card versions of the Hala QR cards (../qr-cards/qr-card-*.html): 55 x 85 mm, portrait,
rounded top corners and a straight, square bottom. Takes the colours, patterns, logo and QR code from the
square cards, writes one HTML + PDF per design and an A4 sheet of 9 with cut lines.
Run:  python3 make.py   (needs Google Chrome)"""
import re, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
HERE = ROOT / 'classic'          # where the cards are written
SRC = ROOT.parent / 'qr-cards'   # the original 10 x 10 cm cards
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
W, H = 55, 85          # card size in mm
K = 5                  # radius of the two rounded top corners, in mm
ARCH = f'M0,{H} L0,{K} A{K},{K} 0 0 1 {K},0 L{W - K},0 A{K},{K} 0 0 1 {W},{K} L{W},{H} Z'
kx, ky = K / W, K / H
ARCH_BB = (f'M0,1 L0,{ky:.4f} A{kx:.4f},{ky:.4f} 0 0 1 {kx:.4f},0 L{1 - kx:.4f},0 '
           f'A{kx:.4f},{ky:.4f} 0 0 1 1,{ky:.4f} L1,1 Z')   # same shape, 0..1 units

# designs with a patterned stripe down each side
SIDE = {
    'garden': {}, 'night': {}, 'sunset': {},
}
BOTTOM = ['cream', 'dark']   # designs with a pattern along the bottom edge
S = 0.5                      # side stripes are drawn at half the square card's size


def grab(c):
    s = (SRC / f'qr-card-{c}.html').read_text()
    fr0 = s.index('class="frame"')
    frame = s[fr0:s.index('</svg>', fr0)]
    inner = frame[frame.index('>', frame.index('clip-path="url(')) + 1:]
    inner = inner[:inner.rindex('</g>')]
    qr = re.search(r'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 41".*?</svg>', s, re.S).group(0)
    mid = re.search(r'<img class="mid" src="([^"]+)"', s).group(1)
    logo = re.search(r'<img class="logo" src="([^"]+)"', s)
    style = re.search(r'<div class="card[^"]*"(?: style="([^"]*)")?', s).group(1) or ''
    vars_ = dict(re.findall(r'(--\w+):(#[0-9a-fA-F]+)', style))
    return dict(inner=inner, qr=qr, mid=mid, logo=logo.group(1) if logo else mid, vars=vars_)


def frame(c, d):
    if c in SIDE:
        left = d['inner'].split('<g transform="translate(100 0) scale(-1 1)">')[0]
        # the square card's stripe covers y -10..120 and repeats every 100 units, so two copies fill 85 mm
        col = ''.join(f'<g transform="translate(0 {y}) scale({S})">{left}</g>' for y in (0, 50))
        # the stripe's base colour runs the full height underneath, so no line shows where the two copies meet
        base = re.search(r'<rect x="0" y="0" width="([\d.]+)" height="100" fill="(#\w+)"', left)
        col = f'<rect x="0" y="0" width="{float(base.group(1)) * S}" height="{H}" fill="{base.group(2)}"/>' + col
        body = f'{col}<g transform="translate({W} 0) scale(-1 1)">{col}</g>'
        defs = ''
    else:
        # the bottom pattern, shrunk to the card's width and set on its bottom edge
        sc = W / 100
        body = f'<g transform="translate(0 {H - 100 * sc}) scale({sc})">{d["inner"]}</g>'
        acc = '#e9a21b' if c == 'dark' else d['vars'].get('--acc', '#b3261e')
        bot = 88.6 * sc + H - 100 * sc
        r = K - 2
        line = f'M2,{bot} L2,{K} A{r},{r} 0 0 1 {K},2 L{W - K},2 A{r},{r} 0 0 1 {W - 2},{K} L{W - 2},{bot}'
        body += f'<path d="{line}" fill="none" stroke="{acc}" stroke-width=".45"/>'
        defs = ''
    return (f'<svg class="frame" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
            f'<defs>{defs}</defs>{body}</svg>')


CSS = f'''*{{box-sizing:border-box;margin:0;padding:0}}html,body{{-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:"Readex Pro",sans-serif}}
.card{{width:{W}mm;height:{H}mm;position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:var(--bg);color:var(--ink);clip-path:url(#arch)}}
.frame{{position:absolute;left:0;top:0;width:{W}mm;height:{H}mm;z-index:-1}}
.logo{{width:9mm;height:9mm;border-radius:2mm}}
.name{{font-weight:700;font-size:13pt;line-height:1;margin-top:1.4mm}}.name .ar{{font-family:"Noto Naskh Arabic",serif;color:var(--acc);font-size:12pt}}
.tag{{font-size:6.6pt;color:var(--soft);margin-top:1mm}}
.qr{{position:relative;background:#fff;border-radius:1.6mm;box-sizing:content-box;width:32mm;height:32mm;padding:1.6mm;margin-top:2.6mm}}.qr svg{{display:block;width:100%;height:100%}}
.qr .mid{{position:absolute;left:50%;top:50%;width:7mm;height:7mm;transform:translate(-50%,-50%);border-radius:1.4mm;outline:.8mm solid #fff}}
.cta{{font-size:6.6pt;font-weight:600;margin-top:2mm}}.url{{font-size:8pt;font-weight:700;color:var(--acc);margin-top:.3mm}}
.also{{font-size:5.4pt;line-height:1.3;color:var(--soft);margin-top:.7mm;max-width:46mm}}
.d{{--bg:#1d1512;--ink:#f3eae0;--acc:#e9a21b;--soft:#cbbcab}}
.d .ar1{{font-family:"Noto Naskh Arabic",serif;font-size:17pt;color:#e9a21b;line-height:1.1}}.d h1{{font-size:8.6pt;font-weight:700;margin-top:.6mm}}
.d .qr{{margin-top:2.6mm}}.d .cta{{font-weight:400;color:var(--soft)}}'''
FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&family=Noto+Naskh+Arabic:wght@700&display=swap">'
CLIP = (f'<svg width="0" height="0" style="position:absolute"><clipPath id="arch" clipPathUnits="objectBoundingBox">'
        f'<path d="{ARCH_BB}"/></clipPath></svg>')


def card(c, d):
    qr = f'<div class="qr">{d["qr"]}<img class="mid" src="{d["mid"]}" alt=""></div>'
    if c == 'dark':
        inside = (f'<div class="ar1">هلا بالبحرين</div><h1>Learn Bahraini Arabic, free</h1>{qr}'
                  f'<div class="cta">Scan to start your first lesson</div><div class="url">learnkhaleeji.com</div>'
                  f'<div class="also">Also Kuwaiti, Qatari, Emirati,<br>Omani and Saudi</div>')
        return f'<div class="card d" style="padding:4mm 4mm 9mm">{frame(c, d)}{inside}</div>'
    style = ';'.join(f'{k}:{v}' for k, v in d['vars'].items())
    pad = '0 6mm' if c in SIDE else '4mm 4mm 9mm'
    inside = (f'<img class="logo" src="{d["logo"]}" alt=""><div class="name">Hala <span class="ar">هلا</span></div>'
              f'<div class="tag">Learn Bahraini Arabic, free</div>{qr}'
              f'<div class="cta">Scan to start your first lesson</div><div class="url">learnkhaleeji.com</div>'
              f'<div class="also">Also Kuwaiti, Qatari, Emirati,<br>Omani and Saudi</div>')
    return f'<div class="card" style="padding:{pad};{style}">{frame(c, d)}{inside}</div>'


def page(title, css, body):
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}<style>{CSS}\n{css}</style>'
            f'<title>{title}</title></head><body>{CLIP}{body}</body></html>')


def pdf(html):
    out = html.with_suffix('.pdf')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=8000',
                    f'--print-to-pdf={out}', html.as_uri()], check=True, capture_output=True)


CUT = (f'<svg class="cut" viewBox="-.3 -.3 {W + .6} {H + .6}"><path d="{ARCH}" fill="none" stroke="#999" '
       f'stroke-width=".2" stroke-dasharray="1 .8"/></svg>')
SHEET = (f'@page{{size:A4;margin:0}}.grid{{width:210mm;height:296mm;display:grid;grid-template-columns:repeat(3,{W}mm);'
         f'grid-auto-rows:{H}mm;gap:6mm;justify-content:center;align-content:center}}'
         f'.cell{{position:relative}}.cut{{position:absolute;left:-.3mm;top:-.3mm;width:{W + .6}mm;height:{H + .6}mm}}')

if __name__ == "__main__":
    for c in list(SIDE) + BOTTOM:
        d = grab(c)
        one = HERE / f'business-card-{c}.html'
        one.write_text(page(f'Hala business card ({c})', f'@page{{size:{W}mm {H}mm;margin:0}}', card(c, d)))
        pdf(one)
        a4 = HERE / f'business-cards-{c}-a4.html'
        cells = ''.join(f'<div class="cell">{card(c, d)}{CUT}</div>' for _ in range(9))
        a4.write_text(page(f'Hala business cards ({c}), A4', SHEET, f'<div class="grid">{cells}</div>'))
        pdf(a4)
        print(c, 'done')
