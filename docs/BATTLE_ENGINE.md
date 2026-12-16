# Weekly boss

For a normal seven-day week, the player can earn 28 commitments. The last five days of the season offer 20. Readiness is computed on the server by `packages/scoring.ts`.

| Component | Maximum | Evidence |
| --- | ---: | --- |
| Quest completion | 65 | Fraction of movement or adapted rest, meal log, recovery and review commitments completed |
| Attribute practice | 20 | Average daily best verified set divided by its assigned target, capped at one each day. Adapted rest counts as one. |
| Recovery | 15 | Fraction of days with a recovery check-in |

Missing days contribute zero. Cumulative rounding down keeps the displayed components equal to the total. Extra repetitions and manual counts cannot increase practice beyond the cap. The week closes on the next local day. Both weighted readiness and commitment completion must reach 75%. The five enemy attributes are frozen when first encountered and remain a comparison only.

The API computes availability for both the Ledger view and the battle action. Each missed week needs a distinct later successful week for a rematch. Matching later misses first prevents reuse. A successful engagement records the win and a unique simulated credit in the same transaction. No additional physical challenge is required.
