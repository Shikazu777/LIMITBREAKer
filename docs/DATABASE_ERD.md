# Local data model

```mermaid
erDiagram
  users ||--o| companions : configures
  users ||--o| codes : verifies
  users ||--o{ tokens : authenticates
  users ||--o{ tickets : authorizes
  tickets ||--o| scopes : binds
  users ||--o{ captures : scans
  users ||--o{ evidence : verifies
  payouts ||--o| fees : fixes
  users ||--o{ requests : deduplicates
  users ||--o{ ranks : earns
  runs ||--o{ ranks : publishes
  users ||--o{ reports : submits
  users ||--o{ reports : concerns
  users ||..o{ ledger : references
  users ||..o{ payouts : requests
  payouts ||..o{ audit : records
```

The executable schema is in services/api/store.ts. User state contains profile, start time, simulated plan activation, daily activity, frozen rival snapshots, previous trial days and wins. Each day holds meals, sessions, recovery and quest IDs. Unique keys protect handles, assessment periods, transfer references and request replay. Financial references deliberately have no cascading foreign key. Pseudonymous simulation events survive account removal. Before scaling, migrate aggregates to versioned PostgreSQL tables and extract sessions and consent changes for time-bounded queries.

Startup creates missing companions, scopes, captures, evidence and fees tables. A scope shares the ticket key. A capture is unique by user and image hash. Motion evidence is unique by user, kind and sample digest. The fee is fixed per withdrawal request. Deletion and trial purge clear user evidence. Ticket deletion cascades to its scope.

Legacy settings retain frequency and recent messages. The active rival list starts from a legacy focus if needed. Lessons and guided history remain readable. New state records daily assignments, verification events, walking sessions, meals, recovery, battle stages and a bounded private inbox. SQLite triggers protect transfers and payout audit records against mutation.
