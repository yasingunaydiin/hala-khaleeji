"""Description for the Bahrain National Day reel. Every line with Arabic starts in English,
so the Arabic can't jump to the right (see ../festival-bahrain/make_captions.py). Run: python3 captions.py"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'festival-bahrain'))
from make_captions import check

TAGS = '#BahrainNationalDay #Bahrain #Manama #البحرين #BahrainiArabic #KhaleejiArabic #GulfArabic #LearnArabic #ArabicLanguage #ExpatsInBahrain'
LINK = '👉 learnkhaleeji.com (link in bio)'
OUT = {
'reel-bahrain-national-day': f"""3 phrases for Bahrain National Day 🇧🇭🔊 Listen and repeat!

1. National Day → العيد الوطني (il-ʿeed il-waṭani)
2. Happy National Day, Bahrain! → كل عام والبحرين بخير (kil ʿaam w-il-baḥrain b-khair)
3. Red and white, Bahrain’s colours → أحمر وبيض (aḥmar w-bayḍ)

Voiced by @numnum.bhr 🇧🇭
Send this to a friend in Bahrain 💬
{LINK}

{TAGS} #Reels""",
}
if __name__ == '__main__':
    for k, v in OUT.items():
        check(k, v)
        (HERE / f'{k}.txt').write_text(v + '\n', encoding='utf-8')
        print('wrote', k + '.txt')
