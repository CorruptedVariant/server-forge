// The app's names on disk. 0.15.0 renamed the app to HAMR but kept the folders and IDs of earlier versions (Server
// Forge on Linux, Tavern Host on Windows), so updating moves nothing. 0.16.0 switches to HAMR's own names and moves the
// data. This version already understands both, so that after the move a 0.15 copy (a downgrade, a portable or
// development copy, or another panel on the same system) still finds everything, and doesn't step on another panel.
// The order is always: HAMR's names first, then the older ones.
import os from 'node:os';
import path from 'node:path';
import { existsSync } from 'node:fs';

const isLinux = process.platform === 'linux';

/** Folder names under %APPDATA% (Windows) or ~/.config (Linux) that hold an installed panel's data, newest first. */
export const DATA_FOLDER_NAMES = isLinux ? ['HAMR', 'Server Forge'] : ['HAMR', 'Tavern Host', 'Game Server Panel'];

/** Folder names under ~/.local/state (Linux) for per-user files outside the data folder, newest first. */
export const STATE_FOLDER_NAMES = ['hamr', 'server-forge'];

/** Folder names under %LOCALAPPDATA% (Windows) for files shared by every panel on the system, newest first. */
export const SHARED_FOLDER_NAMES = ['HAMR', 'Tavern Host'];

/** File names of the server runner (the copy of the runtime that keeps game servers running), any version. */
export const RUNNER_NAMES = isLinux ? ['hamr-runner', 'server-forge-runner'] : ['HAMR Runner.exe', 'Tavern Host Runner.exe'];

/** The first of `names` under `base` that exists, or the one this version uses (`fallback`) if none does. */
export function existingOr(base: string, names: string[], fallback: string): string {
  return names.map((n) => path.join(base, n)).find((p) => existsSync(p)) ?? path.join(base, fallback);
}

/** Every installed panel's data folder this system could have (whether or not it exists). */
export function installedDataDirs(): string[] {
  const base = isLinux ? process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config') : process.env.APPDATA;
  return base ? DATA_FOLDER_NAMES.map((n) => path.join(base, n, 'data')) : [];
}
