"""Descriptions for the three Kuwaiti reels. Every line with Arabic starts in English, so the Arabic
can't jump to the right (see ../tools/make_captions.py). Run: python3 captions.py"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_captions import check

TAGS = '#Kuwait #KuwaitCity #الكويت #KuwaitiArabic #KhaleejiArabic #GulfArabic #LearnArabic #ArabicLanguage #ExpatsInKuwait #Reels'
LINK = '👉 learnkhaleeji.com (link in bio)'
OUT = {
'reel-kuwait-1-everyday': f"""3 Kuwaiti words you’ll hear every day 🇰🇼🔊 Listen and repeat!

1. How are you? → شلونك؟ (shlonak?)
2. Very / a lot → وايد (waayid)
3. No problem → ماكو مشكلة (maaku mushkila)

Which one do you say most? 👇

{LINK}

{TAGS}""",
'reel-kuwait-2-cafe': f"""Ordering at a café in Kuwait ☕🔊 Listen and repeat!

1. What will you drink? → شتشرب؟ (sh-tishrab?)
2. Want some tea? → تبي چاي؟ (tabi chaay?)
3. One karak, please → أبي كرك واحد (abi karak waaḥid)

Tag your karak buddy ☕

{LINK}

{TAGS}""",
'reel-kuwait-3-catching-up': f"""Catching up with a friend in Kuwait 💬🔊 Listen and repeat!

1. What’s new? → شنو الجديد؟ (shino il-jideed?)
2. Nothing new → ماكو شي جديد (maaku shay jideed)
3. Really? → صج؟ (ṣij?)

Send this to a friend in Kuwait 💬

{LINK}

{TAGS}""",
}
if __name__ == '__main__':
    for k, v in OUT.items():
        check(k, v)
        (HERE / f'{k}.txt').write_text(v + '\n', encoding='utf-8')
        print('wrote', k + '.txt')
