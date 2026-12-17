# Changelog

## HAMR 0.17.0-beta.1

Admin Core chat relay support, security fixes, reliability improvements, HAMR Mods redesign, and the full internal rename.

- **Security:**
  - Restricted linked-panel headers (`x-hamr-panel-id`, `x-hamr-user`) to node-link API keys (or keys with `panel.settings`), preventing low-privilege API keys from reading team activity/linked panels or spoofing caller names.
  - Blocked UNC network paths in HAMR Mods' Achilles folder opener (`achilles-open-folder`) to prevent accidental SMB/NTLM leaks.
  - Updated `SECURITY.md` for HAMR and the current repository.
- **Updater reliability:** both HAMR and HAMR Mods now show live download speed, warn when GitHub is throttling, time out if a download stalls for 45 seconds, and include a **Cancel** button. Fixed **"Update from a file…"** falsely warning that `HAMR-Setup-*.exe` installers weren't recognized.
- **Log protection & spam warnings:** the server runner now collapses repeated identical lines (even with changing timestamps) and rolls `server.log` over at 50 MB so add-on error spam can't fill the disk. Heavy repeat spam raises a health warning on the server page.
- **Bedrock reliability:**
  - Hung watchdog shutdowns (`"Stopping server..."` stuck for >90 s) are now force-stopped and handled as a crash (with diagnosis and auto-restart if enabled).
  - After Bedrock reports started, HAMR verifies the NetherNet TCP port is actually listening and raises a health error if it isn't.
- **Minecraft Java installs:** resolved `"latest"` cleanly for Vanilla and Paper (with fallback if Paper hasn't published a build for the newest Minecraft version yet) and sent a proper HAMR User-Agent to PaperMC Fill v3.
- **TrueNAS / container cleanup:** `moveToTrash` now deletes directly in container mode instead of accumulating unemptied Trash files.
- **Admin Core chat relay:** HAMR now reads Admin Core's new `[ACCHAT]` chat lines as well as the old `[THCHAT]` ones, so in-game chat keeps reaching the Chat tab and Discord after Admin Core's rename. If HAMR's own chat relay and Admin Core both report the same message, it's only shown once.
- **Silenced `where.exe` stderr noise** in `panel.err.log` on systems without Claude/Codex CLI installed.
- **HAMR Mods redesign:** matched HAMR's layout and VAYTA theme presets (Neon blue, Orange, Graphite + colour wheel) in both Classic and Neon UI, with a compact top bar and updated `hamrmods://` placeholder.
- **Full internal rename (`0.16.0`):** switched app IDs (`com.corruptedvariant.hamr`, `com.corruptedvariant.hamr-mods`), `AppUserModelId` (`HAMR` / `HAMRMods`, taskbar pins may need re-pinning), runner name (`HAMR Runner.exe` / `hamr-runner`), Windows firewall rule (`HAMR (remote access)`), Linux slugs (`hamr` / `hamr-mods`) with deb/rpm package replacement metadata, the Docker image title (its internal paths stay `/srv/server-forge` so existing containers and TrueNAS apps keep their data), installer cleanup of old `com.gameserverpanel.app` uninstall entries/shortcuts, and automatic data-folder migration to `HAMR\data` on first start when no game servers are running.

## HAMR 0.16.0-beta.1

Working together: see who else is on your systems and what they're doing, and open any server's files in Explorer.

- **Team (top bar, next to the colour button):** everyone using your systems right now: people on this panel, and people on other HAMR panels linked to the same systems (for example friends who also manage your nodes). For each person it shows their name, their panel (PC name) and the server and tab they have open (click it to go there). A number shows how many others are on. Below that, **Recently** lists what people did across your systems.
- **"Who's here" on servers:** a server shows a chip next to its name when someone else has it open, with the tab they're on (for example "👥 bob (Files)").
- **Live notices:** when someone else changes something (starts a server, edits a file, makes a backup…), a short message says who did it and from which panel.
- **Clear names in the activity log:** on a node, actions from a linked panel are logged with the person and their panel ("bob (BOBS-PC)") instead of only the link key's name.
- **Which panels manage which systems:** Systems shows, for each linked system, which other panels also manage it and who used them recently. A system used as a node lists the panels linked to it (Use this system as a node).
- **Open in Explorer for every server:** the Files tab's **Open in Explorer** now works for servers on other systems too. Windows Explorer opens their files as a network folder through this panel, so you can copy, open, rename and delete them as usual, with your normal permissions. Works on the PC the panel runs on. Windows limits single downloads this way to 50 MB.
- **Download a backup to your PC:** each backup in a server's Backups tab now has **Download**, also for servers on other systems. (Keeping copies of a node's backups on this panel's system, and moving a server to this system, were already there: Backups → Copy to this system now, and ⇄ Move.)
- **Game update progress:** while a server updates, its page shows which version it's updating to, every step (Warn & stop, Backup, Install, Start again) with a tick and the time each took, the overall percent, when it started, how long it has run and roughly how long is left. Time left comes from how long this server's last update took (the first update shows a rough guess). During the countdown it shows when the server will stop. The server list shows the current step, percent and time left too. "Start again" now waits until the server is actually ready for players. Afterwards a note says it finished (and how long it took), failed (with the reason) or was cancelled.
- **Version in the top left again**, next to the HAMR name.
- **Fix:** on Fleet, system cards could overlap when several systems didn't fit side by side. They now wrap onto a second row, and long server names are shortened.
- **Fix:** Open in Explorer on a server on another system did nothing.

## HAMR Mods 0.8.0

SF Mod Manager is now HAMR Mods.

- **New name: HAMR Mods**, the player app for HAMR (Server Forge is now HAMR, Hosting And Mod Relay). Your games, profiles, servers and mods are kept, and it updates the same way.
- **New look:** the same layout and colours as HAMR: Neon blue (the default), Orange or Graphite, plus any colour from the wheel, in Classic or Neon UI. New icon: HAMR's twin server racks with a download badge.
- **New mod links:** links shared by a server now start with `hamrmods://`. Your saved `thmods://` links are converted automatically, and old links keep working until April 3, 2027.
- **Updates now follow the Beta channel:** until 1.0.0, HAMR Mods offers every new Beta as soon as it's out, not only full versions.

## HAMR 0.15.0

Server Forge is now HAMR, with a new layout, new colours and a live logo.

- **New name: HAMR** (Hosting And Mod Relay), and the player app **SF Mod Manager is now HAMR Mods**. Your servers, worlds, accounts, settings, mods, backups and linked systems are kept, and updates arrive the same way. A one-time notice explains the change.
- **New logo:** two linked server racks. Their 12 status lights show your first 12 servers in sidebar order: green running, amber starting or stopping, blue installing, red crashed, dark stopped. New app icons for HAMR and HAMR Mods.
- **New layout:** a command bar with Fleet, Systems, Backups, Assistant, Updates and Accounts, a Find box (Ctrl+K) and rings for servers up and players online. A **Fleet** home shows every system with its CPU, RAM and servers. Servers sit on branch lines under each system in the sidebar. A side panel shows **Needs you** (crashes, offline systems, warnings, updates) or **Live** (players, chat and events for the open server); you can hide it or pop it out into its own window. Server pages have the status next to the name, actions on the right, and a Right now card and Quick console on Overview.
- **"Show me around":** a short guided tour of where everything is now and why the name changed. It's offered on the rename notice and the What's new screen, and you can take it again any time from the account menu (top right).
- **Colours:** the same three as VAYTA: **Neon blue** (the default), **Orange** and **Graphite** (violet to cyan), plus any colour from the wheel. Classic and Neon both get the new layout.
- **Updates now follow the Beta channel:** until 1.0.0, HAMR offers every new Beta as soon as it's out (versions like 0.16.0-beta.1), not only full versions. Nothing to set: every copy before 1.0.0 is on Beta.
- **New link codes:** node codes, API keys and mod links now start with `hamrnode://`, `hamr_` and `hamrmods://`, and the AI connector's tools are `hamr_*`. The old ones (`thnode://`, `th_`, `thmods://`, `sf_*`) keep working until **April 3, 2027**.
  - **Node links renew themselves:** once both the main panel and a linked system run HAMR, the main panel swaps that link for a HAMR code by itself, with nothing to copy or press.
  - After each update until then, HAMR lists any old codes it can't replace by itself (also under Needs you): linked systems still on Server Forge, API keys (**Replace** makes a new key with the same name and permissions) and players on the old SF Mod Manager.
  - HAMR Mods converts saved mod links by itself. Players on the old SF Mod Manager are listed per server so you can ask them to update.
  - A main panel on Server Forge can't read the new `hamrnode://` codes: update the main panel first.

## Server Forge 0.14.1

Player helper replies can be shown to everyone.

- **Player helper: who sees replies.** Show replies in game only to the player who asked (as before), or to everyone in the game and on Discord, including answers to questions asked on Discord. Confirmation codes, staff command results and answers that used staff-only documents are never shown to everyone: in the game only the person who asked sees them, and if they asked on Discord they're posted in the Discord channel.
- **Fix:** those private replies to someone in the game were also saved in the chat history, so a Discord chat relay could copy them to Discord. They now stay in the game (and in the helper's own log).
- **Fix:** curly quotes, long dashes and "…" in helper replies could show up garbled in Minecraft chat.

## Server Forge 0.14.0

AI helpers, master panel backups, and better Bedrock add-on management.

- **AI features (off by default, Settings → AI).** Sign in with Claude or ChatGPT and use the **SF Assistant**: chat sessions that can work on a chosen server, with Clear context, Stop and 5-hour/weekly usage caps. An **MCP connector** at `/mcp` gives other AI apps Server Forge's tools, using the caller's own API key and permissions.
- **Player helper (Bedrock).** Players put a trigger word in chat to ask an AI about your server. Replies are sent privately. It has no tools of its own: console commands are checked against fixed rules, staff are checked live (Xbox ID, staff tag, operator), and staff commands need a one-time confirmation code.
  - **Personality and replies:** give your helper its own personality (Friendly, Sassy, Pirate and Formal starters), choose what it does when a player is rude (stay polite, shut it down, don't answer, or roast them back, with optional swearing), and add your own reply rules and reply length. It can also be told which add-ons are switched on. These settings change how it talks, never what it may share or do, and some limits always apply.
  - **Knowledge:** a document library for the helper, with public and staff-only documents, editing, uploads of .md/.txt files, and a warning when a document is longer than the helper reads.
- **Master panel backups.** For servers on linked systems, the Backups tab can keep copies on the main panel's system: back up now or automatically every few hours while the server runs, keep the newest copies, download them, or send one back to the server to restore it. Works for every game that supports backups. Linked systems need 0.14.0 too.
- **Bedrock add-ons: several builds side by side.** Keep several builds of one add-on (same pack ID) installed. Only the one the world loads shows as on, and switching another one on loads that build instead. Uploading a build replaces the one that's on, whether it's an upgrade or a downgrade. A replaced beta/alpha build (version numbers like 202.200.203) is kept switched off so you can go back to it, while a replaced release is overwritten.
- **Fix:** with several copies of one add-on installed, switching one off switched them all off, and Remove could delete a different copy's folder. Each copy is now handled on its own, and the warning says which copy loads.
- **Appearance:** "Basic UI" is now **Classic UI** and "Fancy UI" is now **Neon UI** (your choice carries over). In Neon UI, the selected server and tabs get a light wave that sweeps back and forth instead of the running light.

## Server Forge 0.13.2

Bedrock network setup and more reliable linked system status.

- **Bedrock public IPv4:** Server Forge checks every five minutes and updates existing `server-udp-ports` mappings that use the previous public IPv4. Running servers get an alert to restart and apply the change.
- **Bedrock port forwarding:** The guide shows the main NetherNet port, configured gameplay UDP rules, and `server.properties` settings. It includes the TrueNAS setup that worked for ASN Converter Test and explains how to check from outside the network.
- **Linked systems:** Brief live connection drops no longer immediately mark systems offline. Server Forge retries, checks whether the node still answers, and refreshes server status on reconnect.

## Server Forge 0.13.1

Adds BeamMP servers: multiplayer for BeamNG.drive.

- **BeamMP (BeamNG.drive).** Create or import a BeamMP server on Windows or Linux (including Docker/TrueNAS). Server Forge downloads BeamMP-Server from BeamMP's GitHub releases and sets the name, description, port, player and car limits, map, tags, guests and public/private listing from Settings. BeamMP needs a free AuthKey from keymaster.beammp.com (sign in with Discord), even for private servers.
- **Console and players.** Console commands (`status`, `list`, `say`, `kick`...), the player list, kick from the Players tab, countdown messages and clean stops.
- **Mods tab.** Drop car and map mod .zip files (players download them when they join), BeamMP Lua server plugins, or plugin packages with a Resources folder. Switch them on and off, remove them, or browse the BeamNG mod site and BeamMP forum from the tab. Map mods show the path to use for the map setting.
- **Updates.** New BeamMP-Server versions are checked every 30 minutes and can be installed automatically.
- **Port forwarding** shows that BeamMP needs its port forwarded for both TCP and UDP.
- **Fix:** the New Server form showed Valheim's port (2456) for Palworld, Project Zomboid, 7 Days to Die and other games. It now shows each game's own default port, and the name and folder hints match the game you pick.
- **Fix:** the Overview no longer shows a "Crossplay" line for games that don't have that setting.

## Server Forge 0.13.0

Archive servers you no longer use, and more reliable server moves.

- **Archive servers:** a server's Settings tab has a new **Archive server** button. An archived server keeps its files and backups but is hidden from the server list, in a closed "Archived" section at the bottom of each system. It can't be started (not even by scheduled tasks or crash auto-restart), and automatic game updates, addon updates and scheduled tasks skip it. Unarchive it from the banner on its page or from Settings.
- **Move:** when you keep the old copy after moving a server, a new **Archive it** option (on by default) archives the old copy for you.
- **Move fixes:** large server moves no longer get cut off by the request time limit, a cancelled move stops its packing straight away, and a failed move now shows the real error instead of a generic tar message.

## Server Forge 0.12.1

Fixes the panel window saying "Please log in" on the Files, Settings and Addons tabs.

### Fixes
- The panel window no longer gets signed out when something else logs in many times (for example a script or bot). Server Forge keeps 20 logins per account and used to drop the oldest, even one still in use. It now drops the ones that haven't been used for the longest time.
- If the desktop window's login is signed out anyway, the window logs itself back in and retries, instead of showing "Please log in" on every tab.

## SF Mod Manager 0.7.1

Security update for shared mod links.

**Fixed**
- Verify the server's pinned TLS certificate before sending the share-link token or requesting mod files. A server presenting the wrong certificate is refused before it receives the request.

**Changed**
- Updated GitHub links to CorruptedVariant.

Windows and Linux packages are included. Existing installations receive this normal update through the same updater; the app remains labelled Beta.

## Server Forge 0.12.0

Move game servers between systems, stronger network security, and a downloadable Docker package.

**New**
- **Move servers between systems:** use the Move button to send a server to this system or a connected node. SF saves and stops running servers first, transfers server files, worlds, mods, settings, ports, scheduled tasks and backups, and reinstalls game software when crossing Windows/Linux. Keep the old copy if you want; otherwise it goes to that system's Recycle Bin/Trash after a successful transfer.
- **Docker download for Linux x86-64 / TrueNAS (experimental):** includes a built versioned image, Dockerfile, compiled application, Compose files and setup/update instructions. Load the image locally; no Docker Hub account is needed. The container has a standalone HTTPS web UI and can link to a master panel. Builds check startup, owner setup, private data/key permissions and graceful shutdown.

**Security fixes**
- Check a node's pinned TLS certificate before sending its access key. SF Mod Manager's matching share-token fix is released separately as 0.7.1.
- Validate incoming move identifiers, settings and destinations; cancellation only removes the move's own files. Reject external, cyclic or unresolvable symbolic links, including Linux case-sensitive and link-chain escapes.
- Restrict Linux data-directory access and newly written credential files; hide system paths/version details before login.
- Restrict move progress and server-removal notifications to authorized accounts. Add account-wide remote login throttling and clean up expired failure records.

**Changed**
- Updated GitHub links to CorruptedVariant.

**Good to know**
- Update the master and every participating node before moving servers.
- A disposable Minecraft server passed Windows to TrueNAS and back, including starting on both systems and identical backup checksums. Live modded Valheim/Palworld and very large moves have not been verified.
- Docker remains experimental, especially Wine game servers and Workshop downloads requiring a real Steam login. It is a downloadable package, not a TrueNAS catalog or Docker Hub listing.

## Server Forge 0.11.0

Server Forge can now run on a TrueNAS (or any Docker) system, adds Hytale, and shows each system's CPU and RAM.

**New**
- **Each system's CPU and RAM in the server list.** Under every system's name (This System and each node) the list shows the whole system's CPU and RAM use, so you can see how busy a node is without opening it. Nodes without servers yet show too. On TrueNAS, the ZFS cache is shown separately (hover over the bars) because TrueNAS frees it when programs need it.
- **Hytale.** Create or import a Hytale server: Server Forge downloads it with the official downloader (sign in with your Hytale account in the Console when it asks), sets up Java 25, and handles start/stop, console commands, memory and UDP port 5520.
- **Hytale mods.** Install `.jar` plugins and `.zip` asset packs on the Mods tab, turn them on and off, update and remove them. Buttons open CurseForge, Nexus Mods, Modtale, Thunderstore and BuiltByBit, and downloads show in the downloads panel.
- **Server Forge for TrueNAS and Docker (experimental).** A container image with its own web page (HTTPS port 8191), Wine for Enshrouded and V Rising, and ClamAV for mod scans. The first login's password is in the app's log; you choose your own right after. It can be linked to a main panel as a node like any other system.
- **Steam Workshop sign-in without a SteamCMD window**, in the container: type your Steam password and Steam Guard code on the Mods tab. They go to SteamCMD once and aren't saved.

**Changed**
- **Palworld: Pals per base** can go above 50 (up to 250). Above 50 needs a worker-limit mod on the server.
- **Linux: Enshrouded and V Rising** keep Wine's output, and if the server crashes its last lines show in the Console.

**Good to know**
- Hytale hasn't been tried with a real Hytale account and server yet. Please report anything that doesn't work.
- The container is a first version: it isn't on Docker Hub or in the TrueNAS app catalog yet.
- A node shows its CPU and RAM once it runs this version too.

## SF Mod Manager 0.7.0

SF Mod Manager now runs on Linux and SteamOS.

**New**
- **Linux and SteamOS.** Download the `.AppImage` (SteamOS, Arch and most others), the `.deb` (Ubuntu, Debian, Mint) or the `.rpm` (Fedora, openSUSE). The AppImage installs itself into your home folder and your applications menu, so SteamOS updates leave it alone.
- **Valheim on Linux:** the Valheim tab shows the one launch option to paste into Steam, with a Copy button.
- **Downloads panel in the mod browser window.** While a mod downloads from CurseForge or Nexus, a small panel in the corner shows its progress, and lets you cancel it or dismiss a failed one.

**Good to know**
- The Star Valor tab isn't available on Linux yet.
- On Linux, virus scanning uses ClamAV if it's installed. Without it, mods only get the behaviour scan.
- Not yet tried on a real Steam Deck. If something doesn't work there, please report it.

## Server Forge 0.10.0

Server Forge now runs on Linux and SteamOS, and can install Steam Workshop mods.

**New**
- **Linux and SteamOS.** Download the `.AppImage` (SteamOS, Arch and most others), the `.deb` (Ubuntu, Debian, Mint) or the `.rpm` (Fedora, openSUSE). Most servers run natively: Minecraft Bedrock and Java, Valheim, Terraria, tModLoader, Satisfactory, Factorio, Palworld, Project Zomboid and 7 Days to Die. Enshrouded and V Rising run through Wine (not on SteamOS). Space Engineers and Endstone aren't available on Linux. The `.deb` and `.rpm` can also run just the service on a headless machine.
- **Steam Workshop mods for Project Zomboid and tModLoader.** Paste a Workshop link or ID on the Mods tab. Downloads use your Steam login (the account has to own the game); Server Forge opens SteamCMD's own window to sign in and only keeps the account name.
- **Project Zomboid has a Mods tab.** It fills in WorkshopItems and Mods for you, and warns about mods made only for Build 41.
- **tModLoader** picks the newest build of a Workshop mod that works with your server, and names any mods it needs that are missing.
- **Install button on Workshop pages** in the built-in browser window. It always asks before installing.
- **Downloads panel in the mod browser window** shows each download's progress, with Cancel.

**Changed**
- **The Release pill next to the version is gone.** Every version so far has been a beta, so it now just shows Beta. Nothing changes about updates: they come the same way as before. A real Release channel arrives with 1.0.0, and from then on you'll be able to choose Beta updates as well. A one-time notice explains this after you update.

**Good to know**
- Palworld UE4SS mods don't run on a Linux server (UE4SS is Windows code). The Mods tab warns about it.
- Not yet tried on a real Steam Deck. If something doesn't work there, please report it.

## Server Forge 0.9.6

Palworld world settings saved while the server is running now apply.

**Fixed**
- **Palworld World settings saved while the server was running were lost.** The tab said they were saved, but Palworld wrote its old values back over the file when it shut down, so the restart loaded the old settings. Server Forge now holds your changes and applies them just before the next start. If your changes didn't take in 0.9.5, enter them again.

## Server Forge 0.9.5

Change all of Palworld's world settings from Server Forge.

**New**
- **World settings tab for Palworld servers.** Every setting in `PalWorldSettings.ini` can now be changed here, with a plain name, an explanation and its default, grouped into sections such as Pals, Bases and building, Guilds and PvP. Search finds any setting, and **Show advanced** lists the rarely used ones. Changes apply when the server restarts.
- Values outside Pocketpair's documented limits, and values of the wrong kind, are refused with a message saying why.
- The tab warns if a world has a `WorldOption.sav`, which makes Palworld ignore most of these settings.

**Changed**
- Palworld's Difficulty, On death, XP rate, Capture rate and PvP moved from Settings to the World settings tab. Server Forge no longer overwrites them at each start, so values you've set in the file stay as they are.
- PvP is now two settings, **PvP** and **Players can damage each other**. Turn on both for full PvP.

## SF Mod Manager 0.6.2

A full Palworld mod manager, with Play now.

**New**
- **Palworld mods.** The Palworld tab now lists every mod in your game and works without following a server. Add your own by dropping a **.zip**, **.pak** or mod folder, or with **Add a mod file**. Mods made for Palworld's mod loader, older .pak mods, older UE4SS script mods and UE4SS itself all work.
- **Browse CurseForge** and **Browse Nexus Mods** open in a window, and mods you download there install after you confirm. Nexus "Mod Manager Download" works with your Nexus API key.
- Your own mods have **On/off** and **Remove**. Each mod is labelled **yours**, **from a server** or **Steam Workshop**.
- **▶ Play now** syncs with your servers, then starts Palworld through Steam. If a server can't be reached, the game starts anyway.
- **UE4SS through sync.** When a server's mods need UE4SS and the server shares it (Server Forge 0.9.4), Sync installs it for you. It's skipped if you already have your own copy, because two copies crash the game.

**Changed**
- The tab warns when a mod needs UE4SS and you don't have it, when a mod is made for servers only, and when a manual UE4SS install (dwmapi.dll) won't run mods from the mod loader.

## Server Forge 0.9.4

Palworld players get UE4SS through the share link.

**Changed**
- A Palworld server's share link now includes **UE4SS** whenever a shared mod needs it, so players can get it with a sync (SF Mod Manager 0.6.2 or newer). If no shared mod needs it, players aren't sent it. UE4SS now shows as **Server + players** on the Mods tab. UE4SS already on a server doesn't need adding again.
- Mods that need UE4SS now point you to adding it on the Mods tab, with the download link.

## Server Forge 0.9.3

UE4SS and Lua mods on Palworld servers.

**New**
- **UE4SS on Palworld servers.** Drop `UE4SS-Palworld.zip` on the Mods tab and it's packaged for the server's own mod loader. The server loads it directly, so no manual `dwmapi.dll` is needed. Stop the server first, then start it to set UE4SS up.
- **Older UE4SS script mods** (with `Scripts\main.lua` and no Info.json) now install too. They run on the server and reach players through the share link. Players need UE4SS in their own game for these.

**Changed**
- Mods that need UE4SS now say so: with the download link if the server needs it, or pointing to "UE4SS Experimental (Palworld)" on the Steam Workshop if it's the players who need it.
- The Mods tab warns if a manual `dwmapi.dll` is still in `Pal\Binaries\Win64`, because two copies of UE4SS crash the server.

**Fixed**
- Server Forge refused UE4SS and older UE4SS script mods, saying Palworld's mod loader couldn't install them (the 0.9.2 notes said this too). It can.

## SF Mod Manager 0.6.1

Palworld server mods for players, and a Settings window for updates.

**New**
- **Palworld tab.** Paste a Palworld server's share link and SF Mod Manager installs that server's mods for your game through Palworld's own mod loader, and keeps them matched: added, updated and removed with the server. Use **Sync now** while Palworld is closed, because the game sets mods up when it starts.
- Your own Palworld mods, from the Steam Workshop or elsewhere, are left alone. Only mods the app installed itself are ever removed.
- **⚙ Settings button** at the top right, with an **Update SF Mod Manager** section: your version, the newest version, when it last checked, what's new, and **Install update**, **Check for updates** and **Update from a file…**. The button shows a green dot when an update is out. **About & help** now has an **Updates…** button that opens it.

## Server Forge 0.9.2

Palworld mod manager for servers.

**New**
- **Mods tab for Palworld servers**, using Palworld's own mod loader. Switch mods on, then add them:
  - Drop a mod **.zip** (or its unpacked folder).
  - Use the **CurseForge** or **Nexus Mods** buttons: in the desktop app the site opens in a Server Forge window, and mods downloaded there install on the server by themselves. Nexus "Mod Manager Download" works with your Nexus API key (Settings → Integrations).
- Each mod shows who it's for (**Server + players**, **Server only** or **Players only**), with its thumbnail, version and author, an On switch and Remove. Palworld sets new mods up, and removes switched-off ones, the next time the server starts; the list says when a change is still waiting for a restart.
- Older mods that are only **.pak** files are converted for the mod loader automatically. Paks built for the server ("WindowsServer" in the name) are used on the server; the others are for players. Older UE4SS script mods without an Info.json are refused, with an explanation.
- Switching a mod off really removes it on the next start (taking it off Palworld's active list alone leaves its files in place, where they still load), and mod folders are named the way the loader needs (a number, like a Workshop ID; Palworld silently skips folders with any other name).
- Palworld share links now list the server's mods for players. SF Mod Manager doesn't install them yet (that's coming in its next update); until then it shows the join details as before.

## Server Forge 0.9.1

**New**
- **Resizable server list.** Drag the line between the server list and the server page to make the list wider or narrower (arrow keys work too when it's selected). Double-click the line to put it back. The width is remembered on each device, in both Basic and Fancy UI.
- The desktop app opens in a larger window by default (1500 × 950, or smaller to fit your screen).

**Changed**
- Panel role names now include the full app name: **Server Forge Master**, **Super Server Forge**, **Server Forge Node** and **Super Server Forge Node**.
- The player companion is now called **SF Mod Manager**. Share-link help, download links and the rebrand notice use the new name; its releases now come from [sf-mod-manager-releases](https://github.com/Volatile111/sf-mod-manager-releases).

**Fixed**
- In Fancy UI, the health warnings list opened behind the server page instead of on top of it.
- Update warnings called every game "Bedrock". They now name the right game or server software, for example "7 Days to Die server build …" or "Endstone 0.11.14".
- In Fancy UI, the server list could scroll sideways because its game headings were slightly too wide.

## Server Forge 0.9.0

**New name and look**
- Tavern Host is now **Server Forge**, with a blue server-and-hammer icon, a blue default accent and updated names throughout the panel. Depending on its role, the header can show Forge Master, Super Forge, Forge Node or Super Forge Node.
- **Basic / Fancy UI switch** beside the colour wheel at the bottom left. Fancy UI adds frosted panels, drifting glows, stars, animated active borders, polished scrollbars, controls and dialogs. Basic remains the default and does not load the effects. Animation can be switched off; reduced-motion preferences are respected. The Fancy UI header hammer animation pauses when hidden.
- Your selected appearance and colour remain local to each viewing browser or desktop app, so a main panel can use Fancy while server PCs use Basic. Existing colour choices are retained.

**Fixed**
- Palworld could stay on Starting when its console output was buffered even though the game was ready. Server Forge now also checks its authenticated local API while starting, then reports Running once readiness is confirmed.

**Upgrading**
- Server records, users, settings, backups and node connections keep their existing data locations and application identity.
- Installers use the Server Forge name. An identical Tavern-Host-named installer remains available for automatic updaters in older versions. New versions recognize both names.
- The optional paid-hosting portal is a separate, paused project and is not included in this update. Server Forge remains usable on your own hardware without a hosting account or payment setup.

## SF Mod Manager 0.6.0

**New name and look**
- Tavern Client Mod Manager is now **SF Mod Manager**, with the matching blue puzzle-piece-and-hammer icon, blue default accent, updated help and download text, and new installer/shortcut labels.
- Achilles keeps its own name, icon and UI inside Star Valor. Its version line now identifies SF Mod Manager as its host app.
- New Minecraft Launcher installations use the SF Mod Manager name. Existing installation IDs, folders and player-customized profile names are preserved.
- **Basic / Fancy UI switch** beside the colour wheel, like Server Forge's. Fancy UI adds frosted glass, drifting glows, stars and an animated edge on the selected game and profile. Basic remains the default and does not load the effects. Animation can be switched off in the colour pop-up; reduced-motion preferences are respected.

**Upgrading**
- Existing server links, settings, mod profiles, protected Nexus credentials, game folders and saved colours stay in their existing locations.
- Releases now come from [sf-mod-manager-releases](https://github.com/Volatile111/sf-mod-manager-releases). The old repository addresses redirect there, so earlier versions still find this update.
- Installers use the SF Mod Manager name, with an identical legacy-named copy for older automatic updaters. New versions accept both names.

## Tavern Host 0.8.1

Crash reports for Bedrock servers, and BungeeCord networks shown together.

**New**
- **Crash check for Bedrock servers.** When a Bedrock server (vanilla or Endstone) crashes or won't start, the Overview tab explains why in plain words, with a fix:
  - **Windows error codes** are translated. For example, exit code 3221225781 now says the server is missing the **Microsoft Visual C++ runtime**, which Windows doesn't include, with an **Install Visual C++ runtime** button. It downloads Microsoft's installer and runs it on the server's PC (Windows asks for admin rights there once). Crashes like access violations, stack overflows and running out of memory are explained too.
  - **Checked before starting:** if the Visual C++ runtime is missing, Tavern Host says so straight away instead of the server failing with a bare number.
  - **From the log:** the port already in use, a world that can't be opened, addons reporting errors (with a tip to turn on addon error logging when a crash leaves no clues).
  - **Endstone:** a Bedrock version newer than Endstone supports, a broken Python setup, and plugins that failed, named, including when one bad plugin file stops all plugins loading.
- **BungeeCord networks in the server list.** Servers listed in a BungeeCord proxy's config.yml now appear under the proxy in the list on the left, with the name the proxy knows them by, and the proxy shows how many servers it has. Servers on another system stay with that system and are marked "via" the proxy.

## Tavern Host 0.8.0

Endstone servers with plugins, a Plugins tab, and importing existing Endstone servers.

**New**
- **Endstone for Bedrock servers.** Bedrock servers have a new **Server software** setting: Vanilla (Mojang) or **Endstone**, which adds plugin support (Python and C++ plugins) and still loads addons. Choose it when creating a server, or switch an existing one in Settings: worlds, settings and addons are kept. Tavern Host sets everything up itself on the server's PC: its own Python, its own copy of Endstone for each server, and the Bedrock version Endstone supports. Nothing is installed system-wide.
- **Endstone updates.** Endstone supports one Bedrock version at a time, so Endstone servers are offered Endstone updates (each brings its Bedrock version) instead of Mojang's. If a vanilla server already runs a newer Bedrock than Endstone supports, switching it is stopped rather than going back a version, which could break the world.
- **Plugins tab.** Endstone servers get a **Plugins** tab next to Addons: drop in `.whl` or `.dll` plugin files, switch plugins on and off, remove them, and check for updates. Plugins get the same Windows Defender check as addons.
- **Find plugins.** Search Endstone plugins on GitHub and PyPI from the Plugins tab and install one with a click. The **Get plugins** buttons open GitHub, PyPI and the Endstone docs, and plugins downloaded there install on the server by themselves (desktop app).
- **Import existing Endstone servers.** Choose the folder you ran Endstone in (or its `bedrock_server` folder) under **Import**. Its addons come along in the same order, plugin files in its plugins folder come along, and plugins installed with pip into its old Python are brought in too, as the same version from PyPI or rebuilt from the installed files. It keeps the Endstone version it was running, and your old Python isn't changed. Tavern Host tells you what it found and brought in.
- **Endstone icon.** Endstone servers show the Bedrock icon with end stone below the Minecraft logo and "ENDSTONE" in Endstone's blue, and "Bedrock · Endstone" in the server list.

**Fixed**
- **Updating an addon kept moving it to the top.** An updated addon now keeps its place in the load order. Only newly added addons go to the top.

**Good to know**
- On a PC that has never run Endstone, Windows may ask once for permission (UAC) so a Minecraft client on that same PC can connect to it. The server starts either way.
- Servers on other PCs (nodes) need Tavern Host 0.8.0 there too for the Plugins tab and Endstone.

## Tavern Host 0.7.2

**Fixed**
- **Valheim stuck as "not ready" after a Steam blip.** When a running Valheim server briefly lost its connection to Steam ("Game server disconnected") and reconnected a few seconds later, Tavern Host treated it as the server stopping: it stayed "not ready" until the server was restarted, and its crossplay join code disappeared. Anything reading the API, like a website status page, showed the server as offline. Tavern Host now shows it as not ready only while Steam is away, and ready again as soon as it reconnects, keeping the join code and player list.

## Tavern Client Mod Manager 0.5.5

**New**
- **Star Valor tab: Achilles Mod Manager is now built in.** Achilles, the Star Valor mod manager, is now the mod manager's **Star Valor** tab, with its own look and ship icon, and the tab fills the window while it's open. It finds Star Valor through Steam and handles BepInEx plugins and We Mod Any Ship ship files:
  - turn mods on and off one at a time, in bulk or with profiles (**Vanilla** turns everything off), and drop in `.dll`, `.shipmod` or `.zip` files
  - a compatibility check for every mod against your installed game version, plus errors from your last launch, named after the mod that caused them
  - **Update all** for mods from GitHub and Nexus Mods
  - install, update or roll back BepInEx, with a test launch that checks the game reaches the main menu
  - see your saves, then launch the game
  - Nothing is ever deleted: removed and replaced files go to `BepInEx\achilles_backups`.
- **Ships tab.** Ship mods have their own list, with search and filters (Edited, Problems, On, Off), so they no longer fill the Mods list.
- **Ship stats editor.** Hover a ship and click **Stats** to change its hull, handling, cargo and equipment space, crew seats, weapon slots, built-in bonuses, which NPC factions fly it, and whether shipyards sell it. For example, **Make it buyable** puts boss ships like the Tri-Cerberus on sale in their faction's shipyards. Values are checked so a typo can't stop We Mod Any Ship loading your ships, the original file is kept, and **Reset** puts it back.

**Moving from the standalone Achilles app**
- Your profiles, settings, Nexus key, update sources and BepInEx history are copied over the first time you open the Star Valor tab. Your old app's own files aren't changed.
- **Close the standalone Achilles app and stop using it.** Two managers moving the same mod files at once can undo each other's changes.

## Tavern Host 0.7.1

**Fixed**
- **Buttons stopped responding after a confirmation.** In the desktop app, answering a yes/no question (for example banning a player from the Players tab's Actions) could leave the panel ignoring clicks until Tavern Host was closed and opened again. Every confirmation now uses Tavern Host's own dialog. Thanks to Smart74 for reporting it.
- The Players tab no longer refreshes while you have an Actions menu or a dialog open, so the menu can't close under you.

**Changed**
- **Valheim: characters on the same account.** Valheim's admin, ban and allow lists hold Steam (or Xbox/PlayStation) accounts, not characters, so banning one character bans every character on that account. The Players tab now shows "Same Steam account as …" on those players, and the confirmation for Ban, Make admin and the allow list names the other characters it also applies to.
- **The real icons for every server type:** Minecraft Java servers show the Minecraft Launcher's Java Edition grass block, Bedrock the Minecraft for Windows tile, Valheim its own icon, and Paper, Spigot, Fabric, Forge, NeoForge and Sponge servers their project's logo.
- A thank-you to Smart74, Tavern Host's first user and tester, next to the colour button.

## Tavern Client Mod Manager 0.5.4

**Changed**
- Satisfactory servers are on the **Other servers** tab now (mods for Satisfactory are installed with Satisfactory Mod Manager, so it didn't need a tab of its own). Each one still lists the server's mods with **Install with SMM**.

**Fixed**
- Buttons could stop responding after answering a yes/no question (removing a server or a mod, deleting a profile, updating) until the app was reopened. Confirmations now use the app's own dialog.

## Tavern Host 0.7.0

**New**
- **Factorio servers.** Factorio's Windows server is the full game, so it's downloaded with your own factorio.com login: add it in Settings → Integrations (paste your username and token from factorio.com/profile, or **Import from this PC** if you play Factorio here). Create a new map (map preset and seed) or use an existing save, with the server settings, admin, allow and ban lists (changed in-game while the server runs, because Factorio rewrites them when it stops), Space Age on or off if your account owns it, and mods from the mod portal on the Mods tab (by name or link, with their required mods, update checks and thumbnails). Stop saves first. Factorio support is new and less tested than the other games, so please report anything that doesn't work.
- **Palworld servers.** Installed and updated with SteamCMD. The main settings are written into the game's settings line and the rest is kept; the overview shows live details through Palworld's REST API, and stop saves, then shuts down.
- **Enshrouded servers.** Installed and updated with SteamCMD, with the server name, max players, difficulty presets (or custom), text and voice chat, and the Admin, Friend, Guest and Visitor passwords. The rest of enshrouded_server.json is kept.
- **V Rising servers.** Installed and updated with SteamCMD, with game and difficulty presets. Saves stay in the server folder. Countdown warnings go out as in-game announcements (over RCON, only reachable from this system), and stop saves the world.
- **Project Zomboid servers.** Installed and updated with SteamCMD, with memory and admin password settings. Its files stay in the server folder, and stop saves first.
- **7 Days to Die servers.** Installed and updated with SteamCMD, with the map (Navezgane, pregenerated or random), listing and player-killing settings. Saves stay in the server folder, the Console tab talks to the server's own console (only reachable from this system), and stop saves the world, then shuts down.
- **Discord notifications.** Each server's Settings tab has a **Discord notifications** card: paste a channel webhook and choose the events (started, stopped, crashed, players joining and leaving, update available, updated, backup failed), and use **Send test message** to check it. Joins and leaves close together are sent as one message. New in this version, so please report anything that doesn't arrive.
- **Mod settings for Minecraft Java.** Modded and plugin servers get the same **Settings** editor as Valheim on the Mods/Plugins tab, for config files in TOML, YAML, JSON and .properties (config, defaultconfigs, the world's serverconfig and each plugin's folder). Saving changes only those lines; lists and multi-line values are shown but read-only. Mods with several files open a picker.
- **The games' own icons** in the server list and the New Server dialog for Factorio, Satisfactory, Space Engineers, Terraria and the new games.
- **Share links for the new games**, with how to join each one. Players need Tavern Client Mod Manager 0.5.3 to add them.
- The Mods tab's "add by ID or link" box says what each game takes, and games that also accept mod files keep the drop zone.

## Tavern Client Mod Manager 0.5.3

**New**
- Server links for Factorio, Palworld, Enshrouded, V Rising, Project Zomboid and 7 Days to Die servers (from Tavern Host 0.7.0) show on the **Other servers** tab with how to join.

## Tavern Client Mod Manager 0.5.2

**Fixed**
- 0.5.1 wouldn't open: it stopped with "A JavaScript error occurred in the main process" (Cannot find module … bepinex-config.js) because a file was left out of the installer. If you have 0.5.1, download and run this installer; the app can't update itself while it won't start.

## Tavern Host 0.6.1

**New**
- **Mod settings for Valheim servers.** Mods with a settings file (BepInEx/config) get a **Settings** button on the Mods tab once the server has started with them. Every setting is shown with its description, default and allowed values; saving changes only those lines in the file, and the mod uses them at the next restart. Files Tavern Host can't match to a mod are listed under **Other mod settings files**.
- **Send settings to players.** Tick **To players** on a setting and players' Tavern Client Mod Manager (0.5.1 or newer) sets it to the server's value in their own game every time they sync. That's how settings that only work on the player's side are set from the server, for example Server devcommands' automatic debug, god and fly mode for admins (devcommands only switch on for players on the server's admin list). Anyone with the share link can see those values, so don't send passwords or keys.
- Seeing and changing mod settings needs **Manage mods** (settings files can hold webhooks or passwords). Changes are written to the activity log.

## Tavern Client Mod Manager 0.5.1

**New**
- **Mod settings from the server.** When a Valheim server's owner sends mod settings (Tavern Host 0.6.1), syncing sets them in your game's config files. Only those settings change; the rest of each file stays yours. The review shows each one before it's applied.
- A server can only change values in mods' settings files: never BepInEx's own settings, and nothing outside the BepInEx config folder.

## Tavern Host 0.6.0

**New**
- **Create and import servers on your nodes** from the main panel: **+ New** and **Import** have a System choice (this system or any node). The games and versions come from that node, it downloads and installs the server itself, and the server shows under it in the list.
- **BungeeCord networks.** BungeeCord proxies get a Plugins tab (BungeeCord plugins, with a warning for Bukkit/Paper plugins that belong on the servers behind it) and, in Settings, **Servers behind this proxy**: add any of your Tavern Host Minecraft Java servers (on this system or a node) with the address filled in, choose where players land first, or remove one. Only that part of config.yml changes. Optionally sets a Paper/Spigot server up for the proxy (bungeecord: true, online-mode=false), with a warning to keep it reachable only through the proxy.
- **Space Engineers servers.** Installed and updated with SteamCMD. Tavern Host writes its settings (name, world, scenario for a new world, game mode, players, ports) into SpaceEngineers-Dedicated.cfg and keeps everything else in it, and uses the game's Remote API for live players, chat warnings before restarts and updates, and a clean stop. Steam Workshop mods are added by link or ID on the Mods tab (players' games download them by themselves); Admins and Banned lists by Steam ID, applied straight away while the server runs.
- **Satisfactory servers.** Installed and updated with SteamCMD. Tavern Host works with Satisfactory's own server tools instead of duplicating them: it claims a new server with your admin password, creates the first game (starting location, session name), and stops cleanly (save, then shut down) through the server's API; the overview shows the session, players, tech tier and tick rate, and console commands go through the API. Saves, sessions and the rest stay in the in-game Server Manager. Mods are managed with Satisfactory Mod Manager (it supports this server folder and players' games); the Mods tab lists them with links whose Install button opens SMM.
- **Terraria (vanilla) servers**, separate from tModLoader ones (vanilla and modded players can't join each other's servers): the official dedicated server from terraria.org, with the same world settings, Console, kick/ban, countdowns, backups and automatic updates. The install also puts on Microsoft's XNA Framework 4.0, which the Windows server needs (Windows asks for admin once).
- **Terraria (tModLoader) servers.** Create one with **+ New**: Tavern Host downloads tModLoader from its official GitHub releases (checksum-checked) and the .NET runtime it needs, creates the world (size, difficulty, seed), and runs it with the Console tab, commands, kick/ban, countdowns, backups and automatic tModLoader updates. Stop saves the world first. Add mods as .tmod files on the Mods tab; players' games download the server's mods by themselves when they join.
- **Bedrock addon updates from CurseForge.** Addons installed from CurseForge are linked to their project automatically; for others (from MCPEDL or elsewhere), use **Link to CurseForge…** on the addon. **Check for updates** then finds newer files, on the channel you pick: releases only, releases + beta, or releases + beta + alpha (betas and alphas only when they're newer than the newest release). **Update automatically** checks every 6 hours and installs them by itself (loaded at the next restart). Needs a CurseForge API key in Settings → Integrations.
- **Valheim world modifiers, fully customisable**, like a .bat file: start from any difficulty preset and change any modifier on top of it, now including **Normal** (e.g. Hardcore with a normal death penalty). The world settings are grouped under **World modifiers** in Settings, and **Other world keys** passes any other key with -setkey (e.g. nocraftcost, skillgainrate 200).
- Valheim with crossplay on: Tavern Host explains that the local IP can't be used to join (Valheim's crossplay only finds the server by its public address), and what to use instead.
- **Share links for every game** (Mods tab → Share mods with players), for the Tavern Client Mod Manager 0.5.0:
  - **Minecraft Java (Fabric, Forge, NeoForge)**: players' app sets up the same loader in their Minecraft Launcher, in a separate profile, and keeps the mods matched with the server. Each mod has **Server + players** or **Server only** (mods that say they're server-side only start as Server only).
  - **Satisfactory**: players see the server's mods with versions, each one opening in Satisfactory Mod Manager.
  - **Bedrock, Terraria (tModLoader), Space Engineers and Minecraft servers without mods**: these games download what they need when a player joins, so the link gives the join details.

**Fixed**
- Security: Tavern Vault calls that would hand out something secret (for example an encryption recovery key, a password or a token) always need **Manage storage**, even when they're named like a read-only call.

## Tavern Client Mod Manager 0.5.0

**New**
- **More games.** Server links now work for Valheim, Minecraft Java, Satisfactory, Minecraft Bedrock, Terraria (tModLoader) and Space Engineers servers (from Tavern Host 0.6.0). Paste any link in **Add a server**; each game has its own tab.
- **Minecraft Java (Fabric, Forge, NeoForge)**: each modded server gets its own Minecraft Launcher profile and folder, so its mods never mix with your other worlds. The server's mods are added, updated and removed with it; jars you add to that folder yourself are left alone. The server is in Multiplayer straight away. Fabric is set up automatically; for Forge and NeoForge the app gives you the right installer to run once.
- Minecraft mods are checked before they're installed: Windows Defender, and whether Modrinth has the exact same file. Files Modrinth doesn't know wait for your approval.
- **Satisfactory**: the server's mods with versions, each opening in Satisfactory Mod Manager to install.
- **Other games**: the server's address to copy, and how the game gets its mods.

**Fixed**
- Sync results no longer show twice in Activity.

## Tavern Host 0.5.3

**Improved**
- Storage works with everything new in Tavern Vault 0.3 (drive health, burn-in, hot spares, snapshots, backups, bay map, capacity forecasts, speed, encryption, moving data, TrueNAS and the health report). People with **See storage** can open all of its read-only pages; changes still need **Manage storage**.
- Things only the Tavern Vault window on that PC can do (its file pickers, saving files, node mode, its direct link, updating it) now say so clearly instead of failing.

## Tavern Host 0.5.2

**Fixed**
- Valheim: Kall no longer shows as defeated just because a world has a defeat marker Tavern Host doesn't recognise (older worlds and mods can carry other ones). Kall shows as unknown ("?") instead, with the marker named when you hover it.
- Storage changes made through a node link are logged with that link's own key name too, so a key can't make its changes look like someone else's.

## Tavern Host 0.5.1

**New**
- **Storage is now a switch**: Settings → Storage (Tavern Vault), off until you turn it on. It covers showing storage here and sharing this system's storage with a main panel. The "needs Tavern Vault" notes live there too, with each system's state (this system and every node).
- A system gets a **Storage** entry in the list on the left only when Tavern Vault is actually connected there. A main panel without Tavern Vault of its own no longer shows Storage for itself.
- **Systems with only Tavern Vault** (no Tavern Host) can be added as nodes: Tavern Vault makes its own code (thvault://…) in its Settings → Node mode; paste it into Settings → Nodes as usual. They show with their Storage. Needs Tavern Vault 0.2.0 or newer there.
- **The panel's name follows what it does**:
  - **Tavern Master**: manages other systems (nodes) and has no game servers or Tavern Vault of its own.
  - **Tavern Super**: manages other systems and has its own game servers or Tavern Vault too.
  - **Tavern Node**: another panel uses this system as a node (its node code has been used).
  - **Tavern Super Node**: a node with Tavern Vault on it.
  - **Tavern Host**: none of the above.
  The name shows in the header, the window title and the login screen, and changes by itself.

## Tavern Host 0.5.0

**New**
- **Storage, with Tavern Vault.** Each system in the list on the left now has a **Storage** entry: its drive pools (Storage Spaces), SnapRAID arrays, drive health and schedules, with everything Tavern Vault can do (create, grow and repair pools, replace drives, run SnapRAID…). This needs **Tavern Vault**, a separate app, on the system that has the drives, with its Node mode turned on. Without it, Storage explains what to install.
- Storage works for nodes too, through the same node link: a node's storage shows under it on the main panel. The main panel doesn't need Tavern Vault itself. Nodes need Tavern Host 0.5.0 or newer.
- New permissions: **See storage** and **Manage storage** (Manage can destroy data; it's marked as dangerous). Admins get both. Node links made before 0.5.0 get them automatically, once (noted in the activity log).
- Settings has a new **Storage (Tavern Vault)** section showing whether Tavern Vault is connected on this system.
- Storage changes made through Tavern Host show in Tavern Vault's activity log with who made them, and in Tavern Host's activity log. Tavern Vault's practice mode and safety checks apply exactly as in its own window.

## Tavern Host 0.4.3

**New**
- After an update, Tavern Host shows what's new in the version you just got (once).
- Every step of an update is written to update.log in Tavern Host's data folder, so a failed update can be traced.

## Tavern Host 0.4.2

**Fixed**
- Installing an update from inside Tavern Host closed the app without installing anything (and didn't reopen it). The update now installs and Tavern Host opens again by itself. If you're on 0.4.0 or 0.4.1, install this version by hand once; updates work from the app after that.
- The downloaded installer is deleted once the update is done.

## Tavern Client Mod Manager 0.4.1

**Fixed**
- **Update now** closed the app without installing anything. The update now installs and the app opens again by itself. If you're on 0.4.0, install this version by hand once; updates work from the app after that.

## Tavern Host 0.4.1

**Fixed**
- Importing a world (.mcworld or .zip) did nothing in the desktop app. The same went for kick/ban reasons, player notes, the countdown before a game update and renaming a node: they now use Tavern Host's own dialog.
- Servers added on a node now show up on the main panel even after the connection to the node dropped quietly (network blip, the node sleeping or restarting). The main panel reconnects by itself and re-checks each node's servers every 2 minutes.
- Port forwarding help for Valheim now says TCP & UDP.

## Tavern Host 0.4.0

The first public release.

**New**
- Tavern Host updates itself: it tells you when a new version is out (Settings → Update Tavern Host) and installs it for you. Game servers keep running.
- Port forwarding help for every server (🌐 under the server's name): which ports to forward, to which address, and what players outside your network use to join. For Bedrock it spots a missing or outdated `server-udp-ports` line and fixes it in one click.
- A warning when your public IP changes, and when a Bedrock server still has the old one.
- Valheim world modifiers (combat, death penalty, resources, raids, portals), world settings (no build cost, passive enemies, no map, player-based raids), instance ID and extra launch arguments.
- Help button: report a problem (the form fills in your version), what's new, and the licence.
- Permissions shown when making users and API keys now describe every feature.
- The API reference covers every request, and API.md has it for other programs.

**Fixed**
- A backup cut off by Tavern Host closing (e.g. during an update) no longer leaves the server's saving paused.
- Security: removing a hand-added Valheim mod can no longer reach outside the server's plugins folder; the local panel address only answers requests made to 127.0.0.1/localhost.
- Wording: "PC" is now "system" throughout.

## Tavern Client Mod Manager 0.4.0

The first public release.

**New**
- The app updates itself: a banner tells you when a new version is out, and **Update now** installs it. Your mods and settings are kept.
- About & help: report a problem, what's new, check for updates, and update from a file.
- A link to get Tavern Host, for players who want to run their own server.

**Fixed**
- Security: a server's shared mod list is checked before anything is installed or removed, so a list with unusual names can't touch folders outside Valheim.
