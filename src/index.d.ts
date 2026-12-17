export interface GTIDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  millisecond: number;
  dayIndex: number;
  formatted: string;
}

/** Unix-millisecond value of 1448-01-01T00:00:00.000 GTI. This is a reference point, not a shifted Hijri or Unix epoch. */
export declare const GTI_EPOCH_MS: number;
export declare const GTI_MIN_YEAR: number;
export declare const GTI_MAX_YEAR: number;
export declare const DAY_MS: number;
export declare const GTI_MIN_MS: number;
export declare const GTI_MAX_MS: number;

export declare function isLeapHijri(year: number): boolean;
export declare function yearDays(year: number): number;
export declare function monthDays(year: number, month: number): number;

export declare function toUnixMs(
  year: number,
  month: number,
  day: number,
  hour?: number,
  minute?: number,
  second?: number,
  millisecond?: number,
): number;

export declare function fromUnixMs(unixMs: number): GTIDateTime;
