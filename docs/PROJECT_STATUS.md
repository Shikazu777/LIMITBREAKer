# Development history

## Engine milestone
Implemented the TypeScript rules and pose counters in packages, transactional SQLite API in services/api and local founder console in apps/admin. Seven Node tests passed, including synthetic extra repetitions, private ranking, trial boundaries and budget reconciliation. Verification is experimental. The remaining work includes the mobile client, integration tests and physical device validation.

## Mobile milestone
Added the Expo client in apps/mobile, development sample database, model installer, Android visibility bridge fix, headless tests and screenshots. Type checking, Android prebuild and iOS, Android and web bundle exports passed after correcting Metro workspace discovery and the worklet Babel dependencies. Chromium ran through signup and local verification, onboarding, the three reference screens, privacy settings, meal correction, hydration, manual training, synthetic camera input, deletion and founder access. The sample account path also passed. No device compilation, physical camera measurements, live email or payments.

## Local integration milestone

The current checkout includes the client, Node API, founder console, shared rules, deterministic coach fallback, optional local Ollama topic selection, development fixtures and integration tests. The README contains the exact local setup. Review KNOWN_ISSUES.md before collecting any data.

On the supplied Linux computer, npm ci, npm run models, npm run check, all 11 Node tests, the web export and both native JavaScript exports succeeded. Android prebuild produced the expected model asset. A fresh-account Chromium pass included coach fallback, the local mailbox, privacy, meal correction, camera initialization with synthetic input, account deletion and admin access. There was no physical phone, Apple toolchain or live language model test. The final dependency audit found 22 moderate findings and no high or critical ones.

Next, compile a native development build against the pinned camera stack, run the device protocol in POSE_EVALUATION.md and record validity and runtime metrics. Do not activate competitive or financial benefits from unaudited client evidence. No founder decision is required to continue local development. Store release, infrastructure costs and real transactions require separate approval.
