# Architecture

The Expo TypeScript client in apps/mobile renders React Native views with platform-specific camera adapters. The web adapter supports fast scripted QA. Android and iOS use VisionCamera and MediaPipe with a developer build. See [technology decisions](TECHNOLOGY_DECISIONS.md).

The Node 24 process in services/api serves the optional web export, same-origin founder console and JSON API. Auth, session evidence and the game engine run in a modular monolith. packages contains deterministic rules shared with the client. The server recomputes all mutations. Optional Ollama coaching requests target loopback, outside database transactions, with a closed topic schema and six-second timeout. Meal scans have a separate structured vision adapter and a 25-second timeout. See [Phase 2 architecture](../ARCHITECTURE.md).

SQLite WAL and BEGIN IMMEDIATE serialize local writes. Each player has a JSON aggregate holding the current programme. Session credentials, verification tickets, monthly snapshots and paired ledger transfers reside in separate tables. See [ERD](DATABASE_ERD.md) and [contracts](API_CONTRACTS.md). The minute scheduler runs inside the API independently of the client. Startup catches up missed assessment boundaries.

Native SecureStore protects bearer credentials and a separate AES-GCM cache key. Meal notes, hydration, reviews, rest and interrupted evidence submissions can queue locally. Profile → Account → Sync and refresh retries with the same request IDs. Expired entries are available for review and export. Camera startup needs a server ticket. Web sessions use sessionStorage and require connectivity.

Shared rules calculate five assessment factors and three weekly factors. The API computes encounter availability, closes completed weeks, and saves derived alerts in the same transaction as the accepted action. Active rivals live in the player aggregate. The current built-in voice and message settings live in a private companion row. Guide text and generic muscle diagrams stay on the client. See [weekly readiness](BATTLE_ENGINE.md) and [rival selection](CHARACTER_KNOWLEDGE.md).
