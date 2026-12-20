# LIMITBREAK interface

Home opens with the rank pill, coaching, hourly window and daily opportunities. The Sunday challenge uses a live countdown. The server controls opening time and stage advancement.

History opens the quest and verification log. Tap walking to start foreground motion and location tracking on native devices. The bell opens Alerts and the player icon opens Profile. Nutrition opens from Home or Profile.

The default tabs are Home, Train, Stats, Rivals and Ledger. Profile and Nutrition show their own contextual tabs. Live sessions keep the text tab rail locked while a ticket is open. Finish or cancel the session to leave. Stats opens on the leaderboard with a seven-axis summary and all seven skills under Attributes. Public profiles follow the player's sharing choices. The boss comparison and the simulated cashback ledger have separate pages.

## Palette

Use #0B0B0E for the canvas, #15151A for surfaces, #2B2B32 for dividers, #FAFAFC for primary text and #9B9BA4 for supporting text. Cyan #35B9F3 is the app accent for every player, including unplaced accounts. Navigation, controls, highlights and progress bars keep this color after an assessment or a leaderboard filter change. Only rank medals use the class palette. New players see an estimate until the 13th UTC assessment.

| Class | Medal color |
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

The radar scales to the highest displayed level with a floor of ten and numeric labels on each axis. Figures show relative training levels. The interactive muscle guide and rival selector live in Rivals. The readiness, cashback, meal and macro bars use live values. Recent Activity groups withdrawal stages by request while the audit ledger keeps each transfer.

Review large text sizes, VoiceOver, TalkBack, haptics, motion settings and camera permission transitions on devices before release.
