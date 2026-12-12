# Luang design research
Date: 2026-12-11. Sources checked: 12 searches, ~40 listings and articles. Items marked (memory) were not verified live.

## Product snapshot
- **What:** an Android app that shows people where their time goes and how much they have left, treating time like money. Remaining awake hours are the "balance".
- **Who:** Indonesian young adults (roughly 18 to 35), students and early-career workers, who lose hours to TikTok, Instagram and YouTube and want to protect time for work, side projects, reading and exercise.
- **Market and language:** Indonesia, UI copy in casual Indonesian ("Gimana hari ini?", "Udah atau belum?").
- **Core jobs:** (1) see my remaining time and today's screen use at a glance, (2) plan and log my day with almost no effort (voice), (3) keep a streak of good days.
- **Aha moment:** the onboarding reveal: "Sisa waktu sadarmu: 287.430 jam", followed by today's TikTok bar already at 64% when Home first loads (real data from usage stats, no input needed).
- **Constraints:** Android only (Material 3 Expressive is stable in Compose as of Dec 2026), usage access permission, microphone, AI voice parsing, 03:00 day close, phone data wins over spoken data.
- **Data note:** the PRD says ~72 years. BPS reports 2025 life expectancy at birth (new method, SP2020-LF) as **74,47 years**; the older-method figure is about 72 to 73. Decide which one to use and show the source in the app (open question).

## Competitors and neighbors

| App | Serves | Navigation | Home focus | Look in 3 words | Engagement | Users love | Users complain | Borrow / avoid |
|---|---|---|---|---|---|---|---|---|
| **Opal** | Focus and screen time (iOS first) | Tabs, sessions | Today's total, most used apps, Focus Score | Dark, gem-like, polished | Score, gems, streaks, leaderboard | Polish, animations | Redesign "overcomplicated", gems invisible, ~$100/yr | Borrow: one daily score. Avoid: decorative gamification that changes nothing |
| **Digital Wellbeing** (Android built-in) | Everyone on Android | Settings page | Donut chart of today, unlock count | Neutral, system, forgettable | App timers, bedtime | Free, already there | Easy to ignore, not strict | Borrow: the honest data. Avoid: chart nobody reads twice |
| **ScreenZen / One Sec** | Friction before opening apps | Settings-heavy | List of apps and rules | Utilitarian, settings | Pause before open | Works, cheap | Setup heavy, no positive goal | Borrow: per-app limits. Avoid: setup screens as the home |
| **Jeda** (local, Play Store) | Mindful screen time, Indonesian name | (memory, not verified) | Usage + pause | Calm | Pauses | Local tone | Small | Borrow: local, gentle voice |
| **Structured** | Day planner | Single timeline | Today as a vertical timeline | Clean, colorful, minimal | AI-drafted days, Replan | Timeline overview | Gaps between tasks hidden, AI weak | Borrow: timeline + "replan". Avoid: hiding untracked time (we show it) |
| **Rosebud / Reflect** | AI voice journaling | Journal list | Prompt + record | Soft, warm, reflective | Weekly round-up, insights | Voice to structured entry | Lost recordings when transcription stalls, daily AI caps | Borrow: voice → structured review. Avoid: losing a recording (always keep audio until saved) |
| **Life in weeks apps** (Memento Mori, Life Dots, Mori Weeks) | Life countdown | Single screen + widget | Grid of weeks lived vs left | Black and white, stoic | Widgets | Perspective | Morbid, nothing to do next | Borrow: the grid as a "reveal". Avoid: death framing; we frame it as a balance to spend well |
| **Bank / e-wallet apps** (Jago, GoPay, Jenius) (wildcard, memory) | Money | Bottom tabs | Balance hero, pockets, quick actions | Clean, confident, numeric | Notifications | Clear balance | Clutter | Borrow: balance hero + "eye" to hide, pockets |

## Patterns worth borrowing
1. **Balance hero** (banking apps, Cash App): one huge number at the top. For Luang it is awake hours left, in tabular numerals, with a tiny "−16 jam hari ini" delta. Directly expresses "time as money".
2. **Spending bars like budget pockets** (Jago-style pockets, memory): each limited app is a "pocket" with a bar; 50/80/100% change the bar color, never the whole screen.
3. **Timeline of the day** (Structured): the Day view in Riwayat is a 24-hour strip with sleep, activities, screen time and untracked gaps visible (fixing Structured's top complaint).
4. **Voice → structured review** (Rosebud, Reflect): speak, then see a card list of what AI understood, edit inline, confirm. Keep the recording until saved.
5. **Life grid reveal** (life in weeks apps): used once in onboarding and in Settings, not on Home every day.
6. **Streak with freeze** (Duolingo): flame and count near the starred activities; freeze shown as a shield, auto-used and explained the next morning.
7. **Duration chips** (Material 3 button groups / chips): one tap after ticking, pre-selected with the planned time.
8. **Bottom sheet with detents** (Material 3): tick sheet, mood popup, voice sheet are all bottom sheets in the thumb zone.

## What is current
| Trend | Source | Verdict |
|---|---|---|
| Material 3 Expressive stable in Compose (button groups, floating toolbars, wavy progress, shape morph, spring motion) | Android Headlines, Dec 2026; Google blog, May 2025 | **Adopt**: Android-only product; expressive shapes for the voice button, wavy progress while AI listens, spring motion |
| Calm data: one hero number instead of dashboards | trends baseline | **Adopt**: hero balance, small bars, no pie charts on Home |
| Warm neutrals and human personality vs generic AI look | trends baseline | **Adapt**: warm paper neutral in light mode, deep ink in dark; avoid cream+brass cliché by using a cool-ink + one vivid accent |
| AI states (idle, listening, thinking, review, failed, edited) | trends baseline | **Adopt**: voice planning and check-in need every state |
| Dynamic color from wallpaper | Material 3 | **Skip for v1**: the brand needs a stable identity and state colors (limits) must stay legible |
| Glass/blur navigation | iOS Liquid Glass | **Skip**: Android product, and legibility matters on bars |

## Engagement mechanics that fit
- **Aha:** the life-hours reveal at the end of Life setup, then live bars on first Home.
- **Activation:** within the first day: plan by voice once (or add 1 activity) and tick it. Target: first activity ticked within 60 seconds of reaching Home (sample "Baca 30m" pre-filled as suggestion).
- **Natural frequency:** twice daily (morning plan, night recap) plus glances when a limit notification arrives.
- **Loop:** cue (morning reminder at the user's time) → action (say the plan, 20s) → reward (day appears as a timeline, balance framing, streak +1 at night) → investment (recurring activities, mood history, journal).
- **Finish line:** "Hari ini beres" card at night: starred done, limits safe, mood saved. Home switches to a calm closed-day state.
- **Return path:** a lapsed user sees "Mulai lagi hari ini" and a fresh streak, never a list of missed days.
- **Will not do:** guilt notifications ("Kamu buang 3 jam!"), red full-screen alarms, threatening streak loss, leaderboards, infinite feeds, fake urgency. Over-limit is stated plainly in neutral copy.

## Visual mood
- Keywords: **clear, honest, calm-confident, a bit playful**. "A banking app for your time."
- Palette families: deep ink neutral + one vivid "time" accent; state colors for limit bars (safe, warning, over) kept separate from brand.
- Type: a characterful grotesk with great tabular numerals for the balance (e.g. Bricolage Grotesque or Space Grotesk display, Plus Jakarta Sans text, a nod to Indonesian type design).
- Density: balanced, thumb-zone actions, 48dp targets (Android).
- Motion: Material spring, short; ticking and streak have a small celebration with reduced-motion fallback.
- References from designs/INDEX.md: **cashapp** (big-number money display), **duolingo** (streak and celebration mechanics), **apple** (calm whitespace, 44-48 touch ergonomics), **notion** (calm list geometry for activities).

## Risks and anti-patterns
- Life countdown can feel morbid or anxious. Frame as "sisa waktu sadar" (awake time left), not death; allow hiding the number (eye toggle) like balances in banking apps.
- Shame around screen time. Over-limit must not be red-alarm everywhere; use a calm "lewat" state.
- AI misparsing. Always a review screen with edit, never silent save.
- Usage access permission is scary on Android. Prime it with a one-line reason and a visual of what Luang reads (app time only, not content).
- Grace window logic (03:00 close, 12:00 final) is invisible complexity; show it only when relevant ("Kemarin masih bisa dicentang sampai 12.00").

## Sources
- [Opal: Screen Time Control, App Store](https://apps.apple.com/us/app/1497465230), accessed 2026-12
- [Opal app review, Headway](https://makeheadway.com/blog/opal-app-review/), 2026
- [Screen time blocker strict mode examples, screensdesign.com](https://screensdesign.com/articles/screen-time-blocker-strict-mode-examples/)
- [ScreenZen, Google Play](https://play.google.com/store/apps/details?id=com.screenzen)
- [Jeda: Mindful Screen Time, Google Play](https://play.google.com/store/apps/details?id=com.usejeda)
- [Best Android apps for breaking screen addiction in 2026, TalkAndroid](https://www.talkandroid.com/524484-best-android-apps-for-breaking-screen-addiction-in-2026/)
- [Structured: Daily Planner, App Store](https://apps.apple.com/app/id1499198946)
- [Rosebud AI journaling, Fast Company](https://www.fastcompany.com/91167593/rosebud-ai-journaling-app-writing-partner)
- [Rosebud: AI Journal, App Store](https://apps.apple.com/us/app/id6451135127)
- [Life Dots, App Store](https://apps.apple.com/us/app/id6757269009), [Memento Mori: Life Tracker](https://apps.apple.com/us/app/-/id6756292687)
- [Compose Material 3 Expressive stable, Android Headlines](https://www.androidheadlines.com/2026/12/compose-material-3-expressive-stable-material-2-deprecated.html), 2026-12
- [Material 3 Expressive launch, Google blog](https://blog.google/products/android/material-3-expressive-android-wearos-launch/), 2025-05
- [Usia harapan hidup warga RI naik, Bisnis.com](https://ekonomi.bisnis.com/read/20251105/9/1926368/usia-harapan-hidup-warga-ri-naik-pengeluaran-per-kapita-rp128-juta), 2025-11-05
- [BPS Umur Harapan Hidup tables](https://www.bps.go.id/en/statistics-table/2/NDE0IzI=/-new-method-umur-harapan-hidup-saat-lahir-uhh-.html)
