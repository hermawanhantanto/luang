# Luang
Luang is an Android app that shows people where their time goes and how much of it they have left. It treats time like money: every user sees their remaining awake hours as a balance, based on Indonesia's average life expectancy. Users plan their day by talking to AI, get warned when social media use passes their limit, and close the day with a 30-second voice recap. The name comes from *waktu luang*, free time, which is exactly what the app helps protect.

# Problem
We live in a distraction world, where TikTok, Instagram and YouTube are built to keep us scrolling for one more minute, again and again. Most people don't know how many hours they lose each day, and they underestimate their phone use when asked. Time trackers like Toggl are built for work billing and feel too complex, while the phone's own screen time report is easy to ignore. So hours slip away unnoticed, the activities that matter (work, side projects, reading, exercise) get pushed aside, and there is no simple way to see the pattern or change it.

# Solution
Luang makes time visible and limited, the way a money tracker makes spending visible. The home screen shows the user's remaining awake hours, today's activities, and live usage bars for the apps they want to limit, read automatically from the phone. AI removes the effort: users say their plan in the morning and recap their day at night, and AI creates the activities, ticks them off and records the time spent. A daily streak with a weekly freeze rewards staying under the scroll limit and finishing the day's key activities, so awareness turns into a habit.

# Features
- **Sign up** (Account)
  The user creates an account with their name, email and a strong password (at least 8 characters with an uppercase letter, a number and a symbol). Each email can have only one active account, and the user goes straight to onboarding after signing up.
- **Sign in** (Account)
  The user signs in with their email and password. A wrong email or password shows the same message, so nobody can find out which emails are registered. Once signed in, the user stays signed in as long as they open the app at least once every 30 days, and signing in on a new phone doesn't sign them out of another one.
- **Life setup** (Onboarding)
  The user enters their birth date and optional gender, and Luang reveals their remaining awake hours based on Indonesia's average life expectancy from BPS (about 72 years).
- **App limit setup** (Onboarding)
  The user picks apps to limit, such as Instagram, TikTok and YouTube, and sets a daily maximum in minutes for each.
- **Permissions** (Onboarding)
  The app asks for usage access, notifications and microphone, each with a one-line reason why it's needed.
- **Life hours balance** (Home)
  A large counter at the top of Home shows the remaining awake hours, decreasing every day.
- **Activity list** (Home)
  Activities are time-based, not a basic to-do list: every item has a name and a planned time, and any number of them can be starred to count toward the streak. An activity can repeat every day, on weekdays or on weekends; it is then saved as a routine that creates the activity on each of those days.
- **Time on tick** (Home)
  Ticking an activity always opens duration chips (15m, 30m, 1h, 2h, other), pre-selected with the planned or last-used time, so logging takes one tap.
- **Live limit bars** (Home)
  Each limited app shows a progress bar of today's usage against its limit, read automatically from Android usage stats.
- **Voice planning** (Home, morning)
  The user describes their day by voice, and AI creates activities with planned times, detects recurring ones, leaves out tasks that aren't time activities, and asks for confirmation before saving.
- **Night voice check-in** (Home, night)
  The user recaps the day in about 30 seconds, and AI ticks activities, records time spent, detects mood and writes a short journal entry, shown on a review screen to confirm.
- **One-tap mood** (Home, night)
  On nights without a voice check-in, a small popup asks "Gimana hari ini?" with five emoji, and one tap saves the mood. It appears with the night reminder or after the last activity is ticked, so every day has mood data for the history calendar.
- **Data priority rule** (Background)
  When two sources disagree, the time measured by the phone counts for limits and the streak, not the time the user says in the check-in. For example, if the phone recorded 2 hours of Instagram but the user says 1 hour, 2 hours counts, and the review screen shows the 1-hour gap in a friendly way.
- **Limit notifications** (Background)
  Every 15 minutes the app checks usage and sends a notification at 50%, 80% and 100% of each limit.
- **Daily reminders** (Background)
  A morning reminder prompts planning and a night reminder prompts the check-in, at times the user sets.
- **Streak and freeze** (Home)
  A day is won when it has at least one starred activity, all starred activities are done and no limit is exceeded. Each won day grows the streak, and one freeze per week saves it on a bad day.
- **Midnight day close** (Background)
  The day closes at 00:00 in the user's time zone, and the streak result (won, frozen or broken) is final at that moment. Midnight is bedtime, not activity time: users tick everything before 00:00, and the night reminder prompts them to do so. Ticks after midnight count for the new day.
- **Day view** (Riwayat)
  A 24-hour breakdown shows sleep estimate, activities, screen time and untracked hours, plus planned versus actual time for each activity.
- **History calendar** (Riwayat)
  A calendar colors each day by streak result and mood, and tapping a day opens its activities, journal entry and screen time.
- **Settings** (Settings)
  Users manage app limits, notification thresholds, reminder times and an optional target-age override.

Not in v1: weekly report and AI insight, monthly receipt, life projection, shareable cards, app blocking, timers and an iPhone version.
