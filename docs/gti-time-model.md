# GTI time model

GTI uses a fixed `UTC+06:00` offset so `00:00 GTI` aligns with nominal sunset at `18:00 UTC`. This is a mathematical reference offset, not a city timezone such as `Asia/Dhaka` and not a religious seat of authority.

## Why anchor at 18:00 UTC?

UTC's civil day begins at `00:00 UTC`. Nominal equinoctial sunset at `18:00 UTC` occurs six hours before the next `00:00 UTC`. Applying a fixed `UTC+06:00` offset to that boundary makes `18:00 UTC` correspond to `00:00 GTI`, without relying on daylight-saving or jurisdiction-specific timezone rules.

This clock offset does not shift the Hijri or Unix epochs. The Hijri epoch remains `1 Muharram 1H`, and Unix timestamps remain milliseconds since `1970-01-01T00:00:00.000Z`.

## Why not Makkah time?

Makkah's civil offset is `UTC+03:00`, so its civil day changes at `21:00 UTC`. Using nominal sunset in Makkah (`15:00 UTC`) as the zero-hour anchor would instead produce `UTC+09:00`. GTI uses the neutral `18:00 UTC` anchor to define a consistent global arithmetic reference.

Makkah solves the spatial issue of where Muslims turn to pray, not the temporal issue of a shared global clock.

## Scope

GTI is a coordination reference, not a religious ruling. It does not declare moon-sighting month starts, calculate fasting, dawn, or prayer times, or replace local authority calendars.
