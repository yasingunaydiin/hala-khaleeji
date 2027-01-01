"""Description for the six-dialect cat reel. Every line with Arabic starts in English,
so the Arabic can't jump to the right (see ../tools/make_captions.py). Run: python3 captions.py"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_captions import check

TAGS = '#KhaleejiArabic #GulfArabic #LearnArabic #ArabicDialects #Kuwait #Bahrain #Qatar #UAE #Oman #SaudiArabia #Cats #PixelArt'
LINK = '👉 learnkhaleeji.com (link in bio)'
OUT = {
'reel-gulf-cats-no-problem': f"""“No problem” in 6 Gulf dialects 🐈🔊 Each country has its own cat, and its own way to say it:

Kuwait, Gattu → ماكو مشكلة (maaku mushkila)
Bahrain, Lulu → ما في مشكلة (ma fee mushkila)
Qatar, Dana → ما في مشكلة (ma fee mushkila)
UAE, Saqr → مب مشكلة (mub mushkila)
Oman, Luban → ما شي مشكلة (ma shay mushkila)
Saudi Arabia, Ramla → ما فيه مشكلة (ma fee mushkila)

Pick your dialect in Hala and its cat keeps you company while you learn.
Which one is yours? 👇
{LINK}

{TAGS} #Reels""",
}
if __name__ == '__main__':
    for k, v in OUT.items():
        check(k, v)
        (HERE / f'{k}.txt').write_text(v + '\n', encoding='utf-8')
        print('wrote', k + '.txt')
