# Users
A person who signs in to Luang with email and password.

* id: Unique ID of the user.
* email: Email used to sign in, unique per user.
* password_hash: Hashed password (bcrypt or argon2), never the plain password.
* name: Display name of the user.
* date_birth: Birth date, used to calculate remaining awake hours.
* gender: Optional gender of the user.
* timezone: User's time zone (for example Asia/Jakarta), used to close each day at midnight local time.
* current_streak: Number of successful days in a row, kept up to date by the server.
* best_streak: Longest streak the user has ever reached.
* created_at: When the record was created.
* updated_at: When the record was last changed.
* deleted_at: When the record was soft deleted, empty if not deleted.


# Settings
Personal preferences of a user, one row per user.

* id: Unique ID of the settings record.
* user_id: The user these settings belong to, unique so each user has only one settings row.
* age_target: Optional target age that overrides the default life expectancy (72 years).
* hide_left_time: Whether the remaining hours counter is hidden on Home.
* reminder_planning: Time of the morning planning reminder (for example 07:00), empty if off.
* reminder_evaluation: Time of the night check-in reminder (for example 21:00), empty if off.
* limit_thresholds: Usage percentages that trigger a limit notification, default 50, 80 and 100.
* created_at: When the record was created.
* updated_at: When the record was last changed.
* deleted_at: When the record was soft deleted, empty if not deleted.


# Apps
An app the user wants to limit, such as Instagram or TikTok.

* id: Unique ID of the limited app.
* user_id: The user who limits this app.
* package_name: Android package name (for example com.instagram.android), unique per user.
* label: App name shown in the UI.
* limit_minutes: Maximum daily usage in minutes.
* is_active: Whether the limit is currently on.
* created_at: When the record was created.
* updated_at: When the record was last changed.
* deleted_at: When the record was soft deleted, empty if not deleted.


# AppUsage
Daily usage time of a limited app, measured by the phone.

* id: Unique ID of the usage record.
* app_id: The limited app this usage belongs to.
* date: The day of the usage in the user's time zone, unique per app.
* minutes: Total minutes the app was used that day.
* created_at: When the record was created.
* updated_at: When the record was last changed.
* deleted_at: When the record was soft deleted, empty if not deleted.


# Routines
A repeating rule that creates the same activity on chosen weekdays.

* id: Unique ID of the routine.
* user_id: The user who owns the routine.
* name: Name of the activity it creates (for example Gym).
* planned_time: Time of day it is planned (for example 07:00), optional.
* planned_minutes: Planned duration in minutes, optional.
* days_of_week: Weekdays it repeats on, 1 (Monday) to 7 (Sunday).
* is_prio: Whether the created activities are starred.
* is_active: Whether the routine still creates new activities.
* created_at: When the record was created.
* updated_at: When the record was last changed.
* deleted_at: When the record was soft deleted, empty if not deleted.


# Activities
One thing the user plans or does on one specific day.

* id: Unique ID of the activity.
* user_id: The user who owns the activity.
* routine_id: The routine that created it, empty for one-off activities.
* date: The day it belongs to, in the user's time zone.
* name: Name of the activity (for example Baca).
* planned_time: Time of day it is planned, optional.
* planned_minutes: Planned duration in minutes, optional.
* actual_minutes: Time actually spent, set when ticked.
* is_prio: Whether it is starred; there is no limit, and a day needs at least 1 starred activity to be won.
* status: PLANNED, DONE or SKIPPED.
* done_at: When the activity was ticked.
* created_at: When the record was created.
* updated_at: When the record was last changed.
* deleted_at: When the record was soft deleted, empty if not deleted.


# Days
The result of one day for one user, unique per user and date.

* id: Unique ID of the day record.
* user_id: The user this day belongs to.
* date: The day, in the user's time zone.
* mood: Mood of the day from 1 to 5, from the one-tap popup or voice check-in.
* journal: Short journal entry written by AI from the night check-in.
* total_screen_minutes: Total phone screen time that day.
* result: PENDING, SUCCESS, FROZEN or BROKEN.
* finalized_at: When the result became final, at midnight in the user's time zone.
* created_at: When the record was created.
* updated_at: When the record was last changed.
* deleted_at: When the record was soft deleted, empty if not deleted.


# AiCalls
A log of every AI request, used to compare models and cost.

* id: Unique ID of the log entry.
* user_id: The user who made the request.
* feature: What the call was for, plan or checkin.
* model: The AI model used.
* input_tokens: Number of input tokens.
* output_tokens: Number of output tokens.
* cost_usd: Cost of the call in US dollars.
* latency_ms: How long the call took in milliseconds.
* success: Whether the call succeeded.
* created_at: When the record was created.
* updated_at: When the record was last changed.
* deleted_at: When the record was soft deleted, empty if not deleted.


# RefreshTokens
A long-lived token that gets a new access token. One family per sign-in (one device).

* id: Unique ID of the refresh token.
* user_id: The user the token belongs to.
* family_id: Shared by every token rotated from one sign-in, so a stolen chain can be revoked alone.
* token_hash: SHA-256 of the token, unique; the token itself is never stored.
* expires_at: When the token stops working (30 days after issue).
* used_at: When the token was swapped for a new one, empty if not used yet.
* revoked_at: When the token family was revoked, empty if still valid.
* created_at: When the record was created.
* updated_at: When the record was last changed.
