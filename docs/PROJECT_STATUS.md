# Current status · Phase 2

All players now share the original cyan accent (`#35B9F3`), including before the first assessment. Class colors remain on rank medals. Chromium checks confirmed the shared navigation color for unranked players and verified navigation, progress bars, buttons and medal colors across E–SSS. The screenshots below reflect the shared theme.

The existing Expo app now connects assessment, local quest windows, scoped evidence, recovery, private meal estimates, rival training, Sunday battles and simulated awards. The library contains 84 entries. Three camera exercises and foreground walking have evidence paths. Rivals uses four reference illustrations and initials for three entries awaiting artwork. Tap Target Focus to inspect the front or back. Create Rival, the library, camera setup and live training share the same shaded muscle model. Highlights show intended exercise targets. The companion tone is saved independently of message frequency.

Squats, push-ups and planks now use MediaPipe world coordinates when available and select the more visible side. Synthetic tests covered 24 horizontal viewing angles on each side. Face any direction with the phone upright and keep the required joints visible. Free sets can continue past the target until Finish Session. Quests and boss stages still finish automatically.

TypeScript and 53 Node tests passed, including live HTTP and file-backed restart coverage. Normal signup and demo workflows passed in Chromium, including all seven inspections and an unavailable meal provider. Theme and showcase runs passed at mobile widths. Both native projects were prebuilt. Static permission, orientation and asset checks and Expo web, Android and iOS JavaScript exports passed. The [screenshots](screens) are development examples.

Physical camera accuracy, sensor reliability, native encrypted storage and notification delivery are untested. The local meal model has only been stubbed. No real payment or production authentication integration was added. See [current implementation and remaining work](../IMPLEMENTATION_STATUS.md), [architecture](../ARCHITECTURE.md) and [test procedure](../TESTING.md).

The following entries describe earlier versions. The Phase 2 documents supersede them.

# Development history

## Engine milestone
Implemented the TypeScript rules and pose counters in packages, transactional SQLite API in services/api and local founder console in apps/admin. Seven Node tests passed, including synthetic extra repetitions, private ranking, trial boundaries and budget reconciliation. Verification is experimental. The remaining work includes the mobile client, integration tests and physical device validation.

## Mobile milestone
Added the Expo client in apps/mobile, development sample database, model installer, Android visibility bridge fix, headless tests and screenshots. Type checking, Android prebuild and iOS, Android and web bundle exports passed after correcting Metro workspace discovery and the worklet Babel dependencies. Chromium ran through signup and local verification, onboarding, the three reference screens, privacy settings, meal correction, hydration, manual training, synthetic camera input, deletion and founder access. The sample account path also passed. No device compilation, physical camera measurements, live email or payments.

## Local integration milestone

The current checkout includes the client, Node API, founder console, shared rules, deterministic coach fallback, optional local Ollama topic selection, development fixtures and integration tests. The README contains the exact local setup. Review KNOWN_ISSUES.md before collecting any data.

On the supplied Linux computer, npm ci, npm run models, npm run check, all 11 Node tests, the web export and both native JavaScript exports succeeded. Android prebuild produced the expected model asset. A fresh-account Chromium pass included coach fallback, the local mailbox, privacy, meal correction, camera initialization with synthetic input, account deletion and admin access. There was no physical phone, Apple toolchain or live language model test. The final dependency audit found 22 moderate findings and no high or critical ones.

Next, compile a native development build against the pinned camera stack, run the device protocol in POSE_EVALUATION.md and record validity and runtime metrics. Do not activate competitive or financial benefits from unaudited client evidence. No founder decision is required to continue local development. Store release, infrastructure costs and real transactions require separate approval.

## Progression and Character Path update · 16 December 2026

Updated the existing Expo client and SQLite API in place. Home and Progression expose the same eight derived skills, 28 subattributes, assessment and training history. Verified results include a server-generated receipt. Character Path adds four original dossiers, private settings and bounded event messages. The optional local provider can choose a check-in topic. The schema adds a companion row per configured account. Existing ranks, frozen enemies and ledger transfers remain in place. See DESIGN_SYSTEM.md, CHARACTER_KNOWLEDGE.md and API_CONTRACTS.md.

Type checks and all 20 Node tests passed. Chromium passed both account workflows, camera initialization with synthetic video, and eight theme fixtures. Reviewed live web output at 320, 390 and 430 CSS pixels. Six sample captures are in screens. Android prebuild finished with the pose asset, and the web, Android and iOS JavaScript exports succeeded. Native compilation, physical camera accuracy, haptic behavior and live Ollama inference remain unverified. The model adapter test uses stubbed responses. Transactions remain simulated.

## System UI and backend · 16 December 2026

The five tabs are Home, Train, Stats, Rivals and Ledger. A private alert drawer holds the last 16 notices. Live sessions include a skeletal overlay, joint angle, above-target count and separate attribute and sub-attribute gains on completion. Weekly readiness and the monthly estimate come from server calculations. Ledger shows earned, available, pending and withdrawn simulation balances separately from XP. The payment review log and paired transfers reject edits through the application connection.

The previous preset atlas and index selector were removed. The reference guide links to training priorities, neutral anatomical diagrams and a personal benchmark. Coaching intensity and frequency survive migration. Unconfirmed dimensions remain unverified. Optional local inference chooses a topic for a bounded check-in.

Verified with TypeScript, 25 Node tests, the normal and sample Chromium workflows, all eight rank themes, populated A-class fixtures, and layout checks at 320, 390 and 430 px. Android prebuild and Expo exports for web, iOS and Android passed. The [screens](screens/) directory includes isolated examples. No hardware verification, native compilation, live model quality evaluation or real payment was performed. See [open checks](KNOWN_ISSUES.md).

## Typography and rounded surfaces · 16 December 2026

The latest phone reference informed the upright wordmark, condensed headings, monospaced values, rounded quest rows and two curved corner accents. Rajdhani and JetBrains Mono are local dependencies with [font licenses](FONT_LICENSES.txt). Shared text styles and radii apply across mobile screens, including onboarding, the camera viewport and system alerts. The founder console serves the same type families locally. This pass leaves gameplay, account data and rewards unchanged.

TypeScript, 25 unit tests, both Chromium account workflows, eight rank themes and populated A and SSS examples passed. Checked layouts at 320, 390 and 430 px and added a narrow weekly heading regression check. Android prebuild and web, Android and iOS exports passed. The [SSS example](screens/sss-home.png) uses illustrative data. Native font rendering has yet to be checked on physical devices.

## Verified training HTTP integration · 18 December 2026

Enforced recovery-day and daily 8-session guards on `POST /api/ticket` in `services/api/server.ts` and matched the limit state in `apps/mobile/Training.tsx`. Added an isolated HTTP integration test in `tests/integration.test.ts` exercising registration, `.dev/mail` verification, onboarding, a synthetic over-target Squat set (`8/5`), idempotent request replay, manual logging, lost tracking (`quality < 65`), state reload, adapted rest and account deletion.

Differentiated all five onboarding pathways (`Shadow`, `Warrior`, `Endurance`, `Assassin`, `Combat`) in `packages/rules.ts`, expanded Indian home-cooked nutrition (`packages/nutrition.ts`, `apps/mobile/Activities.tsx`, `services/api/game.ts`) with 18 regional staples, macro scaling and 7-day observation insights, and added a once-per-week `Weekly boss ready` System alert in `services/api/signals.ts`.

TypeScript (`npm run check`), all 29 Node tests (`npm test`) and `npm run web` passed on Node v26.14.0 (`arm64` macOS). Chromium browser checks (`tests/browser.mjs`), native device compilation, physical camera accuracy and live Ollama inference remain unverified on this machine.

## Cyan mobile interface and API hardening · 19 December 2026

Integrated the 18 December changes before rebuilding the five-tab Expo interface. The supplied LB artwork was redrawn as a transparent vector for the mobile mark, app icon, splash and web favicon. The HUD keeps a cyan accent while E through SSS retain separate shield colors in the rank guide. See the [populated home](screens/home.png), [rank guide](screens/tiers.png), [attributes](screens/progression.png), [rival](screens/rivals.png) and [combined ledger](screens/cashback.png). These are browser captures with simulated players. The gauge reports weekly readiness. Clearing an encounter requires both thresholds and an eligible week. Combat power is a display metric equal to ten times the sum of eight levels. No ranking or financial rule uses it.

Added six guided practice movements alongside the three tracked exercises. All three logging paths share the recovery and eight-session rules. Guided logs enter private history and have no verified, XP or monetary effect. Nutrition now includes search, repeat meals and corrections for carbs and fat. The API adds local-week countdowns, other-device session revocation, SQLite request budgets, named console access with audit attribution and optional email delivery. Production mode refuses the demo and local mailbox and ignores ADMIN_KEY. See [configuration](../README.md) and [limitations](KNOWN_ISSUES.md).

TypeScript, 35 Node tests, fresh-account and sample-account Chromium workflows, the eight rank fixtures, populated UI examples and width checks at 320, 390 and 430 px passed. Android and iOS Expo prebuilds and the generated-project camera, orientation and model checks passed. Web, Android and iOS JavaScript exports passed. Web camera testing used synthetic video. This environment had no Android SDK, Apple build tools or physical phones. Native compilation, permission prompts, the new device cache probe and real tracking metrics remain unverified. Email transport tests used a stub. No external email, payments, store deployment or live model evaluation was performed.

## Minimal dark mobile interface · 20 December 2026

Replaced the cyan HUD with Inter typography, rounded charcoal cards and cyan controls. [Home](screens/home.png) shows a threshold marker, three quest rows and shortcuts to [Weekly Boss](screens/story.png) and the [Ledger](screens/cashback.png). The [Alerts sheet](screens/alerts.png), [rank tiers](screens/tiers.png), [Profile](screens/profile.png) and [leaderboard](screens/rank.png) use account data. The six-axis radar summarizes performance while [Attributes](screens/progression.png) keeps all eight skills. The app uses the actual class percentile, rank thresholds, walk completion and encounter eligibility. Threat labels are visual only. Withdrawals remain simulated.

[Rivals](screens/rivals.png) includes four adapted portraits, initials for the other choices and an interactive [muscle guide](screens/character.png). Review portrait rights and illustrative character details before release. The live camera view places the measured angle beside its joint and keeps the counter running after the target. [Nutrition](screens/nutrition.png) groups meals by category and supports private daily calorie and macro targets stored through the API.

TypeScript and all 36 Node tests passed. Chromium checks covered new and demo accounts, all eight ranks, sample screens and layouts at widths of 320, 390 and 430 px. Expo web, Android and iOS JavaScript exports passed, as did native prebuild and the camera permission, portrait and model reference checks. Chromium used synthetic video. Native compilation, device permissions, cache readback and real-world pose accuracy still require physical testing.
