"""Android testers: an Instagram post (1080 x 1350) and a reel (1080 x 1920, 30 fps, 13 s) asking Android users to
join the closed test of the Hala app, through the testers' Google Group. Dark Hala style with the sadu strip
(../tools/base.css, ../tools/sadu.js) and real screenshots of the app (shots/). The reel has its own music, made in code (music.py).
Run:  python3 make.py   (needs Google Chrome, Node and ffmpeg)"""
import shutil, subprocess, sys, pathlib, tempfile

HERE = pathlib.Path(__file__).resolve().parent
IG = HERE.parent
ROOT = IG.parent
sys.path.insert(0, str(IG / 'tools')); sys.path.insert(0, str(ROOT / 'tools'))
sys.path.insert(0, str(HERE))
import music

FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&family=Noto+Naskh+Arabic:wght@700&display=swap">'
LOGO = (ROOT / 'public' / 'icons' / 'icon-512.png').as_uri()
shot = lambda n: (HERE / 'shots' / f'{n}.png').as_uri()

# ---------- the post ----------
POST = f'''<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}
<link rel="stylesheet" href="../tools/base.css"><style>
.top{{position:absolute;top:120px;left:0;right:0;text-align:center}}
.hala{{font-family:"Noto Naskh Arabic",serif;font-weight:700;font-size:96px;color:#e9a21b;line-height:1.1}}
h1{{font-size:76px;font-weight:700;line-height:1.08;margin-top:6px}}
h1 b{{color:#e9a21b}}
.sub{{font-size:34px;color:#d6c4aa;margin-top:18px}}
.phone{{position:absolute;left:50%;top:560px;width:520px;transform:translateX(-50%) rotate(-4deg);border-radius:52px;border:14px solid #3a2c25;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6)}}
.phone img{{display:block;width:100%}}
.fade{{position:absolute;left:0;right:0;bottom:0;height:420px;background:linear-gradient(rgba(29,21,18,0),#1d1512 62%)}}
.pill{{position:absolute;left:50%;bottom:150px;transform:translateX(-50%);background:#b3261e;color:#fff;font-weight:700;font-size:40px;padding:26px 48px;border-radius:999px;white-space:nowrap;box-shadow:0 10px 30px rgba(0,0,0,.5);border:3px solid #e9a21b}}
.tag{{position:absolute;bottom:84px;left:0;right:0;text-align:center;font-size:28px;color:#d6c4aa}}
</style></head><body>
<div class="sadu t"></div>
<div class="top"><div class="hala">هلا</div><h1>Hala is coming<br>to <b>Android</b></h1><div class="sub">Be one of the first to try it</div></div>
<div class="phone"><img src="{shot('bands')}"></div>
<div class="fade"></div>
<div class="pill">Become a tester · link in bio</div>
<div class="tag">Free · 2 weeks · your progress comes with you</div>
<div class="sadu b"></div>
<script src="../tools/sadu.js"></script></body></html>'''

# ---------- the reel ----------
# timings (s), on the music's bars (music.py): هلا 0.3 · headline 1.0/1.4 · phone 2.6 · screens change 5.3 and 7.8 · end card 10.3 · end 13
REEL = f'''<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}
<link rel="stylesheet" href="../tools/base.css"><style>
html,body{{width:1080px;height:1920px}}
.sadu{{z-index:9}}
.a{{position:absolute;left:0;right:0;text-align:center;will-change:transform,opacity}}
#hala{{top:180px;font-family:"Noto Naskh Arabic",serif;font-weight:700;font-size:150px;color:#e9a21b;line-height:1.1}}
#l1{{top:420px;font-size:64px;font-weight:600;color:#f3eae0}}
#l2{{top:500px;font-size:120px;font-weight:700;color:#e9a21b}}
#phone{{position:absolute;left:50%;top:720px;width:600px;margin-left:-300px;border-radius:60px;border:16px solid #3a2c25;overflow:hidden;box-shadow:0 40px 100px rgba(0,0,0,.6);background:#fff}}
#phone img{{position:absolute;left:0;top:0;width:100%}}#phone img:first-child{{position:relative}}
#end{{top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 80px}}
#end h2{{font-size:96px;line-height:1.05;font-weight:700}}#end h2 b{{color:#e9a21b}}
#end p{{font-size:44px;color:#d6c4aa;margin-top:36px;line-height:1.35}}
#end .pill{{margin-top:70px;background:#b3261e;color:#fff;font-weight:700;font-size:54px;padding:30px 60px;border-radius:999px;border:4px solid #e9a21b}}
#flash{{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(233,162,27,.55),rgba(233,162,27,0) 60%);opacity:0;pointer-events:none}}
#end .foot{{position:static;margin-top:90px}}#end .foot img{{width:84px;height:84px;border-radius:20px}}
</style></head><body>
<div class="sadu t"></div>
<div class="a" id="hala">هلا</div>
<div class="a" id="l1">Hala is coming to</div>
<div class="a" id="l2">Android</div>
<div id="phone"><img src="{shot('bands')}"><img src="{shot('listen')}"><img src="{shot('rug')}"></div>
<div id="flash"></div>
<div class="a" id="end"><h2>Be one of the<br><b>first testers</b></h2><p>Free · two weeks<br>Your progress comes with you</p><div class="pill">Link in bio</div>
<div class="foot"><img src="{LOGO}"><span class="url">learnkhaleeji.com</span></div></div>
<div class="sadu b"></div>
<script src="../tools/sadu.js"></script>
<script>
window.NEED_FONTS=['700 100px "Readex Pro"','700 100px "Noto Naskh Arabic"'];
const $=id=>document.getElementById(id),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const out=x=>1-Math.pow(1-cl(x),3), back=x=>{{x=cl(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}};
const k=(t,a,d)=>cl((t-a)/d);
function set(el,o,y=0,s=1){{el.style.opacity=o;el.style.transform=`translateY(${{y}}px) scale(${{s}})`}}
/* the darbuka's dum strokes (music.py): two per bar, on eighths 0 and 4 */
const DUMS=[.3,2.8,5.3,7.8].flatMap(b=>[b,b+1.25]);
const pulse=t=>DUMS.reduce((a,d)=>a+(t>=d?Math.exp(-(t-d)/.12):0),0);
function render(t){{
  const p=pulse(t);
  const leave=out(k(t,10,.5));                    /* the first part goes as the end card comes */
  set($('hala'),k(t,.3,.25)*(1-leave),-40*leave,.4+.6*back(k(t,.3,.5)));
  set($('l1'),k(t,1,.4)*(1-leave),40*(1-out(k(t,1,.5)))-40*leave);
  set($('l2'),k(t,1.4,.4)*(1-leave),0,(.6+.4*back(k(t,1.4,.5)))*(1+.06*p));
  const ph=$('phone'),u=out(k(t,2.6,.7));
  ph.style.opacity=(t<2.6?0:1)*(1-leave);
  ph.style.transform=`translateY(${{(1-u)*1200+leave*200}}px) rotate(${{-3*(1-u)}}deg) scale(${{1+.015*p}})`;
  const im=ph.querySelectorAll('img');
  im[1].style.opacity=k(t,5.3,.4); im[2].style.opacity=k(t,7.8,.4);
  /* each screen scrolls a little, as if someone is looking around */
  im[0].style.transform=`translateY(${{-60*k(t,3,2.2)}}px)`; im[2].style.transform=`translateY(${{-120*k(t,8,1.8)}}px)`;
  const e=$('end'),v=k(t,10.3,.4); e.style.opacity=v; e.style.transform=`scale(${{.92+.08*back(k(t,10.3,.6))}})`;
  $('flash').style.opacity=t>=10.3?Math.exp(-(t-10.3)/.35):0;
  e.querySelector('.pill').style.transform=`scale(${{1+.04*Math.sin(Math.max(0,t-11)*5)*(t>11?1:0)}})`;
}}
render(0);
</script></body></html>'''

SECS = 13


def main():
    post = HERE / 'post-android-testers.html'; post.write_text(POST)
    subprocess.run(['node', str(IG / 'tools' / 'shot.mjs'), str(post), str(post.with_suffix('.png')), '1080', '1350'], check=True)

    reel = HERE / 'reel-android-testers.html'; reel.write_text(REEL)
    tmp = pathlib.Path(tempfile.mkdtemp())
    subprocess.run(['node', str(IG / 'tools' / 'rec.mjs'), str(reel), str(tmp / 'f'), '30', str(SECS)], check=True)
    # sound: the reel's own music with its effects (music.py), no voice
    mus = tmp / 'music.wav'
    music.render(mus, SECS)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', str(tmp / 'f' / 'f%05d.jpg'), '-i', str(mus),
                    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
                    '-c:a', 'aac', '-b:a', '192k', '-shortest', str(reel.with_suffix('.mp4'))], check=True)
    shutil.rmtree(tmp)


if __name__ == '__main__':
    main()
