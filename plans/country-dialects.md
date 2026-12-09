# Learning Hala in your own Gulf country's dialect

Status: live since 8 December 2026. This file records what was decided, how it works, and what to keep in mind when adding to it.

## What the owner wants

- Hala is **Hala Khaleeji**, not Hala Kuwaiti. The course must not quietly become a Kuwaiti course.
- Every learner picks one of the six Gulf countries (Kuwait, Bahrain, Qatar, UAE, Oman, Saudi Arabia), and every unit follows that dialect: the same course and the same lessons, with their own words.
- Learners can switch to another country and do the lessons again in that dialect.
- **Progress is saved per dialect.** Switching never loses anything, and going back finds that dialect's progress where it was left.

It started with a learner's feedback: a dialogue that mixes Kuwaiti شنو with Najdi وش sounds off to a native from either country, even when every word is real.

## Decisions

- **No standard dialect** (7 December 2026). Everyone, new or existing, chooses in a popup that can't be skipped. New learners get a page of their own right after signing up; existing learners got a one-time popup.
- **Learner-facing text never calls the course "Kuwaiti".** Internally the Kuwaiti progress lives in the old top-level fields; that is only storage.
- **Saudi is Najdi** (Riyadh, Qassim, Ha'il): the accent most people mean by "Saudi", and the one that adds the most beside the other five. Hijazi and the Eastern Province weren't chosen; the Eastern Province's speech is close to Bahraini and Kuwaiti, which are already in.
- **The voice follows the dialect.** Choosing a country sets that country's voice; the learner only picks man or woman.
- **Shared across dialects:** XP, streak, daily goal, letter levels (`lm`) and the profile header.
- **Per dialect:** finished bands with their diamonds (`done`), unit test scores (`tests`) and loose threads (`rv`). Each dialect has its own rug.
- **Shared units:** A0 "The alphabet" and "First reading" (`shared:1` in `src/data/units.js`) are the same in every dialect and keep one progress for all of them. "Numbers" could join them, but only once it's certain no country says any number differently.

## How it works

### Storage (`src/core/store.js`)
- `done`, `tests` and `rv` at the top of the state are the Kuwaiti progress *and* the progress of shared units in every dialect. Existing progress was never copied or moved.
- Other dialects live in `dl: {ae: {done, tests, rv}, …}`. `dial` is the dialect being learned and `dlt` when it was chosen.
- `rec(u)` says where a unit's progress goes. Everything that reads or writes progress goes through it: bands, tests, loose threads, lesson endings, the rug and friends' cards.
- `merge()` takes the best of each dialect from both copies (phone and laptop), and the latest dialect choice.
- Loose threads are keyed `bandId~arabic`. When a course line is rewritten, add the old and new words to `RENAMED` in `store.js` so saved threads follow the new words. When a dialect's own line is rewritten, add it to `RENAMED_DL` under that dialect, since its threads live in `dl.<code>.rv`.

### Words (`src/data/variants.js`, `src/data/dialects/<code>.js`)
- The course in `src/data/units*.js` is written in Kuwaiti. Each other dialect has a file listing only the lines that differ, keyed by the course's line. `applyDialect(d)` swaps them in and puts every line back first, so switching is exact.
- A line a dialect hasn't got yet keeps the course's words.
- Not swapped: shared units, the country side trips (`mot`), the "six countries" bands and WhatsApp Arabic, which already show every country.
- When a course line changes, update its key in every dialect file. When Kuwaiti differs from the rest, the course gets the Kuwaiti form and the other files say theirs (example: ماكو in the course, ما في in Bahraini, Qatari and Emirati, ما شي in Omani, ما فيه in Saudi).

### Audio
- `npm run audio` records each line in the voices of the countries that use it (`tools/say.json`, made by `tools/collect.js`), and deletes recordings no longer used.
- Keep the letter-sound fixes in `tools/make_audio.py` (`SPECIAL`) as they are.

### Interface
- The dialect being learned is a flag in the top bar; tapping it opens a bubble under it to switch (`src/ui/dialAsk.js`).
- The Profile has a Dialect section with the bands done in each dialect.
- The scenery behind the Learn page and the Profile's Landmarks show six landmarks of the chosen country (`src/data/scenes.js`).

## Keeping progress safe

About 100 learners have saved progress (see the memory rule "Keep learner progress").

- **Band ids and unit keys never change.** Progress is keyed by band id (`u.key + '-' + si`) and tests by `u.key`. Dialects change the words *inside* a band, never its id.
- **The database rules** (`firestore.rules`) check `progress/{uid}`: `state` must be a map, with only `state` and `updatedAt` keys. New fields inside `state` are fine.
- The admin totals count the top-level (Kuwaiti and shared) progress.

## What's next

- More of each country's own words and phrases, band by band, as the owner sends them.
