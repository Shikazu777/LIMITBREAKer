# Verification

From repository root run npm ci, npm run models, npm run check, npm test and npm run web. TypeScript runs directly on Node 24. No test depends on a paid provider. Core tests create in-memory databases.

Use [the Phase 2 test setup](../TESTING.md) for isolated accounts. The normal journey verifies and deletes a fictional signup using the local mailbox. Use a private ADMIN_KEY of at least 24 characters on both processes only for the optional admin check.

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

The normal and sample flows exercise quests, the rest cancellation path, nutrition, camera denial, library navigation, rival inspection and settings. Signup also creates a custom rival and checks persistence after reload. The fallback meal camera uses a synthetic stream with the vision model unset. The sample journey checks the public profile field allowlist. The Node suite includes HTTP, SQLite restart, daylight saving, payment simulation, safety, replay, stubbed inference and failure cases.

For visual review use widths 320, 390 and 430, including expanded attributes and leaderboard entries, Rivals, the alert drawer, weekly boss, Train and Cashback. Check that the identity, active destination and totals remain visible and that scrolling reaches every control.

Run `BASE=http://localhost:3000 node tests/themes.mjs` against a fresh sample server. This checks cyan navigation before placement and across all eight ranks, cyan progress and primary actions, individual medal colors, selection, Inter typography and narrow-screen layout with intercepted state responses.

Run `BASE=http://localhost:3000 node tests/showcase.mjs` against the isolated demo to check the populated A-class examples and SSS Home at 390 px. It substitutes browser responses only and cancels the withdrawal confirmation. The ordinary browser workflows exercise selection persistence, the diagram, notification settings and the web walking fallback.

On each physical device run Profile → Account & Subscription → Check encrypted cache. The probe writes a fresh marker to a separate encrypted file, opens it through SecureStore, compares the result and removes the file. Also cold-start offline and confirm a real saved session survives restart. Follow [the device protocol](POSE_EVALUATION.md) before making accuracy claims.
