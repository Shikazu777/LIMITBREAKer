# Phase 2 verification

Start with Node 24. From the repository root run the following on a clean checkout.

```sh
npm ci
npm run models
npm run check
npm test
npm run web
```

Use separate terminals for each API process. Keep the vision model unset for the fallback browser test.

```sh
NODE_ENV=test PORT=3681 npm run api
NODE_ENV=test DEMO=1 PORT=3682 npm run api
```

With Chromium installed, run these in order. Restart the sample API for another clean run.

```sh
SIGNUP=1 BASE=http://127.0.0.1:3681 node tests/browser.mjs
export BASE=http://127.0.0.1:3682
node tests/themes.mjs
node tests/showcase.mjs
node tests/browser.mjs
```

The signup script uses fictional mailbox data and deletes the account. The sample journey modifies only the test fixture. The showcase substitutes browser responses for illustrations. See [native prebuild and export commands](docs/TESTING.md) and [last results](IMPLEMENTATION_STATUS.md).

## Acceptance checks still requiring equipment

1. Compile development builds on each platform. Verify model loading, camera permission denial, full-body countdown, loss of tracking, immediate stop and automatic submission. Compare sessions against [independently annotated ground truth](docs/POSE_EVALUATION.md). Synthetic traces cannot measure accuracy.
2. Walk a measured course on both phones. Compare distance, cadence and elapsed time, including denied motion or location permission, vehicle travel, indoor loss, backgrounding and a resumed session. Confirm the API receives no coordinates and credits the target once.
3. Check cold launch, encrypted cache readback, failed sync, offline queue replay, photo deletion and account switching. Test notification opt-in, denial, quiet hours, expiry, rest and midnight refresh on each OS.
4. Configure a local vision model as described in [architecture](ARCHITECTURE.md). Use consented test photos with known servings. Check missing dishes, uncertain predictions, correction, identical resubmission, portions and nutrient error. Confirm no credit for an unconfirmed scan or personal note. Review catalogue values with qualified professionals.
5. Run all Sunday stages with qualified supervision. Check denial before starting, timed recovery, interruption, partial sets, day rollover and result history. Review every demonstration for safe form and suitable regressions before wider release.
