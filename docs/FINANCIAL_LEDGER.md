# Financial ledger

Each row is an immutable paired transfer in integer paise. Budget funds Available, which moves to Reserved on request. Payment moves Reserved to Paid. Rejection or failure restores Available. Reversal moves Paid back to Available. Balance equals incoming minus outgoing. A unique programme reference prevents multiple credits. BEGIN IMMEDIATE guards balance reads and reservations together. This ledger models simulated cashback only. Subscription receipts, fees, taxes and real bank reconciliation are absent.
