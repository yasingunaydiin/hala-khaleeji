/* The privacy policy (/privacy/), the account deletion page (/delete-account/) and the Android test page (/android/,
   linked from the social bios, with the two steps to become a tester): plain pages in the homepage's
   styles, which the Play Store links to. vite.config.js adds them to the build and serves them on the dev server.
   Keep them true to what the app does: firestore.rules lists everything that is saved in the cloud. */
import {readFileSync} from 'node:fs';

const SITE = 'https://learnkhaleeji.com';
const MAIL = 'hello@learnkhaleeji.com';
const UPDATED = '19 December 2026';

const PRIVACY = `
<h1>Privacy policy</h1>
<p class="lg-date">Last updated ${UPDATED}</p>
<p>Hala is a free app for learning Gulf Arabic, on the website <a href="/">learnkhaleeji.com</a> and as an Android app. This page explains what Hala saves about you, why, and how to remove it. In short: Hala keeps only what it needs to save your progress, shows no ads and sells nothing about you.</p>

<h2>Your account</h2>
<p>To learn with Hala you make an account, so your progress is saved and you can carry on from any device. You sign in with Google or with an email address and password. Hala then saves:</p>
<ul>
<li><b>Your account:</b> your email address, and the name and profile picture of your Google account if you sign in with Google. You can change your name on your profile.</li>
<li><b>Your progress:</b> the lessons you finished and how well, your XP, streak and daily goal, the words you got wrong (to practise again), the dialects you learn, the voice you chose and other settings.</li>
<li><b>When you joined,</b> and, if you arrived through a tagged link (for example the QR code on our printed cards), which link that was.</li>
<li><b>Your choices on a few questions in the app,</b> if you answer them: which levels you're waiting for, and whether you'd like Hala on your home screen or as a phone app.</li>
</ul>
<p>A copy of your progress and settings is also kept on your device (in the browser's storage, or in the app's own storage on your phone), so lessons open quickly and work when you're offline for a moment.</p>

<h2>Weaving circles</h2>
<p>If you join a weaving circle with friends, the people in your circle see a card with your name, streak, XP and rug. Nobody else can see it. You can leave a circle at any time.</p>

<h2>Problem reports</h2>
<p>If you report a problem in a lesson, the report holds what you wrote, the question and the answers on screen, and, if you're signed in, your account's ID, so we can tell you when it's fixed. Only we can read reports, and we delete them once the problem is dealt with.</p>

<h2>Visits from tagged links</h2>
<p>When someone opens the website through a tagged link, we count that visit with the link's name and the time. Nothing about who you are is saved with it.</p>

<h2>Cookies and analytics</h2>
<p>The website asks before it uses analytics cookies (Google Analytics). They're only set if you accept, and you can change your choice at any time under <i>Cookie settings</i> at the bottom of the homepage or on your profile. The Android app uses no analytics and no advertising.</p>

<h2>Who handles your data</h2>
<p>Hala runs on Google Firebase: Firebase Authentication for accounts, Cloud Firestore for saved progress and Firebase Hosting for the website. Google processes this data for us and doesn't use it for its own purposes. Your data is never sold or shared for advertising.</p>
<p>All connections are encrypted. Each learner can read and change only their own saved progress. Hala's owner can see learners' progress to make overall statistics, such as how many learners finished each unit.</p>

<h2>How long we keep it</h2>
<p>We keep your account and progress until you delete them. You can reset your progress or delete your account yourself, at any time, on your profile.</p>

<h2>Deleting your account</h2>
<p>On your profile, under <i>Account</i>, choose <i>Delete account</i>. Your account and everything saved with it are removed straight away. You can also ask us by email. See <a href="/delete-account/">Delete your account</a>.</p>

<h2>Your rights</h2>
<p>You can ask us for a copy of your data, to correct it or to delete it, and you can object to how we use it. Write to <a href="mailto:${MAIL}">${MAIL}</a>. If you live in the EU or UK and aren't happy with our answer, you can also complain to your data protection authority.</p>

<h2>Children</h2>
<p>Hala is not aimed at children under 13, and we don't knowingly collect data from them. If you think a child has made an account, write to us and we'll delete it.</p>

<h2>Changes</h2>
<p>If we change this policy, we'll update it here and change the date at the top.</p>

<h2>Contact</h2>
<p>Questions about your privacy: <a href="mailto:${MAIL}">${MAIL}</a>.</p>
`;

const DELETE = `
<h1>Delete your account</h1>
<p>You can delete your Hala account and everything saved with it at any time. This works the same on the website and in the Android app.</p>

<h2>In Hala</h2>
<ol>
<li>Sign in and open your <b>Profile</b>.</li>
<li>Go to <b>Account</b>.</li>
<li>Choose <b>Delete account</b> and confirm.</li>
</ol>
<p>Your account is removed straight away.</p>

<h2>By email</h2>
<p>Can't sign in any more? Write to <a href="mailto:${MAIL}?subject=Delete%20my%20Hala%20account">${MAIL}</a> from the email address of your account, or tell us which Google account you used, and we'll delete it within 30 days.</p>

<h2>What is deleted</h2>
<ul>
<li>Your account: your email address, name and profile picture.</li>
<li>Your progress in every dialect: lessons, XP, streak, the words to practise again and your settings.</li>
<li>Your weaving circle, your card and your invite code.</li>
<li>When you joined, your answers to the app's questions, and any "fixed" notes waiting for you.</li>
</ul>
<p>Problem reports you sent are kept until we've dealt with them, then deleted. Nothing is kept after that.</p>
<p>Only want to start again? <b>Reset progress</b>, also under Account on your profile, clears your progress but keeps your account.</p>
<p>More about what Hala saves: <a href="/privacy/">Privacy policy</a>.</p>
`;

const GROUP = 'https://groups.google.com/g/hala-android-testers';
const OPTIN = 'https://play.google.com/apps/testing/com.learnkhaleeji.hala';
const ANDROID = `
<h1>Hala for Android</h1>
<p>The Android app is ready to test on Google Play. Become one of the first testers in two steps. It's free, and your progress from the website comes with you.</p>
<div class="lg-step"><b>1</b><div><h2>Join the testers' group</h2><p>Open the group and tap <i>Join group</i>, with the Google account you use on your phone.</p><a class="lg-btn ghost" href="${GROUP}" target="_blank" rel="noopener">Join the group</a></div></div>
<div class="lg-step"><b>2</b><div><h2>Get the app</h2><p>Tap <i>Become a tester</i>, then <i>download it on Google Play</i> and install Hala.</p><a class="lg-btn" href="${OPTIN}" target="_blank" rel="noopener">Get the app</a></div></div>
<p>Use the same Google account for both steps. Please keep the app for two weeks: Google needs testers to stay in before Hala can go out to everyone.</p>
<p>Something not working? Write to <a href="mailto:${MAIL}">${MAIL}</a>. On iPhone? Learn on <a href="/">learnkhaleeji.com</a> for now; the iPhone app comes later.</p>
`;

const CSS = `
.lg{max-width:720px;margin:0 auto;padding:40px 20px 30px;line-height:1.6}
.lg h1{font-size:clamp(32px,4.2vw,44px);line-height:1.1;color:var(--acc);margin:0 0 8px;letter-spacing:-.01em}
.lg h2{font-size:21px;margin:30px 0 6px}
.lg p,.lg li{color:var(--ink);font-size:16px}
.lg ul,.lg ol{padding-inline-start:22px}.lg li{margin:4px 0}
.lg a{color:var(--acc)}
.lg-date{color:var(--mut)!important;font-size:14px!important;margin:0 0 20px}
.hl-foot a{color:inherit}
.lg-step{display:flex;gap:16px;align-items:flex-start;margin:26px 0;padding:20px;border:1px solid var(--line);border-radius:16px}
.lg-step>b{flex:none;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:var(--gold);color:#1d1512;font-size:22px}
.lg-step h2{margin:6px 0 4px}
.lg-btn{display:inline-block;margin-top:8px;padding:12px 22px;border-radius:12px;background:var(--red);color:#fff!important;font-weight:700;text-decoration:none;border:2px solid var(--red)}
.lg-btn.ghost{background:transparent;color:var(--ink)!important;border-color:var(--line)}`;

function page(css, path, title, desc, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}/${path}/">
<link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="theme-color" content="#1d1512">
<script>/* the theme chosen on this device (src/core/prefs.js), before anything draws */try{var t=localStorage.getItem('hala-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;500;600;700&display=swap">
<style>${css}
${CSS}</style>
</head>
<body class="homev">
<header class="top"><div class="bar"><a class="brand" href="/" aria-label="Hala, home"><img class="logo" src="/logo.png" alt="" width="42" height="42"><span>Hala<small>Khaleeji Arabic</small></span></a></div><div class="sadu"></div></header>
<main class="lg">${body}</main>
<footer class="hl-foot"><a href="/">Hala</a> · <a href="/privacy/">Privacy</a> · <a href="/delete-account/">Delete your account</a> · <a href="mailto:${MAIL}">${MAIL}</a></footer>
</body>
</html>
`;
}

/* every page: [path, html] */
function legalPages() {
  const css = ['base', 'header', 'home'].map(f => readFileSync(`src/styles/${f}.css`, 'utf8')).join('\n');
  return [
    ['privacy/index.html', page(css, 'privacy', 'Privacy policy · Hala', 'What Hala saves about you, why, and how to remove it.', PRIVACY)],
    ['delete-account/index.html', page(css, 'delete-account', 'Delete your account · Hala', 'How to delete your Hala account and everything saved with it.', DELETE)],
    ['android/index.html', page(css, 'android', 'Hala for Android · Test it on Google Play', 'Become a tester of the Hala Android app on Google Play in two steps.', ANDROID)],
  ];
}

export {legalPages};
