"""Instagram descriptions for the festival-bahrain posts and reels.

Writes post-N-name.txt next to each picture and reels/reel-N-name.txt next to each video.

Keeping the Arabic from jumping to the right: an app lays out each line by its first letter, so a line
that starts with Arabic is right-aligned, and the words around it can swap places. Invisible marks can
fix that, but Meta's editor and copying from a chat drop them. So every line that has Arabic in it
starts with English, and the Arabic sits inside the line: "How much is this? → بكم هذا؟ (bkam haadha?)".
check() refuses any line where Arabic comes before the first English letter.
Run: python3 make_captions.py
"""
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent / 'bahrain' / 'festival'   # the festival posts and reels it writes captions for
AR = '؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿'

TAGS = ('#Bahrain #Manama #البحرين #BahrainiArabic #KhaleejiArabic '
        '#GulfArabic #LearnArabic #ArabicLanguage #ExpatsInBahrain')

LINK = '👉 learnkhaleeji.com (link in bio)'

POSTS = {
'post-1-hala-bahrain': f"""Welcome to Bahrain 🇧🇭 → هلا بالبحرين (hala bil-baḥrain)

Living in Manama, Muharraq or Riffa and want to talk to people in their own Arabic? Not textbook Arabic, the Arabic you hear at the souq, the coffee shop and the office.

Hala teaches Gulf Arabic in short lessons, with real voices and a Bahraini version of every phrase. Free to start.

{LINK}""",
'post-2-shakhbaarak': f"""How are you? → شخبارك؟ (shakhbaarak?)

Literally “what’s your news?”. This is the everyday hello in Bahrain, to friends, colleagues and the man at the cafeteria.

To answer: الحمد لله (al-ḥamdu lillaah), good, thank God
To ask back: وانت شخبارك؟ (w-inta shakhbaarak?), and how are you?

Save this for your next chat ☕️
{LINK}""",
'post-3-ma-fee-mushkila': f"""No problem → ما في مشكلة (ma fee mushkila)

Bahrainis say ما في (ma fee) for “there isn’t”. Travel up to Kuwait and you’ll hear ماكو (maaku) instead. Same Gulf, small differences, and Hala teaches the one you pick.

Use it when someone says sorry, thanks you, or asks a favour 🙌
{LINK}""",
'post-4-souq': f"""How much is this? → بكم هذا؟ (bkam haadha?)

Your souq starter kit for Manama 🛍️
Your best price? → آخر سعر؟ (aakhir siʿir?)
That’s too expensive for me → غالي علي (ghaali ʿalay)

Say it with a smile, and the price usually comes down 😉
{LINK}""",
'post-5-gargaoon': f"""Gergean night 🌙 → قرقاعون (gargaʿoon)

On the 15th night of Ramadan, children in Bahrain put on traditional clothes and go door to door singing, carrying bags that neighbours fill with sweets and nuts.

One of the happiest nights of the year in the Gulf. Did you celebrate it as a kid? Tell us in the comments 👇
{LINK}""",
'post-6-pearl-diving': f"""Pearl diving 🐚 → الغوص (il-ghooṣ)

Before oil, Bahrain lived from the sea. Every summer the dhows sailed out, divers brought up oysters, and the نوخذة (nookhadha), the ship’s captain, led the crew for months at sea.

Today the Pearling Path in Muharraq is a UNESCO World Heritage site, and the words live on in Bahraini Arabic.
{LINK}""",
}

REELS = {
'reel-1-souq': (f"""3 phrases for the souq in Manama 🛍️🔊 Listen and repeat!

1. How much is this? → بكم هذا؟ (bcham haadha?)
2. Your best price? → آخر سعر؟ (aakhir siʿir?)
3. That’s way too expensive for me → وايد غالي علي (waayid ghaali ʿalay)

Voiced by @numnum.bhr 🇧🇭
Save this for your next trip to Bab Al Bahrain 😉
{LINK}""", ' #ManamaSouq #Reels'),
'reel-2-catching-up': (f"""Bumped into an old friend in Manama? Here’s how to catch up in Bahraini Arabic 👋🔊 Listen and repeat!

1. How are you? → شخبارك؟ (shakhbaarak?)
2. Long time no see! → من زمان ما شفتك (min zamaan ma shiftak)
3. See you soon → نشوفك على خير (nshoofak ʿala khair)

Voiced by @numnum.bhr 🇧🇭
Send this to a friend in Bahrain 💬
{LINK}""", ' #Reels'),
'reel-3-everyday': (f"""3 words you’ll hear every single day in Bahrain 🇧🇭🔊 Listen and repeat!

1. Let’s go! (or “hurry up!”) → يلا (yalla)
2. OK / alright then → انزين (inzain)
3. God willing → إن شاء الله (inshallah)

Voiced by @numnum.bhr 🇧🇭
Which one do you say most? Tell us in the comments 👇
{LINK}""", ' #Reels'),
}


def check(name, text):
    for line in text.split('\n'):
        a = re.search(f'[{AR}]', line)
        if a and not re.search('[A-Za-z]', line[:a.start()]):
            raise SystemExit(f'{name}: Arabic before any English, this line would jump right:\n  {line}')


if __name__ == '__main__':
    out = [(HERE / f'{k}.txt', v + '\n\n' + TAGS) for k, v in POSTS.items()]
    out += [(HERE / 'reels' / f'{k}.txt', v + '\n\n' + TAGS + extra) for k, (v, extra) in REELS.items()]
    for path, text in out:
        check(path.name, text)
        path.write_text(text + '\n', encoding='utf-8')
        print('wrote', path.relative_to(HERE))
