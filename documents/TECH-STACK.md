# Frontend
- **React Native + Expo** (TypeScript)
  - Expo development builds (not Expo Go), Android only
  - Expo Router for navigation (onboarding, tabs: Beranda, Riwayat, Atur)
  - NativeWind (Tailwind CSS) with DESIGN.md colors, type scale and dark mode
  - React Native Reanimated for animation and spring motion
  - React Native Gesture Handler for gestures
  - Gorhom Bottom Sheet for the tick chips, mood popup and voice sheet
  - FlashList for long lists (history, activities)
  - React Native SVG for limit bars and the 24-hour day view
  - Phosphor React Native for icons
  - Expo Google Fonts: Schibsted Grotesk and Plus Jakarta Sans
  - React Hook Form + Zod for onboarding and settings forms
  - TanStack Query for API calls, caching and retries
  - Zustand for UI state
  - date-fns for dates
  - Expo Notifications for morning and night reminders
  - Expo Speech Recognition (Indonesian, id-ID) for voice planning and check-in
  - Expo Audio to keep the recording until it is uploaded
  - Expo Haptics for tick and streak feedback
  - Small Kotlin Expo module for Android usage stats and the 15-minute limit check (WorkManager)

# Backend
- **NestJS** (TypeScript)
  - Prisma as the ORM
  - nestjs-zod for request validation with shared Zod schemas
  - Email and password sign-in, after which Nest issues its own JWT
  - @nestjs/throttler for rate limiting
  - @nestjs/config for environment variables
  - Business rules on the server: midnight day close, streak and freeze, data priority rule

# AI
- **Vercel AI SDK** (`ai` package), called only from the backend
  - Provider-agnostic, so the model can be swapped with config (set by the `AI_MODEL` env variable)
  - Claude (via @ai-sdk/anthropic) as the starting model
  - Structured output with Zod schemas to turn voice transcripts into activities, ticks, mood and journal
  - Each AI call logged to Postgres (model, tokens, cost, latency) to compare models
  - Speech-to-text happens on the phone before the transcript is sent

# Database
- **PostgreSQL**, the only data store (no local database on the phone)

# Hosting
- **Railway** for the NestJS API and PostgreSQL
- **EAS Build** to build and sign the Android app for Google Play
