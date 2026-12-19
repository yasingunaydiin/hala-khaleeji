# Hala on Google Play: what to fill in

Everything the Play Console asks for when the app is created, ready to paste.
The images are in this folder: `phone-01.png` … `phone-07.png` (phone screenshots, 1080×1920),
`feature-1024x500.png` (feature graphic) and `icon-512.png` (app icon).

---

## Store listing

**App name** (max 30)
```
Hala: Learn Gulf Arabic
```

**Short description** (max 80)
```
Free five-minute lessons in Kuwaiti, Emirati, Saudi and every Gulf dialect.
```

**Full description** (max 4000)
```
Hala teaches the Arabic people really speak in the Gulf, in short lessons you can finish in five minutes.

PICK YOUR DIALECT
Kuwaiti, Bahraini, Qatari, Emirati, Omani or Saudi (Najdi). Every lesson uses that country's words, read by voices from there. Want to understand the rest of the Gulf too? Switch dialect any time and your progress in each one is kept.

START FROM ZERO
Begin with the 28 letters and learn to read Arabic step by step, with every letter's four shapes and its sound. Then move on to greetings, numbers, food, family, the souq and real conversations: 106 lessons in 26 units, from complete beginner upwards.

HEAR EVERY WORD
Every word and sentence has a recording. Listen, pick what you heard, match words to their meaning, and build sentences yourself.

WEAVE YOUR OWN SADU RUG
Every lesson you finish weaves a new band into your rug, in patterns inspired by Bedouin sadu weaving. Earn up to three diamonds per lesson, keep a daily streak and set a goal that suits you.

PRACTISE WHAT YOU MISSED
Words you get wrong become loose threads. Re-weave them later until they stick.

LEARN WITH FRIENDS
Start a weaving circle with friends to see each other's streaks and rugs.

ONE ACCOUNT, EVERY DEVICE
Sign in with Google or email and your progress is saved: carry on at learnkhaleeji.com or on another phone.

Hala is free, with no ads.
```

**App category:** Education
**Tags:** Language learning, Education
**Contact email:** hello@learnkhaleeji.com
**Website:** https://learnkhaleeji.com
**Privacy policy:** https://learnkhaleeji.com/privacy/

---

## App content (Policy > App content)

**Privacy policy:** https://learnkhaleeji.com/privacy/

**Ads:** No, my app does not contain ads.

**App access:** "All or some functionality is restricted". Hala asks for an account before the first lesson, so give the reviewers a login:
- Name: Reviewer account
- Username: an email address made just for this (not your own)
- Password: its password
- Instructions: "On the first screen tap 'I already have an account' and sign in with this email and password."

**Content rating** (questionnaire, category "Reference, News, or Educational"):
- Violence, fear, sexual content, crude humour, drugs, alcohol, tobacco, gambling: **No** to all
- Profanity: **No**
- Can users interact or exchange content? **No**. There's no chat; a weaving circle only shows friends' names, streaks and rugs. If the form asks directly whether users can share their name with other users, answer **Yes** (only with friends they invite).
- Does the app share the user's location? **No**
- Digital purchases? **No**
- Expected result: Everyone / PEGI 3

**Target audience and content:** ages **13–15, 16–17 and 18+** (not under 13, as the privacy policy says). Appeals to children: **No**.

**News app:** No. **COVID-19 tracing:** No. **Government app:** No. **Financial features:** None. **Health:** None.

**Account deletion:**
- Can users create an account? **Yes**
- Delete account link: https://learnkhaleeji.com/delete-account/
- Can users delete some data without deleting the account? **Yes** (Reset progress)

---

## Data safety

**Does your app collect or share any of the required user data types?** Yes
**Is all of the user data collected by your app encrypted in transit?** Yes
**Do you provide a way for users to request that their data is deleted?** Yes

**Shared with third parties:** none. Firebase (Google) only processes data for Hala, which counts as a service provider, not as sharing.

**Collected** (all: *not* processed ephemerally; *required*, because Hala needs an account, except the problem report, which is *optional*):

| Data type | Why | Notes |
|---|---|---|
| Personal info > **Name** | App functionality, Account management | From Google sign-in, or typed on the profile |
| Personal info > **Email address** | App functionality, Account management | For signing in |
| Personal info > **User IDs** | App functionality, Account management | The Firebase account ID |
| App activity > **App interactions** | App functionality | Lessons done, XP, streak, settings |
| App activity > **Other user-generated content** | App functionality | The text of a problem report |

**Not collected:** location, contacts, photos or videos, audio, files, calendar, messages, health, financial info, web browsing, device IDs, crash logs, diagnostics. (The Android app has no analytics.)

---

## First release (closed testing)

**Release name:** 1.0 (1)
**Release notes:**
```
<en-US>
The first version of Hala for Android. Thanks for testing! Report anything odd with the flag button in a lesson, or write to hello@learnkhaleeji.com.
</en-US>
```
**File to upload:** `android/app/build/outputs/bundle/release/app-release.aab` (build it with `./gradlew :app:bundleRelease`).

After the first upload: in Play Console > **Test and release > App integrity > App signing**, copy the **SHA-1** and **SHA-256** of the *app signing key* and add them in Firebase (Project settings > Hala Android > Add fingerprint). Google signs the store version with that key, so Google sign-in needs it too.
