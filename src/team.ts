// Working together: several people, each on their own HAMR panel, linked to the same systems (nodes).
//
// Every request a panel sends to a node says which panel it is (its PC name and a random install id) and, when a
// person caused it, who. The node uses that to:
//   - record who did what in its activity log ("bob on BOBS-PC" instead of the link key's name),
//   - keep a list of the panels linked to it, when each was last seen and who used it,
//   - track who is looking at which server right now (presence), and
//   - send both live to every panel that's connected, so everyone sees everyone else.
// A panel shows its own people the same way, so the picture is the same whether a server is local or on a node.

import { randomBytes } from 'node:crypto';
import { hostname } from 'node:os';
import type http from 'node:http';
import { readJson, writeJson } from './store.ts';
import { events } from './events.ts';

/** This panel, as other systems see it. The id survives renames of the PC; the name is what people read. */
let self: { id: string; name: string } | null = null;
export function panelSelf(): { id: string; name: string } {
  if (self) return self;
  const file = 'panel-id.json';
  let saved = readJson<{ id?: string }>(file, {});
  if (!saved.id) {
    saved = { id: randomBytes(9).toString('base64url') };
    try {
      writeJson(file, saved);
    } catch {}
  }
  self = { id: saved.id!, name: hostname() };
  return self;
}

/** Headers a panel adds to every request it sends to a node. `user` = the person who caused it, if any. */
export function panelHeaders(user?: string | null): Record<string, string> {
  const me = panelSelf();
  const h: Record<string, string> = { 'x-hamr-panel': encodeURIComponent(me.name), 'x-hamr-panel-id': me.id };
  if (user) h['x-hamr-user'] = encodeURIComponent(user);
  return h;
}

export interface Caller {
  panelId: string;
  panel: string;
  user: string | null;
}

/** Who's calling, if a linked panel sent the request (only trusted for requests made with an API key). */
export function callerOf(req: http.IncomingMessage): Caller | null {
  const id = String(req.headers['x-hamr-panel-id'] ?? '');
  if (!/^[\w-]{6,40}$/.test(id)) return null;
  const dec = (v: unknown) => {
    try {
      return decodeURIComponent(String(v ?? '')).replace(/[\x00-\x1f]/g, '').slice(0, 64).trim();
    } catch {
      return '';
    }
  };
  return { panelId: id, panel: dec(req.headers['x-hamr-panel']) || 'another panel', user: dec(req.headers['x-hamr-user']) || null };
}

// ---------- linked panels ----------

export interface LinkedPanel {
  panelId: string;
  panel: string;
  /** The link key it uses here. */
  keyId: string;
  keyName: string;
  firstSeen: number;
  lastSeen: number;
  /** People who used this system through that panel, with when each was last active. */
  users: Record<string, number>;
}

const LINKED_FILE = () => 'linked-panels.json';
let linked: Record<string, LinkedPanel> | null = null;
let saveTimer: NodeJS.Timeout | null = null;

function linkedPanels(): Record<string, LinkedPanel> {
  linked ??= readJson<Record<string, LinkedPanel>>(LINKED_FILE(), {});
  return linked;
}

function saveSoon() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      writeJson(LINKED_FILE(), linkedPanels());
    } catch {}
  }, 15_000);
  saveTimer.unref();
}

/** A request from a linked panel arrived: remember the panel, and the person if there is one. */
export function noteCaller(c: Caller, keyId: string, keyName: string) {
  const all = linkedPanels();
  const now = Date.now();
  const entry = (all[c.panelId] ??= { panelId: c.panelId, panel: c.panel, keyId, keyName, firstSeen: now, lastSeen: now, users: {} });
  const isNew = entry.lastSeen === now && entry.firstSeen === now;
  entry.panel = c.panel;
  entry.keyId = keyId;
  entry.keyName = keyName;
  // Saved at most every 15 s; the time only needs to be roughly right.
  if (now - entry.lastSeen > 60_000 || isNew) saveSoon();
  entry.lastSeen = now;
  if (c.user) {
    if (!entry.users[c.user] || now - entry.users[c.user] > 60_000) saveSoon();
    entry.users[c.user] = now;
  }
}

export function listLinkedPanels(): LinkedPanel[] {
  return Object.values(linkedPanels()).sort((a, b) => b.lastSeen - a.lastSeen);
}

/** A link key was removed: forget the panels that used it. */
export function forgetKey(keyId: string) {
  const all = linkedPanels();
  let changed = false;
  for (const [id, p] of Object.entries(all)) if (p.keyId === keyId) {
    delete all[id];
    changed = true;
  }
  if (changed) saveSoon();
}

// ---------- presence: who is looking at what ----------

export interface Presence {
  panelId: string;
  panel: string;
  user: string;
  /** The server they have open (this system's id), or null for the Fleet or another page. */
  serverId: string | null;
  /** The tab they're on, e.g. "Files" or "Console". */
  view: string | null;
  at: number;
}

/** Someone counts as here for this long after their last heartbeat (the page sends one every 20 s). */
const PRESENCE_TTL = 60_000;
const presence = new Map<string, Presence>();

function prune() {
  const cutoff = Date.now() - PRESENCE_TTL;
  let changed = false;
  for (const [k, p] of presence) if (p.at < cutoff) {
    presence.delete(k);
    changed = true;
  }
  return changed;
}

setInterval(() => {
  if (prune()) events.emit('team-presence');
}, 15_000).unref();

export function setPresence(p: Omit<Presence, 'at'>, gone = false) {
  const key = `${p.panelId}\u0000${p.user}`;
  const before = presence.get(key);
  if (gone) {
    if (presence.delete(key)) events.emit('team-presence');
    return;
  }
  presence.set(key, { ...p, view: p.view ? String(p.view).slice(0, 40) : null, at: Date.now() });
  if (!before || before.serverId !== p.serverId || before.view !== p.view) events.emit('team-presence');
}

export function listPresence(): Presence[] {
  prune();
  return [...presence.values()];
}

// ---------- recent activity ----------

export interface TeamActivity {
  at: number;
  who: string;
  panelId: string;
  /** The panel it came from (this one for its own people). */
  panel: string;
  what: string;
  serverId: string | null;
}

const recent: TeamActivity[] = [];

/** Something was done: kept briefly for the Team list and, unless it came from a node (which already told every
 *  panel), sent live. main.ts decides who may see it. */
export function noteActivity(a: TeamActivity & { node?: string }, emit = true) {
  recent.push(a);
  if (recent.length > 80) recent.splice(0, recent.length - 80);
  if (emit) events.emit('team-activity', a);
}

export function recentActivity(): TeamActivity[] {
  return recent.slice().reverse();
}
