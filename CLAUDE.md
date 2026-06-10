# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install         # install deps
npm run dev         # dev server (Vite on :3000, --host=0.0.0.0)
npm run build       # production build
npm run preview     # preview production build
npm run lint        # typecheck only (tsc --noEmit) — there is no ESLint
npm run clean       # rm -rf dist
```

No test suite exists. "Lint" is just TypeScript typechecking.

## Architecture

VibeStream is a single-page React app that generates Instagram content (hooks, scripts, carousels) using Google Gemini. It's frontend-only — no backend server. All state lives in React + `localStorage` + optional Firebase per user.

### BYOK (critical to understand)

Both the Gemini API key AND the Firebase config are **Bring Your Own Key** — stored in `localStorage`, never bundled, never sent to any server we control.

- `src/services/apiKey.ts` — `getGeminiKey()`, `getFirebaseConfig()`, etc. Single source of truth for both keys.
- `src/services/aiService.ts` — `getAi()` lazily reads the Gemini key on each call; throws `MISSING_API_KEY` if absent. **Never** instantiate `GoogleGenAI` at module load.
- `src/firebase.ts` — Lazy init via `init()`. Exports `auth`/`db` as **Proxies** that return `undefined` for any prop when Firebase isn't configured. Prefer the explicit `getAuthInstance()` / `getDbInstance()` / `isFirebaseReady()` helpers instead of the Proxies in new code.
- `src/screens/SettingsScreen.tsx` — UI where the user pastes both keys. Saving Firebase config triggers `window.location.reload()` to re-init.

When generating: `App.tsx` guards on `hasGeminiKey()` first, then on `!DEV_MODE && !user && isFirebaseReady()` for login. **Firebase login is only required if Firebase is configured.** Without Firebase, the app works fully — it just doesn't persist history.

### Screen flow

`App.tsx` is the orchestrator. It tracks `currentScreen` ('home' | 'loading' | 'hooks' | 'script' | 'carousel') and stores `hookParams`, `hooks`, `script`, `carouselContent` in state.

Two parallel flows from `HomeScreen`:

1. **Hooks → Script → (optional) Carousel:** `handleGenerateHooks` → `HooksScreen` → user picks hook → `handleUnlockScript` → `ScriptScreen` → `handleRequestCarousel` → `CarouselScreen`.
2. **Direct carousel:** `handleGenerateCarouselDirect` → straight to `CarouselScreen` (skips hooks+script).

`HomeScreen.tsx` is a 4-step wizard (topic → audience → tone → duration/slideCount) with two input modes per step 1: `topic` (one-line idea) or `text` (paste full content to repurpose).

### Tones / Vibes

Defined in `HomeScreen.tsx:TONES` (top of file). Each is `{id, title, desc}`. The `id` carries an emoji (e.g. `'Lançamento 🚀'`), but `getParams()` strips emojis before sending to AI. Adding a new vibe = add object to `TONES` array.

**Special case:** The `'Lançamento'` tone triggers a special carousel structure in `aiService.ts:generateCarousel` (see `isLaunch` / `launchInstructions`). Detection is by substring match on `'lançamento'` / `'lancamento'` / `'launch'`. If you add a similar specialized tone, follow the same pattern (don't hard-code one tone string).

### AI calls (`src/services/aiService.ts`)

Three exported functions: `generateHooks`, `generateScript`, `generateCarousel`. All use `getAi().models.generateContent()` with JSON response. Model: `gemini-3.1-flash-lite` (stable — the `-preview` suffix was dropped when the model graduated; using `gemini-3.1-flash-lite-preview` now errors with "model not found"). Do not downgrade to 2.x — see user memory rule.

Prompts are dual-language (PT-BR default, EN opt-in via `params.language`). Each prompt has an `isEn` branch. When editing prompts, update **both** branches.

Carousel JSON shape: `{ cover: {...}, slides: [{num, title, desc, pill}], close: {...} }` — see `src/types.ts:CarouselContent`. The renderers in `CarouselScreen.tsx` depend on this shape exactly.

### Carousel rendering (`src/screens/CarouselScreen.tsx`)

This is the largest file (~2286 lines). Architecture:

- **22 template families** (TW_THEMES, TH_THEMES, LI_THEMES, WM_THEMES, BT_THEMES, GB_THEMES, AG_THEMES, DM_THEMES, SE_THEMES, FB_THEMES, GS_THEMES, UC_THEMES, AN_THEMES, HE_THEMES + ED_THEMES, BOLD_THEMES, FR_THEMES, QU_THEMES, DA_THEMES, SK_THEMES, TT_THEMES, MG_THEMES) — each with a `name`/colors object array and a set of `render*Cover`, `render*Slide`, `render*Close` functions that return HTML **strings** (not JSX).
- Slides are rendered via `dangerouslySetInnerHTML` inside a `<div>` scaled with CSS `transform: scale()`.
- Export uses `html2canvas` on a hidden offscreen DIV, then `jszip` to bundle PNGs. Aspect ratios: 4:5 (1080×1350), 1:1 (1080×1080), 9:16 (1080×1920).
- Branding (avatar/name/handle) persists in `localStorage` via `vs_avatar` / `vs_name` / `vs_handle` keys. Avatar is resized to max 400px JPEG@85% to fit the ~5MB quota.

### Firestore persistence (when configured)

Per-user subcollections under `users/{uid}/`:
- `hooks` — full HookParams + generated hooks array
- `scripts` — hookContent + scriptParts + duration
- `carousels` — full CarouselContent + slideCount

Writes happen via the `saveToUserCollection()` helper in `App.tsx`. All writes are best-effort — failures are logged but don't block the user.

## Conventions

- **PT-BR is primary**, EN is secondary. UI strings, prompts, comments — all in PT-BR by default.
- **Inline Tailwind only.** No CSS modules, no styled-components. Tailwind v4 via `@tailwindcss/vite`.
- **No barrel exports.** Import directly from the source file.
- **`localStorage` keys** are prefixed `vs_` or `vibestream_`. Stay consistent: `vibestream_gemini_api_key`, `vibestream_firebase_config`, `vs_avatar`, `vs_name`, `vs_handle`, `user_tone`.
- **Use `motion/react`** (not `framer-motion`) for animations. Already in deps.

## Gemini model rules (from user memory)

**Never use Gemini models below the 3.x series.** Current model: `gemini-3.1-flash-lite` (stable). If swapping, prefer (in order): `gemini-3.5-flash` (frontier intelligence, stable), `gemini-3.1-pro-preview` (advanced reasoning), `gemini-3.1-flash-lite` (light tasks, low cost). 2.x models are forbidden. Full table lives in user memory.

## Common pitfalls

- **Editing `aiService.ts`:** Must update both PT-BR and EN prompt branches, or output quality diverges by language.
- **Firebase as Proxy:** `auth.currentUser` returns `undefined` (not throws) when Firebase isn't configured. The `auth`/`db` Proxies in `firebase.ts` are for backwards compat — new code should call `getAuthInstance()` / `getDbInstance()` / `isFirebaseReady()` explicitly.
- **Carousel template count:** The `TW_THEMES` etc. arrays drive the picker UI. Adding/removing themes requires no other changes — the renderers iterate the arrays.
- **html2canvas + scale transforms:** When exporting, the offscreen DIV must have `transform: scale(1)` (full size) — the preview's `scale()` is only for display. See `CarouselScreen.tsx` export logic for the dance.
- **The `firebase-applet-config.json` file is gitignored.** A `.example.json` exists. Don't commit a real one.
