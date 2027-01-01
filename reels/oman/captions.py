"""Descriptions for the three Omani reels. Every line with Arabic starts in English, so the Arabic
can't jump to the right (see ../tools/make_captions.py). Run: python3 captions.py"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_captions import check

TAGS = '#Oman #Muscat #عمان #OmaniArabic #KhaleejiArabic #GulfArabic #LearnArabic #ArabicLanguage #ExpatsInOman #Reels'
LINK = '👉 learnkhaleeji.com (link in bio)'
OUT = {
'reel-oman-1-everyday': f"""3 Omani words you’ll hear every day 🇴🇲🔊 Listen and repeat!

1. What? → مو؟ (mu?)
2. I want → باغي (baaghi), a woman says baaya
3. Very / a lot → واجد (waagid)

Which one do you say most? 👇

{LINK}

{TAGS}""",
'reel-oman-2-table': f"""At the table in Oman ☕🔊 Listen and repeat!

1. What will you drink? → مو تشرب؟ (mu tishrab?)
2. Want some tea? → باغي شاي؟ (baaghi shaay?)
3. Shuwa, Oman’s Eid feast → شوا (shuwa)

Send this to a friend in Oman 💬

{LINK}

{TAGS}""",
'reel-oman-3-catching-up': f"""Catching up with a friend in Oman 💬🔊 Listen and repeat!

1. How are you? → كيف حالك؟ (kaif ḥaalak?)
2. What’s new? → مو أخبارك؟ (mu akhbaarak?)
3. Nothing new → ما شي جديد (ma shay jideed)

Send this to a friend in Muscat 💬

{LINK}

{TAGS}""",
}
if __name__ == '__main__':
    for k, v in OUT.items():
        check(k, v)
        (HERE / f'{k}.txt').write_text(v + '\n', encoding='utf-8')
        print('wrote', k + '.txt')
