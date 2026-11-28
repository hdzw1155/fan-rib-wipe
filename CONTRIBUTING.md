# Contributing to Fan-Rib Wipe

Thank you for your interest in contributing to **Fan-Rib Wipe**!

## Development Setup

```bash
git clone https://github.com/hdzw1155/fan-rib-wipe.git
cd fan-rib-wipe
npm install
npm test
npm run dev
```

## Guidelines

1. **Keep runtime dependencies at zero**: The core `fan-rib-wipe` bundle must remain zero-dependency vanilla TypeScript + CSS. Framework wrappers under `src/adapters/` use optional `peerDependencies` only.
2. **Preserve geometric invariants**: Any modification to `src/core/geometry.ts` must pass `npm test` across all 4 corners, both sweep directions (`cw`/`ccw`), and extreme aspect ratios (`16:9`, `21:9`, `9:16`, `1:1`).
3. **Visual consistency**: Keep CSS clip paths (`clip-path`) and blade transforms synchronized to the same `thetaDeg` sample in a single animation frame, and preserve `prefers-reduced-motion: reduce` support.
4. **Pull Requests**: Run `npm run build && npm test` locally before opening a PR. GitHub Actions CI automatically verifies type declarations, builds, tests, and package exports.
