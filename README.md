# hijri-gti

Dependency-free JavaScript arithmetic for the Global Time - Islamic (GTI) tabular Hijri reference date and clock.

GTI is a coordination reference, not a religious ruling. This package does not declare moon-sighting month starts, calculate fasting, dawn, or prayer times, or replace local authority calendars.

## Installation

```sh
npm install hijri-gti
```

The package is an ES module.

## Usage

```js
import { fromUnixMs, toUnixMs, isLeapHijri, monthDays } from 'hijri-gti';

const anchor = toUnixMs(1448, 1, 1);
// 1781632800000

const date = fromUnixMs(anchor);
// {
//   year: 1448, month: 1, day: 1,
//   hour: 0, minute: 0, second: 0, millisecond: 0,
//   dayIndex: 0, formatted: '1448-01-01T00:00:00.000 GTI'
// }

isLeapHijri(1450); // true
monthDays(1450, 12); // 30
```

## Calendar and time rules

- The reference date `1 Muharram 1448 GTI` begins at `2026-06-16T18:00:00.000Z`, or `00:00` at the fixed `UTC+06:00` offset (`UTC + 6h` to align `00:00 GTI` with nominal `18:00 UTC` sunset, not `Asia/Dhaka`).
- The GTI day changes at `18:00 UTC`. A GTI day has exactly 86,400,000 Unix milliseconds.
- The 30-year tabular cycle has leap years at positions 2, 5, 7, 10, 13, 16, 18, 21, 24, 26, and 29. This is a fixed arithmetic reference, not an astronomical or authority calendar.
- The supported Hijri range is `1H` through `9999H`. Dates outside that range are rejected.
- Unix time does not represent UTC leap seconds as distinct seconds. Any leap smear is an external clock-provider policy.

### Why `UTC+06:00` (and not Dhaka or Makkah time)?

`UTC+06:00` is the arithmetic result of anchoring a global clock to **nominal sunset (`18:00 UTC`)** rather than civil midnight (`00:00 UTC`). It is not a city timezone (such as `Asia/Dhaka`) and does not represent a religious seat of authority:

1. **Sunset-anchored day boundary (`UTC + 6h`):** Standard UTC begins its day at civil midnight (`00:00 UTC`), which is 6 hours after nominal equinoctial sunset (`18:00 UTC`). For this reference model, shifting the epoch 6 hours ahead of UTC places `00:00 GTI` at `18:00 UTC`—meaning `00:00` on the GTI clock represents nominal sunset at the prime meridian (`0°`), not midnight in Dhaka.
2. **Why not Makkah (`UTC+03:00`):** Makkah's civil offset (`UTC+03:00`) would advance the date at Makkah civil midnight (`21:00 UTC`), while using Makkah's nominal sunset (`15:00 UTC`) as the zero-hour anchor would produce a `UTC+09:00` offset (Tokyo civil time). Anchoring `00:00 GTI` to `18:00 UTC` (`UTC+06:00`) keeps the clock directly derived from UTC while placing the global date rollover in the evening across the Middle East (`21:00` Makkah), Europe (`18:00` London), and Africa.
3. **Neutrality across jurisdictions:** A fixed mathematical offset (`UTC+06:00` with no DST) avoids coupling a universal coordination timestamp to any country's civil timezone rules or local moon-sighting authority.

## API

- `fromUnixMs(unixMs)` returns `{ year, month, day, hour, minute, second, millisecond, dayIndex, formatted }`. `dayIndex` is the signed number of GTI days from the anchor.
- `toUnixMs(year, month, day, hour = 0, minute = 0, second = 0, millisecond = 0)` converts GTI components to Unix milliseconds.
- `isLeapHijri(year)`, `yearDays(year)`, and `monthDays(year, month)` provide tabular calendar information. Months are numbered `1` through `12`.
- `GTI_EPOCH_MS`, `DAY_MS`, `GTI_MIN_YEAR`, `GTI_MAX_YEAR`, `GTI_MIN_MS`, and `GTI_MAX_MS` expose the anchor, day duration, and supported bounds.

Inputs must be JavaScript integer numbers. Invalid types or non-integers throw `TypeError`; out-of-range values and invalid dates throw `RangeError`.

## Development

Run the test suite with Node.js:

```sh
npm test
```

Tests check every supported date at the GTI day boundary, selected millisecond instants, leap years, and invalid inputs. GitHub Actions also runs the tests on each push.

## License

MIT. See [LICENSE](LICENSE). For release history, see [CHANGELOG](CHANGELOG.md).