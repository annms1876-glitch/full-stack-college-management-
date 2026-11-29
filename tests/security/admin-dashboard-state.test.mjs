import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../../campuspulse-admin-dashboard/src/app.js', import.meta.url), 'utf8');

test('admin snapshots use sample rows only for explicit demo auth and empty arrays otherwise', () => {
  const snapshotData = source.match(/function snapshotData\(\) \{([\s\S]*?)\n\}/)?.[1];
  assert.ok(snapshotData, 'snapshotData should exist');
  assert.match(snapshotData, /if \(portalAuth\?\.demo\) return DEMO_SNAPSHOT/);
  assert.match(snapshotData, /state\.snapshot \|\| \{\}/);
  assert.match(snapshotData, /Array\.isArray\(snapshot\[key\]\) \? snapshot\[key\] : \[\]/);
  assert.match(source, /Array\.isArray\(course\.course_enrollments\) \? course\.course_enrollments : \[\]/);
  assert.doesNotMatch(snapshotData, /return state\.snapshot \|\| DEMO_SNAPSHOT/);
});

test('failed live snapshot loads render empty collections and expose the load error', () => {
  const refresh = source.match(/async function refresh\(\) \{([\s\S]*?)\n\}/)?.[1];
  assert.ok(refresh, 'refresh should exist');
  assert.match(refresh, /state\.snapshot = null/);
  assert.match(refresh, /state\.loading = true/);
  assert.match(refresh, /state\.message = error\.message \|\| 'Live data could not load\.'/);
  assert.match(refresh, /state\.loading = false/);
  assert.match(source, /\$\{state\.message \? `?<p class="card-note" role="status">/);
  assert.match(source, /Loading live data…/);
});

test('dataset search redraw restores focus and the prior selection range', () => {
  const renderDataset = source.match(/function renderDataset\(id\) \{([\s\S]*?)\n\}/)?.[1];
  assert.ok(renderDataset, 'renderDataset should exist');
  assert.match(renderDataset, /document\.activeElement\?\.id === 'table-search'/);
  assert.match(renderDataset, /selectionStart, document\.activeElement\.selectionEnd/);
  assert.match(renderDataset, /search\.focus\(\)/);
  assert.match(renderDataset, /search\.setSelectionRange\(\.\.\.selection\)/);
});
