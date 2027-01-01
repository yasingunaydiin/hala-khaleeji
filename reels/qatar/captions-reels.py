"""Descriptions for the three Qatari reels. Every line with Arabic starts in English, so the Arabic
can't jump to the right (see ../tools/make_captions.py). Run: python3 captions.py"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_captions import check

TAGS = '#Qatar #Doha #قطر #QatariArabic #KhaleejiArabic #GulfArabic #LearnArabic #ArabicLanguage #ExpatsInQatar #Reels'
LINK = '👉 learnkhaleeji.com (link in bio)'
OUT = {
'reel-qatar-1-everyday': f"""3 Qatari words you’ll hear every day 🇶🇦🔊 Listen and repeat!

1. Yes → هيه (hee)
2. Very / a lot → واجد (waajid)
3. No problem → ما في مشكلة (ma fee mushkila)

Which one do you say most? 👇

{LINK}

{TAGS}""",
'reel-qatar-2-table': f"""At the table in Qatar ☕🔊 Listen and repeat!

1. What will you drink? → شتشرب؟ (sh-tishrab?)
2. One karak, please → أبي كرك واحد (abi karak waaḥid)
3. Thanks a lot → شكراً واجد (shukran waajid)

Send this to a friend in Qatar 💬

{LINK}

{TAGS}""",
'reel-qatar-3-summer': f"""Talking about the heat in Doha 🥵🔊 Listen and repeat!

1. It’s so hot! → حر واجد! (ḥarr waajid!)
2. It’s so humid → الرطوبة واجد (ir-ruṭooba waajid)
3. Summer here is really hot → الصيف هني واجد حار (iṣ-ṣaif hni waajid ḥaarr)

Save this for the next heatwave 😅

{LINK}

{TAGS}""",
}
if __name__ == '__main__':
    for k, v in OUT.items():
        check(k, v)
        (HERE / f'{k}.txt').write_text(v + '\n', encoding='utf-8')
        print('wrote', k + '.txt')
