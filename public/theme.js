// Colour themes, matched one-to-one with VAYTA: three ready-made ones (Neon blue, Orange, Graphite) plus any colour from
// the wheel. Each sets the accent, its lighter partner, the three colours of a filled button (g1-g3) and the second
// backdrop glow; Graphite also swaps the neutral surfaces for VAYTA's graphite ones. Runs before the page draws (no
// flash), and every page of the app (and other windows) follows a change straight away.
(function () {
  const KEY = 'sf-theme';
  // Copied from VAYTA (ui/uimode.js for Neon blue and Orange, design/vayta-concepts/r2/colors.js for Graphite): keep
  // these values identical in both apps.
  const PRESETS = Object.freeze({
    neon: { name: 'Neon blue', accent: '#2bc8e8', accent2: '#9df3ee', g: ['#8ff5e4', '#2fd3c0', '#3b8cf5'], logo: ['#c9fff4', '#2fd3c0', '#2a7df0'], logoBg: '#06131a', glow2: '#2a5cf0', onAccent: '#04121a' },
    orange: { name: 'Orange', accent: '#fa9549', accent2: '#ffb377', g: ['#ffb070', '#fa8a3c', '#ff6f6f'], logo: ['#ffd8b0', '#fa8f3f', '#ff4f6a'], logoBg: '#150c0a', glow2: '#7a5cff', onAccent: '#1a0d04' },
    graphite: { name: 'Graphite', accent: '#8b5cf6', accent2: '#67e8f9', g: ['#a78bfa', '#8b5cf6', '#22d3ee'], logo: ['#ede4ff', '#8b5cf6', '#22d3ee'], logoBg: '#0d0b18', glow2: '#22d3ee', onAccent: '#ffffff', surfaces: 'graphite' },
  });
  const DEFAULT = { preset: 'neon', accent: PRESETS.neon.accent };

  const lighten = (hex, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) + (255 - parseInt(hex.slice(i, i + 2), 16)) * t).toString(16).padStart(2, '0')).join('');
  const darken = (hex, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
  const bright = (hex) => parseInt(hex.slice(1, 3), 16) * 0.299 + parseInt(hex.slice(3, 5), 16) * 0.587 + parseInt(hex.slice(5, 7), 16) * 0.114 > 105;
  /** Hue (0-359) of a #rrggbb colour: the colour wheel's position, and what the logo is turned by. */
  function hueOf(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    if (!d) return 0;
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return Math.round((h * 60 + 360) % 360);
  }
  /** The wheel's colour for a hue: as vivid as the ready-made accents. */
  function fromHue(hue) {
    const s = 0.84, l = 0.58, c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((hue / 60) % 2) - 1)), m = l - c / 2;
    const [r, g, b] = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
    return '#' + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
  }

  function read() {
    try {
      const t = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (t && (PRESETS[t.preset] || /^#[0-9a-f]{6}$/i.test(t.accent ?? ''))) return t;
      // Before 0.15 the theme was a hue (th-hue). Keep a chosen colour; the old default blue becomes Neon blue.
      const old = localStorage.getItem('th-hue');
      if (old !== null && Number(old) !== 214 && Number.isFinite(Number(old))) return { preset: 'custom', accent: fromHue(Number(old)) };
    } catch {}
    return { ...DEFAULT };
  }
  /** Everything a theme sets, worked out (custom colours get their partners the way VAYTA works them out). */
  function resolve(t) {
    const p = PRESETS[t.preset];
    if (p) return { ...p, id: t.preset };
    const a = t.accent.toLowerCase();
    return { id: 'custom', name: 'Custom', accent: a, accent2: lighten(a, 0.35), g: [lighten(a, 0.25), a, darken(a, 0.18)], logo: [lighten(a, 0.65), a, darken(a, 0.3)], logoBg: darken(a, 0.92), glow2: '#7a5cff' };
  }
  function apply(t) {
    const r = resolve(t);
    const root = document.documentElement;
    const set = (k, v) => root.style.setProperty(k, v);
    set('--accent', r.accent);
    set('--accent2', r.accent2);
    r.g.forEach((c, i) => set(`--g${i + 1}`, c));
    set('--glow2', r.glow2);
    set('--onAccent', r.onAccent ?? (bright(r.accent) ? '#10100c' : '#ffffff'));
    r.logo.forEach((c, i) => set(`--logo${i + 1}`, c));
    set('--logoBg', r.logoBg);
    set('--accent-strong', darken(r.accent, 0.28));
    set('--accent-strong-border', darken(r.accent, 0.12));
    set('--hue', String(hueOf(r.accent)));
    root.classList.toggle('theme-graphite', r.surfaces === 'graphite');
    root.dataset.theme = r.id;
  }
  window.sfTheme = {
    presets: PRESETS,
    get: read,
    resolve: () => resolve(read()),
    hueOf,
    fromHue,
    set(t) {
      localStorage.setItem(KEY, JSON.stringify(t));
      apply(t);
      window.dispatchEvent(new CustomEvent('sf-theme', { detail: resolve(t) }));
    },
  };
  apply(read());
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    apply(read());
    window.dispatchEvent(new CustomEvent('sf-theme', { detail: resolve(read()) }));
  });
})();
