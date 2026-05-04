# AGENTS.md

## Repo at a glance
- Single-package Node.js CLI (CommonJS) to lock PipeWire microphone volume via `wpctl`.
- Real entrypoint is `src/index.js` (also exposed as bin `mic-lock` in `package.json`).
- Core loop lives in `src/mic-locker.js` (`createMicLocker`); CLI parsing is in `src/cli.js`; process execution helpers are in `src/shell.js`.

## Verified commands
- Install/link: `npm install` then `npm link` (provides local `mic-lock` command).
- Run directly: `node src/index.js --volume 70`.
- Run through npm script: `npm start -- --volume 70` (the extra `--` is required to forward CLI args).
- Help-only check (current lightweight test script): `npm run test:run`.
- Nix dev shell (if using flakes): `nix develop` (provides `nodejs_20`, `wireplumber`, `pipewire`, `jq`).

## Behavior/verification gotchas
- `--volume` is mandatory; running without it exits with argument error.
- There is no real automated test/lint/typecheck pipeline configured; only `test:run` (`--help`) exists.
- Runtime verification is system-dependent: requires Linux with PipeWire/WirePlumber and `wpctl` on `PATH`.
- Manual functional check: run with `--volume ... --interval ... [--unmute]`, then change `@DEFAULT_AUDIO_SOURCE@` volume with `wpctl`; tool should reapply within the interval.

## Editing guidance for this repo
- Keep source ASCII and existing Portuguese user-facing messaging style unless intentionally changing UX language.
- If changing CLI flags or validation, keep `usageText()` in `src/cli.js` aligned with runtime behavior.
- If changing locking behavior, prefer edits in `createMicLocker` so CLI and future non-CLI reuse stay consistent.
