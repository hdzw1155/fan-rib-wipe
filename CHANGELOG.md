# Changelog

All notable changes to **Fan-Rib Wipe** are documented in this file.

## [0.1.2] - 2026-11-29

### Added
- Minted official Zenodo archival DOIs (`10.5281/zenodo.24632448` concept DOI, `10.5281/zenodo.24632449` snapshot DOI).
- Added Zenodo DOI badge and persistent identifiers across `CITATION.cff`, `README.md`, and `README.zh-CN.md`.
- Added GitHub Actions CI workflow (`.github/workflows/ci.yml`), `CHANGELOG.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `SECURITY.md`.

## [0.1.1] - 2026-11-29

### Added
- Bilingual English / Simplified Chinese support (`?lang=zh` / `?lang=en` and automatic browser language detection) in the interactive playground at `https://fan-rib-wipe.pages.dev`.
- Added `README.zh-CN.md` with language switcher.

## [0.1.0] - 2026-11-29

### Added
- Initial public MIT release extracted from [WearEars](https://wearears.com).
- Core zero-dependency TypeScript + CSS transition controllers: `FanRibWipe` (manual/imperative) and `FanRibDeck` (scroll-driven sticky stage).
- Full 4-corner (`tl`, `tr`, `br`, `bl`) × 2-direction (`cw`, `ccw`) unified rotational clip geometry, perimeter arc-length speed normalization (`vw + vh`), and `-4°..95°` overscan anti-bleed buffers.
- Built-in blade presets (`lacquer-ivory`, `lacquer-ebony`, `lacquer-cobalt`, `bad-apple`, `architectural-line`) and custom SVG/DOM/image blade API.
- Thin React (`fan-rib-wipe/react`) and Vue 3 (`fan-rib-wipe/vue`) adapters.
- Geometry invariant test suite (`tests/geometry.test.mjs`) and Math X-Ray interactive playground.
