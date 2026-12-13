---
version: alpha
name: "Luang"
description: "Luang treats time like money: the home screen shows your remaining awake hours as a balance, today's app limits as spending bars, and the day's activities you plan and recap by voice. The design is a confident banking app for your time: one big number, honest bars, a clear finish line each night."

colors:
  background: "#F3F3EF"
  surface: "#FFFFFF"
  surface-2: "#E9E9E3"
  border: "#DEDED7"
  control: "#83858C"
  text: "#15161A"
  text-muted: "#5C5F67"
  primary: "#C6F24E"
  on-primary: "#15161A"
  primary-soft: "#EAF6CC"
  primary-ink: "#4A6A00"
  hero: "#15161A"
  on-hero: "#F4F5F0"
  hero-muted: "#A6A9B1"
  safe: "#0B8573"
  warn: "#A66700"
  over: "#C9452F"
  screen: "#5A6372"
  freeze: "#2F6FD0"
  freeze-soft: "#E3EDFB"
  danger: "#B3352B"

colors-dark:
  background: "#0E0F12"
  surface: "#18191D"
  surface-2: "#24252B"
  border: "#2E2F36"
  control: "#73767E"
  text: "#F2F2EE"
  text-muted: "#A3A6AE"
  primary: "#C6F24E"
  on-primary: "#15161A"
  primary-soft: "#283212"
  primary-ink: "#D2F56F"
  hero: "#1F2126"
  on-hero: "#F4F5F0"
  hero-muted: "#A6A9B1"
  safe: "#3CD3BA"
  warn: "#F3B746"
  over: "#FF8B76"
  screen: "#909AAA"
  freeze: "#7FB0FF"
  freeze-soft: "#1A2638"
  danger: "#FF7D6E"

typography:
  balance:
    fontFamily: "'Schibsted Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: 52px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.04em
    fontFeature: "tnum"
  display:
    fontFamily: "'Schibsted Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: -0.03em
  title:
    fontFamily: "'Schibsted Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: 24px
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: -0.02em
  metric:
    fontFamily: "'Schibsted Grotesk', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.03em
    fontFeature: "tnum"
  headline:
    fontFamily: "'Plus Jakarta Sans', system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.01em
  body:
    fontFamily: "'Plus Jakarta Sans', system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: 16px
    fontWeight: 450
    lineHeight: 1.5
    letterSpacing: 0
  callout:
    fontFamily: "'Plus Jakarta Sans', system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: 0
  footnote:
    fontFamily: "'Plus Jakarta Sans', system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0
  caption:
    fontFamily: "'Plus Jakarta Sans', system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.06em
    textTransform: uppercase

rounded:
  xs: 4px
  sm: 12px
  md: 20px
  lg: 28px
  pill: 999px

spacing:
  "1": 4px
  "2": 8px
  "3": 12px
  "4": 16px
  "5": 20px
  "6": 24px
  "7": 32px
  "8": 40px
  "9": 48px

elevation:
  card: "0 1px 2px rgba(21, 22, 26, 0.05), 0 4px 14px rgba(21, 22, 26, 0.04)"
  float: "0 10px 28px -6px rgba(21, 22, 26, 0.22)"

elevation-dark:
  card: "0 0 0 1px rgba(255, 255, 255, 0.05)"
  float: "0 12px 32px -6px rgba(0, 0, 0, 0.7)"

motion:
  fast:
    duration: 120ms
    easing: "cubic-bezier(0.2, 0, 0, 1)"
  base:
    duration: 280ms
    easing: "cubic-bezier(0.05, 0.7, 0.1, 1)"
  celebrate:
    duration: 640ms
    easing: "cubic-bezier(0.34, 1.56, 0.64, 1)"
  listen:
    duration: 1600ms
    easing: "linear"

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.callout}"
    rounded: "{rounded.pill}"
    height: 52px
  button-tonal:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    typography: "{typography.callout}"
    rounded: "{rounded.pill}"
    height: 52px
  fab:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.callout}"
    rounded: "{rounded.md}"
    height: 56px
  balance-card:
    backgroundColor: "{colors.hero}"
    textColor: "{colors.on-hero}"
    numberColor: "{colors.primary}"
    numberTypography: "{typography.balance}"
    rounded: "{rounded.lg}"
    padding: "{spacing.5}"
  limit-bar:
    trackColor: "{colors.surface-2}"
    safeColor: "{colors.safe}"
    warnColor: "{colors.warn}"
    overColor: "{colors.over}"
    rounded: "{rounded.pill}"
    height: 8px
  activity-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.callout}"
    rounded: "{rounded.md}"
    checkSize: 48px
    checkDoneColor: "{colors.primary}"
  duration-chip:
    backgroundColor: "{colors.surface}"
    selectedBackgroundColor: "{colors.hero}"
    selectedTextColor: "{colors.on-hero}"
    typography: "{typography.callout}"
    rounded: "{rounded.pill}"
    height: 44px
  streak-chip:
    backgroundColor: "{colors.hero}"
    textColor: "{colors.on-hero}"
    iconColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    height: 40px
  freeze-notice:
    backgroundColor: "{colors.freeze-soft}"
    iconColor: "{colors.freeze}"
    rounded: "{rounded.md}"
    padding: "{spacing.4}"
  bottom-sheet:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    shadow: "{elevation.float}"
  navigation-bar:
    backgroundColor: "{colors.surface}"
    indicatorColor: "{colors.primary-soft}"
    activeTextColor: "{colors.text}"
    inactiveTextColor: "{colors.text-muted}"
---

# Luang design system

Interactive mockup: `luang-mockup.html` (open with a double click). Research: `research.md`.

## Overview

Luang is an Android app that shows Indonesian young adults where their time goes and how much is left, treating time like money. People open it several times a day for a few seconds, one-handed, plan the morning in 20 seconds of speech and recap the night in 30.

**Design read:** Luang for Indonesian young adults on Android, feels confident, honest and a little playful, built from Cash App (big-number balance), Duolingo (streak and freeze), Apple and Notion (calm lists), density balanced, motion purposeful.

**Personality:** Confident, honest, a little playful. "A banking app for your time."

**Principles**
1. **One balance, read in a second.** Remaining awake hours are the hero on an ink card, like a bank balance, with an eye toggle to hide them.
2. **Honest, never shaming.** Phone data wins over memory, and the gap is explained kindly. Over-limit is coral with an icon and a word, never a red takeover.
3. **Talk, then confirm.** Voice removes effort; a review screen keeps control. AI never saves what the user has not seen.
4. **Lime means good time.** Lime marks the primary action and time spent on purpose. Limit states have their own colors.
5. **A day has an end.** 03.00 close, 12.00 final streak, and a "Hari ini beres" finish line.

## Research summary

- Screen-time apps split into over-gamified (Opal: gems and scores users find confusing) and ignorable (Digital Wellbeing). Luang uses one balance and three bars, no gems. ([Headway review](https://makeheadway.com/blog/opal-app-review/))
- Day planners hide gaps (Structured reviews). Luang shows untracked hours openly. ([App Store](https://apps.apple.com/app/id1499198946))
- AI voice journals lose trust when recordings vanish (Rosebud reviews). Luang keeps audio on the phone until the review is saved. ([Fast Company](https://www.fastcompany.com/91167593/rosebud-ai-journaling-app-writing-partner))
- Material 3 Expressive is stable in Compose (Dec 2026): FABs, wavy progress, spring motion are native now. ([Android Headlines](https://www.androidheadlines.com/2026/12/compose-material-3-expressive-stable-material-2-deprecated.html))
- Life-in-weeks apps prove the "years grid" works as perspective but feel morbid daily. Luang uses it once, in the reveal.

## References and what we borrowed

| Reference | Borrowed | Left behind |
|---|---|---|
| Cash App | Huge tabular number, tight tracking, high contrast, money-statement language | Cash Sans, money green, stark black and white everywhere |
| Duolingo | Streak chip in the header, freeze safety net, one celebration at the finish | XP, leagues, mascot, daily fireworks, guilt reminders |
| Apple | Grouped settings lists, generous targets, calm whitespace | SF Pro, iOS chrome (we use Material 3 on Android) |
| Notion | Quiet list rows: icon tile, name, meta, one trailing value | Illustrations, document layouts |

## Colors

Neutral base about 70%, ink hero and surfaces about 22%, lime about 8%. Neutrals are one family (slightly warm off-white, near-black ink). Lime appears on: primary buttons, FAB, done checks, kept calendar days, the balance number, the active nav indicator (soft). Limit colors appear only on limit bars and their status icons. Blue appears only for the freeze.

| Token | Light | Dark | Use for | Never for |
|---|---|---|---|---|
| background | #F3F3EF | #0E0F12 | Canvas | Cards |
| surface | #FFFFFF | #18191D | Cards, rows, sheets, nav bar | Canvas |
| surface-2 | #E9E9E3 | #24252B | Tracks, tiles, skeletons, sleep segment | Text |
| border | #DEDED7 | #2E2F36 | Hairlines | Control outlines (use control) |
| control | #83858C | #73767E | Unchecked circles, switch outlines, dashed add row | Text |
| text | #15161A | #F2F2EE | Text and icons | |
| text-muted | #5C5F67 | #A3A6AE | Meta, helper text | Primary information |
| primary | #C6F24E | #C6F24E | Buttons, FAB, done checks, balance number on ink | Text on light surfaces |
| on-primary | #15161A | #15161A | Text and icons on lime | |
| primary-soft | #EAF6CC | #283212 | Selected chips, nav indicator, ok pills | Large surfaces |
| primary-ink | #4A6A00 | #D2F56F | Lime as text or graphics: links, stars, activity bars | Buttons |
| hero | #15161A | #1F2126 | Balance card, streak chip, shade, selected chips | Body backgrounds |
| on-hero / hero-muted | #F4F5F0 / #A6A9B1 | same | Text on ink | |
| safe / warn / over | #0B8573 / #A66700 / #C9452F | #3CD3BA / #F3B746 / #FF8B76 | Limit bars under 80% / from 80% / at 100% | Anything outside limits |
| screen | #5A6372 | #909AAA | Screen time in day view | Limits |
| freeze / freeze-soft | #2F6FD0 / #E3EDFB | #7FB0FF / #1A2638 | Streak freeze only | Links, info |
| danger | #B3352B | #FF7D6E | Field errors, delete | Over-limit (use over) |

**Contrast (WCAG 2.2 AA)**

| Pair | Light | Dark | Needs |
|---|---|---|---|
| text / background | 16.3 | 17.1 | 4.5 |
| text-muted / background | 5.7 | 7.9 | 4.5 |
| text-muted / surface | 6.4 | 7.2 | 4.5 |
| on-primary / primary | 14.0 | 14.0 | 4.5 |
| primary-ink / surface | 6.3 | 14.2 | 4.5 |
| on-hero / hero | 16.5 | 14.7 | 4.5 |
| hero-muted / hero | 7.7 | 6.9 | 4.5 |
| primary / hero (balance) | 14.0 | 12.4 | 3 |
| control / surface | 3.7 | 3.9 | 3 |
| safe / warn / over on surface | 4.5 / 4.6 / 4.8 | 9.4 / 9.8 / 7.7 | 3 |
| screen / surface | 6.1 | 6.2 | 3 |
| freeze / freeze-soft | 4.1 | 6.9 | 3 |
| danger / surface | 6.1 | 7.0 | 4.5 |

Lime on white is only 1.3:1, so a lime fill on a light surface always carries an ink icon or text (done check, button label). Lime as text on light surfaces uses `primary-ink`.

## Typography

- **Schibsted Grotesk** (display): confident, news-like grotesk with good tabular figures for the balance. Open replacement for Cash Sans character.
- **Plus Jakarta Sans** (body): a Jakarta-born open typeface; friendly and very legible at 13 to 16 px.

| Token | Size / weight / line | Use |
|---|---|---|
| balance | 52 / 800 / 1.0, -0.04em, tnum | The awake-hours balance (60 in the reveal) |
| display | 32 / 800 / 1.08 | Onboarding headlines |
| title | 24 / 750 / 1.15 | Screen and sheet titles |
| metric | 28 / 800 / 1.0, tnum | Stats in Riwayat |
| headline | 17 / 700 / 1.3 | Section titles |
| body | 16 / 450 / 1.5 | Reading, transcripts, journal |
| callout | 15 / 600 / 1.35 | Rows, buttons, chips |
| footnote | 13 / 500 / 1.4 | Meta, helpers, errors |
| caption | 11 / 700 / 1.2, uppercase +0.06em | Overlines |

Rules: every number that changes (balance, minutes, durations) uses tabular figures. Nothing under 11 px; meta inside rows is 12 px. Layouts must survive Android font scale 1.3: rows wrap meta, never clip names.

## Layout and spacing

- 4 dp base, scale 4, 8, 12, 16, 20, 24, 32, 40, 48. Screen margin 16. Card padding 16 to 20. Gap between sections 16.
- Device: 412 x 892 dp (Android). Touch targets at least 48 dp (checks, icon buttons, eye toggle).
- Home order, top to bottom: header with streak chip, balance card, streak conditions, limits, activities. FAB above the nav bar, bottom right.
- Bottom sheets for every quick task (tick, add, mood, limit edit, target age). Full screens only for voice and history.

## Elevation and shape

Radius: icon tiles, inputs and calendar cells 12; cards, rows, FAB and notifications 20; balance card and sheets 28; buttons, chips, checks and switches pill. `card` shadow for resting rows (a 1 px hairline in dark), `float` for FAB, sheets and toasts only.

## Components

- **Balance card.** Overline + eye, balance number in lime with "jam", subline with years and target age, then "Terpakai hari ini" spend bar (aktivitas lime, scroll coral, belum tercatat translucent). States: shown, hidden (dots), loading (skeleton). Eye has an aria-label that says what it does.
- **Limit row.** App tile, name, "used / limit m", 8 dp bar, status line with icon. States: safe (<80%), warn (80 to 99%), over (100%+). Status always has icon + word.
- **Activity row.** 48 dp check left, icon tile, name + star, meta (planned or logged, repeat), trailing time. States: planned, done (lime check, logged time), pop on tick, read-only (grace, done day). Untick shows a toast with Urungkan.
- **Duration chips.** 15m, 30m, 1j, 2j, Lainnya. Pre-selected with planned or last-used time. Selected = ink fill.
- **Streak chip and goal pills.** Ink chip with lime flame and "12 hari" in the header, links to Riwayat. Goal pills: "Bintang 1/3", "Batas aman 3/3"; ok = lime-soft with check, over = coral icon.
- **Voice orb and FAB.** Orb idle (mic) and listening (waveform, pulsing rings, wavy line). Extended FAB: "Rencanakan hari" (pagi), "Tambah lewat suara" (siang), "Cerita hari ini" (malam, ink variant).
- **Review list.** Editable rows with duration button and star toggle, "terdeteksi rutin" tag, and a "Bukan aktivitas waktu" box for skipped items with "Tetap tambahkan".
- **Gap card.** Data priority rule: what the phone recorded vs what the user said, which one counts, said kindly.
- **Mood picker.** Five Phosphor faces with words (Berat, Kurang, Biasa, Baik, Mantap). Selected = lime-soft.
- **Calendar cell.** Kept = lime with date and mood face; freeze = blue snowflake; missed = plain; today = outlined; future = muted.
- **Buttons.** Primary (lime), tonal, outline, ghost. 52 dp pill; small 40 dp. One primary per screen. Busy state keeps the size and swaps the label for a spinning `circle-notch` plus "Membuat akun..." / "Masuk...".
- **Text field.** Label above, 52 dp input with radius 12, help text below. Error = danger border + `warning-circle` icon + a sentence that says what to do (it may hold a link, e.g. "Masuk saja"). Password fields get a 48 dp eye toggle on the right ("Tampilkan kata sandi" / "Sembunyikan kata sandi"); no confirm-password field.
- **Saved-balance card.** Small ink card on Buat akun: lime hourglass, "Siap disimpan", the balance in lime. Ties the account ask to the number the user just saw.

## Motion

| Token | Duration / easing | Used for |
|---|---|---|
| fast | 120 ms, standard | Press states, toggles, chips |
| base | 280 ms, M3 emphasized decelerate | Sheets, screen transitions, bar width changes |
| celebrate | 640 ms, overshoot | Tick pop, finish-line badge and burst |
| listen | 1600 ms, linear loop | Wavy line and mic rings while recording |

Named moments: the reveal count-up (900 ms, once), tick pop, "Hari ini beres". Reduced motion removes the count-up, pulses, waves, pop and burst; state changes stay instant.

## Iconography and imagery

Phosphor icons, regular for UI and fill for status and selected. App icons in mockups are Phosphor brand glyphs on a neutral tile; the real app uses the installed app icon from Android. No illustrations or photos: the data is the picture (statement, year grid, bars).

## Voice and microcopy

Tone: santai, jujur, hangat. Casual Indonesian (kamu, udah, gimana), never preachy.

| Do | Don't |
|---|---|
| "TikTok sudah 30 dari 30 menit. Besok mulai lagi dari nol." | "Kamu sudah buang waktu di TikTok!" |
| "Kemarin Baca buku belum dicentang. Udah atau belum?" | "Kamu lupa mencentang. Streak terancam!" |
| "Wajar, waktu nonton memang suka nggak kerasa." | "Kamu berbohong soal durasi." |
| "Senang kamu balik lagi." | "Kamu melewatkan 5 hari." |
| "Hari ini beres." | "Selamat!!! Kamu luar biasa!!!" |

Durations: `15m`, `1j 30m`. Times: `06.45` (Indonesian dot). Numbers: `270.284`.

## UX patterns

- **Navigation:** Material 3 navigation bar with 3 tabs (Beranda, Riwayat, Atur) and a contextual extended FAB.
- **Onboarding and activation:** Welcome, birth date, reveal (aha in under 60 s), create account, permissions, limits with real averages, first plan.
- **Accounts:** email and password (matches the backend). The account is asked for after the reveal, never before. Returning users tap "Sudah punya akun? Masuk" on Welcome and land on Home after sign-in. Sign-in errors never say whether the email or the password was wrong, and keep the email filled. Keluar lives in Atur > Akun and goes back to Welcome; it is not styled as destructive. Activation = first plan saved and first activity ticked on day one.
- **Loop:** Cue (morning reminder with a Rencanakan action) → Action (20 s voice plan, confirm) → Reward (one-tap tick, spend bar fills lime, "Hari ini beres", streak +1) → Investment (recurring activities, mood, journal, history).
- **Finish line:** all stars done, limits safe, mood saved. Home shows "Hari ini beres" and hides the FAB.
- **Notifications:** limit alerts at 50, 80 and 100% (same-app alerts replace each other), one morning and one night reminder at user times, one grace question per morning. No other notifications.
- **Safety nets:** 03.00 day close, grace window to 12.00, one freeze per week used automatically, fresh start after a break.
- **States:** every list has empty (teaches the next action), loading (skeleton shaped like content); voice has thinking and error (recording kept).
- **Ruled out:** guilt or shame notifications, red alarm screens, streak-loss threats, leaderboards, infinite feeds, fake urgency, saving AI output without review, public sharing by default.

## Screens

| Screen | States | Purpose |
|---|---|---|
| Selamat datang | default | The idea, one action, a quiet "Masuk" link for returning users |
| Data diri | kosong, terisi, error | Birth date and optional gender |
| Sisa waktu | default | The balance reveal (aha) |
| Buat akun | kosong, terisi, email sudah terdaftar, kata sandi pendek, membuat akun | Name, email, password to keep the balance and history |
| Masuk | kosong, terisi, salah email atau sandi, masuk | Returning user sign-in, straight to Home |
| Izin | belum, diizinkan, ditolak | Usage, notifications, mic with reasons |
| Batas aplikasi | pilih, ubah | Apps by real average, minutes |
| Beranda | 13 states (siang, pagi, grace, tick, tambah, error, lewat batas, malam, mood, beres, disembunyikan, kembali, memuat) | Daily home |
| Rencana suara | mendengarkan, menyusun, cek, gagal | Morning voice plan |
| Rekap malam | mendengarkan, cek | Night check-in with data gap |
| Notifikasi | batas, pengingat, pertanyaan pagi | What Luang sends |
| Riwayat | default, kosong, memuat | Month calendar |
| Detail hari | default | 24-hour budget, plan vs real, journal |
| Atur | default, target usia | Account and Keluar, limits, thresholds, reminders, privacy |

## Accessibility

Contrast as above in light and dark. Focus ring 3 dp `primary-ink`. Icon-only buttons have Indonesian labels ("Sembunyikan sisa waktu", "Centang: Baca buku"). Limit bars are `progressbar` with percent values; the spend and day bars are images with a text summary. Mood and calendar never rely on color or face alone (words and labels). Checks are 48 dp. Reduced motion respected. TalkBack reads the balance as "dua ratus tujuh puluh ribu ... jam".

## Do's and Don'ts

- Do keep lime on fills with ink content. Don't put lime text or thin lime lines on white.
- Do show limit state with color + icon + word. Don't color whole screens or cards for an over-limit.
- Do use radius 20 for every card and row. Don't introduce 8 or 16 px corners.
- Do open duration chips on every tick. Don't tick silently without a duration.
- Do show a review before saving any AI output. Don't auto-save transcripts.
- Do show untracked hours. Don't hide gaps in the day view.
- Do use one primary button per screen. Don't place two lime buttons side by side.

## Decisions

| Question | Answer | What it changed |
|---|---|---|
| Feel | Confident, like a bank (user) | Ink balance card, big tabular number, statement metaphor |
| Color | Deep ink + bright lime (user) | Lime primary with ink content; separate limit palette |
| Light or dark | Both, follow the phone (user) | Full dark palette; ink hero lifts to #1F2126 in dark |
| Life number on Home | Hero with a hide toggle (user) | Eye toggle on the card and a setting to start hidden |
| Permission order | Permissions before limits (designer, deviates from PRD order) | Limits screen shows real 7-day averages and suggests realistic limits |
| Day view format | 24-hour budget, not a clock timeline (designer) | Activities are durations, so no fake times are shown |
| When to ask for an account | After the reveal, before permissions (designer) | No account wall on Welcome; the saved-balance card gives the reason to sign up; onboarding counts 4 steps |

## Open questions

1. Life expectancy: the PRD uses about 72 years; BPS reports 74,47 for 2025 (new method). Which number, and do we adjust by gender? (Product owner)
2. Should Luang show the mic permission in onboarding at all, or only at first voice use? (Product owner)
3. Is a home screen widget showing the balance and the worst limit in scope for v1? It is the strongest cue on Android. (Product owner)
4. Exact sleep estimate method for the day view (phone idle window) needs engineering input.
5. Password reset: "Lupa kata sandi?" is in the design, but the backend has no reset endpoint yet. Build email reset for v1, or hide the link until then? (Product owner, engineering)
6. Sign in with Google: most Android users expect it and it removes the password step. Add it later next to email, or stay email-only? (Product owner)
