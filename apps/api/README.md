# API

## Login Guard Timings

In development, or when `RESTRICTION_GUARD_DEBUG=true`,
`UserRestrictions::LoginGuardService` logs start/finish lines for each check.
It also logs active login-ban lookup timings with `user_id`, `request_id`,
cache state, total/cache/DB duration, and per-request call count.

`UserRestrictions::RequestCache` logs active-restriction cache hits and misses
with the bucket key and restriction kind. When the login-ban DB lookup exceeds
100ms, the guard logs the generated SQL and `EXPLAIN`.

To inspect local timings:

```sh
pnpm docker:logs:api | rg LoginGuardService
```

Slow or repeated lines with the same `request_id` usually mean the current
request is doing more auth/restriction work than expected.
