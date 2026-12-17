# hijri-gti

Dependency-free JavaScript arithmetic for the Global Time - Islamic (GTI) tabular Hijri reference date and clock.

GTI is a coordination reference, not a religious ruling. This package does not declare moon-sighting month starts, calculate fasting, dawn, or prayer times, or replace local authority calendars.

## Installation

```sh
npm install hijri-gti
```

The package is an ES module.
TypeScript declarations are included.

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

### TypeScript

```ts
import { fromUnixMs, isLeapHijri, monthDays, toUnixMs, yearDays } from 'hijri-gti';
import type { GTIDateTime } from 'hijri-gti';

const anchorMs = toUnixMs(1448, 1, 1);
const date: GTIDateTime = fromUnixMs(anchorMs);

const leap = isLeapHijri(date.year);
const daysInYear = yearDays(date.year);
const daysInMonth = monthDays(date.year, date.month);
```

## Calendar and time rules

- The arithmetic reference date `1 Muharram 1448 GTI` begins at `2026-06-16T18:00:00.000Z`, or `00:00` at the fixed `UTC+06:00` offset. It is a fixed calculation anchor, not a shifted calendar epoch. See the [detailed UTC+06:00 rationale in the repository documentation](https://github.com/GazaliAhmad/hijri-gti/blob/main/docs/gti-time-model.md).
- The Hijri epoch remains `1 Muharram 1H`; GTI does not move or redefine it. Unix timestamps remain milliseconds relative to the Unix epoch (`1970-01-01T00:00:00.000Z`).
- The GTI day changes at `18:00 UTC`. A GTI day has exactly 86,400,000 Unix milliseconds.
- Weekday names are intentionally omitted to avoid confusion when GTI and local civil calendars fall on different weekdays at the same UTC instant.
- The 30-year tabular cycle has leap years at positions 2, 5, 7, 10, 13, 16, 18, 21, 24, 26, and 29. This is a fixed arithmetic reference, not an astronomical or authority calendar.
- The supported Hijri range is `1H` through `9999H`. Dates outside that range are rejected.
- Unix time does not represent UTC leap seconds as distinct seconds. Any leap smear is an external clock-provider policy.

## API

- `fromUnixMs(unixMs)` returns `{ year, month, day, hour, minute, second, millisecond, dayIndex, formatted }`. `dayIndex` is the signed number of GTI days from the anchor.
- `toUnixMs(year, month, day, hour = 0, minute = 0, second = 0, millisecond = 0)` converts GTI components to Unix milliseconds.
- `isLeapHijri(year)`, `yearDays(year)`, and `monthDays(year, month)` provide tabular calendar information. Months are numbered `1` through `12`.
- `GTI_EPOCH_MS`, `DAY_MS`, `GTI_MIN_YEAR`, `GTI_MAX_YEAR`, `GTI_MIN_MS`, and `GTI_MAX_MS` expose the Unix-millisecond value of the fixed GTI reference date, day duration, and supported bounds. `GTI_EPOCH_MS` is an implementation anchor, not a shifted Hijri or Unix epoch.

In TypeScript, `fromUnixMs` returns the exported `GTIDateTime` interface:

| Field | Type | Description |
| --- | --- | --- |
| `year`, `month`, `day` | `number` | Hijri date components |
| `hour`, `minute`, `second`, `millisecond` | `number` | GTI clock components |
| `dayIndex` | `number` | Signed number of GTI days from the anchor |
| `formatted` | `string` | Formatted date and time, such as `1448-01-01T00:00:00.000 GTI` |

Inputs must be JavaScript integer numbers. Invalid types or non-integers throw `TypeError`; out-of-range values and invalid dates throw `RangeError`.

## Development

Run the test suite with Node.js:

```sh
npm test
```

Tests check every supported date at the GTI day boundary, selected millisecond instants, leap years, and invalid inputs. GitHub Actions also runs the tests on each push.

## License

MIT. See [LICENSE](LICENSE). For release history, see [CHANGELOG](CHANGELOG.md).