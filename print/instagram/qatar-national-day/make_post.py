"""Qatar National Day (18 December) Instagram post, 1080 x 1350, in the festival style of
../festival-bahrain/make_posts.py, in Qatar's colours: maroon (عنابي) and white, with the nine white points
of its flag. The reel for the same day is made by ../festival-bahrain/reels/make_reel.py reel-qatar-national-day.
Run:  python3 make_post.py   (needs Google Chrome and Node)"""
import subprocess, sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'festival-bahrain'))
import make_posts as mp
from make_posts import W, H, poly, post

MAROON, ROSE, GOLD, SAND = '#8a1538', '#f3c6d3', '#f4c86a', '#f7efe6'


def points(fill, n=9, h=90, teeth=70):
    step = W / n
    return f'<rect width="{W}" height="{h}" fill="{fill}"/>' + ''.join(
        poly([(i * step, h), ((i + 1) * step, h), (i * step + step / 2, h + teeth)], fill) for i in range(n))


P = dict(name='qatar-national-day', bg=MAROON, ink='#ffffff', acc=GOLD, soft=ROSE, mark='dot',
         art=lambda: points('#ffffff'),
         kick='18 December · Doha', big='اليوم الوطني', size=150, tr='il-yoom il-waṭani', en='Qatar National Day',
         note='Wish your Qatari friends <b style="white-space:nowrap">كل عام وقطر بخير</b> (<span style="white-space:nowrap">kil ʿaam w-qaṭar b-khair</span>), and wear <b>عنابي</b> (ʿannaabi), maroon.',
         top=230)

if __name__ == '__main__':
    f = HERE / 'post-qatar-national-day.html'
    f.write_text(post(P))
    subprocess.run(['node', str(HERE.parent / 'shot.mjs'), str(f), str(f.with_suffix('.png'))], check=True)
    print(f.with_suffix('.png').name)
