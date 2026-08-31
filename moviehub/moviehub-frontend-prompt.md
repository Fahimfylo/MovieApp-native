# MovieHub — Frontend-Only Build Prompt (React Native / Expo)

Paste everything below into Google AI Studio as your build brief.

---

## 0. Project Framing

Build the **complete frontend** of a React Native mobile app called **MovieHub** — a movie discovery + synchronized watch-party app. This is a **UI-only build**:

- No real backend. No real API calls. No real WebSocket connections.
- Use realistic **mock/dummy data** (hardcoded JSON or a local mock data file) to populate every screen: movies, posters, cast, watch parties, users, chat messages, notifications.
- Simulate async behavior with fake delays (`setTimeout` / skeleton loaders) so loading, empty, and error states are all visually real and demonstrable — just not wired to a live server.
- Simulate the Watch Party experience (member list, chat, host controls, sync indicator) with local component state and fake events (e.g. a button that pretends to be "another user joining"), not actual sockets.
- Every screen must be fully navigable — this is a clickable, real prototype, not static mockups.

**Stack:** React Native + Expo + TypeScript + Expo Router (file-based routing) + NativeWind or StyleSheet-based theming (your choice, but be consistent) + React Native Reanimated for motion + a mock data/service layer that mimics what a real API layer would look like (so it's a clean swap-in later).

---

## 1. Design Direction — "Late Night Cinema"

Do not default to generic dark-mode-with-neon-accent or the templated cream/terracotta AI-design look. The identity here is a **calm, late-night, marquee-lit cinema feeling** — closer to a boutique screening room than a streaming megaplex. Warm, restrained, confident. Follow this token system exactly.

### 1.1 Color — Dark theme (default)

| Token | Hex | Use |
|---|---|---|
| `background` | `#0B0E14` | App background — near-black navy, never pure black |
| `surface` | `#131722` | Cards, sheets |
| `surfaceElevated` | `#1B202D` | Modals, elevated cards, active states |
| `textPrimary` | `#F5F3EE` | Warm off-white, never pure white |
| `textSecondary` | `#8B92A5` | Metadata, captions |
| `border` | `#262B3A` | Hairline borders — use instead of heavy shadows |
| `accent` | `#E8B34D` | Marquee gold — primary actions, active states, progress fills |
| `danger` | `#E8604C` | Errors, destructive actions |
| `success` | `#5FBF8A` | Confirmations, "synced" states |
| `warning` | `#E0A63E` | Caution states |

### 1.2 Color — Light theme

| Token | Hex |
|---|---|
| `background` | `#FAF9F6` |
| `surface` | `#FFFFFF` |
| `surfaceElevated` | `#F3F1EA` |
| `textPrimary` | `#14161C` |
| `textSecondary` | `#5C6272` |
| `border` | `#E5E2D9` |
| `accent` | `#C4872A` |
| `danger` | `#D14A3A` |
| `success` | `#3F9C6B` |
| `warning` | `#B8791F` |

Both themes must be fully implemented via a centralized theme system (context/provider). **Never hardcode a color inside a component.**

### 1.3 Typography

- **Display face** (titles, movie names, hero headlines): a serif with cinematic, title-card character — use **Fraunces** or **Playfair Display** (via `@expo-google-fonts`). Used with restraint — large moments only (hero title, section headers, movie title on details screen).
- **Body face** (everything else — buttons, descriptions, nav labels): **Inter** or **Manrope**. Clean, geometric, highly legible at small sizes.
- **Utility/mono face** (timecodes, runtime, room codes, progress numbers): **IBM Plex Mono** or **JetBrains Mono**. This is a deliberate signature touch — a movie app should feel like it respects timecode the way editing software does. Use it specifically for: player time display (`01:24:32`), watch party room codes (`X7K92Q8P`), and remaining-time labels ("1h 24m remaining").

Define a clear type scale (e.g. display-xl/lg/md, body-lg/md/sm, mono-md/sm) and use it consistently — no ad hoc font sizes in components.

### 1.4 Signature element: the sprocket rule

The one memorable, restrained visual signature of this app: a **thin repeating perforation pattern** (small evenly-spaced rounded rectangles, like 35mm film sprocket holes) used *sparingly* as a horizontal divider — under the Home hero card, and as the track background behind the video player's scrubber. Render it as a lightweight SVG or repeating background pattern in `border` color at low opacity. This is the one "accessory" the app gets to wear — don't repeat this motif elsewhere (no sprockets on buttons, icons, etc.). Everything else stays quiet and disciplined.

### 1.5 Bento grid system

- Cards: `borderRadius: 20`, 1px hairline `border`, no heavy drop shadows — elevation communicated via `surfaceElevated` background + a very soft, minimal shadow only where needed (e.g. sheets over content).
- Card size variants: `small`, `medium`, `large`, `featured`, `wide`, `tall` — build as a single `BentoCard` component accepting a `size` prop that maps to fixed spans in a grid layout.
- Consistent internal padding (16–20px), consistent poster aspect ratio (2:3) across all movie cards.
- Grids should reflow gracefully at different device widths — treat this as a real responsive layout, not a fixed pixel grid.

### 1.6 Motion

- Screen transitions: subtle, fast (200–250ms), no bouncy overshoot — this app is "calm," not playful.
- Bento cards: gentle scale-down (0.97) on press.
- Hero card: a slow, ambient parallax or crossfade on the backdrop image on Home — the one deliberate "orchestrated moment" of motion in the app. Keep it subtle.
- Respect reduced-motion settings.

---

## 2. Navigation Structure

```
Root
├── (auth) — stack, shown when logged out
│   ├── Welcome
│   ├── Login
│   ├── Register
│   ├── Forgot Password
│   └── Verify Email
│
└── (main) — bottom tab navigator, shown when logged in
    ├── Home (tab)
    ├── Discover (tab)
    ├── Search (tab)
    ├── Watchlist (tab)
    ├── Watch Parties (tab)
    └── Profile (tab)

Modal / stacked screens (reachable from tabs, not tabs themselves):
├── Movie Details        (/movie/[id])
├── Player                (/player/[id]) — full-screen, hides tab bar
├── Watch Party Room      (/party/[roomId]) — full-screen, hides tab bar
├── Notifications
└── Settings
```

Build a bottom tab bar with 5–6 icons (use `lucide-react-native` or similar), current tab highlighted with the `accent` color, others in `textSecondary`.

---

## 3. Screen-by-Screen Specification

For every screen below, build: the populated state (with mock data), a loading skeleton state, and an empty and/or error state where noted. Use realistic mock movie data — real public-domain-style film titles are fine (e.g. *Night of the Living Dead*, *His Girl Friday*, *Metropolis*) or invented titles; either is fine, just make it feel like a real catalogue, not "Movie 1, Movie 2."

### 3.1 Auth flow

**Welcome**
- Full-bleed backdrop collage or single hero image (blurred/darkened film still), MovieHub wordmark in display face, one-line tagline.
- Primary button: "Get Started" → Register. Secondary link: "I already have an account" → Login.

**Login**
- Email + password fields, "Forgot password?" link, primary "Log In" button, divider ("or continue with"), Google/Apple sign-in buttons (mock — just show the UI, no real OAuth), link to Register.
- Validate inputs client-side (empty fields, invalid email format) and show inline error states.

**Register**
- Name, email, password, confirm password. Password strength indicator. Terms/privacy checkbox. Primary "Create Account" button.

**Forgot Password**
- Email field → "Send Reset Link" → confirmation state ("Check your email") shown in-place, not a new screen.

**Verify Email**
- "We sent a code to you@email.com" + 6-digit code input (auto-advancing boxes) + "Resend code" (with a mock 30s cooldown timer) + "Verify" button.

### 3.2 Home (tab)

The primary discovery surface, built entirely from Bento cards per the section 1.5 system.

Sections, top to bottom:
1. **Hero/Featured** — large featured bento card: backdrop image, poster, title (display face), year, rating badge, genre tags, 2-line description, three actions: `Watch`, `+ Watchlist`, `More Details`. The sprocket-rule divider sits directly beneath this section.
2. **Continue Watching** — horizontal scroll of cards showing poster, a slim progress bar in `accent`, "1h 24m remaining" (mono face), Resume button on tap.
3. **Trending** — horizontal scroll, standard movie cards (poster + title + rating).
4. **Recommended For You** — bento mixed-size grid.
5. **Popular** — bento grid.
6. **Top Rated** — horizontal scroll.
7. **Upcoming** — horizontal scroll, "Releases [date]" badge instead of rating.
8. **Recently Added** — horizontal scroll.

Build a skeleton-loading version of this entire screen (shimmering bento placeholders) as the mock "initial load" state, transitioning to populated content after ~800ms.

### 3.3 Discover (tab)

- Filter bar: Genre, Year, Rating, Language, Country, Runtime — presented as horizontally scrollable filter chips that open a bottom sheet with the actual selection controls (sliders for rating/runtime/year range, chip-multiselect for genre).
- Sort control: Popular / Top Rated / Newest / Oldest / Most Watched / Recommended.
- Results as a responsive bento/grid poster wall.
- Applied filters shown as removable chips above the results.
- Empty state when filters return nothing: illustration + "No movies match these filters" + "Clear filters" button.

### 3.4 Search (tab)

- Prominent search field at top, auto-focused on tab entry.
- Recent searches (chip list) shown when field is empty.
- Debounced live results as you type (simulate with local filtering of mock data + a short fake delay), shown as a simple list (poster thumb, title, year, one-line result-type label — movie/actor/director).
- Loading skeleton (list-shaped, not bento) while "searching."
- Empty state: "No results for '{query}'" with a suggestion to check spelling or try a different term.
- Clear button (×) inside the field once text is entered.

### 3.5 Watchlist (tab)

- Segmented control or tab strip across the top for collections: All / Favorites / Watch Later / custom lists (mock 2–3 custom lists) + "New List" action.
- Grid or list toggle (user can switch view).
- Sort (Recently Added / A–Z / Rating) and genre filter.
- Swipe-to-remove or long-press context menu (Remove, Move to list, Open details).
- Empty state per collection: "Nothing here yet" + "Browse movies" CTA back to Discover.

### 3.6 Watch Parties (tab)

- Primary CTA at top: large "Start a Watch Party" bento card (pick a movie → creates a room).
- "Active" section: rooms currently live that the user is in or hosting — card shows room code (mono face), movie poster/title, live member avatar stack, "Join" button.
- "Past Parties" section: history list — movie, date, who attended.
- Empty state (no active or past parties): friendly illustration + explanation of what a watch party is + CTA to start one.

### 3.7 Profile (tab)

- Avatar, name, email, edit button.
- Stats row: movies watched, watchlist count, parties hosted (mock numbers).
- List navigation: Watch History, Downloads (future — show as disabled/"coming soon"), Notifications, Settings, Help & Support, Log Out (destructive, confirm with a sheet before logging out).

### 3.8 Movie Details

- Backdrop image with gradient fade into `background`, poster overlapping the bottom of the backdrop.
- Title (display face), original title (if different, smaller/secondary), year • runtime • age rating as a single metadata line.
- Rating with vote count, genre chips.
- Primary action row, sticky/prominent: `▶ Watch` (accent, filled), `+ Watchlist` (outline — becomes filled checkmark "In Watchlist" once tapped), `Watch Party` (outline).
- Overview paragraph.
- Cast — horizontal scroll of circular headshots + name + character name underneath.
- Crew — Director and key crew as a simple list/row.
- Trailer — a tappable thumbnail with a play icon (opens a mock modal player, doesn't need real video).
- "Similar Movies" and "Recommendations" — horizontal scrolls of movie cards.
- If the user has partial progress on this title, show a "Continue from 1h 24m" variant of the Watch button instead of the default.

### 3.9 Player (full screen)

- Full-bleed video area (use a static placeholder video or looping sample clip — actual playback content isn't the point here).
- Center transport controls: ↶10 / ▶ or ⏸ / ↷10.
- Bottom: scrubber (drawn using the sprocket-rule pattern as its track background, filled in `accent` up to current position), current time / duration in mono face, and a control row: settings (⚙, opens quality/speed/audio sheet), subtitles (CC, opens language sheet), volume, fullscreen/orientation lock.
- Controls auto-hide after ~3s of inactivity on tap-to-toggle; tapping the screen re-reveals them.
- Top bar (visible with controls): back button, movie title, a "Start Watch Party" quick-action icon.
- Settings sheet: Playback speed (0.5x–2.0x chip row, 1.0x default highlighted), Resolution (Auto/1080p/720p/480p/360p — Auto highlighted by default), Audio track (mock 1–2 options).
- Subtitles sheet: Off / English / বাংলা / Español (mock list), plus a secondary "Appearance" section (size slider, background opacity toggle).
- Landscape and portrait layouts should both be designed.

### 3.10 Watch Party Room

- This screen reuses the Player at the top (or a slightly reduced player area) with a party panel below/beside it.
- Room header: room name, room code (mono face, tap-to-copy with a toast confirmation), member count.
- Member list: avatar row/list with a 👑 host badge on the host, connection-status dot (green = connected, gray = reconnecting — simulate one member toggling to "reconnecting" after a few seconds to demonstrate the state).
- Host-only controls visibly distinguished: if the mock "current user" is host, show enabled play/pause/seek controls; if not host, show the same controls disabled/greyed with a small "Only the host can control playback" hint on tap.
- A small **sync status indicator** (e.g. a pill reading "Synced" in `success` or "Syncing…" in `warning`) — simulate it flickering to "Syncing…" briefly when a mock seek event fires, then back to "Synced," to visually demonstrate the concept even without a real backend.
- Chat drawer/panel: message list (avatar, name, message, timestamp), input field with emoji button, send button. Populate with a few mock exchanged messages.
- "Invite" button opening a share sheet mock (WhatsApp/Messenger/Telegram/Copy Link icons).
- "Leave Party" (and "End Party" if host) as a destructive action with confirmation.

### 3.11 Notifications

- Grouped list (Today / Earlier), each row: icon by type (party invite, friend joined, recommendation, system), message text, timestamp, unread indicator (dot in `accent`).
- Swipe or tap to mark read/dismiss.
- Empty state: "You're all caught up" + calm illustration.

### 3.12 Settings

- Sectioned list: Account (edit profile, change password, linked accounts), Playback (default quality, default subtitle language, autoplay next toggle), Appearance (Theme: System/Light/Dark selector), Notifications (toggles per category), Privacy, About/Legal (Privacy Policy, Terms, Content Policy — can be stub screens), Log Out, Delete Account (destructive, requires confirmation).

---

## 4. Shared States & Components

Build these once as reusable components, then use everywhere the spec calls for them:

- **Loading skeletons** — shimmering placeholder shapes matching each layout (bento skeleton, list skeleton, details skeleton).
- **Empty states** — icon/illustration + headline + short supporting line + optional CTA, consistent layout used across Watchlist, Search, Discover, Notifications, Watch Parties.
- **Error states** — same shape as empty states but in a tone that says what went wrong and offers a "Try Again" action, never vague, never apologetic in copy (per the interface-voice guidance below).
- **Toasts** — small bottom/top confirmation for actions like "Added to Watchlist," "Link copied," "Left party."
- **Bottom sheets** — for filters, sort, subtitle/quality settings, share targets.
- **Buttons** — primary (filled `accent`), secondary (outline), destructive (danger), icon-only, each with pressed/disabled states.
- **Movie card** — the base unit reused across Home, Discover, Search, Watchlist, Similar/Recommendations, in the `small`/`medium`/`wide` size variants from section 1.5.

### Copy/voice guidance

Write all UI copy from the user's point of view, in plain active language — name things by what the person controls, not how the system works ("Add to Watchlist," not "Submit watchlist entry"). Keep the same label for the same action everywhere it appears (if a button says "Watch Party," don't call it "Start Party" somewhere else). Empty and error states should explain what's true and what to do next, in one calm sentence each — no exclamation-heavy or overly cute copy; this app's voice is quiet and confident, matching the visual design.

---

## 5. Deliverable Instructions for the AI

1. Set up the theme system (both palettes + typography scale + spacing scale) first, as a single source of truth.
2. Build the shared component library (Section 4) second.
3. Build the auth flow, then the five main tabs, then the modal/stacked screens (Movie Details → Player → Watch Party Room), in that order.
4. Populate every screen with enough realistic mock data to never look empty by accident (only intentionally, for the empty-state demos).
5. Every interactive element should actually work within the frontend (navigation, sheets opening/closing, toggles, mock "add to watchlist" state changes, mock chat sending) — nothing should be a dead-end button.
6. Keep all mock data in a clearly separated `/mock` or `/data` folder so it's obvious what gets replaced by real API calls later.
