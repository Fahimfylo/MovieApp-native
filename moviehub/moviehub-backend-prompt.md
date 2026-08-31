# MovieHub — Backend Build Prompt (Node.js / Express / MongoDB / Socket.IO)

Paste everything below into your AI coding agent as the build brief. This assumes the frontend (React Native/Expo) already exists and is a separate build — this is the API + realtime server it will talk to.

---

## 0. Project Framing & Hard Constraints

Build the complete backend for **MovieHub** — a movie discovery + synchronized watch-party API.

**Non-negotiable content rule, enforce this in the data model itself, not just as a comment:**
This app streams only videos it is actually authorized to serve — the initial catalogue is sourced from Internet Archive's public-domain/openly-licensed film collection, matched against TMDB metadata. Every `Movie` document must carry a `playback.verified: boolean` field. **A movie is only ever exposed to the client as playable (`canPlay: true`) if `playback.verified === true` and `playback.sourceUrl` exists.** Everything else in the catalogue is metadata-only, surfaced with TMDB's `watch_providers` data ("Available on Netflix / Prime / …") instead of a play button. Do not build any code path that lets an unverified item be marked playable automatically — verification is a deliberate, separate admin action (Section 6.3), never a side effect of the sync job.

**Stack:** Node.js + Express + TypeScript, MongoDB + Mongoose, Socket.IO, JWT auth, Redis (for caching + Socket.IO horizontal scaling — optional in dev, required once you run more than one server instance).

---

## 1. High-Level Architecture

```
React Native Client
        │
   ┌────┴─────┐
 HTTPS      WebSocket
   │            │
   ▼            ▼
Express API   Socket.IO Server
   │            │
   ├── Mongoose/MongoDB
   ├── Redis (cache + pub/sub for Socket.IO adapter)
   ├── TMDB API (metadata)
   └── Internet Archive API (video source, curated subset)
```

Keep four concerns strictly separate in the codebase (separate modules/services, not just separate files) — this is the single most important structural rule for this project, because each piece will change independently later:

1. **Movie metadata** (TMDB-sourced, cached in Mongo)
2. **Video source** (Internet Archive file references, curation/verification state)
3. **Playback/watch-history state** (per-user progress)
4. **Watch Party state** (per-room realtime state — lives mostly in memory/Redis, not permanently in Mongo)

Changing where video comes from later should never require touching the metadata layer, and vice versa.

---

## 2. Environment Variables

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=
REDIS_URL=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=30d

TMDB_API_KEY=
TMDB_API_READ_TOKEN=

IA_BASE_URL=https://archive.org

CLIENT_URL=
SOCKET_CORS_ORIGIN=

EMAIL_PROVIDER_API_KEY=
EMAIL_FROM=

ADMIN_SEED_EMAIL=
```

Never commit `.env`. Validate all required env vars at boot (fail fast with a clear error if one is missing) rather than failing later at first use.

---

## 3. Database Models (Mongoose)

### 3.1 User
```
_id
name
email (unique, indexed)
passwordHash
avatar
role: 'user' | 'admin'
emailVerified: boolean
preferences: { theme, subtitleLanguage, defaultQuality, autoplay }
refreshTokenHash (for rotation/revocation)
createdAt / updatedAt
```

### 3.2 Movie
```
_id
tmdbId (indexed, unique)
title
originalTitle
overview
releaseDate
runtime
genres: [string]
posterPath / backdropPath
voteAverage / voteCount
languages: [string]
cast: [{ name, character, profilePath }]
crew: [{ name, job }]
watchProviders: { country: [{ provider, type: 'stream'|'rent'|'buy', logoPath }] }  // from TMDB Watch Providers/JustWatch
playback: {
  source: 'internet_archive' | null
  iaIdentifier: string | null       // e.g. "night_of_the_living_dead"
  sourceUrl: string | null          // resolved h.264 derivative URL
  duration: number | null
  qualityAvailable: [string]        // whatever the source file actually offers — don't fabricate options
  subtitleTracks: [{ language, url }]
  verified: boolean                 // MUST be true + reviewed before canPlay is ever returned as true
  verifiedBy: userId | null
  verifiedAt: Date | null
  copyrightNote: string             // why this is believed to be PD/licensed — required if verified
}
lastSyncedAt
createdAt / updatedAt
```
Index: `title` (text index for search fallback), `tmdbId`, `playback.verified`.

### 3.3 Watchlist
```
_id
userId (indexed)
movieId
listName: string  // 'default' | 'favorites' | custom name
addedAt
```
Compound index on `(userId, movieId, listName)`.

### 3.4 WatchHistory
```
_id
userId (indexed)
movieId
position: number   // seconds
duration: number
progress: number   // 0–100
completed: boolean
lastWatchedAt
```
Compound unique index on `(userId, movieId)` — one progress record per user per movie, upserted.

### 3.5 WatchParty (persisted party record — NOT live room state, see Section 7)
```
_id
roomCode (indexed, unique, high-entropy — see Section 8.2)
hostId
movieId
status: 'active' | 'ended'
memberIds: [userId]     // historical membership, not live presence
createdAt
endedAt
```
Live playback position/isPlaying/etc. is **not** stored here per-write — that lives in Redis/memory (Section 7), and only a final snapshot is written here when the party ends, for history purposes.

### 3.6 Notification
```
_id
userId (indexed)
type: 'party_invite' | 'friend_joined' | 'recommendation' | 'system'
message
relatedId    // partyId / movieId, depending on type
read: boolean
createdAt
```

### 3.7 ChatMessage (per watch party)
```
_id
roomCode (indexed)
userId
message
createdAt
```
Consider a TTL index (auto-expire after N days) since party chat isn't meant to be a permanent record.

---

## 4. Auth System

- Register (email + password + name) → creates unverified user, sends verification code via email.
- Verify email (6-digit code, expires in 15 min, rate-limited resend).
- Login → returns short-lived access token (JWT, 15 min) + long-lived refresh token (30 days, httpOnly-equivalent — stored hashed server-side, rotated on every refresh).
- Refresh endpoint → issues new access token, rotates refresh token, rejects reused/revoked refresh tokens (detect token theft via reuse detection: if an already-rotated refresh token is presented again, revoke the whole family and force re-login).
- Logout → revokes current refresh token.
- Forgot password → emailed reset link/token, single-use, expires in 30 min.
- Optional: Google/Apple OAuth — implement as a pluggable strategy, don't hardcode it as the only path.
- Passwords: bcrypt, cost factor ≥ 12. Never log or return password hashes.
- Every protected route uses an `authenticate` middleware that verifies the access token and attaches `req.user`. Role-gated routes (admin) use a second `requireRole('admin')` middleware.

---

## 5. REST API

```
/api/auth
  POST   /register
  POST   /login
  POST   /logout
  POST   /refresh
  POST   /verify-email
  POST   /resend-verification
  POST   /forgot-password
  POST   /reset-password
  GET    /me

/api/users
  PATCH  /me                      (update profile/preferences)
  DELETE /me                      (account deletion — see Section 10)

/api/movies
  GET    /                        (paginated, filterable: genre/year/rating/language/sort)
  GET    /:id
  GET    /:id/similar
  GET    /:id/recommendations

/api/search
  GET    /?q=&type=title|actor|director|genre

/api/genres
  GET    /

/api/watchlist
  GET    /?list=default
  POST   /:movieId                (body: { list })
  DELETE /:movieId

/api/history
  GET    /
  POST   /progress                (body: { movieId, position, duration })
  DELETE /:movieId

/api/watch-parties
  POST   /                        (body: { movieId }) → creates room, returns roomCode
  GET    /:roomCode
  POST   /:roomCode/join
  DELETE /:roomCode               (end party — host only)
  GET    /history                 (past parties for current user)

/api/notifications
  GET    /
  PATCH  /:id/read
  PATCH  /read-all

/api/admin/movies                 (admin-only, see Section 6.3)
  GET    /pending-review
  PATCH  /:id/verify
  PATCH  /:id/reject
```

Every list endpoint: pagination (`page`/`limit` or cursor-based), consistent envelope `{ data, meta: { page, totalPages, total } }`.
Every mutating endpoint: request validation (e.g. `zod` or `express-validator`) — reject malformed input with a 400 and a clear field-level error message before touching the database.

---

## 6. Content Pipeline

### 6.1 TMDB sync jobs (metadata only)
Scheduled jobs (node-cron or equivalent):
```
sync:genres         — daily
sync:popular         — daily
sync:trending        — every few hours
sync:upcoming        — daily
sync:top-rated        — daily
sync:watch-providers  — daily, per-title, for titles already in the catalogue
```
Each job: fetch → normalize → upsert by `tmdbId` (never duplicate). Respect TMDB rate limits (add backoff/retry). Include the required TMDB attribution per their terms wherever this data is displayed (surface this as a note back to the frontend team, don't silently assume the UI handles it).

### 6.2 Internet Archive matching (candidate generation, NOT auto-publish)
A separate job, run manually or on a slow schedule, that:
1. Queries IA's advanced search API for public-domain film items (mediatype:movies, appropriate PD/licensing collections).
2. Fuzzy-matches IA item titles/years against existing `Movie` documents (by title + release year proximity) using something like a normalized string similarity score.
3. For candidate matches above a confidence threshold, creates/updates the `playback` sub-object with `source: 'internet_archive'`, the derivative file URL, and **`verified: false`**.
4. Never sets `verified: true` automatically. This job's entire output is a review queue, not a publish action.

### 6.3 Admin verification (manual, required before anything is playable)
- `GET /api/admin/movies/pending-review` — lists all movies with `playback.source` set but `verified: false`.
- Admin (a human) checks the actual file plays, quality is acceptable, and there's a real basis for believing it's public domain/openly licensed (this is a legal judgment call the code should not attempt to make).
- `PATCH /api/admin/movies/:id/verify` — body must include `copyrightNote` (why it's believed clear) — sets `verified: true`, `verifiedBy`, `verifiedAt`.
- `PATCH /api/admin/movies/:id/reject` — clears the playback sub-object, so a rejected candidate cleanly falls back to metadata-only.

---

## 7. Watch Party — Realtime System (Socket.IO)

### 7.1 Where state lives
Live room state (isPlaying, position, playbackRate, member presence, socket-to-user mapping) lives in **Redis** (or in-memory for single-instance dev), keyed by `roomCode`, not in MongoDB — this is ephemeral, high-frequency state and Mongo isn't the right store for it. Only a room's *existence* and final summary get persisted to the `WatchParty` collection.

Room state shape (Redis hash or JSON blob):
```json
{
  "roomCode": "X7K92Q8P",
  "hostId": "user123",
  "movieId": "movie123",
  "isPlaying": true,
  "position": 5072.42,
  "playbackRate": 1,
  "updatedAt": 1750000123456,
  "members": {
    "user123": { "socketId": "...", "status": "connected", "isHost": true },
    "user456": { "socketId": "...", "status": "connected", "isHost": false }
  }
}
```

### 7.2 Room codes
Random, high-entropy, unambiguous alphabet (exclude 0/O/1/I to avoid confusion) — e.g. 8 characters from `[A-HJ-NP-Z2-9]`. Never sequential. Check for collision on generation.

### 7.3 Socket events
```
room:create
room:join
room:leave
room:state          — server → client, full authoritative snapshot
room:error

playback:play        — host → server → all clients
playback:pause
playback:seek
playback:rate
playback:change-video

party:host-changed
chat:message
user:joined
user:left
```

Every inbound event handler must:
1. Verify the socket's auth token (attach `userId` to the socket on connection via a Socket.IO auth middleware — never trust a client-supplied userId in the payload).
2. Verify the user is actually a member of `roomCode` before acting on anything for that room.
3. For `playback:*` events, verify `userId === room.hostId` before applying the change — **silently reject and emit `room:error` if a non-host guest sends a playback control event.** This is the single most important security rule in the realtime layer: never trust a client to define room state, host or not — the server always re-derives and re-broadcasts the authoritative state, it never just relays what a client sent.

### 7.4 Synchronization algorithm
When host sends `playback:play`:
```
1. Server computes authoritative position at broadcast time.
2. Server broadcasts { event: 'PLAY', position, serverTime: Date.now() }.
3. Each client computes: expectedPosition = position + (Date.now() - serverTime) / 1000 * playbackRate
4. Client seeks its local player to expectedPosition and plays.
```
Periodic correction: every 3–5 seconds, server pushes a `room:state` snapshot to all clients. Client compares its actual position to expected:
- Drift under ~1.5s → ignore (avoid visible micro-seeking).
- Drift over ~1.5s but under ~8s → gentle rate-nudge (briefly play at 1.05x/0.95x) or a quick soft seek.
- Drift over ~8s, or the client's video hasn't finished buffering to the target position → hard seek + brief "Syncing…" UI state.

Explicitly handle the buffering-mismatch case: if a client isn't ready to play at the target position (still buffering), it should report a `buffering` sub-state back to the server rather than silently falling behind — the frontend needs this to show "waiting for you to catch up" rather than pretending sync succeeded.

### 7.5 Reconnection
```
disconnect → client attempts reconnect → re-authenticate socket → re-join roomCode →
server sends full room:state snapshot → client hard-syncs to it
```
The room continues uninterrupted for other members while one reconnects. Mark the reconnecting member's status as `reconnecting` in room state so the frontend can show it (per the frontend spec's connection-status dot).

### 7.6 Host disconnect / transfer
On host disconnect, start a short grace period (e.g. 30s) for reconnection before transferring host role to the next-longest-connected member; emit `party:host-changed`. Make the grace period and transfer-vs-end behavior configurable per room at creation time (mirrors the "make this configurable" note from the product spec).

### 7.7 Horizontal scaling
If you ever run more than one Socket.IO server instance, you **must** use the Redis adapter (`@socket.io/redis-adapter`) so events broadcast across instances — do not assume in-memory state or in-process `io.to(room).emit` works once there's a load balancer in front of multiple instances. Build this in from the start even if you deploy a single instance initially, since retrofitting it later is error-prone.

---

## 8. Security

- **Helmet** for standard HTTP headers.
- **CORS** locked to `CLIENT_URL` in production — no wildcard origins.
- **Rate limiting** (e.g. `express-rate-limit`) on auth endpoints especially (login, register, verify, forgot-password) — aggressive limits to prevent brute force and abuse.
- **Input validation** on every mutating route, rejecting unknown/extra fields, not just missing ones.
- **Socket.IO auth middleware** — every connection must present a valid access token before being allowed to join any room; unauthenticated sockets get disconnected immediately.
- **Room membership validation** on every socket event, every time, not just at join.
- **No secrets in the client bundle** — TMDB keys, IA-related internal tooling, JWT secrets all stay server-side; the client only ever calls your backend, never TMDB or IA directly.
- **Admin routes** gated by `role === 'admin'`, and the admin verify/reject actions should be audit-logged (who verified what, when).

---

## 9. Caching

- Redis cache for hot read paths: trending/popular/genres lists, individual movie documents by `tmdbId`. Short TTLs (minutes to a few hours) are fine — this data doesn't need to be real-time fresh.
- Cache invalidation on the relevant sync job's upsert, not just TTL expiry, so a manually-verified movie shows up immediately rather than waiting out a cache window.
- Redis is optional for a single-instance dev/early-launch setup (Mongo + in-process caching can hold for a while) but becomes required the moment you scale past one server instance, because of Section 7.7.

---

## 10. Account Deletion & Privacy

- `DELETE /api/users/me` should cascade-delete or anonymize: watch history, watchlist entries, chat messages, and remove the user from any active party's member list (transferring host if needed). Don't leave orphaned references.
- Provide a documented data-deletion path — this is a legal requirement for launch, not optional polish (per the original product spec's compliance section).

---

## 11. Testing Strategy

- Unit tests for: auth token logic (including refresh rotation/reuse detection), sync-drift calculation, room-code generation (collision + entropy), content-matching confidence scoring.
- Integration tests for the full REST surface (auth flow, watchlist, history, admin verification flow).
- Socket integration tests using a real Socket.IO client against a test server instance: multi-client join, host-only enforcement (assert a guest's `playback:play` is rejected), reconnection snapshot correctness, host-transfer on disconnect.
- A basic load test for the watch-party path specifically — simulate N concurrent clients in one room receiving broadcast events and measure fan-out latency, since this is the feature most likely to break under real usage in a way unit tests won't catch.

---

## 12. Deployment

- Do **not** deploy to shared cPanel-style Node hosting — process managers used there (e.g. Phusion Passenger) routinely recycle long-lived processes and don't support persistent WebSocket connections well, which will silently break Watch Party in production.
- Prefer Railway, Render, Fly.io, or a real VPS running the app under PM2 behind nginx (with WebSocket upgrade headers correctly proxied).
- MongoDB Atlas for the database.
- If/when you run multiple instances behind a load balancer: enable sticky sessions (or rely on the Redis adapter, which doesn't strictly require sticky sessions but performs better with them) and confirm the Redis adapter is active (Section 7.7).
- Log structured JSON in production (not console.log strings) so you can actually query logs later — include `roomCode`/`userId` context on watch-party-related logs specifically, since that's where you'll need to debug real incidents.

---

## 13. Deliverable Instructions for the Agent

1. Scaffold the project (TypeScript, Express, folder structure: `models/ routes/ controllers/ services/ sockets/ jobs/ middleware/ config/`), env validation, and DB connection first.
2. Build auth end-to-end (Section 4) and confirm it works before anything else depends on it.
3. Build the Movie/Watchlist/History/Notification models and their REST routes (Sections 3, 5).
4. Build the TMDB sync jobs (Section 6.1) with a way to trigger them manually for testing (e.g. an admin/dev-only route or CLI script), not just on a cron schedule.
5. Build the Internet Archive matching job and the admin review endpoints (Sections 6.2–6.3) — implement these as clearly separate from the TMDB jobs.
6. Build the Socket.IO watch-party layer (Section 7) last, since it depends on auth and the Movie model already existing. Implement the host-authority check (7.3) and drift correction (7.4) as their own well-tested, isolated functions, not inlined in the socket handler, so they're testable in isolation.
7. Add security middleware (Section 8) across the whole app, not just watch-party.
8. Write the tests in Section 11 as you go per module, not as a final pass.
