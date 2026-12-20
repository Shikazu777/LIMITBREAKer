# Phase 2 implementation

## 1 · Architecture audit

Started from 0177cb8. The Expo app already shares a MediaPipe counter with the server, keeps an encrypted native cache, and has reusable cards, rank medals and anatomy assets. SQLite transactions own profile snapshots, one-use tickets, monthly ranks and immutable simulated transfers. Keep those boundaries. Manual actions, rest completion, the old battle claim and automatic meal credit need replacement. One-time snapshots must survive edits, missed windows and retries.

See [plan](DEVELOPMENT_PLAN.md), [architecture](docs/ARCHITECTURE.md) and [tests](docs/TESTING.md).

## 2 · Assessment and programme

Added an editable assessment, private native photo vault, methodology and approximate nutrition calculations, and a filterable movement library. Existing profiles can use Edit assessment. The lightweight diagrams illustrate movement families. Individual exercise variations need additional keyframes and qualified form review. The camera still verifies only supported exercises.

## 3 · Quests and rest

Local calendar boundaries, one or two hourly windows, server-frozen targets, daily history, missed and protected states and two-step rest are in place. Day changes reconcile on server access. Manual sessions, guided submissions, walk totals and click-based battle claims are rejected. Added the shared scoped ticket and Sunday stage groundwork here because the old battle action could bypass verification.

## 4 · Activity evidence

The three pose counters now submit automatically at target, display visibility and remaining work, and reject repeated sample sequences. Native walking pairs foreground GPS intervals with step evidence. No background tracking. Optional local Ollama vision estimates a plate from the food catalogue. Unavailable and uncertain results require clarification and receive no reward. No phone or live model validation yet.

## 5 · Simulated rewards

Allocations use the environment defaults in .env.example, bounded by the original caps. The server posts once per scoped quest. Fees are captured per simulated request. Minimum ₹500. No bank integration. Pending verification is synchronous and separate from payout review.

## 6 · Sunday challenge

A six-stage challenge uses two circuits of three verified exercises. One attempt per local Sunday with a timed warm-up, mandatory recovery, stop control and frozen stage targets. The readiness estimate uses transparent heuristics. Tests use synthetic angle traces. No claim of liveness or calibrated win probability.
