# Local data model

```mermaid
erDiagram
  users ||--o| codes : verifies
  users ||--o{ tokens : authenticates
  users ||--o{ tickets : authorizes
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
