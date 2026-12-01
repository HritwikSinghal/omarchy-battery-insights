# omarchy-battery-insights (fork) -- Progress

## Current state (2026-12-02)

Re-synced with Omarchy 4.6.0.r8745.ga325477 (stock adds sleep drain, its own 24-hour
history chart, and the battery saver: charge limit + top-up once). Merged three-way with
`git merge-file` against the r8406 `Panel.qml` fetched from upstream at `522d47a` (hash
matched `stock/`). One conflict (HISTORY and battery saver at the same spot; both kept,
HISTORY first). Stock dropped `import Quickshell`, which HISTORY still needs: re-added as
a LOCAL CHANGE. Unit 40/40, stock-check matches, e2e 0 failed.

Stock's 24-hour chart reads `batteryService.usage`, but the shell gives third-party plugins
only the services allowlisted in `shell.qml` `pluginFirstPartyServiceFor` (idle, media,
nightlight, notifications, remote-session), with no exception for `clonedFrom:
omarchy.power`, so `batteryService` is null here. A LOCAL CHANGE (`refreshUsage`) reads the
service's `~/.local/state/omarchy/battery/usage.json` instead, parsed by `StockUsage.js`
(unit-tested; anything off-format is dropped). The service saves it on the hour, plug/unplug,
screen on/off and shell exit, so the current hour can lag. Unit 46/46, e2e 0 failed;
verified live after a shell restart (chart filled, `batteryService` null as expected).

Open: ask upstream to allowlist `omarchy.battery` for power-panel clones (then the live
service wins automatically). `preview.png` still shows the r8406 layout.

## Original state (2026-11-10)

Fork of `aabulkhairov/omarchy-battery-insights` at `8d27d29`, relicensed GPL-3.0-or-later
(upstream and Omarchy MIT notices in `LICENSE.MIT`). It replaces Omarchy's `omarchy.power`
bar widget: the stock battery panel (`Widget.qml` = stock `Panel.qml` + `LOCAL CHANGE`
hunks) plus a HISTORY section (battery level / usage / health behind a dropdown).

Done and on `main` (five commits after `8d27d29`), pushed to the GitHub fork. Unit tests
40/40, e2e 44/44 (`docs/TESTING.md`). An Opus bug hunt and a final review found issues
that are fixed, each with a test that failed first. The live checklist in
`docs/TESTING.md` passed on the maintainer's bar.

Installed as `~/.config/omarchy/plugins/hritwiksinghal.battery-insights`, a clone of the
GitHub fork on `main`: `omarchy plugin update hritwiksinghal.battery-insights` deploys
what is pushed. To deploy local commits before pushing:
`git -C <installed> fetch <this checkout> main && git -C <installed> merge --ff-only FETCH_HEAD`.

## Next actions

None open. Deferred minors (from the final review): the `tests/e2e/bie` header names the
notification-center harness it came from; `state()` carries e2e-only fields without a
note marking them as test hooks.
