# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server (Vite HMR)
npm run build     # Type-check then build to dist/
npm run lint      # ESLint
npm run preview   # Serve the dist/ build locally
```

There is no test suite configured.

## Environment

Copy `.env.example` to `.env` and fill in:
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase anon/public key

The Supabase client is initialized in `src/lib/supabase.ts` and throws at startup if either variable is missing.

## Architecture

**Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Supabase (auth + database + storage), TanStack Query v5, React Router v7, Vaul (drawer), React Leaflet, Zustand.

**Feature-based structure:** `src/features/<feature>/` contains pages and components scoped to that feature. Shared UI lives in `src/components/`. Cross-cutting utilities (Supabase client, query key factory, photo storage helpers) live in `src/lib/`.

**Data layer:** All Supabase queries go through TanStack Query hooks in `src/features/entries/hooks/useEntries.ts`. Query keys are centralized in `src/lib/queryKeys.ts` — always use these when invalidating. Mutations call `qc.invalidateQueries({ queryKey: queryKeys.entries.all })` to refresh the feed.

**Auth flow:** `AuthGuard` (`src/features/auth/AuthGuard.tsx`) subscribes to `supabase.auth.onAuthStateChange`. It renders a spinner while the session is loading (`undefined`), redirects to `/login` if unauthenticated, and renders children otherwise. `AppLayout` wraps all bottom-nav routes in `AuthGuard`; full-screen routes (`/entry/*`) wrap individually.

**Entry capture — two modes:**
- *QuickCaptureDrawer* (`src/features/capture/QuickCaptureDrawer.tsx`): bottom sheet triggered from FeedPage's `+` FAB. Always saves as `is_draft: true`. Captures geolocation on demand via `useGeolocation`.
- *FullEntryForm* (`src/features/capture/FullEntryForm.tsx`): full-screen form at `/entry/new` and `/entry/:id/edit`. Supports both "Save draft" (`is_draft: true`) and "Post entry" (`is_draft: false`). On edit, it pre-populates from the existing entry fetched via `useEntry`. Dishes are synced by deleting all existing dish rows and re-inserting.

**Database schema** (`supabase/schema.sql`): `profiles` (auto-created by trigger on user signup), `entries` (core dining log), `dishes` (line items per entry), `entry_photos` (paths into the `entry-photos` Storage bucket), `tags` + `entry_tags` (junction). All tables have RLS enabled — users can only access their own rows. Photos are stored at `{userId}/{entryId}/{uuid}.{ext}` in the `entry-photos` private bucket; use `src/lib/storage.ts` helpers (`uploadPhoto`, `getPhotoUrl`, `deletePhoto`) to interact with it.

**Routing:** `/` and `/search`, `/map`, `/settings` share `AppLayout` (with bottom nav). `/login`, `/landing` are public. `/entry/new`, `/entry/:id`, `/entry/:id/edit` are full-screen without bottom nav.

**Mood values:** The MOODS array format is `"emoji Label"`. When persisting to Supabase, the emoji is stripped and the label is lowercased (e.g. `"😊 Casual"` → `"casual"`).
