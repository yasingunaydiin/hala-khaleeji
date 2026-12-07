# Plan: learn Hala in your own Gulf country's dialect

Status: idea, agreed in conversation on 5 December 2026. Nothing is built yet. This file is the brief to start from.

## What the owner wants

- Hala is **Hala Khaleeji**, not Hala Kuwaiti. The course should not quietly become a Kuwaiti course.
- **After signing up**, a learner sees a list of the six Gulf countries (Kuwait, Bahrain, Qatar, UAE, Oman, Saudi Arabia) and picks one.
- **Every unit then follows that choice.** A Kuwaiti learner gets Kuwaiti words, an Emirati learner Emirati words, and so on. It is the same course with the same lessons, in their dialect.
- **They can also learn other countries' dialects.** They can switch to another country and redo the lessons in that dialect.
- **Progress must be saved per dialect.** Switching dialect never loses anything. Going back to a dialect finds its progress exactly where it was left.

## Why it came up

A learner sent this feedback: *"One base dialect per unit. If a dialogue mixes Kuwaiti شنو with Najdi وش in the same paragraph, a native from either country hears it as off even when every word is real. Pick one variety as the base per unit and let the flags mark the alternatives."*

What a check of the course found (5 December 2026):

- **No dialogue or reading passage mixes dialects.** The main course is written consistently in **Kuwaiti**.
- **Two B1 lines did slip out of Kuwaiti.** Both are fixed and live: شلونك الحين؟ in "Back from hospital", and ماكو مشكلة in "Complaining politely".
- **The real issue is "hidden Kuwaiti".** In A0 and A1, Kuwaiti words like شلونك, شنو, أبي, إي and وايد have no country flag, so learners see them as used everywhere. The owner did not want to fix this by flagging them as Kuwaiti, because that turns the site into a Kuwaiti course. That led to this plan.
- **Still open:** A0 "Everyday words › Want and have" teaches ما في, which is not the Kuwaiti form (Kuwaiti is ماكو). With this plan, each country gets its own form.

## Decisions already made

- **The voice doesn't matter.** Who reads a conversation (the `who:` field) can be any country's voice. Dialect consistency is about the **words**, not the voice.
- **The main course content stays as it is** and becomes the Kuwaiti version.
- **Shared across dialects:** XP, diamonds, streak and daily goal. A lesson in any dialect counts toward the streak, so a second dialect never feels like starting over.
- **Per dialect:** finished bands with their diamonds (`done`), unit test scores (`tests`), loose threads to review (`rv`), and earned landmarks (`lm`). Each dialect has its own rug.
- **Shared units (added 7 December 2026):** units that are the same in every dialect keep one progress for all dialects. These are A0 "The alphabet" and "First reading", since letters and vowel marks don't change by country. Mark them in `src/data/units.js` (for example `shared:1`) rather than guessing from whether a unit has variants. Their bands, test score and loose threads are saved once, outside the per-dialect records, and show as done in every dialect. "Numbers" may qualify too, but only after checking that no country says any number differently.
- **Profile shows each dialect started**, for example "🇰🇼 Kuwaiti: 24 of 101 bands · 🇦🇪 Emirati: 6 of 101 bands", with a way to switch.

## How it would work

### Learner side
1. **After sign-up:** "Which Gulf Arabic do you want to learn?" with six flags. It can be changed later in Profile, and choosing a country also sets the matching voice.
2. **Learn page:** same layout as now. Words that differ by country show the learner's dialect.
3. **Word cards** can show the other countries' versions, like the "Same word, six countries" unit already does.
4. **Switching dialect** in Profile shows that dialect's rug and progress. Switching back restores the first.

### Content
- Most words are shared across the Gulf (مرحبا, شكراً, صباح الخير, إن شاء الله…) and need nothing.
- Only the words, sentences and conversations that differ need a version per country. The course already has a format for this: the `six` / `X(...)` lines in the "Same word, six countries" units (`src/data/units-a2.js`, `src/data/units-b1.js`). Extend a similar per-country variant to items, conversations (`talk`), passages (`read`), replies (`chat`) and answers (`ask`), only where they differ.
- **A lesson without a variant for the chosen country falls back to Kuwaiti** and says so, so countries can be added gradually.
- **Native speakers should check each country's text before release.** Claude can draft the variants, but not judge them as a native would.
- **Pick one sub-dialect where a country has several:** Saudi has Najdi in the centre and Hijazi in the west, and Oman varies too. Najdi is the likely choice for Saudi.

### Audio
- Each variant is recorded in its own country's voices with `npm run audio`, which costs nothing extra.
- Keep the letter-sound fixes in `tools/make_audio.py` (`SPECIAL`) as they are.

## Keeping progress safe: the most delicate part

About 100 learners have saved progress (see the memory rule "Keep learner progress"). The rules:

- **Band IDs and unit keys must not change.** Progress is keyed by band id (`u.key + '-' + si`) and tests by `u.key`. Dialect variants change the words *inside* a band, never its id.
- **Existing progress becomes the learner's Kuwaiti progress.** The migration **copies** `done`, `tests`, `rv` and `lm` into the Kuwaiti record (bands and tests of shared units go to the shared record instead) and **never moves, resets or deletes** the old fields. Leave the old fields in place until the new version has been live long enough to be sure nothing was lost.
- **Cloud sync must save and merge each dialect's progress.** Today `merge()` in `src/core/store.js` takes the best of two copies (for example the highest diamonds per band). It must do the same for every dialect, so a phone and a laptop don't overwrite each other.
- **The database rules must accept the new shape.** `firestore.rules` checks `progress/{uid}` (`state` must be a map; only `state` and `updatedAt` keys). A new field inside `state` is fine. Check it anyway.
- **Saved fields today** (`src/core/store.js`): `xp, streak, last, day, dx, done, hdr, lm, tests, goal, sav, svd, rv, vc, vct`. The new fields would be the chosen dialect and per-dialect progress.

## What was built (stage A, 7 December 2026, branch country-dialects)

- **Progress stays where it is.** The saved fields `done`, `tests` and `rv` at the top of the state are the Kuwaiti progress *and* the progress of shared units in every dialect. Nothing is copied or moved for existing learners. Other dialects live in `dl: {ae: {done, tests, rv}, …}`; `dial` is the dialect being learned and `dlt` when it was chosen. `lm` (letter levels) and `hdr` stay shared.
- `rec(u)` in `src/core/store.js` says where a unit's progress goes; `isDone`, `testBest`, loose threads, the lesson and test endings, the rug and friends' cards all go through it.
- `merge()` takes the best of each dialect from both copies, and the latest dialect choice.
- `src/data/dialects.js` lists the six dialects. Only Kuwaiti is `ready`; on the dev server all six can be picked (their lessons still use Kuwaiti words) so the mechanism can be tried.
- Profile: a Dialect section with bands done per dialect (hidden while only one dialect can be picked, so the live site looks unchanged). Learn page: a note saying which dialect you're learning when it isn't Kuwaiti.
- **Old app copies:** an old cached version of the app drops `dl` and `dial` when it saves. That can't happen to real learners until a second dialect is live, by which time every device has updated. On the dev server, testing with a real account writes `dl` to that account's cloud progress.
- The admin totals still count the top-level (Kuwaiti) progress.

## Decided 7 December 2026: no standard dialect

- There is **no standard dialect**. Every learner, new or existing, must pick one of the six in a popup that can't be skipped. All six can be picked on the live site as soon as this ships; each country's own words are written afterwards, band by band. Until a band has them, it shows the course's current words.
- Learner-facing text never calls the course "Kuwaiti". (Internally, `kw` progress still lives in the old top-level fields; that is only storage.)
- The dialect being learned shows as a flag in the top bar; tapping it switches dialect.

## Rollout, in order

1. **Mechanism only, Kuwaiti only.** Add the dialect choice, per-dialect progress, the migration and sync, with Kuwaiti as the only dialect. Learners see no change. Check on real accounts that every bit of progress came through.
2. **Second country, A0 only.** Pick the country most learners choose as their voice (the admin box counts voices; see `voices` in `src/core/stats.js`). Write its A0 variants, have a native check them, record the audio, release.
3. **Grow:** more levels for that country, then more countries, one at a time.

## Open questions for the owner

- Which country comes second?
- For Saudi: Najdi or Hijazi?
- Who can check each country's text as a native speaker?
- Should the dialect question come right after sign-up, before the first lesson, or as a card on the Learn page?
- Should existing learners be asked once to choose their dialect, or default silently to Kuwaiti?

## Useful first step

Count how many of the course's ~824 Arabic lines (`tools/say.json`, made by `npm run audio`) are dialect-specific and would need a version per country. That gives a real estimate of the work for each country.
