"""Descriptions for the three Saudi reels. Every line with Arabic starts in English, so the Arabic
can't jump to the right (see ../tools/make_captions.py). Run: python3 captions.py"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'tools'))
from make_captions import check

TAGS = '#SaudiArabia #Riyadh #السعودية #SaudiArabic #NajdiArabic #KhaleejiArabic #GulfArabic #LearnArabic #ArabicLanguage #ExpatsInSaudi #Reels'
LINK = '👉 learnkhaleeji.com (link in bio)'
OUT = {
'reel-saudi-1-everyday': f"""3 Saudi words you’ll hear every day 🇸🇦🔊 Listen and repeat!

1. What? → وش؟ (wesh?)
2. Very → مرة (marra), as in مرة حلو (marra ḥilu), “really nice”
3. Yes → إيه (eeh)

Which one do you say most? 👇
{LINK}

{TAGS}""",
'reel-saudi-2-table': f"""At the table in Saudi Arabia ☕🍚🔊 Listen and repeat!

1. What will you drink? → وش تشرب؟ (wesh tishrab?)
2. Want some tea? → تبي شاي؟ (tabi shaay?)
3. Kabsa, the national dish → كبسة (kabsa)

Send this to a friend in Saudi 💬
{LINK}

{TAGS}""",
'reel-saudi-3-taxi': f"""3 phrases for the taxi in Riyadh 🚕🔊 Listen and repeat!

1. Straight ahead → على طول (ʿala ṭool)
2. Stop here → وقف هنا (wagif hina)
3. Drop me off here → نزلني هنا (nazzilni hina)

Tip: in Najdi Arabic, ق often sounds like “g”: wagif.
Save this for your next ride 😉
{LINK}

{TAGS}""",
}
if __name__ == '__main__':
    for k, v in OUT.items():
        check(k, v)
        (HERE / f'{k}.txt').write_text(v + '\n', encoding='utf-8')
        print('wrote', k + '.txt')
