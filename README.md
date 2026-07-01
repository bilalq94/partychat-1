# 🎉 PartyChat

**Find your people, nearby.** PartyChat is a geolocation-based social app where
you discover and create interest-based groups around you, then meet up through
**safe, positive chat**.

Built with **Expo (React Native)** so it runs on **web, iOS, and Android** from a
single codebase. This first version is fully self-contained — all data lives on
your device (no backend, no accounts, no API keys needed) so you can run it
anywhere immediately.

---

## ✨ What it does

- **📍 Discover nearby groups** — Uses your location to surface interest-based
  groups around you, sorted by distance and by how well they match your vibe.
  Filter by interest and by distance radius (2 km / 5 km / 25 km / any).
- **🎊 Create a party** — Start your own group around any interest. It's pinned
  to your location so nearby people who share the interest can find it.
- **💬 Safe chat** — Real-time-style group chat with built-in protections:
  - Harmful language is **blocked** before it can be posted.
  - Mild profanity is **auto-masked** (`damn` → `d***`).
  - Sharing phone numbers/emails triggers a **safety reminder**.
  - **Report** or **block** anyone from any message, instantly.
- **🙌 Positive socialization** — Kindness prompts in quiet chats, positive
  reactions, and a community code everyone agrees to on joining.
- **🛡️ Privacy-first location** — Only rough *distance* is ever shown; your exact
  coordinates never leave the device.

## 🧭 Screens

| Screen | Purpose |
| --- | --- |
| **Onboarding** | Pick an avatar + name, choose interests, accept community guidelines, grant location |
| **Discover** | Geolocation feed of nearby groups with interest & distance filters |
| **My Parties** | Groups you've joined, with latest-message previews |
| **Group Chat** | Safe, moderated group chat with reactions, report & block |
| **Start a Party** | Create an interest-based group at your location |
| **Profile** | Edit profile & interests, manage blocked users, view reports & guidelines |

## 🚀 Running it

```bash
npm install

# Web (easiest — opens in your browser)
npm run web

# Native
npm run ios       # requires Xcode / iOS simulator
npm run android   # requires Android Studio / emulator

# Or start the dev server and choose a target
npm start
```

To produce a static web build:

```bash
npm run export:web   # outputs to ./dist
```

> On web and native, PartyChat asks for location permission. If you decline, it
> falls back to an approximate location so the app still works — seed groups
> are placed *near wherever you are* so "nearby" is always meaningful.

## 🏗️ How it's built

```
app/                     # expo-router file-based routes
  _layout.js             # providers + navigation stack
  index.js               # entry / onboarding redirect
  onboarding.js          # 3-step onboarding
  (tabs)/                # Discover · My Parties · Profile
  group/[id].js          # group chat
  create.js              # create a group
  guidelines.js          # community guidelines
src/
  store/store.js         # Context + reducer, persisted to AsyncStorage
  lib/geo.js             # location (expo-location + web fallback), distance
  lib/moderation.js      # on-device content moderation & kindness prompts
  data/interests.js      # interest catalogue
  data/seed.js           # seed groups that anchor near the user
  components/            # shared UI (cards, buttons, chips, group card)
  theme.js               # design tokens
```

**Tech:** Expo SDK 52 · React Native 0.76 · expo-router · expo-location ·
react-native-web · AsyncStorage.

### Storage & moderation notes

- State (profile, groups, messages, joins, blocks, reports) persists locally via
  `AsyncStorage` (which maps to `localStorage` on web).
- Moderation is intentionally simple, transparent, and **on-device** — no network
  calls. A production deployment would layer a real-time backend (e.g. Firebase,
  which this project was originally scaffolded around) and a hardened moderation
  service on top of the same interfaces.

## 🗺️ Roadmap ideas

- Real-time backend + auth for multi-device chat
- Map view of nearby parties
- Event scheduling & RSVPs within a group
- Server-side moderation and trust/safety tooling
- Push notifications for new nearby groups
