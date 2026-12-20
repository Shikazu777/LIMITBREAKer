# Financial ledger

Each row is an immutable paired transfer in integer paise. Budget funds Available, which moves to Reserved on request. Payment moves Reserved to Paid. Rejection or failure restores Available. Reversal moves Paid back to Available. Balance equals incoming minus outgoing. A unique programme reference prevents multiple credits. BEGIN IMMEDIATE guards balance reads and reservations together. This ledger models simulated cashback only. A separate table records simulated fees. Subscription receipts, taxes and bank reconciliation are absent.

Ledger displays Reserved as Pending and Paid as Withdrawn. Non-cash XP is shown independently. The user confirms a simulated withdrawal before the API reserves funds. The founder audit table and player transfer ledger are append-only on the application connection. A database administrator can still alter the database directly.
