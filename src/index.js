export const GTI_EPOCH_MS = 1781632800000;
export const GTI_MIN_YEAR = 1;
export const GTI_MAX_YEAR = 9999;
export const DAY_MS = 86_400_000;

const CYCLE_DAYS = 10_631;

function assertIntegerInRange(value, min, max, name) {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new TypeError(`${name} must be an integer`);
  }
  if (value < min || value > max) {
    throw new RangeError(`${name} (${value}) must be between ${min} and ${max}`);
  }
}

function isLeapHijriUnchecked(year) {
  const mod = ((11 * year + 14) % 30 + 30) % 30;
  return mod < 11;
}

function yearDaysUnchecked(year) {
  return isLeapHijriUnchecked(year) ? 355 : 354;
}

function monthDaysUnchecked(year, month) {
  if (month === 12) return isLeapHijriUnchecked(year) ? 30 : 29;
  return month % 2 === 1 ? 30 : 29;
}

export function isLeapHijri(year) {
  assertIntegerInRange(year, GTI_MIN_YEAR, GTI_MAX_YEAR, 'year');
  return isLeapHijriUnchecked(year);
}

export function yearDays(year) {
  assertIntegerInRange(year, GTI_MIN_YEAR, GTI_MAX_YEAR, 'year');
  return yearDaysUnchecked(year);
}

export function monthDays(year, month) {
  assertIntegerInRange(year, GTI_MIN_YEAR, GTI_MAX_YEAR, 'year');
  assertIntegerInRange(month, 1, 12, 'month');
  return monthDaysUnchecked(year, month);
}

export function toUnixMs(year, month, day, hour = 0, minute = 0, second = 0, millisecond = 0) {
  assertIntegerInRange(year, GTI_MIN_YEAR, GTI_MAX_YEAR, 'year');
  assertIntegerInRange(month, 1, 12, 'month');
  assertIntegerInRange(day, 1, monthDaysUnchecked(year, month), 'day');
  assertIntegerInRange(hour, 0, 23, 'hour');
  assertIntegerInRange(minute, 0, 59, 'minute');
  assertIntegerInRange(second, 0, 59, 'second');
  assertIntegerInRange(millisecond, 0, 999, 'millisecond');

  const cycles = Math.floor((year - 1448) / 30);
  let dayIndex = cycles * CYCLE_DAYS;
  for (let candidate = 1448 + cycles * 30; candidate < year; candidate++) {
    dayIndex += yearDaysUnchecked(candidate);
  }
  for (let candidate = 1; candidate < month; candidate++) {
    dayIndex += monthDaysUnchecked(year, candidate);
  }
  dayIndex += day - 1;

  const timeOfDayMs = (((hour * 60 + minute) * 60 + second) * 1000) + millisecond;
  return GTI_EPOCH_MS + dayIndex * DAY_MS + timeOfDayMs;
}

export const GTI_MIN_MS = toUnixMs(1, 1, 1);
export const GTI_MAX_MS = toUnixMs(9999, 12, 29, 23, 59, 59, 999);

export function fromUnixMs(unixMs) {
  if (typeof unixMs !== 'number' || !Number.isInteger(unixMs)) {
    throw new TypeError('unixMs must be an integer');
  }
  if (unixMs < GTI_MIN_MS || unixMs > GTI_MAX_MS) {
    throw new RangeError(`unixMs (${unixMs}) is outside the supported GTI range`);
  }

  const elapsedMs = unixMs - GTI_EPOCH_MS;
  const dayIndex = Math.floor(elapsedMs / DAY_MS);
  const timeOfDayMs = elapsedMs - dayIndex * DAY_MS;

  const cycles = Math.floor(dayIndex / CYCLE_DAYS);
  let year = 1448 + cycles * 30;
  let remaining = dayIndex - cycles * CYCLE_DAYS;

  while (remaining >= yearDaysUnchecked(year)) {
    remaining -= yearDaysUnchecked(year);
    year++;
  }

  let month = 1;
  while (remaining >= monthDaysUnchecked(year, month)) {
    remaining -= monthDaysUnchecked(year, month);
    month++;
  }

  const pad = (value, width = 2) => String(value).padStart(width, '0');
  const day = remaining + 1;
  const hour = Math.floor(timeOfDayMs / 3_600_000);
  const minute = Math.floor((timeOfDayMs % 3_600_000) / 60_000);
  const second = Math.floor((timeOfDayMs % 60_000) / 1_000);
  const millisecond = timeOfDayMs % 1_000;

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    millisecond,
    dayIndex,
    formatted: `${pad(year, 4)}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}.${pad(millisecond, 3)} GTI`,
  };
}
