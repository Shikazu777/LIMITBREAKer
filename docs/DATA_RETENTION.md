# Data retention and deletion

Server time determines the day in the onboarding time zone. Trial training runs through day 21. During days 22–28, settings, previous results, simulation and export remain available. The maintenance loop removes expired trial profiles, ranks, reports, tickets and request records from active storage on day 29 or next startup. Account credentials and pseudonymous simulation entries remain. The user may reassess. Activated profiles remain after day 180 until account deletion.

Account deletion removes credentials, profile data, reports, ranks, tickets, tokens and pending codes. Paired simulated entries, payout statuses and audit events retain opaque IDs indefinitely in this test build. Never include sensitive information in review reasons. The mailbox file is removed on successful use or expiry. Tokens expire in 14 days. Pose tickets expire after 30 minutes and walking tickets after 60 minutes and are purged after one day. Logging out clears local cache and unsynced entries on that device.

There is no automated backup or research corpus. SQLite pages, logs, exported copies and disconnected clients can retain data after logical deletion. Define secure deletion and bounded retention for all copies before any public beta.

Private companion settings are included in account exports. Enabling messages keeps at most five recent messages per profile. Changing focus or choosing Off clears the conversation history. Deletion and trial purge remove the settings row. The usual limits on cached and exported copies apply. An optional locally configured Ollama installation has its own logging policy. Review it before using personal data.

The profile stores up to 16 private alerts independently of coaching preferences. Opening the inbox while connected marks them read. Profile removal also clears these alerts and any optional walking distances.

Rate limiting stores scoped hashes of the socket address or normalized email with a one-minute expiry. Maintenance removes expired buckets. Optional provider mail transmits the recipient address, verification code and purpose to Resend. Provider retention must be reviewed before enabling it. Sign out other devices revokes other server tokens but cannot remove disconnected copies remotely.

The API retains accepted motion digests and meal capture metadata, including the recognition estimates, until profile purge or account deletion. It does not store raw training video, GPS coordinates or meal JPEGs. Native encrypted storage can retain initial and latest progress pictures by angle and the last ten opted-in meal photos until local deletion or sign-out. Private custom rival portraits form part of the server profile. Web progress photo retention is disabled.
