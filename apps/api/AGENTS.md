# Project testing guidelines

## Backend / RSpec

- Do not run Ruby commands directly on host.
- Run backend tests through Docker/pnpm:
  - `pnpm api:rspec`
  - `pnpm api:rubocop`

## Request specs style

- Use FactoryBot factories instead of manual `Model.create!`.
- Put test data in `let` blocks.
- Do not use `let!` unless absolutely necessary.
- Keep request/action helpers as methods, for example:
  - `sign_in`
  - `sign_up`
  - `refresh`
  - `sign_out`
- Do not create tiny expectation helper methods for simple assertions.
- Keep assertions visible inside `it` blocks.
- If an example gets too long, prefer:
  - splitting it into multiple `it` examples
  - adding a `context`
- Use `response_json` from `JsonHelper`; do not define local `parsed_response`.

## Auth specs

- Use real auth flow when testing sessions:
  - sign in through `POST /sign_in`
  - refresh through `POST /refresh`
  - sign out through `DELETE /sign_out`
- Do not manually set encrypted cookies in request specs.
- Use `user_session` factory only for edge cases, such as revoked sessions.
- Do not expose or assert exact refresh token values.
- Assert that `refresh_token` is not present in JSON responses.

## General rules

- Do not weaken assertions just to satisfy RuboCop.
- Do not change production code when asked to fix tests, unless the test reveals a real production bug.
- Preserve existing test style and naming.
- After changes, run the relevant specs and RuboCop through project scripts.

## RSpec setup

- Do NOT add `require 'rails_helper'` in spec files.
- Test environment is already configured globally.
