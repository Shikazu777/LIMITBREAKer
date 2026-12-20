# LIMITBREAK

LIMITBREAK is an Expo fitness RPG in development. Build a personalised routine, verify movement, take on a physical challenge on Sundays and track monthly progression.

<p><img src="docs/screens/home.png" width="31%" alt="Today’s daily quest"><img src="docs/screens/rank.png" width="31%" alt="A-class monthly score"><img src="docs/screens/cashback.png" width="31%" alt="Simulated cashback"></p>

<p><img src="docs/screens/training.png" width="31%" alt="Training and camera setup"><img src="docs/screens/progression.png" width="31%" alt="Expandable attributes"><img src="docs/screens/character.png" width="31%" alt="Front and back muscle focus"></p>

<p><img src="docs/screens/rivals.png" width="31%" alt="Rival selection"><img src="docs/screens/nutrition.png" width="31%" alt="Nutrition targets"><img src="docs/screens/profile.png" width="31%" alt="Player profile"></p>

**Home** shows hourly and daily opportunities, rest and Sunday battles. **Train** counts squats, push-ups and planks. Its 84-entry library distinguishes verified movements from exercise guides. **Stats** shows seven attributes and monthly ranks. **Rivals** supports two compatible training partners, custom muscle selection and individual training histories. **Ledger** tracks simulated cashback. Open Profile to edit the assessment or the bell to set local reminders.

The [SSS Home](docs/screens/sss-home.png) and A-class examples use [illustrative test data](tests/showcase.mjs). Every player uses the same cyan interface. Medal colors distinguish the eight classes. New players are unplaced until they qualify for an assessment. Tap the class badge for the [tier guide](docs/screens/tiers.png).

Screenshots show the web client with development fixtures. Use fictional data. Foreground walking requires native GPS and motion sensors. Meal recognition needs an explicitly configured local vision model and consent. Without it, a meal can still be recorded privately without a reward.

Continue from the [plan](DEVELOPMENT_PLAN.md), [implementation status](IMPLEMENTATION_STATUS.md), [architecture](ARCHITECTURE.md) and [verification guide](TESTING.md).

## First run on macOS or Linux

Use Node 24.14 or newer in the Node 24 line, npm, curl and Git. Start in the directory where you want your project folder.

```sh
git clone https://github.com/Shikazu777/LIMITBREAKer.git "limit breaker"
cd "limit breaker"
npm ci
npm run models
npm run web
DEMO=1 npm run api
```

Open [the local demo](http://localhost:3000). It signs in to one shared sample hunter in a separate SQLite database. Try Home → Weekly Boss, switch rank classes in Stats → Full leaderboard, inspect a public profile and record a meal. Never expose demo mode publicly. The model installer verifies a pinned Google Pose Landmarker Lite artifact and copies MediaPipe's local web runtime. Training video stays on the device. A meal photograph is sent to the development API only after consent.

## Accounts and founder console

Stop the demo with Ctrl+C. In a new private browser window use the same address after starting the normal API. Keep the generated admin key private.

```sh
export ADMIN_KEY="$(openssl rand -hex 32)"
printf '%s\n' "$ADMIN_KEY"
npm run api
```

Create an account using a fictional email. Open the newest JSON file in `.dev/mail/` on the API machine and enter its single-use code within 15 minutes. This is a local development mailbox, including for password resets. Open [the founder console](http://localhost:3000/admin) and enter the admin key. The normal database starts empty. Opt into rankings under Profile → Privacy.

### Optional server settings

See [.env.example](.env.example). Setting both MAIL_FROM and RESEND_API_KEY routes verification and reset messages through Resend. Use a verified sender. Test mode always uses local files. Production mode requires the provider and disables sample accounts and legacy ADMIN_KEY access.

For individual console access, set ADMIN_ACCESS to a JSON array of objects. Give each operator a unique name, a role of `viewer` or `reviewer`, and a `digest` containing the lowercase SHA-256 hex digest of their individual random bearer key. Generate at least 32 random bytes per operator and store the resulting key privately. Viewers can inspect the dashboard. Reviewers can also change simulated payouts, which records their name in the audit log. Removing an entry and restarting the API revokes its access. No access is granted by an empty production configuration. These options still require a trusted environment. See [open checks](docs/KNOWN_ISSUES.md).

## Native development

Expo Go cannot load the native camera modules. Install Xcode for iOS or Android Studio with an emulator, SDK and JDK 17 for Android. Run the normal API from the repository root. In another terminal, after the first-run dependencies and model installation, choose one command for your target.

```sh
cd apps/mobile
npx expo run:ios --port 8090
# Or
npx expo run:android --port 8090
```

The iOS simulator uses localhost and the Android emulator uses 10.0.2.2. For a physical device on a trusted network, set HOST=0.0.0.0 on the API and EXPO_PUBLIC_API_URL to the computer's reachable API URL in the Expo shell. Prefer local HTTPS. Never embed the admin key in public client variables. Only use test data with development HTTP. After installing a development build, `npm start` at repository root runs Metro.

## Checks and scope

```sh
npm run check
npm test
```

See [test procedures](docs/TESTING.md), [project status](docs/PROJECT_STATUS.md), [known issues](docs/KNOWN_ISSUES.md), [architecture](docs/ARCHITECTURE.md), [retention](docs/DATA_RETENTION.md), [cashback simulation](docs/FINANCIAL_MODEL.md) and [roadmap](docs/ROADMAP.md). Physical device builds and exercise validation remain open. The optional local Ollama adapter selects coaching and companion check-in topics. Without a running model both use local rules.
