# Developing Hala

How the project is laid out, how to run it, and how accounts, tests, audio and reports work.

A web app built with [Vite](https://vite.dev). It builds to a static site, so any static host works. Accounts and progress sync use Firebase.

## Project structure

```
index.html              page markup; loads src/main.js
src/
  main.js               entry point: loads styles, wires up the app, starts it
  config.js             Firebase settings (public values, see step 1 below)
  data/                 course content: letters, units, short vowels, artwork
  core/                 progress store, audio, analytics, helpers
  lessons/              building questions, letter and vowel practice, the lesson runner, problem reports
  ui/                   pages and parts: Learn, Letters, Profile, sheets, router, confetti
  account/              Firebase connection, sign-in page, session and cloud sync
  styles/               CSS, one file per area
public/                 copied as-is: audio/ recordings, icons/, logo.png
tools/                  audio recording and question checks (not shipped)
firestore.rules         database security rules
firebase.json           Firebase Hosting and rules config
```

Course content lives in `src/data/`: A0 in `units.js`, A1 in `units-a1.js`, A2 in `units-a2.js`, B1 in `units-b1.js`. Each band is a short list written with the helpers in `src/data/fmt.js`, which explains every format. A band can have:

| Field | What it adds |
|---|---|
| `items` | Words or phrases (`V`): meaning, "how do you say", listening and matching questions |
| countries on a word | The fifth field of a `V` line, like `kw` or `qa,ae`: the word's card shows those flags and "Typical in…". Words in a country band get that country unless marked `-` (used everywhere) |
| `P: 1` | Treat the items as phrases: adds sentence-building questions |
| `chat` | Choose-your-reply questions (`C`): someone speaks, you pick the answer |
| `ask` | Situations (`S`): "Your friend shows you their new car. You say…" |
| `read` + `qs` | A short reading passage (`P`) shown first, then questions about it (`Q`) |
| `m: 'az'` | WhatsApp Arabic: the second field of each item is how it is typed in Latin letters |
| `six` | One word in all six countries (`X`), shown side by side with flags |

After changing content, run `npm run audio` and then `npm run check`. The check also reports two words with the same Arabic or English in one unit, since that would give a question two right answers.

Accounts use [Firebase](https://firebase.google.com) on its free Spark plan, which needs no credit card and doesn't pause projects when nobody uses them. It provides email and password sign-up, Google sign-in, password reset emails and a database (Firestore). Until you fill in `src/config.js`, Hala runs without accounts and keeps progress in the browser.

## 1. Create the Firebase project (about 10 minutes)

1. Go to console.firebase.google.com, click **Create a project** and name it (for example `hala`). Google Analytics is optional; you can switch it off.
2. **Turn on sign-in:** open **Build > Authentication > Get started**. Under **Sign-in method**, enable **Email/Password**, then enable **Google** and pick a support email.
3. **Create the database:** open **Build > Firestore Database > Create database**, choose a location near your learners, and start in **production mode**.
4. **Add the privacy rules:** in Firestore, open the **Rules** tab, replace everything with the contents of `firestore.rules`, and click **Publish**. These rules let each learner read and change only their own progress.
5. **Get your config:** open **Project settings** (the gear icon), scroll to **Your apps**, click the **</>** (Web) icon, and register an app called `hala`. You don't need Firebase Hosting for this step. Firebase then shows a `firebaseConfig` block.
6. Copy `apiKey`, `authDomain`, `projectId`, `appId` and `measurementId` from that block into `src/config.js`.

These config values are designed to be public. The rules are what protect the data.

## 2. Run it locally

You need [Node.js](https://nodejs.org) 20 or newer.

```sh
cd ~/khaleeji-arabic
npm install        # first time only
npm run dev        # opens a local server that reloads as you edit
```

Open http://localhost:8080. `localhost` is already allowed for sign-in.

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built `dist/` to check it before deploying |
| `npm run check` | Generates thousands of lessons and checks every question and recording |
| `npm run audio` | Records audio for new or changed Arabic text (see Audio below) |
| `npm run deploy` | Builds and uploads to Firebase Hosting |

## 3. Put it online

**Option A: Firebase Hosting (simplest).** This uses the same project, gives you a free `https://<project>.web.app` address, and that address is allowed for sign-in automatically.

```sh
cd ~/khaleeji-arabic
npx firebase login                    # first time only
npx firebase use --add                # first time only: pick your project
npm run deploy                        # builds, then uploads the site and the rules
```

**Option B: Vercel, Netlify or GitHub Pages.** Any static host works: use `npm run build` as the build command and `dist` as the output folder. After deploying, add your live domain in Firebase under **Authentication > Settings > Authorized domains**, or sign-in will refuse to run there.

## How accounts behave

- **Everyone signs in first.** New visitors see the homepage; "Get started" opens Create account and "I already have an account" opens Sign in. Lessons open only once signed in.
- **Old guest progress:** people who learned as guests before sign-in was required keep it. Signing up or in on that device moves it into the account, and bands keep the best diamonds from either copy.
- **Progress syncs** after every lesson, so learners can switch between phone and laptop.
- **New accounts** can start straight away. Firebase also sends them an email to verify their address, but Hala doesn't require it.
- **Forgot password** sends an email with a link to a Firebase page where learners choose a new password. They then sign in to Hala as normal. You can change the email's wording under **Authentication > Templates**.

## Home screen and offline use

Hala is a web app, not a store app: learners can add the site to their home screen, where it opens in its own window without the browser bar, and use it offline, recordings included.

- **Android, and Chrome or Edge on a computer:** the browser can add it directly. The Learn page shows an "Add Hala to your home screen" card with an **Add** button (the browser's own confirmation may still say "Install"), and the profile has the same under Account > Home screen.
- **iPhone and iPad:** Safari has no button a website can use for this, so the card explains it: tap Share, then **Add to Home Screen**.
- "Not now" hides the card for 14 days. Once Hala is on the home screen, the card goes away.
- **Offline:** the service worker (`src/pwa/sw.js`) saves the whole app the first time someone opens the site, and the recordings in the learner's voice (about 11 MB) once they have picked a dialect. Visitors who haven't picked one download no recordings in advance. After that it opens without a connection. Progress made offline is kept on the device and syncs after the next lesson with a connection. The profile shows "Works offline" once everything is saved.
- **Updates:** `npm run build` writes `dist/sw.js` with the list of built files and a version made from their contents. After a deploy, the next visit downloads the new version in the background and uses it from the visit after that. Recordings stay on the device between deploys; only new and re-recorded clips are downloaded (each is saved with the start of its sha1).
- The service worker only runs in the built site, not in `npm run dev`. Test it with `npm run build && npm run preview`.
- The icons are `public/icons/icon-192.png` and `icon-512.png`; the 512 one is also the "maskable" icon Android crops to a circle or rounded square, so keep the logo inside its middle 80%. The name, colours and start page are in `public/manifest.webmanifest`.

## Weaving circles (friends)

Learners can add friends and see each other's streak, XP and rug, on the profile page under **Your weaving circle**.

- **Invite codes:** everyone gets a private 8-character code like `VT5E-UCVV` (no 0/O or 1/I). "Invite a friend" shares a link, `/#join=CODE`, or copies it. Someone who opens the link and isn't signed in yet is added once they sign up or in.
- **Both ways:** using a friend's code puts each of you in the other's circle. Either person can remove the other, which ends it for both.
- **New code:** "Get a new code" stops the old code from working, for example after it was shared too widely. Friends already in the circle stay.
- **What friends see:** a card in `profiles/{uid}` with the learner's name (never their email), streak, streak savers, XP, woven bands and header. It's updated after every lesson, together with the progress sync. A circle holds up to 50 friends.
- **Rules:** `firestore.rules` lets someone read a card only if they're in that learner's circle, and lets someone join a circle only with that learner's current code. Publish the rules (`npx firebase deploy --only firestore:rules`) **before** this goes live, or circles won't load.

## Levels and tests

The course is split into levels, A0 (Beginner), then A1 to C2, listed in `src/data/levels.js`. A0, A1, A2 and B1 have units. Each level's units sit in their own file and are marked with `lv`; a level with no units shows as "Coming soon".

- **Side trips:** a unit with `free: 1` (like "Around the Gulf") opens at any time and never blocks the next unit or level.

- **Unit tests:** after each unit's bands there is a test: 15 questions from every band in the unit plus a matching round, with no hints and no second tries. Scoring 80% opens the next unit; learners can retake it as often as they like. Passing the last unit test in a level opens the next level.
- **Jump here?:** a locked unit offers a 20-question test on everything before it in its level (or the whole previous level, for a level's first unit). Passing it opens the unit and counts the skipped bands as woven.
- Progress saved before tests existed keeps working: any unit a learner had already started stays open.

## Dialects

There is no standard dialect: every learner learns Hala in one of six Gulf dialects (Kuwaiti, Bahraini, Qatari, Emirati, Omani, Saudi Najdi), listed in `src/data/dialects.js`.

- **Choosing:** a popup that can't be skipped asks every learner once: new learners right after signing up, existing learners the next time they open Hala (`src/ui/dialAsk.js`). After that, the flag in the top bar shows their dialect; tapping it switches dialect, with how many bands they have done in each. The Profile has the same switcher. The voice's country follows the dialect; under **Profile > Voice** learners only pick a man or a woman.
- **Each dialect's own words:** `src/data/dialects/<code>.js` lists only the lines that differ, written with `D` (see `src/data/fmt.js`), each keyed by the line exactly as the course files have it. `src/data/variants.js` swaps them in while a learner learns that dialect, and puts the course's line back for any line a dialect doesn't list. Words, chat turns, situations, conversations, readings and fill-the-gap sentences can all be swapped, and so can a band's little sign (`g`). Conversations are read in the dialect's own voices. The course files themselves never change.
- **Not swapped:** shared units (`shared: 1`: the alphabet, First reading and Numbers, the same in every dialect), the country side trips, "six countries" bands and WhatsApp Arabic.
- **After adding a dialect's lines,** run `npm run audio` (they are recorded only in that country's voices), then `npm run check`, which builds lessons and tests in every dialect and reports any dialect line that no longer matches a line in the course.
- **Progress per dialect:** each dialect has its own rug: bands, test scores and loose threads. Shared units, XP, streak, daily goal and letter levels count in every dialect. The progress fields at the top of the saved state (`done`, `tests`, `rv`) hold the Kuwaiti progress and the shared units, where everyone's progress was saved before dialects existed, so nothing had to move. Other dialects are saved under `dl`, with the choice in `dial` and when it was made in `dlt`.
- **Cloud copy:** `dial`, `dlt` and `dl` are also saved to `dialects/{uid}`, because an older copy of the app still open on another device saves `progress/{uid}` without them. Signing in adds the copy back. Publish the rules (`npm run deploy` does) so it can be saved. Deleting an account deletes it.
- **Admin:** the totals count a band as done in any dialect, and show which dialect learners chose.

## Review, daily goal and streaks

- **Loose threads (review):** any word a learner gets wrong in a lesson or test is saved as a loose thread (`src/core/review.js`). It comes back 2 days later; when the learner gets it right it comes back after 5 days, then 12, and after that it counts as woven back in. A wrong answer sends it back to 2 days. When threads are due, the Learn page shows a "Re-weave" card that opens a short review lesson of up to 8 words.
- **Daily goal:** learners pick 15, 30 (the default), 50 or 80 XP a day on their profile. The meter on the Learn page follows it.
- **Streak savers:** everyone starts with one, earns another every 7 days of streak, and can hold 2. If a learner misses days, savers cover them automatically the next time they finish a lesson, and the Learn page says so that day.
- **Words:** the Words tab lists every word and phrase from bands the learner has woven, grouped by unit, with its recording. Search works in English, Arabic (with or without vowel marks) and transliteration. Loose threads are marked.

## Waiting for a level ("Soon" votes)

Levels that aren't written yet show **Soon** in the Levels list. A learner can tap it to say they're waiting for that level: it turns into a thumbs up, and tapping again takes it back. Each learner's votes are one document, `wants/{uid}` with the list of levels.

- **Who sees the totals:** only the admin, the account whose Firebase user id is `admin` in `src/config.js` (the same id is in `firestore.rules`). Their profile shows an **Admin** box with how many learners are waiting for each level. `npm run stats` shows the totals too.

## Admin stats

The admin's profile has an **Admin** box with live totals from everyone's saved progress: how many learners there are and how many are active, where each learner has got to, and for every unit how many started it, wove every band and passed the test (open a unit for each band). It also shows the "Soon" votes and the voices and goals learners picked. It never shows names or emails. `firestore.rules` lets only the admin's user id read other learners' progress; the numbers come from `src/core/stats.js`, which `npm run stats` uses too. Each time the box loads it reads one document per learner, which is well within the free plan.
- **Rules:** learners can read and change only their own votes. Publish the rules (`npx firebase-tools deploy --only firestore:rules`) before this goes live, or votes can't be saved.
- **Deleting an account** deletes its votes.

## Free plan limits

The Spark plan allows 50,000 database reads and 20,000 writes a day. Hala writes once per finished lesson and reads once per sign-in, which is enough for hundreds of daily learners. Past that, the Blaze plan charges per use, and you can set a budget alert on it.

## Analytics

Hala sends Google Analytics events when `measurementId` is set in `src/config.js`. You can see them in the Firebase console under **Analytics**, or in more detail at analytics.google.com.

| Event | When | Extra details |
|---|---|---|
| `level_start` | A lesson opens | stage name, unit, whether it's practice |
| `level_end` | A lesson ends | `success` true or false, diamonds, mistakes |
| `lesson_quit` | Someone closes a lesson partway | which question they stopped at |
| `sign_up`, `login` | Account created, or signed in | `email` or `google` |
| `get_started` | Someone taps Get started on the homepage | `from` (`hero` or `end`) |
| `test_start`, `test_end` | A unit test or jump test starts or ends | `kind` (`unit` or `jump`), unit, `score`, `pass` |
| `letter_level` | A letter practice run raises a letter's level | letter, level |
| `header_change` | Someone picks a profile header | which band, or `default` |
| `review_start`, `review_end` | A loose-threads review starts or ends | number of words, how many were re-woven |
| `goal_set` | Someone picks a daily goal | the goal in XP |
| `install_prompt`, `app_installed`, `install_later` | The install prompt is answered, the app is installed, or "Not now" is tapped | `outcome` (`accepted` or `dismissed`), whether it's an iPhone |
| `circle_invite`, `circle_add`, `circle_remove` | Someone shares their invite, adds a friend, or removes one | circle size after adding |
| `level_want` | Someone taps Soon on a level, or takes it back | level, `on` true or false |

Comparing `level_start` with `level_end` per stage shows which stages people find too hard or give up on.

### Cookie consent

Analytics sets cookies, so it only starts once a visitor agrees. When `measurementId` is set, first-time visitors see a cookie banner with **Accept** and **Decline** (`src/ui/cookies.js`, `src/core/consent.js`).

- Until they choose, and after Decline, Analytics doesn't load at all: no cookies and no events.
- The choice is kept in the browser (`hala-consent` in local storage). Learners can change it later on their profile, under Account, and visitors can change it from **Cookie settings** in the homepage footer. Turning it off stops Analytics and deletes its cookies.
- Sign-in and saved progress use storage the app needs to work, so they don't ask for consent.
- Events only count people who accepted, so expect the numbers in Analytics to be lower than the real number of visitors.
- With `measurementId` empty there are no analytics cookies, and the banner never shows.

## Audio

Every Arabic letter, word and phrase has a recording in `public/audio/`, so audio works in every browser, even on devices without an Arabic voice. If a recording is missing, Hala tries the default voice, then the device's own Arabic voice.

The recordings are made with [Azure AI Speech](https://learn.microsoft.com/azure/ai-services/speech-service/) using its Gulf voices: a man and a woman for each of Kuwait, Bahrain, Qatar, the UAE, Oman and Saudi Arabia (listed in `src/data/voices.js`). Each voice has its own folder, like `public/audio/kw-m/` for the Kuwaiti man. Single letters are read out by name (ب is read as "baa").

- **Voice:** a man or a woman from the country of the learner's dialect (see Dialects). Learners pick man or woman under **Profile > Voice**; the choice is saved with their progress. Before choosing a dialect, the Kuwaiti man.
- **Country words:** words tagged with countries, the forms in "six countries" bands and each dialect's own lines are only recorded in those countries' voices, and always play in one of them: the learner's own country if it is one, otherwise the first. The learner's choice of man or woman still applies.
- **Offline:** the service worker saves only the learner's voice (about 5 MB), and switches when they change it.

**After adding or changing words**, record the new ones (it skips text that already has a recording and deletes unused files), then check everything:

```sh
cd ~/khaleeji-arabic
npm run audio
npm run check
```

The recorder needs node, macOS `afconvert` and an Azure Speech key. To set it up:

1. In the [Azure portal](https://portal.azure.com), create a **Speech service** with the **Free F0** pricing tier. It allows 500,000 characters a month and never charges; recording all of Hala uses about 40,000. Some regions refuse new resources; North Europe works.
2. Under the resource's **Keys and Endpoint**, copy KEY 1 and the region into a `.env` file in the project folder (git ignores it). Don't give these names a `VITE_` prefix, or the key ends up in the website.

```
AZURE_SPEECH_KEY=...
AZURE_SPEECH_REGION=northeurope
```

The free tier takes about 20 requests a minute, so the recorder sends 60 texts per request with a pause between them and cuts the audio at the pauses. Recording everything from scratch takes about half an hour.

## Problem reports

Every lesson has a flag button that lets learners report a problem with the current question. Reports are saved in Firestore under `reports`, with the lesson, the question, the right answer, what the learner picked and an optional note. Read them in the Firebase console under **Firestore Database > Data > reports**. Learners can send reports but can't read, change or delete them. After changing `firestore.rules`, publish them again (Firestore > Rules > Publish, or `npx firebase-tools deploy --only firestore:rules`).
