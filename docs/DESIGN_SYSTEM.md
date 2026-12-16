# LIMITBREAK interface

Home prioritizes class, XP and the next daily quest. The circular gauge tracks the eight daily tasks and marks six of eight. Movement rows show verified best sets and self-reported distance. The clock follows the native reminder schedule. Weekly preparation and cashback link into Ledger.

The five tabs are Home, Train, Stats, Rivals and Ledger. Live capture hides the navigation until the session ends. Stats separates attributes from global assessment. Ledger separates weekly bosses from simulated value. The header opens the System drawer and profile. A short alert can be dismissed or opened. Technical controls live in Profile → Account.

## Palette

The Theme provider in `apps/mobile/theme.ts` uses the latest published assessment. An unplaced account starts with a dash and the muted default. Changing the leaderboard filter or earning a level leaves the theme unchanged. The API publishes at the 13th UTC boundary. Connected clients refresh on foreground and after the server's maintenance window.

| Class | Accent |
| --- | --- |
| E | #479B65 |
| D | #39FF88 |
| C | #00E5DF |
| B | #2979FF |
| A | #AD46FF |
| S | #FF652F |
| SS | #FF204E |
| SSS | #FFD700 |

Use #050608 for the canvas, #0B0D12 for surfaces, #252A35 for separators and #F3F4F9 for primary text. The theme derives readable text and button fills by mixing in white. Low-opacity accents mark selected states. Reserve semantic colors for small skill marks, bars and medals. The radar radius scales to the highest displayed level with a floor of ten. Numerical labels carry the same information without color.

## Components

Use Chakra Petch for titles, IBM Plex Mono for compact labels and system text for instructions. Shared primitives live in `apps/mobile/ui.tsx`. Cards normally use 14 points of padding. Buttons have at least 44 points of height. Rank tabs wrap to two rows below 408 points. Screen transitions use a short fade, with reduced motion respected. Native selections use light haptics. Keep roughly 80% of each view near black. Reserve the rank accent for focus, progress and feedback. Windows use translucent surfaces, thin corners, bracketed headings and tabular labels. The training guide uses an interactive vector front and back view. Optional avatar artwork is confined to identity controls and profiles. Financial views label simulation, amounts, balance categories and transaction status.

Review large text sizes, VoiceOver, TalkBack, haptics, motion settings and camera permission transitions on devices before release.
