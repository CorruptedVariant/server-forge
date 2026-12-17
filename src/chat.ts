// In-game chat history per server: messages read from the console ([THCHAT] lines from the Bedrock relay pack) and
// messages sent from the panel. Kept in data/servers/<id>/chat.jsonl (the newest 300 also in memory) and announced
// on the 'chat' event, which the live stream passes on (Watcher uses it to mirror chat to Discord).
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, renameSync } from 'node:fs';
import path from 'node:path';
import { dataPath } from './store.ts';
import { events } from './events.ts';

export interface ChatMessage {
  /** When it was sent (ms). */
  t: number;
  /** 'game' = typed in the game; 'panel' = sent from HAMR (panel, API key, Discord via Watcher...). */
  from: 'game' | 'panel';
  name: string;
  text: string;
  /** For panel messages: where it came from ("Panel", "Discord", an API key's name...). */
  via?: string;
  /** A private panel message: only this player saw it in game. */
  to?: string;
  /** For panel messages: the sender's id where they wrote it (e.g. their Discord user id), as the poster said. */
  userId?: string;
  /** For panel messages sent with an API key: that key's id (unforgeable: set by HAMR, not the poster). */
  byKey?: string;
  /** Sent by a muted player: held back in the game (only the panel sees it). */
  muted?: boolean;
  /** For game messages: which relay wrote the line ('th' = HAMR's relay pack / older Admin Core, 'ac' = Admin Core). */
  src?: 'th' | 'ac';
}

// Chat lines come tagged by whoever wrote them: [THCHAT] from HAMR's own relay pack (and Admin Core before its rename),
// [ACCHAT] from Admin Core's relay (it re-sends chat itself, so native chat events miss it). Same JSON after either.
// "[THCHAT-READY]" (the relay's start-up line) doesn't match: the tag must close right after CHAT.
const TAG_RE = /\[(TH|AC)[ _-]?CHAT\]/i;
/** Two sources writing the same message (HAMR's relay and Admin Core's) within this long count as one. */
const SAME_MSG_MS = 3000;
const KEEP = 300;
const MAX_FILE = 5 * 1024 * 1024;
const cache = new Map<string, ChatMessage[]>();
/** Game messages that already absorbed the other relay's copy of themselves. */
const paired = new WeakSet<ChatMessage>();

const fileOf = (id: string) => dataPath('servers', id, 'chat.jsonl');

/** A [THCHAT] / [ACCHAT] console line as a chat message, or null. */
export function parseChatLine(line: string): ChatMessage | null {
  const m = TAG_RE.exec(line);
  if (!m) return null;
  try {
    const d = JSON.parse(line.slice(m.index + m[0].length).trim());
    if (typeof d?.n !== 'string' || typeof d?.m !== 'string') return null;
    const src = m[1].toLowerCase() as 'th' | 'ac';
    return { t: Number(d.t) || Date.now(), from: 'game', name: d.n.slice(0, 64), text: d.m.slice(0, 2000), src, ...(d.x ? { muted: true } : {}) };
  } catch {
    return null;
  }
}

export function readChat(id: string, limit = 200): ChatMessage[] {
  return history(id).slice(-limit);
}

/** The cached history itself (loaded from disk the first time); recordChat adds to this array. */
function history(id: string): ChatMessage[] {
  let list = cache.get(id);
  if (!list) {
    list = [];
    if (existsSync(fileOf(id))) {
      for (const line of readFileSync(fileOf(id), 'utf-8').split('\n').slice(-KEEP)) {
        try {
          if (line.trim()) list.push(JSON.parse(line));
        } catch {}
      }
    }
    cache.set(id, list);
  }
  return list;
}

/**
 * Saves a message and announces it. Game messages at or before the newest one already saved are skipped: after a panel
 * restart the whole server log is read again, and those messages are already in the history.
 */
export function recordChat(id: string, msg: ChatMessage) {
  const list = history(id);
  if (msg.from === 'game') {
    const lastGame = [...list].reverse().find((m) => m.from === 'game');
    if (lastGame && msg.t <= lastGame.t) return;
    // HAMR's relay pack and Admin Core can both report one message; keep the first, drop the other relay's copy.
    // Each message pairs with at most one copy, so a player really repeating themselves still shows twice.
    if (msg.src) {
      const twin = list.find((m) => m.from === 'game' && m.src && m.src !== msg.src && !paired.has(m) && m.name === msg.name && m.text === msg.text && Math.abs(msg.t - m.t) <= SAME_MSG_MS);
      if (twin) {
        paired.add(twin);
        return;
      }
    }
  }
  list.push(msg);
  if (list.length > KEEP) list.splice(0, list.length - KEEP);
  try {
    const file = fileOf(id);
    mkdirSync(path.dirname(file), { recursive: true });
    if (existsSync(file) && statSync(file).size > MAX_FILE) renameSync(file, file.replace(/\.jsonl$/, '.old.jsonl'));
    appendFileSync(file, `${JSON.stringify(msg)}\n`);
  } catch {}
  events.emit('chat', id, msg);
}
