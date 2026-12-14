-- Izin tabel untuk Data API (anon, authenticated, service_role).
--
-- Proyek Supabase baru tidak lagi otomatis memberi izin tabel di skema public
-- ke peran Data API. Tanpa ini aplikasi mendapat "permission denied for table paket".
-- Keamanan baris tetap dijaga oleh RLS yang sudah aktif di setiap tabel.

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- Pertahankan aturan lama: pengguna hanya boleh mengubah kolom nama di profil.
revoke update on public.profil from authenticated, anon;
grant update (nama) on public.profil to authenticated;

-- Tabel yang dibuat nanti ikut mendapat izin yang sama.
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;
