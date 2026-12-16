# Development API

Send POST /api/{action} with Content-Type application/json. Authenticated calls use Authorization Bearer and a session token. Errors carry an error string and return HTTP 400 or 401. For mutations supply a unique request string and the current programme day. Retry the same logical mutation with the same ID. The first-party implementation in apps/mobile/client.ts shows serialization.

| Action | Payload or behavior |
| --- | --- |
| register, login | email, password of 10–128 characters. Registration returns sent. A verified login returns token. |
| verify, recover, reset | email with code for verification, email alone for recovery, email plus code and new password for reset |
| onboard | Adult profile, consent, local IANA zone and active/quiet hours. See apps/mobile/Auth.tsx. |
| state | Returns profile, programme, day, assignments, stats, battles, score estimate, history and simulated wallet, or onboarding state. |
| ticket | exercise. Returns single-use ticket. |
| finish, manual | exercise and effort. Finish takes ticket and frames of elapsed ms, angle, alignment, visibility percent. Manual takes count. |
| water, meal, rest, quest | 250 ml increment, meal fields name/portion/kcal/protein/optional edit ID, adapted rest, or task index and review. |
| battle, subscribe, withdraw | Zero-based week, activate simulation in grace, or reserve available simulated balance. |
| board | rank, zero-based page, optional at timestamp and username search. Returns 20 public rows at most. |
| privacy, report | public, share, research and avatar, or public name and reason. |
| coach | question up to 400 characters. Returns a topic and source. |
| export, logout, delete | Account JSON, revoke current session, or delete with confirm equal to DELETE. |
| admin | Separate admin bearer key. Empty object for dashboard, or payout id, next status and reason. |
| demo | Only returns a sample credential for a server explicitly started with DEMO=1. |

## Progression and companions

| Action | Parameters and result |
| --- | --- |
| state | stats includes total xp, level, period XP, daily activity, ordered skills with level, xp, recent and parts, plus the legacy five attributes. Private companion settings accompany the state. |
| finish, manual | Newly saved sessions have a receipt with xp, record, verifiedQuest, gains, before and after weekly percentages, scoreBefore and scoreAfter. |
| lesson | day, request, zero-based index and answer. Correct answers count once per topic. |
| companion | request, character index 0–3, intensity (Supportive, Balanced, Strict), frequency (Off, Milestones, Regular). Returns updated private state. |
| checkin | request. Requires enabled messages. Selects a safe topic with local rules or optional loopback inference. The server controls message content and source. |
| board | With sharing enabled, skills is an array of eight public levels in definition order. Companion settings, goals, receipts, sessions, health responses, meals and finances stay private. |
| export | Includes companion preferences and retained messages. |

Weekly preparation, XP and assessment are separate. Only the monthly snapshot supplies an official rank.
