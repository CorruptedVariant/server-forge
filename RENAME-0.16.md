# HAMR 0.16.0: the full rename (internal names)

0.15.0 renamed everything people see, but kept the internal names so an update moves nothing. 0.16.0 switches those
too. **0.15.0 is the bridge:** it already understands every new name below (`src/platform/names.ts`), so a system can
go 0.15 → 0.16 (or back) without losing data, servers or its place among other panels.

## What 0.15.0 already does for this

- Data folder / desktop profile: uses `%APPDATA%\HAMR` (Linux `~/.config/HAMR`) if it holds `data`, else the old one.
- HAMR Mods settings: uses `%APPDATA%\HAMR Mods` if it holds `settings.json`, else `Tavern Client Mod Manager`.
- Linux state folder: `~/.local/state/hamr` if it exists, else `server-forge`.
- Shared "folders used by other panels" list: reads `%LOCALAPPDATA%\HAMR` and `…\Tavern Host` (Linux `hamr` and
  `server-forge` state folders); other panels' data folders under every name.
- Server runners: re-attaches to `HAMR Runner.exe` / `hamr-runner` as well as `Tavern Host Runner.exe` /
  `server-forge-runner`, so game servers keep running through the update either way.
- Docker: uses `/srv/hamr/data` if `/srv/hamr` exists, else `/srv/server-forge/data`.
- In-app updates (panel and HAMR Mods) pass `/D=<current install folder>` to the installer, so an installer with a new
  app ID still installs over the existing copy instead of beside it.
- Release assets: the updaters accept `HAMR-*` and `HAMR-Mods-*` names.

## What 0.16.0 has to do

1. **App IDs and package names** (`package.json`, `companion/builder.json`): new `appId`s, `name` `hamr` / `hamr-mods`,
   Linux `executableName` `hamr` / `hamr-mods`. Debian/RPM: add fpm `--replaces/--conflicts/--provides` for the old
   package names (`tavern-host`, `tavern-client-mod-manager`), so the package manager swaps them instead of installing both.
2. **Windows installer** (`desktop/installer.nsh` via `tools/make-installer-nsh.mjs`): in `customInit`, if the old app
   ID's uninstall entry exists, remove that entry and the old shortcuts (the files are replaced in place thanks to
   `/D`). Never stop game-server runners. Do the same for HAMR Mods.
3. **AppUserModelId** `TavernHost` → `HAMR` (taskbar pins need re-pinning: say so in the notes).
4. **Data move:** on first start, move `Tavern Host\data` → `HAMR\data` (Linux `Server Forge` → `HAMR`), and the HAMR
   Mods folder, **only when no game server is running** (runners write logs there); otherwise keep using the old
   folder and try again on the next start. Keep the legacy lookups after the move.
5. **Runner name:** `RUNNER_EXE` → `HAMR Runner.exe` / `hamr-runner` (adoption already accepts both).
6. **Linux:** slug `hamr` / `hamr-mods` (AppImage home install, `.desktop`, icons); remove the old menu entry and
   home install after the new one runs; state folder → `hamr`.
7. **Shared registry:** write `%LOCALAPPDATA%\HAMR\panel-folders.json` (keep reading the old one).
8. **Firewall:** rule `HAMR (remote access)`; delete `Tavern Host (remote access)` when making it.
9. **Docker/TrueNAS:** image `hamr`, `/srv/hamr`, `/opt/hamr`, `HAMR_STATE_DIR` (fall back to `SF_STATE_DIR`).
   TrueNAS needs its storage mount changed to `/srv/hamr`: update `tools/tns-deploy.ps1` and the compose templates.
10. **Browser storage:** `th-*` localStorage keys → `hamr-*`, reading the old key once.
11. **GitHub:** optionally rename the repos (GitHub redirects old URLs); update `REPO` constants if so.
12. **Don't remove** the old-code support (`src/legacy.ts`) before 2027-04-03.

Test plan: update a real 0.15.0 install on Windows (installed + with a running game server), a `.deb` and an AppImage
install, and the TrueNAS container; confirm one entry in Apps & features, servers still running and adopted, and the
data in the new folder.
