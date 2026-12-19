# LIMITBREAK interface

Home prioritizes class, XP and the next daily quest. The circular gauge tracks server-calculated weekly readiness. The victory label requires at least 75% in both readiness and goal completion. Tap the daily quest heading for all eight activities. Movement rows show verified best sets and self-reported distance. The clock follows the native reminder schedule. Weekly preparation and cashback link into Ledger.

The five tabs are Home, Train, Stats, Rivals and Ledger. Live capture hides the navigation until the session ends. Stats separates attributes from global assessment. Ledger stacks the boss comparison above the simulated cashback balances. The header opens the System alert summary and profile. View all opens the private inbox and schedule. A short alert can be dismissed or opened. Technical controls live in Profile → Account.

## Palette

The shared HUD uses cyan #47C9FB. The eight tier shields retain class colors. A player without an official result sees an estimated score and no current shield. Changing the leaderboard filter or earning a level leaves the theme unchanged. The API publishes at the 13th UTC boundary. Connected clients refresh on foreground and after the server's maintenance window.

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

Use #050A10 for the canvas, #0E1A25 for surfaces, #29475B for separators and #F3F4F9 for primary text. Low-opacity accents mark selected states. Reserve semantic colors for small skill marks, bars and medals. The radar radius scales to the highest displayed level with a floor of ten. Numerical labels carry the same information without color.

## Components

The app bundles [Rajdhani and JetBrains Mono](FONT_LICENSES.txt) locally. Use JetBrains Mono Bold for the wordmark next to the LB mark and Rajdhani Bold for actions. Use Rajdhani SemiBold for descriptions and JetBrains Mono Medium or Bold for labels, counters, time and inputs. Each weight has its own native font alias. The founder console serves the same families from local files.

Shared components live in `apps/mobile/ui.tsx`. Corner sizes come from `radius` in `apps/mobile/theme.ts`. Use 6 points for windows, rows and controls. Glass.tsx draws the grid, light gradients and four clipped corner strokes. The master logo is assets/limitbreak.svg in the mobile app. Keep status indicators and avatar masks circular.

Cards normally use 14 points of padding. Buttons have at least 44 points of height. The eight rank filters stay in one row. Screen transitions use a short fade, with reduced motion respected. Native selections use light haptics. Keep roughly 80% of each view near black. Reserve the cyan accent for focus, progress and feedback. Windows use translucent surfaces, bracketed headings and tabular labels. The training guide uses an interactive vector front and back view. Optional avatar artwork is confined to identity controls and profiles. Financial views label simulation, amounts, balance categories and transaction status.

Review large text sizes, VoiceOver, TalkBack, haptics, motion settings and camera permission transitions on devices before release.
