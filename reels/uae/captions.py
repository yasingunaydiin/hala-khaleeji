"""Descriptions for the three Emirati reels. Every line with Arabic starts in English, so the Arabic
can't jump to the right (see ../tools/make_captions.py). Run: python3 captions.py"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_captions import check

TAGS = '#UAE #Dubai #AbuDhabi #الإمارات #EmiratiArabic #KhaleejiArabic #GulfArabic #LearnArabic #ArabicLanguage #ExpatsInDubai #Reels'
LINK = '👉 learnkhaleeji.com (link in bio)'
OUT = {
'reel-uae-1-everyday': f"""3 Emirati words you’ll hear every day 🇦🇪🔊 Listen and repeat!

1. How are you? → شحالك؟ (shḥaalak?), to a woman شحالچ؟ (shḥaalich?)
2. Yes → هيه (hee)
3. No problem → مب مشكلة (mub mushkila)

Which one do you say most? 👇
{LINK}

{TAGS}""",
'reel-uae-2-karak': f"""Ordering at the karak stand in the UAE ☕🔊 Listen and repeat!

1. What will you drink? → شو تشرب؟ (shu tishrab?)
2. One karak, please → أبا كرك واحد (aba karak waaḥid)
3. I’d like coffee → أبا قهوة (aba gahwa)

Tag your karak buddy 👇
{LINK}

{TAGS}""",
'reel-uae-3-catching-up': f"""Catching up with a friend in the UAE 💬🔊 Listen and repeat!

1. What’s new? → شو أخبارك؟ (shu akhbaarak?)
2. Nothing new → ما في شي جديد (ma fee shay jideed)
3. Really? → صدق؟ (ṣidg?)

Send this to a friend in the UAE 💬
{LINK}

{TAGS}""",
}
if __name__ == '__main__':
    for k, v in OUT.items():
        check(k, v)
        (HERE / f'{k}.txt').write_text(v + '\n', encoding='utf-8')
        print('wrote', k + '.txt')
