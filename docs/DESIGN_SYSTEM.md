# LIMITBREAK interface

Home leads with standing, level, a relative radar chart, eight labeled values, daily credit, weekly preparation and the quest clock. The level and attribute rows open Progression. The badge opens Rankings. Training, Story, Rankings and Profile stay pinned next to Home. Detail routes remember their parent and support native Android Back.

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

Use #08090D for the canvas, #111319 for surfaces, #2B2E39 for separators and #F3F4F9 for primary text. The theme derives readable text and button fills by mixing in white. Low-opacity accents mark selected states. Reserve semantic colors for small skill marks, bars and medals. The radar radius scales to the highest displayed level with a floor of ten. Numerical labels carry the same information without color.

## Components

Use Chakra Petch for titles, IBM Plex Mono for compact labels and system text for instructions. Shared primitives live in `apps/mobile/ui.tsx`. Cards normally use 14 points of padding. Buttons have at least 44 points of height. Rank tabs wrap to two rows below 408 points. Screen transitions use a short fade, with reduced motion respected. Native selections use light haptics. Character Path and Story keep portraits beside their text. Optional avatar artwork is confined to identity controls and profiles. Financial views label simulation, amounts, balance categories and transaction status.

Review large text sizes, VoiceOver, TalkBack, haptics, motion settings and camera permission transitions on devices before release.
