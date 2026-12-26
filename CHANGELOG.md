# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `.gitattributes`, `CODEOWNERS`, and this changelog for baseline repository hygiene.
- `provenance: true` under `publishConfig` and an explicit `./package.json` export.

## [1.0.1] - 2026-12-26

### Fixed

- Explicit ESM `.js` extensions on internal imports and a `dist` smoke check (`npm run smoke`) wired into `prepublishOnly`.

## [1.0.0] - 2026-12-26

### Added

- Initial release: RBAC permission predicates and tenant-isolation assertions (`.`), plus a Firestore-backed rate limiter, Cloudflare Turnstile verification, and disposable/public email-domain MX guards (`./server`).
