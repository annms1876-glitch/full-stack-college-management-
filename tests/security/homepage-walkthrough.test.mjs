import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('homepage walkthrough is accessible, responsive, and backed by an editable 15-second HyperFrames composition', async () => {
  const [home, styles, composition] = await Promise.all([
    read('campuspulse-frontend/public/home.html'),
    read('campuspulse-frontend/public/walkthrough.css'),
    read('campuspulse-frontend/campuspulse-walkthrough/index.html'),
  ]);

  assert.match(home, /<video[^>]*controls[^>]*muted[^>]*autoplay[^>]*playsinline/);
  assert.match(home, /poster="\/assets\/campuspulse-walkthrough\.jpg"/);
  assert.match(home, /<source src="\/assets\/campuspulse-walkthrough\.mp4" type="video\/mp4">/);
  assert.match(home, /aria-describedby="walkthrough-description"/);
  assert.match(home, /prefers-reduced-motion: reduce/);
  assert.match(home, /walkthrough\.pause\(\)/);
  assert.match(styles, /aspect-ratio: 16 \/ 9/);
  assert.match(styles, /@media \(max-width: 950px\)/);
  assert.match(styles, /photo-caption \{ display: none; \}/);
  assert.match(composition, /data-duration="15"/);
  assert.match(composition, /window\.__timelines\.main = timeline/);
});

test('landing page keeps account-driven access clear and provides a keyboard skip path', async () => {
  const home = await read('campuspulse-frontend/public/home.html');

  assert.match(home, /<a class="skip-link" href="#main-content">Skip to content<\/a>/);
  assert.match(home, /<main id="main-content" tabindex="-1">/);
  assert.match(home, /Access follows your account—not a role picker\./);
  assert.match(home, /Create a student account/);
  assert.match(home, /Faculty sign in with an administrator-approved account/);
  assert.match(home, /Admin sign in with an administrator-approved account/);
  assert.match(home, /addEventListener\('keydown'/);
});

test('landing page uses an ordered three-step tour and accessible shared design tokens', async () => {
  const [home, styles] = await Promise.all([
    read('campuspulse-frontend/public/home.html'),
    read('campuspulse-frontend/public/home.css'),
  ]);

  assert.match(home, /<ol class="feature-strip"/);
  assert.equal((home.match(/class="feature-item"/g) || []).length, 3);
  assert.match(styles, /--space-4:\s*16px/);
  assert.match(styles, /--type-body-sm:\s*14px/);
  assert.match(styles, /--color-text-muted:\s*#556359/i);
  assert.match(styles, /:focus-visible/);

  const contrast = (foreground, background) => {
    const luminance = (hex) => {
      const channels = hex.match(/[0-9a-f]{2}/gi).map((part) => parseInt(part, 16) / 255);
      const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
      return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
    };
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };

  assert.ok(contrast('#556359', '#ffffff') >= 4.5, 'muted body text must meet WCAG AA on the white light theme');
});

test('light landing theme is white and nav controls share a transparent header action row', async () => {
  const [home, styles, themeToggle] = await Promise.all([
    read('campuspulse-frontend/public/home.html'),
    read('campuspulse-frontend/public/home.css'),
    read('campuspulse-frontend/public/theme-toggle.js'),
  ]);

  assert.match(home, /<div class="header-actions">/);
  assert.match(home, /<meta name="theme-color" content="#ffffff">/);
  assert.match(styles, /html:not\(\.dark\) body\.landing-page/);
  assert.match(styles, /--paper:\s*#fff/i);
  assert.match(styles, /--surface-hero:\s*#fff/i);
  assert.match(styles, /background:\s*rgba\(255,\s*255,\s*255,\s*\.48\)/i);
  assert.match(styles, /@media \(max-width: 760px\)/);
  assert.match(styles, /body\.landing-page \.main-nav\s*\{\s*display:\s*none;\s*position:\s*absolute;/);
  assert.match(styles, /body\.landing-page \.main-nav\.is-open\s*\{\s*display:\s*flex;/);
  assert.match(themeToggle, /document\.querySelector\('\.header-actions'\)/);
  assert.match(themeToggle, /function updateBrowserThemeColor\(theme\)/);
  assert.match(themeToggle, /updateBrowserThemeColor\(theme\)/);
  assert.match(themeToggle, /updateBrowserThemeColor\(initialTheme\)/);
});
