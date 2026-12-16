# Leaderboard architecture

SQLite stores one assessment row per eligible account per cutoff. An index on period, class, visibility and position supports 20-row pages. Search filters handles. The client retains the player's own result independently of page selection. Consent withdrawal hides past listings without renumbering others. The current single-process job scans player aggregates in memory. Benchmark keyset pagination, event storage and worker isolation before scaling.
