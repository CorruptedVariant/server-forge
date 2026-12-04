// HAMR's own updates. New versions are published as GitHub releases (github.com/CorruptedVariant/server-forge); the
// service looks every 6 hours so the panel can say when one is out. Installing is done by the desktop app, which
// downloads the installer itself and runs it on this system (desktop/main.js).
// Channel: Beta until 1.0.0. Every published release counts, GitHub pre-releases included, and the newest version wins
// (0.16.0-beta.1 is newer than 0.15.0, older than 0.16.0). Before 0.15.0 only GitHub's "latest" release was read, so
// 0.15.0 itself was published as latest; from then on Betas are real pre-releases.

const REPO = 'CorruptedVariant/server-forge';
const V = String.raw`(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)`;
const ASSET = process.platform === 'linux' ? new RegExp(String.raw`^(?:HAMR|Server-Forge)-${V}-x86_64\.AppImage$`) : new RegExp(String.raw`^(?:HAMR|Server-Forge|Tavern-Host)-Setup-${V}\.exe$`);
const EVERY = 6 * 3600_000;

export interface AppRelease {
  version: string;
  notes: string;
  url: string;
  publishedAt: string;
}

let latest: AppRelease | null = null;
let checkedAt = 0;
let lastError: string | null = null;
let checking: Promise<void> | null = null;

/** True when version a is newer than b: "0.3.12" > "0.3.9", "0.16.0-beta.2" > "0.16.0-beta.1" > "0.15.0", "0.16.0" > "0.16.0-beta.2". */
export function isNewer(a: string, b: string): boolean {
  const parse = (v: string) => {
    const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.]+))?/.exec(v.trim());
    return m ? { core: [+m[1], +m[2], +m[3]], pre: m[4] ? m[4].split('.') : null } : { core: [0, 0, 0], pre: null };
  };
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i++) if (x.core[i] !== y.core[i]) return x.core[i] > y.core[i];
  if (!x.pre || !y.pre) return !x.pre && !!y.pre; // a full version is newer than its own betas
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i];
    const q = y.pre[i];
    if (p === undefined || q === undefined) return q === undefined && p !== undefined;
    if (p === q) continue;
    const pn = /^\d+$/.test(p);
    const qn = /^\d+$/.test(q);
    if (pn && qn) return +p > +q;
    if (pn !== qn) return !pn; // words sort after numbers
    return p > q;
  }
  return false;
}

async function fetchLatest(): Promise<void> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Tavern-Host' },
      signal: AbortSignal.timeout(15_000),
    });
    // 404 = no release published yet.
    if (res.status === 404) {
      latest = null;
      lastError = null;
      return;
    }
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    type Rel = { draft?: boolean; tag_name?: string; body?: string; html_url?: string; published_at?: string; assets?: { name: string }[] };
    let best: { r: Rel; version: string } | null = null;
    for (const r of (await res.json()) as Rel[]) {
      if (r.draft) continue;
      const asset = r.assets?.map((a) => ASSET.exec(a.name)).find(Boolean);
      if (!asset) continue;
      if (!best || isNewer(asset[1], best.version)) best = { r, version: asset[1] };
    }
    if (!best) {
      latest = null;
      lastError = null;
      return;
    }
    const r = best.r;
    latest = { version: best.version, notes: String(r.body ?? '').slice(0, 4000), url: String(r.html_url ?? `https://github.com/${REPO}/releases`), publishedAt: String(r.published_at ?? '') };
    lastError = null;
  } catch (err) {
    lastError = (err as Error).message;
  } finally {
    checkedAt = Date.now();
  }
}

/** Looks for a new version (at most every 6 hours unless forced). */
export async function checkAppUpdate(force = false): Promise<void> {
  if (!force && Date.now() - checkedAt < EVERY) return;
  checking ??= fetchLatest().finally(() => (checking = null));
  await checking;
}

export function appUpdateInfo(current: string) {
  return {
    current,
    latest: latest?.version ?? null,
    available: !!latest && isNewer(latest.version, current),
    notes: latest?.notes ?? '',
    url: latest?.url ?? `https://github.com/${REPO}/releases`,
    publishedAt: latest?.publishedAt ?? null,
    checkedAt: checkedAt || null,
    error: lastError,
  };
}

export function startAppUpdateChecks() {
  setTimeout(() => checkAppUpdate().catch(() => {}), 30_000).unref();
  setInterval(() => checkAppUpdate().catch(() => {}), EVERY).unref();
}
