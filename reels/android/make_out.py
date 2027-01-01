"""A reel (1080 x 1920, 30 fps, 13 s): the Android app is out for testing on Google Play. "It's here", "Hala for
Android", "Now on Google Play · testing"; then the app: pick your country, hear every word, weave your rug; and an end
card with the two steps to become a tester (join the group, tap Get the app) and "Link in bio". No Arabic script.
Same music and bars as the other reels (music.py).  Run:  python3 make_out.py   (needs Google Chrome, Node and ffmpeg)"""
import shutil, subprocess, sys, pathlib, tempfile

HERE = pathlib.Path(__file__).resolve().parent
IG = HERE.parent
ROOT = IG.parent
sys.path.insert(0, str(HERE))
import music

FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&display=swap">'
LOGO = (ROOT / 'public' / 'icons' / 'icon-512.png').as_uri()
shot = lambda n: (HERE / 'shots' / f'{n}.png').as_uri()

# timings (s), on the music's bars: hook 0.3 / 1.0 / 1.6 (what it says changes, the beats do not) · phone 2.6 with "Pick your country" · 5.3 voices · 7.8 rug · end 10.3
REEL = f'''<!DOCTYPE html><html><head><meta charset="utf-8">{FONTS}
<link rel="stylesheet" href="../tools/base.css"><style>
html,body{{width:1080px;height:1920px}}
.sadu{{z-index:9}}
.a{{position:absolute;left:0;right:0;text-align:center;will-change:transform,opacity}}
#h1{{top:520px;font-size:72px;font-weight:600;color:#f3eae0;line-height:1.15}}
#h2{{top:700px;font-size:150px;font-weight:700;color:#e9a21b;line-height:1}}
#h3{{top:1120px;font-size:58px;font-weight:700;color:#fff}}
.gp{{display:inline-block;background:#b3261e;border:4px solid #e9a21b;border-radius:999px;padding:24px 56px}}
.cap{{top:230px;font-size:78px;font-weight:700;line-height:1.1}}.cap b{{color:#e9a21b}}
#phone{{position:absolute;left:50%;top:520px;width:600px;margin-left:-300px;height:1240px;border-radius:60px;border:16px solid #3a2c25;overflow:hidden;box-shadow:0 40px 100px rgba(0,0,0,.6);background:#fff}}
#phone img{{position:absolute;left:0;top:0;width:100%}}
#end{{top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 40px}}
#end h2{{font-size:110px;line-height:1.05;font-weight:700}}#end h2 b{{color:#e9a21b}}
#end p{{font-size:44px;color:#d6c4aa;margin-top:40px;line-height:1.35}}
#end ol{{list-style:none;margin:50px 0 0;padding:0;text-align:left}}#end li{{font-size:58px;font-weight:600;margin:22px 0;display:flex;align-items:center;gap:28px}}
#end li b{{display:inline-flex;align-items:center;justify-content:center;width:84px;height:84px;border-radius:50%;background:#e9a21b;color:#1d1512;font-size:50px;flex:none}}#end li i{{font-style:normal;color:#e9a21b}}
#end .pill{{margin-top:70px;background:#b3261e;color:#fff;font-weight:700;font-size:58px;padding:30px 64px;border-radius:999px;border:4px solid #e9a21b}}
#end img{{width:150px;height:150px;border-radius:34px;margin-bottom:50px}}
#flash{{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(233,162,27,.55),rgba(233,162,27,0) 60%);opacity:0;pointer-events:none}}
</style></head><body>
<div class="sadu t"></div>
<div class="a" id="h1">It’s here 📱</div>
<div class="a" id="h2">Hala for<br>Android</div>
<div class="a" id="h3"><span class="gp">Now on Google Play</span></div>
<div class="a cap" id="c1">Pick <b>your</b> country</div>
<div class="a cap" id="c2">Hear <b>every</b> word</div>
<div class="a cap" id="c3">Weave your <b>sadu</b> rug</div>
<div id="phone"><img src="{shot('dialect')}"><img src="{shot('listen')}"><img src="{shot('rug')}"></div>
<div id="flash"></div>
<div class="a" id="end"><img src="{LOGO}"><h2>Become a<br><b>tester</b></h2><ol><li><b>1</b>Join the testers’ group</li><li><b>2</b>Tap <i>Get the app</i></li></ol><p>Free · your progress comes with you</p><div class="pill">Link in bio</div></div>
<div class="sadu b"></div>
<script src="../tools/sadu.js"></script>
<script>
window.NEED_FONTS=['700 100px "Readex Pro"','600 100px "Readex Pro"'];
const $=id=>document.getElementById(id),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const out=x=>1-Math.pow(1-cl(x),3), back=x=>{{x=cl(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}};
const k=(t,a,d)=>cl((t-a)/d);
function set(el,o,y=0,s=1){{el.style.opacity=o;el.style.transform=`translateY(${{y}}px) scale(${{s}})`}}
const DUMS=[.3,2.8,5.3,7.8].flatMap(b=>[b,b+1.25]);
const pulse=t=>DUMS.reduce((a,d)=>a+(t>=d?Math.exp(-(t-d)/.12):0),0);
/* a caption that comes in at a and goes at b */
const cap=(el,t,a,b)=>set(el,k(t,a,.35)*(1-k(t,b-.3,.3)),30*(1-out(k(t,a,.45)))-30*k(t,b-.3,.3));
function render(t){{
  const p=pulse(t), hook=out(k(t,2.4,.4));          /* the hook goes as the phone comes */
  set($('h1'),k(t,.3,.35)*(1-hook),40*(1-out(k(t,.3,.5)))-60*hook);
  set($('h2'),k(t,1,.25)*(1-hook),-60*hook,(.5+.5*back(k(t,1,.5)))*(1+.05*p));
  /* the nod: a small bow of the last line */
  const nod=t>1.6?Math.sin(Math.max(0,t-1.9)*9)*Math.exp(-Math.max(0,t-1.9)*2.5):0;
  set($('h3'),k(t,1.6,.3)*(1-hook),-60*hook,(.6+.4*back(k(t,1.6,.5)))*(1+.04*p));
  cap($('c1'),t,2.8,5.3); cap($('c2'),t,5.3,7.8); cap($('c3'),t,7.8,10.3);
  const leave=out(k(t,10,.5));
  const ph=$('phone'),u=out(k(t,2.6,.7));
  ph.style.opacity=(t<2.6?0:1)*(1-leave);
  ph.style.transform=`translateY(${{(1-u)*1300+leave*200}}px) rotate(${{-3*(1-u)}}deg) scale(${{1+.015*p}})`;
  const im=ph.querySelectorAll('img');
  im[1].style.opacity=k(t,5.3,.4); im[2].style.opacity=k(t,7.8,.4);
  im[0].style.transform=`translateY(${{-80*k(t,3,2.2)}}px)`; im[1].style.transform=`translateY(${{-60*k(t,5.5,2.2)}}px)`;
  im[2].style.transform=`translateY(${{-140*k(t,8,1.8)}}px)`;
  const e=$('end'),v=k(t,10.3,.4); e.style.opacity=v; e.style.transform=`scale(${{.92+.08*back(k(t,10.3,.6))}})`;
  $('flash').style.opacity=t>=10.3?Math.exp(-(t-10.3)/.35):0;
  e.querySelector('.pill').style.transform=`scale(${{1+.04*Math.sin(Math.max(0,t-11)*5)*(t>11?1:0)}})`;
}}
render(0);
</script></body></html>'''

SECS = 13


def main():
    reel = HERE / 'reel-android-out.html'; reel.write_text(REEL)
    tmp = pathlib.Path(tempfile.mkdtemp())
    subprocess.run(['node', str(IG / 'tools' / 'rec.mjs'), str(reel), str(tmp / 'f'), '30', str(SECS)], check=True)
    mus = tmp / 'music.wav'
    music.render(mus, SECS)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', str(tmp / 'f' / 'f%05d.jpg'), '-i', str(mus),
                    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
                    '-c:a', 'aac', '-b:a', '192k', '-shortest', str(reel.with_suffix('.mp4'))], check=True)
    shutil.rmtree(tmp)


if __name__ == '__main__':
    main()
