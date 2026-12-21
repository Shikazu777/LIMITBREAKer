# Development API

Send POST /api/{action} with Content-Type application/json. Authenticated calls use Authorization Bearer and a session token. Errors carry an error string and return HTTP 400, 401 or 429. Rate limits return Retry-After in seconds. For mutations supply a unique request string and the current programme day. Retry the same logical mutation with the same ID. The first-party implementation in apps/mobile/client.ts shows serialization.

| Action | Payload or behavior |
| --- | --- |
| register, login | email, password of 10–128 characters. Registration returns sent and localMailbox. A verified login returns token. |
| verify, recover, reset | email with code for verification, email alone for recovery, email plus code and new password for reset |
| revokeOthers | Revokes all sessions for the account except the active token. Returns revoked. |
| assessment | Editable profile fields and assessment. Keeps handle, zone and existing sharing choices. |
| createRival, activate, deactivate | Private custom specification or rival id. The second activation needs confirm and compatible training load. |
| onboard | Adult profile, consent, local IANA zone and active/quiet hours. See apps/mobile/Auth.tsx. |
| state | Returns profile, programme, day, assignments, stats, battles, score estimate, history and simulated wallet, or onboarding state. |
| ticket | exercise and optional scope. Use a current opportunity key, Training or Boss. Returns a short-lived one-use ticket. |
| finish | exercise, effort, ticket and frames containing elapsed milliseconds, joint angle, alignment and visibility percentage. Counts are recomputed. |
| water, meal | 250 ml increment or personal food note with optional meal edit ID. No movement or photo award. |
| rest, quest | Rest scope Hour, Today or Medical. The only direct quest check-in is review index 7 with Good, Tired, Unwell or Pain. |
| scan, plate | Scan requires consent and base64 JPEG, returns a capture ID, items and confidence decision. Plate takes a same-day capture, meal type and up to ten corrected catalogue items in grams. |
| nutritionGoals | Private daily targets. Send integer kcal (1–10000), protein and fat (1–500 g), and carbs (1–1000 g), or clear set to true. Uses the usual day and request fields. |
| beginRaid, stopRaid | Start an eligible Sunday warm-up or stop an active attempt. Stages advance through finish. |
| subscribe, withdraw | Simulated activation in grace or full eligible available balance of at least ₹500. |
| board | rank, zero-based page, optional at timestamp and username search. Returns 20 public rows at most. |
| privacy, report | public, share, research and avatar, or public name and reason. |
| coach | question up to 400 characters. Returns a topic and source. |
| export, logout, delete | Account JSON, revoke current session, or delete with confirm equal to DELETE. |
| admin | Individual operator key. Payout changes require reviewer access. Empty object for dashboard, or payout id, next status and reason. |
| demo | Only returns a sample credential for a server explicitly started with DEMO=1. |

## Progression and companions

| Action | Parameters and result |
| --- | --- |
| state | stats includes seven skills, legacy five campaign attributes, XP and combat power. Current day includes frozen opportunities, rest history and optional raid. challenge describes Sunday availability and stages. |
| finish | The saved session receipt includes xp, record, verifiedQuest, gains, weekly preparation and assessment changes. |
| manual, practice, lesson, walk, battle | Retired. Requests cannot grant completion or rewards. |
| companion | request and frequency (Off, Milestones or Regular) and optional tone (Supportive, Balanced or Strict). Omitting tone retains the saved value. Tone changes do not send a check-in. |
| verifyWalk | Walking ticket and ordered samples of elapsed ms, interval ms, metres, step delta and estimated accuracy in metres. Never send coordinates. |
| read | request. Marks retained system alerts read. |
| checkin | request. Requires enabled messages. Selects a safe topic with local rules or optional loopback inference. The server controls message content and source. |
| board | Only published fields and optional shared levels. Private health, coaching, meals, receipts and financial information are excluded. |
| export | Includes companion preferences and retained messages. |

Weekly preparation, XP and assessment are separate. Only the monthly snapshot supplies an official rank.

The private state includes up to 16 alerts in p.signals. Each carries a key, title, detail, route, timestamp and read flag. The server generates these after accepting an action. Replaying a request does not issue another notice. See services/api/signals.ts.

The estimate and each battle include breakdown rows with name, points and max. A battle exposes progress, completion, threshold, ready and available. New receipt parts contain name and amount. The UI also reads legacy text entries. Public profiles omit all of this private state.
