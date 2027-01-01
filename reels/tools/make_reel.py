"""Instagram reels (1080 x 1920, 30 fps) in the Muharraq Nights festival style, voiced with the
course's own Bahraini recordings (public/audio/bh-m and bh-f).
Each phrase is said twice, by the man's then the woman's voice.
Run:  python3 make_reel.py   (needs Google Chrome, Node and ffmpeg)"""
import json, math, re, shutil, subprocess, sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOCIAL = HERE.parent
FEST = SOCIAL / 'bahrain' / 'festival' / 'reels'   # the Bahrain festival reels, the engine's own (voice/ and output)
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(ROOT / 'tools'))
import make_posts as mp
from make_posts import poly, ngon, star8, shape, gate, ORANGE, COBALT, RED, BLUE, PINK, GREEN, TEAL, NAVY, CREAM
from make_audio import audio_id
import sfx

# --4x5: a 1080 x 1350 version (name ends in -4x5), for Meta Business Suite's "Bericht maken", which takes
# videos from 4:5 to 16:9 only and posts them as reels. The layout is the same, a little smaller.
FEED = '--4x5' in sys.argv
W, H, FPS = 1080, (1350 if FEED else 1920), 30
K, Z = H / 1920, (.8 if FEED else 1)      # K: where text blocks start; Z: text size
mp.W, mp.H = W, H            # the post helpers read these
LOGO = mp.LOGO
FONTS = mp.FONTS
AUDIO = ROOT / 'public' / 'audio'


def dur(path):
    out = subprocess.run(['afinfo', str(path)], capture_output=True, text=True).stdout
    return float(re.search(r'estimated duration: ([\d.]+)', out).group(1))


def A(fx, delay, d=.45, extra=''):
    return f'data-a="{fx},{delay},{d}"{extra}'


# ---------- art ----------
def side_column(x, cols, kinds, delay0, r=56, step=200, y0=330):
    out = ''
    for i, y in enumerate(range(y0, H - 380, step)):
        k = kinds[i % len(kinds)]
        out += f'<g {A("pop", delay0 + i * .06, .4)} data-spin="{(-1) ** i * 12}">{shape(k, x, y, r, cols[i % len(cols)])}</g>'
    return out


def band(y, flip, base, tri, dia, delay, s=100, h=74):
    """painted-sign band: triangles on one edge, diamonds behind; slides in from its edge"""
    out = f'<rect x="0" y="{y}" width="{W}" height="{h + 80}" fill="{base}"/>'
    e, d = (y, 1) if not flip else (y + h + 80, -1)
    for i in range(-1, W // s + 2):
        x = i * s
        out += poly([(x, e), (x + s, e), (x + s / 2, e + d * h)], tri) + ngon(x + s / 2, e + d * (h + 26), 34, 4, dia)
    return f'<g {A("down" if not flip else "up", delay, .5)}>{out}</g>'


# Qatar: maroon (عنابي) and white, and the nine white points of its flag
MAROON, ROSE, SAND, GOLD = '#8a1538', '#f3c6d3', '#f7efe6', '#f4c86a'


def serr(y, flip, fill, delay, n=9, h=110, teeth=80):
    """a band with n points along one edge, like Qatar's flag turned on its side; slides in from its edge"""
    step, e, d = W / n, (y + h if not flip else y), (1 if not flip else -1)
    out = f'<rect x="0" y="{y}" width="{W}" height="{h}" fill="{fill}"/>'
    out += ''.join(poly([(i * step, e), ((i + 1) * step, e), (i * step + step / 2, e + d * teeth)], fill) for i in range(n))
    return f'<g {A("down" if not flip else "up", delay, .5)}>{out}</g>'


def intro_art(kind, bg):
    art = f'<rect width="{W}" height="{H}" fill="{bg}"/>'
    if kind == 'qatar':
        return art + serr(0, False, '#ffffff', .1)
    if kind == 'bahrain':    # Bahrain's flag has five white points
        return art + serr(0, False, '#ffffff', .1, n=5, teeth=110)
    cols = [ORANGE, PINK, TEAL, RED, GREEN, CREAM]
    for i, y in enumerate(range(-40, H + 200, 230)):
        art += f'<g {A("pop", .1 + i * .05, .4)}>{ngon(-10, y, 110, 6, cols[i % 5], math.pi / 6)}</g>'
        art += f'<g {A("pop", .15 + i * .05, .4)}>{ngon(W + 10, y + 115, 110, 6, cols[(i + 2) % 5], math.pi / 6)}</g>'
    if kind == 'gate':       # Bab Al Bahrain, the gate into Manama souq
        art += f'<g {A("up", .5, .7)}>{gate(W / 2, H - 230, .8 if FEED else 1.25, CREAM, bg)}</g>'
        art += f'<rect x="0" y="{H - 232}" width="{W}" height="240" fill="{CREAM}" {A("up", .5, .7)}/>'
    elif kind == 'grid':     # the festival shape grid
        art += f'<g {A("up", .5, .7)}>{mp.grid(H - 560, 3, [CREAM, ORANGE, PINK, TEAL, GREEN], cols=6, cell=150)}</g>'
    elif kind == 'sea':      # a dhow on the waves: Bahrain is an island
        art += f'<g {A("up", .5, .8)}>{mp.dhow(W / 2, H - 330, .8 if FEED else 1.2, NAVY, CREAM)}{mp.waves(H - 300, TEAL, n=8, amp=26)}</g>'
    return art


def scene_intro(kick, ar, en, sub, art='gate', bg=COBALT):
    txt = (f'<div class="wrap" style="top:{360 * K:.0f}px">'
           f'<div class="kick" {A("fade", .3)}>{kick}</div>'
           f'<div class="title" {A("pop", .45, .5)}><span class="mk dot"></span><div class="big" style="font-size:150px">{ar}</div><span class="mk dot"></span></div>'
           f'<div class="en" style="font-size:96px" {A("up", .75)}>{en}</div>'
           f'<div class="tr" style="font-size:44px" {A("up", .95)}>{sub}</div></div>')
    fx = [(.22 + i * .1, 'knock', dict(v=.22, f0=260 + 20 * i, f1=110)) for i in range(5)]
    fx += [(.52, 'string', dict(hz=293.7, v=.55, pan=-.3)), (.58, 'string', dict(hz=440, v=.4, pan=.3)),
           (.82, 'tick', {}), (.95, 'knock', dict(v=.75, f0=150, f1=50)), (1.02, 'tick', dict(hz=1760))]
    return dict(bg=bg, ink=CREAM, acc='#ffb98a', soft='#c8d2f2', art=intro_art(art, bg), txt=txt, len=2.8, fx=fx)


def bands(base, tri, dia):
    return lambda: band(0, False, base, tri, dia, .15) + band(H - 154, True, base, tri, dia, .15)

def columns(left, right, kl, kr):
    return lambda: side_column(58, left, kl, .15) + side_column(W - 58, right, kr, .2, y0=435)


SOUQ = [
    dict(ar='بكم هذا؟', tr='bkam haadha?', en='How much<br>is this?', tip='Point at it and ask.',
         bg='#d9282d', ink='#fff3e6', acc='#ffd2e6', soft='#ffd2e6', art=bands('#d9282d', NAVY, PINK)),
    dict(ar='آخر سعر؟', tr='aakhir siʿir?', en='Your best<br>price?', tip='Literally “last price?”',
         bg=ORANGE, ink='#2a1208', acc=NAVY, soft='#4a1d0e',
         art=columns([PINK, BLUE, GREEN, CREAM], [BLUE, GREEN, CREAM, PINK], ['star', 'tri', 'star', 'hex'], ['tri2', 'star', 'hex', 'star'])),
    dict(ar='غالي علي', tr='ghaali ʿalay', en='That’s too<br>expensive for me', tip='Then smile and wait 😉',
         bg=BLUE, ink='#ffffff', acc='#ffd2e6', soft='#cfd2ff',
         art=columns(['#ffffff', '#8d8dff', PINK], ['#8d8dff', PINK, '#ffffff'], ['sq', 'tri', 'dot', 'dia'], ['dot', 'dia', 'sq', 'tri2'])),
]

CATCHUP = [
    dict(ar='شخبارك؟', tr='shakhbaarak?', en='How are you?', tip='Literally “what’s your news?”',
         bg=PINK, ink=NAVY, acc='#fff4e6', soft='#5a1840',
         art=columns([NAVY, ORANGE, CREAM], [ORANGE, CREAM, NAVY], ['hex', 'star', 'tri'], ['star', 'tri2', 'hex'])),
    dict(ar='من زمان ما شفتك', tr='min zamaan ma shiftak', en='Long time<br>no see!', tip='Say it with open arms',
         bg=GREEN, ink=CREAM, acc='#ffd27a', soft='#cfe8d6', art=bands(GREEN, NAVY, '#ffd27a'), size=118),
    dict(ar='نشوفك على خير', tr='nshoofak ʿala khair', en='See you soon', tip='Literally “see you on good things”',
         bg=COBALT, ink=CREAM, acc='#ffb98a', soft='#c8d2f2',
         art=columns([ORANGE, PINK, TEAL], [TEAL, ORANGE, PINK], ['dot', 'arch', 'star'], ['arch', 'star', 'dot']), size=126),
]

# reel 1 in a Bahraini friend's own voice (December 2026): he says bcham (ك as "ch", as the course teaches),
# and adds وايد to the last one. His recording is cut into voice/ (kept out of the repository).
SOUQ_FRIEND = [dict(SOUQ[0], tr='bcham haadha?'), SOUQ[1],
               dict(SOUQ[2], ar='وايد غالي علي', tr='waayid ghaali ʿalay', en='That’s way too<br>expensive for me', size=150)]
def friend(name):
    return [(FEST / 'voice' / f'{name}-{k}a.wav', FEST / 'voice' / f'{name}-{k}b.wav') for k in (1, 2, 3)]

EVERYDAY = [
    dict(ar='يلا', tr='yalla', en='Let’s go!', tip='…or “hurry up!”',
         bg=RED, ink=CREAM, acc='#ffd2e6', soft='#ffd9cf', art=bands(RED, NAVY, PINK), size=220),
    dict(ar='انزين', tr='inzain', en='OK / alright then', tip='The Gulf’s go-to “okay”',
         bg=TEAL, ink=NAVY, acc='#fff4e6', soft='#1b4a5a',
         art=columns([NAVY, CREAM, PINK], [PINK, NAVY, CREAM], ['sq', 'tri', 'dia'], ['tri2', 'dia', 'sq']), size=220),
    dict(ar='إن شاء الله', tr='inshallah', en='God willing', tip='For any plan, from tonight to next year',
         bg=ORANGE, ink='#2a1208', acc=NAVY, soft='#4a1d0e',
         art=columns([PINK, BLUE, GREEN], [BLUE, GREEN, PINK], ['star', 'hex', 'star'], ['hex', 'star', 'hex']), size=170),
]


def scene_phrase(i, n, p, length, pulses, tip_at):
    art = f'<rect width="{W}" height="{H}" fill="{p["bg"]}"/>' + p['art']()
    pulse = ' data-p="' + ';'.join(f'{a:.2f},{b:.2f}' for a, b in pulses) + '"'
    txt = (f'<div class="wrap" style="top:{560 * K:.0f}px">'
           f'<div class="kick" {A("fade", .3)}>{i} / {n}</div>'
           f'<div class="title" {A("pop", .4, .5)}><span class="mk dot"{pulse}></span>'
           f'<div class="big" style="font-size:{p.get("size", 176)}px"{pulse.replace("data-p", "data-q")}>{p["ar"]}</div><span class="mk dot"{pulse}></span></div>'
           f'<div class="tr" {A("up", .7)}>{p["tr"]}</div>'
           f'<div class="en" {A("up", .85)}>{p["en"]}</div>'
           f'<div class="note" {A("fade", tip_at)}>{p["tip"]}</div></div>')
    note = [392, 440, 523.3, 587.3][i - 1]          # each phrase a step higher: G, A, C, D
    fx = [(-.08, 'swish', dict(dur=.6)), (.3, 'knock', dict(v=.4)), (.5, 'string', dict(hz=note, v=.6)),
          (.78, 'tick', dict(v=.08)), (tip_at + .05, 'tick', dict(v=.07, hz=2093))]
    return dict(bg=p['bg'], ink=p['ink'], acc=p['acc'], soft=p['soft'], art=art, txt=txt, len=length, fx=fx)


def scene_outro(save, bg=COBALT, line='Learn the Arabic Bahrain speaks.<br>Free to start.', cols=None, shapes=True):
    art = f'<rect width="{W}" height="{H}" fill="{bg}"/>'
    cols = cols or [ORANGE, PINK, TEAL, RED, GREEN, CREAM]
    kinds = ['tri', 'sq', 'star', 'hex', 'dot', 'tri2']
    for r, y in enumerate((260 * K, H - 300 * (.75 if FEED else 1)) if shapes else ()):
        for c in range(6):
            x = 90 + c * 180
            art += f'<g {A("pop", .1 + (c + r) * .05, .4)} data-spin="{(-1) ** c * 15}">{shape(kinds[(c + r * 3) % 6], x, y, 70, cols[(c + r * 2) % 6])}</g>'
    txt = (f'<div class="wrap" style="top:{560 * K:.0f}px">'
           f'<img class="biglogo" src="{LOGO}" {A("pop", .3, .5)}>'
           f'<div class="en" style="font-size:92px;margin-top:50px" {A("up", .5)}>learnkhaleeji.com</div>'
           f'<div class="tr" style="font-size:54px;margin-top:24px" {A("up", .7)}>{line}</div>'
           f'<div class="note" style="margin-top:60px;font-size:44px" {A("fade", 1.1)}>{save}</div></div>')
    fx = [(-.08, 'swish', dict(dur=.6))] + [(.22 + c * .05, 'knock', dict(v=.18, f0=240 + 25 * c, f1=100)) for c in range(7 if shapes else 0)]
    fx += [(.42, 'string', dict(hz=392, v=.5, pan=-.3)), (.54, 'string', dict(hz=523.3, v=.5)),
           (.68, 'string', dict(hz=659.3, v=.55, pan=.3)), (.75, 'tick', {}), (1.2, 'tick', dict(v=.07, hz=2093))]
    return dict(bg=bg, ink=CREAM, acc='#ffb98a' if bg == COBALT else GOLD, soft='#c8d2f2' if bg == COBALT else ROSE, art=art, txt=txt, len=3.2, fx=fx)


CSS = f'''*{{box-sizing:border-box;margin:0;padding:0}}html,body{{width:{W}px;height:{H}px;overflow:hidden;background:#000}}
body{{font-family:"Readex Pro",sans-serif}}
.sc{{position:absolute;inset:0;background:var(--bg);color:var(--ink);visibility:hidden;will-change:transform}}
svg{{position:absolute;left:0;top:0}} svg g,svg rect{{transform-box:fill-box;transform-origin:center}}
.wrap{{position:absolute;left:90px;right:90px;zoom:{Z};display:flex;flex-direction:column;align-items:center;text-align:center}}
.kick{{font-family:"Fraunces",serif;font-weight:700;font-size:44px;letter-spacing:1px;color:var(--soft)}}
.title{{display:flex;align-items:center;gap:44px;margin-top:30px}}
.mk{{width:40px;height:40px;flex:none;border-radius:50%;background:var(--ink)}}
.big{{font-family:"Amiri",serif;font-weight:700;line-height:1.45;direction:rtl;unicode-bidi:isolate;white-space:nowrap}}
.tr{{font-family:"Fraunces",serif;font-weight:700;font-size:64px;color:var(--acc);margin-top:10px}}
.en{{font-family:"Fraunces",serif;font-weight:800;font-size:100px;line-height:1.05;margin-top:24px}}
.note{{font-size:40px;line-height:1.4;color:var(--soft);margin-top:60px}}
.biglogo{{width:260px;height:260px;border-radius:56px}}'''

JS = r'''
const S=[...document.querySelectorAll('.sc')], TL=TIMES;
const cl=x=>Math.min(1,Math.max(0,x)), out3=x=>1-Math.pow(1-cl(x),3);
const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
function render(t){
  S.forEach((s,i)=>{
    const st=TL[i], nx=i+1<TL.length?TL[i+1]:1e9, loc=t-st;
    const on=t>=st && t<nx+0.45;
    s.style.visibility=on?'visible':'hidden'; if(!on) return;
    s.style.zIndex=i;
    s.style.transform=i?`translateY(${(1-out3(loc/0.45))*100}%)`:'none';
    s.querySelectorAll('[data-a]').forEach(e=>{
      const [fx,d0,du]=e.dataset.a.split(','); const p=(loc-+d0)/+du, o=out3(p);
      let tf='';
      if(fx==='pop'){tf=`scale(${p<=0?0:back(p)})`;}
      else if(fx==='up'){tf=`translateY(${(1-o)*80}px)`;}
      else if(fx==='down'){tf=`translateY(${-(1-o)*260}px)`;}
      e.style.opacity=fx==='pop'||fx==='down'?(p>0?1:0):o;
      if(fx==='up'&&e.tagName!=='DIV') {tf=`translateY(${(1-o)*400}px)`; e.style.opacity=p>0?1:0;}
      const sp=e.dataset.spin; if(sp&&p>0) tf+=` rotate(${+sp*Math.max(0,loc-+d0)}deg)`;
      e.style.transform=tf;
    });
    s.querySelectorAll('[data-p],[data-q]').forEach(e=>{
      let k=0; for(const w of (e.dataset.p||e.dataset.q).split(';')){const [a,b]=w.split(',').map(Number);
        if(loc>=a&&loc<=b) k=Math.max(k,Math.sin(Math.PI*cl((loc-a)/(b-a))));}
      e.style.transform=e.dataset.p?`scale(${1+0.6*k})`:`scale(${1+0.06*k})`;
    });
  });
}
render(0);'''


def build(name, scenes, cues, out=FEST):
    name += '-4x5' if FEED else ''
    times, t = [], 0.0
    for s in scenes:
        times.append(round(t, 3)); t += s['len']
    total = round(t, 2)
    body = ''.join(
        f'<div class="sc" style="--bg:{s["bg"]};--ink:{s["ink"]};--acc:{s["acc"]};--soft:{s["soft"]}">'
        f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}">{s["art"]}</svg>{s["txt"]}</div>' for s in scenes)
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}<style>{CSS}</style><title>Hala reel · {name}</title></head>'
            f'<body>{body}<script>const TIMES={json.dumps(times)};{JS}</script></body></html>')
    page = out / f'{name}.html'
    page.write_text(html)
    frames = out / f'.frames-{name}'
    shutil.rmtree(frames, ignore_errors=True)
    subprocess.run(['node', str(HERE / 'rec.mjs'), str(page), str(frames), str(FPS), str(total), str(W), str(H)], check=True)
    # audio: each cue is (file, absolute start); mixed on silence the length of the video
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(frames / 'f%05d.jpg')]
    fxwav = out / f'.fx-{name}.wav'
    sfx.render([(max(0, st + lt), k, kw) for st, s in zip(times, scenes) for lt, k, kw in s.get('fx', [])], total, fxwav)
    cmd += ['-i', str(fxwav)]
    for f, _ in cues:
        cmd += ['-i', str(f)]
    fl = f'[1:a]volume={0.55 if cues else 0.9}[fx];' + ''.join(f'[{k + 2}:a]adelay={int(st * 1000)}:all=1,volume=1.15[a{k}];' for k, (_, st) in enumerate(cues))
    fl += ''.join(f'[a{k}]' for k in range(len(cues))) + f'[fx]amix=inputs={len(cues) + 1}:normalize=0:duration=longest,atrim=0:{total}[aud]'
    cmd += ['-filter_complex', fl, '-map', '0:v', '-map', '[aud]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
            '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart',
            '-t', str(total), str(out / f'{name}.mp4')]
    subprocess.run(cmd, check=True)
    shutil.rmtree(frames); fxwav.unlink()
    print('wrote', f'{name}.mp4', f'({total}s)')


def reel(name, intro, phrases, save, voiced, clips=None, out=FEST, outro=None):
    """voiced: each phrase said twice, by the Bahraini man's then woman's voice (or by clips[i], a pair of
    recordings for phrase i), and the slide lasts as long as they take.
    Without voices each slide lasts 3.6 s, and the dots beat twice in time with two soft knocks."""
    scenes, cues = [intro], []
    start = intro['len']
    for i, p in enumerate(phrases, 1):
        if voiced:
            fm, ff = clips[i - 1] if clips else (AUDIO / v / f'{audio_id(p["ar"])}.m4a' for v in ('bh-m', 'bh-f'))
            a = .9; b = a + dur(fm) + .45
            length = round(b + dur(ff) + 1.1, 2)
            sc = scene_phrase(i, len(phrases), p, length, [(a, a + dur(fm)), (b, b + dur(ff))], b + .2)
            cues += [(fm, start + a), (ff, start + b)]
        else:
            beats = [(1.25, 1.6), (1.75, 2.1)]
            sc = scene_phrase(i, len(phrases), p, 3.6, beats, 2.2)
            sc['fx'] += [(a + .02, 'knock', dict(v=.3, f0=230, f1=90)) for a, _ in beats]
        scenes.append(sc)
        start += sc['len']
    scenes.append(outro or scene_outro(save))
    build(name, scenes, cues, out)


QATAR_DIR = SOCIAL / 'qatar'
QATAR = [
    dict(ar='اليوم الوطني', tr='il-yoom il-waṭani', en='National Day', tip='Qatar celebrates it on 18 December',
         bg=MAROON, ink='#ffffff', acc=ROSE, soft=ROSE, art=lambda: serr(0, False, '#ffffff', .15) + serr(H - 190, True, '#ffffff', .15), size=150),
    dict(ar='كل عام وقطر بخير', tr='kil ʿaam w-giṭar b-khair', en='Happy National<br>Day, Qatar!', tip='Literally “every year, may Qatar be well”',
         bg=SAND, ink=MAROON, acc='#b3405e', soft='#6b3442',
         art=lambda: '', size=94),
    dict(ar='عنابي', tr='ʿannaabi', en='Maroon', tip='Qatar’s colour: the flag, the shirts, the whole city',
         bg=MAROON, ink='#ffffff', acc=GOLD, soft=ROSE,
         art=lambda: '', size=220),
]

REELS = {
    'reel-1-souq': lambda: reel('reel-1-souq', scene_intro('Manama · Bahrain', 'سوق المنامة', '3 phrases<br>for the souq', 'in Bahraini Arabic'),
                                SOUQ_FRIEND, 'Save this for your next trip to the souq', voiced=True, clips=friend('souq')),
    'reel-2-catching-up': lambda: reel('reel-2-catching-up', scene_intro('Small talk in Bahrain', 'سوالف', 'Catching up<br>with a friend', 'in Bahraini Arabic', art='grid', bg=RED),
                                       CATCHUP, 'Send this to a friend in Bahrain', voiced=True, clips=friend('catchup')),
    'reel-3-everyday': lambda: reel('reel-3-everyday', scene_intro('Bahrain · every day', 'كل يوم', '3 words<br>you’ll hear daily', 'in Bahraini Arabic', art='sea', bg='#0d5f63'),
                                    EVERYDAY, 'Which one do you say most? 👇', voiced=True, clips=friend('everyday')),
}

REELS['reel-qatar-national-day'] = lambda: reel(
    'reel-qatar-national-day', scene_intro('18 December · Doha', 'قطر', 'Qatar<br>National Day', '3 phrases to celebrate', art='qatar', bg=MAROON),
    QATAR, '', voiced=True, out=QATAR_DIR,
    clips=[(QATAR_DIR / 'voice' / f'qnd-{k}a.wav', QATAR_DIR / 'voice' / f'qnd-{k}b.wav') for k in (1, 2, 3)],
    outro=scene_outro('Send this to a friend in Qatar', bg=MAROON, line='Learn the Arabic of the Gulf.<br>Free to start.',
                      shapes=False))

# Bahrain: red and white, and the five white points of its flag
BH_RED = '#ce1126'
BAHRAIN_DIR = SOCIAL / 'bahrain' / 'national-day'
BAHRAIN = [
    dict(ar='العيد الوطني', tr='il-ʿeed il-waṭani', en='National Day', tip='Bahrain celebrates it on 16 and 17 December',
         bg=BH_RED, ink='#ffffff', acc='#ffd6d6', soft='#ffd6d6',
         art=lambda: serr(0, False, '#ffffff', .15, n=5, teeth=110) + serr(H - 190, True, '#ffffff', .15, n=5, teeth=110), size=150),
    dict(ar='كل عام والبحرين بخير', tr='kil ʿaam w-il-baḥrain b-khair', en='Happy National<br>Day, Bahrain!', tip='Literally “every year, may Bahrain be well”',
         bg=SAND, ink=BH_RED, acc='#b0303f', soft='#6b2a33',
         art=lambda: '', size=86),
    dict(ar='أحمر وبيض', tr='aḥmar w-bayḍ', en='Red and white', tip='Bahrain’s colours: the flag, the streets, the whole island',
         bg=BH_RED, ink='#ffffff', acc=GOLD, soft='#ffd6d6',
         art=lambda: '', size=170),
]

REELS['reel-bahrain-national-day'] = lambda: reel(
    'reel-bahrain-national-day', scene_intro('16 December · Manama', 'البحرين', 'Bahrain<br>National Day', '3 phrases to celebrate', art='bahrain', bg=BH_RED),
    BAHRAIN, '', voiced=True, out=BAHRAIN_DIR,
    clips=[(BAHRAIN_DIR / 'voice' / f'bnd-{k}a.wav', BAHRAIN_DIR / 'voice' / f'bnd-{k}b.wav') for k in (1, 2, 3)],
    outro=scene_outro('Send this to a friend in Bahrain', bg=BH_RED, line='Learn the Arabic of the Gulf.<br>Free to start.',
                      shapes=False))

# The friend-voiced reels again, with Bahrain's flag behind every slide: red, and the white five-point band
def flag():
    return serr(0, False, '#ffffff', .15, n=5, teeth=110)

def flagged(phrases):
    return [dict(p, bg=BH_RED, ink='#ffffff', acc=GOLD, soft='#ffd6d6', art=flag) for p in phrases]

def flag_outro(save):
    o = scene_outro(save, bg=BH_RED, line='Learn the Arabic Bahrain speaks.<br>Free to start.', shapes=False)
    return dict(o, art=o['art'] + flag())

REELS['reel-1-souq-flag'] = lambda: reel(
    'reel-1-souq-flag', scene_intro('Manama · Bahrain', 'سوق المنامة', '3 phrases<br>for the souq', 'in Bahraini Arabic', art='bahrain', bg=BH_RED),
    flagged(SOUQ_FRIEND), '', voiced=True, clips=friend('souq'),
    outro=flag_outro('Save this for your next trip to the souq'))

REELS['reel-2-catching-up-flag'] = lambda: reel(
    'reel-2-catching-up-flag', scene_intro('Small talk in Bahrain', 'سوالف', 'Catching up<br>with a friend', 'in Bahraini Arabic', art='bahrain', bg=BH_RED),
    flagged(CATCHUP), '', voiced=True, clips=friend('catchup'),
    outro=flag_outro('Send this to a friend in Bahrain'))

REELS['reel-3-everyday-flag'] = lambda: reel(
    'reel-3-everyday-flag', scene_intro('Bahrain · every day', 'كل يوم', '3 words<br>you’ll hear daily', 'in Bahraini Arabic', art='bahrain', bg=BH_RED),
    flagged(EVERYDAY), '', voiced=True, clips=friend('everyday'),
    outro=flag_outro('Which one do you say most? 👇'))

if __name__ == '__main__':
    # python3 make_reel.py            -> every reel
    # python3 make_reel.py reel-2-catching-up
    for k in ([a for a in sys.argv[1:] if not a.startswith('--')] or REELS):
        REELS[k]()
