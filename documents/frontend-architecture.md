# Frontend Architecture

The frontend is an Android-only Expo (SDK 58, React Native 0.88, TypeScript) app organized by feature domain, mirroring the backend's modular layout: thin file-based routes live in `src/app/`, each product domain owns its API calls, queries, schemas, stores and screens in `src/features/`, shared design-system primitives from `luang-design/DESIGN.md` live in `src/components/ui/`, infrastructure lives in `src/lib/` and `src/theme/`, and Android-only native code lives in a local Expo module under `modules/`.

```
modules/
  usage-stats/                          ← local Kotlin Expo module (create-expo-module --local)
    expo-module.config.json
    index.ts                            ← typed JS API: usage stats, 7-day averages, app icons, limit config sync
    android/
      proguard-rules.pro                ← R8 keep rules for LimitCheckWorker
      src/main/java/expo/modules/usagestats/
        UsageStatsModule.kt             ← UsageStatsManager queries, installed app icons, usage-access settings intent
        LimitCheckWorker.kt             ← WorkManager 15-min limit check + 50/80/100% replacing notifications

src/
  app/                                  ← Expo Router: thin route files & layouts only (no business logic)
    _layout.tsx                         ← providers (GestureHandler, Query, Theme, BottomSheetModal) + Stack.Protected
    +not-found.tsx

    (auth)/                             ← unauthenticated flow (reveal before account ask)
      _layout.tsx
      index.tsx                         ← Selamat datang (Welcome)
      life-setup.tsx                    ← Data diri (birth date, optional gender)
      reveal.tsx                        ← Sisa waktu (awake-hours balance reveal)
      sign-up.tsx                       ← Buat akun (with saved-balance card)
      sign-in.tsx                       ← Masuk (returning user)

    (setup)/                            ← authenticated, onboarding incomplete
      _layout.tsx
      permissions.tsx                   ← Izin (usage, notifications, mic — before limits)
      limits.tsx                        ← Batas aplikasi (ranked by real 7-day averages)

    (tabs)/                             ← authenticated & onboarded shell (3 tabs)
      _layout.tsx                       ← Material 3 navigation bar (Beranda, Riwayat, Atur)
      index.tsx                         ← Beranda (Home)
      history.tsx                       ← Riwayat (Calendar)
      settings.tsx                      ← Atur (Settings)

    voice/                              ← full-screen routes outside tabs (hides nav bar)
      plan.tsx                          ← Rencana suara (morning plan + AI review)
      recap.tsx                         ← Rekap malam (night check-in + data-priority gap)

    history/
      [date].tsx                        ← Detail hari (24-hour budget, plan vs actual, journal)

  theme/
    tokens.ts                           ← single source of truth for DESIGN.md colors (light/dark), type, spacing, radii, motion
    global.css                          ← Tailwind base directives for NativeWind v4
    theme-provider.tsx                  ← applies light/dark CSS variables via NativeWind vars() + SystemUI
    use-theme-colors.ts                 ← typed JS access to active palette (for SVG, Reanimated, StatusBar)

  lib/
    env.ts                              ← Zod-validated EXPO_PUBLIC_* environment variables
    api-error.ts                        ← typed ApiError carrying HTTP status and backend message
    api-client.ts                       ← fetch wrapper, { status, data, message } unwrapping, single-flight token refresh
    query-client.ts                     ← TanStack QueryClient wired to AppState (focusManager) and expo-network (onlineManager)
    kv-storage.ts                       ← tiny non-sensitive device flags (hideBalanceDefault, pending audio URI)
    format.ts                           ← Indonesian formatters (270.284, 06.45, 1j 30m) and 03:00 day boundary

  components/
    ui/                                 ← pure DESIGN.md primitives (zero API or feature imports)
      button.tsx                        ← primary, tonal, outline, ghost + busy spinner state
      text.tsx                          ← balance..caption type scale + tabular-nums support
      text-field.tsx                    ← 52dp input, danger error + icon, 48dp password eye toggle
      card.tsx                          ← radius 20 card + dark-mode hairline elevation
      bottom-sheet.tsx                  ← single wrapper around @gorhom/bottom-sheet (v5.2+)
      chip.tsx                          ← duration and filter chips
      skeleton.tsx                      ← content-shaped loading placeholders
      toast.tsx                         ← floating toast with Undo ("Urungkan")
      icon-tile.tsx                     ← radius 12 neutral icon container

  features/
    auth/
      api.ts                            ← POST /api/sign-up, /api/sign-in, /api/refresh-token, GET /api/me
      schemas.ts                        ← Zod: signUpSchema, signInSchema (matches backend rules)
      token-storage.ts                  ← expo-secure-store wrapper for access and refresh tokens
      session.store.ts                  ← Zustand: 'loading' | 'unauthenticated' | 'setup' | 'ready'
      components/                       ← SavedBalanceCard
      screens/                          ← SignUpScreen, SignInScreen

    onboarding/
      draft.store.ts                    ← Zustand: in-memory birthDate/gender/awakeHours until saved on sign-up
      life-hours.ts                     ← BPS life-expectancy awake-hours calculation
      components/                       ← YearsGrid, PermissionCard, AppAverageRow
      screens/                          ← WelcomeScreen, LifeSetupScreen, RevealScreen, PermissionsScreen, LimitsSetupScreen

    home/
      api.ts                            ← GET today's summary (balance, streak, limits, activities, grace state)
      queries.ts                        ← homeKeys + useTodayQuery
      ui.store.ts                       ← Zustand: hideBalance toggle, active sheet state
      components/                       ← BalanceCard, StreakChip, GoalPills, GracePromptBanner, FinishLineCard, ContextualFab
      screens/                          ← HomeScreen

    activities/
      api.ts                            ← create, update, tick, untick activities and routines
      queries.ts                        ← optimistic tick/untick mutations with rollback
      schemas.ts                        ← Zod: createActivitySchema, tickActivitySchema
      components/                       ← ActivityRow, DurationChipsSheet, AddActivitySheet

    limits/
      api.ts                            ← tracked apps CRUD + POST /api/app-usage
      queries.ts                        ← limitsKeys + tracked apps / usage hooks
      sync.ts                           ← reads modules/usage-stats, pushes usage to API, syncs Kotlin WorkManager config
      components/                       ← LimitRow, LimitBarSvg, EditLimitSheet

    voice/
      api.ts                            ← send transcript for planning/recap, confirm reviewed result
      recorder.ts                       ← expo-speech-recognition (id-ID) + expo-audio local recording backup
      components/                       ← VoiceOrb, ReviewList, NonActivityBox, DataGapCard
      screens/                          ← VoicePlanScreen, VoiceRecapScreen

    mood/
      api.ts                            ← save one-tap mood
      components/                       ← MoodPickerSheet ("Gimana hari ini?")

    history/
      api.ts                            ← month calendar and day detail endpoints
      queries.ts                        ← historyKeys + month/day queries
      components/                       ← CalendarGrid, CalendarCell, DayBudgetBarSvg, PlanVsActualRow, JournalCard
      screens/                          ← HistoryScreen, DayDetailScreen

    settings/
      api.ts                            ← update profile, settings, target age, sign out
      schemas.ts                        ← Zod: targetAgeSchema, reminderTimesSchema
      components/                       ← SettingsGroup, TargetAgeSheet, ReminderTimeRow
      screens/                          ← SettingsScreen

    notifications/
      channels.ts                       ← Android channels (limits, reminders, grace)
      scheduler.ts                      ← morning and night local reminders via expo-notifications
      listeners.ts                      ← notification tap/action deep-link handling
```

## Dependency rules

- `src/app/` imports only from `src/features/`, `src/theme/`, `src/lib/` and navigation components. No API calls or business logic in route files.
- `src/features/<domain>/` stays self-contained. Shared primitives belong in `src/components/ui/` or `src/lib/`.
- `src/components/ui/` never imports from `src/features/` or `src/lib/api-client`.
- Only `src/features/limits/` and `src/features/onboarding/` import `modules/usage-stats`, keeping native calls behind a narrow TypeScript boundary that is easy to mock in tests.

## Routing and navigation

- `src/app/_layout.tsx` guards the three app states declaratively with `<Stack.Protected>`:
  - `status === 'unauthenticated'` → `(auth)` (`Selamat datang` → `Data diri` → `Sisa waktu` → `Buat akun`, or `Masuk`).
  - `status === 'setup'` → `(setup)` (`Izin` → `Batas aplikasi`).
  - `status === 'ready'` → `(tabs)` plus full-screen `voice/plan`, `voice/recap` and `history/[date]`.
- The native splash screen stays visible (`SplashScreen.preventAutoHideAsync()`) while `status === 'loading'` (restoring tokens from SecureStore and checking `/api/me`), then hides once the initial route group is known.
- `(tabs)/_layout.tsx` uses Expo Router `Tabs` with a thin Material 3 navigation bar component (`surface` background, `primary-soft` active indicator, `phosphor-react-native` regular/fill icons) so tab iconography and the floating contextual Extended FAB stay consistent with `luang-design/DESIGN.md`.
- Quick tasks (tick duration chips, add activity, one-tap mood, limit edit, target age) open as bottom sheets through `src/components/ui/bottom-sheet.tsx`, never full-screen routes.

## State and data

PostgreSQL on the backend is the only app data store (no local database on the phone). Client state is split into four non-overlapping buckets:

- **Server state (TanStack Query):** user profile, today's balance/activities/limits, routines, history calendar and day detail. `focusManager` listens to `AppState`, and `onlineManager` listens to `expo-network`. Never copy query data into Zustand or `useState`.
- **Client UI state (Zustand):** auth session status, pre-signup onboarding draft (`birthDate`, `gender`), `hideBalance` toggle, toast queue and active sheet state.
- **Form state (React Hook Form + Zod):** sign-up, sign-in, life setup, add/edit activity, limit edit and target age. Uncontrolled inputs avoid screen-wide re-renders per keystroke.
- **Device storage:** `expo-secure-store` for auth tokens; `kv-storage` (`expo-sqlite/kv-store`) only for tiny non-sensitive device flags (`hideBalanceByDefault`, unsent voice audio URI until review is saved).

### Avoiding `useEffect`

`useEffect` is reserved strictly for synchronizing with external native/OS systems — app-root listeners (`AppState`, `expo-network`, `expo-notifications`, `expo-speech-recognition`) and the single app-root session bootstrap. Never use `useEffect` for:

- **Data fetching** → use TanStack Query (`useQuery`).
- **Auth or onboarding redirects** → use `<Stack.Protected guard={...}>` in `src/app/_layout.tsx`.
- **Derived values** (e.g., starred counts, completion checks) → compute directly during render.
- **Reactions to user actions** (closing a sheet, showing a toast, navigating) → run inside event handlers or `useMutation` `onSuccess`/`onError` callbacks.
- **Resetting state when an item changes** → pass a `key` prop or derive from a stored ID during render.
- **Mirroring server state into Zustand** → read from TanStack Query directly (use `select` to subscribe to a single field).

### Performance and cache rules

- **Optimistic updates:** high-frequency actions (ticking/unticking an activity, starring) update the TanStack Query cache immediately inside `onMutate` (cancelling in-flight refetches and snapshotting previous data), roll back on `onError`, and reconcile on `onSettled`.
- **Zustand v5 selectors:** always select a single primitive (`useStore((s) => s.hideBalance)`) or wrap multi-field selectors in `useShallow(...)` to avoid wasted renders and selector loops.
- **React Compiler:** `experiments.reactCompiler` is enabled in `app.json`, handling memoization automatically without manual `useMemo`/`useCallback` noise.
- **Query key factories and `staleTime`:** each feature defines a typed key factory (`homeKeys`, `limitsKeys`, `historyKeys`) so mutations invalidate only affected queries. Today's summary uses a short `staleTime` (~30s) with foreground refetch; past closed days in `Riwayat` / `Detail hari` use `staleTime: Infinity`; user settings use ~5m. Prefetch adjacent calendar months and day details on `onPressIn`.
- **Off the JS thread:** Reanimated 4 worklets drive all animations on the UI thread, `@shopify/flash-list` v2 handles scrolling lists, and Kotlin `WorkManager` runs background limit checks without waking JS.

## Auth tokens and API client

Matches the backend contract in `documents/backend-architecture.md`:

- Access token (15m JWT) and refresh token (30d rotating opaque token) are persisted in `expo-secure-store` (Android Keystore) and cached in memory for request headers.
- `api-client.ts` unwraps the backend envelope `{ status: 'success' | 'error', data: T | null, message: string }` and throws `ApiError` on failure.
- **Single-flight refresh mutex:** a module-level `refreshPromise` ensures only one `POST /api/refresh-token` runs at a time. Concurrent `401` responses await that same promise and retry once with the rotated access token so two refreshes never collide and trigger backend token-family reuse revocation.
- If refresh fails, SecureStore is cleared, `queryClient.clear()` runs, and `session.store` transitions to `'unauthenticated'`.

## Styling and theme

- Uses stable **NativeWind v4 (`4.2.7+`)** with Tailwind CSS v3, paired with Expo SDK 58's Reanimated 4.7 and `react-native-worklets`.
- `src/theme/tokens.ts` mirrors every color, typography, radius, spacing and motion token from `luang-design/DESIGN.md`. `theme-provider.tsx` feeds the active light/dark palette into NativeWind CSS variables via `vars()` so components use semantic classes (`bg-surface`, `text-text`, `border-border`) without repeating `dark:` overrides.
- Fonts (`Schibsted Grotesk` and `Plus Jakarta Sans`) are bundled via `expo-font` config plugin so they load synchronously at startup.
- Numeric displays use `fontVariant: ['tabular-nums']`, animations respect Reanimated's `useReducedMotion()`, and interactive elements meet Android 48dp touch targets and Indonesian TalkBack labels.
- Long lists use `@shopify/flash-list` v2 (New Architecture, no v1 `estimatedItemSize` props).

## Android native module and background checks

- Built with Continuous Native Generation (CNG): `android/` is never committed or edited by hand. Native permissions, plugins and signing live in `app.json` and `eas.json`.
- `modules/usage-stats/` reads Android `UsageStatsManager` (today's usage and 7-day averages for onboarding), loads installed app icons, and opens Android's Usage Access settings screen.
- Whenever the user changes tracked apps or notification thresholds, `src/features/limits/sync.ts` writes the limit config to Android `SharedPreferences` through `UsageStatsModule`. `LimitCheckWorker.kt` runs every 15 minutes via `WorkManager` in pure Kotlin — avoiding battery-heavy headless JS wakeups — and posts or replaces same-app notifications at 50%, 80% and 100%.
- Because Expo SDK 58 enables Android R8 shrinking by default on release builds, `modules/usage-stats/android/proguard-rules.pro` keeps `LimitCheckWorker` from being stripped.

## Voice recording safety

- Speech-to-text (`expo-speech-recognition`, `id-ID`) runs on the phone while `expo-audio` keeps a local backup recording on disk.
- The local audio URI and transcript are stored in `kv-storage` before calling the backend AI endpoint so network or AI errors allow a one-tap retry without losing the recording.
- AI output is always shown on a review screen before saving; the local audio file is deleted only after confirmation succeeds.

## Tests

Tests live in `frontend/test/`, apart from the feature code, mirroring `backend/test/`.

```
test/
  unit/                                 ← mirrors src/, pure logic & infra: npm test
    lib/api-client.spec.ts              ← verifies single-flight refresh mutex & envelope unwrapping
    lib/format.spec.ts                  ← Indonesian numbers, durations, times, 03:00 day boundary
    onboarding/life-hours.spec.ts       ← BPS awake-hours math
    auth/auth.schemas.spec.ts
  components/                           ← RNTL component & screen tests (jest-expo)
    home/balance-card.spec.tsx
    activities/activity-row.spec.tsx
  helpers/                              ← test query client, theme wrapper, mocked usage-stats module

.maestro/                               ← black-box Android E2E flows on development builds
  onboarding-and-signup.yaml
  tick-activity.yaml
  night-mood.yaml
```

- Unit and component tests run with `jest-expo` and `@testing-library/react-native`, preferring accessibility queries (`getByRole`, `getByLabelText`) so TalkBack labels are verified continuously.
- Every task must pass `npx tsc --noEmit`, `npx expo lint` and `npm test` before completion.
