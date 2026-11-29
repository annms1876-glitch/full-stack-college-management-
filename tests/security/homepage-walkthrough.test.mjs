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
