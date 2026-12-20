# Limit Breaker Phase 2 architecture

The [Expo client](apps/mobile/App.tsx) renders the current server view. It sends observations and requests. The [Node API](services/api/server.ts) resolves account ownership from the session and runs the game rules in SQLite transactions. See the [module guide](docs/ARCHITECTURE.md), [schema](docs/DATABASE_ERD.md) and [API](docs/API_CONTRACTS.md).

## From assessment to a result

1. The API validates the adult assessment, converts the client's normalised metric measurements into estimates and derives a method. The player's time zone anchors programme days. The monthly rank cutoff remains the 13th at 00:00 UTC.
2. `packages/rules.ts` uses verified sets, self-reported effort, fatigue, available minutes, recovery days, equipment and rival focus to plan training. The API records the daily assignment and reason once. Changes affect future recommendations. New constraints may protect existing opportunities immediately. The recommendations and readiness estimate are heuristics.
3. `services/api/quests.ts` creates dated opportunities on server access and closes missed windows. A single eligible set can settle only its own opportunity. Ordinary camera training can satisfy a matching daily target. Extra sets still contribute bounded practice XP.
4. A short-lived, account-scoped ticket binds movement evidence to an exercise, local day and purpose. The server replays the pose state machine or filters walking intervals. It records a digest for replay detection. No raw motion video or location coordinates are required. Recognition of identical input does not establish device integrity or liveness.
5. A successful result updates the player aggregate, receipts, companion, private signals and eligible simulated transfers together. Request IDs, one-use tickets and unique transfer references protect different retry paths. Only the server sets the amount. Victory requires all six Sunday stages.

## Storage and upgrades

Startup adds tables with `CREATE TABLE IF NOT EXISTS`. The existing user aggregate gains assessment snapshots, assignments, quest history, walks, raids and custom and active rivals. Older profiles can complete Edit assessment. Legacy focus is adopted only if the active list is absent. Historical lessons retain awarded XP. No previous assessment or transfer is rewritten.

The native cache and optional progress and meal pictures are encrypted with a device key. Progress photos stay local and serve as private comparisons. The API retains a consented meal capture's digest and estimates, not the JPEG. Optional custom portraits are uploaded as part of the private profile. See [retention](docs/DATA_RETENTION.md).

## Configuration and integration boundaries

Use Node 24 and the [first run](README.md). No provider key is required for development. The API reads [.env.example](.env.example) settings from the environment or a private .env file.

- HOST and PORT select the development listener. EXPO_PUBLIC_API_URL selects the reachable API for native clients. DEMO=1 enables a shared isolated sample. NODE_ENV=test starts an ephemeral test database.
- OLLAMA_MODEL optionally chooses a coaching topic. OLLAMA_VISION_MODEL must name an installed vision-capable model on the API host for meal inference. Serve Ollama on 127.0.0.1 port 11434. A missing or uncertain result requires clarification and carries no meal reward.
- LB_*_PAISE controls simulated allocation and fee amounts. See [limits](docs/FINANCIAL_MODEL.md). ADMIN_ACCESS or a private development ADMIN_KEY enables the existing console. Leave external mail credentials unset for the local mailbox.
- To integrate HealthKit or Health Connect, implement the WalkingProvider subscription in apps/mobile/Walk.tsx with an opt-in, read-only step delta source. Use one source per session, exclude manual edits, forward cumulative steps from session start and unsubscribe on stop. Keep the shared foreground interval checks. Platform entitlements, store declarations and device tests remain open.
- Future identity providers should resolve to the existing user ID. Keep the public board allowlist and account-scoped request IDs during any storage migration. Multi-device conflict handling and production payouts are deferred.
