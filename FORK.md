# Uptime Kuma, HomiesHouse fork

This is [Uptime Kuma](https://github.com/louislam/uptime-kuma) 2.x with three
HomiesHouse additions. It runs `status.homieshouse.net`. Upstream's own docs
(README.md and the rest) still apply. Everything we changed is marked with a
`HomiesHouse fork` comment, so `git grep "HomiesHouse fork"` finds it.

Branches: `main` is ours. Upstream's history and tags are in it, so upstream
releases merge in normally.

## 1. The Development status

For things we track but have not made public yet. A Development entry is a
Maintenance entry with `kind = "development"`:

- Make one from Maintenance, then **+ Development** (or pick Kind:
  Development in the editor). It starts on the Manual strategy with no times,
  so it stays on until you pause or delete it. Add the monitors it covers.
- Covered monitors record status 3 heartbeats exactly like maintenance, so
  nothing alerts and the uptime math is the same as maintenance.
- Everywhere Kuma would show those monitors as Maintenance (blue), it shows
  Development in purple (`#a855f7`) instead: the dashboard list, detail page,
  heartbeat bars and their tooltips, event tables, quick stats, the public
  status page, and the `/api/badge/:id/status` and `/api/badge/:id/uptime`
  badges. Real maintenance keeps its normal blue.
- On the status page, Development monitors don't count toward the overall
  banner, the status page badge, or the maintenance notice, because they
  aren't public yet. A page with only Development monitors says
  "Under Development".
- If a monitor is covered by both a Development entry and real maintenance,
  it shows as Development.
- Status badge query options, like upstream's: `developmentLabel` and
  `developmentColor`.

One deliberate change to upstream behaviour: a time range with only
maintenance beats (no up or down) now counts as 100% uptime. Upstream reports
0% there, which made a brand new monitor in maintenance or Development show
0%. Ranges with real up/down beats are unchanged. Two upstream tests in
`test/backend-test/test-uptime-calculator.js` were updated to match.

Files:

| Area     | Files                                                                                                                                                                                                                                                                                            |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Database | `db/knex_migrations/2026-12-24-0000-hh-maintenance-kind.js` (adds `maintenance.kind`)                                                                                                                                                                                                            |
| Server   | `server/model/maintenance.js`, `server/model/monitor.js` (`getMaintenanceKind`), `server/model/status_page.js`, `server/routers/api-router.js`, `server/routers/status-page-router.js`, `server/socket-handlers/maintenance-socket-handler.js`, `server/uptime-calculator.js`                    |
| Frontend | `src/mixins/socket.js` (`$root.isDevelopment`), `src/components/{Status,Uptime,HeartbeatBar,Tooltip,PublicGroupList}.vue`, `src/pages/{DashboardHome,Details,StatusPage,EditMaintenance,ManageMaintenance}.vue`, `src/assets/{vars,app}.scss`, `src/lang/en.json`, `src/util.ts` + `src/util.js` |

## 2. Branding

The dashboard header shows the white HomiesHouse wordmark
(`public/hh-logo-white.png`) on a near-black green header (`#0c110e`, the
homieshouse.net background) in both light and dark themes.
Files: `src/layouts/Layout.vue`, `public/hh-logo-white.png`.

## 3. Staying current with upstream

`.github/workflows/hh-upstream-check.yml` runs every Monday (and by hand from
the Actions tab). It compares `main` with the newest upstream `2.x.y` release
tag:

- Up to date: nothing happens.
- Behind, clean merge, `UPSTREAM_SYNC_TOKEN` secret set: it pushes
  `upstream-sync/<version>` and opens a PR into `main`.
- Behind, with conflicts or without the token: it opens an issue with the
  conflicting files and the commands to merge by hand.

Merge upstream PRs with **Create a merge commit**, never squash or rebase.

`UPSTREAM_SYNC_TOKEN` is a fine-grained personal access token limited to this
repo with Contents, Pull requests and Workflows set to read and write. It's
needed because GitHub's built-in token can't push commits that change
`.github/workflows`, which upstream releases usually do.

Merging by hand:

```
git remote add upstream https://github.com/louislam/uptime-kuma.git   # once
git fetch upstream --tags
git checkout -b upstream-sync/2.x.y main
git merge 2.x.y
npm ci && npm run build
npx cross-env TEST_BACKEND=1 node --test test/backend-test/test-uptime-calculator.js test/backend-test/test-status-page.js test/backend-test/test-push-monitor.js
```

## 4. Our Docker image

`.github/workflows/hh-docker.yml` builds `docker/dockerfile` (target
`release`, linux/amd64) on every push to `main` and publishes it to GHCR:

- `ghcr.io/wubbity/uptime-kuma-hh:2` and `:latest`: what production pulls
- `:<version>-hh`, e.g. `2.5.13-hh`
- `:sha-<short sha>`: pin one of these to roll back

Upstream's own workflows stay in `.github/workflows` so merges don't conflict.
The ones that act on issues and PRs are disabled in the repo's Actions settings
(`close-incorrect-issue`, `duplicate-issues`, `prevent-file-change`,
`autofix`); the rest only run on `louislam/uptime-kuma` or on branches we
don't use.

## Running it locally

```
npm ci
npm run build
node server/server.js        # http://localhost:3001, data in ./data
```

Or the image: `docker build -f docker/dockerfile --target release -t uptime-kuma-hh .`
after `npm run build`.
