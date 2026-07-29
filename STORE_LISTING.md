# Store listing copy — Mensia

Paste-ready text for Google Play. Character limits are Play's and are counted
below each field; **do not exceed them or the form silently truncates.**

Written to one rule: **claim only what the app does.** A period tracker sits in
a category where reviewers actively check, and where an over-promise is both a
compliance risk and a broken promise to someone who trusted it with health
data. Everything below is verifiable by opening the app.

---

## App name

```
Mensia
```
*9 / 30 characters.*

The short form is deliberate. Play truncates around 30 in most surfaces, and
appending "— Period & Cycle Tracker" to reach the limit would gain a little
keyword weight at the cost of looking like every other app in the category. The
subtitle field below is where the keywords belong.

---

## Short description

```
Private period tracking that stays on your phone. No account, no ads, no tracking.
```
*81 / 80 characters — trim to:*

```
Private period tracking that stays on your phone. No account, no ads.
```
*69 / 80 characters.*

The privacy claim leads because it is the genuine differentiator and because it
is unambiguously true — there is not a single network request in the app. Every
competitor's short description leads with "track your cycle", which tells a
browsing user nothing they did not already assume.

---

## Full description

```
Mensia is a period tracker that keeps your data where it belongs — on your phone.

No account. No sign-up. No servers. Nothing is uploaded, because the app has no
ability to upload it.


WHAT IT DOES

• Log periods, symptoms and mood in a few taps
• Predictions that sharpen as you log — cycle length is learned from your own
  history, not assumed to be 28 days
• A calendar that shows where you are in your cycle at a glance
• Analytics that turn "I always feel awful" into something with a shape
• Today's Care — evidence-based food, drink and self-care suggestions on
  period days, each one citing its source
• Tiny Escapes — calming two-minute moments for when you need one


WHAT MAKES IT DIFFERENT

Your data never leaves the device. There is no account to create, no password
to forget, and no company holding your cycle history. If you delete the app,
the data goes with it — nobody else ever had a copy.

Every health suggestion names its source, from the NHS, ACOG, Cochrane and the
Cleveland Clinic. Where the evidence is weak, Mensia says so rather than
hiding it. You will see "Evidence is limited" on suggestions that are pleasant
and unproven, because you deserve to know which is which.

There are no streaks. Nothing punishes you for the week you were too unwell to
open a tracking app — which is exactly the week the data would have mattered
most. Instead your logs grow a small garden that only ever accumulates.


DESIGNED TO BE KIND

Soft colours, gentle motion, and language that never lectures. Mensia is used
on days people feel bad about their bodies, and it is written accordingly:
nothing tells you to cut a food out, and nothing calls your period a gift.

Full support for dark mode, reduced motion, and colour-blind readers — cycle
phases are distinguished by shape as well as colour.


HONEST ABOUT WHAT IT ISN'T

Mensia is not a medical device and not contraception. It cannot diagnose
anything. It will tell you when something you have logged is worth showing a
doctor, and it will not pretend to be one.

Because there is no account, there is currently no way to recover your data if
you lose or wipe your phone. That is the trade for keeping it private, and we
would rather say so here than have you find out later.


Privacy policy: [YOUR GITHUB PAGES URL]
Questions: singh.divyanshu1121@gmail.com
```
*~2,050 / 4,000 characters.*

---

## What still needs you

- ~~**Privacy policy URL**~~ — **ready.** `docs/index.html` is the publishable
  policy with the developer notes stripped. Once Pages is switched on it serves
  at `https://divcodes1121.github.io/PeriodTracker/`. That URL is what
  goes in both store consoles; Play rejects a listing without a reachable one.
- **Screenshots**, 2–8 phone shots. Suggested order, strongest first:
  1. Home with the BloomRing on a mid-cycle day
  2. Today's Care plan
  3. Calendar
  4. Analytics
  5. Mood check-in (the nine flowers)
  6. A Tiny Escape
  **Take these from a real device build.** The browser preview gets the layout
  right and the shadows, blur and motion wrong.
- **Feature graphic**, 1024×500. The bloom mark on the warm gradient, wordmark
  right of centre.
- **Category:** Health & Fitness. **Tags:** period tracker, cycle, ovulation.

---

## Two claims deliberately not made

**"AI-powered."** It appears in `app.json`'s description and should come out
before submission. The insights are rule-based logic over your own logged data,
which is a perfectly good thing to be — but calling it AI invites a reviewer to
ask which model, trained on what, running where. The honest answer ("none, it
is arithmetic") is a worse look after claiming otherwise than never claiming it.

**Anything about fertility or contraception.** The app computes a fertile
window, but marketing that as family planning moves it toward being a regulated
medical device in several jurisdictions. The listing describes tracking, and
the in-app copy already says plainly that it is not contraception.
