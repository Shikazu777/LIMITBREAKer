# Monthly assessment

The Node service checks the latest UTC boundary at startup and every minute. A unique run timestamp and per-user row key make repeats safe. One transaction publishes all classes or rolls back. Failures retry on the next interval. Missed boundaries since the last run are replayed. A user's assessment history is visible under Rank. Automatic push delivery and operator correction tooling are pending.
