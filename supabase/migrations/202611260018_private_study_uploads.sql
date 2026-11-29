begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('campus-notes', 'campus-notes', false, 26214400, array[
  'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png', 'image/jpeg', 'application/zip', 'application/x-zip-compressed'
])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

alter table public.study_resources
  add column if not exists storage_bucket text not null default 'campus-uploads';
alter table public.study_resources
  drop constraint if exists study_resources_storage_bucket_allowed;
alter table public.study_resources
  add constraint study_resources_storage_bucket_allowed
  check (storage_bucket in ('campus-uploads', 'campus-notes'));

alter table public.doubts add column if not exists attachment_path text;

alter table public.doubts
  drop constraint if exists doubts_attachment_pair;
alter table public.doubts
  add constraint doubts_attachment_pair check (
    (attachment_url is null and attachment_path is null and attachment_name is null)
    or (
      attachment_name is not null
      and (
        (attachment_url is not null and attachment_path is null)
        or (attachment_url is null and attachment_path is not null)
      )
    )
  );

-- Reading requires a currently visible same-college reference; the bucket itself
-- remains private and no anon/public read policy is created.
drop policy if exists campus_notes_read_matching_resource on storage.objects;
create policy campus_notes_read_matching_resource on storage.objects
  for select to authenticated using (
    bucket_id = 'campus-notes' and (
      exists (
        select 1 from public.study_resources r
        where r.file_path = storage.objects.name
          and r.storage_bucket = 'campus-notes'
          and r.college_id = public.current_college_id()
      ) or exists (
        select 1 from public.doubts d
        where d.attachment_path = storage.objects.name
          and d.college_id = public.current_college_id()
      )
    )
  );

drop policy if exists campus_notes_insert_own_safe_path on storage.objects;
create policy campus_notes_insert_own_safe_path on storage.objects
  for insert to authenticated with check (
    bucket_id = 'campus-notes'
    and (storage.foldername(name))[1] = public.current_profile_id()::text
    and position('..' in name) = 0
    and name ~ '^[0-9a-fA-F-]{36}/notes/[A-Za-z0-9][A-Za-z0-9._-]{0,199}$'
  );

commit;
