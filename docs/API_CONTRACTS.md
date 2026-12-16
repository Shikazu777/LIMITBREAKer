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
