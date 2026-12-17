"""Descriptions for the Qatar National Day post and reel. Every line with Arabic starts in English,
so the Arabic can't jump to the right (see ../festival-bahrain/make_captions.py). Run: python3 captions.py"""
import sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'festival-bahrain'))
from make_captions import check

TAGS = '#QatarNationalDay #Qatar #Doha #قطر #QatariArabic #KhaleejiArabic #GulfArabic #LearnArabic #ArabicLanguage #ExpatsInQatar'
LINK = '👉 learnkhaleeji.com (link in bio)'
OUT = {
'post-qatar-national-day': f"""Happy National Day, Qatar! 🇶🇦 → اليوم الوطني (il-yoom il-waṭani)

On 18 December, Doha turns maroon and white. Here’s how to join in:

To wish your Qatari friends: كل عام وقطر بخير (kil ʿaam w-qaṭar b-khair), literally “every year, may Qatar be well”
The colour to wear: عنابي (ʿannaabi), maroon, Qatar’s national colour

Tag a friend in Qatar 👇
{LINK}

{TAGS}""",
'reel-qatar-national-day': f"""3 phrases for Qatar National Day 🇶🇦🔊 Listen and repeat!

1. National Day → اليوم الوطني (il-yoom il-waṭani)
2. Happy National Day, Qatar! → كل عام وقطر بخير (kil ʿaam w-qaṭar b-khair)
3. Maroon, Qatar’s colour → عنابي (ʿannaabi)

Send this to a friend in Qatar 💬
{LINK}

{TAGS} #Reels""",
}
if __name__ == '__main__':
    for k, v in OUT.items():
        check(k, v)
        (HERE / f'{k}.txt').write_text(v + '\n', encoding='utf-8')
        print('wrote', k + '.txt')
