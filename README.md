# Bloomly

**"Gentle care for every cycle."** A menstrual health app built with Expo and
React Native — one codebase for iOS, Android and web.

Local-first: your cycle data never leaves the device. No account, no analytics,
no ad SDKs. See [PRIVACY.md](PRIVACY.md).

---

## Getting started

```bash
npm install
EXPO_ROUTER_DISABLE_RN_NAVIGATION_CHECK=1 npx expo start --web --port 8082
```

That flag is **required**, not optional — SDK 56 flags `expo-router` as
incompatible with `@react-navigation`, which this app uses. `expo-router` is a
transitive dependency and cannot be removed, so the flag is the fix. It is set
for every EAS profile in `eas.json`.

> Node **22.13+** is required. If the system Node is older, a portable copy
> lives at `%LOCALAPPDATA%\node22`:
> `$env:PATH = "$env:LOCALAPPDATA\node22;$env:PATH"`

| | |
|---|---|
| `npm test` | 296 unit tests (Jest, node env) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | eslint — see the note in CLAUDE.md, the tree is not clean |
| `node scripts/screenshot.js <name> [dark]` | headless visual check, light or dark |
| `node scripts/screenshot-onboarding.js <name> [dark]` | the onboarding flow, which the above skips |

Screenshots land as PNGs in the repo root and are gitignored. Take one before
believing a visual change — several real bugs in this project were invisible to
both `tsc` and the full suite, and obvious in an image.

---

### When it won't start

```bash
npx expo start --clear          # stale Metro cache
rm -rf node_modules && npm ci   # nuclear option, ~2 min
```

Port already in use (Windows):

```powershell
netstat -ano | findstr :8082
taskkill /PID <PID> /F
```

If a *bundling* error looks garbled rather than pointing at a line, check you
are on Node 22 — 21.x breaks Metro's error reporter and misreports real errors.

---

## Where things are

```
src/
  care/         Today's Care — evidence, safety triage, nutrition
  components/   the Bloomly component library (BloomRing, MoodBloom, …)
  escapes/      Tiny Escapes — five calming micro-experiences
  navigation/   react-navigation stacks + tabs
  screens/      one file per screen
  services/     on-device notifications (the only expo-notifications caller)
  store/        single persisted Zustand store
  theme/        palette, tokens, atmosphere
  utils/        RN-free logic (cycle maths, garden, reminders, …) — the tested part
docs/           BLOOMLY-DESIGN.md — the full design system
```

The tested part is deliberate: anything that is *arithmetic* or *content* lives
in `utils/` or `care/` as an RN-free module with a node test, and the component
that renders it stays thin. That is why 296 tests run in ~4s with no native
mocks.

**Note this project does NOT use file-based routing** despite `expo-router`
being present transitively. Navigation is `@react-navigation`, wired in
`src/navigation/`.

---

## Documentation

| File | What it's for |
|---|---|
| **[CLAUDE.md](CLAUDE.md)** | **Start here.** Architecture, conventions, and the reasoning behind the decisions that look odd. Supersedes the legacy docs below. |
| [docs/BLOOMLY-DESIGN.md](docs/BLOOMLY-DESIGN.md) | The design system in full |
| [PRIVACY.md](PRIVACY.md) | Privacy posture and store data-safety answers |
| [DEPLOYMENT.md](DEPLOYMENT.md) · [STORE_SUBMISSION.md](STORE_SUBMISSION.md) | Shipping |

Four older docs (`FEATURES.md`, `PROJECT_SUMMARY.md`, `QUICKSTART.md`,
`README_COMPLETE.md`) were **deleted** — they predated the Bloomly redesign and
described an architecture that no longer exists, down to a Firebase setup guide
for a dependency that was deliberately removed. They remain in git history at
commit `392fc08` if ever needed. Five parallel descriptions of one app is how
they drifted wrong in the first place.

---

## Before shipping

- `eas login` + `eas init` (interactive, one-time).
- Privacy policy URL, store listing copy, screenshots, data-safety answers.
