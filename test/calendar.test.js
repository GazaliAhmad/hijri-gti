import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DAY_MS,
  GTI_EPOCH_MS,
  GTI_MAX_MS,
  GTI_MAX_YEAR,
  GTI_MIN_MS,
  GTI_MIN_YEAR,
  fromUnixMs,
  isLeapHijri,
  monthDays,
  toUnixMs,
  yearDays,
} from 'hijri-gti';

test('published vectors and millisecond rollovers map to the specified GTI coordinates', () => {
  const vectors = [
    [-42521608800000, '0001-01-01T00:00:00.000 GTI', -512769],
    [1781632799999, '1447-12-30T23:59:59.999 GTI', -1],
    [1781632800000, '1448-01-01T00:00:00.000 GTI', 0],
    [1781632800001, '1448-01-01T00:00:00.001 GTI', 0],
    [1781654400000, '1448-01-01T06:00:00.000 GTI', 0],
    [1812218400000, '1449-01-01T00:00:00.000 GTI', 354],
    [1873389600000, '1450-12-30T00:00:00.000 GTI', 1062],
    [263620547999999, '9999-12-29T23:59:59.999 GTI', 3030542],
  ];
  for (const [timestamp, formatted, dayIndex] of vectors) {
    const result = fromUnixMs(timestamp);
    assert.equal(result.formatted, formatted);
    assert.equal(result.dayIndex, dayIndex);
    assert.equal(toUnixMs(result.year, result.month, result.day, result.hour, result.minute, result.second, result.millisecond), timestamp);
  }
});

test('fromUnixMs returns the stable date shape without a weekday field', () => {
  const result = fromUnixMs(GTI_EPOCH_MS);
  assert.deepEqual(Object.keys(result), [
    'year',
    'month',
    'day',
    'hour',
    'minute',
    'second',
    'millisecond',
    'dayIndex',
    'formatted',
  ]);
});

test('every supported year and month boundary matches the 30-year cycle', () => {
  const leapPositions = new Set([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);
  let timestamp = -42521608800000;
  let dayIndex = -512769;

  for (let year = GTI_MIN_YEAR; year <= GTI_MAX_YEAR; year++) {
    const leap = leapPositions.has(year % 30);
    assert.equal(isLeapHijri(year), leap, `year ${year}`);
    assert.equal(yearDays(year), leap ? 355 : 354, `year ${year}`);
    for (let month = 1; month <= 12; month++) {
      const length = month === 12 ? (leap ? 30 : 29) : (month % 2 ? 30 : 29);
      assert.equal(monthDays(year, month), length, `${year}-${month}`);
      for (const day of [1, length]) {
        const expected = timestamp + (day - 1) * DAY_MS;
        const actual = fromUnixMs(expected);
        assert.deepEqual([actual.year, actual.month, actual.day, actual.dayIndex], [year, month, day, dayIndex + day - 1]);
        assert.equal(toUnixMs(year, month, day), expected);
      }
      timestamp += length * DAY_MS;
      dayIndex += length;
    }
  }
  assert.equal(timestamp - 1, GTI_MAX_MS);
});

test('every supported date round-trips at the GTI day boundary', () => {
  const leapPositions = new Set([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);
  let timestamp = GTI_MIN_MS;
  for (let year = GTI_MIN_YEAR; year <= GTI_MAX_YEAR; year++) {
    for (let month = 1; month <= 12; month++) {
      const length = month === 12 ? (leapPositions.has(year % 30) ? 30 : 29) : (month % 2 ? 30 : 29);
      for (let day = 1; day <= length; day++) {
        const result = fromUnixMs(timestamp);
        if (result.year !== year || result.month !== month || result.day !== day ||
            toUnixMs(year, month, day) !== timestamp) {
          assert.fail(`Incorrect conversion for ${year}-${month}-${day} at ${timestamp}`);
        }
        timestamp += DAY_MS;
      }
    }
  }
  assert.equal(timestamp - 1, GTI_MAX_MS);
});

test('deterministic random instants round-trip across the supported range', () => {
  let state = 0x6d2b79f5;
  const random32 = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
  const span = GTI_MAX_MS - GTI_MIN_MS + 1;
  for (let i = 0; i < 10_000; i++) {
    const timestamp = GTI_MIN_MS + ((random32() * 131072 + (random32() >>> 15)) % span);
    const { year, month, day, hour, minute, second, millisecond, dayIndex } = fromUnixMs(timestamp);
    assert.equal(toUnixMs(year, month, day, hour, minute, second, millisecond), timestamp);
    assert.equal(dayIndex, Math.floor((timestamp - GTI_EPOCH_MS) / DAY_MS));
  }
});

test('invalid inputs throw the specified errors', () => {
  for (const invalid of [NaN, Infinity, -Infinity, 1.5, '1', null, 1n]) {
    assert.throws(() => fromUnixMs(invalid), TypeError);
    assert.throws(() => isLeapHijri(invalid), TypeError);
    assert.throws(() => yearDays(invalid), TypeError);
    assert.throws(() => monthDays(1448, invalid), TypeError);
    for (let index = 0; index < 7; index++) {
      const components = [1448, 1, 1, 0, 0, 0, 0];
      components[index] = invalid;
      assert.throws(() => toUnixMs(...components), TypeError);
    }
  }
  for (const timestamp of [GTI_MIN_MS - 1, GTI_MAX_MS + 1]) {
    assert.throws(() => fromUnixMs(timestamp), RangeError);
  }
  for (const year of [0, 10000]) {
    assert.throws(() => isLeapHijri(year), RangeError);
    assert.throws(() => yearDays(year), RangeError);
    assert.throws(() => monthDays(year, 1), RangeError);
  }
  for (const components of [
    [0, 1, 1], [10000, 1, 1], [1448, 0, 1], [1448, 13, 1],
    [1448, 1, 0], [1448, 1, 31], [1448, 2, 30], [1448, 12, 30],
    [1448, 1, 1, -1], [1448, 1, 1, 24], [1448, 1, 1, 0, 60],
    [1448, 1, 1, 0, 0, 60], [1448, 1, 1, 0, 0, 0, 1000],
  ]) {
    assert.throws(() => toUnixMs(...components), RangeError);
  }
  for (const month of [0, 13]) assert.throws(() => monthDays(1448, month), RangeError);
  assert.doesNotThrow(() => toUnixMs(1450, 12, 30));
});
