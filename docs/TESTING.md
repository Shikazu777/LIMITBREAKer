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
npx expo export --platform android --platform ios --output-dir ../../.dev/native
```

See PROJECT_STATUS.md for actual results and POSE_EVALUATION.md for unrun hardware checks.
