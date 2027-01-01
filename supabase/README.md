# Setup Supabase untuk TUGASIN!

1. Buat project baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, lalu jalankan berurutan:
   - `migrations/001_initial_schema.sql`
   - `migrations/002_storage_policies.sql`
3. (Opsional) Aktifkan Google OAuth di **Authentication > Providers > Google**.
4. Salin **Project URL** dan **anon public key** ke `.env` (`VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`).
5. Jangan pernah menaruh `service_role` key di frontend!
