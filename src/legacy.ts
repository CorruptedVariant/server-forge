// Link codes and keys from before the rename to HAMR (0.15.0). Server Forge and Tavern Host made them with "th"/"sf"
// prefixes: thnode:// node codes, th_ (and the older gsp_) API keys, thmods:// mod share links and sfai_ assistant tokens.
// HAMR makes hamrnode://, hamr_, hamrmods:// and hamrai_ instead. The old ones keep working until LEGACY_UNTIL (about
// four months after the rename); after every update until then, the panel asks once to replace any that are still used.
// No imports here: auth, nodes and the Mod Manager's link reader all use this.

/** Old codes stop working at the start of this day (UTC). */
export const LEGACY_UNTIL = Date.UTC(2027, 3, 3);

export const legacyAccepted = (now = Date.now()) => now < LEGACY_UNTIL;

/** An API key (or the start of one) made before HAMR. */
export const isLegacyKey = (keyOrPrefix: string | undefined) => /^(th|gsp)_/.test(String(keyOrPrefix ?? ''));

export const LEGACY_UNTIL_TEXT = new Date(LEGACY_UNTIL).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Says why an old code was refused once they've stopped working. */
export const legacyExpired = (what: string) =>
  `${what} from before HAMR (starting with "th" or "sf") stopped working on ${LEGACY_UNTIL_TEXT}. Make a new one in HAMR.`;
