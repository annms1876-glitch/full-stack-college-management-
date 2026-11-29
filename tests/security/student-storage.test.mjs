import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const [api, study, social, migration, securitySql] = await Promise.all([
  read('../../campuspulse-frontend/public/api.js'),
  read('../../campuspulse-frontend/public/study.js'),
  read('../../campuspulse-frontend/public/social.js'),
  read('../../supabase/migrations/202611260018_private_study_uploads.sql'),
  read('../../supabase/tests/database/security.test.sql'),
]);
test('public storage URL uses validated runtime Supabase URL, not undefined storageBase', () => {
  assert.ok(api.includes("const base = String(config.supabaseUrl"));
  assert.ok(api.includes(".trim().replace("));
  assert.doesNotMatch(api, /storageBase/);
});
test('private bucket and row-linked authenticated reads; no public reads', () => {
  assert.match(migration, /values \('campus-notes', 'campus-notes', false, 26214400/);
  assert.match(migration, /study_resources[\s\S]*?storage_bucket = 'campus-notes'[\s\S]*?college_id = public\.current_college_id\(\)/);
  assert.match(migration, /d\.attachment_path = storage\.objects\.name[\s\S]*?d\.college_id = public\.current_college_id\(\)/);
  assert.match(migration, /for select to authenticated/);
  assert.match(migration, /public\.current_profile_id\(\)::text/);
  assert.match(migration, /notes\/\[A-Za-z0-9\]/);
  assert.doesNotMatch(migration, /for select to public|grant .*anon/);
  assert.match(migration, /default 'campus-uploads'/);
  assert.match(migration, /add column if not exists attachment_path/);
});
test('new study and doubt uploads use private notes with persisted references', () => {
  assert.match(api, /storage\.from\("campus-notes"\)\.upload\(path/);
  assert.match(api, /file_path: path, storage_bucket: "campus-notes"/);
  assert.match(api, /attachment_url: null, attachment_path: attachmentPath/);
  assert.match(api, /privateStorageUrl: async/);
  assert.match(api, /202611260018_private_study_uploads\.sql/);
});
test('migration pairs doubt attachment names with either a legacy URL or private path', () => {
  assert.match(migration, /drop constraint if exists doubts_attachment_pair/);
  assert.match(migration, /add constraint doubts_attachment_pair/);
  assert.match(migration, /\(attachment_url is null and attachment_path is null and attachment_name is null\)/);
  assert.match(migration, /attachment_name is not null[\s\S]*?\(attachment_url is not null and attachment_path is null\)[\s\S]*?or \(attachment_url is null and attachment_path is not null\)/);
  assert.doesNotMatch(migration, /attachment_url is not null and attachment_path is not null/);
  assert.match(securitySql, /select lives_ok\([\s\S]*?'doubt without an attachment remains valid'/);
  assert.match(securitySql, /select throws_ok\([\s\S]*?'doubt attachment name cannot be stored without a URL or path'/);
  assert.match(securitySql, /select throws_ok\([\s\S]*?'doubt cannot reference both public URL and private path'/);
});
test('study render signs private resources/doubt files and keeps legacy public URLs', () => {
  assert.match(api, /storage_bucket,created_at,uploader:/);
  assert.match(study, /resource\.storage_bucket \|\| "campus-uploads"/);
  assert.match(study, /privateStorageUrl\("campus-notes", item\.file_path\)/);
  assert.match(study, /privateStorageUrl\("campus-notes", row\.attachment_path\)/);
  assert.match(study, /doubt\.attachment_url \|\| doubt\.attachment_path/);
});
test('study initialization uses the trusted currentUser profile directly', () => {
  assert.match(api, /return \{ \.\.\.data, clerk_user_id: clerkUser\.id \};/);
  assert.match(study, /me = await api\.currentUser\(\);\s*signedIn = Boolean\(me\);\s*if \(signedIn\) \{/);
  assert.doesNotMatch(study, /data\?\.user|api\.myProfile\(\)/);
});
test('post and story uploads continue using public campus-uploads URLs', () => {
  assert.match(api, /storage\.from\("campus-uploads"\)\.upload\(path, file/);
  assert.match(api, /urls\.push\(storagePublicUrl\("campus-uploads", path\)\)/);
  assert.match(api, /storage\.from\("campus-uploads"\)\.upload\(mediaPath/);
  assert.match(social, /storagePublicUrl\("campus-uploads"/);
});
