# API

## Login Guard Timings

In development, `UserRestrictions::LoginGuardService` logs a start and finish
line for each check. The finish line includes `user_id`, `request_id`,
`duration_ms`, and `result`.

To inspect local timings:

```sh
pnpm docker:logs:api | rg LoginGuardService
```

Slow or repeated lines with the same `request_id` usually mean the current
request is doing more auth/restriction work than expected.
