# Development API

Send POST /api/{action} with Content-Type application/json. Authenticated calls use Authorization Bearer and a session token. Errors carry an error string and return HTTP 400, 401 or 429. Rate limits return Retry-After in seconds. For mutations supply a unique request string and the current programme day. Retry the same logical mutation with the same ID. The first-party implementation in apps/mobile/client.ts shows serialization.

| Action | Payload or behavior |
| --- | --- |
| register, login | email, password of 10–128 characters. Registration returns sent and localMailbox. A verified login returns token. |
| verify, recover, reset | email with code for verification, email alone for recovery, email plus code and new password for reset |
| revokeOthers | Revokes all sessions for the account except the active token. Returns revoked. |
| practice | day, request, guided exercise name, integer count and effort. Stored under day.practice and counted toward eight sessions. No verified credit. |
| onboard | Adult profile, consent, local IANA zone and active/quiet hours. See apps/mobile/Auth.tsx. |
| state | Returns profile, programme, day, assignments, stats, battles, score estimate, history and simulated wallet, or onboarding state. |
| ticket | exercise. Returns single-use ticket. |
| finish, manual | exercise and effort. Finish takes ticket and frames of elapsed ms, angle, alignment, visibility percent. Manual takes count. |
| water, meal, rest, quest | 250 ml increment, meal fields name/portion/kcal/protein, optional carbs/fat, meal type and edit ID, adapted rest, or task index and review. |
| nutritionGoals | Private daily targets. Send integer kcal (1–10000), protein and fat (1–500 g), and carbs (1–1000 g), or clear set to true. Uses the usual day and request fields. |
| battle, subscribe, withdraw | Zero-based week, activate simulation in grace, or reserve available simulated balance. |
| board | rank, zero-based page, optional at timestamp and username search. Returns 20 public rows at most. |
| privacy, report | public, share, research and avatar, or public name and reason. |
| coach | question up to 400 characters. Returns a topic and source. |
| export, logout, delete | Account JSON, revoke current session, or delete with confirm equal to DELETE. |
| admin | Individual operator key. Payout changes require reviewer access. Empty object for dashboard, or payout id, next status and reason. |
| demo | Only returns a sample credential for a server explicitly started with DEMO=1. |

## Progression and companions

| Action | Parameters and result |
| --- | --- |
| state | stats includes total xp, level, period XP, daily activity, ordered skills with level, xp, recent and parts, plus the legacy five attributes and combatPower (10 × sum of eight levels). Battles include remainingHours rounded up to the local week boundary. Private companion settings accompany the state. |
| finish, manual | Newly saved sessions have a receipt with xp, record, verifiedQuest, gains, before and after weekly percentages, scoreBefore and scoreAfter. |
| lesson | day, request, zero-based index and answer. Correct answers count once per topic. |
| companion | request, intensity (Supportive, Balanced, Strict), frequency (Off, Milestones, Regular). Returns updated private state. |
| rival | request and rival, a focus ID from packages/characters.ts or null. A change clears recent coaching messages. |
| walk | request, day, metres. Integer daily total from 0 through 100000. Stored as day.walkMetres. |
| read | request. Marks retained system alerts read. |
| checkin | request. Requires enabled messages. Selects a safe topic with local rules or optional loopback inference. The server controls message content and source. |
| board | With sharing enabled, skills is an array of eight public levels in definition order. Companion settings, goals, receipts, sessions, health responses, meals and finances stay private. |
| export | Includes companion preferences and retained messages. |

Weekly preparation, XP and assessment are separate. Only the monthly snapshot supplies an official rank.

The private state includes up to 16 alerts in p.signals. Each carries a key, title, detail, route, timestamp and read flag. The server generates these after accepting an action. Replaying a request does not issue another notice. See services/api/signals.ts.

The estimate and each battle include breakdown rows with name, points and max. A battle exposes progress, completion, threshold, ready and available. New receipt parts contain name and amount. The UI also reads legacy text entries. Public profiles omit all of this private state.
