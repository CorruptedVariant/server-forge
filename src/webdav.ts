// "Open in Explorer" for any server, including servers on other systems (nodes): a small WebDAV bridge on this
// panel's local address (127.0.0.1 only, never the remote-access listener). Windows Explorer opens
//   \\localhost@<port>\DavWWWRoot\dav\<link>\
// and every file operation becomes a call to this panel's own Files API, made with the session of the person who
// asked for the link. So permissions, the audit log and passing through to nodes all work exactly as in the Files tab.
//
// A link is a random token tied to one server and one signed-in session, valid for 12 hours (or until that person logs
// out). Windows' WebDAV client (the WebClient service) limits downloads to 50 MB unless that's raised in the registry.

import http from 'node:http';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { execFile } from 'node:child_process';

interface DavLink {
  serverId: string;
  serverName: string;
  session: string;
  expires: number;
}

const LIFETIME = 12 * 60 * 60 * 1000;
const links = new Map<string, DavLink>();
let apiPort = 0;
let cookieName = '';

export function initDav(port: number, cookie: string) {
  apiPort = port;
  cookieName = cookie;
}

/** A new Explorer link for one server, acting as the given session. */
export function makeDavLink(serverId: string, serverName: string, session: string) {
  const now = Date.now();
  for (const [t, l] of links) if (l.expires < now) links.delete(t);
  // Reuse a live link for the same server and session, so Explorer's window (and its cache) stays valid.
  let token = [...links.entries()].find(([, l]) => l.serverId === serverId && l.session === session)?.[0];
  if (!token) {
    token = randomBytes(18).toString('base64url');
    links.set(token, { serverId, serverName, session, expires: now + LIFETIME });
  }
  const folder = `dav\\${token}`;
  return {
    unc: `\\\\localhost@${apiPort}\\DavWWWRoot\\${folder}`,
    url: `http://localhost:${apiPort}/dav/${token}/`,
    expires: links.get(token)!.expires,
  };
}

/** Windows' WebDAV client (the WebClient service) starts stopped, and opening a folder from the desktop app doesn't
 *  wake it. Connecting once with `net use` (no drive letter) does; the connection is dropped again straight away. */
export async function wakeWebClient(url: string) {
  if (process.platform !== 'win32') return;
  const run = (args: string[]) =>
    new Promise<void>((resolve) => {
      execFile('net', args, { timeout: 20_000, windowsHide: true }, () => resolve());
    });
  await run(['use', url]);
  await run(['use', url, '/delete', '/y']);
}

/** Methods only WebDAV uses: these never reach the rest of the panel. */
const DAV_METHODS = new Set(['OPTIONS', 'PROPFIND', 'PROPPATCH', 'MKCOL', 'LOCK', 'UNLOCK', 'MOVE', 'COPY']);

export function isDavRequest(req: http.IncomingMessage, pathname: string) {
  return pathname === '/dav' || pathname.startsWith('/dav/') || DAV_METHODS.has(req.method ?? '');
}

// ---------- calling this panel's own API as the link's person ----------

function api(link: DavLink, method: string, sub: string, opts: { query?: Record<string, string>; json?: unknown; body?: NodeJS.ReadableStream; headers?: Record<string, string> } = {}): Promise<http.IncomingMessage> {
  const q = opts.query ? `?${new URLSearchParams(opts.query)}` : '';
  const headers: Record<string, string> = {
    Host: `127.0.0.1:${apiPort}`,
    Cookie: `${cookieName}=${link.session}`,
    'X-Panel': '1',
    ...opts.headers,
  };
  if (opts.json !== undefined) headers['Content-Type'] = 'application/json';
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: apiPort, method, path: `/api/servers/${encodeURIComponent(link.serverId)}/files${sub}${q}`, headers }, resolve);
    req.on('error', reject);
    if (opts.body) {
      opts.body.on('error', (err) => req.destroy(err));
      opts.body.pipe(req);
    } else req.end(opts.json !== undefined ? JSON.stringify(opts.json) : undefined);
  });
}

async function apiJson<T>(link: DavLink, method: string, sub: string, opts: Parameters<typeof api>[3] = {}): Promise<{ status: number; data: T }> {
  const res = await api(link, method, sub, opts);
  const chunks: Buffer[] = [];
  for await (const c of res) chunks.push(c as Buffer);
  let data: unknown = null;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString('utf-8') || 'null');
  } catch {}
  return { status: res.statusCode ?? 502, data: data as T };
}

interface Entry {
  name: string;
  type: 'dir' | 'file';
  size: number | null;
  modified: number | null;
}

async function listDir(link: DavLink, rel: string) {
  return apiJson<{ entries?: Entry[]; error?: string }>(link, 'GET', '', { query: { path: rel } });
}

/** What's at `rel`: the root and folders are collections. null = not there. */
async function stat(link: DavLink, rel: string): Promise<Entry | null> {
  if (!rel) return { name: '', type: 'dir', size: null, modified: null };
  const parent = path.posix.dirname(rel);
  const r = await listDir(link, parent === '.' ? '' : parent);
  if (r.status !== 200) return null;
  const name = path.posix.basename(rel).toLowerCase();
  return r.data.entries?.find((e) => e.name.toLowerCase() === name) ?? null;
}

// ---------- WebDAV answers ----------

const xmlEscape = (s: string) => s.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!);
const hrefOf = (parts: string[]) => '/' + parts.map((p) => encodeURIComponent(p)).join('/');

function propXml(href: string, e: Entry, displayName: string) {
  const dir = e.type === 'dir';
  const mod = new Date(e.modified ?? Date.now());
  return (
    `<D:response><D:href>${xmlEscape(href + (dir && !href.endsWith('/') ? '/' : ''))}</D:href><D:propstat><D:prop>` +
    `<D:displayname>${xmlEscape(displayName)}</D:displayname>` +
    `<D:resourcetype>${dir ? '<D:collection/>' : ''}</D:resourcetype>` +
    (dir ? '' : `<D:getcontentlength>${e.size ?? 0}</D:getcontentlength><D:getcontenttype>application/octet-stream</D:getcontenttype>`) +
    `<D:getlastmodified>${mod.toUTCString()}</D:getlastmodified><D:creationdate>${mod.toISOString()}</D:creationdate>` +
    `</D:prop><D:status>HTTP/1.1 200 OK</D:status></D:propstat></D:response>`
  );
}

function multistatus(res: http.ServerResponse, inner: string) {
  const body = `<?xml version="1.0" encoding="utf-8"?><D:multistatus xmlns:D="DAV:">${inner}</D:multistatus>`;
  res.writeHead(207, { 'Content-Type': 'application/xml; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function plain(res: http.ServerResponse, status: number, text = '') {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': Buffer.byteLength(text) });
  res.end(text);
}

/** The panel's answer status, turned into WebDAV's (its JSON error becomes the text). */
function relay(res: http.ServerResponse, r: { status: number; data: unknown }, ok: number) {
  if (r.status >= 200 && r.status < 300) return plain(res, ok);
  plain(res, r.status === 401 ? 403 : r.status, (r.data as { error?: string })?.error ?? '');
}

const ALLOW = 'OPTIONS, GET, HEAD, PUT, DELETE, PROPFIND, PROPPATCH, MKCOL, MOVE, LOCK, UNLOCK';

export async function handleDav(req: http.IncomingMessage, res: http.ServerResponse, pathname: string) {
  const method = req.method ?? 'GET';
  // Windows asks about every folder on the way down (/, /dav, …) before opening the link.
  if (method === 'OPTIONS') {
    res.writeHead(200, { DAV: '1, 2', 'MS-Author-Via': 'DAV', Allow: ALLOW, 'Content-Length': 0 });
    return res.end();
  }
  const parts = pathname.split('/').filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  if (parts[0] !== 'dav' || parts.length < 2) {
    if (method === 'PROPFIND') return multistatus(res, propXml(hrefOf(parts), { name: '', type: 'dir', size: null, modified: null }, parts.at(-1) ?? ''));
    return plain(res, 404);
  }
  const link = links.get(parts[1]);
  if (!link || link.expires < Date.now()) {
    if (link) links.delete(parts[1]);
    return plain(res, 404, 'This Explorer link has expired. Open it again from the Files tab in HAMR.');
  }
  const relParts = parts.slice(2);
  if (relParts.some((p) => p === '..' || p === '.' || /[\\:]/.test(p))) return plain(res, 400);
  const rel = relParts.join('/');
  const base = parts.slice(0, 2);
  // Desktop.ini, thumbs and other Explorer probes: say they're not there without asking the server.
  const lower = (relParts.at(-1) ?? '').toLowerCase();
  const probe = ['desktop.ini', 'thumbs.db', 'folder.jpg', 'folder.gif', 'autorun.inf'].includes(lower);

  try {
    switch (method) {
      case 'PROPFIND': {
        if (probe) return plain(res, 404);
        const e = await stat(link, rel);
        if (!e) return plain(res, 404);
        const depth = String(req.headers.depth ?? '1');
        let out = propXml(hrefOf([...base, ...relParts]), e, relParts.at(-1) ?? link.serverName);
        if (e.type === 'dir' && depth !== '0') {
          const r = await listDir(link, rel);
          if (r.status !== 200) return relay(res, r, 207);
          for (const c of r.data.entries ?? []) out += propXml(hrefOf([...base, ...relParts, c.name]), c, c.name);
        }
        req.resume();
        return multistatus(res, out);
      }
      case 'GET':
      case 'HEAD': {
        const e = await stat(link, rel);
        if (!e) return plain(res, 404);
        if (e.type === 'dir') return plain(res, 200, `${link.serverName}: open this folder in Explorer.`);
        const up = await api(link, 'GET', '/download', { query: { path: rel } });
        if (up.statusCode !== 200) {
          up.resume();
          return plain(res, up.statusCode === 401 ? 403 : up.statusCode ?? 502);
        }
        const headers: Record<string, string> = { 'Content-Type': 'application/octet-stream', 'Last-Modified': new Date(e.modified ?? Date.now()).toUTCString() };
        if (up.headers['content-length']) headers['Content-Length'] = String(up.headers['content-length']);
        res.writeHead(200, headers);
        if (method === 'HEAD') {
          up.destroy();
          return res.end();
        }
        up.pipe(res);
        return await new Promise<void>((r) => {
          up.on('end', r);
          up.on('error', () => r());
          res.on('close', () => {
            up.destroy();
            r();
          });
        });
      }
      case 'PUT': {
        if (!rel) return plain(res, 403);
        const parent = path.posix.dirname(rel);
        const r = await apiJson(link, 'POST', '/upload', {
          query: { path: parent === '.' ? '' : parent },
          body: req,
          headers: { 'Content-Type': 'application/octet-stream', 'X-Filename': encodeURIComponent(path.posix.basename(rel)) },
        });
        return relay(res, r, 201);
      }
      case 'DELETE': {
        if (!rel) return plain(res, 403);
        req.resume();
        return relay(res, await apiJson(link, 'POST', '/delete', { json: { path: rel } }), 204);
      }
      case 'MKCOL': {
        if (!rel) return plain(res, 405);
        req.resume();
        const parent = path.posix.dirname(rel);
        return relay(res, await apiJson(link, 'POST', '/mkdir', { json: { path: parent === '.' ? '' : parent, name: path.posix.basename(rel) } }), 201);
      }
      case 'MOVE': {
        req.resume();
        const dest = String(req.headers.destination ?? '');
        let destPath: string;
        try {
          destPath = decodeURIComponent(new URL(dest, 'http://localhost').pathname);
        } catch {
          return plain(res, 400);
        }
        const destParts = destPath.split('/').filter(Boolean);
        if (destParts[0] !== 'dav' || destParts[1] !== parts[1] || !rel) return plain(res, 502);
        const destRel = destParts.slice(2).join('/');
        // Renaming in place is what the Files API can do; moving to another folder isn't (yet).
        if (path.posix.dirname(destRel) !== path.posix.dirname(rel)) return plain(res, 403, 'Moving to another folder is not supported here: copy and delete instead.');
        return relay(res, await apiJson(link, 'POST', '/rename', { json: { path: rel, name: path.posix.basename(destRel) } }), 201);
      }
      case 'LOCK': {
        // Nothing is really locked (the Files tab doesn't lock either); Windows and Office just need an answer.
        req.resume();
        const token = `opaquelocktoken:${randomBytes(12).toString('hex')}`;
        const body =
          `<?xml version="1.0" encoding="utf-8"?><D:prop xmlns:D="DAV:"><D:lockdiscovery><D:activelock>` +
          `<D:locktype><D:write/></D:locktype><D:lockscope><D:exclusive/></D:lockscope><D:depth>0</D:depth>` +
          `<D:timeout>Second-3600</D:timeout><D:locktoken><D:href>${token}</D:href></D:locktoken>` +
          `</D:activelock></D:lockdiscovery></D:prop>`;
        res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Lock-Token': `<${token}>`, 'Content-Length': Buffer.byteLength(body) });
        return res.end(body);
      }
      case 'UNLOCK':
        req.resume();
        return plain(res, 204);
      case 'PROPPATCH':
        // Windows sets file times after copying; the server keeps its own, so just say yes.
        req.resume();
        return multistatus(res, `<D:response><D:href>${xmlEscape(hrefOf(parts))}</D:href><D:propstat><D:prop/><D:status>HTTP/1.1 200 OK</D:status></D:propstat></D:response>`);
      default:
        req.resume();
        res.writeHead(405, { Allow: ALLOW, 'Content-Length': 0 });
        return res.end();
    }
  } catch (err) {
    if (!res.headersSent) plain(res, 502, (err as Error).message);
    else res.destroy();
  }
}
