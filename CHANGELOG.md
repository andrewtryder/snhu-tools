# Changelog

## [0.8.1](https://github.com/andrewtryder/snhu-tools/compare/v0.8.0...v0.8.1) (2026-12-21)


### Bug Fixes

* **snapshots:** checkout repo before gh pr checks in merge job ([737f72d](https://github.com/andrewtryder/snhu-tools/commit/737f72d32064da7702f8d814818c5fe4c47d1239))

## [0.8.0](https://github.com/andrewtryder/snhu-tools/compare/v0.7.0...v0.8.0) (2026-12-21)


### Features

* **snapshots:** auto-merge catalog exports after CI ([14a3df3](https://github.com/andrewtryder/snhu-tools/commit/14a3df3789d41241d5edb210c9627bb8556150aa))

## [0.7.0](https://github.com/andrewtryder/snhu-tools/compare/v0.6.7...v0.7.0) (2026-12-21)


### Features

* complete implementation plan site refresh ([#93](https://github.com/andrewtryder/snhu-tools/issues/93)) ([a026d5f](https://github.com/andrewtryder/snhu-tools/commit/a026d5f344dfcd2968da981f5a93feef9ee77e52))

## [0.6.7](https://github.com/andrewtryder/snhu-tools/compare/v0.6.6...v0.6.7) (2026-12-07)


### Bug Fixes

* **transfers:** add canonical item URL to breadcrumb JSON-LD ([37f23e4](https://github.com/andrewtryder/snhu-tools/commit/37f23e4a8b9cc9252765e5b4011a1be444ae2986))

## [0.6.6](https://github.com/andrewtryder/snhu-tools/compare/v0.6.5...v0.6.6) (2026-12-01)


### Performance Improvements

* reduce homepage payload and unnecessary prefetch traffic ([#82](https://github.com/andrewtryder/snhu-tools/issues/82)) ([29a07aa](https://github.com/andrewtryder/snhu-tools/commit/29a07aafd25eb0eb1830d9beec50db58a9e0b0e1))

## [0.6.5](https://github.com/andrewtryder/snhu-tools/compare/v0.6.4...v0.6.5) (2026-11-24)


### Bug Fixes

* **snapshots:** preserve weekly publication and expose verified freshness ([#75](https://github.com/andrewtryder/snhu-tools/issues/75)) ([49e1278](https://github.com/andrewtryder/snhu-tools/commit/49e127821c6e0b03dba9d593221bac2cc913a64b))

## [0.6.4](https://github.com/andrewtryder/snhu-tools/compare/v0.6.3...v0.6.4) (2026-11-24)


### Bug Fixes

* **deps:** update Tailwind CSS, ESLint and Vitest ([#71](https://github.com/andrewtryder/snhu-tools/issues/71)) ([20e449a](https://github.com/andrewtryder/snhu-tools/commit/20e449ad8fa290f975b0e2859b67ffd889d894f4))

## [0.6.3](https://github.com/andrewtryder/snhu-tools/compare/v0.6.2...v0.6.3) (2026-11-17)


### Bug Fixes

* **deps:** update dependencies and workflows ([#67](https://github.com/andrewtryder/snhu-tools/issues/67)) ([e4be1c3](https://github.com/andrewtryder/snhu-tools/commit/e4be1c3975c853cee616f6db1fe5d05983f97605))

## [0.6.2](https://github.com/andrewtryder/snhu-tools/compare/v0.6.1...v0.6.2) (2026-11-08)


### Bug Fixes

* **observability:** filter benign bot and client error notices in Honeybadger ([#58](https://github.com/andrewtryder/snhu-tools/issues/58)) ([3938e3e](https://github.com/andrewtryder/snhu-tools/commit/3938e3ea57b31e27c8ce65f14aebf2bb36f37629))

## [0.6.1](https://github.com/andrewtryder/snhu-tools/compare/v0.6.0...v0.6.1) (2026-11-04)


### Bug Fixes

* defer degree map resize layout ([#56](https://github.com/andrewtryder/snhu-tools/issues/56)) ([18897e5](https://github.com/andrewtryder/snhu-tools/commit/18897e5d82bb4f8c54521a7f14b3181ac065f131))

## [0.6.0](https://github.com/andrewtryder/snhu-tools/compare/v0.5.0...v0.6.0) (2026-10-25)


### Features

* **snapshots:** automate stale snapshot staging and backup cleanup in pipeline ([#50](https://github.com/andrewtryder/snhu-tools/issues/50)) ([989ad5b](https://github.com/andrewtryder/snhu-tools/commit/989ad5bedcfe0adb015aa9c11a7a4a12fc7fb3dd))

## [0.5.0](https://github.com/andrewtryder/snhu-tools/compare/v0.4.0...v0.5.0) (2026-10-18)


### Features

* **deps:** upgrade dependencies and migrate Honeybadger to v6 ([b53c1e6](https://github.com/andrewtryder/snhu-tools/commit/b53c1e651104eced6f500298524823a0ca6d17c6))

## [0.4.0](https://github.com/andrewtryder/snhu-tools/compare/v0.3.0...v0.4.0) (2026-10-09)


### Features

* serve public catalog from static snapshots ([#27](https://github.com/andrewtryder/snhu-tools/issues/27)) ([62da670](https://github.com/andrewtryder/snhu-tools/commit/62da67007d2875050735b08966724e7954502236))
* **snapshots:** implement secure weekly snapshot update PR workflow ([#33](https://github.com/andrewtryder/snhu-tools/issues/33)) ([f2e5416](https://github.com/andrewtryder/snhu-tools/commit/f2e54165e20fd7d90addaded47d68aff4948ddcc))


### Bug Fixes

* **security:** sanitize URL check in indexNow test to resolve CodeQL alert ([4a9bf68](https://github.com/andrewtryder/snhu-tools/commit/4a9bf68abead9b2ec85267aee6af42ba82c0e650))
* **snapshots:** schedule-aware freshness and quiescence validation ([#35](https://github.com/andrewtryder/snhu-tools/issues/35)) ([ab1cf08](https://github.com/andrewtryder/snhu-tools/commit/ab1cf08272442b74174f0e23eeabc0f88d634db9))
* **snapshots:** validate weekly sync provenance and quiescence ([#34](https://github.com/andrewtryder/snhu-tools/issues/34)) ([7185f5d](https://github.com/andrewtryder/snhu-tools/commit/7185f5d523578f4e9e25c14caf803dbd678f7900))
* **workflow:** skip redundant build checks on no-change and isolate test env ([#36](https://github.com/andrewtryder/snhu-tools/issues/36)) ([590cfb0](https://github.com/andrewtryder/snhu-tools/commit/590cfb0e70c8b0ab8169207946b30737687afb9d))


### Performance Improvements

* reduce Neon compute wakeups ([#20](https://github.com/andrewtryder/snhu-tools/issues/20)) ([1b304ad](https://github.com/andrewtryder/snhu-tools/commit/1b304ad62e7583e033597678d634cc3beecb310e))

## [0.3.0](https://github.com/andrewtryder/snhu-tools/compare/v0.2.0...v0.3.0) (2026-09-14)


### Features

* **analytics:** enable Vercel Speed Insights ([f04a817](https://github.com/andrewtryder/snhu-tools/commit/f04a8170aa7c87e136e1e173388e0a774a7a3ecb))


### Performance Improvements

* **cache:** convert public read-heavy pages to static and ISR routes ([#7](https://github.com/andrewtryder/snhu-tools/issues/7)) ([0858072](https://github.com/andrewtryder/snhu-tools/commit/085807292803e87bd7d5f789b9e3063407ab7a3e))
* remove unnecessary site-wide proxy ([e4c8cb4](https://github.com/andrewtryder/snhu-tools/commit/e4c8cb46ba30ddaaaa2e5061cfc96e0e4f4c981d))

## [0.2.0](https://github.com/andrewtryder/snhu-tools/compare/v0.1.0...v0.2.0) (2026-09-03)


### Features

* **seo:** add Google site verification to root metadata ([e63bedb](https://github.com/andrewtryder/snhu-tools/commit/e63bedb44e1c9ff909208a2cc4f205353c810170))
* **seo:** support prefixed and raw Google site verification tokens ([d7f96b0](https://github.com/andrewtryder/snhu-tools/commit/d7f96b0e956b863efbda62df9589699acb72ae15))
