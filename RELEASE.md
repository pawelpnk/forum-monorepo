# Release Workflow

This repository uses a develop-to-master release workflow:

- Feature branches merge into `develop`.
- `develop` is the default branch for new pull requests.
- `master` is the production branch.
- Production releases are pull requests from `develop` to `master`.
- Releases are tagged with semantic version tags such as `v1.0.0`, `v1.1.0`, or `v2.0.0`.
- Production deploys are manual GitHub Actions runs that deploy a chosen branch, tag, or commit SHA.

## One-Time GitHub Setup

Create `develop` from `master`:

```sh
git checkout master
git pull --ff-only
git checkout -b develop
git push -u origin develop
```

In GitHub repository settings:

- Set `develop` as the default branch.
- Protect `master`.
- Protect `develop` if desired.
- Require CI checks before merging pull requests.
- Keep `master` for release PRs from `develop` only.

## Daily Feature Flow

Create feature branches from `develop`:

```sh
git checkout develop
git pull --ff-only
git checkout -b feature/example-feature
```

Open pull requests from `feature/*` into `develop`.

## Release Flow

When `develop` is ready for production, open a release pull request:

```text
base: master
compare: develop
title: Release v1.0.0
```

The pull request description should list included branches and user-visible changes.

After the release PR is merged to `master`, create and push the semantic version tag:

```sh
git checkout master
git pull --ff-only
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

Start with `v1.0.0`, then increment versions semantically:

- Patch: `v1.0.1`
- Minor: `v1.1.0`
- Major: `v2.0.0`

## Manual Production Deploy

Deploy from GitHub Actions:

1. Open Actions.
2. Select `Deploy Production`.
3. Click `Run workflow`.
4. Enter the branch, tag, or commit SHA to deploy.

Examples:

```text
master
v1.0.0
abc1234
```

For production releases, prefer deploying the release tag:

```text
v1.0.0
```

The workflow SSHes into the VPS, fetches branches and tags, checks out the requested ref, runs `bin/deploy-production`, and prints the deployed commit SHA.

## Release Checklist

- CI is green.
- Database migrations are reviewed.
- A fresh production backup exists.
- Release PR from `develop` to `master` is merged.
- Semantic version tag is created and pushed.
- GitHub Actions deploy ref is the intended tag.
- Smoke test after deploy:
  - Login and refresh/session persistence
  - Avatar upload
  - Messaging realtime
  - Notifications realtime
  - Search
  - Admin reports if relevant
