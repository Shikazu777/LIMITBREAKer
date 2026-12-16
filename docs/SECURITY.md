# Security boundary

This is a local development system. Keep the default loopback binding. Use only fictional account data. Never expose the development mailbox or give an admin key to a mobile client. The server does not deliver real email. The API uses scrypt with random salts, randomly generated bearer tokens stored as SHA-256 digests, one-time codes, parameterized SQL, request and body limits, per-user verification tickets, transactional write serialization and audited simulated payout transitions. Dashboard HTML renders API text through textContent.

The mobile app sends joint metrics on session completion. A modified client can still fabricate plausible sequences. Server replay and timing checks reduce accidental duplicates without proving identity. Do not authorize real benefits from this evidence.

Before network deployment require HTTPS, protected storage and backups, threat review, individual administrator identities with MFA, permission separation, cross-origin policy, device attestation evaluation, incident response and independent penetration testing. Remove development cleartext traffic and sample mode. Resolve or formally assess outstanding dependency advisories in KNOWN_ISSUES.md.
