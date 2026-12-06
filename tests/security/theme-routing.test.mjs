import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const [home, studentTheme, studentBuilder, studentServer, studentApp, routeManifest, rootConfig, facultyTheme, facultyMain, facultyCss, adminTheme, adminApp, adminCss, loginHtml] = await Promise.all([
  read('../../campuspulse-frontend/public/home.html'),
  read('../../campuspulse-frontend/public/theme-toggle.js'),
  read('../../campuspulse-frontend/scripts/build-vercel.mjs'),
  read('../../campuspulse-frontend/server.js'),
  read('../../campuspulse-frontend/public/app.js'),
  read('../../campuspulse-frontend/public/manus-routes.json'),
  read('../../vercel.json'),
  read('../../campuspulse-frontend/faculty-dashboard/src/theme.js'),
  read('../../campuspulse-frontend/faculty-dashboard/src/main.js'),
  read('../../campuspulse-frontend/faculty-dashboard/src/styles.css'),
  read('../../campuspulse-admin-dashboard/src/theme.js'),
  read('../../campuspulse-admin-dashboard/src/app.js'),
  read('../../campuspulse-admin-dashboard/src/styles.css'),
  read('../../campuspulse-frontend/public/screens/light/login.html'),
]);

test('homepage portal cards point to same-origin sign-in paths', () => {
  assert.match(home, /href="\/login" aria-label="Create a student account or sign in"/);
  assert.match(home, /href="\/faculty\/" aria-label="Faculty sign in with an administrator-approved account"/);
  assert.match(home, /href="\/admin\/" aria-label="Admin sign in with an administrator-approved account"/);
  assert.doesNotMatch(home, /campuspulse-(?:faculty|admin)\.vercel\.app|facultyPortalUrl|adminPortalUrl/);
});

test('Student faculty directory remains available without colliding with the Faculty portal mount', () => {
  assert.match(studentApp, /directory\/faculty/);
  assert.match(studentServer, /"\/directory\/faculty": "\/screens\/light\/faculty\.html"/);
  assert.match(studentTheme, /\['\/directory\/faculty', '\/dark\/directory\/faculty'\]/);
  assert.match(rootConfig, /"source": "\/directory\/faculty"/);
  assert.match(rootConfig, /"source": "\/faculty\/attendance"/);
  assert.match(routeManifest, /"path": "\/directory\/faculty"/);
  assert.doesNotMatch(rootConfig, /"source": "\/faculty", "destination": "\/screens\/light\/faculty\.html"/);
});

test('student theme runtime is included in production and local HTML pages', () => {
  assert.match(studentBuilder, /src="\/theme-toggle\.js"/);
  assert.match(studentServer, /src="\/theme-toggle\.js"/);
  assert.match(studentTheme, /campuspulse-theme/);
  assert.match(studentTheme, /prefers-reduced-motion/);
  assert.match(studentTheme, /campuspulse-theme-reveal/);
  assert.match(studentTheme, /\['\/login', '\/dark\/login'\]/);
});


test('dark Student login route serves the real login form rather than an informational placeholder', () => {
  assert.match(rootConfig, /\{\s*"source": "\/dark\/login", "destination": "\/screens\/light\/login\.html"\s*\}/);
  assert.match(studentServer, /"\/dark\/login": "\/screens\/light\/login\.html"/);
  assert.match(loginHtml, /id="login-form"/);
  assert.match(loginHtml, /id="panel-signup"/);
  assert.match(loginHtml, /id="auth-message"/);
  assert.match(loginHtml, /src="\/login-app\.js"/);
});

test('faculty and admin expose pre-authenticated and dashboard theme controls with saved radial themes', () => {
  for (const source of [facultyTheme, adminTheme]) {
    assert.match(source, /campuspulse-theme/);
    assert.match(source, /localStorage\.setItem\(THEME_KEY, next\)/);
    assert.match(source, /campuspulse-theme-reveal/);
    assert.match(source, /prefers-reduced-motion/);
    assert.match(source, /campuspulse-theme-toggle-floating/);
  }
  assert.match(facultyMain, /data-theme-toggle/);
  assert.match(adminApp, /data-theme-toggle/);
  assert.match(facultyCss, /@keyframes campuspulse-radial-reveal/);
  assert.match(adminCss, /@keyframes campuspulse-radial-reveal/);
});

test('public theme toggle is in the top navigation with translucent radial reveal in both directions', () => {
  assert.match(home, /<header class="site-header">/);
  assert.match(home, /<div class="header-actions">/);
  assert.match(studentTheme, /document\.querySelector\('\.header-actions'\)/);
  assert.match(studentTheme, /headerActions\.append\(button\)/);
  assert.match(studentTheme, /\.site-header>\.campuspulse-theme-toggle/);
  assert.match(studentTheme, /function transitionPoint\(button\)[\s\S]*?const x = rect\.left \+ rect\.width \/ 2;[\s\S]*?const y = rect\.top \+ rect\.height \/ 2;/);
  assert.doesNotMatch(studentTheme, /event\?\.client[XY]/);
  assert.match(studentTheme, /startViewTransition/);
  assert.match(studentTheme, /data-theme-transition="to-dark"[\s\S]*::view-transition-new\(root\)/);
  assert.match(studentTheme, /data-theme-transition="to-light"[\s\S]*::view-transition-old\(root\)/);
  assert.match(studentTheme, /data-theme-transition="to-dark"\]::view-transition-new\(root\)\{[^}]*opacity:\.78/);
  assert.match(studentTheme, /data-theme-transition="to-light"\]::view-transition-old\(root\)\{[^}]*opacity:\.76/);
  assert.match(studentTheme, /@keyframes campuspulse-theme-expand/);
  assert.match(studentTheme, /@keyframes campuspulse-theme-contract/);
  assert.match(studentTheme, /clip-path:circle/);
  assert.match(studentTheme, /prefers-reduced-motion/);
});
