# Phase 2 implementation

## 1 · Architecture audit

Started from 0177cb8. The Expo app already shares a MediaPipe counter with the server, keeps an encrypted native cache, and has reusable cards, rank medals and anatomy assets. SQLite transactions own profile snapshots, one-use tickets, monthly ranks and immutable simulated transfers. Keep those boundaries. Manual actions, rest completion, the old battle claim and automatic meal credit need replacement. One-time snapshots must survive edits, missed windows and retries.

See [plan](DEVELOPMENT_PLAN.md), [architecture](docs/ARCHITECTURE.md) and [tests](docs/TESTING.md).
