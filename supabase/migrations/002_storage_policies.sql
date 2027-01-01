-- =====================================================================
-- TUGASIN! — Storage Bucket & Owner-Only Policies
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tugasin-attachments',
  'tugasin-attachments',
  false,
  15728640,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'text/plain'
  ]
)
on conflict (id) do nothing;

-- Pengguna hanya dapat membaca/mengunggah/menghapus file di foldernya sendiri (<user_id>/...)
create policy "tugasin_attachments_select_own"
on storage.objects for select
using (bucket_id = 'tugasin-attachments' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "tugasin_attachments_insert_own"
on storage.objects for insert
with check (bucket_id = 'tugasin-attachments' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "tugasin_attachments_update_own"
on storage.objects for update
using (bucket_id = 'tugasin-attachments' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "tugasin_attachments_delete_own"
on storage.objects for delete
using (bucket_id = 'tugasin-attachments' and auth.uid()::text = (storage.foldername(name))[1]);
