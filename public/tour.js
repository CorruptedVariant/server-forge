// "Show me around": a short guided tour of HAMR's layout and why the name changed. Offered on the rename notice and the
// What's new screen, and always in the account menu. One part of the page is lit at a time with a card beside it;
// steps for parts this account can't see (or that are hidden on a narrow window) are skipped.
const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const STEPS = [
  {
    go: 'fleet',
    target: '.topbar .brand',
    title: 'Server Forge is now HAMR',
    text: 'Same app, same servers, same settings: just a new name, layout and logo. HAMR stands for Hosting And Mod Relay, which is what it does: it hosts your game servers on your own PCs and relays their mods to your players.',
  },
  {
    target: '#brandLogo',
    title: 'The logo is live',
    text: 'The two racks show your first 12 servers, one light each: green while running, blinking amber while starting or stopping, blue while installing, red if one crashed. While any server runs, data flows across the link between the racks. You see the same lights on the taskbar.',
  },
  {
    target: '#btnFleet',
    title: 'Fleet: your home page',
    text: 'Every system and every server at a glance, with each system’s CPU and RAM. The red number counts what needs you. On the Fleet page you can drag a server onto another system to move it there.',
  },
  {
    target: '#btnSystems',
    also: ['#btnBackups', '#btnUpdates', '#btnAccounts'],
    title: 'Places, by name',
    text: 'Systems, Backups, Updates and Accounts used to be buried in Settings. Now each one is a click away. Updates gets a dot when a new version is ready.',
  },
  {
    target: '#btnAi',
    title: 'Assistant',
    text: 'Claude or ChatGPT, helping you run your servers from inside HAMR. It only shows once AI is turned on in Settings.',
  },
  {
    target: '#btnFind',
    title: 'Find anything',
    text: 'Press Ctrl+K anywhere to jump straight to a server by its name, game or system.',
  },
  {
    target: '#topRings',
    title: 'Live totals',
    text: 'How many servers are up, and how many players are online across all of them.',
  },
  {
    target: '#btnTheme',
    title: 'Look and colour',
    text: 'Moved here from the bottom of the server list. Pick Neon blue, Orange or Graphite (the same three colours as VAYTA) or your own, and switch between Classic UI and Neon UI.',
  },
  {
    target: '#btnSettings',
    also: ['#btnUser'],
    title: 'Settings and your account',
    text: 'The gear opens Settings. The person icon has your account, Help, Log out and the version number, which used to sit across the top right. You can take this tour again from there too.',
  },
  {
    target: '.sidebar',
    title: 'Your systems and servers',
    text: 'Servers are listed under the system they run on, each with a status light and its player count. Click a system’s name to fold it away. “+ New server” and “Import” are at the top, and “+ Link” adds another system.',
  },
  {
    target: '#sidePanel',
    title: 'The side panel',
    text: 'On the Fleet page it lists what needs you: crashes, offline systems, warnings and updates. On a server it shows who’s playing, chat and recent events. Hide folds it away; Pop out puts it in its own window.',
  },
  {
    go: 'server',
    target: '#svHead',
    title: 'A server’s page',
    text: 'Its status and how long it’s been up sit next to its name. Restart, Stop and Move are on the right (Start while it’s stopped). Files and the restart countdown are in the ⋯ menu.',
  },
  {
    target: '#tabs',
    title: 'The same tabs',
    text: 'Everything you had is still here, in the same tabs. Overview now opens with what’s happening right now and a quick console you can type into.',
  },
  {
    go: 'fleet',
    target: null,
    title: 'Why the change?',
    text: 'HAMR says what the app does, and the player app is now HAMR Mods to match. The new layout follows the same design as VAYTA, so the apps feel like one family: fewer hidden menus, and everything you use often is in plain sight. That’s the tour. You can take it again from the account menu (top right).',
  },
];

let overlay = null;
let hole = null;
let tip = null;
let steps = [];
let index = 0;
let busy = false;

function shown(sel) {
  const node = sel && document.querySelector(sel);
  if (!node || node.closest('[hidden]')) return null;
  const r = node.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? node : null;
}

/** The box around the step's target, plus any extra parts it covers (e.g. the four places in the top bar). */
function areaOf(step) {
  const nodes = [step.target, ...(step.also ?? [])].map(shown).filter(Boolean);
  if (!nodes.length) return null;
  const rs = nodes.map((n) => n.getBoundingClientRect());
  const left = Math.min(...rs.map((r) => r.left));
  const top = Math.min(...rs.map((r) => r.top));
  return { left, top, right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) };
}

async function goTo(where) {
  if (where === 'fleet' && $('emptyState')?.hidden) {
    $('btnFleet').click();
    await wait(450);
  }
  if (where === 'server' && $('serverView')?.hidden) {
    const link = document.querySelector('#serverList a[href^="#"]:not(.storage-link)');
    if (!link) return false;
    link.click();
    await wait(1000);
  }
  return true;
}

function place() {
  const step = steps[index];
  if (!step || !overlay) return;
  const pad = 6;
  const a = step.target ? areaOf(step) : null;
  const W = innerWidth;
  const H = innerHeight;
  tip.style.visibility = 'hidden';
  tip.style.left = '0px';
  tip.style.top = '0px';
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  if (!a) {
    hole.hidden = true;
    overlay.classList.add('dim');
    tip.style.left = `${Math.round((W - tw) / 2)}px`;
    tip.style.top = `${Math.round((H - th) / 2)}px`;
  } else {
    hole.hidden = false;
    overlay.classList.remove('dim');
    const box = { left: a.left - pad, top: a.top - pad, width: a.right - a.left + pad * 2, height: a.bottom - a.top + pad * 2 };
    Object.assign(hole.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    let x;
    let y;
    if (box.height > H * 0.45) {
      // Tall parts (the server list, the side panel): the card goes beside them.
      x = box.left + box.width + 14 + tw < W ? box.left + box.width + 14 : box.left - tw - 14;
      y = Math.min(Math.max(box.top + 30, 12), H - th - 12);
    } else {
      x = Math.min(Math.max(box.left, 12), W - tw - 12);
      y = box.top + box.height + 12 + th < H ? box.top + box.height + 12 : box.top - th - 12;
    }
    tip.style.left = `${Math.round(Math.max(12, x))}px`;
    tip.style.top = `${Math.round(Math.max(12, y))}px`;
  }
  tip.style.visibility = '';
}

async function show(i, dir = 1) {
  if (busy) return;
  busy = true;
  try {
    // Skip anything this account can't see, or that's hidden on this window size.
    while (i >= 0 && i < steps.length) {
      const step = steps[i];
      if (step.go && !(await goTo(step.go))) {
        i += dir;
        continue;
      }
      if (!step.target || areaOf(step)) break;
      i += dir;
    }
    if (i < 0) i = 0;
    if (i >= steps.length) return end();
    index = i;
    const step = steps[i];
    tip.querySelector('.tour-step').textContent = `${steps.indexOf(step) + 1} of ${steps.length}`;
    tip.querySelector('h3').textContent = step.title;
    tip.querySelector('p').textContent = step.text;
    tip.querySelector('.tour-back').hidden = i === 0;
    const last = !steps.slice(i + 1).some((s) => !s.target || s.go || areaOf(s));
    tip.querySelector('.tour-next').textContent = last ? 'Finish' : 'Next';
    tip.querySelector('.tour-skip').hidden = last;
    place();
    tip.querySelector('.tour-next').focus();
  } finally {
    busy = false;
  }
}

function end() {
  overlay?.remove();
  overlay = hole = tip = null;
  removeEventListener('resize', place);
  document.removeEventListener('keydown', keys, true);
}

function keys(e) {
  if (!overlay || document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape') end();
  else if (e.key === 'ArrowRight') show(index + 1, 1);
  else if (e.key === 'ArrowLeft') show(index - 1, -1);
  else return;
  e.preventDefault();
  e.stopPropagation();
}

function start() {
  end();
  for (const id of ['themePop', 'userPop', 'morePop', 'findPop']) if ($(id)) $(id).hidden = true;
  steps = STEPS;
  overlay = document.createElement('div');
  overlay.className = 'tour';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Tour of HAMR');
  hole = document.createElement('div');
  hole.className = 'tour-hole';
  tip = document.createElement('div');
  tip.className = 'tour-tip';
  tip.innerHTML = '<span class="tour-step"></span><h3></h3><p></p><div class="tour-actions"><button type="button" class="small ghost tour-skip">Skip the tour</button><span class="spacer"></span><button type="button" class="small tour-back">Back</button><button type="button" class="small primary tour-next">Next</button></div>';
  tip.querySelector('.tour-skip').addEventListener('click', end);
  tip.querySelector('.tour-back').addEventListener('click', () => show(index - 1, -1));
  tip.querySelector('.tour-next').addEventListener('click', () => show(index + 1, 1));
  overlay.append(hole, tip);
  document.body.appendChild(overlay);
  addEventListener('resize', place);
  document.addEventListener('keydown', keys, true);
  show(0, 1);
}

// Started from the rename notice and What's new (after they close), and from the account menu.
/** Waits until the startup notices (rename, What's new, old link codes) are done and no window is open over the page. */
async function whenClear() {
  if (!window.hamrStartupDone && !$('viewApp')?.hidden) await Promise.race([new Promise((r) => addEventListener('hamr-startup-done', r, { once: true })), wait(8000)]);
  for (;;) {
    await wait(250);
    if (!document.querySelector('dialog[open]')) {
      await wait(400); // a notice may open right after another one closes
      if (!document.querySelector('dialog[open]')) return;
    }
  }
}
window.hamrTour = { start: () => whenClear().then(start) };
$('btnTour')?.addEventListener('click', () => window.hamrTour.start());
$('whatsNewTour')?.addEventListener('click', () => {
  $('whatsNewDialog').close();
  window.hamrTour.start();
});
