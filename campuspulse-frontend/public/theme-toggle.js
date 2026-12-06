const STORAGE_KEY = 'campuspulse-theme';
const DARK_ROUTES = new Map([
  ['/feed', '/dark/feed'], ['/login', '/dark/login'], ['/directory/faculty', '/dark/directory/faculty'],
  ['/profile', '/dark/profile'], ['/study', '/dark/study'], ['/clubs', '/dark/clubs'],
]);
const DARK_MODE_ROUTES = new Map([...DARK_ROUTES].map(([light, dark]) => [dark, light]));

function readTheme() {
  try { return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'; }
  catch { return 'light'; }
}
function writeTheme(theme) {
  try { localStorage.setItem(STORAGE_KEY, theme); } catch {}
}
function updateBrowserThemeColor(theme) {
  if (!document.body?.classList.contains('landing-page')) return;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#17241e' : '#ffffff';
}
function routePair(pathname) {
  if (DARK_ROUTES.has(pathname)) return { light: pathname, dark: DARK_ROUTES.get(pathname) };
  if (DARK_MODE_ROUTES.has(pathname)) return { light: DARK_MODE_ROUTES.get(pathname), dark: pathname };
  const match = pathname.match(/^\/screens\/(light|dark)\/(feed|login|faculty|profile|study|clubs)\.html$/);
  if (!match) return null;
  const light = `/screens/light/${match[2]}.html`;
  const dark = `/screens/dark/${match[2]}.html`;
  return { light, dark };
}
function addThemeStyles() {
  if (document.getElementById('campuspulse-theme-styles')) return;
  const style = document.createElement('style');
  style.id = 'campuspulse-theme-styles';
  style.textContent = `
    .campuspulse-theme-toggle{position:fixed;right:20px;bottom:20px;z-index:10000;width:46px;height:46px;border:1px solid rgba(23,36,30,.18);border-radius:50%;display:grid;place-items:center;background:#17241e;color:#fffefa;box-shadow:0 8px 24px rgba(0,0,0,.18);font:600 20px/1 'DM Sans',sans-serif;cursor:pointer;transition:transform .22s cubic-bezier(.2,.72,.18,1),background-color .25s ease,color .25s ease,border-color .25s ease,box-shadow .25s ease}
    .campuspulse-theme-toggle:hover{transform:translateY(-2px) rotate(-6deg)}
    .header-actions>.campuspulse-theme-toggle{position:relative;right:auto;bottom:auto;z-index:6;flex:0 0 42px;width:42px;height:42px;border-color:rgba(23,36,30,.16);background:rgba(255,254,250,.66);color:#17241e;box-shadow:0 6px 20px rgba(23,36,30,.08);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
    .header-actions>.campuspulse-theme-toggle:hover{transform:translateY(-1px) rotate(-7deg);box-shadow:0 9px 22px rgba(23,36,30,.13)}
    html.dark .campuspulse-theme-toggle{background:#d8f078;color:#17241e;border-color:#d8f078}
    html.dark .header-actions>.campuspulse-theme-toggle{background:rgba(32,49,40,.68);color:#d8f078;border-color:rgba(216,240,120,.34);box-shadow:0 6px 20px rgba(0,0,0,.2)}
    .campuspulse-theme-reveal{position:fixed;z-index:20000;width:24px;height:24px;left:0;top:0;border-radius:50%;pointer-events:none;transform:scale(0);transform-origin:center;opacity:.9;background:rgba(23,36,30,.18);animation:campuspulse-radial-reveal .78s cubic-bezier(.2,.72,.18,1) forwards}
    .campuspulse-theme-reveal[data-direction="in"]{animation-direction:reverse;background:rgba(247,246,241,.2)}
    @keyframes campuspulse-radial-reveal{to{transform:scale(var(--reveal-scale));opacity:.9}}
    html::view-transition-group(root){animation-duration:.82s}
    html::view-transition-image-pair(root){isolation:isolate}
    html[data-theme-transition="to-dark"]::view-transition-old(root),html[data-theme-transition="to-light"]::view-transition-new(root){animation:none}
    html[data-theme-transition="to-dark"]::view-transition-new(root){animation:campuspulse-theme-expand .82s cubic-bezier(.2,.72,.18,1) both;opacity:.78}
    html[data-theme-transition="to-light"]::view-transition-old(root){animation:campuspulse-theme-contract .82s cubic-bezier(.2,.72,.18,1) both;opacity:.76}
    @keyframes campuspulse-theme-expand{from{clip-path:circle(0 at var(--theme-x) var(--theme-y));opacity:.62}to{clip-path:circle(var(--theme-radius) at var(--theme-x) var(--theme-y));opacity:.88}}
    @keyframes campuspulse-theme-contract{from{clip-path:circle(var(--theme-radius) at var(--theme-x) var(--theme-y));opacity:.76}to{clip-path:circle(0 at var(--theme-x) var(--theme-y));opacity:.9}}
    .header-actions>.campuspulse-theme-toggle:focus-visible{outline:3px solid #345f47;outline-offset:4px}
    html.dark .header-actions>.campuspulse-theme-toggle:focus-visible{outline-color:#d8f078}
    @media(max-width:700px){.header-actions>.campuspulse-theme-toggle{flex-basis:40px;width:40px;height:40px}}
    .site-header>.campuspulse-theme-toggle{position:relative;right:auto;bottom:auto;z-index:6;flex:0 0 42px;width:42px;height:42px;border-color:rgba(23,36,30,.16);background:rgba(255,254,250,.66);color:#17241e;box-shadow:0 6px 20px rgba(23,36,30,.08);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
    .site-header>.campuspulse-theme-toggle:hover{transform:translateY(-1px) rotate(-7deg);box-shadow:0 9px 22px rgba(23,36,30,.13)}
    html.dark .site-header>.campuspulse-theme-toggle{background:rgba(32,49,40,.68);color:#d8f078;border-color:rgba(216,240,120,.34);box-shadow:0 6px 20px rgba(0,0,0,.2)}
    .site-header>.campuspulse-theme-toggle:focus-visible{outline:3px solid #345f47;outline-offset:4px}
    html.dark .site-header>.campuspulse-theme-toggle:focus-visible{outline-color:#d8f078}
    @media(max-width:700px){.site-header>.campuspulse-theme-toggle{flex-basis:40px;width:40px;height:40px}}
    @media(prefers-reduced-motion:reduce){.campuspulse-theme-toggle{transition:none}.campuspulse-theme-reveal{display:none}html::view-transition-group(root){animation:none!important}html[data-theme-transition]::view-transition-new(root),html[data-theme-transition]::view-transition-old(root){animation:none!important}}
  `;
  document.head.append(style);
}
function updateToggle(button, theme) {
  button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  button.setAttribute('aria-pressed', String(theme === 'dark'));
  button.title = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  button.textContent = theme === 'dark' ? '☀' : '☾';
}
function applyTheme(theme) {
  writeTheme(theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
  updateBrowserThemeColor(theme);
  document.querySelectorAll('.campuspulse-theme-toggle').forEach(control => updateToggle(control, theme));
}
function transitionPoint(button) {
  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const farthestX = Math.max(x, window.innerWidth - x);
  const farthestY = Math.max(y, window.innerHeight - y);
  return { x, y, radius: Math.ceil(Math.hypot(farthestX, farthestY)) };
}
function clearTransition(root) {
  delete root.dataset.themeTransition;
  root.style.removeProperty('--theme-x');
  root.style.removeProperty('--theme-y');
  root.style.removeProperty('--theme-radius');
}
function addReveal(event, theme, onComplete, button) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !document.body) { onComplete(); return; }
  const { x, y, radius } = transitionPoint(button);
  const originRadius = 12;
  const reveal = document.createElement('span');
  reveal.className = 'campuspulse-theme-reveal';
  reveal.dataset.direction = theme === 'dark' ? 'out' : 'in';
  reveal.style.left = `${x - originRadius}px`;
  reveal.style.top = `${y - originRadius}px`;
  reveal.style.backgroundColor = theme === 'dark' ? 'rgba(23,36,30,.18)' : 'rgba(247,246,241,.2)';
  reveal.style.setProperty('--reveal-scale', String(Math.ceil(radius / originRadius) + 1));
  reveal.addEventListener('animationend', () => { reveal.remove(); onComplete(); }, { once: true });
  document.body.append(reveal);
}
function transitionTheme(event, button, theme, onComplete) {
  const root = document.documentElement;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { onComplete(); return; }

  if (typeof document.startViewTransition === 'function' && !routePair(location.pathname)) {
    const { x, y, radius } = transitionPoint(button);
    root.dataset.themeTransition = theme === 'dark' ? 'to-dark' : 'to-light';
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-radius', `${radius}px`);
    try {
      const transition = document.startViewTransition(onComplete);
      transition.finished.then(() => clearTransition(root), () => clearTransition(root));
      return;
    } catch {
      clearTransition(root);
    }
  }
  addReveal(event, theme, onComplete, button);
}
function mountControl() {
  let button = document.querySelector('.campuspulse-theme-toggle');
  if (!button) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'campuspulse-theme-toggle';
    button.dataset.campuspulseThemeToggle = '';
    const headerActions = document.querySelector('.header-actions');
    const header = document.querySelector('.site-header');
    if (headerActions) headerActions.append(button);
    else if (header) header.append(button);
    else document.body.append(button);
  }
  updateToggle(button, readTheme());
}

addThemeStyles();
const initialTheme = readTheme();
const pair = routePair(location.pathname);
if (pair && ((initialTheme === 'dark' && location.pathname === pair.light) || (initialTheme === 'light' && location.pathname === pair.dark))) {
  location.replace(initialTheme === 'dark' ? pair.dark : pair.light);
} else {
  document.documentElement.classList.toggle('dark', initialTheme === 'dark');
  updateBrowserThemeColor(initialTheme);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountControl, { once: true });
else mountControl();
document.addEventListener('click', (event) => {
  const button = event.target.closest('.campuspulse-theme-toggle');
  if (!button) return;
  event.preventDefault();
  const nextTheme = readTheme() === 'dark' ? 'light' : 'dark';
  const currentPair = routePair(location.pathname);
  if (currentPair) {
    transitionTheme(event, button, nextTheme, () => {
      writeTheme(nextTheme);
      location.assign(nextTheme === 'dark' ? currentPair.dark : currentPair.light);
    });
    return;
  }
  transitionTheme(event, button, nextTheme, () => applyTheme(nextTheme));
});
