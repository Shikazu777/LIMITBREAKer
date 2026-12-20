# LIMITBREAK interface

The app opens on a compact rank pill, weekly readiness, three daily quest rows and shortcuts to Weekly Boss and Ledger. The progress marker shows 75%. Victory requires both goal completion and readiness, and the server controls opening time. Threat labels advance from E every three weeks and stop at SSS. They describe campaign progression only.

Tap Daily quests for the complete activity log. Expand the four movement rows below the shortcuts. Best verified sets include extra reps. Walking is self-reported. The bell opens Alerts and the player icon opens Profile. Nutrition is accessible from Home, the quest log and Profile.

The default tabs are Home, Train, Stats, Rivals and Ledger. Profile and Nutrition show their own contextual tabs. Live sessions keep the text tab rail locked while a ticket is open. Finish or cancel the session to leave. Stats opens on the leaderboard with a six-axis summary and all eight skills under Attributes. Public profiles follow the player's sharing choices. The boss comparison and the simulated cashback ledger have separate pages.

## Palette

Use #0B0B0E for the canvas, #15151A for surfaces, #2B2B32 for dividers, #FAFAFC for primary text and #9B9BA4 for supporting text. Cyan #35B9F3 marks progress, actions and selection. The rank sheet uses a two-column grid with a cyan outline on the player's published class. Class colors stay on the shields. New players see an estimate until the 13th UTC assessment.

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

## Components

The app and console use locally bundled [Inter](FONT_LICENSES.txt). Use bold titles, small uppercase section labels and tabular digits. Italic text marks the companion preview. Screen margins are 17 points. Rounded grouped cards use a 12-point radius, thin dividers and 14-point default padding. Primary controls use a 10-point radius or pill shape. Shared components live in `apps/mobile/ui.tsx` and colors in `apps/mobile/theme.ts`.

The radar scales to the highest displayed level with a floor of ten and numeric labels on each axis. Figures show relative training levels. The interactive muscle guide and avatar selector live in Rivals. The readiness, cashback, meal and macro bars use live values. Recent Activity groups withdrawal stages by request while the audit ledger keeps each transfer.

Review large text sizes, VoiceOver, TalkBack, haptics, motion settings and camera permission transitions on devices before release.
