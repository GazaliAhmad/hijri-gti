# Changelog

## 1.0.0

- Stabilize the API: five functions, six constants, and the `GTIDateTime` type, with no weekday field.
- Add TypeScript declarations and expose them through package exports.
- Mark the package as side-effect-free for tree-shaking.
- Clarify that `1448-01-01` is a fixed calculation reference, not a shifted Hijri or Unix epoch.

## 0.1.4

- Set the npm package homepage to the live Global Time — Islamic PWA.

## 0.1.3

- Publish package version 0.1.3.
- Clarify the fixed UTC+06:00 GTI offset and its distinction from Dhaka and Makkah time.

## 0.1.2

- Update the package description.

## 0.1.1

- Run tests on pushes with GitHub Actions.
- Add a GitHub Actions workflow for publishing stable releases to npm with provenance.
- Add repository metadata for npm provenance.

## 0.1.0

- Initial release of the GTI tabular Hijri date and Unix-millisecond conversion library.
