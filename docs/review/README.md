# GIC-001 review evidence

These screenshots come from the isolated signed synthetic fixture build. The real catalogue stays in staging. The observation and responses are synthetic, and the renderer uses the staged GIC-001 guidance under synthetic resource titles for the test.

- [Mobile painting and expressive vocabulary, 390 px](gic-001-mobile-painting.png)
- [Desktop experiment and optional deeper exploration, 1280 px](gic-001-desktop-experiment.png)

Reproduce from a clean checkout with `npm ci`, `npx playwright install chromium`, and `npm run build`. Run `COMPASS_REVIEW_SCREENSHOTS_DIR="$PWD/docs/review" node tests/run-toolkit-browser.mjs`. The synthetic signing key and build directory are disposable. The test verifies that unsigned staged resources remain outside the default build.
