"""One reel (1080 x 1920, 30 fps) with all six Gulf cats: "No problem" in each country's dialect, each slide in
the country's colour with its cat on its rug, the cat's mouth moving while the course's own recordings of that
dialect say the phrase (the man's voice, then the woman's). The cats are drawn by the app (src/data/cats.js, via
cats.mjs). Built on ../tools/make_reel.py.
Run:  python3 make_reel.py   (needs Google Chrome, Node and ffmpeg)"""
import json, subprocess, sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
import make_reel as engine
from make_reel import A, W, H, AUDIO, reel, scene_intro, scene_outro, scene_phrase, audio_id

CATS = json.loads(subprocess.run(['node', str(HERE / 'cats.mjs')], capture_output=True, text=True, check=True).stdout)
CREAM, GOLD = '#f6efe3', '#f4c86a'

# each country: its landmark colour from the app (src/data/art.js, SCC), its cat, and "No problem" in its dialect
GULF = [
    dict(id='kw', land='Kuwait', cat='Gattu', bg='#0f7c8c', ar='ماكو مشكلة', tr='maaku mushkila', tip='maaku: the Kuwaiti “there isn’t”'),
    dict(id='bh', land='Bahrain', cat='Lulu', bg='#ce1126', ar='ما في مشكلة', tr='ma fee mushkila', tip='ma fee: Bahrain’s “there isn’t”'),
    dict(id='qa', land='Qatar', cat='Dana', bg='#8a1538', ar='ما في مشكلة', tr='ma fee mushkila', tip='Just like Bahrain, with a Qatari voice'),
    dict(id='ae', land='UAE', cat='Saqr', bg='#12355b', ar='مب مشكلة', tr='mub mushkila', tip='mub: the Emirati “not”'),
    dict(id='om', land='Oman', cat='Luban', bg='#9c2b17', ar='ما شي مشكلة', tr='ma shay mushkila', tip='ma shay: the Omani “there isn’t”'),
    dict(id='sa', land='Saudi Arabia', cat='Ramla', bg='#006c35', ar='ما فيه مشكلة', tr='ma fee mushkila', tip='ma fee: the Saudi “there isn’t”'),
]


def cat(id, x, y, size, kind='talk', inner='', lick=()):
    """a cat drawn by the app on its rug, size px square, its top left at x, y, sitting still. inner: on the cat's
    group (how it moves while talking); lick: (start, end) times when it licks its raised paw"""
    at = lambda svg: svg.replace('<svg ', f'<svg x="{x}" y="{y}" width="{size}" height="{size}" ', 1)
    l = f' data-l="{";".join(f"{a:.2f},{b:.2f}" for a, b in lick)}"' if lick else ''
    return f'{at(CATS["rug"][id])}<g data-c="1"{l} {inner}>{at(CATS[kind][id])}</g>'


def intro():
    s = scene_intro('Kuwait · Bahrain · Qatar · UAE · Oman · Saudi', 'ما في مشكلة', 'One phrase,<br>six dialects',
                    'and a cat for every Gulf country', bg='#1d1512')
    # Kuwait's cat sits on its rug and licks its paw
    size, art = 600, f'<rect width="{W}" height="{H}" fill="#1d1512"/>'
    art += cat('kw', (W - size) / 2, H - size - 120, size, 'sit', lick=[(1.1, 2.7)])
    return dict(s, art=art, len=3.4, acc=GOLD, soft='#d9cbb8')


def phrase(g):
    return dict(ar=g['ar'], tr=g['tr'], en='No problem', tip=g['tip'], bg=g['bg'], ink=CREAM, acc=GOLD,
                soft='#e9dccb', size=150, art=lambda: '')


def outro():
    o = scene_outro('Which one is yours? 👇', bg='#1d1512', line='Pick your dialect.<br>Meet your cat.', shapes=False)
    art = o['art']
    for i, g in enumerate(GULF):
        art += cat(g['id'], 40 + i * 168, H - 400, 168, 'sit', lick=[(.6 + i * .3, 2.2 + i * .3)] if i in (1, 4) else ())
    return dict(o, art=art, acc=GOLD, soft='#d9cbb8', len=3.6)


# the cats come alive: the mouth opens and shuts while the voice speaks (data-m), the tail swishes, it blinks
engine.CSS += '.cat-tail{transform-box:view-box!important}.cat-meow,.cat-lick{opacity:0}'
engine.JS += r'''
const _render=render;
render=function(t){_render(t);
  S.forEach((s,i)=>{const loc=t-TL[i];
    s.querySelectorAll('[data-m],[data-c]').forEach((c,j)=>{
      let talk=false;
      if(c.dataset.m)for(const w of c.dataset.m.split(';')){const [a,b]=w.split(',').map(Number);
        if(loc>=a&&loc<=b)talk=Math.sin((loc-a)*Math.PI*2*3.4)>-.3;}
      const m=c.querySelector('.cat-meow');if(m)m.style.opacity=talk?1:0;
      const tl=c.querySelector('.cat-tail');if(tl)tl.style.transform=`rotate(${Math.sin(loc*2.3+j)*9-3}deg)`;
      const bl=c.querySelector('.cat-blink');if(bl)bl.style.opacity=((loc+j*.9+i*.4)%3.3)<.14?1:0;
    });
  });
};
render(0);
/* data-l: while it licks, its paw is up at its mouth, eyes shut, and its tongue flicks */
const _r2=render;
render=function(t){_r2(t);
  S.forEach((s,i)=>{const loc=t-TL[i];
    s.querySelectorAll('[data-l]').forEach(e=>{
      let on=false;for(const w of e.dataset.l.split(';')){const [a,b]=w.split(',').map(Number);if(loc>=a&&loc<=b)on=true}
      const l=e.querySelector('.cat-lick'),tg=e.querySelector('.cat-tongue');
      l.style.opacity=on?1:0; tg.style.opacity=on&&(loc*5)%2<1?1:0;
      if(on){const m=e.querySelector('.cat-meow'),bl=e.querySelector('.cat-blink');if(m)m.style.opacity=0;if(bl)bl.style.opacity=0}
    });
  });
};
render(0);'''


def gulf_reel():
    """the engine's voiced reel, with each slide's text moved up, its kicker naming the country and cat,
    and the country's cat at the bottom, talking in time with its voices"""
    clips = [tuple(AUDIO / f'{g["id"]}-{v}' / f'{audio_id(g["ar"])}.m4a' for v in 'mf') for g in GULF]
    phrases = [phrase(g) for g in GULF]
    made = []
    real = engine.scene_phrase

    def scene(i, n, p, length, pulses, tip_at):
        k = (i - 1) % 4 + 1               # the engine has a note for four phrases: they go round again
        s = real(k, n, p, length, pulses, tip_at)
        g = GULF[i - 1]
        win = ';'.join(f'{a:.2f},{b:.2f}' for a, b in pulses)
        s['txt'] = (s['txt'].replace(f'top:{560 * engine.K:.0f}px', 'top:150px')
                    .replace(f'>{k} / {n}<', f'>{g["land"]} · {g["cat"]}<'))
        # it talks with the voices; every other cat licks its paw once they have spoken
        lick = [(pulses[-1][1] + .15, length + .3)] if i % 2 == 0 else ()
        s['art'] += cat(g['id'], (W - 740) / 2, H - 860, 740, 'talk', f'data-m="{win}"', lick)
        made.append(s)
        return s
    engine.scene_phrase = scene
    try:
        reel('reel-gulf-cats-no-problem', intro(), phrases, '', voiced=True, clips=clips, out=HERE, outro=outro())
    finally:
        engine.scene_phrase = real


def preview():
    """--preview: write the reel's page only, without recording it"""
    def page(name, scenes, cues, out=HERE):
        times, t = [], 0.0
        for s in scenes:
            times.append(round(t, 3)); t += s['len']
        body = ''.join(
            f'<div class="sc" style="--bg:{s["bg"]};--ink:{s["ink"]};--acc:{s["acc"]};--soft:{s["soft"]}">'
            f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}">{s["art"]}</svg>{s["txt"]}</div>' for s in scenes)
        (out / f'{name}.html').write_text(f'<!DOCTYPE html><html><head><meta charset="utf-8">{engine.FONTS}<style>{engine.CSS}</style></head>'
                                          f'<body>{body}<script>const TIMES={json.dumps(times)};{engine.JS}</script></body></html>')
        print('times', times, 'total', round(t, 2))
    engine.build = page


if __name__ == '__main__':
    if '--preview' in sys.argv:
        preview()
    gulf_reel()
