# Verification

From repository root run npm ci, npm run models, npm run check, npm test and npm run web. TypeScript runs directly on Node 24. No test depends on a paid provider. Core tests create in-memory databases.

For the scripted web check start the API with a private ADMIN_KEY of at least 24 characters. The test reads its own development mailbox, creates a temporary fictional account and deletes it. Run against a new normal database with no ranked players. In a terminal with the same ADMIN_KEY exported run the following.

```sh
SIGNUP=1 BASE=http://localhost:3000 node tests/browser.mjs
```

Set CHROMIUM to your browser executable if different from /usr/bin/chromium. For a fresh DEMO=1 instance, omit SIGNUP. The sample test edits shared demo data and privacy settings. Screenshots go to .dev. Chromium uses an artificial video stream to initialize MediaPipe, so this only tests startup and absence of a visible body.

From apps/mobile, check bundle generation with the following.

```sh
npx expo prebuild --platform android --no-install
npx expo prebuild --platform ios --no-install
node ../../scripts/check-native.mjs
npx expo export --platform android --platform ios --output-dir ../../.dev/native
```

See PROJECT_STATUS.md for actual results and POSE_EVALUATION.md for unrun hardware checks.

For repeatable empty databases start separate API processes with NODE_ENV=test. Add DEMO=1 only for the sample flow. The two processes need different ports. The development mailbox still uses .dev/mail. Browser checks cover the progression tabs, lesson, companion settings, check-in, reload and opt-out. The sample flow checks the public board field allowlist. The unit suite also checks XP caps, rest and manual logs, receipt accuracy, rank colors, bounded memory, safety, cascade deletion and provider fallback. Provider tests stub the loopback response.

For visual review use widths 320, 390 and 430, including expanded attributes and leaderboard entries, Rivals, the alert drawer, weekly boss, Train and Cashback. Check that the identity, active destination and totals remain visible and that scrolling reaches every control.

Run `BASE=http://localhost:3000 node tests/themes.mjs` against a fresh sample server. The browser substitutes only the official class in intercepted state responses, checks all eight shield colors and the current tier, the four Inter weights and italic face, grouped quest corners and a 320 px weekly heading. The active destination stays cyan during filtering. This leaves the database unchanged. The fixture screenshot stays in .dev.

Run `BASE=http://localhost:3000 node tests/showcase.mjs` against the isolated demo to check the populated A-class examples and SSS Home at 390 px. It substitutes browser responses only and cancels the withdrawal confirmation. The ordinary browser workflows exercise selection persistence, the diagram, notifications and walking distance with API state.

On each physical device run Profile → Account & Subscription → Check encrypted cache. The probe writes a fresh marker to a separate encrypted file, opens it through SecureStore, compares the result and removes the file. Also cold-start offline and confirm a real saved session survives restart. Follow [the device protocol](POSE_EVALUATION.md) before making accuracy claims.
