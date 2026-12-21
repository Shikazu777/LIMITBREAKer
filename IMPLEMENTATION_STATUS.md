# Phase 2 implementation

## 1 · Architecture audit

Started from 0177cb8. The Expo app already shares a MediaPipe counter with the server, keeps an encrypted native cache, and has reusable cards, rank medals and anatomy assets. SQLite transactions own profile snapshots, one-use tickets, monthly ranks and immutable simulated transfers. Keep those boundaries. Manual actions, rest completion, the old battle claim and automatic meal credit need replacement. One-time snapshots must survive edits, missed windows and retries.

See [plan](DEVELOPMENT_PLAN.md), [architecture](docs/ARCHITECTURE.md) and [tests](docs/TESTING.md).

## 2 · Assessment and programme

Added an editable assessment, private native photo vault, methodology and approximate nutrition calculations, and a filterable movement library. Existing profiles can use Edit assessment. The lightweight diagrams illustrate movement families. Individual exercise variations need additional keyframes and qualified form review. The camera still verifies only supported exercises.

## 3 · Quests and rest

Local calendar boundaries, one or two hourly windows, server-frozen targets, daily history, missed and protected states and two-step rest are in place. Day changes reconcile on server access. Manual sessions, guided submissions, walk totals and click-based battle claims are rejected. Added the shared scoped ticket and Sunday stage groundwork here because the old battle action could bypass verification.

## 4 · Activity evidence

The three pose counters use 3D world landmarks when available and display visibility and remaining work. Free training allows extra reps until Finish Session. Quests and raids submit automatically at target. The API rejects repeated sample sequences. Native walking pairs foreground GPS intervals with step evidence. No background tracking. Optional local Ollama vision estimates a plate from the food catalogue. Unavailable and uncertain results require clarification and receive no reward. No phone or live model validation yet.

## 5 · Simulated rewards

Allocations use the environment defaults in .env.example, bounded by the original caps. The server posts once per scoped quest. Fees are captured per simulated request. Minimum ₹500. No bank integration. Pending verification is synchronous and separate from payout review.

## 6 · Sunday challenge

A six-stage challenge uses two circuits of three verified exercises. One attempt per local Sunday with a timed warm-up, mandatory recovery, stop control and frozen stage targets. The readiness estimate uses transparent heuristics. Tests use synthetic angle traces. No claim of liveness or calibrated win probability.

## 7 · Rivals

Added Inspect, a shared front/back anatomy renderer across the seven profiles, private custom rivals and server-enforced dual activation. Approved pairs alternate on future eligible days. The first two tests for hourly replay and rival compatibility bring the Phase 2 suite to eight passing tests. The selector uses named controls for small regions including lateral deltoids. The tracked exercise is a bodyweight adaptation and cannot substitute for verification of the preferred lift.

## 8 · Coaching and stats

Home and the private inbox use current quest status, recovery, training results and active rival context. Native reminders are opt-in, use dated local windows for the synced day, respect quiet time and refresh with state. Milestones appear in the in-app inbox. Seven skills now appear on the radar. Removed Learning, retaining historical bonus XP. Rivals saves a Supportive, Balanced or Strict tone. Recovery cues override competitive greetings. Kept class colors on Shield medals and restored cyan across the app for everyone. Development leaderboard data is labelled. Updated the profile and assessment summary.

## 9 · Stabilisation and handoff

Current stage is device and integration validation. Automated validation passed for TypeScript, 53 Node tests, normal and sample browser journeys, the shared cyan theme across all eight classes and the populated screenshot fixtures. The test suite reopens a file-backed database and checks the assignment, evidence and balance. It covers scoped expiry, DST, load limits, rest, synthetic pose and walking observations, meal confidence and replay, rival compatibility, Sunday stages and simulated ledger consistency. The browser checked all seven rival overviews and Inspect pages, camera denial, web walking fallback and a synthetic meal photo without a provider.

Web, Android and iOS JavaScript exports passed. Both native prebuilds and checks for model references, portrait orientation and foreground permissions passed. No native compilation or physical testing took place. No accuracy figures are available.

### Remaining work in order

1. Run the [hardware matrix](TESTING.md) on Android and iOS. Verify sensors, photo consent, encrypted readback, interruptions and local notifications. Walking uses Expo motion and foreground GPS. Direct HealthKit and Health Connect sources remain optional integrations.
2. Validate the local vision adapter with labelled photographs and review the 27-food catalogue. The automated model test uses a stub. No model is bundled.
3. Review the 84 library entries and replace shared pattern illustrations with validated exercise-specific demonstrations. Only three movements have camera counters. Walking has separate sensor evidence. The estimates and safety rules need professional review.
4. Confirm artwork rights before release. The four supplied design portraits are development illustrations. Three remaining rivals use initials. See [sources](docs/CHARACTER_SOURCES.md).
5. Before wider use, address device integrity, replay variants, trial eligibility across re-enrolment, provider retention, multi-device sync and the [remaining risks](docs/KNOWN_ISSUES.md). Production sign-in and real payments remain deferred.

Resume by inspecting Git status and recent history alongside [plan](DEVELOPMENT_PLAN.md), [architecture and configuration](ARCHITECTURE.md) and [tests](TESTING.md).
