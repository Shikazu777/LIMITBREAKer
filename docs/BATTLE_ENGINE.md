# Weekly boss

The server opens the current encounter on local Sunday. It enforces one attempt, recovery and load limits, a minimum available session time and six verified stages. The app checks camera access before starting the one-minute warm-up. Each stage needs a fresh scoped ticket. The sequence is two rounds of squat, push-up and plank. The server advances after a verified target. The player explicitly starts the next capture after 60 or 90 seconds of recovery. Pain, incomplete verification and stopping cannot clear the encounter. A successful final stage adds a win, 500 XP and the configured simulated award in one transaction.

The readiness estimate in services/api/raid.ts considers form quality and target fraction over recent sets, recent training days, strength patterns, a verified hold, prior wins, programme week and fatigue. Targets scale down for lighter days. The estimate is a heuristic. It has no calibrated probability interpretation.

The separate Weekly goals panel retains the historical preparation score from packages/scoring.ts. Quest participation contributes up to 65, practice up to 20 and recovery up to 15. The 75% marker is informational. Neither this score nor a previous week grants an instant win. Past encounters are read-only. The five enemy comparison values freeze on first access.
